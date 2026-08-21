import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { config, ensureDirs } from "../config.mjs";
import { loadSource, LETTERS, TYPES } from "../lib/source.mjs";
import { JsonlStore } from "../lib/store.mjs";
import { latexKeTeks } from "../lib/latex.mjs";
import { keyToIndices } from "../lib/validator.mjs";
import { Pdf } from "../lib/pdf.mjs";
import { rencanaUnduhan, saringSoal } from "../lib/unduhan.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/**
 * Ekspor naskah soal ke PDF.
 *
 * Dua bentuk keluaran, karena dua pembaca yang berbeda:
 *  - naskah  : untuk siswa. Hanya soal dan opsi, tanpa kunci.
 *  - kunci   : untuk guru. Sama persis susunannya, ditambah kunci dan pembahasan.
 *
 * Keduanya dibuat dari sumber yang sama dan bernomor sama, supaya guru bisa
 * mencocokkan halaman per halaman saat membahas di kelas.
 */

const MEDIA_DIR = () => path.join(config.dataDir, "media");

/** Unduh gambar sekali lalu simpan; berikutnya diambil dari cache. */
async function ambilGambar(url) {
  fs.mkdirSync(MEDIA_DIR(), { recursive: true });
  const nama = crypto.createHash("sha1").update(url).digest("hex").slice(0, 16);
  const ext = (url.split("?")[0].split(".").pop() || "png").toLowerCase();
  const berkas = path.join(MEDIA_DIR(), `${nama}.${ext}`);

  if (fs.existsSync(berkas)) return fs.readFileSync(berkas);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(berkas, buf);
  return buf;
}

/** Sisipkan media raster dan tulis penanda yang tetap informatif bila gagal. */
async function tulisMedia(pdf, daftar, gambarGagal, bagian) {
  for (const url of daftar ?? []) {
    try {
      const buf = await ambilGambar(url);
      pdf.sisipkanGambar(buf, `${bagian}:${url}`, { tinggiMaks: 260 });
    } catch (err) {
      gambarGagal.push({ url, bagian, error: err.message });
      pdf.teks(`[gambar ${bagian} tidak dapat dimuat: ${url}]`, {
        ukuran: 8.5,
        warna: [0.6, 0.3, 0.3],
      });
    }
  }
}

const T = (s) => latexKeTeks(s ?? "");

function kunciTeks(item) {
  if (item.type === TYPES.SUB) {
    const arr = Array.isArray(item.kunci) ? item.kunci : [item.kunci];
    return arr.map((k, i) => `${i + 1}) ${k}`).join("   ");
  }
  return keyToIndices(item.kunci, item)
    .filter((i) => i >= 0)
    .map((i) => LETTERS[i])
    .join(", ");
}

/** Tulis satu soal ke dokumen. */
async function tulisSoal(pdf, item, nomor, { denganKunci, gambarGagal }) {
  const teks = item.soal ?? item.text ?? "";
  const opsi = item.opsi ?? item.choices ?? [];
  const isSub = item.type === TYPES.SUB;
  const label = item.labelOpsi ?? item.optionLabels ?? [];

  // Satu soal diusahakan tidak terpotong di tengah kepala dan kalimat pertamanya.
  pdf.pastikanRuang(90);

  const jenis = isSub
    ? `Benar/Salah — ${label.join(" atau ")}`
    : item.type === TYPES.MA
      ? "Jawaban benar lebih dari satu"
      : "Pilihan ganda";
  pdf.teks(`Soal ${nomor}  ·  ${item.subject}  ·  ${jenis}`, {
    ukuran: 8.5, tebal: true, warna: [0.35, 0.42, 0.5],
  });
  pdf.spasi(3);

  pdf.teks(T(teks), { ukuran: 10.5, spasiBaris: 15 });

  // Diagram digambar sebagai vektor, sebelum tabel dan opsinya.
  if (item.gambar) pdf.diagram(item.gambar, { lebarMaks: Math.min(pdf.lebarIsi, 420) });

  for (const tab of item.tabel ?? []) {
    pdf.tabel({
      kepala: tab.kepala ? tab.kepala.map(T) : null,
      baris: tab.baris.map((b) => b.map(T)),
    });
  }

  await tulisMedia(pdf, item.media, gambarGagal, "soal");

  pdf.spasi(4);
  const kunciIdx = denganKunci ? new Set(keyToIndices(item.kunci, item)) : new Set();

  opsi.forEach((o, i) => {
    const penanda = isSub ? `${i + 1}.` : `${LETTERS[i]}.`;
    const benar = denganKunci && !isSub && kunciIdx.has(i);
    const barisTeks = `${penanda}  ${T(o)}`;
    pdf.teks(barisTeks, {
      ukuran: 10,
      x: pdf.M + 14,
      tebal: benar,
      warna: benar ? [0.09, 0.4, 0.2] : [0.11, 0.13, 0.16],
      spasiBaris: 14,
    });
  });

  if (isSub && label.length) {
    pdf.spasi(2);
    pdf.teks(`Nilai tiap pernyataan dengan: ${label.join(" / ")}`, {
      ukuran: 8.5, warna: [0.4, 0.44, 0.5], x: pdf.M + 14,
    });
  }

  if (denganKunci) {
    pdf.spasi(6);
    pdf.kotak(`Kunci jawaban: ${kunciTeks(item)}`, { ukuran: 10, tebal: true });

    const p = item.pembahasan;
    if (p) {
      pdf.teks("Pembahasan", { ukuran: 9.5, tebal: true, warna: [0.11, 0.22, 0.38] });
      pdf.spasi(2);
      if (p.konsep) pdf.teks(`Konsep: ${T(p.konsep)}`, { ukuran: 9.5, spasiBaris: 13.5 });
      (p.langkah ?? []).forEach((l, i) => {
        pdf.teks(`${i + 1}. ${T(l)}`, { ukuran: 9.5, x: pdf.M + 12, spasiBaris: 13.5 });
      });
      if (p.kesimpulan) {
        pdf.spasi(2);
        pdf.teks(`Kesimpulan: ${T(p.kesimpulan)}`, { ukuran: 9.5, spasiBaris: 13.5 });
      }
      const gambarPembahasan = p.gambar ?? item.gambarPembahasan;
      if (gambarPembahasan) {
        pdf.spasi(3);
        pdf.diagram(gambarPembahasan, { lebarMaks: Math.min(pdf.lebarIsi, 420) });
      }
      await tulisMedia(
        pdf,
        p.media?.length ? p.media : item.mediaPembahasan,
        gambarGagal,
        "pembahasan",
      );
      if (p.distraktor?.length) {
        pdf.spasi(3);
        pdf.teks("Mengapa opsi lain salah", { ukuran: 9, tebal: true, warna: [0.4, 0.44, 0.5] });
        for (const d of p.distraktor) {
          pdf.teks(`${d.opsi}  ${T(d.alasan)}`, {
            ukuran: 9, x: pdf.M + 12, warna: [0.35, 0.39, 0.45], spasiBaris: 12.5,
          });
        }
      }
    }
    if (item.catatanKeraguan) {
      pdf.spasi(3);
      pdf.kotak(`Perlu ditinjau guru mapel: ${T(item.catatanKeraguan)}`, {
        warna: [1, 0.96, 0.85], garis: [0.85, 0.72, 0.4], ukuran: 9,
      });
    }
  }

  pdf.garis({ atas: 10, bawah: 12 });
}

function sampul(pdf, { judul, subjudul, keterangan }) {
  pdf.spasi(120);
  pdf.teks(judul, { ukuran: 22, tebal: true, warna: [0.11, 0.22, 0.38], spasiBaris: 28 });
  pdf.spasi(6);
  pdf.teks(subjudul, { ukuran: 12, warna: [0.35, 0.42, 0.5], spasiBaris: 17 });
  pdf.spasi(18);
  pdf.garis({ atas: 0, bawah: 14 });
  for (const k of keterangan) {
    pdf.teks(k, { ukuran: 10, warna: [0.3, 0.34, 0.4], spasiBaris: 15 });
  }
  pdf.halamanBaru();
}

/**
 * Susun satu dokumen PDF dari daftar soal.
 * Dipakai perintah `pdf` maupun studio lokal, supaya keluarannya identik.
 */
export async function buatDokumenPdf(
  daftar,
  { judul, subjudul, denganKunci, keterangan, kelompokPerPaket = false },
) {
  const pdf = new Pdf({ judulDok: judul });
  const gambarGagal = [];

  sampul(pdf, { judul, subjudul, keterangan });

  let mapelTerakhir = null;
  let paketTerakhir = null;
  let sesiTerakhir = null;
  let nomor = 0;

  for (const item of daftar) {
    // Tiap paket mulai di halaman baru supaya bisa dicetak dan dibagikan terpisah.
    if (kelompokPerPaket && item.paket !== paketTerakhir) {
      if (paketTerakhir !== null) pdf.halamanBaru();
      paketTerakhir = item.paket;
      mapelTerakhir = null;
      sesiTerakhir = null;
      nomor = 0;
      pdf.teks(`PAKET ${item.paket}`, {
        ukuran: 16, tebal: true, warna: [0.11, 0.22, 0.38], spasiBaris: 22,
      });
      pdf.garis({ atas: 2, bawah: 12, tebal: 1.2, warna: [0.11, 0.22, 0.38] });
    }

    /* Tryout aslinya terbagi dua sesi: mata pelajaran wajib lalu pilihan.
       Penandanya ikut dicetak supaya susunan naskahnya bisa dibandingkan
       langsung dengan naskah asli. */
    if (item.kategori && item.kategori !== sesiTerakhir) {
      sesiTerakhir = item.kategori;
      pdf.pastikanRuang(60);
      pdf.spasi(8);
      pdf.teks(`SESI — MATA PELAJARAN ${item.kategori.toUpperCase()}`, {
        ukuran: 10, tebal: true, warna: [0.45, 0.3, 0.12], spasiBaris: 15,
      });
      pdf.spasi(2);
    }

    if (item.subject !== mapelTerakhir) {
      mapelTerakhir = item.subject;
      pdf.pastikanRuang(70);
      pdf.spasi(6);
      pdf.teks(item.subject.toUpperCase(), {
        ukuran: 13, tebal: true, warna: [0.11, 0.22, 0.38], spasiBaris: 18,
      });
      pdf.garis({ atas: 2, bawah: 10, tebal: 1, warna: [0.11, 0.22, 0.38] });
    }

    nomor++;
    await tulisSoal(pdf, item, nomor, { denganKunci, gambarGagal });
  }

  return {
    buf: pdf.selesai({
      catatanKaki: `${judul} — ${denganKunci ? "soal, kunci & pembahasan" : "naskah siswa"}`,
    }),
    jumlah: daftar.length,
    gambarGagal,
  };
}

export async function exportPdf({
  paket = null,
  asli = false,
  tanpaKunci = false,
  pisah = "paket",
  mapel = null,
} = {}) {
  ensureDirs();
  const out = config.exportDir;
  const ditulis = [];
  const semuaGagal = [];

  const tulis = async (daftar, namaBerkas, opsiDok) => {
    if (!daftar.length) return;
    const { buf, jumlah, gambarGagal } = await buatDokumenPdf(daftar, opsiDok);
    const target = path.join(out, namaBerkas);
    // Nama berkas boleh memuat folder; foldernya dibuat kalau belum ada.
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, buf);
    ditulis.push({ berkas: namaBerkas, jumlah, kb: Math.round(buf.length / 1024) });
    semuaGagal.push(...gambarGagal);
  };

  const src = loadSource();
  const solved = new JsonlStore(config.solvedPath).readLatestByKey();
  const generated = new JsonlStore(GENERATED_PATH()).readAll();

  // ── Bank soal asli. Soal yang sudah punya kunci dipakai versi lengkapnya.
  if (asli || (!paket && !generated.length)) {
    const daftar = src.questions
      .map((q) => {
        const s = solved.get(q.id);
        return s ? { ...q, ...s, tabel: q.tabel, media: q.media } : q;
      })
      .sort((a, b) => a.subject.localeCompare(b.subject) || a.nomor - b.nomor);

    const berkunci = daftar.filter((d) => d.kunci).length;
    const ket = [
      `${daftar.length} soal dari ${src.modules.length} mata pelajaran.`,
      `${berkunci} soal sudah dilengkapi kunci dan pembahasan.`,
      `${daftar.filter((d) => d.media?.length).length} soal memuat gambar, ${daftar.filter((d) => d.tabel?.length).length} soal memuat tabel.`,
      `Dibuat ${new Date().toLocaleString("id-ID")}.`,
    ];

    await tulis(daftar, "bank-soal-asli-naskah.pdf", {
      judul: src.event?.eventName ?? "Bank Soal",
      subjudul: "Naskah soal — tanpa kunci jawaban",
      denganKunci: false,
      keterangan: ket,
    });
    if (!tanpaKunci) {
      await tulis(daftar, "bank-soal-asli-lengkap.pdf", {
        judul: src.event?.eventName ?? "Bank Soal",
        subjudul: "Soal, kunci jawaban, dan pembahasan",
        denganKunci: true,
        keterangan: ket,
      });
    }
  }

  /* ── Paket hasil regenerate.
     Pengelompokannya memakai aturan yang sama dengan studio, sehingga
     `--pisah mapel` di terminal menghasilkan berkas yang sama persis dengan
     pilihan "Pisah per mata pelajaran" di layar. */
  const terpilih = saringSoal(generated, {
    paket: paket ?? undefined,
    mapel: mapel ?? undefined,
  });
  const kelompok = rencanaUnduhan(terpilih, { pisah });

  for (const k of kelompok) {
    const isi = [...k.soal].sort(
      (a, b) => (a.paket ?? 0) - (b.paket ?? 0) || (a.nomor ?? 0) - (b.nomor ?? 0),
    );
    const daftarPaketnya = [...new Set(isi.map((s) => s.paket))];
    const ket = [
      `${isi.length} soal hasil regenerate${daftarPaketnya.length > 1 ? ` dari ${daftarPaketnya.length} paket` : ""}.`,
      `Sumber: ${[...new Set(isi.map((i) => i.sumber ?? "model"))].join(", ")}.`,
      `Dibuat ${new Date().toLocaleString("id-ID")}.`,
    ];
    const opsiBersama = {
      judul: `${k.judul} — Tryout TKA SMA`,
      keterangan: ket,
      kelompokPerPaket: daftarPaketnya.length > 1,
    };

    /* Pemisahan per paket dan mapel menaruh berkasnya dalam folder per paket,
       sama seperti arsip yang diunduh dari studio — supaya susunan di terminal
       dan di layar tidak berbeda. */
    const awalan = k.folder ? `${k.folder}/` : "";

    await tulis(isi, `${awalan}${k.slug}-naskah.pdf`, {
      ...opsiBersama,
      subjudul: "Naskah soal — tanpa kunci jawaban",
      denganKunci: false,
    });
    if (!tanpaKunci) {
      await tulis(isi, `${awalan}${k.slug}-lengkap.pdf`, {
        ...opsiBersama,
        subjudul: "Soal, kunci jawaban, dan pembahasan",
        denganKunci: true,
      });
    }
  }

  if (!ditulis.length) {
    console.log("Belum ada yang bisa dijadikan PDF. Jalankan `solve` atau `generate` dulu.");
    return;
  }

  console.log(`\n${ditulis.length} berkas PDF ditulis ke:\n  ${out}\n`);
  for (const d of ditulis) {
    console.log(`  ${d.berkas.padEnd(30)} ${String(d.jumlah).padStart(4)} soal  ${String(d.kb).padStart(5)} KB`);
  }

  if (semuaGagal.length) {
    const unik = [...new Map(semuaGagal.map((g) => [g.url, g])).values()];
    console.log(`\n  ${unik.length} gambar gagal dimuat dan ditandai di dalam PDF:`);
    for (const g of unik.slice(0, 5)) console.log(`    ${g.error}  ${g.url}`);
    if (unik.length > 5) console.log(`    ... dan ${unik.length - 5} lainnya`);
  }

  const cache = MEDIA_DIR();
  if (fs.existsSync(cache)) {
    const n = fs.readdirSync(cache).length;
    console.log(`\n  ${n} gambar tersimpan di ${cache} — pembuatan PDF berikutnya tidak mengunduh ulang.`);
  }
}
