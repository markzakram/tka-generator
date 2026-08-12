import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const NETWORK_PATH = path.join(SESSION_DIR, "network-event.ndjson");

await fs.mkdir(SESSION_DIR, { recursive: true });
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const page =
  context.pages().find((item) => item.url().includes(`/event/${EVENT_ID}`)) ??
  (await context.newPage());

const records = [];
page.on("response", async (response) => {
  try {
    const request = response.request();
    const type = request.resourceType();
    const contentType = response.headers()["content-type"] ?? "";
    if (!(["xhr", "fetch"].includes(type) || contentType.includes("json"))) return;
    if (!/pahamify\.com/i.test(response.url())) return;

    let body = "";
    if (contentType.includes("json")) body = await response.text();
    records.push({
      at: new Date().toISOString(),
      method: request.method(),
      status: response.status(),
      type,
      url: response.url(),
      requestPostData: request.postData() ?? null,
      body,
    });
  } catch {
    // Ignore unreadable browser-internal responses.
  }
});

if (!page.url().includes(`/event/${EVENT_ID}`)) {
  await page.goto(`https://tryout.pahamify.com/event/${EVENT_ID}#`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
} else {
  await page.reload({ waitUntil: "domcontentloaded", timeout: 120_000 });
}

await page.waitForTimeout(10_000);
await fs.writeFile(NETWORK_PATH, records.map((row) => JSON.stringify(row)).join("\n") + "\n", "utf8");
await fs.writeFile(path.join(SESSION_DIR, "event.html"), await page.content(), "utf8");
await page.screenshot({ path: path.join(SESSION_DIR, "event-inspected.png"), fullPage: true });

const snapshot = await page.evaluate(() => ({
  url: location.href,
  title: document.title,
  bodyText: document.body.innerText,
  links: [...document.querySelectorAll("a")].map((node) => ({ text: node.innerText, href: node.href })),
  buttons: [...document.querySelectorAll("button")].map((node) => ({ text: node.innerText, disabled: node.disabled })),
  localStorage: Object.fromEntries(Object.entries(localStorage)),
  sessionStorage: Object.fromEntries(Object.entries(sessionStorage)),
}));
await fs.writeFile(path.join(SESSION_DIR, "event-snapshot.json"), JSON.stringify(snapshot, null, 2), "utf8");

console.log(JSON.stringify({
  url: snapshot.url,
  title: snapshot.title,
  networkResponses: records.length,
  links: snapshot.links.length,
  buttons: snapshot.buttons.length,
  bodyTextPreview: snapshot.bodyText.slice(0, 1_000),
}, null, 2));
process.exit(0);

