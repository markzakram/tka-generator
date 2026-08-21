import { angka } from "./util-uji.mjs";

/**
 * Pemeriksa independen untuk famili bergambar gelombang kedua.
 *
 * Aturannya sama dengan pemeriksa lain: tidak satu baris pun kode famili
 * dipakai di sini. Angka dibaca dari LABEL PADA GAMBAR — persis yang dilihat
 * siswa — lalu jawabannya diturunkan ulang dengan rumus yang ditulis di berkas
 * ini. Bila famili salah rumus, atau salah memasang angka pada gambarnya,
 * kedua hasilnya akan berbeda dan ketahuan.
 *
 * Membaca dari gambar, bukan dari teks soal, penting untuk famili ini: bagan
 * sinar yang letak bayangannya digambar keliru akan lolos bila pemeriksanya
 * hanya membaca angka pada batang soal.
 */

/** Seluruh label teks pada sebuah gambar. */
const label = (item) =>
  (item?.gambar?.unsur ?? []).filter((u) => u.jenis === "teks").map((u) => String(u.isi));

/** Label yang cocok dengan sebuah pola, atau null. */
const cari = (item, pola) => label(item).map((t) => t.match(pola)).find(Boolean) ?? null;

export const PEMERIKSA_NILAI_LANJUT = {
  /** Panjang resultan: komponen kedua vektor dibaca dari namanya pada gambar. */
  "mtkl-vektor-resultan"(soal, item) {
    const komponen = label(item)
      .map((t) => t.match(/^[ab] \((-?\d+), (-?\d+)\)$/))
      .filter(Boolean)
      .map((m) => [Number(m[1]), Number(m[2])]);
    if (komponen.length !== 2) return { gagal: `terbaca ${komponen.length} vektor, seharusnya 2` };

    const rx = komponen[0][0] + komponen[1][0];
    const ry = komponen[0][1] + komponen[1][1];
    return { nilai: Math.hypot(rx, ry), catatan: `gambar: (${rx}, ${ry})` };
  },

  /** Jarak bayangan lensa: dihitung ulang dari s dan f yang tertera pada bagan. */
  "fis-lensa-cembung"(soal, item) {
    const s = cari(item, /^s = (\d+) cm$/);
    const f = cari(item, /^f = (\d+) cm$/);
    if (!s || !f) return null;
    const jarakBenda = Number(s[1]);
    const jarakFokus = Number(f[1]);
    if (jarakBenda === jarakFokus) return { gagal: "benda tepat di titik fokus, bayangannya di tak hingga" };
    // Rumus lensa: 1/f = 1/s + 1/s'
    return {
      nilai: (jarakBenda * jarakFokus) / (jarakBenda - jarakFokus),
      catatan: `gambar: s=${jarakBenda} f=${jarakFokus}`,
    };
  },

  /** Gaya kuasa katrol: tali penyangga DIHITUNG dari garisnya, bukan dari labelnya. */
  "fis-katrol-majemuk"(soal, item) {
    const w = cari(item, /^w = ([\d.]+) N$/);
    if (!w) return null;

    /* Tali penyangga adalah garis tegak dari langit-langit sampai blok katrol
       bergerak. Dihitung dari geometrinya, sehingga tulisan "4 tali penyangga"
       pada gambar tidak dipercaya begitu saja — bila tulisannya berbeda dari
       garisnya, itu justru yang harus ketahuan.
       Tali yang DITARIK juga bergantung dari langit-langit, tetapi berhenti
       sedikit di atas bloknya. Karena itu tali dikelompokkan menurut ujung
       bawahnya, dan kelompok terbesarlah yang menyangga. */
    const garis = (item?.gambar?.unsur ?? []).filter((u) => u.jenis === "garis");
    const tegak = garis.filter(
      (g) => Math.abs(g.x1 - g.x2) < 0.01 && Math.abs(g.y2 - g.y1) > 60 && Math.min(g.y1, g.y2) < 40,
    );
    if (!tegak.length) return { gagal: "tidak ada tali tegak terbaca pada gambar" };

    const kelompok = new Map();
    for (const g of tegak) {
      const ujung = Math.round(Math.max(g.y1, g.y2));
      kelompok.set(ujung, (kelompok.get(ujung) ?? 0) + 1);
    }
    const penyangga = Math.max(...kelompok.values());

    return {
      nilai: angka(w[1]) / penyangga,
      catatan: `gambar: ${w[1]} N dibagi ${penyangga} tali`,
    };
  },

  /** Laju reaksi rata-rata: kedua kadar dan selang waktunya dibaca dari grafik. */
  "kim-laju-rata-rata"(soal, item) {
    const kadar = label(item)
      .map((t) => t.match(/^([\d,]+) M$/))
      .filter(Boolean)
      .map((m) => Number(m[1].replace(",", ".")));
    const waktu = cari(item, /^(\d+) detik$/);
    if (kadar.length !== 2 || !waktu) return null;

    const awal = Math.max(...kadar);
    const akhir = Math.min(...kadar);
    const detik = Number(waktu[1]);
    if (detik === 0) return { gagal: "selang waktu bernilai nol" };

    // Dinyatakan dalam 10^-3 M/detik, sama seperti pada opsinya.
    return {
      nilai: ((awal - akhir) / detik) * 1000,
      catatan: `gambar: (${awal} - ${akhir}) / ${detik}`,
    };
  },

  /** Tebal lapisan subur: dijumlahkan ulang dari keterangan pada gambar. */
  "geo-baca-lapisan-tanah"(soal, item) {
    const tebal = new Map();
    for (const t of label(item)) {
      const m = t.match(/^(?:(.+?) — )?tebal (\d+) cm$/);
      if (m && m[1]) tebal.set(m[1], Number(m[2]));
    }
    /* Nama lapisan tipis menyatu dengan keterangan tebalnya; yang lebar
       menuliskannya terpisah, jadi keduanya dicocokkan menurut urutan pita. */
    if (tebal.size < 2) {
      const nama = label(item).filter((t) => /^(Serasah|Tanah atas|Tanah bawah|Batuan induk)$/.test(t));
      const angkaTebal = label(item)
        .map((t) => t.match(/^tebal (\d+) cm$/))
        .filter(Boolean)
        .map((m) => Number(m[1]));
      if (nama.length !== angkaTebal.length) {
        return { gagal: `terbaca ${nama.length} nama lapisan dan ${angkaTebal.length} angka tebal` };
      }
      nama.forEach((n, i) => tebal.set(n, angkaTebal[i]));
    }

    const serasah = tebal.get("Serasah");
    const atas = tebal.get("Tanah atas");
    if (serasah == null || atas == null) {
      return { gagal: `lapisan serasah atau tanah atas tidak terbaca (${[...tebal.keys()].join(", ")})` };
    }
    return { nilai: serasah + atas, catatan: `gambar: ${serasah} + ${atas}` };
  },
};

export const PEMERIKSA_TEKS_LANJUT = {
  /**
   * Jenis transformasi: koordinat kedua bangun dibaca dari label gambarnya,
   * lalu aturan pemetaannya diuji satu per satu di sini.
   */
  "mtkl-kenali-transformasi"(soal, item) {
    const baca = (awalan) =>
      label(item)
        .map((t) => t.match(new RegExp(`^${awalan}(\\d)\\((-?\\d+), (-?\\d+)\\)$`)))
        .filter(Boolean)
        .sort((a, b) => Number(a[1]) - Number(b[1]))
        .map((m) => [Number(m[2]), Number(m[3])]);
    const asal = baca("P");
    const bayangan = baca("P'");
    if (asal.length !== 3 || bayangan.length !== 3) {
      return { gagal: `terbaca ${asal.length} titik asal dan ${bayangan.length} bayangan` };
    }

    const aturan = [
      { nama: "Pencerminan terhadap sumbu-x", peta: ([x, y]) => [x, -y] },
      { nama: "Pencerminan terhadap sumbu-y", peta: ([x, y]) => [-x, y] },
      { nama: "Rotasi $90^\\circ$ berlawanan arah jarum jam terhadap titik $O$", peta: ([x, y]) => [-y, x] },
      { nama: "Rotasi $180^\\circ$ terhadap titik $O$", peta: ([x, y]) => [-x, -y] },
    ];
    const cocok = aturan.filter((a) =>
      asal.every((p, i) => {
        const q = a.peta(p);
        return q[0] === bayangan[i][0] && q[1] === bayangan[i][1];
      }),
    );
    if (cocok.length !== 1) {
      return { gagal: `${cocok.length} transformasi cocok dengan gambar, seharusnya tepat 1` };
    }
    return { teks: cocok[0].nama, catatan: `gambar: ${asal[0]} → ${bayangan[0]}` };
  },

  /** Golongan dan periode: isi tiap kulit dibaca dari label pada gambar. */
  "kim-golongan-periode"(soal, item) {
    const kulit = label(item)
      .map((t) => t.match(/^kulit ([KLMNO]) = (\d+) elektron$/))
      .filter(Boolean)
      .sort((a, b) => "KLMNO".indexOf(a[1]) - "KLMNO".indexOf(b[1]))
      .map((m) => Number(m[2]));
    if (!kulit.length) return null;

    const nomor = cari(item, /^Nomor atom (\d+)$/);
    if (!nomor) return null;
    const jumlah = kulit.reduce((a, n) => a + n, 0);
    if (jumlah !== Number(nomor[1])) {
      return { gagal: `jumlah elektron ${jumlah} tidak sama dengan nomor atom ${nomor[1]}` };
    }

    const romawi = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    return {
      teks: `Golongan ${romawi[kulit[kulit.length - 1] - 1]}A, periode ${kulit.length}`,
      catatan: `gambar: ${kulit.join(", ")}`,
    };
  },

  /** Tanda perbandingan trigonometri: kuadrannya ditentukan dari letak jari-jari. */
  "mtkl-tanda-trigonometri"(soal, item) {
    const m = cari(item, /^(\d+)°$/);
    if (!m) return null;
    const rad = (Number(m[1]) * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    const tanda = (v) => (v > 0 ? "positif" : "negatif");
    return {
      teks: `$\\sin$ ${tanda(sin)}, $\\cos$ ${tanda(cos)}, $\\tan$ ${tanda(sin / cos)}`,
      catatan: `gambar: sudut ${m[1]}°`,
    };
  },

  /** Warga paling banyak berhubungan: garis pada gambar ditelusuri satu per satu. */
  "sos-baca-jaringan"(soal, item) {
    const unsur = item?.gambar?.unsur ?? [];
    /* Tiap warga digambar sebagai lingkaran berjari-jari 13. Garis hubungan
       berpangkal dan berujung tepat di titik pusatnya, jadi pemiliknya
       dikenali dari jarak ujung garis ke pusat lingkaran itu. */
    const simpul = unsur.filter((u) => u.jenis === "lingkaran" && Math.abs(u.r - 13) < 0.01);
    const nama = unsur.filter(
      (u) => u.jenis === "teks" && u.ukuran === 8 && !u.tebal && u.rata === "tengah",
    );
    if (simpul.length < 3) return { gagal: `terbaca ${simpul.length} simpul` };

    const garis = unsur.filter((u) => u.jenis === "garis");
    const derajat = simpul.map((s) => {
      const n = garis.filter(
        (g) =>
          (Math.hypot(g.x1 - s.cx, g.y1 - s.cy) < 1 || Math.hypot(g.x2 - s.cx, g.y2 - s.cy) < 1),
      ).length;
      return { cx: s.cx, cy: s.cy, n };
    });

    const urut = derajat.slice().sort((a, b) => b.n - a.n);
    if (urut.length > 1 && urut[0].n === urut[1].n) {
      return { gagal: `dua warga sama-sama punya ${urut[0].n} hubungan, kuncinya tidak tunggal` };
    }

    /* Nama warga ditulis di luar lingkarannya, searah dari pusat bagan.
       Yang terdekat secara sudut dengan simpul terbanyak itulah namanya. */
    const terdekat = nama
      .map((t) => ({ isi: String(t.isi), jarak: Math.hypot(t.x - urut[0].cx, t.y - urut[0].cy) }))
      .sort((a, b) => a.jarak - b.jarak)[0];
    if (!terdekat) return { gagal: "nama warga tidak terbaca pada gambar" };

    return { teks: terdekat.isi, catatan: `gambar: ${urut[0].n} garis menyentuh simpulnya` };
  },
};

/** Banyaknya pemangsa: panah yang berpangkal di kotak sasaran dihitung. */
PEMERIKSA_NILAI_LANJUT["bio-jaring-makanan"] = function (soal, item) {
  const m = soal.match(/yang memangsa (.+?)\?/);
  if (!m) return null;
  const sasaran = m[1];

  const unsur = item?.gambar?.unsur ?? [];
  const teksKotak = unsur.filter((u) => u.jenis === "teks" && u.ukuran === 8.5);
  const cocok = teksKotak.find((u) => String(u.isi).toLowerCase() === sasaran.toLowerCase());
  if (!cocok) return { gagal: `kotak "${sasaran}" tidak ditemukan pada gambar` };

  /* Panah aliran energi berpangkal di tepi ATAS kotak, yaitu enam belas satuan
     di atas garis alas tulisannya. */
  const panah = unsur.filter((u) => u.jenis === "panah");
  const keluar = panah.filter(
    (p) => Math.abs(p.x1 - cocok.x) < 1 && Math.abs(p.y1 - (cocok.y - 16)) < 2,
  ).length;
  if (!keluar) return { gagal: `tidak ada panah berpangkal di kotak ${sasaran}` };

  return { nilai: keluar, catatan: `gambar: ${keluar} panah keluar dari ${sasaran}` };
};
