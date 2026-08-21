import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Penerjemah ID video pembahasan menjadi alamat yang benar-benar bisa dibuka.
 *
 * Medan `VideoSolutionUrl` pada jawaban hanya berisi bilangan seperti 400863 —
 * bukan alamat, meski namanya berkata demikian. Alamat sesungguhnya diperoleh
 * dari satu panggilan REST tersendiri:
 *
 *   GET /video/info/{videoId}?tryoutId={tryoutId}
 *
 * yang mengembalikan `s3Url` (pangkal berkas DASH) dan `hlsUrl` (pangkal
 * berkas HLS). Cara ini diketahui dengan merekam apa yang dilakukan pemutar
 * video di halaman pembahasan, bukan ditebak dari bentuk ID-nya.
 */

const TRYOUT_ID = process.argv[2] ?? "61c9fe43-2732-49f2-bc81-946fd5c0355e";
const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const RESULT_URL = `https://tryout.pahamify.com/result/${EVENT_ID}/${TRYOUT_ID}`;
const API_VIDEO = "https://api-jarvis.pahamify.com/video/info";

const ROOT = path.resolve(import.meta.dirname, "..");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const BERKAS_KUNCI = path.join(WORK_DIR, "scraped_answers.json");
const KELUARAN = path.join(WORK_DIR, "scraped_videos.json");

const SERENTAK = 4;
const PERCOBAAN = 3;

const kunci = JSON.parse(await fs.readFile(BERKAS_KUNCI, "utf8"));
const idUnik = [...new Set(kunci.soal.map((s) => s.videoPembahasanId).filter(Boolean))];
if (!idUnik.length) throw new Error("Tidak ada ID video pada berkas jawaban");

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
let page = context.pages().find((p) => p.url().includes("tryout.pahamify.com"));
if (!page) page = await context.newPage();

/* Wewenang diambil dari permintaan sungguhan halaman hasil, sama seperti
   scraper kunci — susunan kepala yang ditebak ditolak diam-diam. */
let selesaikan;
const kepalaPromise = new Promise((r) => {
  selesaikan = r;
});
const dengar = async (req) => {
  if (!req.url().includes("api-jarvis.pahamify.com")) return;
  const h = await req.allHeaders();
  if (h.authorization) selesaikan(h);
};
page.on("request", dengar);
await page.goto(RESULT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
const kepalaTertangkap = await Promise.race([
  kepalaPromise,
  new Promise((_, tolak) => setTimeout(() => tolak(new Error("Wewenang tidak tertangkap")), 45_000)),
]);
page.off("request", dengar);

const kepala = { accept: "application/json" };
for (const [n, v] of Object.entries(kepalaTertangkap)) {
  const k = n.toLowerCase();
  if (["authorization", "x-api-key", "x-client-version"].includes(k)) kepala[k] = v;
}

const hasil = new Array(idUnik.length);
let selesaiJml = 0;
let gagal = 0;

async function ambil(videoId, indeks) {
  let galatTerakhir;
  for (let coba = 1; coba <= PERCOBAAN; coba += 1) {
    try {
      const res = await context.request.get(
        `${API_VIDEO}/${encodeURIComponent(videoId)}?tryoutId=${encodeURIComponent(TRYOUT_ID)}`,
        { headers: kepala, timeout: 45_000 },
      );
      const teks = await res.text();
      if (!res.ok()) throw new Error(`HTTP ${res.status()}: ${teks.slice(0, 200)}`);
      const muatan = JSON.parse(teks);
      const v = Array.isArray(muatan) ? muatan[0] : muatan;
      if (!v) throw new Error("tanggapan kosong");

      /* `s3Url` adalah PANGKAL, tanpa akhiran. Berkas nyatanya bernama
         `{pangkal}-480p.mpd` untuk DASH; mutu lain memakai pola yang sama. */
      const pangkal = String(v.s3Url ?? "");
      hasil[indeks] = {
        videoId: String(videoId),
        judul: v.title ?? "",
        pangkalDash: pangkal,
        dash480p: pangkal ? `${pangkal}-480p.mpd` : "",
        hls: v.hlsUrl ?? "",
        thumbnail: v.thumbnail ?? "",
        lessonId: v.lessonId ?? null,
        timestamp: v.timestamp ?? [],
      };
      selesaiJml += 1;
      if (selesaiJml % 50 === 0 || selesaiJml === idUnik.length) {
        console.log(`PROGRESS ${selesaiJml}/${idUnik.length}`);
      }
      return;
    } catch (err) {
      galatTerakhir = err;
      if (coba < PERCOBAAN) await new Promise((r) => setTimeout(r, coba * 800));
    }
  }
  gagal += 1;
  selesaiJml += 1;
  hasil[indeks] = { videoId: String(videoId), galat: String(galatTerakhir?.message ?? galatTerakhir) };
}

let berikut = 0;
await Promise.all(
  Array.from({ length: SERENTAK }, async () => {
    while (true) {
      const i = berikut;
      berikut += 1;
      if (i >= idUnik.length) break;
      await ambil(idUnik[i], i);
      await new Promise((r) => setTimeout(r, 100));
    }
  }),
);

const berhasil = hasil.filter((h) => h.pangkalDash);
await fs.writeFile(
  KELUARAN,
  JSON.stringify(
    {
      scrapedAt: new Date().toISOString(),
      tryoutId: TRYOUT_ID,
      ringkasan: { total: idUnik.length, berhasil: berhasil.length, gagal },
      catatan:
        "dash480p dan hls adalah alamat berkas video; keduanya di belakang gerbang berwewenang, " +
        "jadi tetap memerlukan sesi login untuk diunduh.",
      video: hasil,
    },
    null,
    2,
  ),
  "utf8",
);

console.log(JSON.stringify({ total: idUnik.length, berhasil: berhasil.length, gagal, keluaran: KELUARAN }, null, 2));
process.exit(gagal ? 4 : 0);
