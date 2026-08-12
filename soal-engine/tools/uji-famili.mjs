/**
 * Penguji kebenaran famili aturan.
 *
 *   node tools/uji-famili.mjs [jumlahPerFamili]
 *
 * Penguji ini sengaja TIDAK memakai perhitungan di dalam famili. Ia membaca
 * angka dari teks soal yang jadi — persis yang dilihat siswa — lalu menurunkan
 * jawabannya sendiri dengan rumus yang ditulis terpisah di berkas ini. Kalau
 * famili salah rumus, kedua perhitungan akan berbeda dan ketahuan.
 *
 * Ini menutup satu hal yang tidak bisa dilakukan pada keluaran model bahasa:
 * kunci jawaban bisa dibuktikan benar, bukan sekadar diperiksa terdengar masuk akal.
 */

import { FAMILI, generateDariFamili } from "../src/template/engine.mjs";

const N = Number(process.argv[2] || 25);

/** Baca angka bergaya Indonesia: "1.234.567" → 1234567, "2,5" → 2.5 */
const angka = (s) => Number(String(s).replace(/\./g, "").replace(",", "."));

/**
 * Ambil nilai dari sebuah opsi jawaban.
 *
 * Bentuk rupiah ditangani lebih dulu: pada "$\text{Rp}64.500{,}00$" angka
 * terakhirnya adalah "00" dari sen, bukan nilai yang dimaksud.
 */
function nilaiOpsi(teks) {
  const s = String(teks);
  const rp = s.match(/\\text\{Rp\}([\d.]+)\{,\}\d+/);
  if (rp) return angka(rp[1]);
  const m = s.match(/\d[\d.]*(?:,\d+)?/);
  return m ? angka(m[0]) : undefined;
}

const dekat = (a, b) => Math.abs(a - b) < Math.max(1e-6, Math.abs(b) * 1e-9);

/**
 * Satu pemeriksa per famili. Tiap pemeriksa mengembalikan nilai jawaban yang
 * seharusnya, diturunkan hanya dari teks soal.
 */
const PEMERIKSA = {
  "mtk-barisan-geometri"(soal) {
    const m = soal.match(/Suku ke-(\d+) dan suku ke-(\d+)[^$]*\$([\d.]+)\$ dan \$([\d.]+)\$/);
    const mn = soal.match(/suku ke-(\d+) dari barisan/);
    if (!m || !mn) return null;
    const [a, b, ua, ub] = [Number(m[1]), Number(m[2]), angka(m[3]), angka(m[4])];
    const n = Number(mn[1]);
    const r = Math.round((ub / ua) ** (1 / (b - a)));
    if (!dekat(ua * r ** (b - a), ub)) return { gagal: `rasio ${r} tidak konsisten dengan kedua suku` };
    return { nilai: ua * r ** (n - a) };
  },

  "mtk-spldv-belanja"(soal) {
    const beli = [...soal.matchAll(/membeli (\d+) ([a-z ]+?) dan (\d+) ([a-z ]+?)(?: dengan total \$\\text\{Rp\}([\d.]+)|,)/g)];
    if (beli.length < 3) return null;
    const [p1, p2, p3] = beli;
    const [a1, b1, t1] = [Number(p1[1]), Number(p1[3]), angka(p1[5])];
    const [a2, b2, t2] = [Number(p2[1]), Number(p2[3]), angka(p2[5])];
    const [a3, b3] = [Number(p3[1]), Number(p3[3])];
    const det = a1 * b2 - a2 * b1;
    if (det === 0) return { gagal: "sistem persamaannya tidak punya solusi tunggal" };
    const x = (t1 * b2 - t2 * b1) / det;
    const y = (a1 * t2 - a2 * t1) / det;
    return { nilai: a3 * x + b3 * y, catatan: `x=${x} y=${y}` };
  },

  "mtk-bunga-tunggal"(soal) {
    const m = soal.match(/menabung \$\\text\{Rp\}([\d.]+)/);
    const p = soal.match(/sebesar \$(\d+)\\%\$ per tahun/);
    const t = soal.match(/Setelah (\d+) bulan/);
    if (!m || !p || !t) return null;
    const [M, P, B] = [angka(m[1]), Number(p[1]), Number(t[1])];
    return { nilai: M + (M * P * B) / (100 * 12) };
  },

  "mtk-rata-gabungan"(soal) {
    const k = [...soal.matchAll(/\$(\d+)\$ siswa dengan[^$]*\$(\d+)\$/g)];
    if (k.length < 2) return null;
    const [n1, x1] = [Number(k[0][1]), Number(k[0][2])];
    const [n2, x2] = [Number(k[1][1]), Number(k[1][2])];
    return { nilai: (n1 * x1 + n2 * x2) / (n1 + n2) };
  },

  "fis-glbb-pengereman"(soal) {
    const v = soal.match(/kecepatan tetap \$([\d,]+)\\text\{ m\/s\}\$/);
    const a = soal.match(/perlambatan tetap sebesar \$([\d,]+)\\text\{ m\/s\}\^2\$/);
    if (!v || !a) return null;
    const [v0, acc] = [angka(v[1]), angka(a[1])];
    return { nilai: v0 ** 2 / (2 * acc) };
  },

  "fis-hidrolik"(soal) {
    const d = [...soal.matchAll(/berdiameter \$(\d+)\\text\{ cm\}\$/g)].map((m) => Number(m[1]));
    const mm = soal.match(/bermassa \$([\d.]+)\\text\{ kg\}\$/);
    const g = soal.match(/g = (\d+)\\text\{ m\/s\}\^2/);
    if (d.length < 2 || !mm || !g) return null;
    const [d1, d2] = d;
    const berat = angka(mm[1]) * Number(g[1]);
    // Luas sebanding kuadrat diameter; inilah yang diuji soalnya.
    return { nilai: berat * (d1 ** 2 / d2 ** 2) };
  },

  "fis-daya-listrik"(soal) {
    const p = soal.match(/berdaya \$(\d+)\\text\{ W\}\$/);
    const j = soal.match(/selama \$(\d+)\$ jam/);
    const h = soal.match(/dihitung \$(\d+)\$ hari/);
    const t = soal.match(/\$\\text\{Rp\}([\d.]+)\{,\}00\$ per kWh/);
    if (!p || !j || !h || !t) return null;
    return { nilai: ((Number(p[1]) * Number(j[1]) * Number(h[1])) / 1000) * angka(t[1]) };
  },
};

let totalDiuji = 0;
let totalCocok = 0;
const masalah = [];

for (const famili of FAMILI) {
  const pemeriksa = PEMERIKSA[famili.id];
  const { hasil } = generateDariFamili(famili, N, { seed: `uji-${famili.id}` });

  if (!pemeriksa) {
    masalah.push({ famili: famili.id, pesan: "belum ada pemeriksa independen" });
    console.log(`?  ${famili.id.padEnd(24)} ${hasil.length} soal — TANPA PEMERIKSA`);
    continue;
  }

  let cocok = 0;
  const rinci = [];

  for (const s of hasil) {
    const cek = pemeriksa(s.soal);
    if (!cek) {
      rinci.push("teks soal tidak terbaca pemeriksa");
      continue;
    }
    if (cek.gagal) {
      rinci.push(cek.gagal);
      continue;
    }
    const kunciTeks = s.opsi["ABCDE".indexOf(s.kunci)];
    const kunciNilai = nilaiOpsi(kunciTeks);
    if (kunciNilai === undefined) {
      rinci.push(`opsi kunci tidak memuat angka: ${kunciTeks}`);
      continue;
    }
    // Toleransi kecil untuk pembulatan tampilan dua desimal.
    if (Math.abs(kunciNilai - cek.nilai) <= Math.max(0.011, Math.abs(cek.nilai) * 1e-9)) {
      cocok++;
    } else {
      rinci.push(`kunci ${kunciNilai} ≠ hasil hitung ulang ${cek.nilai}${cek.catatan ? ` (${cek.catatan})` : ""}`);
    }
  }

  totalDiuji += hasil.length;
  totalCocok += cocok;
  const status = cocok === hasil.length ? "OK" : "GAGAL";
  console.log(`${status === "OK" ? "✓ " : "✗ "} ${famili.id.padEnd(24)} ${cocok}/${hasil.length} kunci terbukti benar`);
  for (const r of rinci.slice(0, 3)) console.log(`     ${r}`);
  if (rinci.length) masalah.push({ famili: famili.id, contoh: rinci.slice(0, 3) });
}

console.log(`\n${totalCocok}/${totalDiuji} kunci jawaban terbukti benar lewat perhitungan ulang yang berdiri sendiri.`);
if (masalah.length) {
  console.log(`${masalah.length} famili masih bermasalah.`);
  process.exitCode = 1;
} else {
  console.log("Semua famili lolos.");
}
