import fs from "node:fs/promises";
import path from "node:path";
import { latexKeTeks } from "../soal-engine/src/lib/latex.mjs";

/**
 * Ekspor bank soal lengkap menjadi CSV.
 *
 * Tanpa pustaka luar: berkas Excel lama disusun memakai `@oai/artifact-tool`
 * yang berasal dari runtime lain dan tidak selalu ada. CSV dibuka Excel sama
 * baiknya, dan yang penting isinya tidak bergantung pada satu alat pun.
 *
 * Pembahasan ditulis apa adanya beserta pergantian barisnya. CSV memang
 * mengizinkannya asalkan selnya dikutip — dan sel yang dipangkas justru akan
 * menghilangkan langkah pengerjaan yang menjadi inti berkas ini.
 */

const ROOT = path.resolve(import.meta.dirname, "..");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const MASUK = path.join(WORK_DIR, "bank_soal_lengkap.json");
const KELUAR = path.join(WORK_DIR, "bank_soal_lengkap.csv");

/* LaTeX ikut diterjemahkan di sini. Tim akademik membaca berkas ini di Excel,
   dan "\dfrac{x+1}{x-1}" tidak terbaca oleh siapa pun di sana. Bentuk
   mentahnya tetap tersimpan di scraped_answers.json bila suatu saat perlu
   disusun ulang. */
const T = (v) => latexKeTeks(v ?? "");

/** Kutip satu sel CSV. Tanda kutip di dalamnya digandakan, sesuai RFC 4180. */
const sel = (nilai) => `"${String(nilai ?? "").replace(/"/g, '""')}"`;

const data = JSON.parse(await fs.readFile(MASUK, "utf8"));

const kepala = [
  "no_urut", "mapel", "kategori", "nomor_di_mapel", "tipe", "kesulitan",
  "soal", "opsi_a", "opsi_b", "opsi_c", "opsi_d", "opsi_e",
  "kunci_jawaban", "pembahasan",
  "video_judul", "video_dash", "video_hls",
  "peserta_total", "peserta_salah", "persen_salah",
  "gambar", "audio", "question_id",
];

const baris = data.soal.map((s, i) => {
  const o = s.choices ?? [];
  const st = s.statistik;
  return [
    i + 1,
    s.subject,
    s.category,
    s.questionNumber,
    s.type,
    s.difficulty,
    T(s.questionText),
    T(o[0]), T(o[1]), T(o[2]), T(o[3]), T(o[4]),
    s.kunciJawaban,
    T(s.pembahasanTeks),
    s.videoPembahasan?.judul ?? "",
    s.videoPembahasan?.dash480p ?? "",
    s.videoPembahasan?.hls ?? "",
    st?.totalPeserta ?? "",
    st?.totalSalah ?? "",
    st ? `${Math.round(st.bobotKesulitan * 100)}%` : "",
    s.mediaUrls ?? "",
    s.audioUrl ?? "",
    s.questionId,
  ].map(sel).join(",");
});

/* Tanda BOM di depan supaya Excel di Windows membaca berkasnya sebagai UTF-8,
   bukan sebagai halaman kode setempat — tanpa itu, seluruh huruf beraksen dan
   lambang matematika berubah menjadi aksara sampah. */
const isi = "﻿" + [kepala.join(","), ...baris].join("\r\n");

/* Berkas tujuan sering sedang dibuka di Excel, dan Windows menguncinya. Bila
   itu terjadi, hasilnya ditulis di sebelahnya — bukan dibiarkan gagal begitu
   saja. Ekspor yang batal karena satu jendela terbuka akan membuat orang
   mengira datanya yang bermasalah. */
let tujuan = KELUAR;
try {
  await fs.writeFile(tujuan, isi, "utf8");
} catch (err) {
  if (err.code !== "EBUSY" && err.code !== "EPERM") throw err;
  tujuan = KELUAR.replace(/\.csv$/, "-baru.csv");
  await fs.writeFile(tujuan, isi, "utf8");
  console.log(`Berkas lama sedang dibuka program lain, jadi ditulis sebagai berkas baru.`);
  console.log(`Tutup Excel, hapus yang lama, lalu ganti nama berkas ini.\n`);
}

const ukuran = (await fs.stat(tujuan)).size;
console.log(`Ditulis: ${tujuan}`);
console.log(`${baris.length} baris, ${kepala.length} kolom, ${Math.round(ukuran / 1024)} KB`);
