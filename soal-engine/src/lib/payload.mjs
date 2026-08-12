import path from "node:path";
import fs from "node:fs";
import { config } from "../config.mjs";
import { JsonlStore, readJson } from "./store.mjs";
import { loadSource, LETTERS, TYPES } from "./source.mjs";
import { keyToIndices } from "./validator.mjs";

/**
 * Pembangun data untuk peninjau.
 *
 * Dipakai dua tempat: server lokal (`review`) dan berkas statis untuk Vercel
 * (`snapshot`). Disatukan di sini supaya versi yang dilihat tim di web tidak
 * pernah berbeda isinya dari yang dilihat di mesin sendiri.
 */

export const NOTES_PATH = () => path.join(config.dataDir, "review", "penilaian.jsonl");

export function kunciDisplay(item) {
  if (item.type === TYPES.SUB) {
    const arr = Array.isArray(item.kunci) ? item.kunci : [item.kunci];
    return arr.map((k, i) => `${i + 1}) ${k}`).join("  ");
  }
  return keyToIndices(item.kunci, item)
    .filter((i) => i >= 0)
    .map((i) => LETTERS[i])
    .join(", ");
}

/**
 * Muat pembahasan versi tim akademik dari CSV atau JSON.
 *
 * Diperlukan agar mode buta bisa bekerja: dua pembahasan harus sudah ada
 * berdampingan sebelum penilai membukanya, supaya penilai tidak tahu mana
 * yang buatan siapa.
 *
 * CSV wajib punya kolom `id` dan `pembahasan`. JSON berupa array objek serupa,
 * atau peta { "<id>": "<pembahasan>" }.
 */
export function loadPembahasanTim(filePath) {
  if (!filePath) return new Map();
  if (!fs.existsSync(filePath)) {
    throw new Error(`Berkas pembahasan tim tidak ditemukan: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8").replace(/^﻿/, "");
  const map = new Map();

  if (filePath.toLowerCase().endsWith(".json")) {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      for (const r of data) if (r?.id) map.set(String(r.id), String(r.pembahasan ?? ""));
    } else if (data && typeof data === "object") {
      for (const [k, v] of Object.entries(data)) map.set(String(k), String(v ?? ""));
    }
    return map;
  }

  // Pembaca CSV minimal yang tetap benar untuk sel berkutip dan bertanda baris.
  const rows = [];
  let cell = "";
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (inQuotes) {
      if (c === '"') {
        if (raw[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  if (!rows.length) return map;

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const iId = header.indexOf("id");
  const iPemb = header.findIndex((h) => h === "pembahasan" || h === "pembahasantim");
  if (iId < 0 || iPemb < 0) {
    throw new Error(
      `CSV pembahasan tim harus punya kolom "id" dan "pembahasan". Kolom terbaca: ${header.join(", ")}`,
    );
  }
  for (const r of rows.slice(1)) {
    const id = (r[iId] ?? "").trim();
    if (id) map.set(id, (r[iPemb] ?? "").trim());
  }
  return map;
}

export function buildPayload({ pembahasanTim = new Map(), includeNotes = true } = {}) {
  const src = loadSource();
  const byId = new Map(src.questions.map((q) => [q.id, q]));
  const solved = [...new JsonlStore(config.solvedPath).readLatestByKey().values()];
  const generated = new JsonlStore(
    path.join(config.packagesDir, "generated.jsonl"),
  ).readAll();
  const notes = includeNotes
    ? new JsonlStore(NOTES_PATH()).readLatestByKey((r) => r.id)
    : new Map();

  const bandingkan = solved
    .map((s) => ({
      id: s.id,
      nomor: s.nomor,
      subject: s.subject,
      type: s.type,
      soal: s.text,
      opsi: s.choices,
      labelOpsi: s.optionLabels,
      media: s.media ?? [],
      kunci: kunciDisplay(s),
      keyakinan: s.keyakinan,
      catatanKeraguan: s.catatanKeraguan,
      pembahasan: s.pembahasan,
      pembahasanTim: pembahasanTim.get(s.id) ?? null,
      blueprint: s.blueprint,
      peringatan: (s.validasi?.warnings ?? []).map((w) => w.pesan),
      galat: (s.validasi?.errors ?? []).map((e) => e.pesan),
      penilaian: notes.get(s.id) ?? null,
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject) || a.nomor - b.nomor);

  const paket = generated
    .map((g) => {
      const asal = byId.get(g.slot);
      return {
        id: g.id,
        paket: g.paket,
        slot: g.slot,
        nomor: g.nomor,
        subject: g.subject,
        type: g.type,
        soal: g.soal,
        opsi: g.opsi,
        labelOpsi: g.labelOpsi ?? g.optionLabels,
        kunci: kunciDisplay(g),
        konteks: g.konteks,
        pembahasan: g.pembahasan,
        verifikasi: g.verifikasi,
        blueprint: g.blueprint,
        kemiripan: g.kemiripanTertinggi ?? null,
        peringatan: (g.validasi?.warnings ?? []).map((w) => w.pesan),
        galat: (g.validasi?.errors ?? []).map((e) => e.pesan),
        asal: asal ? { soal: asal.text, opsi: asal.choices, nomor: asal.nomor } : null,
        penilaian: notes.get(g.id) ?? null,
      };
    })
    .sort((a, b) => a.paket - b.paket || a.subject.localeCompare(b.subject) || a.nomor - b.nomor);

  return {
    event: src.event?.eventName ?? "Tryout",
    dibuatPada: new Date().toISOString(),
    ringkasan: {
      soalAsli: src.questions.length,
      terpecahkan: solved.length,
      hasilRegenerate: generated.length,
      paketTersedia: [...new Set(generated.map((g) => g.paket))].sort((a, b) => a - b),
      sudahDinilai: [...notes.values()].filter((n) => n.skor).length,
      punyaPembahasanTim: bandingkan.filter((b) => b.pembahasanTim).length,
    },
    bandingkan,
    paket,
    laporanVerifikasi: readJson(path.join(config.exportDir, "laporan-verifikasi.json"), null),
  };
}
