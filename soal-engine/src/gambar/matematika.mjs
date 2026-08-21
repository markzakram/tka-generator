import {
  WARNA, gambar, garis, panah, kotak, lingkaran, jalur, poligon, teks,
  busur, juring, segiBanyak, sumbu, teksAlas, teksTegak, ukurTeks,
} from "./bentuk.mjs";

/**
 * Diagram Matematika dan Statistika.
 *
 * Setiap diagram menerima parameter yang sama dengan yang tertulis pada soal,
 * lalu menggambarnya dari angka itu — bukan menggambar bentuk umum yang
 * kebetulan mirip. Siswa yang mengukur gambarnya sampai pada angka yang sama
 * dengan siswa yang hanya membaca teksnya.
 */

/* ── Grafik fungsi kuadrat ───────────────────────────────────────────────── */
export function parabola({ a, b, c, xMin = -6, xMaks = 6 }) {
  const f = (x) => a * x * x + b * x + c;
  const contoh = [];
  for (let i = 0; i <= 90; i++) {
    const x = xMin + ((xMaks - xMin) * i) / 90;
    contoh.push([x, f(x)]);
  }
  const yNilai = contoh.map((p) => p[1]);
  const yMin = Math.min(...yNilai, 0);
  const yMaks = Math.max(...yNilai, 0);

  const { unsur, px, py } = sumbu({
    x: 38, y: 22, l: 300, t: 190, xMin, xMaks, yMin, yMaks,
    labelX: "x", labelY: "y", pakaiKisi: true,
  });

  /* Sumbu digambar ulang pada nilai nol yang sesungguhnya, bukan di tepi
     kanvas — tetapi hanya bila nol memang berada DI DALAM bidangnya. Bila
     parabolanya seluruhnya di atas sumbu-x, garis nol berimpit tepat dengan
     sumbu bawah yang sudah ada, dan keduanya tergambar bertumpuk. */
  return gambar(370, 246, [
    unsur,
    yMin < 0 ? garis(px(xMin), py(0), px(xMaks), py(0), { warna: WARNA.garis, tebal: 0.9 }) : null,
    xMin < 0 ? garis(px(0), py(yMin), px(0), py(yMaks), { warna: WARNA.garis, tebal: 0.9 }) : null,
    jalur(contoh.map(([x, y]) => [px(x), py(y)]), { warna: WARNA.aksen, tebal: 1.7 }),
    // Beralas: penanda titik asal duduk tepat di persilangan kedua sumbu.
    ...teksAlas(px(0) - 5, py(0) + 12, "O", { ukuran: 8.5, rata: "kanan", warna: WARNA.redup }),
  ]);
}

/* ── Diagram batang dari tabel frekuensi ─────────────────────────────────── */
export function batang({ label, nilai, judulY = "Frekuensi" }) {
  const W = 400;
  const H = 236;
  const kiri = 46;
  const bawah = H - 44;
  const lebarSel = (W - kiri - 22) / nilai.length;
  const maks = Math.max(...nilai) || 1;
  const tinggiMaks = bawah - 36;

  const unsur = [
    garis(kiri, bawah, W - 14, bawah, { warna: WARNA.garis }),
    garis(kiri, 26, kiri, bawah, { warna: WARNA.garis }),
    teks(kiri - 6, 22, judulY, { rata: "kanan", ukuran: 8, warna: WARNA.redup }),
  ];

  for (const [i, v] of nilai.entries()) {
    const t = (v / maks) * tinggiMaks;
    const x = kiri + i * lebarSel + lebarSel * 0.18;
    const l = lebarSel * 0.64;
    unsur.push(
      kotak(x, bawah - t, l, t, { isian: WARNA.isian, garis: WARNA.aksen }),
      teks(x + l / 2, bawah - t - 5, String(v), { rata: "tengah", ukuran: 8 }),
      teks(x + l / 2, bawah + 13, String(label[i]), { rata: "tengah", ukuran: 7.5, warna: WARNA.redup }),
    );
  }
  return gambar(W, H, unsur);
}

/* ── Diagram lingkaran ───────────────────────────────────────────────────── */
export function lingkaranData({ label, nilai }) {
  const total = nilai.reduce((a, b) => a + b, 0) || 1;
  const cx = 120;
  const cy = 118;
  const r = 84;
  const isian = [WARNA.isian, WARNA.isianKedua, WARNA.isianKetiga, [0.95, 0.90, 0.96], [0.99, 0.97, 0.88]];

  const unsur = [];
  let mulai = -90;
  for (const [i, v] of nilai.entries()) {
    const sudut = (v / total) * 360;
    unsur.push(
      juring(cx, cy, r, mulai, mulai + sudut, {
        isian: isian[i % isian.length],
        garis: WARNA.garis,
        tebal: 0.9,
      }),
    );
    // Label persentase ditaruh di tengah juringnya.
    const tengah = ((mulai + sudut / 2) * Math.PI) / 180;
    unsur.push(
      teks(cx + Math.cos(tengah) * r * 0.62, cy + Math.sin(tengah) * r * 0.62 + 4,
        `${Math.round((v / total) * 100)}%`, { rata: "tengah", ukuran: 9, tebal: true }),
    );
    mulai += sudut;
  }

  // Keterangan di sisi kanan, sejajar ke bawah.
  for (const [i, l] of label.entries()) {
    unsur.push(
      kotak(230, 44 + i * 22, 13, 13, { isian: isian[i % isian.length], garis: WARNA.garis, tebal: 0.7 }),
      teks(250, 55 + i * 22, l, { ukuran: 9 }),
    );
  }
  return gambar(400, 236, unsur);
}

/* ── Garis bilangan dengan selang penyelesaian ───────────────────────────── */
export function garisBilangan({ min, maks, tandai = [], selang = null }) {
  const W = 400;
  const y = 74;
  const kiri = 32;
  const kanan = W - 32;
  const px = (v) => kiri + ((v - min) / (maks - min || 1)) * (kanan - kiri);

  const unsur = [
    panah(kiri - 14, y, kanan + 14, y, { warna: WARNA.garis, tebal: 1.1 }),
  ];
  for (let v = min; v <= maks; v++) {
    unsur.push(garis(px(v), y - 5, px(v), y + 5, { warna: WARNA.garis, tebal: 0.8 }));
    unsur.push(teks(px(v), y + 20, String(v), { rata: "tengah", ukuran: 8.5, warna: WARNA.redup }));
  }
  if (selang) {
    unsur.push(
      garis(px(selang.dari), y, px(selang.sampai), y, { warna: WARNA.aksen, tebal: 3.2 }),
      lingkaran(px(selang.dari), y, 4.5, {
        isian: selang.tutupKiri ? WARNA.aksen : WARNA.putih, garis: WARNA.aksen, tebal: 1.4,
      }),
      lingkaran(px(selang.sampai), y, 4.5, {
        isian: selang.tutupKanan ? WARNA.aksen : WARNA.putih, garis: WARNA.aksen, tebal: 1.4,
      }),
    );
  }
  for (const t of tandai) {
    unsur.push(
      lingkaran(px(t.nilai), y, 4, { isian: WARNA.merah, garis: WARNA.merah }),
      teks(px(t.nilai), y - 14, t.label, { rata: "tengah", ukuran: 9, tebal: true }),
    );
  }
  return gambar(W, 110, unsur);
}

/* ── Segitiga siku-siku berlabel sisi ────────────────────────────────────── */
export function segitigaSiku({ alas, tinggi, labelAlas, labelTinggi, labelMiring }) {
  const skala = Math.min(240 / alas, 150 / tinggi);
  const a = alas * skala;
  const t = tinggi * skala;
  const x0 = 60;
  const y0 = 190;

  return gambar(x0 + a + 70, y0 + 30, [
    poligon([[x0, y0], [x0 + a, y0], [x0, y0 - t]], {
      isian: WARNA.isian, garis: WARNA.garis, tebal: 1.2,
    }),
    // Penanda sudut siku-siku.
    poligon([[x0, y0], [x0 + 13, y0], [x0 + 13, y0 - 13], [x0, y0 - 13]], {
      garis: WARNA.redup, tebal: 0.8,
    }),
    teks(x0 + a / 2, y0 + 16, labelAlas, { rata: "tengah", ukuran: 9.5 }),
    teks(x0 - 8, y0 - t / 2, labelTinggi, { rata: "kanan", ukuran: 9.5 }),
    teks(x0 + a / 2 + 16, y0 - t / 2 - 6, labelMiring, { ukuran: 9.5, warna: WARNA.aksen }),
  ]);
}

/* ── Lingkaran dengan juring dan sudut pusat ─────────────────────────────── */
export function juringLingkaran({ sudut, labelJari, labelSudut }) {
  const cx = 150;
  const cy = 130;
  const r = 92;
  const akhir = -90 + sudut;
  const rad = (akhir * Math.PI) / 180;

  return gambar(320, 250, [
    lingkaran(cx, cy, r, { garis: WARNA.garis, tebal: 1.1 }),
    juring(cx, cy, r, -90, akhir, { isian: WARNA.isian, garis: WARNA.aksen, tebal: 1.3 }),
    garis(cx, cy, cx, cy - r, { warna: WARNA.garis, tebal: 1 }),
    garis(cx, cy, cx + r * Math.cos(rad), cy + r * Math.sin(rad), { warna: WARNA.garis, tebal: 1 }),
    busur(cx, cy, 30, -90, akhir, { warna: WARNA.merah, tebal: 1.1 }),
    teks(cx + 12, cy - 34, labelSudut, { ukuran: 9.5, warna: WARNA.merah, tebal: true }),
    teks(cx - 8, cy - r / 2, labelJari, { rata: "kanan", ukuran: 9.5 }),
    lingkaran(cx, cy, 2.6, { isian: WARNA.garis, garis: WARNA.garis }),
  ]);
}

/* ── Bangun ruang balok ──────────────────────────────────────────────────── */
export function balok({ p, l, t, labelP, labelL, labelT }) {
  const skala = Math.min(170 / p, 120 / t, 90 / l);
  const P = p * skala;
  const L = l * skala * 0.55; // kedalaman digambar miring
  const T = t * skala;
  const x = 60;
  const y = 200;

  const A = [x, y];
  const B = [x + P, y];
  const C = [x + P, y - T];
  const D = [x, y - T];
  const A2 = [x + L, y - L];
  const B2 = [x + P + L, y - L];
  const C2 = [x + P + L, y - T - L];
  const D2 = [x + L, y - T - L];

  return gambar(x + P + L + 70, y + 26, [
    // Rusuk belakang digambar putus-putus, sesuai kebiasaan buku pelajaran.
    garis(...A2, ...B2, { warna: WARNA.redup, tebal: 0.8, putus: true }),
    garis(...A2, ...D2, { warna: WARNA.redup, tebal: 0.8, putus: true }),
    garis(...A, ...A2, { warna: WARNA.redup, tebal: 0.8, putus: true }),

    poligon([A, B, C, D], { isian: WARNA.isian, garis: WARNA.garis, tebal: 1.1 }),
    poligon([D, C, C2, D2], { isian: [0.84, 0.88, 0.95], garis: WARNA.garis, tebal: 1.1 }),
    poligon([B, B2, C2, C], { isian: [0.80, 0.85, 0.93], garis: WARNA.garis, tebal: 1.1 }),

    teks(x + P / 2, y + 16, labelP, { rata: "tengah", ukuran: 9.5 }),
    teks(x - 8, y - T / 2, labelT, { rata: "kanan", ukuran: 9.5 }),
    teks(x + P + L / 2 + 10, y - L / 2 + 4, labelL, { ukuran: 9.5 }),
  ]);
}

/* ── Diagram Venn dua himpunan ───────────────────────────────────────────── */
export function venn({ hanyaA, irisan, hanyaB, luar, namaA = "A", namaB = "B" }) {
  const cy = 118;
  const r = 68;
  const xa = 132;
  const xb = 198;

  return gambar(360, 226, [
    kotak(18, 30, 324, 172, { garis: WARNA.redup, tebal: 0.9 }),
    teks(26, 44, "S", { ukuran: 10, tebal: true, warna: WARNA.redup }),
    lingkaran(xa, cy, r, { isian: [0.90, 0.94, 0.99], garis: WARNA.aksen, tebal: 1.2 }),
    lingkaran(xb, cy, r, { isian: [0.99, 0.95, 0.90], garis: WARNA.merah, tebal: 1.2 }),
    teks(xa - 34, cy + 5, String(hanyaA), { rata: "tengah", ukuran: 12, tebal: true }),
    teks((xa + xb) / 2, cy + 5, String(irisan), { rata: "tengah", ukuran: 12, tebal: true }),
    teks(xb + 34, cy + 5, String(hanyaB), { rata: "tengah", ukuran: 12, tebal: true }),
    teks(320, 192, String(luar), { rata: "tengah", ukuran: 11, tebal: true }),
    teks(xa - 52, cy - r - 8, namaA, { ukuran: 10, tebal: true, warna: WARNA.aksen }),
    teks(xb + 52, cy - r - 8, namaB, { ukuran: 10, tebal: true, warna: WARNA.merah }),
  ]);
}

/* ══ Matematika Tingkat Lanjut ════════════════════════════════════════════ */
/*
 * Mata pelajaran ini satu-satunya yang sama sekali tidak bergambar, baik pada
 * bank soal asli maupun pada mesin. Tiga diagram berikut mengisinya, dan
 * ketiganya dipilih karena jawabannya dapat dihitung ulang dari angka yang
 * tertulis pada gambarnya — bukan sekadar hiasan di samping soal.
 */

/**
 * Dua vektor pada bidang koordinat beserta resultannya.
 * Digambar dengan aturan jajaran genjang, sehingga siswa dapat membaca
 * komponen tiap vektor langsung dari kisinya.
 */
export function vektorBidang({ ax, ay, bx, by, namaA = "a", namaB = "b", tampilkanResultan = true }) {
  const batas = Math.max(6, Math.abs(ax) + Math.abs(bx) + 1, Math.abs(ay) + Math.abs(by) + 1);
  const { unsur, px, py } = sumbu({
    x: 44, y: 22, l: 260, t: 200, xMin: -batas, xMaks: batas, yMin: -batas, yMaks: batas,
    pakaiKisi: true, tanpaSumbuTepi: true,
  });

  const rx = ax + bx;
  const ry = ay + by;

  /* Nama vektor ditaruh MENJAUH dari titik asal, searah vektornya sendiri.
     Ditaruh pada jarak tetap di sebelah kanan ujungnya, dua nama akan
     bertumpuk setiap kali ujung kedua vektornya berdekatan — dan itu sering
     terjadi, sebab resultannya memang dibentuk dari keduanya. */
  const namaDi = (x, y, isi, warna) => {
    const panjang = Math.hypot(x, y) || 1;
    const jauh = 16;
    return teksAlas(
      px(x) + (x / panjang) * jauh,
      py(y) - (y / panjang) * jauh + 3,
      isi,
      { rata: "tengah", ukuran: 8.5, tebal: true, warna },
    );
  };

  const isi = [
    ...unsur,
    // Sumbu digambar melalui titik nol, berkepala panah, beserta namanya.
    panah(px(-batas), py(0), px(batas) + 10, py(0), { warna: WARNA.garis, tebal: 1 }),
    panah(px(0), py(-batas), px(0), py(batas) - 10, { warna: WARNA.garis, tebal: 1 }),
    teks(px(batas) + 12, py(0) + 12, "x", { ukuran: 9, warna: WARNA.redup }),
    teks(px(0) + 8, py(batas) - 12, "y", { ukuran: 9, warna: WARNA.redup }),
    panah(px(0), py(0), px(ax), py(ay), { warna: WARNA.aksen, tebal: 1.8 }),
    panah(px(0), py(0), px(bx), py(by), { warna: WARNA.merah, tebal: 1.8 }),
  ];

  if (tampilkanResultan) {
    isi.push(
      // Sisi jajaran genjang, supaya cara memperolehnya terlihat.
      garis(px(ax), py(ay), px(rx), py(ry), { warna: WARNA.redup, tebal: 0.8, putus: true }),
      garis(px(bx), py(by), px(rx), py(ry), { warna: WARNA.redup, tebal: 0.8, putus: true }),
      panah(px(0), py(0), px(rx), py(ry), { warna: WARNA.hijau, tebal: 2 }),
    );
  }

  // Nama digambar sesudah seluruh garis, agar alasnya menutupi garis di bawahnya.
  isi.push(
    ...namaDi(ax, ay, `${namaA} (${ax}, ${ay})`, WARNA.aksen),
    ...namaDi(bx, by, `${namaB} (${bx}, ${by})`, WARNA.merah),
    ...(tampilkanResultan ? namaDi(rx, ry, `${namaA} + ${namaB}`, WARNA.hijau) : []),
  );
  return gambar(340, 250, isi);
}

/**
 * Bangun datar beserta bayangannya sesudah transformasi.
 * Titik sudut kedua bangun diberi nama, sehingga koordinat bayangannya dapat
 * dibaca dari kisi tanpa perlu menghitung lebih dahulu.
 */
export function transformasiBidang({ titik, bayangan, jenis, sumbuCermin = null }) {
  const semua = [...titik, ...bayangan];
  const batas = Math.max(6, ...semua.flat().map((v) => Math.abs(v) + 1));
  const { unsur, px, py } = sumbu({
    x: 44, y: 22, l: 260, t: 200, xMin: -batas, xMaks: batas, yMin: -batas, yMaks: batas,
    pakaiKisi: true, tanpaSumbuTepi: true,
  });

  const isi = [
    ...unsur,
    // Sumbu digambar melalui titik nol, berkepala panah, beserta namanya.
    panah(px(-batas), py(0), px(batas) + 10, py(0), { warna: WARNA.garis, tebal: 1 }),
    panah(px(0), py(-batas), px(0), py(batas) - 10, { warna: WARNA.garis, tebal: 1 }),
    teks(px(batas) + 12, py(0) + 12, "x", { ukuran: 9, warna: WARNA.redup }),
    teks(px(0) + 8, py(batas) - 12, "y", { ukuran: 9, warna: WARNA.redup }),
  ];

  /* Sumbu cerminnya sengaja TIDAK ditandai. Menandainya sama saja dengan
     menuliskan jawabannya pada gambar: soal yang menanyakan jenis transformasi
     menjadi tinggal membaca keterangan, bukan membandingkan koordinat.
     Parameternya dipertahankan untuk pemakaian lain. */
  void sumbuCermin;

  /* Nama titik sudut didorong menjauh dari pusat KEDUA bangun sekaligus, bukan
     dari pusat bangunnya sendiri. Pada pencerminan, titik asal dan bayangannya
     kadang hanya terpaut dua satuan; didorong dari pusat masing-masing,
     keduanya justru terdorong ke arah yang sama lalu bertumpuk. */
  const semuaTitik = [...titik, ...bayangan];
  const pusatX = semuaTitik.reduce((a, p) => a + p[0], 0) / semuaTitik.length;
  const pusatY = semuaTitik.reduce((a, p) => a + p[1], 0) / semuaTitik.length;

  const gambarBangun = (t, warna, nama, tebalGaris) => {
    isi.push(poligon(t.map(([x, y]) => [px(x), py(y)]), { garis: warna, tebal: tebalGaris }));
    for (const [i, [x, y]] of t.entries()) {
      const dx = x - pusatX;
      const dy = y - pusatY;
      const jarak = Math.hypot(dx, dy) || 1;
      isi.push(
        lingkaran(px(x), py(y), 2.6, { isian: warna, garis: warna }),
        ...teksAlas(
          px(x) + (dx / jarak) * 22,
          py(y) - (dy / jarak) * 16 + 3,
          `${nama}${i + 1}(${x}, ${y})`,
          { rata: "tengah", ukuran: 7.5, tebal: true, warna },
        ),
      );
    }
  };
  gambarBangun(titik, WARNA.aksen, "P", 1.6);
  gambarBangun(bayangan, WARNA.merah, "P'", 1.6);

  // Nama transformasi boleh kosong, ketika justru itulah yang ditanyakan soal.
  if (jenis) isi.push(teks(12, 16, jenis, { ukuran: 9, tebal: true, warna: WARNA.garis }));
  return gambar(340, 250, isi);
}

/**
 * Lingkaran satuan beserta satu sudut yang ditandai.
 * Tanda sinus dan kosinus pada tiap kuadran menjadi terbaca dari letaknya,
 * bukan dari hafalan "semua-sin-tan-cos".
 */
export function lingkaranSatuan({ sudut, tampilkanProyeksi = true }) {
  const W = 320;
  const H = 300;
  const cx = 158;
  const cy = 150;
  const r = 104;
  const rad = (sudut * Math.PI) / 180;
  // Sumbu y layar menurun, jadi tanda sinusnya dibalik saat digambar.
  const tx = cx + r * Math.cos(rad);
  const ty = cy - r * Math.sin(rad);

  const isi = [
    lingkaran(cx, cy, r, { garis: WARNA.garis, tebal: 1.2 }),
    panah(cx - r - 22, cy, cx + r + 22, cy, { warna: WARNA.garis, tebal: 1 }),
    panah(cx, cy + r + 22, cx, cy - r - 22, { warna: WARNA.garis, tebal: 1 }),
    teks(cx + r + 24, cy + 12, "x", { ukuran: 8.5, warna: WARNA.redup }),
    teks(cx + 8, cy - r - 22, "y", { ukuran: 8.5, warna: WARNA.redup }),
    ...teksAlas(cx - 6, cy + 12, "O", { rata: "kanan", ukuran: 8, warna: WARNA.redup }),
  ];

  // Nomor kuadran, sebagai penopang membaca tanda.
  for (const [i, [dx, dy]] of [[1, -1], [-1, -1], [-1, 1], [1, 1]].entries()) {
    isi.push(
      teks(cx + dx * (r * 0.62), cy + dy * (r * 0.62), ["I", "II", "III", "IV"][i], {
        rata: "tengah", ukuran: 11, tebal: true, warna: WARNA.samar,
      }),
    );
  }

  isi.push(
    busur(cx, cy, 30, 0, -sudut, { warna: WARNA.hijau, tebal: 1.2 }),
    ...teksAlas(cx + 40, cy - 14, `${sudut}°`, { ukuran: 9, tebal: true, warna: WARNA.hijau }),
    garis(cx, cy, tx, ty, { warna: WARNA.aksen, tebal: 1.8 }),
    lingkaran(tx, ty, 3.4, { isian: WARNA.aksen, garis: WARNA.aksen }),
  );

  if (tampilkanProyeksi) {
    isi.push(
      garis(tx, ty, tx, cy, { warna: WARNA.merah, tebal: 1, putus: true }),
      garis(tx, ty, cx, ty, { warna: WARNA.merah, tebal: 1, putus: true }),
      ...teksAlas(tx, cy + (ty < cy ? 14 : -6), "cos", {
        rata: "tengah", ukuran: 8, tebal: true, warna: WARNA.merah,
      }),
      ...teksAlas(cx + (tx < cx ? 12 : -12), ty - 4, "sin", {
        rata: tx < cx ? "kiri" : "kanan", ukuran: 8, tebal: true, warna: WARNA.merah,
      }),
    );
  }
  return gambar(W, H, isi);
}

export const MATEMATIKA = [
  { id: "mtk-vektor", nama: "Vektor pada bidang koordinat", buat: vektorBidang,
    contoh: { ax: 4, ay: 2, bx: -1, by: 3 } },
  { id: "mtk-transformasi", nama: "Transformasi bangun datar", buat: transformasiBidang,
    contoh: { titik: [[1, 1], [4, 1], [4, 3]], bayangan: [[1, -1], [4, -1], [4, -3]],
      jenis: "Pencerminan terhadap sumbu-x", sumbuCermin: "x" } },
  { id: "mtk-lingkaran-satuan", nama: "Lingkaran satuan", buat: lingkaranSatuan,
    contoh: { sudut: 210 } },
  { id: "mtk-parabola", nama: "Grafik fungsi kuadrat", buat: parabola,
    contoh: { a: 1, b: -2, c: -8 } },
  { id: "mtk-batang", nama: "Diagram batang frekuensi", buat: batang,
    contoh: { label: ["31-40", "41-50", "51-60", "61-70", "71-80"], nilai: [4, 9, 14, 8, 3] } },
  { id: "mtk-lingkaran", nama: "Diagram lingkaran", buat: lingkaranData,
    contoh: { label: ["Sepeda", "Angkot", "Jalan kaki", "Antar"], nilai: [12, 9, 6, 3] } },
  { id: "mtk-garis-bilangan", nama: "Garis bilangan dan selang", buat: garisBilangan,
    contoh: { min: -5, maks: 5, selang: { dari: -2, sampai: 3, tutupKiri: true, tutupKanan: false } } },
  { id: "mtk-segitiga", nama: "Segitiga siku-siku", buat: segitigaSiku,
    contoh: { alas: 8, tinggi: 6, labelAlas: "8 cm", labelTinggi: "6 cm", labelMiring: "?" } },
  { id: "mtk-juring", nama: "Juring lingkaran", buat: juringLingkaran,
    contoh: { sudut: 120, labelJari: "r = 14 cm", labelSudut: "120°" } },
  { id: "mtk-balok", nama: "Bangun ruang balok", buat: balok,
    contoh: { p: 12, l: 6, t: 8, labelP: "12 cm", labelL: "6 cm", labelT: "8 cm" } },
  { id: "mtk-venn", nama: "Diagram Venn dua himpunan", buat: venn,
    contoh: { hanyaA: 18, irisan: 7, hanyaB: 12, luar: 5, namaA: "Basket", namaB: "Voli" } },
];
