import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { loadSource, TYPES } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { Corpus, buildProfile } from "../lib/similarity.mjs";
import { cetakBiruPaket, tampilkanCetakBiru, cakupanMesinAturan } from "../lib/cetakbiru.mjs";
import { FAMILI, generateDariFamili } from "../template/engine.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/**
 * Susun paket utuh sesuai cetak biru tryout aslinya.
 *
 * Satu paket berarti 300 soal, 11 mata pelajaran, dengan jumlah soal dan
 * campuran tipe yang sama persis seperti tryout sumber — bukan sekadar 300 soal
 * yang kebetulan berjumlah sama.
 *
 * Bagian yang belum bisa diisi mesin aturan tidak diisi asal-asalan dan tidak
 * disembunyikan. Ia dilaporkan per mata pelajaran dan per tipe, supaya jelas
 * berapa banyak yang masih perlu jalur model atau penulisan manusia.
 */

const NAMA_TIPE = {
  [TYPES.MC]: "pilihan ganda",
  [TYPES.MA]: "jawaban majemuk",
  [TYPES.SUB]: "Benar/Salah",
};

/** Famili yang cocok untuk satu mata pelajaran dan satu tipe soal. */
function familiUntuk(subject, tipe) {
  return FAMILI.filter((f) => f.subject === subject && (f.tipeSoal ?? TYPES.MC) === tipe);
}

/**
 * Susun isi satu paket mengikuti cetak biru, tanpa menyentuh berkas apa pun.
 *
 * Dipisah dari perintah CLI supaya studio bisa memakai penyusun yang sama
 * persis. Kalau keduanya menyusun sendiri-sendiri, cepat atau lambat hasil di
 * layar dan hasil di terminal akan berbeda tanpa ada yang menyadarinya.
 */
export function susunIsiPaket(cb, { nomorPaket = 1, seed = "tka-2026", korpus = null } = {}) {
  const isi = [];
  const kekurangan = [];

  for (const modul of cb.modul) {
    for (const tipe of [TYPES.MC, TYPES.MA, TYPES.SUB]) {
      const butuh = modul.tipe[tipe] ?? 0;
      if (!butuh) continue;

      const kandidat = familiUntuk(modul.subject, tipe);
      if (!kandidat.length) {
        kekurangan.push({ paket: nomorPaket, subject: modul.subject, tipe, butuh, dapat: 0 });
        continue;
      }

      /* Putaran pertama: kuota dibagi rata agar paket tidak didominasi satu
         famili. Putaran kedua: kekurangan ditawarkan lagi ke semua famili.

         Putaran kedua itu perlu karena kapasitas tiap famili berbeda jauh.
         Famili berbasis kurasi dibatasi banyaknya konsep yang ditulis, dan
         tanpa pengalihan ini satu famili tipis akan menahan seluruh kuota mata
         pelajarannya, meski famili sekerabatnya masih punya banyak persediaan. */
      let sisa = butuh;
      const minta = (f, n) => {
        if (n <= 0) return;
        const { hasil } = generateDariFamili(f, n, {
          seed: `${seed}:p${nomorPaket}`,
          korpus,
          thresholds: config.thresholds,
        });
        isi.push(...hasil);
        sisa -= hasil.length;
      };

      /* Sisa pembagian dibagikan satu-satu ke famili terdepan, bukan dibulatkan
         ke atas untuk semuanya. Dengan pembulatan ke atas, kuota habis sebelum
         famili terakhir sempat dimintai: 16 soal untuk 5 famili menjadi jatah 4
         orang-orang, sehingga empat famili pertama sudah menghabiskan 16 dan
         famili kelima tidak pernah menghasilkan satu soal pun. Famili yang baru
         ditambahkan selalu terdaftar paling akhir, jadi justru famili baru yang
         paling sering kena — dan diamnya tidak kelihatan sebagai galat. */
      const dasar = Math.floor(butuh / kandidat.length);
      const lebih = butuh % kandidat.length;
      for (const [idx, f] of kandidat.entries()) {
        const jatah = dasar + (idx < lebih ? 1 : 0);
        minta(f, Math.min(jatah, sisa));
        if (sisa <= 0) break;
      }
      if (sisa > 0) {
        for (const f of kandidat) {
          minta(f, sisa);
          if (sisa <= 0) break;
        }
      }
      if (sisa > 0) {
        kekurangan.push({ paket: nomorPaket, subject: modul.subject, tipe, butuh, dapat: butuh - sisa });
      }
    }
  }

  // Urutkan mengikuti urutan modul pada tryout asli, lalu nomori ulang.
  const urutan = new Map(cb.modul.map((m, i) => [m.subject, i]));
  isi.sort((a, b) => (urutan.get(a.subject) ?? 99) - (urutan.get(b.subject) ?? 99));

  const soal = isi.map((h, i) => ({
    ...h,
    id: `pkt:p${String(nomorPaket).padStart(2, "0")}:${h.famili}:${i + 1}`,
    slot: h.famili,
    paket: nomorPaket,
    nomor: i + 1,
    kategori: cb.modul.find((m) => m.subject === h.subject)?.kategori ?? "Pilihan",
    sumber: "template",
    seed: `${seed}:p${nomorPaket}`,
  }));

  return { soal, kekurangan };
}

/**
 * Pastikan satu paket bukan hanya berjumlah 300, tetapi cocok per mapel dan
 * tipe soal. Fungsi ini dipakai sebelum satu byte pun ditulis ke bank paket.
 */
export function auditIsiPaket(cb, soal) {
  const masalah = [];
  if (soal.length !== cb.totalSoal) {
    masalah.push(`jumlah soal ${soal.length}, seharusnya ${cb.totalSoal}`);
  }
  for (const modul of cb.modul) {
    const milik = soal.filter((s) => s.subject === modul.subject);
    if (milik.length !== modul.jumlah) {
      masalah.push(`${modul.subject}: ${milik.length} soal, seharusnya ${modul.jumlah}`);
    }
    for (const tipe of [TYPES.MC, TYPES.MA, TYPES.SUB]) {
      const dapat = milik.filter((s) => s.type === tipe).length;
      const butuh = modul.tipe[tipe] ?? 0;
      if (dapat !== butuh) {
        masalah.push(`${modul.subject}/${NAMA_TIPE[tipe]}: ${dapat}, seharusnya ${butuh}`);
      }
    }
  }
  const id = soal.map((s) => s.id).filter(Boolean);
  if (new Set(id).size !== id.length) masalah.push("ada ID soal kembar di dalam paket");
  return { ok: masalah.length === 0, masalah };
}

export async function buatPaket({
  paket = 1,
  seed = "tka-2026",
  force = false,
  hanyaCetakBiru = false,
} = {}) {
  ensureDirs();
  const src = loadSource();
  const cb = cetakBiruPaket(src);

  console.log(tampilkanCetakBiru(cb));

  const cakupan = cakupanMesinAturan(cb, FAMILI);
  if (hanyaCetakBiru) {
    laporkanCakupan(cakupan);
    return cakupan;
  }

  const store = new JsonlStore(GENERATED_PATH());
  const seluruhSebelumnya = store.readAll();
  const dalamRentang = (s) => Number.isInteger(Number(s.paket)) && Number(s.paket) >= 1 && Number(s.paket) <= paket;
  const dipertahankan = force ? seluruhSebelumnya.filter((s) => !dalamRentang(s)) : seluruhSebelumnya;
  const adaSebelumnya = force ? dipertahankan : seluruhSebelumnya;

  // Pembanding: seluruh soal asli + apa pun yang sudah pernah dibuat.
  const korpus = new Corpus();
  for (const q of src.questions) {
    korpus.add(
      buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }),
    );
  }
  for (const g of adaSebelumnya) {
    korpus.add(buildProfile({ id: g.id, slot: g.slot, subject: g.subject, text: g.soal, choices: g.opsi, tables: g.tabel, konteks: g.konteks }));
  }

  const t0 = Date.now();
  const kekurangan = [];
  let dibuat = 0;
  let dilewati = 0;
  const siapTulis = [];
  const audit = [];

  for (let p = 1; p <= paket; p++) {
    const paketLama = adaSebelumnya.filter((s) => Number(s.paket) === p);
    if (paketLama.length) {
      const cekLama = auditIsiPaket(cb, paketLama);
      if (!cekLama.ok) {
        throw new Error(
          `Paket ${p} yang tersimpan belum utuh (${cekLama.masalah.join("; ")}). ` +
            `Jalankan lagi dengan --force agar diganti secara aman.`,
        );
      }
      dilewati += paketLama.length;
      audit.push({ paket: p, ...cekLama, sumber: "tersimpan" });
      process.stdout.write(`\r  paket ${p}/${paket} — sudah lengkap, dilewati   `);
      continue;
    }

    const { soal, kekurangan: kurangPaket } = susunIsiPaket(cb, { nomorPaket: p, seed, korpus });
    kekurangan.push(...kurangPaket);

    const cek = auditIsiPaket(cb, soal);
    audit.push({ paket: p, ...cek, sumber: "baru" });
    if (kurangPaket.length || !cek.ok) {
      const sebab = [...cek.masalah, ...kurangPaket.map((k) => `${k.subject}/${NAMA_TIPE[k.tipe]} kurang ${k.butuh - k.dapat}`)];
      throw new Error(
        `Paket ${p} dibatalkan sebelum disimpan karena belum tepat ${cb.totalSoal} soal: ${sebab.join("; ")}`,
      );
    }

    const dicap = soal.map((s) => ({ ...s, createdAt: new Date().toISOString() }));
    siapTulis.push(...dicap);
    dibuat += dicap.length;
    process.stdout.write(`\r  paket ${p}/${paket} — ${dibuat} soal dibuat   `);
  }

  /* Commit dilakukan sekali, setelah SEMUA paket lolos audit. Dengan --force,
     bank lama baru dihapus pada titik ini sehingga kegagalan di tengah proses
     tidak meninggalkan berkas kosong atau paket separuh. */
  if (force) store.replaceAll([...dipertahankan, ...siapTulis]);
  else store.appendAll(siapTulis);

  const detik = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n\nSelesai dalam ${detik} detik. Biaya API: US$0,00`);
  console.log(`  Soal baru dibuat: ${dibuat}. Soal lengkap yang dilewati: ${dilewati}.`);
  console.log(`  Total siap pakai: ${dibuat + dilewati} dari ${cb.totalSoal * paket} yang diminta cetak biru.`);
  if (force && dipertahankan.length) {
    console.log(`  ${dipertahankan.length} soal di luar paket 1–${paket} tetap dipertahankan.`);
  }

  const visual = siapTulis.reduce(
    (r, s) => {
      if (s.gambar?.unsur?.length) r.soal++;
      if (s.pembahasan?.gambar?.unsur?.length) r.pembahasan++;
      return r;
    },
    { soal: 0, pembahasan: 0 },
  );
  if (siapTulis.length) {
    console.log(`  Gambar otomatis: ${visual.soal} pada soal, ${visual.pembahasan} pada pembahasan.`);
  }

  laporkanKekurangan(kekurangan, cb, paket);

  const laporan = {
    cetakBiru: cb,
    cakupan,
    kekurangan,
    audit,
    visual,
    dibuat,
    dilewati,
    dipertahankan: dipertahankan.length,
    tersedia: dibuat + dilewati,
    diminta: cb.totalSoal * paket,
  };
  const berkas = path.join(config.exportDir, "laporan-paket.json");
  writeText(berkas, JSON.stringify(laporan, null, 2));
  console.log(`\n  Rincian tersimpan di ${berkas}`);

  return laporan;
}

function laporkanCakupan(c) {
  console.log(`\n── Yang bisa diisi mesin aturan sekarang ──\n`);
  console.log(`  ${"Mata pelajaran".padEnd(27)}${"Butuh".padStart(6)}${"Bisa".padStart(6)}${"Kurang".padStart(8)}`);
  console.log(`  ${"-".repeat(47)}`);
  for (const r of c.rinci) {
    const tanda = r.kurang === 0 ? "  lengkap" : "";
    console.log(
      `  ${r.subject.padEnd(27)}${String(r.jumlah).padStart(6)}${String(r.terisi).padStart(6)}` +
        `${String(r.kurang).padStart(8)}${tanda}`,
    );
  }
  console.log(`  ${"-".repeat(47)}`);
  console.log(
    `  ${"TOTAL".padEnd(27)}${String(c.totalSoal).padStart(6)}${String(c.totalTerisi).padStart(6)}` +
      `${String(c.totalKurang).padStart(8)}`,
  );
  const persen = Math.round((c.totalTerisi / c.totalSoal) * 100);
  console.log(`\n  ${c.totalTerisi} dari ${c.totalSoal} soal (${persen}%) bisa dibuat tanpa API.`);
  console.log(
    `  ${c.totalKurang} sisanya perlu jalur model, karena soalnya berupa bacaan panjang\n` +
      `  atau berbasis pengetahuan dunia nyata yang tidak bisa dirumuskan.`,
  );
}

function laporkanKekurangan(kekurangan, cb, paket) {
  if (!kekurangan.length) {
    console.log(`\n  Seluruh cetak biru terpenuhi.`);
    return;
  }

  // Kekurangan digabung antarpaket supaya laporannya ringkas.
  const gabung = new Map();
  for (const k of kekurangan) {
    const kunci = `${k.subject}|${k.tipe}`;
    const g = gabung.get(kunci) ?? { subject: k.subject, tipe: k.tipe, butuh: 0, dapat: 0 };
    g.butuh += k.butuh;
    g.dapat += k.dapat;
    gabung.set(kunci, g);
  }

  const daftar = [...gabung.values()].sort(
    (a, b) => b.butuh - b.dapat - (a.butuh - a.dapat),
  );
  const totalKurang = daftar.reduce((a, g) => a + (g.butuh - g.dapat), 0);

  console.log(`\n── Yang belum bisa diisi mesin aturan ──\n`);
  console.log(`  ${"Mata pelajaran".padEnd(27)}${"Tipe".padEnd(18)}${"Kurang".padStart(7)}`);
  console.log(`  ${"-".repeat(52)}`);
  for (const g of daftar) {
    const kurang = g.butuh - g.dapat;
    if (!kurang) continue;
    console.log(`  ${g.subject.padEnd(27)}${NAMA_TIPE[g.tipe].padEnd(18)}${String(kurang).padStart(7)}`);
  }
  console.log(`  ${"-".repeat(52)}`);
  console.log(`  ${"TOTAL".padEnd(45)}${String(totalKurang).padStart(7)}`);

  console.log(`\n  Dua cara menutupinya:`);
  console.log(`    1. Tambah famili aturan di src/template/families/ untuk mapel berangka`);
  console.log(`       seperti Kimia, Ekonomi, dan Matematika Tingkat Lanjut.`);
  console.log(`    2. Pakai jalur model untuk soal bacaan dan soal berbasis pengetahuan:`);
  console.log(`       node src/cli.mjs generate --packages ${paket}`);
}
