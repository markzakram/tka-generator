import fs from "node:fs";
import path from "node:path";

/**
 * Penyimpanan JSONL yang bisa disambung.
 *
 * 300 solve dan 3.000 generate adalah pekerjaan panjang; kalau proses putus di tengah,
 * hasil yang sudah jadi tidak boleh hilang dan tidak boleh dikerjakan ulang.
 * Setiap catatan langsung di-flush ke disk, dan `loadKeys` dipakai untuk melewati
 * pekerjaan yang sudah selesai saat perintah dijalankan lagi.
 */
export class JsonlStore {
  constructor(filePath) {
    this.filePath = filePath;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }

  get exists() {
    return fs.existsSync(this.filePath);
  }

  append(record) {
    fs.appendFileSync(this.filePath, JSON.stringify(record) + "\n", "utf8");
  }

  appendAll(records) {
    if (!records.length) return;
    fs.appendFileSync(this.filePath, records.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
  }

  /** Baca semua catatan; baris rusak dilewati agar satu baris korup tidak mematikan seluruh berkas. */
  readAll() {
    if (!this.exists) return [];
    const out = [];
    for (const line of fs.readFileSync(this.filePath, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t) continue;
      try {
        out.push(JSON.parse(t));
      } catch {
        // baris tidak utuh (mis. proses terhenti saat menulis) — abaikan
      }
    }
    return out;
  }

  /** Catatan terakhir per kunci; penulisan berikutnya menimpa yang lama secara logis. */
  readLatestByKey(keyFn = (r) => r.id) {
    const map = new Map();
    for (const r of this.readAll()) map.set(keyFn(r), r);
    return map;
  }

  loadKeys(keyFn = (r) => r.id) {
    return new Set(this.readAll().map(keyFn));
  }

  clear() {
    if (this.exists) fs.rmSync(this.filePath);
  }
}

export function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

export function readJson(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

export function writeText(filePath, text) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, text, "utf8");
}
