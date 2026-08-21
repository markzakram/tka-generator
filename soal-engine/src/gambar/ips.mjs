import {
  WARNA, gambar, garis, panah, kotak, lingkaran, jalur, poligon, teks, sumbu,
  bungkusTeks, ukurTeks, jepitTengah, teksAlas, teksTegak, arsiranKotak,
} from "./bentuk.mjs";

/**
 * Diagram Geografi, Ekonomi, Sosiologi, dan Sejarah.
 *
 * Kelompok ini dulu sama sekali tidak bergambar, padahal Geografi justru mata
 * pelajaran dengan gambar terbanyak pada bank soal asli — 10 dari 30 soalnya.
 */

/* ══ Geografi ═════════════════════════════════════════════════════════════ */

/** Peta kontur beserta dua titik yang diukur. */
export function kontur({ selisihKontur, interval, tinggiDasar = 100 }) {
  const W = 400;
  const H = 224;
  const kiri = 42;
  const jarak = (W - 2 * kiri) / (selisihKontur + 1);
  const unsur = [kotak(20, 18, W - 40, H - 48, { isian: WARNA.putih, garis: WARNA.redup })];

  for (let i = 0; i <= selisihKontur; i++) {
    const x = kiri + i * jarak;
    const titik = [];
    for (let t = 0; t <= 24; t++) {
      const u = t / 24;
      titik.push([x + Math.sin(u * Math.PI) * 14, 30 + u * (H - 78)]);
    }
    unsur.push(
      jalur(titik, { warna: WARNA.redup, tebal: 0.9 }),
      teks(x + 16, 26, `${tinggiDasar + i * interval} m`, { ukuran: 7.5, warna: WARNA.redup }),
    );
  }

  const xA = kiri;
  const xB = kiri + selisihKontur * jarak;
  const y = 30 + 0.5 * (H - 78);
  unsur.push(
    garis(xA, y, xB, y, { warna: WARNA.merah, tebal: 1.3, putus: true }),
    lingkaran(xA, y, 4, { isian: WARNA.merah, garis: WARNA.merah }),
    lingkaran(xB, y, 4, { isian: WARNA.merah, garis: WARNA.merah }),
    teks(xA, y - 10, "A", { rata: "tengah", ukuran: 9, tebal: true }),
    teks(xB, y - 10, "B", { rata: "tengah", ukuran: 9, tebal: true }),
  );
  return gambar(W, H, unsur);
}

/** Batang skala peta beserta jarak yang diukur. */
export function skalaPeta({ penyebut, jarakPetaCm, labelObjek = "jalan" }) {
  const W = 400;
  const satuan = 46;
  const y = 118;
  const kiri = 40;
  /* Panjang objek di gambar dibatasi tepi kanvas. Angka jarak yang dibaca siswa
     tetap yang tertulis pada labelnya, jadi memendekkan garisnya tidak mengubah
     jawaban — sedangkan membiarkannya menembus tepi membuat ujungnya hilang. */
  const ujungObjek = Math.min(kiri + jarakPetaCm * 18, W - 12);

  const unsur = [
    // Batang skala hitam-putih berselang, seperti pada peta sungguhan.
    ...Array.from({ length: 4 }, (_, i) =>
      kotak(kiri + i * satuan, y, satuan, 12, {
        isian: i % 2 ? WARNA.putih : WARNA.garis, garis: WARNA.garis, tebal: 0.8,
      })),
    ...Array.from({ length: 5 }, (_, i) =>
      teks(kiri + i * satuan, y + 26, `${(i * penyebut) / 100000} km`, {
        rata: "tengah", ukuran: 7.5, warna: WARNA.redup,
      })),
    teks(kiri, y - 12, `Skala 1 : ${penyebut.toLocaleString("id-ID")}`, { ukuran: 9, tebal: true }),

    // Objek yang diukur, digambar di atas batang skalanya.
    garis(kiri, 62, ujungObjek, 62, { warna: WARNA.aksen, tebal: 2.4 }),
    lingkaran(kiri, 62, 4, { isian: WARNA.aksen, garis: WARNA.aksen }),
    lingkaran(ujungObjek, 62, 4, { isian: WARNA.aksen, garis: WARNA.aksen }),
    teks((kiri + ujungObjek) / 2, 52, `${labelObjek} — ${jarakPetaCm} cm di peta`, {
      rata: "tengah", ukuran: 8.5, warna: WARNA.aksen,
    }),
  ];
  return gambar(W, 168, unsur);
}

/** Piramida penduduk sederhana, laki-laki di kiri dan perempuan di kanan. */
export function piramidaPenduduk({ kelompok }) {
  const W = 400;
  const tengah = W / 2;
  const tinggiBaris = 20;
  const atas = 34;
  const maks = Math.max(...kelompok.flatMap((k) => [k.pria, k.wanita])) || 1;
  const skala = 130 / maks;

  const unsur = [
    teks(tengah - 100, 22, "Laki-laki", { rata: "tengah", ukuran: 9, warna: WARNA.aksen }),
    teks(tengah + 100, 22, "Perempuan", { rata: "tengah", ukuran: 9, warna: WARNA.merah }),
  ];
  for (const [i, k] of kelompok.entries()) {
    const y = atas + i * tinggiBaris;
    unsur.push(
      kotak(tengah - 22 - k.pria * skala, y, k.pria * skala, tinggiBaris - 4, {
        isian: WARNA.isian, garis: WARNA.aksen, tebal: 0.8,
      }),
      kotak(tengah + 22, y, k.wanita * skala, tinggiBaris - 4, {
        isian: WARNA.isianKedua, garis: WARNA.merah, tebal: 0.8,
      }),
      teks(tengah, y + tinggiBaris - 8, k.usia, { rata: "tengah", ukuran: 7.5, warna: WARNA.redup }),
    );
  }
  return gambar(W, atas + kelompok.length * tinggiBaris + 20, unsur);
}

/* ══ Ekonomi ══════════════════════════════════════════════════════════════ */

/** Kurva permintaan dan penawaran beserta titik keseimbangannya. */
export function keseimbanganPasar({ labelHarga, labelJumlah, geser = null }) {
  const { unsur, px, py } = sumbu({
    x: 54, y: 24, l: 280, t: 176, xMin: 0, xMaks: 10, yMin: 0, yMaks: 10,
    labelX: "Q", labelY: "P", pakaiKisi: true,
  });

  const tambahan = [];
  if (geser === "permintaan") {
    tambahan.push(
      jalur([[px(2.4), py(9)], [px(9.4), py(2)]], { warna: WARNA.merah, tebal: 1.4, putus: true }),
      teks(px(9.4) + 4, py(2), "D₂", { ukuran: 9, warna: WARNA.merah }),
    );
  }

  return gambar(376, 244, [
    unsur,
    jalur([[px(1), py(9)], [px(8), py(2)]], { warna: WARNA.merah, tebal: 1.5 }),
    jalur([[px(1), py(2)], [px(8), py(9)]], { warna: WARNA.aksen, tebal: 1.5 }),
    tambahan,
    teks(px(8) + 4, py(2), "D", { ukuran: 9, warna: WARNA.merah }),
    teks(px(8) + 4, py(9), "S", { ukuran: 9, warna: WARNA.aksen }),
    garis(px(0), py(5.5), px(4.5), py(5.5), { warna: WARNA.redup, tebal: 0.8, putus: true }),
    garis(px(4.5), py(0), px(4.5), py(5.5), { warna: WARNA.redup, tebal: 0.8, putus: true }),
    lingkaran(px(4.5), py(5.5), 4, { isian: WARNA.hijau, garis: WARNA.hijau }),
    // Beralas putih: penanda titik keseimbangan duduk tepat di persilangan
    // kedua kurva, dan tanpa alas kurvanya menembus hurufnya.
    ...teksAlas(px(4.5) + 8, py(5.5) - 6, "E", { ukuran: 9.5, tebal: true, warna: WARNA.hijau }),
    teks(px(0) - 6, py(5.5) + 4, labelHarga, { rata: "kanan", ukuran: 8.5 }),
    teks(px(4.5), py(0) + 14, labelJumlah, { rata: "tengah", ukuran: 8.5 }),
  ]);
}

/** Diagram alur ekonomi dua sektor. */
/**
 * Diagram alur kegiatan ekonomi dua sektor.
 *
 * Dua arus digambar terpisah, karena keduanyalah yang paling sering tertukar:
 * arus BARANG mengalir berlawanan dengan arus UANG. Faktor produksi berjalan
 * dari rumah tangga ke perusahaan, sedangkan balas jasanya — sewa, upah,
 * bunga, laba — berjalan kembali ke arah sebaliknya.
 *
 * Karena itu arah panahnya ikut berubah menurut arus yang digambar. Menggambar
 * kedua arus dengan panah searah akan mengajarkan kekeliruan yang justru
 * hendak diuji.
 */
export function alurEkonomi({
  arus = "barang",
  pelakuKiri = "Rumah tangga konsumen",
  pelakuKanan = "Rumah tangga produsen",
} = {}) {
  const W = 400;
  const H = 224;
  const kotakL = 130;
  const kotakT = 52;
  const kiri = 20;
  const kanan = W - kiri - kotakL;
  const y = 86;
  const atasArus = 36;
  const bawahArus = H - 38;

  const uang = arus === "uang";
  /* Nama arusnya ditulis persis seperti pada opsi jawaban. Pemeriksa menyusun
     ulang kalimat kuncinya dari label ini, jadi selisih satu kata saja —
     "bunga, laba" lawan "bunga, dan laba" — akan dilaporkan sebagai kunci
     yang tidak cocok padahal keduanya bermaksud sama. */
  const labelAtas = uang ? "sewa, upah, bunga, dan laba" : "faktor produksi";
  const labelBawah = uang ? "belanja barang dan jasa" : "barang dan jasa";
  // Arus uang berjalan berlawanan arah dengan arus barang.
  const atasKeKanan = !uang;
  const bawahKeKanan = uang;

  const namaKiri = bungkusTeks(pelakuKiri, kotakL - 10, 9.5, { tebal: true });
  const namaKanan = bungkusTeks(pelakuKanan, kotakL - 10, 9.5, { tebal: true });
  const tulisNama = (x, baris) =>
    baris.map((b, i) =>
      teks(x + kotakL / 2, y + kotakT / 2 + 4 - ((baris.length - 1) * 11) / 2 + i * 11, b, {
        rata: "tengah", ukuran: 9.5, tebal: true,
      }),
    );

  /**
   * Satu arus digambar sebagai jalur bersiku yang UTUH: keluar tegak lurus
   * dari tepi kotak, mendatar di atas atau di bawah kedua kotak, lalu masuk
   * tegak lurus ke kotak tujuan — dan ruas terakhirnya berupa panah, sehingga
   * mata panahnya menyatu dengan jalurnya.
   *
   * Semula jalurnya digambar sebagai ketupat dengan panah terpisah yang
   * menyilang di tengahnya. Bentuk itu lolos seluruh pemeriksaan angka —
   * tidak ada yang keluar kanvas, tidak ada label bertindih — tetapi sebagai
   * bagan alur ia tidak terbaca sama sekali: mata panahnya melayang lepas dan
   * dua garis bersilangan tanpa alasan.
   */
  const jalurArus = (dariKiri, yTepi, yMendatar) => {
    const xKeluar = dariKiri ? kiri + kotakL * 0.62 : kanan + kotakL * 0.62;
    const xMasuk = dariKiri ? kanan + kotakL * 0.38 : kiri + kotakL * 0.38;
    const gaya = { warna: WARNA.garis, tebal: 1.2 };
    return [
      jalur([[xKeluar, yTepi], [xKeluar, yMendatar], [xMasuk, yMendatar]], gaya),
      panah(xMasuk, yMendatar, xMasuk, yTepi, gaya),
    ];
  };

  return gambar(W, H, [
    // Arus digambar lebih dahulu agar kotaknya menutupi ujung jalur, bukan sebaliknya.
    ...jalurArus(atasKeKanan, y, atasArus),
    ...jalurArus(bawahKeKanan, y + kotakT, bawahArus),

    kotak(kiri, y, kotakL, kotakT, { isian: WARNA.isian, garis: WARNA.aksen, tebal: 1.1 }),
    ...tulisNama(kiri, namaKiri),
    kotak(kanan, y, kotakL, kotakT, { isian: WARNA.isianKedua, garis: WARNA.merah, tebal: 1.1 }),
    ...tulisNama(kanan, namaKanan),

    // Nama arus ditaruh di luar jalurnya, bukan menimpanya.
    teks(W / 2, atasArus - 8, labelAtas, { rata: "tengah", ukuran: 8.5, warna: WARNA.redup }),
    teks(W / 2, bawahArus + 15, labelBawah, { rata: "tengah", ukuran: 8.5, warna: WARNA.redup }),
  ]);
}

/* ══ Sosiologi ════════════════════════════════════════════════════════════ */

/** Piramida stratifikasi sosial. */
export function stratifikasi({ lapisan }) {
  const W = 380;
  const puncakY = 30;
  const dasarY = 200;
  const tinggi = (dasarY - puncakY) / lapisan.length;
  const tengah = 150;
  const lebarDasar = 230;

  const unsur = [];
  for (const [i, l] of lapisan.entries()) {
    const yAtas = puncakY + i * tinggi;
    const yBawah = yAtas + tinggi;
    const lAtas = (lebarDasar * i) / lapisan.length;
    const lBawah = (lebarDasar * (i + 1)) / lapisan.length;
    unsur.push(
      poligon(
        [
          [tengah - lAtas / 2, yAtas], [tengah + lAtas / 2, yAtas],
          [tengah + lBawah / 2, yBawah], [tengah - lBawah / 2, yBawah],
        ],
        { isian: [0.88 - i * 0.04, 0.92 - i * 0.03, 0.98 - i * 0.02], garis: WARNA.garis, tebal: 1 },
      ),
      teks(tengah, yAtas + tinggi / 2 + 4, l.nama, { rata: "tengah", ukuran: 9, tebal: true }),
    );
    /* Keterangan lapisan — biasanya berapa persen penduduknya — ditulis di sisi
       kanan piramida dan dicetak tebal, karena angka inilah yang dibaca soal.
       Label tipis dipakai untuk hal lain, dan pemeriksa membedakan keduanya. */
    if (l.keterangan) {
      unsur.push(
        teks(tengah + lebarDasar / 2 + 14, yAtas + tinggi / 2 + 4, l.keterangan, {
          ukuran: 8, tebal: true, warna: WARNA.garis,
        }),
      );
    }
  }
  return gambar(W, dasarY + 24, unsur);
}

/* ══ Sejarah ══════════════════════════════════════════════════════════════ */

/**
 * Garis waktu peristiwa.
 *
 * Bagian tersulitnya bukan menggambar garisnya, melainkan menata namanya. Nama
 * peristiwa sejarah panjang-panjang — "Pengunduran diri Presiden Soeharto"
 * sendirian sudah 121 satuan pada kanvas selebar 420 — sedangkan tahunnya bisa
 * berdempetan sehingga penandanya hanya terpaut beberapa satuan.
 *
 * Karena itu penataannya tiga langkah: nama dipenggal dua baris, titik
 * tengahnya dijepit agar tidak keluar kanvas, lalu nama yang masih bertabrakan
 * didorong ke lapis yang lebih jauh dari garisnya. Garis penunjuknya
 * memanjang mengikuti lapis, sehingga nama yang bergeser tetap jelas miliknya.
 */
export function garisWaktu({ peristiwa }) {
  const W = 420;
  const kiri = 40;
  const kanan = W - 40;
  const y = 104;
  const tahun = peristiwa.map((p) => p.tahun);
  const min = Math.min(...tahun);
  const maks = Math.max(...tahun);
  const px = (t) => kiri + ((t - min) / (maks - min || 1)) * (kanan - kiri);

  const UK = 7.5;
  const TINGGI_BARIS = 10;
  const JARAK_LAPIS = 4;

  /* Tata dulu, gambar belakangan — tinggi kanvasnya baru diketahui setelah
     tahu berapa lapis yang terpakai. */
  const tataan = [];
  const tepiKanan = { atas: [], bawah: [] }; // tepi kanan nama terakhir per lapis
  for (const [i, p] of peristiwa.entries()) {
    const sisi = i % 2 === 0 ? "atas" : "bawah";
    const baris = bungkusTeks(p.nama, 132, UK);
    const lebar = Math.max(...baris.map((b) => ukurTeks(b, UK)));
    const x = jepitTengah(px(p.tahun), lebar, W);

    // Turun selapis demi selapis sampai menemukan yang masih longgar.
    let lapis = 0;
    while (tepiKanan[sisi][lapis] != null && x - lebar / 2 < tepiKanan[sisi][lapis] + 6) lapis++;
    tepiKanan[sisi][lapis] = x + lebar / 2;

    tataan.push({ p, sisi, baris, x, lapis });
  }

  const tinggiLapis = 2 * TINGGI_BARIS + JARAK_LAPIS;

  /* Ruang yang dibutuhkan dihitung dari nama yang paling menjulur, bukan dari
     lapis terdalam saja: nama dua baris pada lapis nol menjulur lebih jauh
     daripada nama satu baris pada lapis satu. */
  const ruang = { atas: 46, bawah: 58 };
  for (const t of tataan) {
    const dalam = 40 + t.lapis * tinggiLapis + (t.baris.length - 1) * TINGGI_BARIS;
    ruang[t.sisi] = Math.max(ruang[t.sisi], dalam + (t.sisi === "atas" ? 8 : 16));
  }

  const unsur = [panah(kiri - 14, y, kanan + 14, y, { warna: WARNA.garis, tebal: 1.2 })];
  for (const { p, sisi, baris, x, lapis } of tataan) {
    const atas = sisi === "atas";
    const arah = atas ? -1 : 1;
    // Pangkal nama: sesudah tahunnya, digeser sejauh lapisnya.
    const pangkal = y + arah * (40 + lapis * tinggiLapis);
    const ujungPenunjuk = y + arah * (22 + lapis * tinggiLapis);

    unsur.push(
      garis(px(p.tahun), y, px(p.tahun), ujungPenunjuk, { warna: WARNA.redup, tebal: 0.9 }),
      lingkaran(px(p.tahun), y, 4, { isian: WARNA.aksen, garis: WARNA.aksen }),
      teks(px(p.tahun), y + arah * (28 + lapis * tinggiLapis) + (atas ? 0 : 6), String(p.tahun), {
        rata: "tengah", ukuran: 9, tebal: true,
      }),
      ...baris.map((b, j) =>
        teks(
          x,
          atas ? pangkal - (baris.length - 1 - j) * TINGGI_BARIS : pangkal + 6 + j * TINGGI_BARIS,
          b,
          { rata: "tengah", ukuran: UK, warna: WARNA.redup },
        ),
      ),
    );
  }

  // Seluruh gambar digeser agar sisi atasnya tidak terpotong.
  const geser = ruang.atas - y;
  if (geser !== 0) {
    for (const u of unsur) {
      if (u.y != null) u.y += geser;
      if (u.y1 != null) u.y1 += geser;
      if (u.y2 != null) u.y2 += geser;
      if (u.cy != null) u.cy += geser;
    }
  }
  return gambar(W, y + geser + ruang.bawah, unsur);
}

/* ══ Tambahan ═════════════════════════════════════════════════════════════ */

/**
 * Profil lapisan tanah.
 *
 * Tiap lapisan dibedakan oleh POLA arsiran, bukan warna — pada naskah cetak
 * hitam putih, warna yang berbeda menjadi kelabu yang sama. Tebal tiap lapisan
 * pada gambar sebanding dengan angka kedalamannya, sehingga siswa yang
 * mengukur gambarnya sampai pada jawaban yang sama dengan siswa yang membaca
 * angkanya.
 */
export function lapisanTanah({ lapisan, judul = "Profil lapisan tanah" }) {
  const W = 420;
  const x0 = 40;
  const lebar = 190;
  const y0 = 40;
  const tinggiTotal = 200;

  const total = lapisan.reduce((a, l) => a + l.tebal, 0) || 1;
  const isi = [teks(W / 2, 20, judul, { rata: "tengah", ukuran: 10, tebal: true })];

  let y = y0;
  let kedalaman = 0;
  for (const [i, l] of lapisan.entries()) {
    const t = (l.tebal / total) * tinggiTotal;
    isi.push(
      kotak(x0, y, lebar, t, { isian: WARNA.putih, garis: WARNA.garis, tebal: 1 }),
      ...arsiranKotak(x0, y, lebar, t, { sudut: l.arsir ?? 45, jarak: 7, tebal: 0.55 }),
    );

    /* Lapisan serasah kadang hanya beberapa sentimeter dari total dua meter,
       sehingga pitanya lebih tipis daripada tinggi hurufnya sendiri. Nama
       lapisan yang tipis begitu ditaruh di luar kotak, bersama keterangan
       tebalnya — dipaksakan di dalam, ia meluber ke pita tetangganya. */
    const muat = t >= 14;
    isi.push(
      ...(muat
        ? [
            // Beralas, sebab nama lapisan berdiri tepat di atas arsirannya.
            ...teksAlas(x0 + lebar / 2, y + t / 2 + 3, l.nama, {
              rata: "tengah", ukuran: 8.5, tebal: true,
            }),
            ...teksAlas(x0 + lebar + 14, y + t / 2 + 3, `tebal ${l.tebal} cm`, {
              ukuran: 8, warna: WARNA.redup,
            }),
          ]
        : [
            garis(x0 + lebar, y + t / 2, x0 + lebar + 10, y + t / 2, {
              warna: WARNA.redup, tebal: 0.7,
            }),
            ...teksAlas(x0 + lebar + 14, y + t / 2 + 3, `${l.nama} — tebal ${l.tebal} cm`, {
              ukuran: 8, tebal: true, warna: WARNA.garis,
            }),
          ]),
    );
    // Penanda kedalaman kumulatif di sisi kiri.
    kedalaman += l.tebal;
    y += t;
    isi.push(
      garis(x0 - 6, y, x0, y, { warna: WARNA.redup, tebal: 0.8 }),
      teks(x0 - 9, y + 3, `${kedalaman}`, { rata: "kanan", ukuran: 7.5, warna: WARNA.redup }),
    );
    if (i === lapisan.length - 1) {
      isi.push(teksTegak(16, y0 + tinggiTotal / 2, "kedalaman (cm)", { ukuran: 8, warna: WARNA.redup }));
    }
  }

  return gambar(W, y0 + tinggiTotal + 24, isi);
}

/**
 * Jaringan interaksi sosial.
 *
 * Simpul disusun melingkar, dan garis di antaranya menyatakan hubungan
 * timbal balik. Yang dibaca soal adalah BANYAKNYA hubungan tiap orang, dan itu
 * hanya bisa diperoleh dengan menelusuri garisnya satu per satu — bukan dari
 * letak simpulnya.
 */
export function jaringanInteraksi({ orang, hubungan, judul = "Jaringan interaksi warga" }) {
  const W = 420;
  const cx = 200;
  const cy = 150;
  const r = 96;

  const letak = new Map();
  orang.forEach((nama, i) => {
    const d = (i / orang.length) * 2 * Math.PI - Math.PI / 2;
    letak.set(nama, { x: cx + r * Math.cos(d), y: cy + r * Math.sin(d), d });
  });

  const isi = [teks(W / 2, 20, judul, { rata: "tengah", ukuran: 10, tebal: true })];

  // Garis hubungan digambar lebih dahulu agar tidak menimpa simpulnya.
  for (const [a, b] of hubungan) {
    const p = letak.get(a);
    const q = letak.get(b);
    if (!p || !q) continue;
    isi.push(garis(p.x, p.y, q.x, q.y, { warna: WARNA.redup, tebal: 1 }));
  }

  for (const [nama, p] of letak) {
    /* Nama ditaruh di luar lingkaran, menjauh dari pusat, sehingga tidak
       pernah jatuh di atas garis hubungan yang semuanya menuju ke dalam. */
    const jauh = 20;
    const lx = cx + (r + jauh) * Math.cos(p.d);
    const ly = cy + (r + jauh) * Math.sin(p.d);
    isi.push(
      lingkaran(p.x, p.y, 13, { isian: WARNA.isian, garis: WARNA.garis, tebal: 1.2 }),
      teks(p.x, p.y + 3, nama.slice(0, 2), { rata: "tengah", ukuran: 8, tebal: true }),
      teks(jepitTengah(lx, ukurTeks(nama, 8), W), ly + 3, nama, {
        rata: "tengah", ukuran: 8, warna: WARNA.redup,
      }),
    );
  }

  return gambar(W, 300, isi);
}

export const IPS = [
  { id: "geo-lapisan-tanah", nama: "Profil lapisan tanah", mapel: "Geografi", buat: lapisanTanah,
    contoh: { lapisan: [
      { nama: "Serasah", tebal: 8, arsir: 0 },
      { nama: "Tanah atas", tebal: 26, arsir: 45 },
      { nama: "Tanah bawah", tebal: 45, arsir: -45 },
      { nama: "Batuan induk", tebal: 60, arsir: 90 },
    ] } },
  { id: "sos-jaringan", nama: "Jaringan interaksi sosial", mapel: "Sosiologi", buat: jaringanInteraksi,
    contoh: { orang: ["Andi", "Bayu", "Citra", "Dewi", "Eka", "Fajar"],
      hubungan: [["Andi", "Bayu"], ["Andi", "Citra"], ["Andi", "Dewi"], ["Bayu", "Citra"],
        ["Citra", "Eka"], ["Dewi", "Fajar"], ["Eka", "Fajar"]] } },

  { id: "geo-kontur", nama: "Peta kontur", mapel: "Geografi", buat: kontur,
    contoh: { selisihKontur: 5, interval: 25 } },
  { id: "geo-skala", nama: "Batang skala peta", mapel: "Geografi", buat: skalaPeta,
    contoh: { penyebut: 500000, jarakPetaCm: 8, labelObjek: "jalan utama" } },
  { id: "geo-piramida", nama: "Piramida penduduk", mapel: "Geografi", buat: piramidaPenduduk,
    contoh: { kelompok: [
      { usia: "65+", pria: 12, wanita: 15 },
      { usia: "45-64", pria: 34, wanita: 36 },
      { usia: "25-44", pria: 58, wanita: 57 },
      { usia: "15-24", pria: 72, wanita: 70 },
      { usia: "0-14", pria: 88, wanita: 86 },
    ] } },

  { id: "eko-keseimbangan", nama: "Kurva keseimbangan pasar", mapel: "Ekonomi", buat: keseimbanganPasar,
    contoh: { labelHarga: "Pₑ", labelJumlah: "Qₑ" } },
  { id: "eko-pergeseran", nama: "Pergeseran kurva permintaan", mapel: "Ekonomi", buat: keseimbanganPasar,
    contoh: { labelHarga: "Pₑ", labelJumlah: "Qₑ", geser: "permintaan" } },
  { id: "eko-alur", nama: "Diagram alur ekonomi", mapel: "Ekonomi", buat: alurEkonomi, contoh: {} },

  { id: "sos-stratifikasi", nama: "Piramida stratifikasi sosial", mapel: "Sosiologi", buat: stratifikasi,
    contoh: { lapisan: [
      { nama: "Lapisan atas", keterangan: "5%" },
      { nama: "Lapisan menengah", keterangan: "30%" },
      { nama: "Lapisan bawah", keterangan: "65%" },
    ] } },

  { id: "sej-garis-waktu", nama: "Garis waktu peristiwa", mapel: "Sejarah", buat: garisWaktu,
    contoh: { peristiwa: [
      { tahun: 1908, nama: "Budi Utomo" },
      { tahun: 1928, nama: "Sumpah Pemuda" },
      { tahun: 1945, nama: "Proklamasi" },
      { tahun: 1949, nama: "KMB" },
    ] } },
];
