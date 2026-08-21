import { angka, dekat, polinom, nilaiPolinom, koefisien } from "./util-uji.mjs";

/**
 * Pemeriksa independen untuk famili Kimia, Matematika Tingkat Lanjut, Ekonomi,
 * Geografi, dan Biologi.
 *
 * Tiap pemeriksa membaca angka dari teks soal yang sudah jadi, lalu menurunkan
 * jawabannya sendiri dengan rumus yang ditulis di sini — bukan dengan memanggil
 * kode famili. Kalau famili salah rumus, kedua perhitungan berbeda dan
 * ketahuan. Bila famili dan pemeriksa memakai rumus yang sama, pengujian ini
 * tidak membuktikan apa pun; itulah sebabnya keduanya sengaja ditulis terpisah.
 */

/* ══ Soal berjawaban tunggal: pemeriksa mengembalikan nilai kuncinya ══════ */
export const PEMERIKSA_NILAI = {
  /* ── Kimia ────────────────────────────────────────────────────────────── */
  "kim-molaritas"(soal) {
    const m = soal.match(/melarutkan \$([\d.,]+)\\text\{ gram\}\$/);
    const v = soal.match(/menjadi \$(\d+)\\text\{ mL\}\$/);
    const mr = soal.match(/M_r\\ \S+ = ([\d.,]+)\$/);
    if (!m || !v || !mr) return null;
    const mol = angka(m[1]) / angka(mr[1]);
    return { nilai: mol / (Number(v[1]) / 1000), catatan: `n=${mol}` };
  },

  "kim-stoikiometri"(soal) {
    const m = soal.match(/mereaksikan \$([\d.,]+)\\text\{ gram\}\$/);
    const mr = soal.match(/Jika \$M_r\\ (\S+) = ([\d.,]+)\$ dan \$M_r\\ (\S+) = ([\d.,]+)\$/);
    const rx = soal.match(/\$\$(.+?)\\rightarrow(.+?)\$\$/s);
    if (!m || !mr || !rx) return null;

    const [, rumusPereaksi, mrPereaksi, rumusProduk, mrProduk] = mr;
    const koefPereaksi = koefisien(rx[1], rumusPereaksi);
    const koefProduk = koefisien(rx[2], rumusProduk);
    if (koefPereaksi === null || koefProduk === null) {
      return { gagal: `koefisien ${rumusPereaksi} atau ${rumusProduk} tidak terbaca dari persamaannya` };
    }
    // Sifat yang wajib dipenuhi famili ini: perbandingannya tidak boleh 1 : 1,
    // sebab distraktor "lupa koefisien" akan berimpit dengan kuncinya.
    if (koefPereaksi === koefProduk) {
      return { gagal: `perbandingan koefisien ${koefPereaksi} : ${koefProduk} membuat distraktor kembar dengan kunci` };
    }

    const molPereaksi = angka(m[1]) / angka(mrPereaksi);
    const molProduk = (molPereaksi * koefProduk) / koefPereaksi;
    return { nilai: molProduk * angka(mrProduk), catatan: `${koefPereaksi}:${koefProduk}` };
  },

  "kim-ph-larutan"(soal) {
    const v1 = soal.match(/mengambil \$(\d+)\\text\{ mL\}\$/);
    const v2 = soal.match(/menjadi \$(\d+)\\text\{ mL\}\$/);
    const p = soal.match(/berkonsentrasi \$10\^\{-(\d+)\}\\text\{ M\}\$/);
    const j = soal.match(/tergolong (asam|basa) kuat/);
    if (!v1 || !v2 || !p || !j) return null;

    const faktor = Number(v2[1]) / Number(v1[1]);
    const pangkat = Number(p[1]) + Math.log10(faktor);
    if (!Number.isInteger(pangkat)) {
      return { gagal: `pengenceran ${faktor} kali tidak menghasilkan pH bulat` };
    }
    return { nilai: j[1] === "asam" ? pangkat : 14 - pangkat };
  },

  /* ── Matematika Tingkat Lanjut ────────────────────────────────────────── */
  "mtkl-turunan-gradien"(soal) {
    const f = soal.match(/f\(x\) = ([^$]+)\$/);
    const x = soal.match(/berabsis \$x = (-?\d+)\$/);
    if (!f || !x) return null;
    const p = polinom(f[1]);
    // Turunan diterapkan di sini, bukan diambil dari famili.
    const turunan = {};
    for (const [k, v] of Object.entries(p)) {
      const n = Number(k);
      if (n > 0) turunan[n - 1] = v * n;
    }
    return { nilai: nilaiPolinom(turunan, Number(x[1])) };
  },

  "mtkl-integral-tentu"(soal) {
    const b = soal.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}/);
    const f = soal.match(/\\left\(([^)]+)\\right\)/);
    if (!b || !f) return null;
    const p = polinom(f[1]);
    const anti = {};
    for (const [k, v] of Object.entries(p)) anti[Number(k) + 1] = v / (Number(k) + 1);
    const F = (x) => nilaiPolinom(anti, x);
    return { nilai: F(Number(b[2])) - F(Number(b[1])) };
  },

  "mtkl-limit-pemfaktoran"(soal) {
    const l = soal.match(/\\lim_\{x \\to (-?\d+)\}/);
    const fr = soal.match(/\\frac\{([^}]+)\}\{([^}]+)\}/);
    if (!l || !fr) return null;
    const p = Number(l[1]);
    const atas = polinom(fr[1]);
    const bawah = polinom(fr[2]);

    // Kedua ruas wajib nol di titik limitnya; kalau tidak, bentuknya bukan 0/0.
    if (nilaiPolinom(atas, p) !== 0 || nilaiPolinom(bawah, p) !== 0) {
      return { gagal: "bentuknya bukan tak tentu nol per nol di titik limitnya" };
    }
    // Jumlah akar = -b/a, jadi akar pasangannya = -b - p untuk a = 1.
    const q = -(atas[1] ?? 0) - p;
    const r = -(bawah[1] ?? 0) - p;
    if (p - r === 0) return { gagal: "penyebutnya masih nol setelah faktor bersamanya dicoret" };
    return { nilai: (p - q) / (p - r), catatan: `q=${q} r=${r}` };
  },

  "mtkl-matriks-determinan"(soal) {
    const m = soal.match(
      /\\begin\{pmatrix\} (-?\d+) & (-?\d+) \\\\ (-?\d+) & (-?\d+) \\end\{pmatrix\}/,
    );
    if (!m) return null;
    const [a, b, c, d] = m.slice(1).map(Number);
    return { nilai: a * d - b * c };
  },

  /* ── Ekonomi ──────────────────────────────────────────────────────────── */
  "eko-keseimbangan-pasar"(soal) {
    const qd = soal.match(/Q_d = ([\d.]+) - ([\d.,]+)P/);
    const qs = soal.match(/Q_s = -([\d.]+) \+ ([\d.,]+)P/);
    if (!qd || !qs) return null;
    const a = angka(qd[1]);
    const b = angka(qd[2]);
    const c = angka(qs[1]);
    const d = angka(qs[2]);
    if (b + d === 0) return { gagal: "kedua kemiringannya saling meniadakan" };
    return { nilai: (a + c) / (b + d), catatan: `a=${a} b=${b} c=${c} d=${d}` };
  },

  "eko-elastisitas"(soal) {
    const p = [...soal.matchAll(/\\text\{Rp\}([\d.]+)\{,\}00\$/g)].map((m) => angka(m[1]));
    const q = soal.match(/turun dari \$([\d.]+)\$ kilogram menjadi \$([\d.]+)\$ kilogram/);
    if (p.length < 2 || !q) return null;
    const [P1, P2] = p;
    const [Q1, Q2] = [angka(q[1]), angka(q[2])];
    if (P1 === 0 || Q1 === 0 || P2 === P1) return { gagal: "pembagi nol pada perhitungan persentase" };
    const persenQ = ((Q1 - Q2) / Q1) * 100;
    const persenP = ((P2 - P1) / P1) * 100;
    return { nilai: persenQ / persenP, catatan: `%Q=${persenQ} %P=${persenP}` };
  },

  "eko-pendapatan-perkapita"(soal) {
    const t = soal.match(/sebesar \$([\d.,]+)\$ triliun/);
    const j = soal.match(/\$([\d.,]+)\$ juta jiwa/);
    if (!t || !j) return null;
    return { nilai: (angka(t[1]) * 1e12) / (angka(j[1]) * 1e6) };
  },

  "eko-inflasi-indeks"(soal) {
    const a = soal.match(/sebesar \$([\d.,]+)\$ pada tahun \d+/);
    const b = soal.match(/dan \$([\d.,]+)\$ pada tahun \d+/);
    if (!a || !b) return null;
    const awal = angka(a[1]);
    const akhir = angka(b[1]);
    if (awal === 0) return { gagal: "indeks tahun sebelumnya bernilai nol" };
    return { nilai: ((akhir - awal) / awal) * 100 };
  },

  /* ── Geografi ─────────────────────────────────────────────────────────── */
  "geo-skala-peta"(soal) {
    const s = soal.match(/berskala \$1 : ([\d.]+)\$/);
    const j = soal.match(/sebesar \$([\d.,]+)\\text\{ cm\}\$/);
    if (!s || !j) return null;
    // Sentimeter ke kilometer dibagi 100.000, ditulis ulang di sini agar tidak
    // sekadar menyalin pembagi yang dipakai famili.
    return { nilai: (angka(j[1]) * angka(s[1])) / (100 * 1000) };
  },

  "geo-kemiringan-lereng"(soal) {
    const s = soal.match(/berskala \$1 : ([\d.]+)\$/);
    const n = soal.match(/terpisah oleh \$(\d+)\$ garis kontur/);
    const j = soal.match(/di peta\s*\$([\d.,]+)\\text\{ cm\}\$/);
    if (!s || !n || !j) return null;
    const skala = angka(s[1]);
    const interval = skala / 2000;
    const bedaTinggi = interval * Number(n[1]);
    const jarakMeter = (angka(j[1]) * skala) / 100;
    if (jarakMeter === 0) return { gagal: "jarak mendatarnya nol" };
    return { nilai: (bedaTinggi / jarakMeter) * 100, catatan: `beda=${bedaTinggi}m jarak=${jarakMeter}m` };
  },

  "geo-kepadatan-penduduk"(soal) {
    const l = soal.match(/luas wilayah \$([\d.]+)\\text\{ km\}\^2\$/);
    const p = soal.match(/jumlah penduduk\s*\$([\d.]+)\$ jiwa/);
    if (!l || !p) return null;
    const luas = angka(l[1]);
    if (luas === 0) return { gagal: "luas wilayahnya nol" };
    return { nilai: angka(p[1]) / luas };
  },

  /* ── Biologi ──────────────────────────────────────────────────────────── */
  "bio-monohibrid"(soal) {
    const t = soal.match(/berjumlah \$([\d.]+)\$ individu/);
    const g = soal.match(/sama-sama bergenotipe \$(\w)(\w)\$/);
    if (!t || !g) return null;
    // Heterozigot x heterozigot memberi seperempat bagian resesif.
    if (g[1] === g[2]) return { gagal: "induknya bukan pasangan heterozigot" };
    return { nilai: angka(t[1]) / 4 };
  },

  "bio-dihibrid"(soal) {
    const t = soal.match(/berjumlah \$([\d.]+)\$ individu/);
    if (!t) return null;
    // Resesif pada kedua sifat: 1/4 x 1/4 = 1/16.
    return { nilai: angka(t[1]) / 16 };
  },

  "bio-hardy-weinberg"(soal) {
    const pop = soal.match(/Dari \$([\d.]+)\$ penduduk/);
    const res = soal.match(/tercatat \$([\d.]+)\$ orang/);
    if (!pop || !res) return null;
    const N = angka(pop[1]);
    const qq = angka(res[1]) / N;
    const q = Math.sqrt(qq);
    const p = 1 - q;
    return { nilai: 2 * p * q * N, catatan: `q=${q.toFixed(3)}` };
  },
};

/* ══ Soal berpernyataan: pemeriksa menilai tiap pernyataan satu per satu ══ */
export const PEMERIKSA_PERNYATAAN_MAPEL = {
  /* ── Kimia ────────────────────────────────────────────────────────────── */
  "kim-larutan-majemuk"(soal, opsi) {
    const v1 = soal.match(/mengambil \$(\d+)\\text\{ mL\}\$/);
    const M1 = soal.match(/berkonsentrasi \$([\d.,]+)\\text\{ M\}\$/);
    const v2 = soal.match(/menjadi \$(\d+)\\text\{ mL\}\$/);
    if (!v1 || !M1 || !v2) return null;
    const [V1, V2, konsentrasi] = [Number(v1[1]), Number(v2[1]), angka(M1[1])];
    const mol = (konsentrasi * V1) / 1000;
    const M2 = (konsentrasi * V1) / V2;
    const faktor = V2 / V1;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Kk]onsentrasi larutan setelah diencerkan menjadi \$([\d.,]+)\\text\{ M\}\$/))) {
        return dekat(angka(m[1]), M2);
      }
      if ((m = teks.match(/[Jj]umlah mol zat terlarut tetap \$([\d.,]+)\\text\{ mol\}\$/))) {
        return dekat(angka(m[1]), mol);
      }
      if ((m = teks.match(/[Vv]olume air yang ditambahkan adalah \$(\d+)\\text\{ mL\}\$/))) {
        return Number(m[1]) === V2 - V1;
      }
      if ((m = teks.match(/[Jj]umlah mol zat terlarut ikut menjadi \$\\dfrac\{1\}\{(\d+)\}\$ kali semula/))) {
        // Mol zat terlarut kekal saat diencerkan, jadi pernyataan ini salah
        // kecuali faktornya satu — yang tidak pernah terjadi di famili ini.
        return Number(m[1]) === 1;
      }
      return null;
    });
  },

  "kim-gas-benarsalah"(soal, opsi) {
    const n = soal.match(/menampung \$([\d.,]+)\\text\{ mol\}\$/);
    const mr = soal.match(/M_r\\ \S+ = ([\d.,]+)\$/);
    if (!n || !mr) return null;
    const mol = angka(n[1]);
    const volume = mol * 22.4;
    const massa = mol * angka(mr[1]);

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Vv]olume gas tersebut pada keadaan standar adalah \$([\d.,]+)\\text\{ L\}\$/))) {
        return dekat(angka(m[1]), volume, 0.011);
      }
      if ((m = teks.match(/[Mm]assa gas tersebut adalah \$([\d.,]+)\\text\{ gram\}\$/))) {
        return dekat(angka(m[1]), massa, 0.011);
      }
      if (/volumenya pada STP akan berbeda karena \$M_r\$-nya berbeda/.test(teks)) {
        // Volume molar pada STP tidak bergantung jenis gas.
        return false;
      }
      return null;
    });
  },

  /* ── Matematika Tingkat Lanjut ────────────────────────────────────────── */
  "mtkl-turunan-majemuk"(soal, opsi) {
    const f = soal.match(/f\(x\) = ([^$]+)\$/);
    if (!f) return null;
    const p = polinom(f[1]);
    const turunan = {};
    for (const [k, v] of Object.entries(p)) {
      const n = Number(k);
      if (n > 0) turunan[n - 1] = v * n;
    }
    const a = p[3] ?? 0;

    // Akar turunan: 3a x^2 + 2b x + c = 0
    const [A, B, C] = [turunan[2] ?? 0, turunan[1] ?? 0, turunan[0] ?? 0];
    const disk = B * B - 4 * A * C;
    if (A === 0 || disk <= 0) return null;
    const akar = [(-B - Math.sqrt(disk)) / (2 * A), (-B + Math.sqrt(disk)) / (2 * A)].sort(
      (x, y) => x - y,
    );
    const [s1, s2] = akar;
    const maksDi = a > 0 ? s1 : s2;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/titik stasioner di \$x = (-?\d+)\$ dan \$x = (-?\d+)\$/))) {
        const diklaim = [Number(m[1]), Number(m[2])].sort((x, y) => x - y);
        return dekat(diklaim[0], s1) && dekat(diklaim[1], s2);
      }
      if ((m = teks.match(/mencapai nilai maksimum lokal di \$x = (-?\d+)\$/))) {
        return dekat(Number(m[1]), maksDi);
      }
      if ((m = teks.match(/(turun|naik) pada selang \$(-?\d+) < x < (-?\d+)\$/))) {
        // Diuji dengan mencicip turunan di tengah selang, bukan lewat hafalan.
        const tengah = (Number(m[2]) + Number(m[3])) / 2;
        const kemiringan = nilaiPolinom(turunan, tengah);
        return m[1] === "turun" ? kemiringan < 0 : kemiringan > 0;
      }
      if ((m = teks.match(/[Tt]urunan pertama.*?f'\(x\) = ([^$]+)\$/))) {
        const diklaim = polinom(m[1]);
        for (const pangkat of [0, 1, 2]) {
          if ((diklaim[pangkat] ?? 0) !== (turunan[pangkat] ?? 0)) return false;
        }
        return true;
      }
      if (/[Nn]ilai fungsi di kedua titik stasionernya sama besar/.test(teks)) {
        return dekat(nilaiPolinom(p, s1), nilaiPolinom(p, s2));
      }
      return null;
    });
  },

  "mtkl-deret-benarsalah"(soal, opsi) {
    const a = soal.match(/suku pertama \$(\d+)\$/);
    const r = soal.match(/rasio \$(?:\\dfrac\{(\d+)\}\{(\d+)\}|(\d+))\$/);
    if (!a || !r) return null;
    const suku1 = Number(a[1]);
    const rasio = r[3] !== undefined ? Number(r[3]) : Number(r[1]) / Number(r[2]);
    if (Math.abs(rasio) >= 1) return { gagal: "rasionya tidak memenuhi syarat konvergen" };
    const jumlah = suku1 / (1 - rasio);

    return opsi.map((teks) => {
      let m;
      if (/konvergen sehingga jumlah seluruh sukunya berhingga/.test(teks)) {
        return Math.abs(rasio) < 1;
      }
      if ((m = teks.match(/[Jj]umlah seluruh suku deret tersebut adalah \$([\d.,]+)\$/))) {
        return dekat(angka(m[1]), jumlah);
      }
      return null;
    });
  },

  /* ── Ekonomi ──────────────────────────────────────────────────────────── */
  "eko-pasar-majemuk"(soal, opsi) {
    const qd = soal.match(/Q_d = ([\d.]+) - ([\d.,]+)P/);
    const qs = soal.match(/Q_s = -([\d.]+) \+ ([\d.,]+)P/);
    const hu = soal.match(/harga eceran tertinggi pada \$\\text\{Rp\}([\d.]+)\{,\}00\$/);
    if (!qd || !qs || !hu) return null;
    const [a, b, c, d] = [angka(qd[1]), angka(qd[2]), angka(qs[1]), angka(qs[2])];
    const P = (a + c) / (b + d);
    const Q = a - b * P;
    const Puji = angka(hu[1]);
    const QdUji = a - b * Puji;
    const QsUji = -c + d * Puji;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Hh]arga keseimbangan pasar tersebut adalah \$\\text\{Rp\}([\d.]+)\{,\}00\$/))) {
        return dekat(angka(m[1]), P, 0.51);
      }
      if ((m = teks.match(/kelebihan penawaran sebesar \$([\d.]+)\$ unit/))) {
        return QsUji > QdUji && dekat(angka(m[1]), QsUji - QdUji, 0.51);
      }
      if ((m = teks.match(/[Jj]umlah yang diminta pada harga .*? adalah \$([\d.]+)\$ unit/))) {
        return dekat(angka(m[1]), QdUji, 0.51);
      }
      if (/terjadi kelangkaan karena permintaan melebihi penawaran/.test(teks)) {
        return QdUji > QsUji;
      }
      if ((m = teks.match(/[Jj]umlah keseimbangan pasar tersebut adalah \$([\d.]+)\$ unit/))) {
        return dekat(angka(m[1]), Q, 0.51);
      }
      return null;
    });
  },

  "eko-bunga-benarsalah"(soal, opsi) {
    const pokok = soal.match(/menyimpan \$\\text\{Rp\}([\d.]+)\{,\}00\$/);
    const bunga = soal.match(/bunga majemuk \$(\d+)\\%\$ per tahun/);
    const tahun = soal.match(/selama \$(\d+)\$ tahun/);
    if (!pokok || !bunga || !tahun) return null;
    const M = angka(pokok[1]);
    const i = Number(bunga[1]) / 100;
    const n = Number(tahun[1]);

    // Bunga majemuk dihitung bertahap di sini, bukan dengan rumus pangkat,
    // supaya jalur perhitungannya benar-benar berbeda dari milik famili.
    let majemuk = M;
    for (let t = 0; t < n; t++) majemuk += majemuk * i;
    const tunggal = M + M * i * n;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Ss]aldo tabungan .*? adalah \$\\text\{Rp\}([\d.]+)\{,\}00\$/))) {
        return dekat(angka(m[1]), majemuk, 0.51);
      }
      if ((m = teks.match(/bunga tunggal, saldonya menjadi \$\\text\{Rp\}([\d.]+)\{,\}00\$, yaitu \$\\text\{Rp\}([\d.]+)\{,\}00\$ lebih kecil/))) {
        return dekat(angka(m[1]), tunggal, 0.51) && dekat(angka(m[2]), majemuk - tunggal, 0.51);
      }
      if (/sama hasilnya dengan bunga tunggal/.test(teks)) {
        return dekat(majemuk, tunggal, 0.51);
      }
      return null;
    });
  },

  /* ── Geografi ─────────────────────────────────────────────────────────── */
  "geo-peta-majemuk"(soal, opsi) {
    const s = soal.match(/berskala \$1 : ([\d.]+)\$/);
    const j = soal.match(/tercatat \$([\d.,]+)\\text\{ cm\}\$/);
    const f = soal.match(/diperbesar \$(\d+)\$ kali/);
    if (!s || !j || !f) return null;
    const skala = angka(s[1]);
    const jarak = angka(j[1]);
    const faktor = Number(f[1]);
    const km = (jarak * skala) / 100000;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Ss]kala peta setelah diperbesar menjadi \$1 : ([\d.]+)\$/))) {
        return dekat(angka(m[1]), skala / faktor, 0.51);
      }
      if ((m = teks.match(/[Jj]arak kedua kota pada peta yang baru menjadi \$([\d.,]+)\\text\{ cm\}\$/))) {
        return dekat(angka(m[1]), jarak * faktor);
      }
      if ((m = teks.match(/[Jj]arak sebenarnya kedua kota tetap \$([\d.,]+)\\text\{ km\}\$/))) {
        return dekat(angka(m[1]), km);
      }
      if (/[Jj]arak sebenarnya kedua kota ikut menjadi \$\d+\$ kali lipat/.test(teks)) {
        // Memperbesar gambar tidak mengubah keadaan di lapangan.
        return false;
      }
      return null;
    });
  },

  "geo-waktu-benarsalah"(soal, opsi) {
    const b = [...soal.matchAll(/\$(\d+)\^\\circ\$ Bujur Timur/g)].map((m) => Number(m[1]));
    const jam = soal.match(/pukul (\d{2})\.00/);
    if (b.length < 2 || !jam) return null;
    const [bA, bQ] = b;
    const selisihJam = (bQ - bA) / 15;
    const jamQ = (Number(jam[1]) + selisihJam) % 24;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Ss]elisih waktu antara kota \$P\$ dan kota \$Q\$ adalah \$([\d.,]+)\$ jam/))) {
        return dekat(angka(m[1]), selisihJam);
      }
      if ((m = teks.match(/di kota \$Q\$ menunjukkan pukul (\d{2})\.00/))) {
        return Number(m[1]) === jamQ;
      }
      if (/[Mm]atahari terbit lebih dahulu di kota \$P\$ daripada di kota \$Q\$/.test(teks)) {
        // Bumi berotasi ke timur, jadi tempat yang lebih timur lebih dahulu pagi.
        return bA > bQ;
      }
      return null;
    });
  },

  "geo-pertumbuhan-benarsalah"(soal, opsi) {
    const l = soal.match(/tercatat\s*\$([\d.]+)\$ kelahiran/);
    const mt = soal.match(/\$([\d.]+)\$ kematian/);
    const ms = soal.match(/\$([\d.]+)\$ penduduk masuk/);
    const kl = soal.match(/dan \$([\d.]+)\$ penduduk keluar/);
    if (!l || !mt || !ms || !kl) return null;
    const alami = angka(l[1]) - angka(mt[1]);
    const total = alami + (angka(ms[1]) - angka(kl[1]));

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Pp]ertumbuhan penduduk alami .*? sebanyak \$([\d.]+)\$ jiwa/))) {
        return dekat(angka(m[1]), alami, 0.51);
      }
      if ((m = teks.match(/[Pp]ertumbuhan penduduk total .*? sebanyak \$([\d.]+)\$ jiwa/))) {
        return dekat(angka(m[1]), total, 0.51);
      }
      if (/bernilai sama, karena migrasi tidak memengaruhi jumlah penduduk/.test(teks)) {
        return dekat(alami, total, 0.51);
      }
      return null;
    });
  },

  /* ── Biologi ──────────────────────────────────────────────────────────── */
  "bio-genetika-majemuk"(soal, opsi) {
    const t = soal.match(/berjumlah \$([\d.]+)\$ individu/);
    const g = soal.match(/sama-sama bergenotipe \$(\w)(\w)\$/);
    if (!t || !g) return null;
    const total = angka(t[1]);
    if (g[1] === g[2]) return null;
    const homDom = total / 4;
    const het = total / 2;
    const res = total / 4;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Pp]erbandingan genotipe keturunannya adalah .*?= (\d+) : (\d+) : (\d+)/))) {
        return m[1] === "1" && m[2] === "2" && m[3] === "1";
      }
      if ((m = teks.match(/[Kk]eturunan yang .*? berjumlah \$([\d.]+)\$ individu/))) {
        // Cocok bila angkanya sama dengan salah satu kelompok yang sah;
        // yang menentukan benar-salahnya adalah sifat mana yang disebut.
        const nilai = angka(m[1]);
        const resesif = /resesif|pendek|putih|keriput|halus|kuning/i.test(teks);
        return resesif ? dekat(nilai, res) : dekat(nilai, homDom + het);
      }
      if ((m = teks.match(/[Kk]eturunan bergenotipe heterozigot berjumlah \$([\d.]+)\$ individu/))) {
        return dekat(angka(m[1]), het);
      }
      if (/[Pp]erbandingan fenotipe keturunannya juga \$1 : 2 : 1\$/.test(teks)) {
        // Fenotipe hanya punya dua kelompok, jadi rasionya 3 : 1.
        return false;
      }
      return null;
    });
  },

  "bio-golongan-darah-majemuk"(soal, opsi) {
    const ay = soal.match(/ayah bergenotipe \$I\^([ABO])I\^([ABO])\$/);
    const ib = soal.match(/ibu bergenotipe \$I\^([ABO])I\^([ABO])\$/);
    const n = soal.match(/mendata \$([\d.]+)\$ anak/);
    if (!ay || !ib || !n) return null;

    const golongan = (x, y) => {
      const set = [x, y].sort().join("");
      if (set === "AA" || set === "AO") return "A";
      if (set === "BB" || set === "BO") return "B";
      if (set === "AB") return "AB";
      return "O";
    };
    // Keempat kombinasi gamet, disusun ulang di sini dari genotipe orang tuanya.
    const pasangan = [];
    for (const x of [ay[1], ay[2]]) for (const y of [ib[1], ib[2]]) pasangan.push([x, y]);
    const hasil = pasangan.map(([x, y]) => golongan(x, y));
    const mungkin = [...new Set(hasil)].sort();
    const takMungkin = ["A", "AB", "B", "O"].filter((g) => !mungkin.includes(g)).sort();
    const anak = angka(n[1]);
    const ayahGol = golongan(ay[1], ay[2]);
    const ibuGol = golongan(ib[1], ib[2]);

    const daftarSama = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const pisah = (s) => s.split(/,|\bmaupun\b|\bdan\b/).map((x) => x.trim()).filter(Boolean).sort();

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/mungkin bergolongan darah ([A-Za-z, ]+)\./))) {
        return daftarSama(pisah(m[1]), mungkin);
      }
      if ((m = teks.match(/[Tt]idak mungkin lahir anak bergolongan darah ([A-Za-z ]+?)\./))) {
        return daftarSama(pisah(m[1]), takMungkin);
      }
      if ((m = teks.match(/diperkirakan \$([\d.]+)\$ anak bergolongan darah (\w+)\./))) {
        const peluang = hasil.filter((h) => h === m[2]).length / 4;
        return dekat(angka(m[1]), anak * peluang, 0.51);
      }
      if (/[Ss]eluruh anak mereka pasti bergolongan darah sama dengan salah satu orang tuanya/.test(teks)) {
        return mungkin.every((g) => g === ayahGol || g === ibuGol);
      }
      if (/[Ss]emua anak mereka pasti membawa alel \$I\^O\$/.test(teks)) {
        // Benar hanya bila setiap kombinasi gamet memuat sedikitnya satu alel O.
        return pasangan.every(([x, y]) => x === "O" || y === "O");
      }
      return null;
    });
  },

  "bio-pewarisan-benarsalah"(soal, opsi) {
    const t = soal.match(/[Dd]ari \$([\d.]+)\$ keturunan/);
    const dom = soal.match(/ternyata \$([\d.]+)\$ ekor/);
    const res = soal.match(/dan\s*\$([\d.]+)\$ ekor/);
    const huruf = soal.match(/apakah \$(\w)\1\$ atau \$(\w)(\w)\$/);
    if (!t || !dom || !res || !huruf) return null;
    const [nDom, nRes] = [angka(dom[1]), angka(res[1])];
    const H = huruf[1];
    const h = H.toLowerCase();
    // Keturunan resesif hanya muncul bila induk yang diuji membawa alel resesif.
    const indukHeterozigot = nRes > 0;
    const rasioSatuSatu = nDom === nRes;

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/[Gg]enotipe .*? tersebut adalah \$(\w)(\w)\$/))) {
        const klaimHeterozigot = m[1] !== m[2];
        return klaimHeterozigot === indukHeterozigot && m[1] === H && m[2].toLowerCase() === h;
      }
      if (/[Pp]erbandingan fenotipe keturunannya adalah \$1 : 1\$/.test(teks)) {
        return rasioSatuSatu;
      }
      if (/hasilnya akan sama saja yaitu \$1 : 1\$/.test(teks)) {
        // Induk homozigot dominan hanya menyumbang alel dominan, jadi seluruh
        // keturunannya berfenotipe dominan — rasionya tidak mungkin 1 : 1.
        return false;
      }
      return null;
    });
  },
};
