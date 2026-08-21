/**
 * Pustaka bentuk primitif untuk diagram soal.
 *
 * Susunannya mengikuti proyek `diagrammatical`: primitif dipisah dari komposisi,
 * sehingga satu perbaikan pada cara menggambar busur langsung berlaku untuk
 * seluruh diagram yang memakainya.
 *
 * Tiap primitif hanya mengembalikan objek biasa, tidak menggambar apa pun.
 * Yang menggambar adalah perendernya: penyusun PDF memakai operator vektor,
 * studio memakai SVG. Keduanya membaca objek yang sama, jadi yang tampil di
 * layar dan yang tercetak di kertas tidak bisa berbeda.
 *
 * Koordinatnya memakai kebiasaan layar — titik asal di kiri ATAS, sumbu y
 * menurun. Penyusun PDF membalikkannya sendiri.
 *
 * Catatan penamaan: `isian` berarti warna dalam bangun, sedangkan `isi` berarti
 * tulisan pada unsur teks. Keduanya sempat memakai nama yang sama dan itu
 * membuat perender SVG gagal pada setiap label.
 */

import { keWinAnsi, lebarTeks } from "../lib/pdf.mjs";

/* Lebar tulisan diambil dari metrik Helvetica milik penyusun PDF, bukan dari
   taksiran sendiri. Menaksir sendiri berarti gambar yang lolos di sini bisa
   tetap terpotong di kertas — dan itu sudah pernah terjadi. */

/** Lebar tulisan dalam satuan kanvas. */
export const ukurTeks = (isi, ukuran = 9, tebal = false) =>
  lebarTeks(keWinAnsi(String(isi ?? "")), ukuran, tebal);

/**
 * Penggal tulisan pada batas kata agar tiap baris muat `lebarMaks`.
 * Kata yang sendirian saja sudah melebihi batas dibiarkan utuh — dipotong di
 * tengah kata justru lebih sulit dibaca daripada agak menjorok.
 */
export function bungkusTeks(isi, lebarMaks, ukuran = 9, { maksBaris = 2, tebal = false } = {}) {
  const kata = String(isi ?? "").split(/\s+/).filter(Boolean);
  const baris = [];
  let kini = "";
  for (const k of kata) {
    const coba = kini ? `${kini} ${k}` : k;
    if (kini && ukurTeks(coba, ukuran, tebal) > lebarMaks && baris.length < maksBaris - 1) {
      baris.push(kini);
      kini = k;
    } else {
      kini = coba;
    }
  }
  if (kini) baris.push(kini);
  return baris;
}

/**
 * Geser titik tengah sebuah label agar kotaknya tetap di dalam kanvas.
 * Label pada garis waktu dan grafik batang dipusatkan pada penandanya; yang di
 * ujung kiri dan kanan pasti menjorok keluar kalau tidak dijepit begini.
 */
export function jepitTengah(x, lebarLabel, lebarKanvas, tepi = 3) {
  return Math.min(Math.max(x, lebarLabel / 2 + tepi), lebarKanvas - lebarLabel / 2 - tepi);
}

/** Palet baku, senada dengan palet naskah. */
export const WARNA = {
  garis: [0.15, 0.17, 0.2],
  redup: [0.55, 0.58, 0.62],
  samar: [0.82, 0.85, 0.88],
  aksen: [0.12, 0.37, 0.82],
  isian: [0.90, 0.93, 0.98],
  isianKedua: [0.98, 0.94, 0.88],
  isianKetiga: [0.90, 0.96, 0.92],
  merah: [0.70, 0.15, 0.12],
  hijau: [0.08, 0.48, 0.29],
  kuning: [0.85, 0.62, 0.10],
  ungu: [0.42, 0.25, 0.63],
  putih: [1, 1, 1],
};

/* ── Primitif ─────────────────────────────────────────────────────────────── */

export const garis = (x1, y1, x2, y2, o = {}) => ({ jenis: "garis", x1, y1, x2, y2, ...o });

export const panah = (x1, y1, x2, y2, o = {}) => ({ jenis: "panah", x1, y1, x2, y2, ...o });

export const kotak = (x, y, l, t, o = {}) => ({ jenis: "kotak", x, y, l, t, ...o });

export const lingkaran = (cx, cy, r, o = {}) => ({ jenis: "lingkaran", cx, cy, r, ...o });

/** Garis patah terbuka dari deretan titik. */
export const jalur = (titik, o = {}) => ({ jenis: "jalur", titik, ...o });

/** Bangun tertutup dari deretan titik; boleh diberi warna isian. */
export const poligon = (titik, o = {}) => ({ jenis: "poligon", titik, ...o });

/**
 * Tulisan pada gambar.
 *
 * Pilihan `putar` memberi sudut dalam derajat, berputar searah jarum jam
 * mengelilingi titik (x, y). Dipakai untuk label sumbu tegak, yang kalau
 * ditulis mendatar memakan lebar kanvas jauh lebih banyak daripada isinya.
 */
export const teks = (x, y, isi, o = {}) => ({ jenis: "teks", x, y, isi, ...o });

/** Label sumbu tegak: tegak lurus, dibaca dari bawah ke atas. */
export const teksTegak = (x, y, isi, o = {}) =>
  teks(x, y, isi, { rata: "tengah", putar: -90, ...o });

/**
 * Tulisan beralas bidang putih.
 *
 * Dipakai setiap kali tulisan berada DI ATAS garis — nilai di puncak batang
 * yang melintasi garis kisi, penanda titik potong pada kurva, nama komponen di
 * atas kawat rangkaian. Tanpa alas, garisnya menembus tengah huruf dan pada
 * cetakan hitam putih tulisannya nyaris tak terbaca.
 *
 * Alasnya dihitung dari lebar tulisan yang sebenarnya, memakai metrik yang sama
 * dengan penyusun PDF, sehingga alasnya tidak pernah kekecilan.
 */
export function teksAlas(x, y, isi, o = {}) {
  const ukuran = o.ukuran ?? 9;
  const w = ukurTeks(isi, ukuran, Boolean(o.tebal));
  const pad = o.padding ?? 1.5;
  const geser = o.rata === "tengah" ? -w / 2 : o.rata === "kanan" ? -w : 0;
  return [
    kotak(x + geser - pad, y - ukuran * 0.78 - pad, w + pad * 2, ukuran * 1.02 + pad * 2, {
      isian: o.alas ?? WARNA.putih,
      garis: o.alas ?? WARNA.putih,
      tebal: 0.01,
    }),
    teks(x, y, isi, o),
  ];
}

/**
 * Busur lingkaran, sudut dalam derajat dan diukur searah jarum jam dari arah
 * jam tiga. Digambar sebagai garis patah rapat supaya perendernya tidak perlu
 * mengenal bentuk busur tersendiri.
 */
export function busur(cx, cy, r, mulai, akhir, o = {}) {
  const langkah = Math.max(8, Math.ceil(Math.abs(akhir - mulai) / 6));
  const titik = [];
  for (let i = 0; i <= langkah; i++) {
    const d = ((mulai + ((akhir - mulai) * i) / langkah) * Math.PI) / 180;
    titik.push([cx + r * Math.cos(d), cy + r * Math.sin(d)]);
  }
  return o.tutup ? poligon([[cx, cy], ...titik], o) : jalur(titik, o);
}

/** Juring lingkaran, dipakai diagram lingkaran. */
export const juring = (cx, cy, r, mulai, akhir, o = {}) =>
  busur(cx, cy, r, mulai, akhir, { ...o, tutup: true });

/** Bangun beraturan bersisi `n`, berguna untuk segi banyak. */
export function segiBanyak(cx, cy, r, n, o = {}) {
  const putar = o.putar ?? -90;
  const titik = Array.from({ length: n }, (_, i) => {
    const d = ((putar + (360 * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(d), cy + r * Math.sin(d)];
  });
  return poligon(titik, o);
}

/* ── Arsiran ──────────────────────────────────────────────────────────────── */

/**
 * Arsiran miring di dalam sebuah bangun tertutup.
 *
 * Penampang, daerah yang diarsir pada soal himpunan, dan lapisan tanah pada
 * soal geografi semuanya butuh ini, dan warna isian saja tidak cukup: naskah
 * dicetak hitam putih, sehingga dua daerah berbeda harus dibedakan oleh POLA,
 * bukan oleh warna.
 *
 * Dikerjakan sebagai geometri murni — hasilnya sekadar sekumpulan garis biasa,
 * sehingga penyusun PDF maupun perender SVG tidak perlu mengenal arsiran sama
 * sekali. Caranya: bidangnya diputar sampai garis arsirannya mendatar, lalu
 * tiap garis dipotongkan pada sisi-sisi bangun, baru diputar kembali.
 */
export function arsiran(titik, { sudut = 45, jarak = 6, warna = WARNA.redup, tebal = 0.6 } = {}) {
  if (!titik || titik.length < 3) return [];
  const r = (sudut * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const p = titik.map(([x, y]) => [x * cos + y * sin, -x * sin + y * cos]);
  const kembali = (u, v) => [u * cos - v * sin, u * sin + v * cos];

  const ys = p.map((t) => t[1]);
  const out = [];
  /* Baris arsiran ditaruh pada kelipatan `jarak` — bukan mulai dari tepi
     bangunnya — supaya arsiran dua bangun bertetangga tetap sebaris. */
  for (let y = Math.ceil(Math.min(...ys) / jarak) * jarak; y <= Math.max(...ys); y += jarak) {
    const potong = [];
    for (let i = 0; i < p.length; i++) {
      const [x1, y1] = p[i];
      const [x2, y2] = p[(i + 1) % p.length];
      if (y1 === y2) continue;
      // Tepi bawah dihitung, tepi atas tidak — agar titik sudut tidak terhitung dua kali.
      if (y < Math.min(y1, y2) || y >= Math.max(y1, y2)) continue;
      potong.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    potong.sort((a, b) => a - b);
    for (let i = 0; i + 1 < potong.length; i += 2) {
      /* Baris yang hanya menyerempet satu titik sudut menghasilkan potongan
         sepanjang nol — tidak menggambar apa pun, hanya menambah operator. */
      if (potong[i + 1] - potong[i] < 0.1) continue;
      const [ax, ay] = kembali(potong[i], y);
      const [bx, by] = kembali(potong[i + 1], y);
      out.push(garis(ax, ay, bx, by, { warna, tebal }));
    }
  }
  return out;
}

/** Arsiran di dalam persegi panjang. */
export const arsiranKotak = (x, y, l, t, o = {}) =>
  arsiran(
    [
      [x, y],
      [x + l, y],
      [x + l, y + t],
      [x, y + t],
    ],
    o,
  );

/** Arsiran di dalam lingkaran; lingkarannya didekati segi banyak rapat. */
export const arsiranLingkaran = (cx, cy, r, o = {}) =>
  arsiran(
    Array.from({ length: 48 }, (_, i) => {
      const d = (i * 2 * Math.PI) / 48;
      return [cx + r * Math.cos(d), cy + r * Math.sin(d)];
    }),
    o,
  );

/* ── Legenda ──────────────────────────────────────────────────────────────── */

/**
 * Keterangan simbol di bawah atau di samping grafik.
 * Tiap butir: `{ label, isian }` untuk petak warna, atau `{ label, warna,
 * jenis: "garis" }` untuk contoh garis. Butir yang memakai `arsir` menampilkan
 * petak berarsir, supaya legendanya tetap terbaca pada cetakan hitam putih.
 */
export function legenda(x, y, butir, { ukuran = 8.5, jarakBaris = 13, lebarPetak = 15 } = {}) {
  return butir.flatMap((b, i) => {
    const by = y + i * jarakBaris;
    const contoh =
      b.jenis === "garis"
        ? [
            garis(x, by - 3, x + lebarPetak, by - 3, {
              warna: b.warna ?? WARNA.garis,
              tebal: b.tebal ?? 1.5,
              putus: b.putus,
            }),
          ]
        : [
            kotak(x, by - 8, lebarPetak, 9, {
              isian: b.isian ?? WARNA.putih,
              garis: WARNA.garis,
              tebal: 0.6,
            }),
            ...(b.arsir ? arsiranKotak(x, by - 8, lebarPetak, 9, { jarak: 4, sudut: b.arsir }) : []),
          ];
    return [...contoh, teks(x + lebarPetak + 5, by, b.label, { ukuran, warna: WARNA.garis })];
  });
}

/* ── Ikon piktogram ───────────────────────────────────────────────────────── */

/**
 * Lambang sederhana untuk piktogram. Titik acuannya di TENGAH BAWAH, karena
 * piktogram selalu berdiri pada satu garis alas — dengan acuan ini pemanggilnya
 * cukup menaruh titik pada garis itu tanpa menghitung tinggi lambangnya.
 */
const IKON = {
  orang: (x, y, s, o) => [
    lingkaran(x, y - s * 0.82, s * 0.17, o),
    poligon(
      [
        [x - s * 0.26, y],
        [x - s * 0.22, y - s * 0.42],
        [x - s * 0.3, y - s * 0.5],
        [x, y - s * 0.62],
        [x + s * 0.3, y - s * 0.5],
        [x + s * 0.22, y - s * 0.42],
        [x + s * 0.26, y],
      ],
      o,
    ),
  ],
  pohon: (x, y, s, o) => [
    kotak(x - s * 0.07, y - s * 0.3, s * 0.14, s * 0.3, o),
    lingkaran(x, y - s * 0.62, s * 0.3, o),
  ],
  rumah: (x, y, s, o) => [
    kotak(x - s * 0.3, y - s * 0.55, s * 0.6, s * 0.55, o),
    poligon(
      [
        [x - s * 0.38, y - s * 0.55],
        [x, y - s * 0.95],
        [x + s * 0.38, y - s * 0.55],
      ],
      o,
    ),
  ],
  pabrik: (x, y, s, o) => [
    kotak(x - s * 0.34, y - s * 0.5, s * 0.68, s * 0.5, o),
    kotak(x + s * 0.06, y - s * 0.9, s * 0.16, s * 0.4, o),
    poligon(
      [
        [x - s * 0.34, y - s * 0.5],
        [x - s * 0.34, y - s * 0.78],
        [x - s * 0.06, y - s * 0.5],
      ],
      o,
    ),
  ],
  tetes: (x, y, s, o) => [
    poligon(
      [
        [x, y - s * 0.95],
        [x + s * 0.28, y - s * 0.4],
        [x + s * 0.22, y - s * 0.08],
        [x, y],
        [x - s * 0.22, y - s * 0.08],
        [x - s * 0.28, y - s * 0.4],
      ],
      o,
    ),
  ],
  buku: (x, y, s, o) => [
    kotak(x - s * 0.32, y - s * 0.62, s * 0.64, s * 0.62, o),
    garis(x, y - s * 0.62, x, y, { warna: o.garis ?? WARNA.garis, tebal: 0.7 }),
  ],
};

export const namaIkon = Object.keys(IKON);

export function ikon(jenis, x, y, s = 16, o = {}) {
  const buat = IKON[jenis];
  if (!buat) throw new Error(`ikon "${jenis}" belum ada; yang tersedia: ${namaIkon.join(", ")}`);
  return buat(x, y, s, { isian: WARNA.isian, garis: WARNA.garis, tebal: 0.8, ...o });
}

/**
 * Deretan lambang sebagai pengganti batang grafik.
 * Lambang terakhir boleh separuh, karena piktogram yang membulatkan jumlahnya
 * ke atas akan membuat siswa membaca angka yang keliru.
 */
export function piktogram(x, y, jumlah, { jenis = "orang", ukuran = 15, jarak = 18, o = {} } = {}) {
  const utuh = Math.floor(jumlah);
  const sisa = jumlah - utuh;
  const out = [];
  for (let i = 0; i < utuh; i++) out.push(...ikon(jenis, x + i * jarak, y, ukuran, o));
  if (sisa > 0.05) {
    out.push(...ikon(jenis, x + utuh * jarak, y, ukuran * Math.max(0.4, sisa), { ...o, isian: WARNA.putih }));
  }
  return out;
}

/** Garis bantu berjajar, dipakai sebagai kisi latar grafik. */
export function kisi(x, y, l, t, { kolom = 4, baris = 4, warna = WARNA.samar } = {}) {
  const out = [];
  for (let i = 1; i < kolom; i++) {
    const px = x + (l * i) / kolom;
    out.push(garis(px, y, px, y + t, { warna, tebal: 0.5 }));
  }
  for (let j = 1; j < baris; j++) {
    const py = y + (t * j) / baris;
    out.push(garis(x, py, x + l, py, { warna, tebal: 0.5 }));
  }
  return out;
}

/**
 * Sepasang sumbu berlabel beserta fungsi pemeta koordinat.
 * Mengembalikan unsur gambarnya sekaligus pemeta `px` dan `py`, supaya
 * pemanggil menggambar datanya dalam satuan aslinya, bukan dalam piksel.
 */
export function sumbu({
  x = 40,
  y = 20,
  l = 300,
  t = 180,
  xMin = 0,
  xMaks = 10,
  yMin = 0,
  yMaks = 10,
  labelX = "",
  labelY = "",
  pakaiKisi = false,
  /* Bidang koordinat bertanda negatif menggambar sumbunya sendiri melalui
     titik nol, dan sumbu tepi bawaan di sini menjadi garis tambahan yang tak
     bermakna — hasilnya empat sumbu pada satu bidang. Pemanggil semacam itu
     mematikannya lewat pilihan ini. */
  tanpaSumbuTepi = false,
}) {
  const px = (v) => x + ((v - xMin) / (xMaks - xMin || 1)) * l;
  const py = (v) => y + t - ((v - yMin) / (yMaks - yMin || 1)) * t;

  const unsur = [
    ...(pakaiKisi ? kisi(x, y, l, t) : []),
    tanpaSumbuTepi ? null : panah(x, y + t, x + l + 10, y + t, { warna: WARNA.garis, tebal: 1 }),
    tanpaSumbuTepi ? null : panah(x, y + t, x, y - 10, { warna: WARNA.garis, tebal: 1 }),
    /* Nama sumbu datar ditaruh DI BAWAH ujung sumbunya dan rata kanan. Kalau
       ditaruh sesudah kepala panah seperti semula, nama yang agak panjang
       menyembul keluar kanvas dan terpotong di kertas. */
    labelX ? teks(x + l + 8, y + t + 24, labelX, { ukuran: 9, rata: "kanan", warna: WARNA.redup }) : null,
    /* Nama sumbu tegak ditulis TEGAK di sisi kiri. Mendatar ia butuh lebar yang
       tidak dimiliki kanvas — "jumlah individu" saja sudah melewati tepi kiri. */
    labelY
      ? teksTegak(Math.max(9, x - 32), y + t / 2, labelY, { ukuran: 9, warna: WARNA.redup })
      : null,
  ].filter(Boolean);

  return { unsur, px, py };
}

/**
 * Bungkus daftar unsur menjadi satu gambar.
 * `lebar` dan `tinggi` adalah ukuran kanvasnya dalam satuan lokal.
 */
export function gambar(lebar, tinggi, unsur, { judul = null } = {}) {
  return { lebar, tinggi, judul, unsur: unsur.flat(Infinity).filter(Boolean) };
}
