import path from "node:path";
import { config } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { crossCheck } from "../lib/similarity.mjs";
import { validateItem, validatePackage } from "../lib/validator.mjs";
import { FAMILI } from "../template/engine.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/**
 * Pemeriksaan akhir sebelum paket dipakai.
 *
 * Penyaringan saat generate berjalan bertahap: soal dinilai terhadap korpus yang ada
 * saat itu. Perintah ini membandingkan semuanya terhadap semuanya sekali lagi —
 * termasuk pasangan yang dulu belum sempat bertemu — plus validasi ulang dan
 * pemeriksaan tingkat paket.
 */
export async function verify({ write = true } = {}) {
  const src = loadSource();
  const solved = new JsonlStore(config.solvedPath).readLatestByKey();
  const generated = new JsonlStore(GENERATED_PATH()).readAll();

  console.log("── Cakupan ──");
  console.log(`  Soal asli                    : ${src.questions.length}`);
  console.log(`  Sudah punya kunci & pembahasan: ${solved.size}`);
  console.log(`  Soal hasil regenerate         : ${generated.length}`);

  const laporan = { cakupan: {}, duplikasi: null, validasi: {}, paket: {} };
  laporan.cakupan = {
    soalAsli: src.questions.length,
    terpecahkan: solved.size,
    hasilRegenerate: generated.length,
  };

  // ── Duplikasi menyeluruh: soal baru vs soal baru, dan soal baru vs bank soal asli.
  const items = [
    ...src.questions.map((q) => ({
      id: `asli:${q.id}`,
      slot: q.id,
      subject: q.subject,
      text: q.text,
      choices: q.choices,
      tables: q.tabel,
    })),
    ...generated.map((g) => ({
      id: g.id,
      slot: g.slot,
      subject: g.subject,
      text: g.soal,
      choices: g.opsi,
      tables: g.tabel,
      konteks: g.konteks,
    })),
  ];

  console.log(`\n── Pemeriksaan duplikasi (${items.length} soal, semua lawan semua) ──`);
  const dup = crossCheck(items, { thresholds: config.thresholds });

  // Temuan dipilah menurut apa artinya, bukan dijadikan satu angka. Kemiripan
  // antarsesama soal asli adalah bawaan bank soal; kemiripan antarsesama varian
  // satu famili aturan memang disengaja karena kerangka kalimatnya seragam.
  // Yang benar-benar perlu ditangani hanya dua kelompok terakhir.
  const asli = (id) => String(id).startsWith("asli:");
  /* Famili dibaca dari `slot`, bukan ditebak dari susunan id. Perintah `paket`
     memberi id berawalan "pkt:" sedangkan `generate --mesin template` memakai
     "tpl:" — penggolong yang mengandalkan awalan id akan salah menghitung
     seluruh varian satu famili sebagai duplikat yang perlu ditangani. */
  const slotDari = new Map(items.map((it) => [it.id, it.slot]));

  /* Famili yang berbagi bank stimulus juga dihitung serumpun. Seluruh famili
     Bahasa Indonesia menarik bacaan dari bank yang sama, sehingga dua soal
     tentang bacaan sejenis wajar bermiripan tinggi — itu cara kerja tes
     membaca, bukan penjiplakan. Tanpa aturan ini, tiap paket akan melaporkan
     belasan "duplikat" yang sebenarnya soal-soal sah. */
  const rumpunDari = new Map(FAMILI.map((f) => [f.id, f.kelompokStimulus ?? null]));
  const rumpun = (id) => rumpunDari.get(slotDari.get(id)) ?? null;
  const seFamili = (a, b) => {
    if (asli(a) || asli(b)) return false;
    const sa = slotDari.get(a);
    const sb = slotDari.get(b);
    if (sa && sa === sb) return true;
    const ra = rumpun(a);
    return Boolean(ra) && ra === rumpun(b);
  };

  const kelompok = { bawaan: [], variantFamili: [], jiplakSumber: [], perluDitangani: [] };
  for (const f of dup.findings) {
    const a = f.id;
    const b = f.duplikatDengan;
    if (asli(a) && asli(b)) kelompok.bawaan.push(f);
    else if (seFamili(a, b)) kelompok.variantFamili.push(f);
    else if (asli(a) !== asli(b)) kelompok.jiplakSumber.push(f);
    else kelompok.perluDitangani.push(f);
  }

  laporan.duplikasi = {
    diperiksa: items.length,
    jiplakSumber: kelompok.jiplakSumber,
    perluDitangani: kelompok.perluDitangani,
    variantSatuFamili: kelompok.variantFamili.length,
    bawaanBankSoal: kelompok.bawaan.length,
  };

  console.log(`  Menjiplak bank soal asli   : ${kelompok.jiplakSumber.length}`);
  console.log(`  Duplikat antarsoal baru    : ${kelompok.perluDitangani.length}`);
  console.log(`  Varian satu famili aturan  : ${kelompok.variantFamili.length}  (wajar, lihat catatan)`);
  console.log(`  Bawaan bank soal asli      : ${kelompok.bawaan.length}  (di luar tanggung jawab kita)`);

  const serius = [...kelompok.jiplakSumber, ...kelompok.perluDitangani];
  if (serius.length) {
    console.log(`\n  Pasangan yang perlu ditangani:`);
    for (const f of serius.slice(0, 15)) {
      console.log(`    ${f.id}  ↔  ${f.duplikatDengan}`);
      console.log(`      ${f.alasan.join("; ")}`);
    }
    if (serius.length > 15) console.log(`    ... dan ${serius.length - 15} pasangan lainnya`);
  } else {
    console.log(`\n  Tidak ada soal baru yang menjiplak bank soal asli maupun soal baru lainnya.`);
  }

  if (kelompok.variantFamili.length) {
    console.log(
      `\n  Catatan tentang varian satu famili aturan:\n` +
        `  Soal dari famili yang sama memang berbagi kerangka kalimat dan hanya berbeda\n` +
        `  angka, konteks, serta nama — sama seperti soal paralel pada bank soal sungguhan.\n` +
        `  Mesin sudah memastikan tidak ada dua soal berangka identik. Yang perlu Anda putuskan:\n` +
        `  apakah dua paket boleh memuat soal berkerangka sama. Bila tidak boleh, sebar tiap\n` +
        `  famili ke paket yang berbeda, atau tambah famili baru di src/template/families/.`,
    );
  }

  const findings = serius;

  // ── Validasi ulang seluruh butir.
  const semua = [...solved.values(), ...generated];
  const hasilValidasi = semua.map((it) => ({ item: it, v: validateItem(it) }));
  const errorItems = hasilValidasi.filter((r) => !r.v.ok);
  const warnItems = hasilValidasi.filter((r) => r.v.warnings.length);

  console.log(`\n── Validasi butir (${semua.length} soal) ──`);
  console.log(`  Lolos tanpa galat : ${semua.length - errorItems.length}`);
  console.log(`  Bergalat          : ${errorItems.length}`);
  console.log(`  Bercatatan ringan : ${warnItems.length}`);

  const ringkasCatatan = {};
  for (const r of warnItems) {
    for (const w of r.v.warnings) ringkasCatatan[w.pesan.split(";")[0].slice(0, 70)] = (ringkasCatatan[w.pesan.split(";")[0].slice(0, 70)] || 0) + 1;
  }
  const topCatatan = Object.entries(ringkasCatatan).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (topCatatan.length) {
    console.log(`\n  Catatan yang paling sering muncul:`);
    for (const [pesan, n] of topCatatan) console.log(`    ${String(n).padStart(4)} ×  ${pesan}`);
  }

  laporan.validasi = {
    total: semua.length,
    bergalat: errorItems.map((r) => ({ id: r.item.id, errors: r.v.errors.map((e) => e.pesan) })),
    catatanTerbanyak: Object.fromEntries(topCatatan),
  };

  // ── Pemeriksaan tingkat paket.
  const paketList = [...new Set(generated.map((g) => g.paket))].sort((a, b) => a - b);
  if (paketList.length) {
    console.log(`\n── Pemeriksaan tingkat paket ──`);
    for (const p of paketList) {
      const isi = generated.filter((g) => g.paket === p);
      const temuan = validatePackage(isi);
      laporan.paket[p] = { jumlahSoal: isi.length, temuan };
      const status = temuan.length ? `${temuan.length} catatan` : "bersih";
      console.log(`  Paket ${String(p).padStart(2, "0")}: ${String(isi.length).padStart(3)} soal — ${status}`);
      for (const t of temuan) console.log(`      • ${t.pesan}`);
    }
  }

  if (write) {
    const out = path.join(config.exportDir, "laporan-verifikasi.json");
    writeText(out, JSON.stringify(laporan, null, 2));
    console.log(`\nLaporan lengkap: ${out}`);
  }

  const bersih = findings.length === 0 && errorItems.length === 0;
  console.log(
    bersih
      ? "\nStatus: siap dipakai."
      : "\nStatus: masih ada yang perlu ditangani. Soal bergalat/duplikat sebaiknya diregenerate ulang.",
  );

  return laporan;
}
