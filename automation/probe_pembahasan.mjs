import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Penyelidik pemuatan pembahasan.
 *
 * Kunci jawaban dan pembahasan baru dipanggil ketika nomor soal diklik. Susunan
 * DOM-nya belum diketahui, jadi berkas ini mencari sendiri: ia menyusuri unsur
 * kecil yang tulisannya berupa angka saja, mengkliknya, lalu merekam panggilan
 * jaringan yang menyusul. Yang dicatat adalah kenyataan, bukan tebakan.
 */
const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const RESULT_ID = "61c9fe43-2732-49f2-bc81-946fd5c0355e";
const RESULT_URL = `https://tryout.pahamify.com/result/${EVENT_ID}/${RESULT_ID}`;
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");

const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const page = context.pages().find((p) => p.url().includes("/result/")) ?? (await context.newPage());

const rekaman = [];
page.on("response", async (res) => {
  try {
    const req = res.request();
    if (!/pahamify\.com/i.test(res.url())) return;
    const ct = res.headers()["content-type"] ?? "";
    if (!ct.includes("json")) return;
    rekaman.push({
      at: new Date().toISOString(),
      status: res.status(),
      url: res.url(),
      requestPostData: req.postData() ?? null,
      body: await res.text(),
    });
  } catch {
    /* diabaikan */
  }
});

if (!page.url().startsWith(RESULT_URL)) {
  await page.goto(RESULT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
}
await page.waitForTimeout(7_000);

/* Akordeon mata pelajaran tertutup ketika halaman dibuka, dan nomor soal
   baru ada di dalamnya. Jadi dibuka dahulu, baru nomornya dicari. Tanpa
   langkah ini yang ketemu justru lencana skor — sama-sama berupa angka. */
const dibuka = await page.evaluate(() => {
  const baris = [...document.querySelectorAll(".d-flex.align-items-center.flex-grow.pointer")];
  baris.slice(0, 1).forEach((el) => el.click());
  return baris.length;
});
await page.waitForTimeout(4_000);

/* Nomor soal: unsur daun bertulisan angka, berukuran kecil, DAN berada di
   dalam wadah yang memuat banyak saudara serupa. Lencana skor tidak punya
   saudara semacam itu, sehingga tersaring sendirinya. */
const temuan = await page.evaluate(() => {
  const calon = [];
  for (const el of document.querySelectorAll("*")) {
    const t = (el.textContent ?? "").trim();
    if (!/^\d{1,3}$/.test(t)) continue;
    if (el.children.length > 0) continue;
    const k = el.getBoundingClientRect();
    if (k.width < 8 || k.width > 90) continue;
    const induk = el.parentElement?.parentElement;
    const saudara = induk ? [...induk.children].filter((c) => /^\d{1,3}$/.test((c.textContent ?? "").trim())).length : 0;
    calon.push({
      teks: t, saudara,
      kelas: el.className?.toString?.() ?? "",
      tag: el.tagName,
      indukKelas: el.parentElement?.className?.toString?.() ?? "",
    });
  }
  calon.sort((a, b) => b.saudara - a.saudara);
  return calon.slice(0, 5);
});

const sebelum = rekaman.length;
let diklik = null;
if (temuan.length) {
  try {
    const el = page.locator(`text="${temuan[0].teks}"`).first();
    await el.scrollIntoViewIfNeeded({ timeout: 8_000 });
    await el.click({ timeout: 10_000 });
    diklik = temuan[0];
  } catch (err) {
    diklik = { gagal: String(err.message).slice(0, 120) };
  }
}
await page.waitForTimeout(8_000);

await fs.writeFile(
  path.join(SESSION_DIR, "network-pembahasan.ndjson"),
  rekaman.map((r) => JSON.stringify(r)).join("\n"),
  "utf8",
);
await fs.writeFile(path.join(SESSION_DIR, "result-page-2.html"), await page.content(), "utf8");
await page.screenshot({ path: path.join(SESSION_DIR, "result-page-2.png") });

console.log(JSON.stringify({
  akordeonDibuka: dibuka,
  calonNomorSoal: temuan,
  diklik,
  panggilanSesudahKlik: rekaman.slice(sebelum).map((r) => {
    const pd = String(r.requestPostData ?? "");
    const nama = [...pd.matchAll(/(?:query|mutation)\s*(\w*)[^{]*\{\s*(?:\w+:\s*)?(\w+)/g)].map((m) => m[2]);
    return `${r.url.replace(/\?.*/, "")} -> ${nama.join(",") || "(bukan graphql)"}`;
  }),
}, null, 2));
process.exit(0);
