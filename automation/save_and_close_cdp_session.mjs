import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(import.meta.dirname, "..");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
await context.storageState({
  path: path.join(root, "session", "pahamify-event-95fceff3", "storage-state.json"),
});
await browser.close();
console.log("SESSION_SAVED_AND_DEDICATED_CHROME_CLOSED");

