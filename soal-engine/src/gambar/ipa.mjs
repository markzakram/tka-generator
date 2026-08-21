import {
  WARNA, gambar, garis, panah, kotak, lingkaran, jalur, poligon, teks,
  busur, segiBanyak, sumbu, teksTegak, teksAlas, ukurTeks, jepitTengah,
} from "./bentuk.mjs";

/**
 * Diagram Fisika, Kimia, dan Biologi.
 *
 * Bank soal asli memuat gambar terbanyak justru pada kelompok ini, dan bentuk
 * gambarnya khas: alat percobaan, lintasan benda, rangkaian, dan bagan
 * persilangan. Semuanya digambar dari parameter soal, bukan digambar umum.
 */

/* ══ Fisika ═══════════════════════════════════════════════════════════════ */

/** Bejana berhubungan untuk hukum Pascal. */
export function hidrolik({ d1, d2, labelKecil, labelBesar }) {
  const skala = 110 / Math.max(d1, d2);
  const w1 = Math.max(22, d1 * skala);
  const w2 = Math.max(22, d2 * skala);
  const dasar = 150;
  const x1 = 70;
  const x2 = 300;

  return gambar(430, 206, [
    kotak(x1 - w1 / 2, 70, w1, dasar - 70, { isian: WARNA.isian, garis: WARNA.garis }),
    kotak(x2 - w2 / 2, 50, w2, dasar - 50, { isian: WARNA.isian, garis: WARNA.garis }),
    kotak(x1 - w1 / 2, dasar, x2 - x1 + w2 / 2 + w1 / 2, 20, { isian: WARNA.isian, garis: WARNA.garis }),
    kotak(x1 - w1 / 2, 62, w1, 9, { isian: WARNA.redup, garis: WARNA.garis }),
    kotak(x2 - w2 / 2, 42, w2, 9, { isian: WARNA.redup, garis: WARNA.garis }),
    panah(x1, 24, x1, 58, { warna: WARNA.merah, tebal: 1.3 }),
    teks(x1, 18, labelKecil, { rata: "tengah", ukuran: 9 }),
    teks(x2, 34, labelBesar, { rata: "tengah", ukuran: 9 }),
    teks(x1, 182, `Ø ${d1} cm`, { rata: "tengah", ukuran: 8.5, warna: WARNA.redup }),
    teks(x2, 182, `Ø ${d2} cm`, { rata: "tengah", ukuran: 8.5, warna: WARNA.redup }),
  ]);
}

/** Lintasan benda ber-GLBB. */
export function gerakLurus({ v0, a, jarak, satuanJarak = "m" }) {
  const W = 420;
  const y = 92;
  return gambar(W, 156, [
    garis(30, y + 22, W - 30, y + 22, { warna: WARNA.garis, tebal: 1.2 }),
    Array.from({ length: 13 }, (_, i) =>
      garis(32 + i * 28, y + 22, 42 + i * 28, y + 32, { warna: WARNA.redup, tebal: 0.6 })),
    kotak(46, y - 6, 46, 26, { isian: WARNA.isian, garis: WARNA.garis }),
    lingkaran(58, y + 22, 7, { isian: WARNA.putih, garis: WARNA.garis }),
    lingkaran(80, y + 22, 7, { isian: WARNA.putih, garis: WARNA.garis }),
    panah(100, y + 6, 168, y + 6, { warna: WARNA.aksen, tebal: 1.2 }),
    teks(134, y - 2, `v₀ = ${v0}`, { rata: "tengah", ukuran: 9, warna: WARNA.aksen }),
    panah(200, y + 6, 250, y + 6, { warna: WARNA.merah, tebal: 1.2 }),
    teks(225, y - 2, `a = ${a}`, { rata: "tengah", ukuran: 9, warna: WARNA.merah }),
    garis(46, y + 46, W - 40, y + 46, { warna: WARNA.redup, tebal: 0.8, putus: true }),
    teks((46 + W - 40) / 2, y + 60, `s = ${jarak} ${satuanJarak}`, {
      rata: "tengah", ukuran: 9, warna: WARNA.redup,
    }),
  ]);
}

/** Rangkaian listrik seri atau paralel. */
export function rangkaian({ jenis = "seri", hambatan, tegangan }) {
  const W = 400;
  const H = jenis === "seri" ? 180 : 210;
  const kiri = 60;
  const kanan = W - 50;
  const atas = 50;
  const bawah = jenis === "seri" ? 140 : 170;

  const unsur = [
    // Sumber tegangan digambar sebagai sepasang garis panjang-pendek.
    garis(kiri, bawah - 14, kiri, bawah + 14, { warna: WARNA.garis, tebal: 2 }),
    garis(kiri - 7, bawah - 7, kiri - 7, bawah + 7, { warna: WARNA.garis, tebal: 1 }),
    teks(kiri - 14, bawah + 26, tegangan, { rata: "tengah", ukuran: 9, warna: WARNA.merah }),
    garis(kiri, bawah - 14, kiri, atas, { warna: WARNA.garis, tebal: 1.1 }),
    garis(kiri, bawah + 14, kiri, bawah + 22, { warna: WARNA.garis, tebal: 1.1 }),
    garis(kiri, bawah + 22, kanan, bawah + 22, { warna: WARNA.garis, tebal: 1.1 }),
    garis(kanan, bawah + 22, kanan, atas, { warna: WARNA.garis, tebal: 1.1 }),
  ];

  if (jenis === "seri") {
    const lebar = (kanan - kiri) / hambatan.length;
    unsur.push(garis(kiri, atas, kanan, atas, { warna: WARNA.garis, tebal: 1.1 }));
    for (const [i, R] of hambatan.entries()) {
      // Lebar kotak mengikuti tulisannya; lihat catatan pada cabang paralel.
      const l = Math.max(lebar * 0.44, ukurTeks(R, 9) + 16);
      const x = kiri + i * lebar + (lebar - l) / 2;
      unsur.push(
        kotak(x, atas - 11, l, 22, { isian: WARNA.putih, garis: WARNA.garis, tebal: 1.1 }),
        teks(x + l / 2, atas + 4, R, { rata: "tengah", ukuran: 9 }),
      );
    }
  } else {
    const jarak = (bawah - 6 - atas) / Math.max(1, hambatan.length - 1);
    unsur.push(garis(kiri, atas, kanan, atas, { warna: WARNA.garis, tebal: 1.1 }));
    for (const [i, R] of hambatan.entries()) {
      const y = atas + i * jarak;
      /* Cabang teratas duduk tepat pada rel atas, jadi kaki penyambungnya
         panjangnya nol — digambar pun tidak tampak, hanya menambah operator. */
      const kaki = y === atas
        ? []
        : [
            garis(kiri + 60, atas, kiri + 60, y, { warna: WARNA.garis, tebal: 1.1 }),
            garis(kanan - 60, atas, kanan - 60, y, { warna: WARNA.garis, tebal: 1.1 }),
          ];
      // Lebar kotak hambatan mengikuti tulisannya, agar nilainya tidak meluber
      // keluar kotak lalu tertembus kawat rangkaiannya.
      const lebarKotak = Math.max(54, ukurTeks(R, 9) + 16);
      unsur.push(
        garis(kiri + 60, y, kanan - 60, y, { warna: WARNA.garis, tebal: 1.1 }),
        ...kaki,
        kotak((W - lebarKotak) / 2, y - 11, lebarKotak, 22, {
          isian: WARNA.putih, garis: WARNA.garis, tebal: 1.1,
        }),
        teks(W / 2, y + 4, R, { rata: "tengah", ukuran: 9 }),
      );
    }
  }
  return gambar(W, H + 20, unsur);
}

/** Gelombang sinus berlabel panjang gelombang dan amplitudo. */
export function gelombang({ jumlahGelombang = 2, labelPanjang, labelAmplitudo }) {
  const W = 400;
  const H = 190;
  const kiri = 46;
  const kanan = W - 30;
  const tengah = 96;
  const amp = 52;

  const titik = [];
  for (let i = 0; i <= 200; i++) {
    const u = i / 200;
    titik.push([kiri + u * (kanan - kiri), tengah - amp * Math.sin(u * jumlahGelombang * 2 * Math.PI)]);
  }
  const satu = (kanan - kiri) / jumlahGelombang;

  return gambar(W, H, [
    garis(kiri - 10, tengah, kanan + 8, tengah, { warna: WARNA.redup, tebal: 0.8, putus: true }),
    jalur(titik, { warna: WARNA.aksen, tebal: 1.7 }),
    panah(kiri, tengah + 74, kiri + satu, tengah + 74, { warna: WARNA.merah, tebal: 1 }),
    panah(kiri + satu, tengah + 74, kiri, tengah + 74, { warna: WARNA.merah, tebal: 1 }),
    teks(kiri + satu / 2, tengah + 88, labelPanjang, { rata: "tengah", ukuran: 9, warna: WARNA.merah }),
    panah(kiri + satu / 4, tengah, kiri + satu / 4, tengah - amp, { warna: WARNA.hijau, tebal: 1 }),
    /* Beralas putih: label amplitudo berdiri tepat di atas lengkung sinusnya,
       dan tanpa alas kurvanya menembus tengah tulisan. */
    ...teksAlas(kiri + satu / 4 + 8, tengah - amp / 2, labelAmplitudo, {
      ukuran: 9, warna: WARNA.hijau,
    }),
  ]);
}

/** Bidang miring beserta uraian gaya. */
export function bidangMiring({ sudut, labelSudut, labelMassa }) {
  const x0 = 50;
  const y0 = 196;
  const panjang = 280;
  const rad = (sudut * Math.PI) / 180;
  const x1 = x0 + panjang * Math.cos(rad);
  const y1 = y0 - panjang * Math.sin(rad);

  // Benda diletakkan di tengah bidang, dan digambar sejajar permukaannya.
  const tm = 0.55;
  const bx = x0 + panjang * tm * Math.cos(rad);
  const by = y0 - panjang * tm * Math.sin(rad);
  const s = 17;
  const ux = [Math.cos(rad), -Math.sin(rad)];
  const nx = [Math.sin(rad), Math.cos(rad)];
  const sudutTitik = [
    [bx - ux[0] * s - nx[0] * s, by - ux[1] * s - nx[1] * s],
    [bx + ux[0] * s - nx[0] * s, by + ux[1] * s - nx[1] * s],
    [bx + ux[0] * s, by + ux[1] * s],
    [bx - ux[0] * s, by - ux[1] * s],
  ];

  return gambar(x1 + 60, y0 + 34, [
    poligon([[x0, y0], [x1, y0], [x1, y1]], { isian: [0.94, 0.95, 0.96], garis: WARNA.garis, tebal: 1.1 }),
    poligon(sudutTitik, { isian: WARNA.isianKedua, garis: WARNA.garis, tebal: 1.1 }),
    panah(bx, by, bx, by + 62, { warna: WARNA.merah, tebal: 1.2 }),
    teks(bx + 6, by + 56, labelMassa, { ukuran: 9, warna: WARNA.merah }),
    busur(x0, y0, 46, 0, -sudut, { warna: WARNA.aksen, tebal: 1.1 }),
    teks(x0 + 54, y0 - 12, labelSudut, { ukuran: 9.5, warna: WARNA.aksen, tebal: true }),
  ]);
}

/* ══ Kimia ════════════════════════════════════════════════════════════════ */

/** Deret gelas ukur berisi larutan dengan tinggi permukaan berbeda. */
export function gelasUkur({ gelas }) {
  const W = Math.max(320, gelas.length * 96 + 40);
  const H = 220;
  const lebar = 58;
  const tinggiGelas = 118;
  const dasar = 162;

  const unsur = [];
  for (const [i, g] of gelas.entries()) {
    const x = 34 + i * 96;
    const isiTinggi = tinggiGelas * Math.min(1, Math.max(0.1, g.bagian ?? 0.6));
    unsur.push(
      kotak(x, dasar - isiTinggi, lebar, isiTinggi, {
        isian: g.warna ?? WARNA.isian, garis: WARNA.garis, tebal: 0.9,
      }),
      // Dinding gelas digambar terbuka di atas, seperti gelas sungguhan.
      garis(x, dasar - tinggiGelas, x, dasar, { warna: WARNA.garis, tebal: 1.2 }),
      garis(x + lebar, dasar - tinggiGelas, x + lebar, dasar, { warna: WARNA.garis, tebal: 1.2 }),
      garis(x, dasar, x + lebar, dasar, { warna: WARNA.garis, tebal: 1.2 }),
      teks(x + lebar / 2, dasar + 18, g.label, { rata: "tengah", ukuran: 9, tebal: true }),
      g.keterangan
        ? teks(x + lebar / 2, dasar + 32, g.keterangan, { rata: "tengah", ukuran: 8, warna: WARNA.redup })
        : null,
    );
  }
  return gambar(W, H, unsur);
}

/** Bagan tingkat energi reaksi, menunjukkan eksoterm atau endoterm. */
export function tingkatEnergi({ eksoterm = true, labelAwal, labelAkhir, labelPerubahan }) {
  const { unsur, px, py } = sumbu({
    x: 52, y: 24, l: 280, t: 170, xMin: 0, xMaks: 10, yMin: 0, yMaks: 10,
    labelX: "jalannya reaksi", labelY: "energi",
  });
  const yAwal = eksoterm ? 7.5 : 3;
  const yAkhir = eksoterm ? 3 : 7.5;

  return gambar(380, 236, [
    unsur,
    garis(px(1), py(yAwal), px(3.6), py(yAwal), { warna: WARNA.garis, tebal: 1.4 }),
    garis(px(6.4), py(yAkhir), px(9), py(yAkhir), { warna: WARNA.garis, tebal: 1.4 }),
    jalur([[px(3.6), py(yAwal)], [px(5), py(9.2)], [px(6.4), py(yAkhir)]], {
      warna: WARNA.aksen, tebal: 1.4,
    }),
    teks(px(2.3), py(yAwal) - 8, labelAwal, { rata: "tengah", ukuran: 9 }),
    teks(px(7.7), py(yAkhir) - 8, labelAkhir, { rata: "tengah", ukuran: 9 }),
    panah(px(9.6), py(yAwal), px(9.6), py(yAkhir), {
      warna: eksoterm ? WARNA.hijau : WARNA.merah, tebal: 1.2,
    }),
    /* Nilai ΔH ditulis di sebelah KIRI panahnya, rata kanan. Di sebelah kanan,
       nama sepanjang "ΔH = -260 kJ" melewati tepi kanvas — dan itu berlaku
       untuk hampir semua nilai nyata, bukan hanya sesekali. */
    teks(px(9.6) - 6, py((yAwal + yAkhir) / 2), labelPerubahan, {
      rata: "kanan", ukuran: 9, warna: eksoterm ? WARNA.hijau : WARNA.merah,
    }),
  ]);
}

/* ══ Biologi ══════════════════════════════════════════════════════════════ */

/** Diagram Punnett; ukurannya mengikuti banyaknya gamet. */
export function punnett({ gametInduk1, gametInduk2, isiKotak, judulKolom = "Gamet induk I", judulBaris = "Gamet induk II" }) {
  const sel = gametInduk1.length > 2 ? 42 : 54;
  const kiri = 76;
  const atas = 52;
  const unsur = [
    teks(kiri + (gametInduk1.length * sel) / 2, 18, judulKolom, {
      rata: "tengah", ukuran: 8.5, warna: WARNA.redup,
    }),
  ];

  for (const [i, g] of gametInduk1.entries()) {
    unsur.push(
      kotak(kiri + i * sel, atas - 26, sel, 26, { isian: WARNA.isianKedua, garis: WARNA.garis }),
      teks(kiri + i * sel + sel / 2, atas - 8, g, { rata: "tengah", ukuran: 10.5, tebal: true }),
    );
  }
  for (const [j, g] of gametInduk2.entries()) {
    unsur.push(
      kotak(kiri - 30, atas + j * sel, 30, sel, { isian: WARNA.isianKedua, garis: WARNA.garis }),
      teks(kiri - 15, atas + j * sel + sel / 2 + 4, g, { rata: "tengah", ukuran: 10.5, tebal: true }),
    );
  }
  for (let j = 0; j < gametInduk2.length; j++) {
    for (let i = 0; i < gametInduk1.length; i++) {
      unsur.push(
        kotak(kiri + i * sel, atas + j * sel, sel, sel, { isian: WARNA.putih, garis: WARNA.garis }),
        teks(kiri + i * sel + sel / 2, atas + j * sel + sel / 2 + 5, isiKotak[j][i], {
          rata: "tengah", ukuran: gametInduk1.length > 2 ? 9.5 : 11.5, tebal: true,
        }),
      );
    }
  }
  /* Nama sumbu baris ditulis TEGAK di sisi kiri. Mendatar, tulisan sepanjang
     "Gamet induk II" menjorok masuk ke dalam kisi dan tertembus dua garis
     petaknya. */
  unsur.push(
    teksTegak(16, atas + (gametInduk2.length * sel) / 2, judulBaris, {
      ukuran: 8.5, warna: WARNA.redup,
    }),
  );
  return gambar(kiri + gametInduk1.length * sel + 24, atas + gametInduk2.length * sel + 24, unsur);
}

/**
 * Rantai makanan mendatar.
 *
 * Lebar kotaknya mengikuti nama terpanjang, bukan angka tetap. Dengan lebar
 * tetap, nama sepanjang "Burung layang-layang" meluber keluar kotaknya dan
 * menembus panah di sebelahnya.
 */
export function rantaiMakanan({ mata }) {
  const lebar = Math.max(82, ...mata.map((m) => ukurTeks(m.nama, 9) + 14));
  const jarak = 26;
  const W = mata.length * lebar + (mata.length - 1) * jarak + 40;
  const y = 60;

  const unsur = [];
  for (const [i, m] of mata.entries()) {
    const x = 20 + i * (lebar + jarak);
    unsur.push(
      kotak(x, y, lebar, 42, { isian: WARNA.isianKetiga, garis: WARNA.hijau, tebal: 1 }),
      teks(x + lebar / 2, y + 26, m.nama, { rata: "tengah", ukuran: 9 }),
      teks(x + lebar / 2, y + 58, m.peran, { rata: "tengah", ukuran: 7.5, warna: WARNA.redup }),
    );
    if (i < mata.length - 1) {
      unsur.push(panah(x + lebar + 4, y + 21, x + lebar + jarak - 4, y + 21, {
        warna: WARNA.garis, tebal: 1.2,
      }));
    }
  }
  return gambar(W, 140, unsur);
}

/** Grafik pertumbuhan populasi berbentuk S. */
export function pertumbuhanPopulasi({ dayaDukung, labelDaya }) {
  const { unsur, px, py } = sumbu({
    x: 50, y: 24, l: 290, t: 170, xMin: 0, xMaks: 10, yMin: 0, yMaks: dayaDukung * 1.25,
    labelX: "waktu", labelY: "jumlah individu", pakaiKisi: true,
  });
  const titik = [];
  for (let i = 0; i <= 100; i++) {
    const t = (i / 100) * 10;
    titik.push([px(t), py(dayaDukung / (1 + 24 * Math.exp(-0.9 * t)))]);
  }
  return gambar(380, 236, [
    unsur,
    garis(px(0), py(dayaDukung), px(10), py(dayaDukung), {
      warna: WARNA.merah, tebal: 1, putus: true,
    }),
    /* Nama garis daya dukung ditulis DI ATAS garisnya dan rata kanan. Ditaruh
       sesudah ujung garis, nama sepanjang "daya dukung" keluar dari kanvas. */
    teks(px(10), py(dayaDukung) - 5, labelDaya, { rata: "kanan", ukuran: 8.5, warna: WARNA.merah }),
    jalur(titik, { warna: WARNA.aksen, tebal: 1.7 }),
  ]);
}

/* ══ Tambahan: diagram yang jawabannya terhitung dari gambarnya ═══════════ */

/**
 * Bagan sinar lensa cembung.
 *
 * Letak bayangannya TIDAK ditaruh sembarangan: ia dihitung dari rumus lensa
 * memakai jarak benda dan jarak fokus yang tertulis pada gambarnya sendiri.
 * Bagan sinar yang letak bayangannya digambar asal-asalan akan mengajarkan
 * kebalikan dari yang hendak diuji — siswa yang mengukur gambarnya justru
 * mendapat jawaban yang salah.
 */
export function lensaCembung({ jarakBenda, jarakFokus, tinggiBenda = 26 }) {
  const W = 420;
  const H = 232;
  const sumbuY = 112;

  const s = jarakBenda;
  const f = jarakFokus;
  const sAksen = (s * f) / (s - f); // rumus lensa: 1/f = 1/s + 1/s'
  const perbesaran = sAksen / s;

  /* Skala gambarnya dihitung dari jangkauan yang benar-benar perlu digambar,
     bukan ditetapkan sebagai angka tetap. Dengan skala tetap, benda yang jauh
     mendorong bayangannya keluar kanvas, sedangkan benda yang dekat menyisakan
     dua pertiga kanvas kosong dan gambarnya menciut di pojok kiri. */
  /* Kedua sisi diukur dari yang paling menjulur. Di kiri belum tentu bendanya:
     bila benda berada di antara F dan 2F, justru penanda 2F yang lebih jauh,
     dan namanya terpotong tepi kiri. */
  const kiriPerlu = Math.max(s, 2 * f) + 4;
  const kananPerlu = Math.max(sAksen, 2 * f) + 4;
  const satuan = (W - 76) / (kiriPerlu + kananPerlu);
  const xLensa = 38 + kiriPerlu * satuan;
  const ujungKanan = xLensa + kananPerlu * satuan;

  const xBenda = xLensa - s * satuan;
  const xBendaAwal = xBenda;
  const xBayangan = xLensa + sAksen * satuan;
  const tinggiBayangan = tinggiBenda * perbesaran;

  const isi = [
    // Sumbu utama sepanjang isinya saja, bukan selebar kanvas.
    garis(xBendaAwal - 16, sumbuY, ujungKanan + 16, sumbuY, { warna: WARNA.garis, tebal: 0.9 }),
    // Lensa cembung: dua busur yang saling membelakangi.
    busur(xLensa + 62, sumbuY, 72, 205, 155, { warna: WARNA.aksen, tebal: 1.6 }),
    busur(xLensa - 62, sumbuY, 72, -25, 25, { warna: WARNA.aksen, tebal: 1.6 }),
    garis(xLensa, sumbuY - 74, xLensa, sumbuY + 74, { warna: WARNA.samar, tebal: 0.6, putus: true }),
  ];

  // Titik fokus dan pusat kelengkungan di kedua sisi.
  for (const [tanda, jarak, nama] of [
    [-1, f, "F"], [1, f, "F'"], [-1, 2 * f, "2F"], [1, 2 * f, "2F'"],
  ]) {
    const x = xLensa + tanda * jarak * satuan;
    isi.push(
      garis(x, sumbuY - 4, x, sumbuY + 4, { warna: WARNA.garis, tebal: 1 }),
      teks(x, sumbuY + 16, nama, { rata: "tengah", ukuran: 8, warna: WARNA.redup }),
    );
  }

  isi.push(
    panah(xBenda, sumbuY, xBenda, sumbuY - tinggiBenda, { warna: WARNA.hijau, tebal: 1.8 }),
    ...teksAlas(xBenda, sumbuY - tinggiBenda - 8, "benda", {
      rata: "tengah", ukuran: 8, tebal: true, warna: WARNA.hijau,
    }),
    // Sinar sejajar sumbu, lalu dibiaskan melewati titik fokus seberang.
    garis(xBenda, sumbuY - tinggiBenda, xLensa, sumbuY - tinggiBenda, {
      warna: WARNA.merah, tebal: 1,
    }),
    garis(xLensa, sumbuY - tinggiBenda, xBayangan, sumbuY + tinggiBayangan, {
      warna: WARNA.merah, tebal: 1,
    }),
    // Sinar melalui pusat lensa, diteruskan tanpa dibiaskan.
    garis(xBenda, sumbuY - tinggiBenda, xBayangan, sumbuY + tinggiBayangan, {
      warna: WARNA.merah, tebal: 1, putus: true,
    }),
    panah(xBayangan, sumbuY, xBayangan, sumbuY + tinggiBayangan, {
      warna: WARNA.ungu, tebal: 1.8,
    }),
    /* Nama bayangan ditaruh cukup jauh di bawah ujung panahnya, supaya tidak
       bertabrakan dengan penanda F' dan 2F' yang berjajar di dekat sumbu. */
    ...teksAlas(jepitTengah(xBayangan, 44, W), sumbuY + tinggiBayangan + 28, "bayangan", {
      rata: "tengah", ukuran: 8, tebal: true, warna: WARNA.ungu,
    }),

    // Angka yang dibaca soal.
    ...teksAlas((xBenda + xLensa) / 2, sumbuY - 52, `s = ${jarakBenda} cm`, {
      rata: "tengah", ukuran: 8.5, tebal: true,
    }),
    ...teksAlas(xLensa - (f * satuan) / 2, sumbuY + 34, `f = ${jarakFokus} cm`, {
      rata: "tengah", ukuran: 8.5, tebal: true,
    }),
  );
  return gambar(W, H, isi);
}

/**
 * Sistem katrol majemuk.
 *
 * Banyaknya tali penyangga menentukan keuntungan mekanisnya, dan tali itu
 * benar-benar digambar sebanyak itu — bukan disebut lewat tulisan saja.
 * Siswa dapat menghitungnya dengan menunjuk satu per satu.
 */
export function katrol({ taliPenyangga, labelBeban, labelKuasa = "F = ?" }) {
  const W = 360;
  const H = 268;
  const atas = 34;
  const yKatrol = 150;
  const cx = 150;
  const r = 20;
  const lebarBlok = Math.max(70, (taliPenyangga - 1) * 30 + 40);

  const isi = [
    // Langit-langit tempat katrol tetap digantung.
    garis(40, atas, W - 40, atas, { warna: WARNA.garis, tebal: 2.4 }),
    ...Array.from({ length: 9 }, (_, i) =>
      garis(44 + i * 30, atas, 36 + i * 30, atas - 8, { warna: WARNA.redup, tebal: 0.7 }),
    ),
  ];

  // Tali penyangga: sebanyak itulah beban ditanggung bersama.
  for (let i = 0; i < taliPenyangga; i++) {
    const x = cx - lebarBlok / 2 + (i * lebarBlok) / Math.max(1, taliPenyangga - 1);
    isi.push(garis(x, atas, x, yKatrol, { warna: WARNA.garis, tebal: 1.1 }));
  }

  /* Ujung tali yang ditarik keluar dari blok katrol bergerak, naik melewati
     satu katrol tetap di langit-langit, lalu turun. Semula ia digambar
     menggantung langsung dari langit-langit tanpa menyentuh apa pun, sehingga
     talinya seolah tidak berhubungan dengan sistemnya sama sekali. */
  const xTarik = W - 52;
  const yTetap = atas + 16;
  const kananBlok = cx + lebarBlok / 2 + 10;

  isi.push(
    // Blok katrol bergerak beserta bebannya.
    kotak(cx - lebarBlok / 2 - 10, yKatrol, lebarBlok + 20, 26, {
      isian: WARNA.isian, garis: WARNA.garis, tebal: 1.2,
    }),
    ...Array.from({ length: Math.min(taliPenyangga, 4) }, (_, i) =>
      lingkaran(cx - lebarBlok / 2 + (i * lebarBlok) / Math.max(1, Math.min(taliPenyangga, 4) - 1), yKatrol + 13, 9, {
        isian: WARNA.putih, garis: WARNA.garis, tebal: 1,
      }),
    ),
    garis(cx, yKatrol + 26, cx, yKatrol + 46, { warna: WARNA.garis, tebal: 1.2 }),
    kotak(cx - 32, yKatrol + 46, 64, 42, { isian: WARNA.samar, garis: WARNA.garis, tebal: 1.2 }),
    teks(cx, yKatrol + 72, labelBeban, { rata: "tengah", ukuran: 9, tebal: true }),

    // Katrol tetap yang menggantung di langit-langit.
    garis(xTarik, atas, xTarik, yTetap - 11, { warna: WARNA.garis, tebal: 1.1 }),
    lingkaran(xTarik, yTetap, 11, { isian: WARNA.putih, garis: WARNA.garis, tebal: 1.2 }),
    // Tali dari blok, melewati katrol tetap, lalu turun sebagai gaya kuasa.
    garis(kananBlok, yKatrol + 6, xTarik - 11, yTetap, { warna: WARNA.garis, tebal: 1.1 }),
    panah(xTarik + 11, yTetap, xTarik + 11, yKatrol + 30, { warna: WARNA.merah, tebal: 1.6 }),
    ...teksAlas(xTarik + 11, yKatrol + 48, labelKuasa, {
      rata: "tengah", ukuran: 9, tebal: true, warna: WARNA.merah,
    }),
    // Beralas putih: keterangan ini berdiri tepat di antara tali penyangganya.
    ...teksAlas(cx, yKatrol - 12, `${taliPenyangga} tali penyangga`, {
      rata: "tengah", ukuran: 8, warna: WARNA.redup,
    }),
  );
  return gambar(W, H, isi);
}

/**
 * Grafik penurunan kadar pereaksi terhadap waktu.
 * Dua titik ditandai berikut angkanya, sehingga laju rata-rata dapat dihitung
 * ulang dari gambarnya tanpa menebak posisi titik pada kisi.
 */
export function lajuReaksi({ awal, akhir, waktu, zat = "N₂O₅" }) {
  const { unsur, px, py } = sumbu({
    x: 60, y: 26, l: 280, t: 150, xMin: 0, xMaks: waktu * 1.15, yMin: 0, yMaks: awal * 1.2,
    labelX: "waktu (detik)", labelY: `[${zat}] (M)`, pakaiKisi: true,
  });

  // Peluruhan eksponensial yang tepat melalui kedua titik yang ditandai.
  const k = Math.log(awal / akhir) / waktu;
  const kurva = Array.from({ length: 61 }, (_, i) => {
    const t = (i / 60) * waktu * 1.12;
    return [px(t), py(awal * Math.exp(-k * t))];
  });

  const isi = [
    ...unsur,
    jalur(kurva, { warna: WARNA.aksen, tebal: 1.8 }),
    garis(px(0), py(awal), px(waktu), py(awal), { warna: WARNA.samar, tebal: 0.7, putus: true }),
    garis(px(waktu), py(0), px(waktu), py(akhir), { warna: WARNA.samar, tebal: 0.7, putus: true }),
    lingkaran(px(0), py(awal), 3.4, { isian: WARNA.putih, garis: WARNA.aksen, tebal: 1.2 }),
    lingkaran(px(waktu), py(akhir), 3.4, { isian: WARNA.putih, garis: WARNA.aksen, tebal: 1.2 }),
    ...teksAlas(px(0) + 8, py(awal) - 6, `${desimalKoma(awal)} M`, {
      ukuran: 8, tebal: true, warna: WARNA.aksen,
    }),
    ...teksAlas(px(waktu) - 6, py(akhir) - 8, `${desimalKoma(akhir)} M`, {
      rata: "kanan", ukuran: 8, tebal: true, warna: WARNA.aksen,
    }),
    teks(px(waktu), py(0) + 14, `${waktu} detik`, { rata: "tengah", ukuran: 8, warna: WARNA.redup }),
  ];
  return gambar(380, 226, isi);
}

/** Angka desimal bergaya Indonesia, untuk label kadar. */
const desimalKoma = (n) => String(n).replace(".", ",");

/**
 * Model atom Bohr: inti beserta kulit-kulit elektronnya.
 * Banyaknya elektron tiap kulit ditulis DAN digambar sebagai titik, sehingga
 * siswa dapat menghitungnya sendiri bila angkanya diragukan.
 */
export function modelAtom({ kulit, lambang, nomorAtom }) {
  const W = 420;
  const H = 300;
  const cx = 128;
  const cy = 150;
  const rInti = 20;
  const jarakKulit = 26;

  const isi = [
    lingkaran(cx, cy, rInti, { isian: WARNA.isianKedua, garis: WARNA.merah, tebal: 1.4 }),
    teks(cx, cy + 4, String(nomorAtom), { rata: "tengah", ukuran: 11, tebal: true, warna: WARNA.merah }),
  ];

  for (const [i, n] of kulit.entries()) {
    const r = rInti + (i + 1) * jarakKulit;
    isi.push(lingkaran(cx, cy, r, { garis: WARNA.samar, tebal: 0.9 }));
    for (let e = 0; e < n; e++) {
      const d = (e / n) * 2 * Math.PI - Math.PI / 2;
      isi.push(
        lingkaran(cx + r * Math.cos(d), cy + r * Math.sin(d), 3, {
          isian: WARNA.aksen, garis: WARNA.aksen,
        }),
      );
    }
    /* Isi tiap kulit didaftar BERJAJAR KE BAWAH di sisi kanan atom, bukan
       ditaruh menempel pada kulitnya masing-masing. Menempel pada kulitnya,
       ketiga keterangan berjajar mendatar pada ketinggian yang sama dan
       menyilang lingkaran kulit beserta elektronnya. */
    const yDaftar = cy - (kulit.length - 1) * 9 + i * 18;
    const xDaftar = cx + rInti + kulit.length * jarakKulit + 22;
    isi.push(
      garis(cx + r, cy, xDaftar - 6, yDaftar - 3, { warna: WARNA.samar, tebal: 0.6 }),
      ...teksAlas(xDaftar, yDaftar, `kulit ${"KLMNO"[i]} = ${n} elektron`, {
        ukuran: 8.5, tebal: true, warna: WARNA.garis,
      }),
    );
  }

  isi.push(
    teks(cx, 22, `Atom ${lambang}`, { rata: "tengah", ukuran: 10, tebal: true }),
    teks(cx, H - 14, `Nomor atom ${nomorAtom}`, { rata: "tengah", ukuran: 8, warna: WARNA.redup }),
  );
  return gambar(W, H, isi);
}

/**
 * Jaring-jaring makanan.
 *
 * Berbeda dari rantai makanan yang lurus, di sini satu makhluk boleh dimakan
 * lebih dari satu pemangsa — dan itulah yang membuat tingkat trofiknya harus
 * ditelusuri lewat panah, bukan lewat urutan kiri ke kanan.
 */
export function jaringMakanan({ tingkat, panah: hubungan }) {
  const W = 420;
  const tinggiBaris = 74;
  const H = tingkat.length * tinggiBaris + 30;
  const letak = new Map();

  /* Tiap panah wajib naik TEPAT satu tingkat. Panah yang mendatar berarti
     pemangsa dan mangsanya ditaruh pada tingkat trofik yang sama — dan
     gambarnya lalu menarik garis melintang seluruh bagan. Itu bukan sekadar
     jelek: ia mengajarkan susunan trofik yang keliru, dan tidak ada satu pun
     pemeriksa tata letak yang bisa menyimpulkannya. Jadi ditolak di sini. */
  const tingkatnya = new Map();
  tingkat.forEach((baris, b) => baris.forEach((nama) => tingkatnya.set(nama, b)));
  for (const [dari, ke] of hubungan) {
    const a = tingkatnya.get(dari);
    const b = tingkatnya.get(ke);
    if (a === undefined || b === undefined) {
      throw new Error(`jaring makanan: "${dari}" atau "${ke}" tidak ada pada daftar tingkat`);
    }
    if (b !== a + 1) {
      throw new Error(
        `jaring makanan: "${dari}" (tingkat ${a}) memangsa "${ke}" (tingkat ${b}) — ` +
          `panah harus naik tepat satu tingkat`,
      );
    }
  }

  const isi = [];
  for (const [b, baris] of tingkat.entries()) {
    // Baris paling bawah adalah produsen, jadi digambar paling bawah.
    const y = H - 30 - b * tinggiBaris;
    for (const [i, nama] of baris.entries()) {
      const lebar = Math.max(76, ukurTeks(nama, 8.5) + 16);
      /* Kotak disebar pada tiga perempat lebar kanvas, bukan sampai ke tepinya.
         Disebar sampai tepi, panah dari produsen di tengah bawah menuju kotak
         di ujung menjadi diagonal panjang yang saling menyilang, dan jaring
         makanannya jadi lebih sulit ditelusuri daripada seharusnya. */
      const bidang = W * 0.76;
      const tepi = (W - bidang) / 2;
      const x = tepi + i * ((bidang - lebar) / Math.max(1, baris.length - 1 || 1));
      const kotakX = baris.length === 1 ? (W - lebar) / 2 : x;
      letak.set(nama, { x: kotakX + lebar / 2, y, atas: y - 22, bawah: y + 2 });
      isi.push(
        kotak(kotakX, y - 22, lebar, 24, {
          isian: b === 0 ? WARNA.isianKetiga : WARNA.isian, garis: WARNA.garis, tebal: 1,
        }),
        teks(kotakX + lebar / 2, y - 6, nama, { rata: "tengah", ukuran: 8.5 }),
      );
    }
  }

  // Panah digambar SESUDAH seluruh kotak, agar tidak tertimpa kotak berikutnya.
  for (const [dari, ke] of hubungan) {
    const a = letak.get(dari);
    const b = letak.get(ke);
    if (!a || !b) continue;
    isi.push(panah(a.x, a.atas, b.x, b.bawah, { warna: WARNA.hijau, tebal: 1.1 }));
  }

  isi.push(
    teks(W / 2, 14, "Arah panah menunjukkan aliran energi: dimakan oleh", {
      rata: "tengah", ukuran: 7.5, warna: WARNA.redup,
    }),
  );
  return gambar(W, H, isi);
}

export const IPA = [
  { id: "fis-lensa", nama: "Bagan sinar lensa cembung", mapel: "Fisika", buat: lensaCembung,
    contoh: { jarakBenda: 30, jarakFokus: 10 } },
  { id: "fis-katrol", nama: "Sistem katrol majemuk", mapel: "Fisika", buat: katrol,
    contoh: { taliPenyangga: 4, labelBeban: "w = 800 N" } },
  { id: "kim-laju", nama: "Grafik laju reaksi", mapel: "Kimia", buat: lajuReaksi,
    contoh: { awal: 0.8, akhir: 0.2, waktu: 40, zat: "N₂O₅" } },
  { id: "kim-atom", nama: "Model atom Bohr", mapel: "Kimia", buat: modelAtom,
    contoh: { kulit: [2, 8, 7], lambang: "Cl", nomorAtom: 17 } },
  { id: "bio-jaring", nama: "Jaring-jaring makanan", mapel: "Biologi", buat: jaringMakanan,
    contoh: { tingkat: [["Rumput"], ["Belalang", "Tikus"], ["Katak", "Ular"], ["Elang"]],
      panah: [["Rumput", "Belalang"], ["Rumput", "Tikus"], ["Belalang", "Katak"],
        ["Belalang", "Ular"], ["Tikus", "Ular"], ["Katak", "Elang"], ["Ular", "Elang"]] } },

  { id: "fis-hidrolik", nama: "Bejana hidrolik", mapel: "Fisika", buat: hidrolik,
    contoh: { d1: 5, d2: 20, labelKecil: "gaya F", labelBesar: "beban 400 kg" } },
  { id: "fis-gerak", nama: "Lintasan gerak lurus", mapel: "Fisika", buat: gerakLurus,
    contoh: { v0: "20 m/s", a: "4 m/s²", jarak: "?" } },
  { id: "fis-rangkaian-seri", nama: "Rangkaian hambatan seri", mapel: "Fisika", buat: rangkaian,
    contoh: { jenis: "seri", hambatan: ["R₁ = 4 Ω", "R₂ = 6 Ω", "R₃ = 2 Ω"], tegangan: "12 V" } },
  { id: "fis-rangkaian-paralel", nama: "Rangkaian hambatan paralel", mapel: "Fisika", buat: rangkaian,
    contoh: { jenis: "paralel", hambatan: ["R₁ = 6 Ω", "R₂ = 3 Ω"], tegangan: "9 V" } },
  { id: "fis-gelombang", nama: "Gelombang sinus", mapel: "Fisika", buat: gelombang,
    contoh: { jumlahGelombang: 2, labelPanjang: "λ = 40 cm", labelAmplitudo: "A = 5 cm" } },
  { id: "fis-bidang-miring", nama: "Bidang miring", mapel: "Fisika", buat: bidangMiring,
    contoh: { sudut: 30, labelSudut: "30°", labelMassa: "w = mg" } },

  { id: "kim-gelas", nama: "Deret gelas larutan", mapel: "Kimia", buat: gelasUkur,
    contoh: { gelas: [
      { label: "A", keterangan: "0,1 M", bagian: 0.8 },
      { label: "B", keterangan: "0,05 M", bagian: 0.55 },
      { label: "C", keterangan: "0,01 M", bagian: 0.3 },
    ] } },
  { id: "kim-tingkat-energi", nama: "Bagan tingkat energi", mapel: "Kimia", buat: tingkatEnergi,
    contoh: { eksoterm: true, labelAwal: "pereaksi", labelAkhir: "hasil", labelPerubahan: "ΔH < 0" } },

  { id: "bio-punnett", nama: "Diagram Punnett", mapel: "Biologi", buat: punnett,
    contoh: { gametInduk1: ["T", "t"], gametInduk2: ["T", "t"],
      isiKotak: [["TT", "Tt"], ["Tt", "tt"]] } },
  { id: "bio-punnett-dihibrid", nama: "Diagram Punnett dihibrid", mapel: "Biologi", buat: punnett,
    contoh: { gametInduk1: ["BK", "Bk", "bK", "bk"], gametInduk2: ["BK", "Bk", "bK", "bk"],
      isiKotak: [
        ["BBKK", "BBKk", "BbKK", "BbKk"],
        ["BBKk", "BBkk", "BbKk", "Bbkk"],
        ["BbKK", "BbKk", "bbKK", "bbKk"],
        ["BbKk", "Bbkk", "bbKk", "bbkk"],
      ] } },
  { id: "bio-rantai", nama: "Rantai makanan", mapel: "Biologi", buat: rantaiMakanan,
    contoh: { mata: [
      { nama: "Padi", peran: "produsen" },
      { nama: "Belalang", peran: "konsumen I" },
      { nama: "Katak", peran: "konsumen II" },
      { nama: "Ular", peran: "konsumen III" },
    ] } },
  { id: "bio-populasi", nama: "Kurva pertumbuhan populasi", mapel: "Biologi", buat: pertumbuhanPopulasi,
    contoh: { dayaDukung: 800, labelDaya: "daya dukung" } },
];
