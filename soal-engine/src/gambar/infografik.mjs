import {
  WARNA, gambar, garis, kotak, jalur, lingkaran, teks, juring, sumbu, panah,
  arsiran, arsiranKotak, legenda, piktogram, ukurTeks, bungkusTeks, jepitTengah, teksAlas,
} from "./bentuk.mjs";

/**
 * Infografik penyerta bacaan.
 *
 * Inilah celah terbesar pada sistem gambar. Bank soal aslinya memuat 42 gambar
 * garis, dan 10 di antaranya milik Bahasa Indonesia — grafik dan bagan yang
 * mendampingi teks bacaan, jumlah terbanyak di antara seluruh mata pelajaran.
 * Mesin ini sebelumnya tidak punya satu pun. Soal bacaan yang menyertakan
 * grafik menguji hal yang berbeda dari soal bacaan biasa: bukan menemukan
 * kalimat, melainkan membaca angka dari sumbu dan membandingkannya.
 *
 * Dua aturan yang menentukan bentuk seluruh berkas ini:
 *
 *  1. Perbedaan ditandai POLA, bukan warna. Naskah dicetak hitam putih, jadi
 *     dua batang yang hanya berbeda warna akan menjadi dua batang kelabu yang
 *     sama persis. Karena itu tiap seri diberi arsiran dengan sudut berbeda.
 *
 *  2. Angka pada gambar harus SAMA dengan angka pada bacaannya. Grafik yang
 *     menyebut angka lain akan membuat dua jawaban sama-sama benar, dan siswa
 *     yang paling teliti justru yang paling dirugikan.
 */

/** Angka bergaya Indonesia: pemisah ribuan titik. */
const ribu = (n) => Number(n).toLocaleString("id-ID");

/**
 * Angka bergaya Inggris, untuk grafik yang menyertai bacaan berbahasa Inggris.
 * Bacaannya sendiri sudah memakai koma sebagai pemisah ribuan; grafik yang
 * memakai titik akan membuat satu halaman memuat dua kebiasaan sekaligus.
 */
export const angkaInggris = (n) => Number(n).toLocaleString("en-US");

/**
 * Batas atas sumbu yang "bulat".
 * Sumbu yang berhenti tepat di nilai tertinggi membuat batang tertingginya
 * menyentuh tepi atas dan angkanya tidak muat ditulis.
 */
function batasAtas(maks) {
  if (!(maks > 0)) return 1;
  const pangkat = 10 ** Math.floor(Math.log10(maks));
  for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8]) {
    if (maks <= k * pangkat) return k * pangkat;
  }
  return 10 * pangkat;
}

/** Sudut arsiran per seri; dibedakan agar terbaca pada cetakan hitam putih. */
const SUDUT_ARSIR = [45, -45, 90, 0];
const ISIAN_SERI = [WARNA.isian, WARNA.isianKedua, WARNA.isianKetiga, WARNA.putih];

/** Judul gambar beserta garis pemisahnya. */
const kepala = (judul, W) =>
  judul
    ? [
        ...bungkusTeks(judul, W - 24, 10, { tebal: true }).map((b, i) =>
          teks(W / 2, 16 + i * 12, b, { rata: "tengah", ukuran: 10, tebal: true }),
        ),
      ]
    : [];

/** Berapa baris yang dipakai judul — menentukan di mana bidang grafik mulai. */
const barisJudul = (judul, W) => (judul ? bungkusTeks(judul, W - 24, 10, { tebal: true }).length : 0);

/**
 * Grafik batang berkelompok.
 *
 * `kategori`: nama tiap kelompok pada sumbu datar, biasanya tahun.
 * `seri`: `[{ nama, nilai: [...] }]` — satu larik nilai per kategori.
 */
export function batangBanding({
  judul, kategori, seri, labelY = "", satuan = "", formatAngka = ribu,
}) {
  /* Dua deret yang besarannya berselisih jauh tidak boleh dipaksakan pada satu
     sumbu. Armada 60 bus di samping 300.000 penumpang membuat batang armadanya
     setinggi sepersepuluh satuan — tak terlihat sama sekali, sehingga siswa
     tidak punya apa pun untuk dibaca. Bentuk yang benar adalah dua panel
     berdampingan, masing-masing dengan sumbunya sendiri. */
  if (seri.length === 2) {
    const puncak = seri.map((s) => Math.max(...s.nilai));
    const nisbah = Math.max(...puncak) / Math.max(1, Math.min(...puncak));
    if (nisbah > 8) return panelBanding({ judul, kategori, seri, formatAngka });
  }

  const W = 420;
  const x0 = 66;
  const lebarPlot = 292;
  const tinggiPlot = 132;
  const y0 = 20 + barisJudul(judul, W) * 12 + 8;

  const atasSkala = batasAtas(Math.max(...seri.flatMap((s) => s.nilai)));
  const { unsur, px, py } = sumbu({
    x: x0, y: y0, l: lebarPlot, t: tinggiPlot,
    xMin: 0, xMaks: kategori.length, yMin: 0, yMaks: atasSkala,
    labelY, pakaiKisi: true,
  });

  const isi = [...kepala(judul, W), ...unsur];

  // Angka pada sumbu tegak: lima tingkat, cukup untuk membaca tanpa berdesakan.
  for (let i = 0; i <= 4; i++) {
    const nilai = (atasSkala * i) / 4;
    isi.push(
      garis(x0 - 4, py(nilai), x0, py(nilai), { warna: WARNA.garis, tebal: 0.8 }),
      teks(x0 - 7, py(nilai) + 3, formatAngka(Math.round(nilai)), {
        rata: "kanan", ukuran: 7.5, warna: WARNA.redup,
      }),
    );
  }

  const lebarKelompok = lebarPlot / kategori.length;
  const lebarBatang = Math.min(34, (lebarKelompok * 0.62) / seri.length);

  for (const [k, nama] of kategori.entries()) {
    const tengah = px(k + 0.5);
    isi.push(teks(tengah, y0 + tinggiPlot + 15, String(nama), {
      rata: "tengah", ukuran: 8.5, warna: WARNA.garis,
    }));

    for (const [s, sr] of seri.entries()) {
      const nilai = sr.nilai[k];
      const bx = tengah - (seri.length * lebarBatang) / 2 + s * lebarBatang;
      const by = py(nilai);
      const tinggi = py(0) - by;
      if (tinggi <= 0) continue;
      isi.push(
        kotak(bx, by, lebarBatang, tinggi, {
          isian: ISIAN_SERI[s % ISIAN_SERI.length], garis: WARNA.garis, tebal: 0.9,
        }),
        ...arsiranKotak(bx, by, lebarBatang, tinggi, {
          sudut: SUDUT_ARSIR[s % SUDUT_ARSIR.length], jarak: 5, tebal: 0.5,
        }),
        /* Nilainya ditulis di atas batang; tanpa itu grafik hanya bisa
           ditaksir. Beralas putih, sebab angka itu sering jatuh tepat pada
           garis kisi latar dan tertembus olehnya. */
        ...teksAlas(bx + lebarBatang / 2, by - 4, formatAngka(nilai), {
          rata: "tengah", ukuran: 7.5, tebal: true,
        }),
      );
    }
  }

  /* Legenda hanya dipasang bila serinya lebih dari satu. Pada seri tunggal,
     nama sumbu tegak sudah menerangkan apa yang diukur, dan legenda satu baris
     justru mengulang keterangan yang sama. */
  if (seri.length < 2) return gambar(W, y0 + tinggiPlot + 26, isi);

  const yLegenda = y0 + tinggiPlot + 34;
  isi.push(
    ...legenda(
      x0,
      yLegenda,
      seri.map((s, i) => ({
        label: s.nama + (satuan ? ` (${satuan})` : ""),
        isian: ISIAN_SERI[i % ISIAN_SERI.length],
        arsir: SUDUT_ARSIR[i % SUDUT_ARSIR.length],
      })),
      { jarakBaris: 12 },
    ),
  );

  return gambar(W, yLegenda + seri.length * 12 + 4, isi);
}

/**
 * Dua panel berdampingan, masing-masing bersumbu sendiri.
 *
 * Bentuk ini dipakai ketika kedua deret besarannya berselisih jauh — koleksi
 * perpustakaan lawan jumlah kunjungan, armada bus lawan jumlah penumpang.
 * Justru selisih laju pertumbuhannya yang menjadi pokok bacaannya, dan itu
 * tetap terbaca meski sumbunya berbeda: siswa membandingkan BENTUK kedua
 * panel, bukan tinggi batang yang satu terhadap yang lain.
 *
 * Nama tiap panel dicetak tebal di atasnya, sehingga pembaca — dan pemeriksa —
 * tahu batang mana milik deret mana tanpa menebak dari urutannya.
 */
export function panelBanding({ judul, kategori, seri, formatAngka = ribu }) {
  const W = 420;
  const lebarPlot = 122;
  const tinggiPlot = 116;
  const y0 = 20 + barisJudul(judul, W) * 12 + 22;
  const pangkal = [54, 258];

  const isi = [...kepala(judul, W)];

  for (const [s, sr] of seri.entries()) {
    const x0 = pangkal[s];
    const atasSkala = batasAtas(Math.max(...sr.nilai));
    const { unsur, px, py } = sumbu({
      x: x0, y: y0, l: lebarPlot, t: tinggiPlot,
      xMin: 0, xMaks: kategori.length, yMin: 0, yMaks: atasSkala, pakaiKisi: true,
    });
    isi.push(
      ...unsur,
      teks(x0 + lebarPlot / 2, y0 - 10, sr.nama, { rata: "tengah", ukuran: 8.5, tebal: true }),
    );

    for (let i = 0; i <= 2; i++) {
      const nilai = (atasSkala * i) / 2;
      isi.push(
        garis(x0 - 4, py(nilai), x0, py(nilai), { warna: WARNA.garis, tebal: 0.8 }),
        teks(x0 - 7, py(nilai) + 3, formatAngka(Math.round(nilai)), {
          rata: "kanan", ukuran: 7, warna: WARNA.redup,
        }),
      );
    }

    const lebarBatang = Math.min(34, (lebarPlot / kategori.length) * 0.5);
    for (const [k, nama] of kategori.entries()) {
      const tengah = px(k + 0.5);
      const by = py(sr.nilai[k]);
      const tinggi = py(0) - by;
      isi.push(
        kotak(tengah - lebarBatang / 2, by, lebarBatang, Math.max(tinggi, 0.8), {
          isian: ISIAN_SERI[s % ISIAN_SERI.length], garis: WARNA.garis, tebal: 0.9,
        }),
        ...arsiranKotak(tengah - lebarBatang / 2, by, lebarBatang, tinggi, {
          sudut: SUDUT_ARSIR[s % SUDUT_ARSIR.length], jarak: 5, tebal: 0.5,
        }),
        ...teksAlas(tengah, by - 4, formatAngka(sr.nilai[k]), {
          rata: "tengah", ukuran: 7.5, tebal: true,
        }),
        teks(tengah, y0 + tinggiPlot + 14, String(nama), {
          rata: "tengah", ukuran: 8, warna: WARNA.garis,
        }),
      );
    }
  }

  isi.push(
    teks(W / 2, y0 + tinggiPlot + 32, "Perhatikan: kedua panel memakai sumbu tegak yang berbeda.", {
      rata: "tengah", ukuran: 7.5, warna: WARNA.redup,
    }),
  );

  return gambar(W, y0 + tinggiPlot + 42, isi);
}

/**
 * Grafik garis untuk data berderet waktu.
 * `titik`: `[{ x, y }]` — sudah urut menaik pada x.
 */
export function garisTren({
  judul, titik, labelX = "", labelY = "", tandaiPuncak = false, labelSemua = false,
  formatAngka = ribu,
}) {
  const W = 420;
  const x0 = 66;
  const lebarPlot = 292;
  const tinggiPlot = 138;
  const y0 = 20 + barisJudul(judul, W) * 12 + 8;

  const xs = titik.map((t) => t.x);
  const atasSkala = batasAtas(Math.max(...titik.map((t) => t.y)));
  const { unsur, px, py } = sumbu({
    x: x0, y: y0, l: lebarPlot, t: tinggiPlot,
    xMin: Math.min(...xs), xMaks: Math.max(...xs), yMin: 0, yMaks: atasSkala,
    labelX, labelY, pakaiKisi: true,
  });

  const isi = [...kepala(judul, W), ...unsur];
  for (let i = 0; i <= 4; i++) {
    const nilai = (atasSkala * i) / 4;
    isi.push(
      garis(x0 - 4, py(nilai), x0, py(nilai), { warna: WARNA.garis, tebal: 0.8 }),
      teks(x0 - 7, py(nilai) + 3, formatAngka(Math.round(nilai)), {
        rata: "kanan", ukuran: 7.5, warna: WARNA.redup,
      }),
    );
  }

  isi.push(jalur(titik.map((t) => [px(t.x), py(t.y)]), { warna: WARNA.aksen, tebal: 1.8 }));

  const tertinggi = titik.reduce((a, b) => (b.y > a.y ? b : a), titik[0]);
  for (const t of titik) {
    isi.push(
      lingkaran(px(t.x), py(t.y), 3, { isian: WARNA.putih, garis: WARNA.aksen, tebal: 1.2 }),
      teks(jepitTengah(px(t.x), ukurTeks(String(t.x), 7.5), W), y0 + tinggiPlot + 15, String(t.x), {
        rata: "tengah", ukuran: 7.5, warna: WARNA.redup,
      }),
    );
    /* Hanya nilai ujung dan puncaknya yang diberi angka. Memberi angka pada
       semua titik membuat labelnya bertumpuk sendiri pada deret yang rapat.
       `labelSemua` dipakai bila soalnya menanyakan nilai titik tengah: tanpa
       angkanya, jawaban hanya bisa ditaksir dari kisi, dan soal yang berkata
       "berdasarkan grafik" menjadi tidak jujur. */
    const perlu =
      labelSemua || t === titik[0] || t === titik[titik.length - 1] || (tandaiPuncak && t === tertinggi);
    if (perlu) {
      // Beralas putih: angka titik duduk tepat di atas kurvanya sendiri.
      isi.push(
        ...teksAlas(
          jepitTengah(px(t.x), ukurTeks(formatAngka(t.y), 7.5, true), W),
          py(t.y) - 7,
          formatAngka(t.y),
          { rata: "tengah", ukuran: 7.5, tebal: true, warna: WARNA.aksen },
        ),
      );
    }
  }

  return gambar(W, y0 + tinggiPlot + 30, isi);
}

/**
 * Piktogram: satu lambang mewakili sejumlah satuan.
 * Bentuk ini banyak dipakai infografik surat kabar, dan membacanya menuntut
 * langkah tambahan — mengalikan jumlah lambang dengan nilai satuannya.
 */
export function piktogramBaris({
  judul, baris, perLambang, jenis = "orang", satuan = "", keterangan = null, formatAngka = ribu,
}) {
  const W = 420;
  const x0 = 96;
  const y0 = 20 + barisJudul(judul, W) * 12 + 14;
  const jarakBaris = 34;

  const isi = [...kepala(judul, W)];
  for (const [i, b] of baris.entries()) {
    const y = y0 + i * jarakBaris;
    isi.push(
      teks(x0 - 10, y - 2, String(b.label), { rata: "kanan", ukuran: 8.5, tebal: true }),
      ...piktogram(x0 + 8, y, b.nilai / perLambang, { jenis, ukuran: 17, jarak: 20 }),
    );
  }

  /* Kunci pembacaan ditaruh rata kiri pada tepi kanvas. Rata kanan pada pangkal
     lambang membuat kunci yang panjang menjorok keluar tepi kiri. */
  const yKet = y0 + baris.length * jarakBaris + 4;
  isi.push(
    teks(20, yKet, (keterangan ?? `1 lambang mewakili ${formatAngka(perLambang)} ${satuan}`).trim(), {
      ukuran: 7.5, warna: WARNA.redup,
    }),
  );
  return gambar(W, yKet + 12, isi);
}

/** Diagram lingkaran untuk susunan bagian dari keseluruhan. */
export function lingkaranBagian({ judul, bagian }) {
  const W = 420;
  const y0 = 20 + barisJudul(judul, W) * 12 + 10;
  const cx = 118;
  const r = 62;
  const cy = y0 + r + 6;

  const total = bagian.reduce((a, b) => a + b.nilai, 0) || 1;
  const isi = [...kepala(judul, W)];

  let mulai = -90;
  for (const [i, b] of bagian.entries()) {
    const akhir = mulai + (b.nilai / total) * 360;
    isi.push(
      juring(cx, cy, r, mulai, akhir, {
        isian: ISIAN_SERI[i % ISIAN_SERI.length], garis: WARNA.garis, tebal: 0.9,
      }),
    );
    mulai = akhir;
  }

  /* Arsiran digambar SESUDAH seluruh juring selesai, sebab juring berikutnya
     akan menimpa arsiran juring sebelumnya kalau keduanya dijalin berselang. */
  mulai = -90;
  for (const [i, b] of bagian.entries()) {
    const akhir = mulai + (b.nilai / total) * 360;
    const sisi = [[cx, cy]];
    for (let d = mulai; d <= akhir; d += 4) {
      sisi.push([cx + r * Math.cos((d * Math.PI) / 180), cy + r * Math.sin((d * Math.PI) / 180)]);
    }
    sisi.push([cx + r * Math.cos((akhir * Math.PI) / 180), cy + r * Math.sin((akhir * Math.PI) / 180)]);
    isi.push(...arsiran(sisi, { sudut: SUDUT_ARSIR[i % SUDUT_ARSIR.length], jarak: 6, tebal: 0.5 }));
    mulai = akhir;
  }

  isi.push(
    ...legenda(
      cx + r + 34,
      y0 + 22,
      bagian.map((b, i) => ({
        label: `${b.nama} — ${Math.round((b.nilai / total) * 100)}%`,
        isian: ISIAN_SERI[i % ISIAN_SERI.length],
        arsir: SUDUT_ARSIR[i % SUDUT_ARSIR.length],
      })),
      { jarakBaris: 15 },
    ),
  );

  return gambar(W, Math.max(cy + r + 16, y0 + bagian.length * 15 + 30), isi);
}

/**
 * Bagan alur bertahap.
 * Dipakai bacaan yang menerangkan proses — daur ulang, penyaringan air,
 * tahapan program — dan menuntut siswa membaca urutan, bukan angka.
 */
export function alurLangkah({ judul, langkah, keterangan = "" }) {
  const W = 420;
  const y0 = 20 + barisJudul(judul, W) * 12 + 10;
  const lebarKotak = Math.min(96, (W - 40 - (langkah.length - 1) * 22) / langkah.length);
  const tinggiKotak = 52;
  const jarak = lebarKotak + 22;
  const kiri = (W - (langkah.length * lebarKotak + (langkah.length - 1) * 22)) / 2;

  const isi = [...kepala(judul, W)];
  for (const [i, l] of langkah.entries()) {
    const x = kiri + i * jarak;
    const baris = bungkusTeks(String(l), lebarKotak - 8, 7.5, { maksBaris: 3 });
    isi.push(
      kotak(x, y0, lebarKotak, tinggiKotak, {
        isian: WARNA.isian, garis: WARNA.garis, tebal: 1,
      }),
      teks(x + 6, y0 + 12, String(i + 1), { ukuran: 8, tebal: true, warna: WARNA.aksen }),
      ...baris.map((b, j) =>
        teks(x + lebarKotak / 2, y0 + 26 + j * 9.5, b, {
          rata: "tengah", ukuran: 7.5, warna: WARNA.garis,
        }),
      ),
    );
    if (i < langkah.length - 1) {
      isi.push(
        panah(x + lebarKotak + 3, y0 + tinggiKotak / 2, x + lebarKotak + 18, y0 + tinggiKotak / 2, {
          warna: WARNA.aksen, tebal: 1.2,
        }),
      );
    }
  }

  let tinggi = y0 + tinggiKotak + 14;
  if (keterangan) {
    const baris = bungkusTeks(keterangan, W - 40, 8, { maksBaris: 2 });
    isi.push(
      ...baris.map((b, j) =>
        teks(W / 2, tinggi + j * 11, b, { rata: "tengah", ukuran: 8, warna: WARNA.redup }),
      ),
    );
    tinggi += baris.length * 11 + 4;
  }
  return gambar(W, tinggi, isi);
}

export const INFOGRAFIK = [
  {
    id: "info-batang-banding",
    nama: "Batang perbandingan dua masa",
    mapel: "Bahasa Indonesia",
    buat: batangBanding,
    contoh: {
      judul: "Harga dan hasil panen kopi arabika, 2015 dan 2020",
      kategori: ["2015", "2020"],
      seri: [
        { nama: "Harga per kilogram", nilai: [24000, 36000] },
        { nama: "Panen setahun", nilai: [1800, 1950] },
      ],
      labelY: "nilai",
    },
  },
  {
    id: "info-garis-tren",
    nama: "Grafik tren tahunan",
    mapel: "Bahasa Indonesia",
    buat: garisTren,
    contoh: {
      judul: "Kunjungan perpustakaan daerah per tahun",
      titik: [
        { x: 2016, y: 3200 }, { x: 2017, y: 4100 }, { x: 2018, y: 6800 },
        { x: 2019, y: 11400 }, { x: 2020, y: 9600 }, { x: 2021, y: 16000 },
      ],
      labelX: "tahun", labelY: "kunjungan", tandaiPuncak: true,
    },
  },
  {
    id: "info-piktogram",
    nama: "Piktogram jumlah penerima",
    mapel: "Bahasa Indonesia",
    buat: piktogramBaris,
    contoh: {
      judul: "Keluarga penerima pendampingan gizi",
      baris: [{ label: "2016", nilai: 4500 }, { label: "2021", nilai: 12000 }],
      perLambang: 1500, jenis: "orang", satuan: "keluarga",
    },
  },
  {
    id: "info-lingkaran",
    nama: "Diagram lingkaran susunan bagian",
    mapel: "Bahasa Indonesia",
    buat: lingkaranBagian,
    contoh: {
      judul: "Susunan koleksi perpustakaan daerah",
      bagian: [
        { nama: "Buku anak", nilai: 42 },
        { nama: "Buku pelajaran", nilai: 28 },
        { nama: "Fiksi dewasa", nilai: 18 },
        { nama: "Rujukan", nilai: 12 },
      ],
    },
  },
  {
    id: "info-alur",
    nama: "Bagan alur tahapan program",
    mapel: "Bahasa Indonesia",
    buat: alurLangkah,
    contoh: {
      judul: "Tahapan program pendampingan pascapanen",
      langkah: ["Pendataan petani", "Pelatihan pascapanen", "Pendampingan lapangan", "Penilaian mutu"],
      keterangan: "Tiap tahap dijalankan berurutan; tahap berikutnya baru dimulai setelah tahap sebelumnya selesai.",
    },
  },
];
