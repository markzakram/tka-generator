import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const CDP_URL = "http://127.0.0.1:9223";
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const STATE_PATH = path.join(SESSION_DIR, "storage-state.json");
const STATUS_PATH = path.join(SESSION_DIR, "login-status.json");

await fs.mkdir(SESSION_DIR, { recursive: true });

async function writeStatus(status, extra = {}) {
  await fs.writeFile(
    STATUS_PATH,
    JSON.stringify({ status, updatedAt: new Date().toISOString(), ...extra }, null, 2),
    "utf8",
  );
}

await writeStatus("connecting_to_normal_chrome");

let browser;
const connectDeadline = Date.now() + 2 * 60 * 1000;
while (!browser && Date.now() < connectDeadline) {
  try {
    browser = await chromium.connectOverCDP(CDP_URL);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
}

if (!browser) {
  await writeStatus("cdp_connection_failed");
  process.exit(2);
}

const context = browser.contexts()[0];
await writeStatus("waiting_for_login_normal_chrome");

const loginDeadline = Date.now() + 30 * 60 * 1000;
while (Date.now() < loginDeadline) {
  const pages = context.pages();
  for (const page of pages) {
    try {
      const text = await page.locator("body").innerText({ timeout: 3_000 });
      const authenticated =
        page.url().includes(`/event/${EVENT_ID}`) &&
        /Detail Tryout/i.test(text) &&
        /Mata Pelajaran Wajib/i.test(text);
      if (!authenticated) continue;

      await page.waitForTimeout(3_000);
      await context.storageState({ path: STATE_PATH });
      await page.screenshot({ path: path.join(SESSION_DIR, "logged-in.png"), fullPage: true });
      await writeStatus("authenticated", { currentUrl: page.url() });
      process.exit(0);
    } catch {
      // Ignore transient navigation and closed-popup errors while login is in progress.
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 1_500));
}

await writeStatus("timeout");
process.exit(3);

