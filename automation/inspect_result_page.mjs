import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Perekam lalu lintas halaman hasil tryout.
 *
 * Kunci jawaban dan pembahasan tidak dikembalikan oleh endpoint soal — scraper
 * lama sudah mencatatnya sebagai "Tidak dikembalikan oleh endpoint soal". Yang
 * mengembalikannya adalah halaman HASIL, dan pemanggilannya baru terjadi
 * setelah tryout dikerjakan. Berkas ini merekam pemanggilan itu apa adanya,
 * supaya bentuk query dan nama medannya diketahui dari kenyataan, bukan ditebak.
 */
const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const RESULT_ID = process.argv[2] ?? "61c9fe43-2732-49f2-bc81-946fd5c0355e";
const RESULT_URL = `https://tryout.pahamify.com/result/${EVENT_ID}/${RESULT_ID}`;

const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const NDJSON = path.join(SESSION_DIR, "network-result.ndjson");

await fs.mkdir(SESSION_DIR, { recursive: true });

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const page =
  context.pages().find((p) => p.url().includes("/result/")) ?? (await context.newPage());

const rekaman = [];
page.on("response", async (response) => {
  try {
    const req = response.request();
    const ct = response.headers()["content-type"] ?? "";
    if (!/pahamify\.com/i.test(response.url())) return;
    if (!(["xhr", "fetch"].includes(req.resourceType()) || ct.includes("json"))) return;
    rekaman.push({
      at: new Date().toISOString(),
      method: req.method(),
      status: response.status(),
      url: response.url(),
      requestPostData: req.postData() ?? null,
      body: ct.includes("json") ? await response.text() : "",
    });
  } catch {
    /* tanggapan internal peramban yang tidak terbaca diabaikan */
  }
});

await page.goto(RESULT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
await page.waitForTimeout(6_000);

/* Pembahasan baru dimuat setelah nomor soalnya diklik — halaman hasil sendiri
   hanya menampilkan skor. Beberapa kemungkinan pemilih dicoba berurutan sebab
   susunan DOM-nya belum diketahui. */
const kandidat = [
  ".question-number-item",
  "[class*='question-number']",
  "[class*='number-item']",
  ".discussion-item",
  "[class*='soal'] button",
];
let diklik = null;
for (const pilih of kandidat) {
  const el = page.locator(pilih).first();
  if ((await el.count()) === 0) continue;
  try {
    await el.click({ timeout: 8_000 });
    diklik = pilih;
    break;
  } catch {
    /* coba pemilih berikutnya */
  }
}
if (!diklik) {
  // Cadangan terakhir: klik unsur mana pun yang tulisannya persis "1".
  try {
    await page.getByText("1", { exact: true }).first().click({ timeout: 8_000 });
    diklik = "teks '1'";
  } catch {
    /* dibiarkan; rekaman halaman utamanya tetap berguna */
  }
}
await page.waitForTimeout(6_000);

await fs.writeFile(NDJSON, rekaman.map((r) => JSON.stringify(r)).join("\n"), "utf8");
await fs.writeFile(path.join(SESSION_DIR, "result-page.html"), await page.content(), "utf8");
await page.screenshot({ path: path.join(SESSION_DIR, "result-page.png"), fullPage: false });

const ringkas = new Map();
for (const r of rekaman) {
  const kunci = r.url.replace(/\?.*/, "");
  const op = [...String(r.requestPostData ?? "").matchAll(/(?:query|mutation)[^{]*\{\s*(?:\w+:\s*)?(\w+)/g)]
    .map((m) => m[1])
    .join(",");
  const k = `${kunci} ${op}`;
  ringkas.set(k, (ringkas.get(k) ?? 0) + 1);
}

console.log(JSON.stringify({
  url: RESULT_URL,
  judulHalaman: await page.title(),
  nomorSoalDiklik: diklik,
  jumlahRekaman: rekaman.length,
  ndjson: NDJSON,
  panggilan: [...ringkas.entries()].map(([k, n]) => `${n}x ${k}`),
}, null, 2));
