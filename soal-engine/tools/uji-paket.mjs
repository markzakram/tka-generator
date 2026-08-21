/**
 * Uji regresi paket lengkap tanpa menulis ke data/packages atau out/.
 *
 * Membuktikan empat kontrak yang paling penting untuk pemakaian sehari-hari:
 *  1. tepat 300 nomor;
 *  2. jumlah per mapel dan tipe cocok dengan cetak biru sumber;
 *  3. setiap pembahasan mendapat visual otomatis;
 *  4. seluruh butir lolos validator akhir.
 */

import { config } from "../src/config.mjs";
import { loadSource } from "../src/lib/source.mjs";
import { cetakBiruPaket } from "../src/lib/cetakbiru.mjs";
import { Corpus, buildProfile } from "../src/lib/similarity.mjs";
import { validateItem } from "../src/lib/validator.mjs";
import { susunIsiPaket, auditIsiPaket } from "../src/commands/paket.mjs";
import { buatDokumenPdf } from "../src/commands/pdf.mjs";
import { toHtml } from "../src/commands/export.mjs";

const src = loadSource();
const cb = cetakBiruPaket(src);
const korpus = new Corpus();
for (const q of src.questions) {
  korpus.add(
    buildProfile({
      id: `asli:${q.id}`,
      slot: q.id,
      subject: q.subject,
      text: q.text,
      choices: q.choices,
      tables: q.tabel,
    }),
  );
}

const { soal, kekurangan } = susunIsiPaket(cb, {
  nomorPaket: 1,
  seed: "uji-paket-300",
  korpus,
  thresholds: config.thresholds,
});
const audit = auditIsiPaket(cb, soal);
const validasi = soal.map(validateItem);
const bergalat = validasi.filter((v) => !v.ok);
const gambarSoal = soal.filter((s) => s.gambar?.unsur?.length).length;
const gambarPembahasan = soal.filter((s) => s.pembahasan?.gambar?.unsur?.length).length;
const contoh = soal.slice(0, 5);
const html = toHtml("Uji visual", contoh);
const jumlahSvgHtml = (html.match(/<svg class="diagram"/g) ?? []).length;
const hasilPdf = await buatDokumenPdf(contoh, {
  judul: "Uji visual paket TKA",
  subjudul: "Pengujian otomatis",
  denganKunci: true,
  keterangan: ["Berkas hanya dibangun di memori dan tidak ditulis ke workspace."],
});
const pdfSah = hasilPdf.buf.subarray(0, 5).toString("ascii") === "%PDF-" && hasilPdf.gambarGagal.length === 0;

console.log("\nUJI PAKET TKA 300 NOMOR\n");
for (const modul of cb.modul) {
  const isi = soal.filter((s) => s.subject === modul.subject);
  console.log(`  ${modul.subject.padEnd(29)} ${String(isi.length).padStart(3)}/${modul.jumlah}`);
}
console.log(`\n  Total                         ${soal.length}/${cb.totalSoal}`);
console.log(`  Gambar pada soal              ${gambarSoal}`);
console.log(`  Visual pada pembahasan        ${gambarPembahasan}/${soal.length}`);
console.log(`  Butir bergalat                ${bergalat.length}`);
console.log(`  SVG pada HTML contoh          ${jumlahSvgHtml}`);
console.log(`  PDF contoh di memori          ${pdfSah ? "sah" : "gagal"}`);

const masalah = [
  ...audit.masalah,
  ...kekurangan.map((k) => `${k.subject}/${k.tipe} kurang ${k.butuh - k.dapat}`),
  ...(gambarPembahasan === soal.length
    ? []
    : [`baru ${gambarPembahasan} dari ${soal.length} pembahasan yang memiliki visual`]),
  ...(jumlahSvgHtml >= contoh.length ? [] : ["HTML tidak menyisipkan seluruh visual pembahasan"]),
  ...(pdfSah ? [] : ["PDF dengan visual pembahasan gagal dibangun"]),
  ...bergalat.slice(0, 10).flatMap((v) => v.errors.map((e) => `${v.id}: ${e.pesan}`)),
];

if (masalah.length) {
  console.error("\nGAGAL\n  " + masalah.join("\n  "));
  process.exitCode = 1;
} else {
  console.log("\nLOLOS — paket tepat 300 nomor, distribusi sesuai referensi, dan visual pembahasan lengkap.");
}
