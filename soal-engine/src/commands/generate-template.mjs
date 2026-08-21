import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore } from "../lib/store.mjs";
import { Corpus, buildProfile } from "../lib/similarity.mjs";
import { FAMILI, familiUntukSubjek, generateDariFamili, kapasitas } from "../template/engine.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/**
 * Generate paket lewat mesin aturan — tanpa panggilan API sama sekali.
 *
 * Jalur ini tidak menggantikan jalur model, melainkan mengambil bagian yang
 * memang bisa dirumuskan. Untungnya bukan cuma gratis: kunci jawabannya benar
 * menurut konstruksi, dan seluruh paket bisa dibuat ulang persis sama dari
 * seed-nya bila suatu saat perlu diaudit.
 */
export async function generateTemplate({
  packages = config.packages,
  perPaket = null,
  subject = null,
  seed = "pahamify-2026",
  force = false,
} = {}) {
  ensureDirs();

  const famili = familiUntukSubjek(subject);
  if (!famili.length) {
    const tersedia = [...new Set(FAMILI.map((f) => f.subject))].join(", ");
    throw new Error(
      `Tidak ada famili aturan untuk "${subject}".\n` +
        `Mata pelajaran yang sudah punya famili: ${tersedia}.`,
    );
  }

  const store = new JsonlStore(GENERATED_PATH());
  const adaSebelumnya = force ? [] : store.readAll();
  const sudahAda = new Set(adaSebelumnya.map((g) => g.id));

  // Pembanding: seluruh soal asli + semua yang sudah pernah dihasilkan,
  // supaya soal dari mesin aturan tetap diadu dengan bank soal aslinya.
  const src = loadSource();
  const korpus = new Corpus();
  for (const q of src.questions) {
    korpus.add(
      buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }),
    );
  }
  for (const g of adaSebelumnya) {
    korpus.add(buildProfile({ id: g.id, slot: g.slot, subject: g.subject, text: g.soal, choices: g.opsi, tables: g.tabel, konteks: g.konteks }));
  }

  const perFamiliPerPaket = Math.max(1, Math.ceil((perPaket ?? famili.length * 3) / famili.length));

  console.log(
    `${famili.length} famili aturan × ${perFamiliPerPaket} soal × ${packages} paket ` +
      `= ${famili.length * perFamiliPerPaket * packages} soal, tanpa panggilan API.`,
  );
  if (adaSebelumnya.length) console.log(`${adaSebelumnya.length} soal sudah ada sebelumnya dan tetap dipertahankan.`);

  const rekap = { diterima: 0, ditolakDuplikat: 0, ditolakValidasi: 0, kurang: [] };
  const t0 = Date.now();

  for (let paket = 1; paket <= packages; paket++) {
    for (const f of famili) {
      const { hasil, ditolak, cukup } = generateDariFamili(f, perFamiliPerPaket, {
        // Seed dibedakan per paket supaya isinya berbeda, tetapi tetap
        // dapat diulang persis karena seed-nya tertentu.
        seed: `${seed}:p${paket}`,
        korpus,
        thresholds: config.thresholds,
      });

      for (const d of ditolak) {
        if (d.sebab === "duplikat") rekap.ditolakDuplikat++;
        else rekap.ditolakValidasi++;
      }
      if (!cukup) rekap.kurang.push({ paket, famili: f.id, dapat: hasil.length, minta: perFamiliPerPaket });

      const records = hasil
        .map((h, i) => ({
          ...h,
          id: `tpl:p${String(paket).padStart(2, "0")}:${f.id}:${i + 1}`,
          slot: f.id,
          paket,
          nomor: i + 1,
          kategori: "Pilihan",
          sumber: "template",
          seed: `${seed}:p${paket}`,
          createdAt: new Date().toISOString(),
        }))
        .filter((r) => !sudahAda.has(r.id));

      store.appendAll(records);
      records.forEach((r) => sudahAda.add(r.id));
      rekap.diterima += records.length;
    }
    process.stdout.write(`\r  paket ${paket}/${packages} — ${rekap.diterima} soal dibuat   `);
  }

  const detik = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n\nSelesai dalam ${detik} detik. Biaya API: US$0,00`);
  console.log(`  Soal diterima      : ${rekap.diterima}`);
  console.log(`  Ditolak (duplikat) : ${rekap.ditolakDuplikat}`);
  console.log(`  Ditolak (validasi) : ${rekap.ditolakValidasi}`);

  if (rekap.kurang.length) {
    const contoh = rekap.kurang.slice(0, 5);
    console.log(`\n  ${rekap.kurang.length} kombinasi tidak memenuhi kuota, contohnya:`);
    for (const k of contoh) {
      console.log(`    paket ${k.paket} ${k.famili}: ${k.dapat}/${k.minta}`);
    }
    console.log(
      `  Ini batas wajar: tiap famili punya jumlah variasi angka dan konteks yang terbatas.\n` +
        `  Untuk menambah kapasitas, tambahkan famili baru di src/template/families/.`,
    );
  }

  console.log(`\n  Tersimpan di ${GENERATED_PATH()}`);
  console.log(`  Verifikasi kebenaran kunci kapan saja: node tools/uji-famili.mjs`);

  return rekap;
}

/** Tampilkan famili yang tersedia beserta cakupannya. */
export function daftarFamili() {
  const per = kapasitas();
  console.log(`\n${FAMILI.length} famili aturan tersedia — semuanya berjalan tanpa API:\n`);
  for (const [subject, info] of Object.entries(per)) {
    console.log(`  ${subject} (${info.famili} famili)`);
    for (const id of info.daftar) {
      const f = FAMILI.find((x) => x.id === id);
      console.log(`    ${id.padEnd(24)} ${f.subMateri}`);
    }
  }
  console.log(`\nBelum tercakup mesin aturan: soal bacaan panjang dan soal berbasis`);
  console.log(`pengetahuan dunia nyata (Bahasa Indonesia, Bahasa Inggris, Sejarah,`);
  console.log(`Sosiologi, Geografi, sebagian Biologi). Untuk itu jalur model tetap dipakai.\n`);
}
