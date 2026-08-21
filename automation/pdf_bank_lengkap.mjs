import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { Pdf } from "../soal-engine/src/lib/pdf.mjs";
import { latexKeTeks } from "../soal-engine/src/lib/latex.mjs";

/**
 * Penyusun PDF bank soal lengkap.
 *
 * Mesin PDF-nya dipakai ulang dari `soal-engine` — di sana sudah ada metrik
 * Helvetica, penyusun pangkat dan indeks, penyisip gambar, dan penerjemah
 * LaTeX. Menulis penyusun kedua hanya akan membuat naskah hasil scrape dan
 * naskah hasil generate perlahan berbeda rupa tanpa ada yang menyadarinya.
 *
 * Yang ditulis berkas ini hanyalah TATA LETAKNYA, sebab isinya memang berbeda:
 * di sini pembahasannya berupa paragraf bebas dari tim akademik, bukan langkah
 * bernomor yang disusun mesin aturan.
 */

const ROOT = path.resolve(import.meta.dirname, "..");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const MASUK = path.join(WORK_DIR, "bank_soal_lengkap.json");
/* Gambar menumpang lumbung milik soal-engine. Ke-49 gambarnya sudah pernah
   diunduh di sana, jadi penyusunan ini tidak menyentuh jaringan sama sekali. */
const MEDIA_DIR = path.join(ROOT, "soal-engine", "data", "media");

const T = (s) => latexKeTeks(s ?? "");
const HURUF = ["A", "B", "C", "D", "E", "F"];

const WARNA = {
  teks: [0.11, 0.13, 0.16],
  redup: [0.38, 0.43, 0.5],
  biru: [0.11, 0.22, 0.38],
  hijau: [0.09, 0.4, 0.2],
  merah: [0.6, 0.2, 0.18],
};

/** Ambil gambar dari lumbung; kembalikan null bila belum pernah diunduh. */
function bacaGambar(url) {
  const nama = crypto.createHash("sha1").update(url).digest("hex").slice(0, 16);
  const ext = (url.split("?")[0].split(".").pop() || "png").toLowerCase();
  const berkas = path.join(MEDIA_DIR, `${nama}.${ext}`);
  return fs.existsSync(berkas) ? fs.readFileSync(berkas) : null;
}

/**
 * Uraikan kunci menjadi keterangan per opsi.
 *
 * Bentuknya berbeda menurut tipe soal, dan salah menguraikannya menghasilkan
 * naskah yang menandai opsi yang keliru sebagai jawaban — cacat yang paling
 * berbahaya pada berkas semacam ini.
 *
 *   MULTIPLE_CHOICE   "D"        satu huruf, opsi ke-D benar
 *   MULTIPLE_ANSWER   "A,C,D"    beberapa huruf, semuanya benar
 *   SUB_QUESTIONS     "A,B,B"    satu huruf per pernyataan; A=Benar, B=Salah
 */
function uraikanKunci(soal) {
  const huruf = String(soal.kunciJawaban ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);

  if (soal.type === "SUB_QUESTIONS") {
    return { jenis: "pernyataan", nilai: huruf.map((h) => h === "A") };
  }
  return { jenis: "opsi", benar: new Set(huruf.map((h) => HURUF.indexOf(h)).filter((i) => i >= 0)) };
}

/** Buang penanda [GAMBAR: ...] — gambarnya sendiri disisipkan tepat sesudahnya. */
const tanpaPenanda = (teks) =>
  String(teks ?? "")
    .replace(/\n?\[GAMBAR:[^\]]*\]\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/* Paragraf pembahasan yang berupa kepala bagian dicetak tebal, supaya susunan
   yang sudah dibuat tim akademik tetap terbaca sebagai susunan — bukan luruh
   menjadi satu blok teks rata. */
const KEPALA_BAGIAN = /^(Diketahui|Ditanya|Identifikasi\s+[Kk]onsep|Penyelesaian|Langkah|Kesimpulan|Konsep|Pembahasan)\b/;
const kepalaBagian = (p) => p.length <= 40 && KEPALA_BAGIAN.test(p);

/* ── Susun dokumen ──────────────────────────────────────────────────────── */

const data = JSON.parse(await fsp.readFile(MASUK, "utf8"));
const judulDok = data.event?.eventName ?? "Bank Soal";
const pdf = new Pdf({ judulDok });

/* Sampul */
pdf.teks(judulDok, { ukuran: 20, tebal: true, spasiBaris: 26, warna: WARNA.biru });
pdf.teks("Bank soal lengkap — soal, kunci jawaban, pembahasan, dan video pembahasan", {
  ukuran: 11, warna: WARNA.redup, spasiBaris: 16,
});
pdf.garis({ atas: 10, bawah: 12, tebal: 1.2, warna: WARNA.biru });

const r = data.ringkasan;
pdf.teks(
  `${r.total} soal · ${r.berkunci} berkunci · ${r.berpembahasan} berpembahasan · ${r.bervideo} bervideo`,
  { ukuran: 11, tebal: true, spasiBaris: 16 },
);
pdf.spasi(4);
pdf.tabel({
  kepala: ["Mata pelajaran", "Sesi", "Soal", "Kunci", "Pembahasan", "Video"],
  baris: Object.entries(r.perMapel).map(([mapel, v]) => {
    const contoh = data.soal.find((s) => s.subject === mapel);
    return [
      mapel,
      contoh?.category ?? "",
      String(v.soal),
      String(v.berkunci),
      String(v.berpembahasan),
      String(v.beralamatVideo ?? v.bervideo),
    ];
  }),
});
pdf.spasi(8);
pdf.teks(
  `Sumber: ${data.sumberKunci ?? "-"}\n` +
    `Diambil ${new Date(data.gabungPada).toLocaleString("id-ID")}.\n` +
    `Kunci dan pembahasan berasal dari halaman hasil tryout, bukan dari perkiraan.\n` +
    `Persentase pada tiap soal adalah bagian peserta yang menjawab salah — ukuran kesukaran yang nyata.`,
  { ukuran: 9, warna: WARNA.redup, spasiBaris: 13 },
);

let mapelTerakhir = null;
let nomor = 0;
const gambarGagal = [];

for (const s of data.soal) {
  if (s.subject !== mapelTerakhir) {
    pdf.halamanBaru();
    mapelTerakhir = s.subject;
    pdf.teks(s.subject.toUpperCase(), { ukuran: 15, tebal: true, warna: WARNA.biru, spasiBaris: 20 });
    pdf.teks(`Sesi ${s.category} · ${s.moduleName ?? ""}`, { ukuran: 9, warna: WARNA.redup });
    pdf.garis({ atas: 4, bawah: 10, tebal: 1, warna: WARNA.biru });
  }
  nomor += 1;

  pdf.pastikanRuang(110);

  const jenis =
    s.type === "SUB_QUESTIONS" ? "Benar/Salah" : s.type === "MULTIPLE_ANSWER" ? "Jawaban majemuk" : "Pilihan ganda";
  const persenSalah = s.statistik ? `${Math.round(s.statistik.bobotKesulitan * 100)}% peserta salah` : "";
  pdf.teks(
    [`Soal ${nomor}`, s.subject, jenis, s.difficulty, persenSalah].filter(Boolean).join("  ·  "),
    { ukuran: 8.5, tebal: true, warna: [0.35, 0.42, 0.5] },
  );
  pdf.spasi(3);

  pdf.teks(T(tanpaPenanda(s.questionText)), { ukuran: 10.5, spasiBaris: 15 });

  for (const url of String(s.mediaUrls ?? "").split("\n").filter(Boolean)) {
    const buf = bacaGambar(url);
    if (buf) {
      try {
        pdf.sisipkanGambar(buf, url, { tinggiMaks: 260 });
        continue;
      } catch (err) {
        gambarGagal.push(`${url}: ${err.message}`);
      }
    } else {
      gambarGagal.push(`${url}: belum ada di lumbung`);
    }
    pdf.teks(`[gambar tidak tersedia: ${url}]`, { ukuran: 8, warna: WARNA.merah });
  }

  pdf.spasi(4);
  const kunci = uraikanKunci(s);
  s.choices.forEach((o, i) => {
    if (kunci.jenis === "pernyataan") {
      const benar = kunci.nilai[i];
      pdf.teks(`${i + 1}.  ${T(tanpaPenanda(o))}   →  ${benar ? "BENAR" : "SALAH"}`, {
        ukuran: 10,
        x: pdf.M + 14,
        tebal: true,
        warna: benar ? WARNA.hijau : WARNA.merah,
        spasiBaris: 14,
      });
    } else {
      const benar = kunci.benar.has(i);
      pdf.teks(`${HURUF[i]}.  ${T(tanpaPenanda(o))}`, {
        ukuran: 10,
        x: pdf.M + 14,
        tebal: benar,
        warna: benar ? WARNA.hijau : WARNA.teks,
        spasiBaris: 14,
      });
    }
  });

  pdf.spasi(6);
  pdf.kotak(`Kunci jawaban: ${s.kunciJawaban}`, { ukuran: 10, tebal: true });

  if (s.pembahasanParagraf?.length) {
    pdf.teks("Pembahasan", { ukuran: 9.5, tebal: true, warna: WARNA.biru });
    pdf.spasi(2);
    for (const p of s.pembahasanParagraf) {
      pdf.teks(T(p), {
        ukuran: 9.5,
        tebal: kepalaBagian(p),
        warna: kepalaBagian(p) ? WARNA.biru : WARNA.teks,
        spasiBaris: 13.5,
      });
      pdf.spasi(2);
    }
  }

  if (s.videoPembahasan?.dash480p) {
    pdf.spasi(2);
    pdf.teks(`Video pembahasan: ${s.videoPembahasan.judul}`, {
      ukuran: 8.5, tebal: true, warna: WARNA.redup,
    });
    pdf.teks(s.videoPembahasan.dash480p, { ukuran: 7.5, warna: WARNA.redup, spasiBaris: 10 });
  } else if (s.videoPembahasanId) {
    pdf.teks(`Video pembahasan: ID ${s.videoPembahasanId} — alamatnya tidak tersedia`, {
      ukuran: 8.5, warna: WARNA.redup,
    });
  }

  pdf.garis({ atas: 10, bawah: 12 });
}

const buf = pdf.selesai({ catatanKaki: `${judulDok} — bank soal lengkap` });
const KELUAR = path.join(WORK_DIR, "bank_soal_lengkap.pdf");
await fsp.writeFile(KELUAR, buf);

console.log(`Ditulis: ${KELUAR}`);
console.log(`${nomor} soal, ${Math.round(buf.length / 1024)} KB`);
if (gambarGagal.length) {
  console.log(`\n${gambarGagal.length} gambar tidak tersisip:`);
  for (const g of gambarGagal.slice(0, 8)) console.log(`  ${g}`);
}
