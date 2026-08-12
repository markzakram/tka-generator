import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const EVENT_URL = "https://tryout.pahamify.com/event/95fceff3-0f8f-463d-8515-fcedcf865550#";
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const PROFILE_DIR = path.join(SESSION_DIR, "chrome-profile");
const STATE_PATH = path.join(SESSION_DIR, "storage-state.json");
const STATUS_PATH = path.join(SESSION_DIR, "login-status.json");
const NETWORK_PATH = path.join(SESSION_DIR, "network-login.ndjson");

await fs.mkdir(SESSION_DIR, { recursive: true });

async function writeStatus(status, extra = {}) {
  await fs.writeFile(
    STATUS_PATH,
    JSON.stringify({ status, updatedAt: new Date().toISOString(), ...extra }, null, 2),
    "utf8",
  );
}

await writeStatus("starting", { eventUrl: EVENT_URL });

const context = await chromium.launchPersistentContext(PROFILE_DIR, {
  headless: false,
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  viewport: null,
  args: ["--start-maximized"],
});

const page = context.pages()[0] ?? (await context.newPage());
let browserClosed = false;
context.on("close", () => {
  browserClosed = true;
});

page.on("response", async (response) => {
  try {
    const request = response.request();
    const type = request.resourceType();
    const contentType = response.headers()["content-type"] ?? "";
    if (!(["xhr", "fetch"].includes(type) || contentType.includes("json"))) return;
    if (!/pahamify\.com/i.test(response.url())) return;

    let body = "";
    if (contentType.includes("json")) {
      body = (await response.text()).slice(0, 20_000);
    }
    const record = {
      at: new Date().toISOString(),
      method: request.method(),
      status: response.status(),
      type,
      url: response.url(),
      requestPostData: request.postData()?.slice(0, 5_000) ?? null,
      body,
    };
    await fs.appendFile(NETWORK_PATH, `${JSON.stringify(record)}\n`, "utf8");
  } catch {
    // Some browser-internal responses have no readable body; they are nonessential.
  }
});

await page.goto(EVENT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
await writeStatus("waiting_for_login", { currentUrl: page.url() });
console.log("LOGIN_REQUIRED");
console.log("Silakan login di jendela Chrome. Halaman akan tertutup otomatis setelah event terdeteksi.");

const deadline = Date.now() + 30 * 60 * 1000;
let authenticated = false;

while (Date.now() < deadline && !authenticated && !browserClosed) {
  await new Promise((resolve) => setTimeout(resolve, 1_500));
  const pages = context.pages();
  const candidate = pages.find((item) => item.url().includes("tryout.pahamify.com")) ?? pages.at(-1);
  if (!candidate) continue;

  try {
    const text = await candidate.locator("body").innerText({ timeout: 5_000 });
    authenticated =
      candidate.url().includes("/event/95fceff3-0f8f-463d-8515-fcedcf865550") &&
      /Detail Tryout/i.test(text) &&
      /Mata Pelajaran Wajib/i.test(text);
    if (authenticated) {
      await candidate.waitForTimeout(5_000);
      await context.storageState({ path: STATE_PATH });
      await candidate.screenshot({ path: path.join(SESSION_DIR, "logged-in.png"), fullPage: true });
      await writeStatus("authenticated", { currentUrl: candidate.url() });
      console.log("LOGIN_SAVED");
    }
  } catch {
    // Page may be navigating while the user completes login.
  }
}

if (!authenticated && !browserClosed) {
  await context.storageState({ path: STATE_PATH });
  await writeStatus("timeout", { currentUrl: page.url() });
  console.error("LOGIN_TIMEOUT");
  process.exitCode = 2;
} else if (!authenticated && browserClosed) {
  await writeStatus("browser_closed_before_detection");
  console.error("BROWSER_CLOSED_BEFORE_DETECTION");
  process.exitCode = 3;
}

if (!browserClosed) await context.close();
