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
 *
 * DUA TINGKAT KEPASTIAN, dan keduanya dilaporkan terpisah.
 *
 *  - "Kunci terbukti" — famili hitungan. Jawabannya diturunkan ulang dari nol
 *    lewat rumus yang ditulis di luar famili. Bila keduanya berbeda, ada yang
 *    salah, dan itu ketahuan.
 *
 *  - "Kunci tertelusur" — famili berbasis kurasi seperti Sosiologi dan Sejarah.
 *    Tidak ada yang bisa dihitung; yang bisa dipastikan hanyalah bahwa tiap
 *    opsi memang berasal dari data kurasi, sebanding satu sama lain, dan
 *    kuncinya menunjuk entri yang disebut pada batang soal. Kebenaran isi
 *    datanya sendiri tetap perlu ditelaah manusia.
 *
 * Menjumlahkan keduanya menjadi satu angka akan melebih-lebihkan apa yang sudah
 * dibuktikan, jadi penguji ini tidak melakukannya.
 */

import { FAMILI, generateDariFamili } from "../src/template/engine.mjs";
import { angka, dekat, nilaiOpsi, nilaiOpsiInggris } from "./util-uji.mjs";
import { PEMERIKSA_NILAI, PEMERIKSA_PERNYATAAN_MAPEL } from "./pemeriksa-mapel.mjs";
import {
  PEMERIKSA_NILAI_GAMBAR, PEMERIKSA_PERNYATAAN_GAMBAR, PEMERIKSA_TEKS_GAMBAR,
} from "./pemeriksa-bergambar.mjs";
import { PEMERIKSA_NILAI_LANJUT, PEMERIKSA_TEKS_LANJUT } from "./pemeriksa-bergambar-lanjut.mjs";
import { telusuriButir, ringkasKurasi, periksaJangkar } from "./telusur-kurasi.mjs";
import { telusuriBacaan, ringkasBacaan } from "./telusur-bacaan.mjs";

const N = Number(process.argv[2] || 25);

/**
 * Satu pemeriksa per famili. Tiap pemeriksa mengembalikan nilai jawaban yang
 * seharusnya, diturunkan hanya dari teks soal.
 */
const PEMERIKSA = {
  ...PEMERIKSA_NILAI,
  ...PEMERIKSA_NILAI_GAMBAR,
  ...PEMERIKSA_NILAI_LANJUT,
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

  /* Modus data berkelompok diperiksa dari tabelnya, bukan dari teks soal,
     karena datanya memang hidup di tabel. */
  "mtk-modus-tabel"(soal, item) {
    const tab = item?.tabel?.[0];
    if (!tab) return { gagal: "soal menyebut tabel tetapi tabelnya tidak ada" };
    const bersih = (v) => String(v).replaceAll("$", "");
    const batas = tab.baris.map((b) => bersih(b[0]).split("-").map(Number));
    const freq = tab.baris.map((b) => Number(bersih(b[1])));
    const fMo = Math.max(...freq);
    if (freq.filter((f) => f === fMo).length !== 1) return { gagal: "kelas modus tidak tunggal" };
    const i = freq.indexOf(fMo);
    if (i === 0 || i === freq.length - 1) return { gagal: "kelas modus berada di ujung tabel" };
    const Tb = batas[i][0] - 0.5;
    const p = batas[i][1] - batas[i][0] + 1;
    const d1 = fMo - freq[i - 1];
    const d2 = fMo - freq[i + 1];
    return { nilai: Tb + (p * d1) / (d1 + d2), catatan: `Tb=${Tb} d1=${d1} d2=${d2}` };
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

/**
 * Pemeriksa untuk soal berjawaban majemuk dan Benar/Salah.
 *
 * Di sini tidak ada satu angka kunci untuk dibandingkan. Yang harus dibuktikan
 * adalah nilai benar-salah tiap pernyataan, satu per satu. Pemeriksa membaca
 * parameter dari batang soal, lalu memutuskan sendiri tiap pernyataan harus
 * bernilai apa — tanpa melihat kunci yang dibuat famili.
 *
 * Pernyataan yang tidak dikenali dikembalikan sebagai null dan dihitung gagal,
 * supaya menambah pernyataan baru di famili tanpa menambah pemeriksanya
 * langsung ketahuan, bukan diam-diam lolos.
 */
const PEMERIKSA_PERNYATAAN = {
  ...PEMERIKSA_PERNYATAAN_MAPEL,
  ...PEMERIKSA_PERNYATAAN_GAMBAR,

  "mtk-kuadrat-majemuk"(soal, opsi) {
    const f = soal.match(/f\(x\)=(-?\d*)x\^2 ([+-]) (\d+)x ([+-]) (\d+)/);
    if (!f) return null;
    const a = f[1] === "" ? 1 : f[1] === "-" ? -1 : Number(f[1]);
    const b = (f[2] === "-" ? -1 : 1) * Number(f[3]);
    const c = (f[4] === "-" ? -1 : 1) * Number(f[5]);
    const nilaiF = (x) => a * x * x + b * x + c;
    const sumbu = -b / (2 * a);

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/memotong sumbu-\$x\$ di titik \$\((-?\d+),0\)\$ dan \$\((-?\d+),0\)\$/))) {
        return dekat(nilaiF(Number(m[1])), 0) && dekat(nilaiF(Number(m[2])), 0);
      }
      if ((m = teks.match(/[Ss]umbu simetri.*?\$x=(-?[\d,]+)\$/))) {
        return dekat(angka(m[1]), sumbu);
      }
      if ((m = teks.match(/terbuka ke (atas|bawah)/))) {
        return m[1] === (a > 0 ? "atas" : "bawah");
      }
      if ((m = teks.match(/Nilai (minimum|maksimum) fungsi tersebut adalah \$(-?[\d,]+)\$/))) {
        // Titik puncak hanya minimum bila grafiknya terbuka ke atas.
        return m[1] === (a > 0 ? "minimum" : "maksimum") && dekat(angka(m[2]), nilaiF(sumbu));
      }
      if ((m = teks.match(/memotong sumbu-\$y\$ di titik \$\(0,(-?\d+)\)\$/))) {
        return Number(m[1]) === c;
      }
      return null;
    });
  },

  "mtk-diskon-benarsalah"(soal, opsi) {
    const h = soal.match(/harga sebuah tas \$\\text\{Rp\}([\d.]+)\{,\}00\$/);
    const d = soal.match(/diskon \$(\d+)\\%\$, lalu.*?potongan tambahan \$(\d+)\\%\$/);
    if (!h || !d) return null;
    const harga = angka(h[1]);
    const [d1, d2] = [Number(d[1]), Number(d[2])];
    const berjenjang = harga * (1 - d1 / 100) * (1 - d2 / 100);

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Hh]arga yang harus dibayar.*?\$\\text\{Rp\}([\d.]+)\{,\}00\$/))) {
        return dekat(angka(m[1]), berjenjang);
      }
      if ((m = teks.match(/sama saja dengan diskon tunggal \$(\d+)\\%\$/))) {
        return dekat(harga * (1 - Number(m[1]) / 100), berjenjang);
      }
      if ((m = teks.match(/setara dengan diskon tunggal sebesar \$([\d,]+)\\%\$/))) {
        return dekat(harga * (1 - angka(m[1]) / 100), berjenjang);
      }
      return null;
    });
  },

  "fis-gerak-benarsalah"(soal, opsi) {
    const a = soal.match(/percepatan tetap \$([\d,]+)\\text\{ m\/s\}\^2\$/);
    if (!a) return null;
    const acc = angka(a[1]);
    const jarak = (t) => 0.5 * acc * t * t;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/Setelah \$([\d,]+)\\text\{ s\}\$.*?mencapai \$([\d.,]+)\\text\{ m\/s\}\$/))) {
        return dekat(angka(m[2]), acc * angka(m[1]));
      }
      if ((m = teks.match(/[Jj]arak yang ditempuh selama \$([\d,]+)\\text\{ s\}\$ pertama adalah \$([\d.,]+)\\text\{ m\}\$/))) {
        return dekat(angka(m[2]), jarak(angka(m[1])));
      }
      if (/waktunya dijadikan dua kali lipat, jarak tempuhnya menjadi empat kali lipat/.test(teks)) {
        // Diuji dengan angka, bukan diterima sebagai hafalan rumus.
        return dekat(jarak(2 * 3), 4 * jarak(3)) && dekat(jarak(2 * 7), 4 * jarak(7));
      }
      return null;
    });
  },

  "fis-listrik-majemuk"(soal, opsi) {
    const p = soal.match(/berdaya \$(\d+)\\text\{ W\}\$/);
    const j = soal.match(/dipakai \$(\d+)\$ jam setiap hari selama \$(\d+)\$ hari/);
    const t = soal.match(/\$\\text\{Rp\}([\d.]+)\{,\}00\$ per kWh/);
    if (!p || !j || !t) return null;
    const kwh = (Number(p[1]) * Number(j[1]) * Number(j[2])) / 1000;
    const tarif = angka(t[1]);
    const biaya = kwh * tarif;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Ee]nergi listrik yang terpakai.*?\$([\d.,]+)\\text\{ kWh\}\$/))) {
        return dekat(angka(m[1]), kwh);
      }
      if ((m = teks.match(/[Bb]iaya listrik.*?\$\\text\{Rp\}([\d.]+)\{,\}00\$/))) {
        return dekat(angka(m[1]), biaya);
      }
      if (/lama pemakaian harian dijadikan dua kali lipat, biayanya juga menjadi dua kali lipat/.test(teks)) {
        // W = P t, jadi menggandakan t menggandakan biaya. Dibuktikan lewat angka.
        return dekat(((Number(p[1]) * 2 * Number(j[1]) * Number(j[2])) / 1000) * tarif, biaya * 2);
      }
      if (/berdaya setengahnya membuat biaya turun menjadi seperempat/.test(teks)) {
        return dekat((((Number(p[1]) / 2) * Number(j[1]) * Number(j[2])) / 1000) * tarif, biaya / 4);
      }
      if (/kWh adalah satuan daya, sama seperti watt/.test(teks)) {
        return false; // kWh satuan energi; watt satuan daya.
      }
      return null;
    });
  },
};

/**
 * Bandingkan kunci buatan famili dengan nilai benar-salah hasil pemeriksa.
 * Berlaku untuk dua tipe sekaligus: pada MULTIPLE_ANSWER kuncinya daftar huruf,
 * pada SUB_QUESTIONS kuncinya daftar label Benar/Salah sejajar opsi.
 */
function periksaPernyataan(item, benarSeharusnya) {
  if (!Array.isArray(benarSeharusnya) || benarSeharusnya.length !== item.opsi.length) {
    return { gagal: "pemeriksa tidak mengenali seluruh pernyataan" };
  }
  const takDikenal = benarSeharusnya.findIndex((v) => v === null);
  if (takDikenal >= 0) {
    return { gagal: `pernyataan tidak dikenali pemeriksa: "${item.opsi[takDikenal].slice(0, 60)}…"` };
  }

  let dariKunci;
  if (Array.isArray(item.labelOpsi)) {
    const [ya] = item.labelOpsi;
    dariKunci = item.kunci.map((k) => k === ya);
  } else {
    const dipilih = new Set(item.kunci);
    dariKunci = item.opsi.map((_, i) => dipilih.has("ABCDE"[i]));
  }

  for (let i = 0; i < dariKunci.length; i++) {
    if (dariKunci[i] !== benarSeharusnya[i]) {
      return {
        gagal:
          `pernyataan ${i + 1} ditandai ${dariKunci[i] ? "benar" : "salah"} oleh famili, ` +
          `tetapi hitung ulang menyatakan ${benarSeharusnya[i] ? "benar" : "salah"}: ` +
          `"${item.opsi[i].slice(0, 70)}…"`,
      };
    }
  }
  return { ok: true };
}

let totalDiuji = 0;
let totalCocok = 0;
let totalTelusur = 0;
let cocokTelusur = 0;
const masalah = [];

for (const famili of FAMILI) {
  const pemeriksa = PEMERIKSA[famili.id];
  const pemeriksaPernyataan = PEMERIKSA_PERNYATAAN[famili.id];
  const pemeriksaTeks = PEMERIKSA_TEKS_GAMBAR[famili.id] ?? PEMERIKSA_TEKS_LANJUT[famili.id];
  const { hasil } = generateDariFamili(famili, N, { seed: `uji-${famili.id}` });

  if (
    !famili.kelompokStimulus &&
    !famili.berbasisKurasi &&
    !pemeriksa &&
    !pemeriksaPernyataan &&
    !pemeriksaTeks
  ) {
    masalah.push({ famili: famili.id, pesan: "belum ada pemeriksa independen" });
    console.log(`?  ${famili.id.padEnd(24)} ${hasil.length} soal — TANPA PEMERIKSA`);
    continue;
  }

  // Famili yang tidak menghasilkan apa pun tidak boleh terbaca lolos. Tanpa
  // penjagaan ini, famili yang rusak sampai gagal merakit soal justru tampil
  // sebagai "0/0 terbukti benar" — kegagalan yang menyamar jadi keberhasilan.
  if (hasil.length === 0) {
    console.log(`✗  ${famili.id.padEnd(24)} tidak menghasilkan satu soal pun dari ${N} percobaan`);
    masalah.push({ famili: famili.id, contoh: ["famili gagal merakit soal sama sekali"] });
    continue;
  }

  let cocok = 0;
  const rinci = [];

  /* Famili berbasis kurasi ditelusuri, bukan dihitung ulang. Hasilnya
     dijumlahkan pada baris tersendiri agar tidak tercampur dengan kunci yang
     benar-benar terbukti. */
  /* Kunci berupa kalimat, dibuktikan dari susunan gambarnya. Ditempatkan
     sebelum jalur penelusuran karena ini pembuktian, bukan penelusuran. */
  if (pemeriksaTeks) {
    for (const s of hasil) {
      const cek = pemeriksaTeks(s.soal, s);
      const kunciTeks = s.opsi["ABCDE".indexOf(s.kunci)];
      if (!cek) {
        rinci.push("gambar tidak terbaca oleh pemeriksa");
      } else if (cek.gagal) {
        rinci.push(cek.gagal);
      } else if (cek.teks === kunciTeks) {
        cocok++;
      } else {
        rinci.push(`kunci "${kunciTeks}" ≠ susunan ulang dari gambar "${cek.teks}" (${cek.catatan})`);
      }
    }
    totalDiuji += hasil.length;
    totalCocok += cocok;
    console.log(
      `${cocok === hasil.length ? "✓ " : "✗ "} ${famili.id.padEnd(24)} ${cocok}/${hasil.length} ` +
        `kunci terbukti benar (disusun ulang dari gambarnya)`,
    );
    for (const r of rinci.slice(0, 3)) console.log(`     ${r}`);
    if (rinci.length) masalah.push({ famili: famili.id, contoh: rinci.slice(0, 3) });
    continue;
  }

  if ((famili.kelompokStimulus || famili.berbasisKurasi) && !pemeriksa && !pemeriksaPernyataan) {
    /* Penelusuran hanya dipakai bila memang tidak ada yang bisa dihitung ulang.
       `kelompokStimulus` menandai famili yang berbagi bacaan agar tidak saling
       dituduh menjiplak — itu urusan kemiripan, bukan urusan kepastian kunci.
       Famili bacaan yang menanyakan angka pada grafik tetap punya pemeriksa
       hitungan, dan kuncinya TERBUKTI, bukan sekadar tertelusur.

       Soal bacaan ditelusuri terhadap bacaannya sendiri; famili konsep
       ditelusuri terhadap data kurasinya. */
    const telusur = famili.kelompokStimulus ? telusuriBacaan : telusuriButir;
    for (const s of hasil) {
      const cek = telusur(s);
      if (cek.ok) cocok++;
      else rinci.push(cek.gagal);
    }
    totalTelusur += hasil.length;
    cocokTelusur += cocok;
    console.log(
      `${cocok === hasil.length ? "· " : "✗ "} ${famili.id.padEnd(24)} ${cocok}/${hasil.length} ` +
        `kunci tertelusur ke data kurasi`,
    );
    for (const r of rinci.slice(0, 3)) console.log(`     ${r}`);
    if (rinci.length) masalah.push({ famili: famili.id, contoh: rinci.slice(0, 3) });
    continue;
  }

  // Soal berjawaban majemuk dan Benar/Salah diperiksa pernyataan demi pernyataan.
  if (pemeriksaPernyataan) {
    for (const s of hasil) {
      const cek = periksaPernyataan(s, pemeriksaPernyataan(s.soal, s.opsi, s));
      if (cek.ok) cocok++;
      else rinci.push(cek.gagal);
    }
    totalDiuji += hasil.length;
    totalCocok += cocok;
    console.log(
      `${cocok === hasil.length ? "✓ " : "✗ "} ${famili.id.padEnd(24)} ${cocok}/${hasil.length} ` +
        `kunci terbukti benar (${hasil.length * (hasil[0]?.opsi.length ?? 0)} pernyataan diuji)`,
    );
    for (const r of rinci.slice(0, 3)) console.log(`     ${r}`);
    if (rinci.length) masalah.push({ famili: famili.id, contoh: rinci.slice(0, 3) });
    continue;
  }

  for (const s of hasil) {
    const cek = pemeriksa(s.soal, s);
    if (!cek) {
      rinci.push("teks soal tidak terbaca pemeriksa");
      continue;
    }
    if (cek.gagal) {
      rinci.push(cek.gagal);
      continue;
    }
    const kunciTeks = s.opsi["ABCDE".indexOf(s.kunci)];
    /* Opsi famili Bahasa Inggris ditulis dengan kebiasaan Inggris — koma untuk
       ribuan. Dibaca dengan pembaca Indonesia, "4,800" menjadi 4,8. */
    const kunciNilai =
      famili.subject === "Bahasa Inggris" ? nilaiOpsiInggris(kunciTeks) : nilaiOpsi(kunciTeks);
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

console.log(`\n${totalCocok}/${totalDiuji} kunci jawaban TERBUKTI benar lewat perhitungan ulang yang berdiri sendiri.`);

if (totalTelusur) {
  const k = ringkasKurasi();
  console.log(
    `${cocokTelusur}/${totalTelusur} kunci jawaban TERTELUSUR ke data kurasi ` +
      `(${k.entri} entri dalam ${k.kelompok} kelompok konsep).`,
  );

  const j = periksaJangkar();
  if (j.salah.length) {
    console.log(`  ✗ ${j.salah.length} jangkar fakta tidak cocok dengan data kurasi:`);
    for (const s of j.salah) console.log(`      ${s}`);
    masalah.push({ famili: "data-kurasi", contoh: j.salah.slice(0, 3) });
  } else {
    console.log(`  ✓ ${j.diperiksa} jangkar fakta cocok dengan data kurasi.`);
  }

  console.log(
    `  Yang dipastikan: tiap opsi berasal dari data, seluruh opsi sebanding, dan\n` +
      `  kunci menunjuk entri yang disebut pada batang soal. Yang TIDAK dipastikan:\n` +
      `  kebenaran seluruh isi datanya — jangkar hanya memagari fakta paling pokok,\n` +
      `  selebihnya perlu ditelaah manusia.`,
  );
}

if (masalah.length) {
  console.log(`\n${masalah.length} famili masih bermasalah.`);
  process.exitCode = 1;
} else {
  console.log("\nSemua famili lolos.");
}
