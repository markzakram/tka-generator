import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

/**
 * Jalankan Chrome dengan porta penyahgalatan terbuka, memakai profil yang sama
 * dengan sesi login Pahamify sebelumnya.
 *
 * Alamat halaman boleh diberikan sebagai argumen, sehingga skrip yang sama
 * dipakai untuk halaman event maupun halaman hasil — tanpa menyalin berkasnya.
 */
const ROOT = path.resolve(import.meta.dirname, "..");
const PROFILE_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3", "chrome-cdp-profile");
/* Letak Chrome dicari, bukan ditetapkan satu. Garis miring MAJU dipakai
   supaya jalannya selamat melewati heredoc dan penyalinan antarberkas —
   Node menerimanya di Windows sama saja dengan garis miring balik. */
const CALON_CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  `${process.env.LOCALAPPDATA ?? ""}/Google/Chrome/Application/chrome.exe`.replace(/\\/g, "/"),
];
const CHROME = CALON_CHROME.find((jalan) => { try { return fsSync.existsSync(jalan); } catch { return false; } });
if (!CHROME) throw new Error(`Chrome tidak ditemukan di: ${CALON_CHROME.join(", ")}`);
const ALAMAT =
  process.argv[2] ?? "https://tryout.pahamify.com/event/95fceff3-0f8f-463d-8515-fcedcf865550#";

await fs.mkdir(PROFILE_DIR, { recursive: true });

const child = spawn(
  CHROME,
  [
    "--remote-debugging-port=9223",
    "--remote-debugging-address=127.0.0.1",
    `--user-data-dir=${PROFILE_DIR}`,
    "--no-first-run",
    "--no-default-browser-check",
    ALAMAT,
  ],
  { detached: true, stdio: "ignore", windowsHide: false },
);
child.unref();
console.log(JSON.stringify({ status: "chrome_started", pid: child.pid, url: ALAMAT }, null, 2));
