/**
 * Penguji mutu gambar.
 *
 *   node tools/uji-gambar.mjs [jumlahPerFamili]
 *
 * Diperiksa dua lapis, dan lapis keduanya yang penting.
 *
 *  1. Contoh galeri — sekali gambar per diagram, dari parameter contohnya.
 *     Ini menangkap diagram yang rusak sejak awal.
 *
 *  2. Diagram yang benar-benar keluar dari famili soal — puluhan kali per
 *     famili, dengan angka yang berbeda-beda. Ini yang menangkap cacat yang
 *     hanya muncul pada sebagian nilai: label "1.250.000" melewati tepi kiri
 *     sedangkan "800" tidak, dua label bertindih hanya ketika dua batang
 *     kebetulan sama tinggi. Contoh galeri tidak akan pernah menunjukkannya.
 *
 * Yang diperiksa hanyalah hal yang bisa dinilai tanpa melihat: unsur di luar
 * kanvas, label bertindih, dan bentuk berukuran nol. Apakah gambarnya BENAR
 * secara isi — rangkaiannya masuk akal, kurvanya sesuai rumus — tetap urusan
 * pemeriksa famili dan mata manusia lewat perintah `galeri`.
 */

import { FAMILI, generateDariFamili } from "../src/template/engine.mjs";
import { semuaContoh } from "../src/gambar/index.mjs";
import { periksaGambar } from "../src/gambar/periksa.mjs";

const N = Number(process.argv[2] || 30);

let galat = 0;
let peringatan = 0;
let diperiksa = 0;

/** Laporkan temuan satu kelompok, dengan pesan kembar diringkas jadi satu baris. */
function laporkan(judul, temuan, jumlah) {
  diperiksa += jumlah;
  const g = temuan.filter((t) => t.berat === "galat");
  const p = temuan.filter((t) => t.berat === "peringatan");
  galat += g.length;
  peringatan += p.length;

  const tanda = g.length ? "✗ " : "✓ ";
  console.log(`${tanda}${judul.padEnd(30)} ${jumlah} gambar, ${g.length} galat, ${p.length} peringatan`);

  /* Satu famili menghasilkan puluhan gambar dari cetakan yang sama, jadi cacat
     yang sama muncul berkali-kali. Yang berguna adalah pesannya, sekali saja,
     beserta berapa kali ia terjadi. */
  const kali = new Map();
  for (const t of [...g, ...p]) kali.set(t.pesan, (kali.get(t.pesan) ?? 0) + 1);
  for (const [pesan, n] of [...kali].slice(0, 4)) {
    console.log(`     ${n > 1 ? `${n}x ` : ""}${pesan}`);
  }
  if (kali.size > 4) console.log(`     ... dan ${kali.size - 4} ragam cacat lain`);
}

console.log("LAPIS 1 — contoh galeri\n");
const contoh = semuaContoh();
laporkan(
  "seluruh diagram",
  contoh.flatMap((d) =>
    d.gambar
      ? periksaGambar(d.gambar, { nama: d.id })
      : [{ berat: "galat", pesan: `${d.id}: gagal dibangun — ${d.galat}` }],
  ),
  contoh.length,
);

console.log("\nLAPIS 2 — diagram dari famili soal, banyak nilai\n");
const berGambar = [];
const visualPembahasan = [];
for (const famili of FAMILI) {
  const { hasil } = generateDariFamili(famili, N, { seed: `uji-gambar:${famili.id}` });
  visualPembahasan.push(
    ...hasil
      .filter((h) => h.pembahasan?.gambar?.unsur?.length)
      .map((h) => ({ famili: famili.id, gambar: h.pembahasan.gambar })),
  );
  const gambar = hasil.filter((h) => h.gambar?.unsur?.length);
  if (!gambar.length) continue;
  berGambar.push(famili.id);
  laporkan(
    famili.id,
    gambar.flatMap((h) => periksaGambar(h.gambar, { nama: famili.id })),
    gambar.length,
  );
}

console.log("\nLAPIS 3 — visual pembahasan otomatis\n");
laporkan(
  "seluruh visual pembahasan",
  visualPembahasan.flatMap((h) => periksaGambar(h.gambar, { nama: `${h.famili}:pembahasan` })),
  visualPembahasan.length,
);

console.log(
  `\n${berGambar.length} dari ${FAMILI.length} famili menghasilkan gambar; ` +
    `${visualPembahasan.length} visual pembahasan ikut diperiksa; ${diperiksa} gambar diperiksa.`,
);
console.log(`${galat} galat, ${peringatan} peringatan.`);

if (galat) {
  console.log("\nGalat harus diperbaiki: label yang keluar kanvas benar-benar terpotong di kertas.");
  process.exitCode = 1;
} else if (peringatan) {
  console.log("\nTidak ada galat. Peringatan perlu dilihat, tetapi tidak merusak naskah.");
} else {
  console.log("\nSeluruh gambar bersih.");
}
