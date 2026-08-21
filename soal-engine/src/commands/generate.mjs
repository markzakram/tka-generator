import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { loadSource, TYPES } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { extractArray } from "../lib/json.mjs";
import { callModel, runPool, usage, hasApiAccess } from "../lib/llm.mjs";
import { validateItem } from "../lib/validator.mjs";
import { Corpus, buildProfile } from "../lib/similarity.mjs";
import {
  GENERATE_SYSTEM,
  buildGenerateUserText,
  buildGenerateManualPrompt,
} from "../prompts/generate.mjs";

export const GENERATED_PATH = () => path.join(config.packagesDir, "generated.jsonl");

function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

/**
 * Bangun korpus pembanding: 300 soal asli + seluruh soal yang sudah dihasilkan.
 * Inilah yang membuat soal paket ke-8 tetap dicek terhadap paket 1-7 dan terhadap
 * bank soal aslinya, bukan cuma terhadap tetangganya sendiri.
 */
function buildCorpus(sourceQuestions, generated) {
  const corpus = new Corpus();
  for (const q of sourceQuestions) {
    corpus.add(buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }));
  }
  for (const g of generated) {
    corpus.add(
      buildProfile({ id: g.id, slot: g.slot, subject: g.subject, text: g.soal, choices: g.opsi, tables: g.tabel, konteks: g.konteks }),
    );
  }
  return corpus;
}

function variantId(slot, paket) {
  return `p${String(paket).padStart(2, "0")}:${slot}`;
}

/** Rakit satu varian mentah dari model menjadi catatan lengkap + hasil validasi. */
function assembleVariant({ solved, source, varian, paket }) {
  const record = {
    id: variantId(source.id, paket),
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
    blueprint: solved.blueprint,
    asal: { id: source.id, nomor: source.nomor },
    createdAt: new Date().toISOString(),
  };
  const v = validateItem(record);
  record.validasi = { ok: v.ok, errors: v.errors, warnings: v.warnings };
  return record;
}

export async function generate({
  manual = false,
  packages = config.packages,
  slots = null,
  subject = null,
  force = false,
} = {}) {
  ensureDirs();
  const src = loadSource();
  const solvedStore = new JsonlStore(config.solvedPath);
  const solvedRows = solvedStore.readLatestByKey();

  if (solvedRows.size === 0) {
    throw new Error(
      "Belum ada hasil tahap solve. Jalankan `node src/cli.mjs solve` dulu —\n" +
        "kisi-kisi dari tahap itu yang dipakai untuk menyusun soal baru.",
    );
  }

  const genStore = new JsonlStore(GENERATED_PATH());
  const generated = force ? [] : genStore.readAll();
  if (force) genStore.clear();

  const sudahAda = new Set(generated.map((g) => g.id));

  let sources = src.questions.filter((q) => solvedRows.has(q.id));
  if (subject) {
    const needle = subject.toLowerCase();
    sources = sources.filter((q) => q.subject.toLowerCase().includes(needle));
  }
  if (slots) sources = sources.slice(0, slots);

  const belumSolved = src.questions.length - solvedRows.size;
  if (belumSolved > 0) {
    console.log(`Catatan: ${belumSolved} soal belum melalui tahap solve, jadi belum bisa diregenerate.`);
  }

  // Susun daftar pekerjaan: tiap slot butuh paket mana saja.
  const jobs = [];
  for (const q of sources) {
    const kurang = [];
    for (let p = 1; p <= packages; p++) {
      if (!sudahAda.has(variantId(q.id, p))) kurang.push(p);
    }
    if (kurang.length) jobs.push({ source: q, solved: solvedRows.get(q.id), paketList: kurang });
  }

  const totalSoal = jobs.reduce((a, j) => a + j.paketList.length, 0);
  if (!totalSoal) {
    console.log(`Semua ${packages} paket sudah lengkap (${generated.length} soal tersimpan).`);
    return { generated: 0 };
  }

  console.log(
    `${sources.length} slot soal × ${packages} paket → ${totalSoal} soal perlu dibuat` +
      (generated.length ? ` (${generated.length} sudah ada, dilewati).` : "."),
  );

  if (manual || !hasApiAccess()) {
    if (!manual) console.log("\nANTHROPIC_API_KEY belum diisi — saya siapkan berkas prompt untuk dikerjakan manual.\n");
    return exportManual(jobs, generated);
  }

  return runApi(jobs, genStore, src.questions, generated);
}

/** Konteks yang sudah terpakai pada slot ini — dikirim ke model sebagai daftar larangan. */
function usedContextsFor(slot, generated, extra = []) {
  const dari = generated.filter((g) => g.slot === slot).map((g) => g.konteks).filter(Boolean);
  return [...new Set([...dari, ...extra])];
}

async function runApi(jobs, genStore, sourceQuestions, generated) {
  const corpus = buildCorpus(sourceQuestions, generated);
  const model = config.generateModel ?? config.model;
  const stats = { diterima: 0, ditolakDuplikat: 0, ditolakValidasi: 0, gagalPanggilan: 0 };
  const ditolakLog = [];

  const t0 = Date.now();

  await runPool(
    jobs,
    async (job) => {
      const { source, solved } = job;
      // Batch varian: satu panggilan menulis beberapa paket sekaligus supaya model
      // melihat varian saudaranya dan tidak mengulang konteks yang sama.
      for (const grup of chunk(job.paketList, config.variantBatch)) {
        let sisa = [...grup];
        const catatanTolak = [];

        for (let attempt = 0; attempt < config.maxRegenAttempts && sisa.length; attempt++) {
          const userText = buildGenerateUserText({
            question: source,
            blueprint: solved.blueprint,
            paketNumbers: sisa,
            usedContexts: usedContextsFor(source.id, generated, []),
            rejectedNotes: catatanTolak,
          });

          const res = await callModel({
            system: GENERATE_SYSTEM,
            content: [{ type: "text", text: userText }],
            model,
          });
          if (!res.ok) {
            stats.gagalPanggilan++;
            break;
          }

          const parsed = extractArray(res.text, "varian");
          if (!parsed.ok) {
            stats.gagalPanggilan++;
            catatanTolak.push(`balasan sebelumnya bukan JSON valid: ${parsed.error}`);
            continue;
          }

          const masihKurang = [];
          for (const paket of sisa) {
            const varian =
              parsed.value.find((v) => Number(v.paket) === paket) ??
              parsed.value[sisa.indexOf(paket)];
            if (!varian) {
              masihKurang.push(paket);
              continue;
            }

            const record = assembleVariant({ solved, source, varian, paket });

            if (!record.validasi.ok) {
              stats.ditolakValidasi++;
              const pesan = record.validasi.errors.map((e) => e.pesan).join("; ");
              catatanTolak.push(`paket ${paket} gagal validasi: ${pesan}`);
              ditolakLog.push({ slot: source.id, paket, sebab: "validasi", detail: pesan });
              masihKurang.push(paket);
              continue;
            }

            const skor = corpus.score(
              buildProfile({
                id: record.id,
                slot: record.slot,
                subject: record.subject,
                text: record.soal,
                choices: record.opsi,
              }),
              { thresholds: config.thresholds },
            );

            if (!skor.ok) {
              stats.ditolakDuplikat++;
              const pesan = skor.reasons.join("; ");
              catatanTolak.push(`paket ${paket} terlalu mirip soal lain (${pesan})`);
              ditolakLog.push({
                slot: source.id,
                paket,
                sebab: "duplikat",
                detail: pesan,
                mirip: skor.worst?.against,
              });
              masihKurang.push(paket);
              continue;
            }

            record.kemiripanTertinggi = skor.worst
              ? {
                  terhadap: skor.worst.against,
                  cosine: Number(skor.worst.metrics.tfidfCosine.toFixed(3)),
                  jaccard: Number(skor.worst.metrics.wordJaccard.toFixed(3)),
                }
              : null;

            genStore.append(record);
            generated.push(record);
            corpus.add(
              buildProfile({
                id: record.id,
                slot: record.slot,
                subject: record.subject,
                text: record.soal,
                choices: record.opsi,
              }),
            );
            stats.diterima++;
          }
          sisa = masihKurang;
        }

        if (sisa.length) {
          ditolakLog.push({
            slot: source.id,
            paket: sisa,
            sebab: "menyerah",
            detail: `masih gagal setelah ${config.maxRegenAttempts} percobaan`,
          });
        }
      }
      return { ok: true };
    },
    {
      onProgress: (done, total) => {
        const pct = ((done / total) * 100).toFixed(0);
        process.stdout.write(
          `\r  slot ${done}/${total} (${pct}%) — diterima ${stats.diterima}, ditolak ${stats.ditolakDuplikat + stats.ditolakValidasi} — ${usage.report()}   `,
        );
      },
    },
  );

  const menit = ((Date.now() - t0) / 60000).toFixed(1);
  console.log(`\n\nSelesai dalam ${menit} menit.`);
  console.log(`  Soal diterima      : ${stats.diterima}`);
  console.log(`  Ditolak (duplikat) : ${stats.ditolakDuplikat}`);
  console.log(`  Ditolak (validasi) : ${stats.ditolakValidasi}`);
  console.log(`  Panggilan gagal    : ${stats.gagalPanggilan}`);
  console.log(`  ${usage.report()}`);

  if (ditolakLog.length) {
    const logPath = path.join(config.packagesDir, "penolakan.json");
    writeText(logPath, JSON.stringify(ditolakLog, null, 2));
    console.log(`\nRincian penolakan ditulis ke ${logPath}`);
    console.log("Penolakan itu justru tanda mesin anti-duplikasi bekerja; soal yang lolos sudah tersaring.");
  }

  const menyerah = ditolakLog.filter((r) => r.sebab === "menyerah").length;
  if (menyerah) {
    console.log(
      `\n${menyerah} slot menyerah setelah ${config.maxRegenAttempts} percobaan. ` +
        "Jalankan ulang perintah ini untuk mencoba lagi — yang sudah jadi otomatis dilewati.",
    );
  }

  return { generated: stats.diterima, stats };
}

function exportManual(jobs, generated) {
  const dir = path.join(config.manualDir, "generate");
  const index = [];
  let n = 0;

  for (const job of jobs) {
    for (const grup of chunk(job.paketList, config.variantBatch)) {
      n++;
      const no = String(n).padStart(4, "0");
      const slug = job.source.subject.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase();
      const file = path.join(dir, `gen-${no}-${slug}-soal${job.source.nomor}.md`);
      writeText(
        file,
        buildGenerateManualPrompt({
          question: job.source,
          blueprint: job.solved.blueprint,
          paketNumbers: grup,
          usedContexts: usedContextsFor(job.source.id, generated),
        }),
      );
      index.push({
        berkas: path.basename(file),
        slot: job.source.id,
        mapel: job.source.subject,
        nomorAsli: job.source.nomor,
        paket: grup,
      });
    }
  }

  writeText(path.join(dir, "_INDEX.json"), JSON.stringify(index, null, 2));

  console.log(`\n${n} berkas prompt ditulis ke:\n  ${dir}\n`);
  console.log("Alurnya sama seperti tahap solve: salin isi berkas → tempel ke Claude.ai →");
  console.log(`simpan balasannya sebagai berkas di ${path.join(config.manualDir, "inbox")} → jalankan \`node src/cli.mjs import\`.`);
  console.log(
    `\nPerlu diketahui: ${n} berkas berarti ${n} kali salin-tempel. Untuk 10 paket penuh ini pekerjaan besar —`,
  );
  console.log("pertimbangkan mengerjakan 1-2 paket dulu sebagai pilot, atau memakai API key agar otomatis.");

  return { mode: "manual", files: n, dir };
}
