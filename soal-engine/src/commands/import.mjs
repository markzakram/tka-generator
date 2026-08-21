import fs from "node:fs";
import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore } from "../lib/store.mjs";
import { extractJson } from "../lib/json.mjs";
import { validateItem } from "../lib/validator.mjs";
import { Corpus, buildProfile } from "../lib/similarity.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/**
 * Importer jalur manual.
 *
 * Menerima berkas apa pun yang isinya balasan Claude — boleh seluruh percakapan
 * disalin mentah-mentah, blok JSON-nya akan dicari sendiri. Pencocokan memakai
 * field "id" (tahap solve) atau "slot"+"paket" (tahap generate), bukan nama berkas,
 * supaya penamaan berkas tidak perlu dipikirkan saat menempel hasil.
 */

function assembleSolved(question, hasil) {
  const record = {
    id: question.id,
    nomor: question.nomor,
    subject: question.subject,
    kategori: question.kategori,
    type: question.type,
    text: question.text,
    choices: question.choices,
    optionLabels: question.optionLabels,
    media: question.media,
    hasLatex: question.hasLatex,
    kunci: hasil.kunci,
    keyakinan: hasil.keyakinan ?? "tidak disebutkan",
    catatanKeraguan: hasil.catatanKeraguan ?? null,
    pembahasan: hasil.pembahasan,
    blueprint: hasil.blueprint,
    solvedAt: new Date().toISOString(),
    sumber: "manual",
  };
  const v = validateItem(record);
  record.validasi = { ok: v.ok, errors: v.errors, warnings: v.warnings };
  return record;
}

function assembleVariant({ source, solved, varian, paket }) {
  const record = {
    id: `p${String(paket).padStart(2, "0")}:${source.id}`,
    slot: source.id,
    paket,
    nomor: source.nomor,
    subject: source.subject,
    kategori: source.kategori,
    type: source.type,
    soal: varian.soal,
    opsi: varian.opsi ?? [],
    labelOpsi: varian.labelOpsi ?? source.optionLabels ?? null,
    optionLabels: source.optionLabels ?? null,
    kunci: varian.kunci,
    konteks: varian.konteks ?? null,
    pembahasan: varian.pembahasan,
    verifikasi: varian.verifikasi ?? null,
    blueprint: solved?.blueprint ?? null,
    asal: { id: source.id, nomor: source.nomor },
    createdAt: new Date().toISOString(),
    sumber: "manual",
  };
  const v = validateItem(record);
  record.validasi = { ok: v.ok, errors: v.errors, warnings: v.warnings };
  return record;
}

export async function importInbox({ force = false, keep = false } = {}) {
  ensureDirs();
  const inbox = path.join(config.manualDir, "inbox");
  const processed = path.join(inbox, "_processed");
  fs.mkdirSync(processed, { recursive: true });

  const files = fs
    .readdirSync(inbox, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .filter((n) => !n.startsWith("_") && !n.startsWith("."));

  if (!files.length) {
    console.log(`Tidak ada berkas untuk diimpor di:\n  ${inbox}\n`);
    console.log("Simpan balasan Claude sebagai berkas teks di folder itu, lalu jalankan perintah ini lagi.");
    return { imported: 0 };
  }

  const src = loadSource();
  const byId = new Map(src.questions.map((q) => [q.id, q]));

  const solvedStore = new JsonlStore(config.solvedPath);
  const genStore = new JsonlStore(GENERATED_PATH());
  const solvedExisting = solvedStore.readLatestByKey();
  const generated = genStore.readAll();
  const genExisting = new Set(generated.map((g) => g.id));

  const corpus = new Corpus();
  for (const q of src.questions) {
    corpus.add(buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }));
  }
  for (const g of generated) {
    corpus.add(buildProfile({ id: g.id, slot: g.slot, subject: g.subject, text: g.soal, choices: g.opsi, tables: g.tabel, konteks: g.konteks }));
  }

  const laporan = { solve: 0, generate: 0, dilewati: 0, ditolak: [], gagal: [] };

  for (const name of files) {
    const full = path.join(inbox, name);
    const raw = fs.readFileSync(full, "utf8");
    const parsed = extractJson(raw);

    if (!parsed.ok) {
      laporan.gagal.push({ berkas: name, error: parsed.error });
      continue;
    }

    const data = parsed.value;
    let terpakai = false;

    if (Array.isArray(data.hasil)) {
      const records = [];
      for (const h of data.hasil) {
        const q = byId.get(h.id);
        if (!q) {
          laporan.gagal.push({ berkas: name, error: `id tidak dikenal: ${h.id}` });
          continue;
        }
        if (!force && solvedExisting.has(h.id)) {
          laporan.dilewati++;
          continue;
        }
        const rec = assembleSolved(q, h);
        records.push(rec);
        solvedExisting.set(rec.id, rec);
      }
      if (records.length) {
        solvedStore.appendAll(records);
        laporan.solve += records.length;
      }
      terpakai = true;
    }

    if (Array.isArray(data.varian)) {
      for (const v of data.varian) {
        const slotId = v.slot ?? v.slotId;
        const q = byId.get(slotId);
        if (!q) {
          laporan.gagal.push({ berkas: name, error: `slot tidak dikenal: ${slotId ?? "(tidak ada field slot)"}` });
          continue;
        }
        const paket = Number(v.paket);
        if (!Number.isInteger(paket) || paket < 1) {
          laporan.gagal.push({ berkas: name, error: `nomor paket tidak sah: ${v.paket}` });
          continue;
        }
        const id = `p${String(paket).padStart(2, "0")}:${slotId}`;
        if (!force && genExisting.has(id)) {
          laporan.dilewati++;
          continue;
        }

        const rec = assembleVariant({ source: q, solved: solvedExisting.get(slotId), varian: v, paket });

        if (!rec.validasi.ok) {
          laporan.ditolak.push({
            id,
            sebab: "validasi",
            detail: rec.validasi.errors.map((e) => e.pesan).join("; "),
          });
          continue;
        }

        const profile = buildProfile({
          id: rec.id,
          slot: rec.slot,
          subject: rec.subject,
          text: rec.soal,
          choices: rec.opsi,
        });
        const skor = corpus.score(profile, { thresholds: config.thresholds });
        if (!skor.ok) {
          laporan.ditolak.push({ id, sebab: "duplikat", detail: skor.reasons.join("; "), mirip: skor.worst?.against });
          continue;
        }

        rec.kemiripanTertinggi = skor.worst
          ? {
              terhadap: skor.worst.against,
              cosine: Number(skor.worst.metrics.tfidfCosine.toFixed(3)),
              jaccard: Number(skor.worst.metrics.wordJaccard.toFixed(3)),
            }
          : null;

        genStore.append(rec);
        genExisting.add(id);
        corpus.add(profile);
        laporan.generate++;
      }
      terpakai = true;
    }

    if (!terpakai) {
      laporan.gagal.push({
        berkas: name,
        error: 'JSON valid tetapi tidak berisi array "hasil" maupun "varian".',
      });
      continue;
    }

    if (!keep) fs.renameSync(full, path.join(processed, name));
  }

  console.log(`\n── Hasil impor (${files.length} berkas) ──`);
  console.log(`  Kunci & pembahasan masuk : ${laporan.solve}`);
  console.log(`  Soal baru masuk          : ${laporan.generate}`);
  console.log(`  Dilewati (sudah ada)     : ${laporan.dilewati}`);
  console.log(`  Ditolak penyaring        : ${laporan.ditolak.length}`);
  console.log(`  Berkas bermasalah        : ${laporan.gagal.length}`);

  if (laporan.ditolak.length) {
    console.log(`\n  Soal yang ditolak (perlu dibuat ulang):`);
    for (const r of laporan.ditolak.slice(0, 12)) console.log(`    ${r.id} — ${r.sebab}: ${r.detail}`);
    if (laporan.ditolak.length > 12) console.log(`    ... dan ${laporan.ditolak.length - 12} lainnya`);
  }
  if (laporan.gagal.length) {
    console.log(`\n  Berkas yang gagal dibaca:`);
    for (const g of laporan.gagal.slice(0, 12)) console.log(`    ${g.berkas} — ${g.error}`);
    if (laporan.gagal.length > 12) console.log(`    ... dan ${laporan.gagal.length - 12} lainnya`);
    console.log(`  Berkas bermasalah tetap ditinggal di inbox agar bisa diperbaiki dan diimpor ulang.`);
  }
  if (!keep && (laporan.solve || laporan.generate)) {
    console.log(`\n  Berkas yang berhasil diproses dipindahkan ke ${processed}`);
  }

  return laporan;
}
