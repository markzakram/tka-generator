import fs from "node:fs/promises";
import path from "node:path";
import { htmlKeTeks, ratakan, uraikanJson, paragrafPembahasan } from "./lib/teks.mjs";

/**
 * Penggabung bank soal dengan kunci, pembahasan, dan video pembahasannya.
 *
 * Kedua sisi datang dari endpoint yang berbeda dan diambil pada waktu yang
 * berbeda pula: soalnya dari `getQuestionDetail` sebelum tryout dikerjakan,
 * kuncinya dari `questionResult` sesudah hasilnya rilis. Penggabungannya
 * memakai `questionId`, bukan urutan — urutan bisa bergeser, jati diri tidak.
 *
 * Bila ada satu saja soal yang tidak berpasangan, berkas ini BERHENTI dan
 * melapor. Bank soal yang separuh kuncinya salah pasang jauh lebih berbahaya
 * daripada bank soal yang jelas-jelas kurang.
 */

const ROOT = path.resolve(import.meta.dirname, "..");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const BERKAS_SOAL = path.join(WORK_DIR, "scraped_questions.json");
const BERKAS_KUNCI = path.join(WORK_DIR, "scraped_answers.json");
const BERKAS_VIDEO = path.join(WORK_DIR, "scraped_videos.json");
const KELUARAN = path.join(WORK_DIR, "bank_soal_lengkap.json");

const baca = async (p) => JSON.parse(await fs.readFile(p, "utf8"));
const soalSumber = await baca(BERKAS_SOAL);
const kunciSumber = await baca(BERKAS_KUNCI);

/* Berkas video boleh belum ada — penggabungan tetap jalan, hanya alamatnya
   kosong. Menghentikan seluruh penggabungan karena videonya belum diambil akan
   menahan kunci dan pembahasan yang sudah lengkap. */
let petaVideo = new Map();
try {
  const videoSumber = JSON.parse(await fs.readFile(BERKAS_VIDEO, "utf8"));
  petaVideo = new Map(videoSumber.video.map((v) => [String(v.videoId), v]));
} catch {
  console.warn("Berkas video belum ada; alamat video dikosongkan.");
}

const petaKunci = new Map(kunciSumber.soal.map((k) => [k.questionId, k]));
const petaModul = new Map(soalSumber.modules.map((m) => [m.moduleId, m]));

const takBerpasangan = [];
const gabungan = soalSumber.questions.map((q) => {
  const k = petaKunci.get(q.questionId);
  if (!k) {
    takBerpasangan.push(q.questionId);
    return null;
  }
  const modul = petaModul.get(k.moduleId);

  /* Teksnya DITURUNKAN ULANG dari HTML mentah, bukan dipakai apa adanya dari
     hasil scrape. Pembersihnya sudah diperbaiki sesudah scrape berjalan —
     badan <style> tidak lagi bocor ke naskah, dan sel tabel tidak lagi
     menyatu menjadi angka yang bukan salah satunya. Menurunkan ulang jauh
     lebih murah daripada mengambil ulang tiga ratus soal dari jaringan, dan
     hasilnya sama persis sebab mentahnya memang disimpan. */
  const questionText = htmlKeTeks(q.questionHtml);
  const choices = (uraikanJson(q.choicesRawJson, []) ?? []).map((o) => ratakan(o));
  const pembahasanParagraf = paragrafPembahasan(k.pembahasanMentah);

  /* Mata pelajaran diambil dari NAMA MODUL, bukan dari medan `Section` pada
     jawaban. `Section` menyebut "Matematika" untuk dua modul yang berbeda —
     Matematika dan Matematika Tingkat Lanjut — sehingga memakainya akan
     melebur lima puluh soal dari dua mapel menjadi satu. */
  return {
    eventId: q.eventId,
    eventName: q.eventName,
    tryoutId: q.tryoutId,
    moduleId: q.moduleId,
    moduleName: q.moduleName,
    subject: modul?.subject ?? q.subject,
    category: modul?.category ?? q.category,
    questionNumber: q.questionNumber,
    questionId: q.questionId,
    type: q.type,
    difficulty: k.difficulty,

    questionText,
    questionHtml: q.questionHtml,
    choices,
    mediaUrls: q.mediaUrls,
    audioUrl: q.audioUrl,

    kunciJawaban: k.kunciJawaban,
    pembahasanTeks: pembahasanParagraf.join("\n\n"),
    pembahasanParagraf,
    pembahasanMedia: k.pembahasanMedia,
    videoPembahasanId: k.videoPembahasanId,
    videoPembahasanAda: k.videoPembahasanAda,
    videoPembahasan: (() => {
      const v = petaVideo.get(String(k.videoPembahasanId));
      if (!v || !v.pangkalDash) return null;
      return { judul: v.judul, dash480p: v.dash480p, hls: v.hls, thumbnail: v.thumbnail, timestamp: v.timestamp };
    })(),
    relatedChapters: k.relatedChapters,

    /* Statistik pengerjaan seluruh peserta ikut disimpan. Inilah satu-satunya
       ukuran kesukaran yang berdasar kenyataan, bukan penilaian penulis soal. */
    statistik: k.analisis
      ? {
          totalPeserta: k.analisis.total,
          totalSalah: k.analisis.totalWrong,
          bobotKesulitan: k.analisis.weight,
        }
      : null,

    sourceUrl: q.sourceUrl,
  };
});

if (takBerpasangan.length) {
  console.error(
    `${takBerpasangan.length} soal tidak menemukan pasangan kuncinya:\n  ${takBerpasangan.slice(0, 10).join("\n  ")}`,
  );
  process.exit(2);
}

/* ── Pemeriksaan kewajaran ──────────────────────────────────────────────── */
/* Kunci yang bentuknya tidak sesuai tipe soalnya lebih berbahaya daripada
   kunci yang hilang: ia terbaca sah oleh penyusun naskah lalu menyesatkan. */
const masalah = [];
for (const s of gabungan) {
  const huruf = s.kunciJawaban.split(",").map((x) => x.trim()).filter(Boolean);
  if (!huruf.length) masalah.push(`${s.subject} #${s.questionNumber}: kunci kosong`);
  else if (s.type === "MULTIPLE_CHOICE" && huruf.length !== 1) {
    masalah.push(`${s.subject} #${s.questionNumber}: pilihan ganda tetapi kuncinya ${huruf.length} huruf`);
  } else if (s.type === "SUB_QUESTIONS" && huruf.length !== s.choices.length) {
    masalah.push(
      `${s.subject} #${s.questionNumber}: ${s.choices.length} pernyataan tetapi kuncinya ${huruf.length} huruf`,
    );
  } else if (huruf.some((h) => !/^[A-E]$/.test(h))) {
    masalah.push(`${s.subject} #${s.questionNumber}: kunci memuat huruf di luar A–E (${s.kunciJawaban})`);
  }
  if (!s.pembahasanTeks) masalah.push(`${s.subject} #${s.questionNumber}: pembahasan kosong`);
}

const perMapel = {};
for (const s of gabungan) {
  perMapel[s.subject] ??= { soal: 0, berkunci: 0, berpembahasan: 0, bervideo: 0, beralamatVideo: 0 };
  perMapel[s.subject].soal += 1;
  if (s.kunciJawaban) perMapel[s.subject].berkunci += 1;
  if (s.pembahasanTeks) perMapel[s.subject].berpembahasan += 1;
  if (s.videoPembahasanAda) perMapel[s.subject].bervideo += 1;
  perMapel[s.subject].beralamatVideo ??= 0;
  if (s.videoPembahasan) perMapel[s.subject].beralamatVideo += 1;
}

await fs.writeFile(
  KELUARAN,
  JSON.stringify(
    {
      gabungPada: new Date().toISOString(),
      event: soalSumber.event,
      sumberKunci: kunciSumber.sumber,
      catatanVideo: kunciSumber.catatanVideo,
      ringkasan: {
        total: gabungan.length,
        berkunci: gabungan.filter((s) => s.kunciJawaban).length,
        berpembahasan: gabungan.filter((s) => s.pembahasanTeks).length,
        bervideo: gabungan.filter((s) => s.videoPembahasanAda).length,
        perMapel,
      },
      pemeriksaan: { jumlahMasalah: masalah.length, masalah: masalah.slice(0, 30) },
      soal: gabungan,
    },
    null,
    2,
  ),
  "utf8",
);

console.log(`Ditulis: ${KELUARAN}\n`);
console.log("mapel                         soal  kunci  pembahasan  video  alamat");
for (const [m, v] of Object.entries(perMapel)) {
  console.log(
    `  ${m.padEnd(28)}${String(v.soal).padStart(4)}${String(v.berkunci).padStart(7)}${String(v.berpembahasan).padStart(12)}${String(v.bervideo).padStart(7)}${String(v.beralamatVideo).padStart(7)}`,
  );
}
console.log(`\nPemeriksaan kewajaran: ${masalah.length} masalah`);
for (const m of masalah.slice(0, 12)) console.log(`  ${m}`);
