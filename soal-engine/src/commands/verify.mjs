import path from "node:path";
import { config } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { crossCheck } from "../lib/similarity.mjs";
import { validateItem, validatePackage } from "../lib/validator.mjs";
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
    })),
    ...generated.map((g) => ({
      id: g.id,
      slot: g.slot,
      subject: g.subject,
      text: g.soal,
      choices: g.opsi,
    })),
  ];

  console.log(`\n── Pemeriksaan duplikasi (${items.length} soal, semua lawan semua) ──`);
  const dup = crossCheck(items, { thresholds: config.thresholds });
  // Kemiripan antar sesama soal asli bukan urusan kita — itu bawaan bank soal.
  const findings = dup.findings.filter(
    (f) => !(String(f.id).startsWith("asli:") && String(f.duplikatDengan).startsWith("asli:")),
  );
  laporan.duplikasi = { diperiksa: items.length, temuan: findings };

  if (!findings.length) {
    console.log("  Tidak ada pasangan soal yang melewati ambang kemiripan. Bersih.");
  } else {
    console.log(`  ${findings.length} pasangan melewati ambang kemiripan:`);
    for (const f of findings.slice(0, 15)) {
      console.log(`    ${f.id}  ↔  ${f.duplikatDengan}`);
      console.log(`      ${f.alasan.join("; ")}`);
    }
    if (findings.length > 15) console.log(`    ... dan ${findings.length - 15} pasangan lainnya`);
  }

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
