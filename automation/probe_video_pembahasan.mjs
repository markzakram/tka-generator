import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

/**
 * Penyelidik alamat video pembahasan.
 *
 * `VideoSolutionUrl` ternyata berisi ID video, bukan alamat yang bisa dibuka.
 * Berkas ini membuka pembahasan satu soal yang punya video, menekan pemutarnya,
 * lalu merekam permintaan jaringan yang menyusul — supaya cara menyusun
 * alamatnya diketahui dari kenyataan.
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
page.on("request", (req) => {
  const u = req.url();
  if (/\.(m3u8|mpd|mp4|ts|key)(\?|$)/i.test(u) || /video|stream|player|vimeo|youtu|cloudflare|bunny|mux/i.test(u)) {
    rekaman.push({ arah: "req", method: req.method(), url: u, post: (req.postData() ?? "").slice(0, 300) });
  }
});
page.on("response", async (res) => {
  try {
    const ct = res.headers()["content-type"] ?? "";
    if (!/pahamify\.com/i.test(res.url()) || !ct.includes("json")) return;
    const body = await res.text();
    if (!/video|Video|stream|playback|m3u8|mp4/.test(body)) return;
    rekaman.push({ arah: "res", status: res.status(), url: res.url(), body: body.slice(0, 1500) });
  } catch {
    /* diabaikan */
  }
});

if (!page.url().startsWith(RESULT_URL)) {
  await page.goto(RESULT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
}
await page.waitForTimeout(6_000);

// Buka akordeon mapel pertama, lalu buka pembahasan soal pertama.
await page.evaluate(() => {
  document.querySelector(".d-flex.align-items-center.flex-grow.pointer")?.click();
});
await page.waitForTimeout(3_500);
await page.evaluate(() => {
  document.querySelector(".questionIndex")?.parentElement?.click();
});
await page.waitForTimeout(7_000);

/* Cari apa pun yang menyerupai pemutar video di dalam panel pembahasan:
   iframe, unsur video, atau tombol bertuliskan "video". */
const jejak = await page.evaluate(() => {
  const keluar = { iframe: [], video: [], tombol: [] };
  for (const el of document.querySelectorAll("iframe")) keluar.iframe.push(el.src);
  for (const el of document.querySelectorAll("video")) {
    keluar.video.push(el.src || [...el.querySelectorAll("source")].map((s) => s.src).join("|"));
  }
  for (const el of document.querySelectorAll("*")) {
    const t = (el.textContent ?? "").trim().toLowerCase();
    if (t.length < 40 && /video|tonton|putar/.test(t) && el.children.length === 0) {
      keluar.tombol.push({ teks: el.textContent.trim(), kelas: el.className?.toString?.() ?? "" });
    }
  }
  keluar.tombol = keluar.tombol.slice(0, 8);
  return keluar;
});

// Bila ada tombol video, tekan lalu rekam lagi.
let ditekan = null;
if (jejak.tombol.length) {
  try {
    await page.getByText(jejak.tombol[0].teks, { exact: true }).first().click({ timeout: 8_000 });
    ditekan = jejak.tombol[0].teks;
    await page.waitForTimeout(8_000);
  } catch (err) {
    ditekan = `gagal: ${String(err.message).slice(0, 90)}`;
  }
}

const jejak2 = await page.evaluate(() => ({
  iframe: [...document.querySelectorAll("iframe")].map((e) => e.src),
  video: [...document.querySelectorAll("video")].map((e) => e.src || [...e.querySelectorAll("source")].map((s) => s.src).join("|")),
}));

await fs.writeFile(
  path.join(SESSION_DIR, "network-video.ndjson"),
  rekaman.map((r) => JSON.stringify(r)).join("\n"),
  "utf8",
);
await page.screenshot({ path: path.join(SESSION_DIR, "result-video.png") });

console.log(JSON.stringify({ jejakSebelum: jejak, ditekan, jejakSesudah: jejak2, jumlahRekaman: rekaman.length, contohRekaman: rekaman.slice(0, 6) }, null, 2));
process.exit(0);
