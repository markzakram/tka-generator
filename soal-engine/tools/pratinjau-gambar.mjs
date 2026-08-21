/**
 * Pratinjau diagram sebagai berkas PNG.
 *
 *   node tools/pratinjau-gambar.mjs [saringan]
 *
 * Pemeriksa tata letak menilai angka; berkas ini membuat bentuknya bisa
 * DILIHAT. Keduanya menangkap hal yang berbeda: yang pertama menemukan label
 * bertindih tiga piksel, yang kedua menemukan bagan yang menggambar ketupat
 * padahal seharusnya menggambar arus melingkar.
 *
 * Keluarannya masuk ke `out/pratinjau/`. Beri `saringan` untuk membatasi pada
 * diagram yang namanya memuat kata itu, misalnya `node tools/pratinjau-gambar.mjs eko`.
 */

import fs from "node:fs";
import path from "node:path";
import { config, ensureDirs } from "../src/config.mjs";
import { semuaContoh } from "../src/gambar/index.mjs";
import { gambarKePng, lembarContoh } from "../src/gambar/raster.mjs";
import { ukurTeks } from "../src/gambar/bentuk.mjs";

ensureDirs();
const saringan = (process.argv[2] ?? "").toLowerCase();
const keluar = path.join(config.exportDir, "pratinjau");
fs.mkdirSync(keluar, { recursive: true });

const semua = semuaContoh().filter(
  (d) => !saringan || d.id.toLowerCase().includes(saringan) || d.nama.toLowerCase().includes(saringan),
);
if (!semua.length) {
  console.log(`Tidak ada diagram yang cocok dengan "${saringan}".`);
  process.exit(0);
}

let ditulis = 0;
for (const d of semua) {
  if (!d.gambar) {
    console.log(`✗ ${d.id.padEnd(24)} gagal dibangun: ${d.galat}`);
    continue;
  }
  const png = gambarKePng(d.gambar, { ukurTeks });
  if (!png) continue;
  fs.writeFileSync(path.join(keluar, `${d.id}.png`), png);
  ditulis++;
  console.log(`  ${d.id.padEnd(24)} ${String(d.gambar.lebar).padStart(4)} x ${String(d.gambar.tinggi).padEnd(4)} ${d.nama}`);
}

/* Lembar contoh dipecah agar tiap berkas tidak terlalu panjang untuk dilihat
   sekaligus. Enam diagram per lembar cukup nyaman. */
const PER_LEMBAR = 6;
for (let i = 0; i < semua.length; i += PER_LEMBAR) {
  const potong = semua.slice(i, i + PER_LEMBAR);
  const png = lembarContoh(potong.map((d) => ({ nama: d.id, gambar: d.gambar })), { ukurTeks });
  if (!png) continue;
  const berkas = path.join(keluar, `lembar-${String(i / PER_LEMBAR + 1).padStart(2, "0")}.png`);
  fs.writeFileSync(berkas, png);
  console.log(`\nlembar: ${path.basename(berkas)} — ${potong.map((d) => d.id).join(", ")}`);
}

console.log(`\n${ditulis} pratinjau ditulis ke ${keluar}`);
console.log("Tulisan digambar sebagai batang selebar tulisan sebenarnya; yang diperiksa bentuk dan tata letaknya.");
