import {
  WARNA, gambar, garis, panah, kotak, lingkaran, jalur, poligon, teks, busur,
  arsiran, arsiranKotak, legenda, ikon, bungkusTeks, ukurTeks, jepitTengah,
} from "./bentuk.mjs";

/**
 * Bagan pengganti soal berfoto.
 *
 * Dari 49 gambar pada bank soal asli, 7 di antaranya foto: citra satelit, peta
 * ketahanan pangan dari situs pemerintah, foto uji laboratorium, dan gambar
 * sel dari kamus biologi. Tidak ada mesin aturan yang bisa membuat foto, dan
 * menirunya pun tidak seharusnya — gambar itu milik pihak lain.
 *
 * Berkas ini menempuh jalan ketiga: soalnya dirancang ulang supaya cukup
 * dengan bagan skematik buatan mesin.
 *
 * YANG BERUBAH, dan harus disebut apa adanya. Membaca citra satelit sungguhan
 * tidak sama dengan membaca bagan. Pada citra, siswa harus mengenali objek dari
 * rupa yang samar dan tidak beraturan; pada bagan, batas-batasnya sudah
 * digariskan oleh yang menggambar. Kemampuan yang diuji karena itu menjadi
 * lebih sempit: menafsirkan lambang, bukan mengenali wujud.
 *
 * Yang TIDAK berubah: pokok bahasannya, tingkat kognitifnya, dan bahwa
 * jawabannya tetap harus diambil dari gambar — bukan dari hafalan.
 */

/* ══ Geografi: peta tata guna lahan ═══════════════════════════════════════ */

/**
 * Peta tata guna lahan berzona.
 *
 * Pengganti peta tematik berfoto. Tiap zona dibedakan oleh ARSIRAN, bukan
 * warna, sebab naskahnya dicetak hitam putih — dua zona berwarna beda akan
 * menjadi dua zona kelabu yang sama persis.
 *
 * Luas zona pada gambar dibuat sebanding dengan luas yang tertulis di
 * legendanya, dengan cara membagi bidang peta menurut perbandingan luasnya.
 * Peta yang gambarnya tidak sebanding dengan angkanya akan menyesatkan siswa
 * yang justru membaca dengan cermat.
 */
export function petaTataGuna({ zona, judul = "Peta tata guna lahan" }) {
  const W = 420;
  const x0 = 22;
  const y0 = 34;
  const lebarPeta = 232;
  const tinggiPeta = 168;

  const total = zona.reduce((a, z) => a + z.luas, 0) || 1;
  const isi = [
    teks(W / 2, 18, judul, { rata: "tengah", ukuran: 10, tebal: true }),
    kotak(x0, y0, lebarPeta, tinggiPeta, { garis: WARNA.garis, tebal: 1.2 }),
  ];

  /* Bidang peta dibelah dua tegak lurus lebih dahulu, lalu tiap belahan
     dibagi mendatar. Cara ini menjaga perbandingan luasnya tetap tepat
     sekaligus menghasilkan petak yang bentuknya tidak seragam. */
  const separuh = Math.ceil(zona.length / 2);
  const kiriZona = zona.slice(0, separuh);
  const kananZona = zona.slice(separuh);
  const luasKiri = kiriZona.reduce((a, z) => a + z.luas, 0);
  const lebarKiri = (luasKiri / total) * lebarPeta;

  const gambarKolom = (daftar, x, lebar) => {
    const jumlah = daftar.reduce((a, z) => a + z.luas, 0) || 1;
    let y = y0;
    for (const z of daftar) {
      const t = (z.luas / jumlah) * tinggiPeta;
      const sudut = z.arsir ?? 45;
      isi.push(
        kotak(x, y, lebar, t, { isian: WARNA.putih, garis: WARNA.garis, tebal: 0.9 }),
        ...arsiranKotak(x, y, lebar, t, { sudut, jarak: 7, tebal: 0.55 }),
      );
      // Huruf penanda ditaruh di tengah petak, dengan latar putih agar terbaca.
      isi.push(
        kotak(x + lebar / 2 - 8, y + t / 2 - 8, 16, 16, { isian: WARNA.putih, garis: WARNA.garis, tebal: 0.7 }),
        teks(x + lebar / 2, y + t / 2 + 4, z.tanda, { rata: "tengah", ukuran: 9.5, tebal: true }),
      );
      y += t;
    }
  };
  gambarKolom(kiriZona, x0, lebarKiri);
  gambarKolom(kananZona, x0 + lebarKiri, lebarPeta - lebarKiri);

  // Penunjuk arah utara, penanda yang selalu ada pada peta sungguhan.
  isi.push(
    panah(x0 + lebarPeta - 16, y0 + 26, x0 + lebarPeta - 16, y0 + 8, { warna: WARNA.garis, tebal: 1.1 }),
    teks(x0 + lebarPeta - 16, y0 + 36, "U", { rata: "tengah", ukuran: 8, tebal: true }),
  );

  isi.push(
    ...legenda(
      x0 + lebarPeta + 16,
      y0 + 14,
      zona.map((z) => ({
        label: `${z.tanda} — ${z.nama}: ${z.luas.toLocaleString("id-ID")} ha`,
        isian: WARNA.putih,
        arsir: z.arsir ?? 45,
      })),
      { jarakBaris: 17, ukuran: 8 },
    ),
  );

  return gambar(W, y0 + tinggiPeta + 18, isi);
}

/* ══ Biologi: sel saraf ═══════════════════════════════════════════════════ */

/**
 * Bagan sel saraf beserta arah jalannya impuls.
 *
 * Pengganti ilustrasi sel saraf yang pada bank aslinya diambil dari kamus
 * biologi berbahasa Inggris. Yang dipertahankan adalah pokok yang diuji:
 * impuls berjalan satu arah, dari dendrit menuju terminal akson.
 */
export function selSaraf({ tandaiBagian = null, tampilkanArah = true }) {
  const W = 420;
  const H = 176;
  const cx = 96;
  const cy = 86;
  const rBadan = 22;

  const isi = [];

  // Dendrit: cabang-cabang pendek yang menerima rangsang.
  for (const sudut of [140, 165, 195, 220, 250]) {
    const r = (sudut * Math.PI) / 180;
    const ux = Math.cos(r);
    const uy = Math.sin(r);
    isi.push(
      garis(cx + ux * rBadan, cy + uy * rBadan, cx + ux * 52, cy + uy * 52, {
        warna: WARNA.garis, tebal: 1.2,
      }),
      garis(cx + ux * 46, cy + uy * 46, cx + ux * 62 + uy * 12, cy + uy * 62 - ux * 12, {
        warna: WARNA.garis, tebal: 0.9,
      }),
    );
  }

  isi.push(
    lingkaran(cx, cy, rBadan, { isian: WARNA.isian, garis: WARNA.garis, tebal: 1.3 }),
    lingkaran(cx, cy, 7, { isian: WARNA.samar, garis: WARNA.garis, tebal: 0.9 }),
    // Akson: satu serabut panjang menuju ke kanan.
    garis(cx + rBadan, cy, 320, cy, { warna: WARNA.garis, tebal: 1.6 }),
  );

  /* Selubung mielin digambar sebagai ruas-ruas terpisah, dan celah di
     antaranya adalah nodus Ranvier — justru celah itu yang membuat impuls
     melompat dan merambat lebih cepat. */
  for (let i = 0; i < 4; i++) {
    const x = cx + rBadan + 18 + i * 52;
    isi.push(kotak(x, cy - 9, 38, 18, { isian: WARNA.isianKedua, garis: WARNA.garis, tebal: 1 }));
  }

  /* Terminal akson: percabangan di ujung. Tiap cabang berpangkal di titik yang
     BERBEDA sepanjang ujung aksonnya. Berpangkal di satu titik yang sama,
     keempat cabangnya rapat menyatu menjadi bidang pejal yang terbaca sebagai
     mata panah besar, bukan sebagai percabangan. */
  for (const [i, dy] of [-26, -9, 9, 26].entries()) {
    const pangkal = 302 + i * 6;
    isi.push(
      garis(pangkal, cy, 352, cy + dy, { warna: WARNA.garis, tebal: 1.1 }),
      lingkaran(355, cy + dy, 4, { isian: WARNA.samar, garis: WARNA.garis, tebal: 0.9 }),
    );
  }

  const bagian = [
    { nama: "dendrit", x: 34, y: 34 },
    { nama: "badan sel", x: cx, y: 142 },
    { nama: "selubung mielin", x: 196, y: 46 },
    { nama: "nodus Ranvier", x: 268, y: 142 },
    { nama: "terminal akson", x: 366, y: 34 },
  ];
  for (const b of bagian) {
    const tebal = tandaiBagian === b.nama;
    isi.push(
      teks(jepitTengah(b.x, ukurTeks(b.nama, 8, tebal), W), b.y, b.nama, {
        rata: "tengah", ukuran: 8, tebal, warna: tebal ? WARNA.merah : WARNA.redup,
      }),
    );
  }
  // Garis penunjuk dari label ke bagian yang ditunjuknya.
  isi.push(
    garis(48, 40, 62, 62, { warna: WARNA.samar, tebal: 0.7 }),
    garis(cx, 134, cx, cy + rBadan + 2, { warna: WARNA.samar, tebal: 0.7 }),
    garis(196, 52, 196, cy - 11, { warna: WARNA.samar, tebal: 0.7 }),
    garis(268, 134, 254, cy + 8, { warna: WARNA.samar, tebal: 0.7 }),
    garis(360, 40, 348, cy - 22, { warna: WARNA.samar, tebal: 0.7 }),
  );

  if (tampilkanArah) {
    isi.push(
      panah(70, 164, 340, 164, { warna: WARNA.aksen, tebal: 1.3 }),
      teks(205, 160, "arah jalannya impuls", { rata: "tengah", ukuran: 8, warna: WARNA.aksen }),
    );
  }

  return gambar(W, H, isi);
}

/* ══ Fisika: tuas ═════════════════════════════════════════════════════════ */

/**
 * Bagan tuas beserta letak titik tumpunya.
 *
 * Pengganti foto alat peraga. Sebuah tuas dapat digambar utuh dengan garis —
 * batang, tumpu, beban, dan kuasa — dan angkanya seluruhnya tertulis, sehingga
 * kuncinya tetap dapat dihitung ulang dari gambarnya.
 */
export function tuas({ lenganBeban, lenganKuasa, labelBeban, labelKuasa }) {
  const W = 420;
  const H = 190;
  const yBatang = 96;
  const skala = Math.min(1, 300 / (lenganBeban + lenganKuasa));
  const panjangBeban = lenganBeban * skala;
  const panjangKuasa = lenganKuasa * skala;
  const xTumpu = 60 + panjangBeban;
  const xBeban = xTumpu - panjangBeban;
  const xKuasa = xTumpu + panjangKuasa;

  /* Kedua keterangan lengan dipusatkan pada tandanya masing-masing. Bila lengan
     bebannya pendek — dan itu justru keadaan yang paling sering dipakai soal —
     keterangannya melebar melewati titik tumpu dan menimpa keterangan lengan
     kuasa. Karena itu yang pendek diturunkan satu baris bila keduanya
     bertabrakan. */
  const labelBebanTeks = `lengan beban ${lenganBeban} cm`;
  const labelKuasaTeks = `lengan kuasa ${lenganKuasa} cm`;
  const kananBeban = (xBeban + xTumpu) / 2 + ukurTeks(labelBebanTeks, 8, true) / 2;
  const kiriKuasa = (xTumpu + xKuasa) / 2 - ukurTeks(labelKuasaTeks, 8, true) / 2;
  const turunkanLabel = kananBeban > kiriKuasa - 4 ? 13 : 0;

  return gambar(W, H, [
    garis(40, yBatang, xKuasa + 20, yBatang, { warna: WARNA.garis, tebal: 3 }),

    // Titik tumpu: segitiga yang menopang batangnya.
    poligon(
      [[xTumpu - 14, yBatang + 26], [xTumpu + 14, yBatang + 26], [xTumpu, yBatang + 2]],
      { isian: WARNA.isian, garis: WARNA.garis, tebal: 1.2 },
    ),
    teks(xTumpu, yBatang + 40, "titik tumpu", { rata: "tengah", ukuran: 8, warna: WARNA.redup }),

    // Beban menekan ke bawah, kuasa ditarik ke bawah pula pada tuas jenis satu.
    kotak(xBeban - 15, yBatang - 30, 30, 26, { isian: WARNA.samar, garis: WARNA.garis, tebal: 1 }),
    teks(xBeban, yBatang - 38, labelBeban, { rata: "tengah", ukuran: 8.5, tebal: true }),
    panah(xKuasa, yBatang - 34, xKuasa, yBatang - 4, { warna: WARNA.merah, tebal: 1.4 }),
    teks(xKuasa, yBatang - 40, labelKuasa, { rata: "tengah", ukuran: 8.5, tebal: true, warna: WARNA.merah }),

    // Panjang kedua lengan, diukur dari titik tumpunya.
    garis(xBeban, yBatang + 56, xTumpu, yBatang + 56, { warna: WARNA.redup, tebal: 0.8 }),
    garis(xBeban, yBatang + 52, xBeban, yBatang + 60, { warna: WARNA.redup, tebal: 0.8 }),
    garis(xTumpu, yBatang + 52, xTumpu, yBatang + 60, { warna: WARNA.redup, tebal: 0.8 }),
    garis(xTumpu, yBatang + 56, xKuasa, yBatang + 56, { warna: WARNA.redup, tebal: 0.8 }),
    garis(xKuasa, yBatang + 52, xKuasa, yBatang + 60, { warna: WARNA.redup, tebal: 0.8 }),
    teks((xBeban + xTumpu) / 2, yBatang + 70 + turunkanLabel, `lengan beban ${lenganBeban} cm`, {
      rata: "tengah", ukuran: 8, tebal: true, warna: WARNA.redup,
    }),
    teks((xTumpu + xKuasa) / 2, yBatang + 70, `lengan kuasa ${lenganKuasa} cm`, {
      rata: "tengah", ukuran: 8, tebal: true, warna: WARNA.redup,
    }),
  ]);
}

/* ══ Sosiologi: mobilitas sosial ══════════════════════════════════════════ */

/**
 * Bagan mobilitas sosial antargenerasi.
 *
 * Pengganti foto suasana masyarakat. Tiga lapisan digambar bertingkat, lalu
 * perpindahan seseorang digambar sebagai panah di antaranya: naik, turun, atau
 * mendatar. Bentuk panahnya itulah yang menentukan jenis mobilitasnya, dan
 * itulah yang dibaca soal.
 */
export function mobilitasSosial({ perpindahan }) {
  const W = 420;
  const kiri = 30;
  const lebar = 250;
  const tinggiLapis = 44;
  const y0 = 30;
  const nama = ["Lapisan atas", "Lapisan menengah", "Lapisan bawah"];

  const yLapis = (i) => y0 + i * tinggiLapis;
  const isi = nama.flatMap((n, i) => [
    kotak(kiri, yLapis(i), lebar, tinggiLapis, {
      isian: i === 1 ? WARNA.isian : WARNA.putih, garis: WARNA.garis, tebal: 1,
    }),
    teks(kiri + 10, yLapis(i) + tinggiLapis / 2 + 4, n, { ukuran: 8.5, warna: WARNA.redup }),
  ]);

  for (const [k, p] of perpindahan.entries()) {
    const x = kiri + 110 + k * 62;
    const yAwal = yLapis(p.dari) + tinggiLapis / 2;
    const yAkhir = yLapis(p.ke) + tinggiLapis / 2;
    const mendatar = p.dari === p.ke;
    isi.push(
      mendatar
        ? panah(x - 22, yAwal, x + 22, yAkhir, { warna: WARNA.aksen, tebal: 1.5 })
        : panah(x, yAwal, x, yAkhir, { warna: WARNA.aksen, tebal: 1.5 }),
      teks(x, yLapis(2) + tinggiLapis + 16 + k * 12, `${p.nama}: ${p.keterangan}`, {
        rata: "tengah", ukuran: 8, warna: WARNA.redup,
      }),
    );
  }

  /* Nama pelaku ditaruh berjajar di bawah bagan, bukan menempel pada panahnya —
     ditempel di sana, dua panah yang berdekatan akan bertindih namanya. */
  const isiRapi = isi.map((u) =>
    u.jenis === "teks" && u.rata === "tengah"
      ? { ...u, x: jepitTengah(u.x, ukurTeks(u.isi, u.ukuran ?? 8), W) }
      : u,
  );

  return gambar(W, yLapis(2) + tinggiLapis + 20 + perpindahan.length * 12, isiRapi);
}

export const SKEMA = [
  {
    id: "geo-tata-guna",
    nama: "Peta tata guna lahan",
    mapel: "Geografi",
    buat: petaTataGuna,
    contoh: {
      judul: "Peta tata guna lahan Kecamatan Sukamaju",
      zona: [
        { tanda: "A", nama: "Permukiman", luas: 1200, arsir: 45 },
        { tanda: "B", nama: "Sawah", luas: 2400, arsir: -45 },
        { tanda: "C", nama: "Hutan", luas: 1800, arsir: 90 },
        { tanda: "D", nama: "Industri", luas: 600, arsir: 0 },
      ],
    },
  },
  {
    id: "bio-sel-saraf",
    nama: "Bagan sel saraf",
    mapel: "Biologi",
    buat: selSaraf,
    contoh: { tandaiBagian: "nodus Ranvier" },
  },
  {
    id: "fis-tuas",
    nama: "Tuas dan titik tumpu",
    mapel: "Fisika",
    buat: tuas,
    contoh: { lenganBeban: 30, lenganKuasa: 90, labelBeban: "w = 600 N", labelKuasa: "F = ?" },
  },
  {
    id: "sos-mobilitas",
    nama: "Bagan mobilitas sosial",
    mapel: "Sosiologi",
    buat: mobilitasSosial,
    contoh: {
      perpindahan: [
        { nama: "Rani", dari: 2, ke: 0, keterangan: "anak petani menjadi dokter" },
        { nama: "Bagas", dari: 1, ke: 1, keterangan: "guru pindah ke sekolah lain" },
      ],
    },
  },
];
