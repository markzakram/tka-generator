import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const PROFILE_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3", "chrome-cdp-profile");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EVENT_URL = "https://tryout.pahamify.com/event/95fceff3-0f8f-463d-8515-fcedcf865550#";

await fs.mkdir(PROFILE_DIR, { recursive: true });

const child = spawn(
  CHROME,
  [
    "--remote-debugging-port=9223",
    "--remote-debugging-address=127.0.0.1",
    `--user-data-dir=${PROFILE_DIR}`,
    "--no-first-run",
    "--no-default-browser-check",
    EVENT_URL,
  ],
  { detached: true, stdio: "ignore", windowsHide: false },
);
child.unref();
console.log(JSON.stringify({ status: "chrome_started", pid: child.pid, profileDir: PROFILE_DIR }));

