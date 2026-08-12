import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "session", "pahamify-event-95fceff3");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
const pages = context.pages();
const result = [];
for (let index = 0; index < pages.length; index += 1) {
  const page = pages[index];
  const snapshot = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    bodyText: document.body.innerText,
    buttons: [...document.querySelectorAll("button")].map((node) => ({
      text: node.innerText,
      disabled: node.disabled,
      className: node.className,
    })),
  })).catch(() => ({ url: page.url(), title: "", bodyText: "", buttons: [] }));
  result.push(snapshot);
  await page.screenshot({ path: path.join(OUT, `current-page-${index}.png`), fullPage: true }).catch(() => {});
}
await fs.writeFile(path.join(OUT, "current-pages.json"), JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify(result.map((item) => ({
  url: item.url,
  title: item.title,
  bodyTextPreview: item.bodyText.slice(0, 2_000),
  buttons: item.buttons,
})), null, 2));
process.exit(0);

