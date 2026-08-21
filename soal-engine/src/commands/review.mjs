import http from "node:http";
import { dengarkan } from "../lib/serve.mjs";
import path from "node:path";
import fs from "node:fs";
import { config, ensureDirs } from "../config.mjs";
import { JsonlStore } from "../lib/store.mjs";
import { buildPayload, loadPembahasanTim, NOTES_PATH } from "../lib/payload.mjs";
import { REVIEW_HTML } from "./review-page.mjs";

/**
 * Peninjau web lokal.
 *
 * Pertanyaan sebenarnya bukan "apakah AI bisa membuat pembahasan", melainkan
 * "pembahasan siapa yang lebih baik". Tab Bandingkan menaruh pembahasan tim
 * akademik dan pembahasan AI berdampingan pada soal yang sama, lalu menyimpan
 * penilaiannya sehingga hasil adu itu bisa dilaporkan sebagai angka.
 *
 * Versi statis untuk Vercel ada di perintah `snapshot`; keduanya memakai
 * pembangun data dan halaman yang sama.
 */

function jsonResponse(res, code, data) {
  const body = JSON.stringify(data);
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  res.end(body);
}

export async function serve({ port = 5173, pembahasanTim = null } = {}) {
  ensureDirs();
  fs.mkdirSync(path.dirname(NOTES_PATH()), { recursive: true });
  const timMap = pembahasanTim ? loadPembahasanTim(pembahasanTim) : new Map();

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);

    if (url.pathname === "/api/data") {
      try {
        return jsonResponse(res, 200, buildPayload({ pembahasanTim: timMap }));
      } catch (err) {
        return jsonResponse(res, 500, { error: err.message });
      }
    }

    if (url.pathname === "/api/penilaian" && req.method === "POST") {
      let body = "";
      req.on("data", (c) => {
        body += c;
        if (body.length > 1e6) req.destroy();
      });
      req.on("end", () => {
        try {
          const data = JSON.parse(body);
          if (!data.id) return jsonResponse(res, 400, { error: "field 'id' wajib ada" });
          new JsonlStore(NOTES_PATH()).append({ ...data, savedAt: new Date().toISOString() });
          jsonResponse(res, 200, { ok: true });
        } catch (err) {
          jsonResponse(res, 400, { error: err.message });
        }
      });
      return;
    }

    if (url.pathname === "/api/ekspor-penilaian") {
      const rows = [...new JsonlStore(NOTES_PATH()).readLatestByKey((r) => r.id).values()];
      const headers = ["id", "skor", "pemenang", "pembahasanTim", "catatan", "savedAt"];
      const csv = [
        headers.join(","),
        ...rows.map((r) =>
          headers
            .map((h) => {
              const s = String(r[h] ?? "");
              return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
            })
            .join(","),
        ),
      ].join("\n");
      res.writeHead(200, {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="penilaian-pembahasan.csv"',
      });
      return res.end("﻿" + csv);
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(REVIEW_HTML);
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Tidak ditemukan");
  });

  const alamat = await dengarkan(server, { port });
  if (alamat.bergeser) {
    console.log(`\nPort ${alamat.asal} sedang dipakai proses lain, jadi memakai ${alamat.port}.`);
  }
  port = alamat.port;

  console.log(`\nPeninjau berjalan di  http://localhost:${port}\n`);
  console.log("  Tab Bandingkan : adu pembahasan tim dengan pembahasan AI, beri skor.");
  console.log("  Tab Paket      : telusuri soal hasil regenerate beserta skor kemiripannya.");
  console.log("  Unduh rekap    : http://localhost:" + port + "/api/ekspor-penilaian");
  if (timMap.size) console.log(`\n  ${timMap.size} pembahasan tim dimuat — mode buta tersedia.`);
  console.log("\nTekan Ctrl+C untuk berhenti.");

  await new Promise(() => {});
}
