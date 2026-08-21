/**
 * Ukur berapa paket penuh yang sanggup dihasilkan mesin.
 *
 *   node tools/kapasitas-paket.mjs
 *
 * Pertanyaannya sederhana tetapi jawabannya tidak bisa ditebak: tiap famili
 * punya persediaan varian yang terbatas, dan yang menentukan bukan famili
 * terbesar melainkan SLOT TERSEMPIT. Satu mata pelajaran yang kehabisan
 * membatalkan seluruh paket, betapa pun berlimpahnya mapel yang lain.
 *
 * Kapasitas diukur dengan menagih tiap famili sebanyak-banyaknya terhadap satu
 * korpus bersama — persis cara penyusun paket menagihnya — lalu dijumlahkan
 * per slot (mata pelajaran × tipe soal) dan dibagi kebutuhan satu paket.
 */

import { FAMILI, generateDariFamili } from "../src/template/engine.mjs";
import { cetakBiruPaket } from "../src/lib/cetakbiru.mjs";
import { Corpus, buildProfile } from "../src/lib/similarity.mjs";
import { loadSource, TYPES } from "../src/lib/source.mjs";
import { config } from "../src/config.mjs";

const TAGIHAN = Number(process.argv[2] || 400);

const NAMA_TIPE = {
  [TYPES.MC]: "pilihan ganda",
  [TYPES.MA]: "majemuk",
  [TYPES.SUB]: "Benar/Salah",
};

const cb = cetakBiruPaket();
const src = loadSource();

/* Korpus disemai dengan bank soal ASLI, sama seperti penyusun paket, supaya
   varian yang ditolak karena mirip soal asli ikut terhitung sebagai tidak ada. */
const korpus = new Corpus();
for (const q of src.questions) {
  korpus.add(
    buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }),
  );
}

const kapasitas = new Map(); // "subject|tipe" -> jumlah varian
const perFamili = [];

for (const famili of FAMILI) {
  const { hasil } = generateDariFamili(famili, TAGIHAN, {
    seed: "kapasitas",
    korpus,
    thresholds: config.thresholds,
  });
  for (const s of hasil) {
    korpus.add(
      buildProfile({ id: s.id, slot: s.slot, subject: s.subject, text: s.soal, choices: s.opsi, tables: s.tabel, konteks: s.konteks }),
    );
  }
  const kunci = `${famili.subject}|${hasil[0]?.type ?? famili.tipeSoal ?? TYPES.MC}`;
  kapasitas.set(kunci, (kapasitas.get(kunci) ?? 0) + hasil.length);
  perFamili.push({ id: famili.id, subject: famili.subject, n: hasil.length });
}

console.log(`Tiap famili ditagih ${TAGIHAN} varian terhadap satu korpus bersama.\n`);
console.log("SLOT TERSEMPIT — yang menentukan berapa paket bisa dibuat\n");
console.log("mapel                       tipe            perlu/paket  tersedia  cukup untuk");
console.log("-".repeat(78));

const baris = [];
for (const modul of cb.modul) {
  for (const tipe of [TYPES.MC, TYPES.MA, TYPES.SUB]) {
    const perlu = modul.tipe[tipe] ?? 0;
    if (!perlu) continue;
    const ada = kapasitas.get(`${modul.subject}|${tipe}`) ?? 0;
    baris.push({ subject: modul.subject, tipe, perlu, ada, paket: Math.floor(ada / perlu) });
  }
}
baris.sort((a, b) => a.paket - b.paket);

for (const b of baris) {
  const tanda = b.paket < 10 ? (b.paket < 5 ? "✗" : "!") : "✓";
  console.log(
    `${tanda} ${b.subject.padEnd(26)}${NAMA_TIPE[b.tipe].padEnd(15)}${String(b.perlu).padStart(9)}${String(b.ada).padStart(10)}${String(b.paket).padStart(11)} paket`,
  );
}

const maks = Math.min(...baris.map((b) => b.paket));
console.log("-".repeat(78));
console.log(`\nPAKET PENUH YANG SANGGUP DIBUAT: ${maks}`);
const penghambat = baris.filter((b) => b.paket === maks);
console.log(`Penghambatnya: ${penghambat.map((b) => `${b.subject} ${NAMA_TIPE[b.tipe]}`).join(", ")}`);

console.log("\nFamili paling tipis (10 terbawah):");
for (const f of perFamili.sort((a, b) => a.n - b.n).slice(0, 10)) {
  console.log(`  ${f.id.padEnd(28)}${String(f.n).padStart(4)} varian   (${f.subject})`);
}
