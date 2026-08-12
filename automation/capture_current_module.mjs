import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "session", "pahamify-event-95fceff3");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const page = context.pages().find((item) => item.url().includes("/question/"));
if (!page) throw new Error("Question page is not open");

const records = [];
page.on("response", async (response) => {
  try {
    const request = response.request();
    const contentType = response.headers()["content-type"] ?? "";
    if (!/api-jarvis\.pahamify\.com/i.test(response.url())) return;
    if (!(contentType.includes("json") || ["xhr", "fetch"].includes(request.resourceType()))) return;
    records.push({
      method: request.method(),
      status: response.status(),
      url: response.url(),
      requestPostData: request.postData() ?? null,
      body: contentType.includes("json") ? await response.text() : "",
    });
  } catch {
    // Ignore transient response errors.
  }
});

await page.reload({ waitUntil: "domcontentloaded", timeout: 120_000 });
await page.waitForTimeout(38_000);
await fs.writeFile(
  path.join(OUT, "network-current-module.ndjson"),
  records.map((row) => JSON.stringify(row)).join("\n") + "\n",
  "utf8",
);
console.log(JSON.stringify({
  url: page.url(),
  responseCount: records.length,
  questionResponses: records.filter((row) => /question/i.test(row.requestPostData ?? "")).length,
}, null, 2));
process.exit(0);

