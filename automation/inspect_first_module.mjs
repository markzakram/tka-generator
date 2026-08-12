import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const NETWORK_PATH = path.join(SESSION_DIR, "network-first-module.ndjson");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const page =
  context.pages().find((item) => item.url().includes("tryout.pahamify.com")) ??
  (await context.newPage());

const records = [];
page.on("response", async (response) => {
  try {
    const request = response.request();
    const type = request.resourceType();
    const contentType = response.headers()["content-type"] ?? "";
    if (!(["xhr", "fetch"].includes(type) || contentType.includes("json"))) return;
    if (!/api-jarvis\.pahamify\.com/i.test(response.url())) return;
    records.push({
      at: new Date().toISOString(),
      method: request.method(),
      status: response.status(),
      url: response.url(),
      requestPostData: request.postData() ?? null,
      body: contentType.includes("json") ? await response.text() : "",
    });
  } catch {
    // Ignore transient response-body errors.
  }
});

if (!page.url().includes(`/event/${EVENT_ID}`)) {
  await page.goto(`https://tryout.pahamify.com/event/${EVENT_ID}#`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  await page.waitForTimeout(5_000);
}

const firstModule = page.locator(".module-item .base-card-wrapper").first();
await firstModule.click({ timeout: 30_000 });
await page.waitForTimeout(1_000);

const startButton = page.getByRole("button", { name: /Mulai Mengerjakan/i });
await startButton.click({ timeout: 30_000 });
await page.waitForURL(/\/question\//, { timeout: 60_000 });
await page.waitForTimeout(35_000);

await fs.writeFile(NETWORK_PATH, records.map((row) => JSON.stringify(row)).join("\n") + "\n", "utf8");
await fs.writeFile(path.join(SESSION_DIR, "first-module.html"), await page.content(), "utf8");
await page.screenshot({ path: path.join(SESSION_DIR, "first-module.png"), fullPage: true });
const snapshot = await page.evaluate(() => ({
  url: location.href,
  bodyText: document.body.innerText,
  localStorage: Object.fromEntries(Object.entries(localStorage)),
}));
await fs.writeFile(
  path.join(SESSION_DIR, "first-module-snapshot.json"),
  JSON.stringify(snapshot, null, 2),
  "utf8",
);
console.log(JSON.stringify({
  url: snapshot.url,
  networkResponses: records.length,
  bodyTextPreview: snapshot.bodyText.slice(0, 1_500),
}, null, 2));
process.exit(0);

