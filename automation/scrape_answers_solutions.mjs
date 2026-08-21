import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { uraikanJson, ratakan, ambilMedia, paragrafPembahasan } from "./lib/teks.mjs";

/**
 * Pengambil kunci jawaban, pembahasan, dan video pembahasan.
 *
 * Scraper soal yang lama sengaja mencatat `answerStatus: "Tidak dikembalikan
 * oleh endpoint soal"` — dan itu benar: `getQuestionDetail` memang tidak
 * memuat kuncinya. Yang memuatnya adalah endpoint LAPORAN, dan baru dapat
 * dipanggil sesudah tryout dikerjakan dan hasilnya dirilis.
 *
 * Jalannya dua tahap, mengikuti apa yang benar-benar dilakukan halaman hasil:
 *
 *   1. `examResult(eventId, tryoutId)` mengembalikan daftar hasil per soal,
 *      masing-masing dengan `id` — inilah questionResultId.
 *   2. `questionResult(questionResultId)` mengembalikan `Answer`, `Solution`,
 *      dan `VideoSolutionUrl` untuk soal itu.
 *
 * Keduanya diketahui dari merekam lalu lintas halaman hasil, bukan ditebak.
 */

const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const TRYOUT_ID = process.argv[2] ?? "61c9fe43-2732-49f2-bc81-946fd5c0355e";
const RESULT_URL = `https://tryout.pahamify.com/result/${EVENT_ID}/${TRYOUT_ID}`;
const API_LAPORAN = "https://api-jarvis.pahamify.com/examreport/graphql";

const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const STATUS_PATH = path.join(SESSION_DIR, "scrape-kunci-status.json");
const KELUARAN = path.join(WORK_DIR, "scraped_answers.json");

const SERENTAK = 4;
const JEDA_MS = 125;
const PERCOBAAN = 3;

await fs.mkdir(WORK_DIR, { recursive: true });

async function tulisStatus(status, tambahan = {}) {
  await fs.writeFile(
    STATUS_PATH,
    JSON.stringify({ status, updatedAt: new Date().toISOString(), ...tambahan }, null, 2),
    "utf8",
  );
}

const QUERY_HASIL = `
  query ($eventId: String!, $tryoutId: String!, $fromArchive: Boolean) {
    item: examResult(eventId: $eventId, tryoutId: $tryoutId, fromArchive: $fromArchive) {
      id
      eventId
      tryoutId
      score
      scoreGeneratedDate
      moduleResults {
        moduleId
        reportHistories {
          score
          status
          questionResults {
            id
            questionId
            answerChoice
            isCorrect
            point
            analysis { total totalWrong totalTimeSpent weight }
          }
        }
      }
    }
  }
`;

const QUERY_SOAL = `
  query ($questionResultId: String!, $fromArchive: Boolean) {
    item: questionResult(questionResultId: $questionResultId, fromArchive: $fromArchive) {
      questionId
      answerChoice
      isCorrect
      point
      analysis { total totalWrong totalTimeSpent weight }
      question {
        QuestionTestId
        Section
        Type
        Difficulty
        Answer
        Solution
        VideoSolutionUrl
        QuestionContent
        ChoiceArray
        Meta
        RelatedChapters
      }
    }
  }
`;

/* ── Sambungan dan wewenang ─────────────────────────────────────────────── */

await tulisStatus("connecting");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
let page = context.pages().find((p) => p.url().includes("tryout.pahamify.com"));
if (!page) page = await context.newPage();

/**
 * Kepala permintaan diambil dari permintaan SUNGGUHAN yang dikirim halaman
 * hasil, bukan disusun sendiri. Susunan yang ditebak akan ditolak diam-diam
 * oleh gerbangnya, dan penolakan itu sulit dibedakan dari data yang memang
 * kosong.
 */
await tulisStatus("capturing_authenticated_request");
let selesaikanKepala;
const kepalaPromise = new Promise((resolve) => {
  selesaikanKepala = resolve;
});
const dengar = async (request) => {
  if (request.url() !== API_LAPORAN) return;
  if (!String(request.postData() ?? "").includes("examResult(")) return;
  selesaikanKepala(await request.allHeaders());
};
page.on("request", dengar);
await page.goto(RESULT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });

const kepalaTertangkap = await Promise.race([
  kepalaPromise,
  new Promise((_, tolak) =>
    setTimeout(() => tolak(new Error("Permintaan berwewenang tidak tertangkap")), 45_000),
  ),
]);
page.off("request", dengar);

const kepala = { "content-type": "application/json", accept: "application/json" };
for (const [nama, nilai] of Object.entries(kepalaTertangkap)) {
  const k = nama.toLowerCase();
  if (["authorization", "x-api-key", "x-client-version"].includes(k)) kepala[k] = nilai;
}
if (!kepala.authorization) {
  const kue = await context.cookies("https://tryout.pahamify.com");
  const vuex = kue.find((c) => c.name === "vuex");
  if (!vuex) throw new Error("Wewenang tidak ditemukan, baik dari permintaan maupun dari kue");
  kepala.authorization = JSON.parse(decodeURIComponent(vuex.value)).auth.token;
}

async function kirim(query, variables) {
  const res = await context.request.post(API_LAPORAN, {
    headers: kepala,
    data: { query, variables },
    timeout: 60_000,
  });
  const teks = await res.text();
  const muatan = JSON.parse(teks);
  if (!res.ok() || muatan.errors) {
    throw new Error(`HTTP ${res.status()}: ${teks.slice(0, 400)}`);
  }
  return muatan.data;
}

/* ── Tahap 1: daftar hasil per soal ─────────────────────────────────────── */

await tulisStatus("fetching_exam_result");
const hasil = (
  await kirim(QUERY_HASIL, { eventId: EVENT_ID, tryoutId: TRYOUT_ID, fromArchive: false })
).item;
if (!hasil) throw new Error("examResult kosong — pastikan tryout sudah dikerjakan dan hasilnya rilis");

const antrean = [];
for (const modul of hasil.moduleResults ?? []) {
  for (const riwayat of modul.reportHistories ?? []) {
    for (const [urut, qr] of (riwayat.questionResults ?? []).entries()) {
      antrean.push({
        moduleId: modul.moduleId,
        questionResultId: qr.id,
        questionId: qr.questionId,
        nomorDalamModul: urut + 1,
        jawabanSiswa: qr.answerChoice ?? "",
        benar: Boolean(qr.isCorrect),
        poin: qr.point ?? 0,
        analisis: qr.analysis ?? null,
      });
    }
  }
}
if (!antrean.length) throw new Error("Tidak ada questionResult pada hasil tryout ini");

/* ── Tahap 2: kunci, pembahasan, dan video per soal ─────────────────────── */

const keluaran = new Array(antrean.length);
let selesai = 0;
let gagal = 0;

async function ambilSatu(tugas, indeks) {
  let galatTerakhir;
  for (let coba = 1; coba <= PERCOBAAN; coba += 1) {
    try {
      const data = await kirim(QUERY_SOAL, {
        questionResultId: tugas.questionResultId,
        fromArchive: false,
      });
      const item = data.item;
      if (!item) throw new Error("questionResult kosong");
      const q = item.question ?? {};

      const pembahasanParagraf = paragrafPembahasan(q.Solution);
      const isiSoal = uraikanJson(q.QuestionContent, []);
      const opsiMentah = uraikanJson(q.ChoiceArray, []);
      const meta = uraikanJson(q.Meta, {});

      /* VideoSolutionUrl berisi ID video, bukan alamat lengkap. Disimpan apa
         adanya DAN ditandai jenisnya, supaya pembaca berkas ini tidak mengira
         ia sudah berupa tautan yang bisa dibuka. */
      const videoId = String(q.VideoSolutionUrl ?? "").trim();

      keluaran[indeks] = {
        eventId: EVENT_ID,
        tryoutId: TRYOUT_ID,
        moduleId: tugas.moduleId,
        questionId: q.QuestionTestId ?? tugas.questionId,
        questionResultId: tugas.questionResultId,
        nomorDalamModul: tugas.nomorDalamModul,
        section: q.Section ?? "",
        type: q.Type ?? "",
        difficulty: q.Difficulty ?? "",

        kunciJawaban: String(q.Answer ?? "").trim(),
        kunciMentah: q.Answer ?? null,

        pembahasanTeks: pembahasanParagraf.join("\n\n"),
        pembahasanParagraf,
        pembahasanMentah: q.Solution ?? null,
        pembahasanMedia: [...new Set(ambilMedia(String(q.Solution ?? "")))],

        videoPembahasanId: videoId,
        videoPembahasanAda: videoId !== "",

        soalTeks: ratakan(isiSoal),
        opsi: Array.isArray(opsiMentah) ? opsiMentah.map((o) => ratakan(o)) : [],
        relatedChapters: uraikanJson(q.RelatedChapters, []),
        audioUrl: meta.AudioFileUrl ?? "",

        jawabanSiswa: tugas.jawabanSiswa,
        siswaBenar: tugas.benar,
        poin: tugas.poin,
        analisis: tugas.analisis,
      };

      selesai += 1;
      if (selesai % 25 === 0 || selesai === antrean.length) {
        console.log(`PROGRESS ${selesai}/${antrean.length}`);
        await tulisStatus("scraping", { selesai, total: antrean.length, gagal });
      }
      return;
    } catch (err) {
      galatTerakhir = err;
      if (coba < PERCOBAAN) await new Promise((r) => setTimeout(r, coba * 1_000));
    }
  }

  gagal += 1;
  selesai += 1;
  keluaran[indeks] = {
    ...tugas,
    eventId: EVENT_ID,
    tryoutId: TRYOUT_ID,
    kunciJawaban: "",
    pembahasanTeks: "",
    videoPembahasanId: "",
    videoPembahasanAda: false,
    galat: String(galatTerakhir?.message ?? galatTerakhir),
  };
}

await tulisStatus("scraping", { selesai: 0, total: antrean.length, gagal: 0 });
let berikutnya = 0;
await Promise.all(
  Array.from({ length: SERENTAK }, async () => {
    while (true) {
      const i = berikutnya;
      berikutnya += 1;
      if (i >= antrean.length) break;
      await ambilSatu(antrean[i], i);
      await new Promise((r) => setTimeout(r, JEDA_MS));
    }
  }),
);

/* ── Ringkasan dan penulisan ────────────────────────────────────────────── */

const berkunci = keluaran.filter((k) => k.kunciJawaban).length;
const berpembahasan = keluaran.filter((k) => k.pembahasanTeks).length;
const bervideo = keluaran.filter((k) => k.videoPembahasanAda).length;

await fs.writeFile(
  KELUARAN,
  JSON.stringify(
    {
      scrapedAt: new Date().toISOString(),
      sumber: RESULT_URL,
      eventId: EVENT_ID,
      tryoutId: TRYOUT_ID,
      examResultId: hasil.id,
      skor: hasil.score,
      ringkasan: {
        total: keluaran.length,
        berkunci,
        berpembahasan,
        bervideo,
        gagal,
      },
      catatanVideo:
        "videoPembahasanId adalah ID video pada sistem Pahamify, bukan alamat yang bisa langsung dibuka.",
      soal: keluaran,
    },
    null,
    2,
  ),
  "utf8",
);

await tulisStatus(gagal ? "completed_with_errors" : "completed", {
  selesai,
  total: antrean.length,
  gagal,
  keluaran: KELUARAN,
});

console.log(
  JSON.stringify({ total: keluaran.length, berkunci, berpembahasan, bervideo, gagal, keluaran: KELUARAN }, null, 2),
);
process.exit(gagal ? 4 : 0);
