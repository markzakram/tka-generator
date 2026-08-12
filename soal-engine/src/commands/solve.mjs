import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { extractArray } from "../lib/json.mjs";
import { callModel, runPool, usage, hasApiAccess } from "../lib/llm.mjs";
import { validateItem } from "../lib/validator.mjs";
import { SOLVE_SYSTEM, buildSolveContent, buildSolveManualPrompt } from "../prompts/solve.mjs";

/** Kelompokkan per mata pelajaran supaya satu panggilan konsisten konteksnya. */
function makeBatches(questions, size) {
  const bySubject = new Map();
  for (const q of questions) {
    if (!bySubject.has(q.subject)) bySubject.set(q.subject, []);
    bySubject.get(q.subject).push(q);
  }
  const batches = [];
  for (const [subject, list] of bySubject) {
    for (let i = 0; i < list.length; i += size) {
      batches.push({ subject, items: list.slice(i, i + size) });
    }
  }
  return batches;
}

/** Gabungkan hasil model dengan soal aslinya, lalu validasi. */
function assemble(question, hasil) {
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
  };
  const v = validateItem(record);
  record.validasi = { ok: v.ok, errors: v.errors, warnings: v.warnings };
  return record;
}

export async function solve({ manual = false, limit = null, subject = null, batchSize = null, force = false } = {}) {
  ensureDirs();
  const src = loadSource();
  const store = new JsonlStore(config.solvedPath);
  const sudah = force ? new Set() : store.loadKeys();

  let target = src.questions.filter((q) => !sudah.has(q.id));
  if (subject) {
    const needle = subject.toLowerCase();
    target = target.filter((q) => q.subject.toLowerCase().includes(needle));
  }
  if (limit) target = target.slice(0, limit);

  if (!target.length) {
    console.log(`Semua soal sudah punya kunci & pembahasan (${sudah.size} tersimpan). Pakai --force untuk mengulang.`);
    return { solved: 0, skipped: sudah.size };
  }

  const size = batchSize ?? (manual ? config.manualBatch : 5);
  const batches = makeBatches(target, size);

  console.log(`${target.length} soal belum terselesaikan → ${batches.length} batch (${size} soal per batch).`);
  if (sudah.size) console.log(`${sudah.size} soal dilewati karena sudah ada hasilnya.`);

  if (manual) return exportManual(batches);
  if (!hasApiAccess()) {
    console.log(
      "\nANTHROPIC_API_KEY belum diisi, jadi mode API tidak bisa dipakai." +
        "\nSaya siapkan berkas prompt untuk dikerjakan manual sebagai gantinya.\n",
    );
    return exportManual(batches);
  }

  return runApi(batches, store);
}

function exportManual(batches) {
  const dir = path.join(config.manualDir, "solve");
  const index = [];

  for (const [i, batch] of batches.entries()) {
    const no = String(i + 1).padStart(3, "0");
    const slug = batch.subject.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase();
    const file = path.join(dir, `solve-${no}-${slug}.md`);
    writeText(file, buildSolveManualPrompt(batch.items));
    index.push({
      berkas: path.basename(file),
      mapel: batch.subject,
      jumlahSoal: batch.items.length,
      adaGambar: batch.items.some((q) => q.media.length),
      ids: batch.items.map((q) => q.id),
    });
  }

  writeText(
    path.join(config.manualDir, "solve", "_INDEX.json"),
    JSON.stringify(index, null, 2),
  );

  const berGambar = index.filter((r) => r.adaGambar).length;
  console.log(`\n${batches.length} berkas prompt ditulis ke:\n  ${dir}\n`);
  console.log("Cara memakainya:");
  console.log("  1. Buka satu berkas .md, salin seluruh isinya.");
  console.log("  2. Tempel ke Claude.ai (pilih model Opus), kirim.");
  if (berGambar) {
    console.log(
      `  3. ${berGambar} berkas memuat daftar tautan gambar di bagian bawah —` +
        " unduh gambarnya lalu lampirkan ke percakapan sebelum mengirim.",
    );
  }
  console.log(`  ${berGambar ? 4 : 3}. Salin balasan Claude (blok JSON-nya) ke berkas baru di:`);
  console.log(`     ${path.join(config.manualDir, "inbox")}`);
  console.log(`  ${berGambar ? 5 : 4}. Jalankan: node src/cli.mjs import`);
  console.log("\nNama berkas di inbox bebas — pencocokan dilakukan lewat field \"id\" di dalam JSON.");

  return { mode: "manual", batches: batches.length, dir };
}

async function runApi(batches, store) {
  const gagal = [];
  let tersimpan = 0;

  const t0 = Date.now();
  await runPool(
    batches,
    async (batch) => {
      const res = await callModel({
        system: SOLVE_SYSTEM,
        content: buildSolveContent(batch.items),
      });
      if (!res.ok) {
        gagal.push({ subject: batch.subject, ids: batch.items.map((q) => q.id), error: res.error });
        return res;
      }

      const parsed = extractArray(res.text, "hasil");
      if (!parsed.ok) {
        gagal.push({ subject: batch.subject, ids: batch.items.map((q) => q.id), error: parsed.error });
        return parsed;
      }

      const byId = new Map(parsed.value.map((h) => [h.id, h]));
      const records = [];
      for (const q of batch.items) {
        const hasil = byId.get(q.id);
        if (!hasil) {
          gagal.push({ subject: batch.subject, ids: [q.id], error: "Tidak ada hasil untuk id ini di balasan model." });
          continue;
        }
        records.push(assemble(q, hasil));
      }
      store.appendAll(records);
      tersimpan += records.length;
      return { ok: true, n: records.length };
    },
    {
      onProgress: (done, total) => {
        const pct = ((done / total) * 100).toFixed(0);
        process.stdout.write(`\r  batch ${done}/${total} (${pct}%) — ${usage.report()}   `);
      },
    },
  );

  const menit = ((Date.now() - t0) / 60000).toFixed(1);
  console.log(`\n\nSelesai dalam ${menit} menit. ${tersimpan} soal tersimpan ke ${config.solvedPath}`);
  console.log(usage.report());

  if (gagal.length) {
    console.log(`\n${gagal.length} batch/soal gagal:`);
    for (const g of gagal.slice(0, 10)) console.log(`  - ${g.subject ?? ""} ${g.ids.join(",")}: ${g.error}`);
    if (gagal.length > 10) console.log(`  ... dan ${gagal.length - 10} lainnya`);
    console.log("Jalankan perintah yang sama sekali lagi — yang sudah berhasil otomatis dilewati.");
  }

  reportQuality(store);
  return { mode: "api", solved: tersimpan, failed: gagal.length };
}

/** Ringkasan yang layak dibaca tim akademik, bukan sekadar "selesai". */
export function reportQuality(store = new JsonlStore(config.solvedPath)) {
  const rows = store.readAll();
  if (!rows.length) return;

  const ragu = rows.filter((r) => r.keyakinan && r.keyakinan !== "tinggi");
  const errors = rows.filter((r) => !r.validasi?.ok);
  const warns = rows.filter((r) => r.validasi?.warnings?.length);

  console.log(`\n── Mutu hasil (${rows.length} soal) ──`);
  console.log(`  Kunci diyakini kuat : ${rows.length - ragu.length}`);
  console.log(`  Perlu ditinjau ahli : ${ragu.length}  (keyakinan sedang/rendah)`);
  console.log(`  Gagal validasi      : ${errors.length}`);
  console.log(`  Ada catatan ringan  : ${warns.length}`);
  if (ragu.length) {
    console.log(`\n  Soal yang sebaiknya dicek guru mapel:`);
    for (const r of ragu.slice(0, 15)) {
      console.log(`    ${r.subject} no.${r.nomor} — ${r.catatanKeraguan ?? "tanpa catatan"}`);
    }
    if (ragu.length > 15) console.log(`    ... dan ${ragu.length - 15} lainnya (lihat perintah 'review')`);
  }
}
