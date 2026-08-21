import { angka, dekat } from "./util-uji.mjs";

/**
 * Pemeriksa independen untuk famili bergambar.
 *
 * Sama seperti pemeriksa lain: angka dibaca dari teks soal yang sudah jadi,
 * lalu jawabannya diturunkan ulang dengan rumus yang ditulis di sini. Famili
 * dan pemeriksanya tidak berbagi satu baris kode pun, sehingga salah rumus di
 * salah satunya pasti ketahuan.
 *
 * Diagramnya sendiri tidak ikut diperiksa di sini. Bentuknya diperiksa lewat
 * perintah `galeri`, yang menampilkan seluruh diagram dari parameter contoh
 * agar dapat dilihat langsung.
 */

export const PEMERIKSA_NILAI_GAMBAR = {
  "mtk-pythagoras"(soal) {
    const s = soal.match(/tegaknya \$(\d+)\\text\{ cm\}\$ dan \$(\d+)\\text\{ cm\}\$/);
    if (!s) return null;
    const [a, b] = [Number(s[1]), Number(s[2])];
    const c = Math.sqrt(a * a + b * b);
    if (!Number.isInteger(c)) return { gagal: `sisi miring ${c} bukan bilangan bulat` };
    return { nilai: c };
  },

  "mtk-luas-juring"(soal) {
    const r = soal.match(/Jari-jari kuenya \$(\d+)\\text\{ cm\}\$/);
    const a = soal.match(/sudut pusat potongannya \$(\d+)\^\\circ\$/);
    if (!r || !a) return null;
    // Luas juring dihitung ulang di sini, bukan disalin dari famili.
    const luas = ((22 / 7) * Number(r[1]) ** 2 * Number(a[1])) / 360;
    return { nilai: luas, catatan: `r=${r[1]} sudut=${a[1]}` };
  },

  "mtk-volume-balok"(soal) {
    const m = soal.match(
      /panjang \$(\d+)\\text\{ cm\}\$, lebar \$(\d+)\\text\{ cm\}\$, dan tinggi \$(\d+)\\text\{ cm\}\$/,
    );
    if (!m) return null;
    return { nilai: Number(m[1]) * Number(m[2]) * Number(m[3]) };
  },

  "fis-cepat-rambat"(soal) {
    const p = soal.match(/Panjang gelombangnya \$(\d+)\\text\{ cm\}\$/);
    const f = soal.match(/frekuensinya \$(\d+)\\text\{ Hz\}\$/);
    if (!p || !f) return null;
    // Panjang gelombang diubah ke meter lebih dulu; inilah langkah yang diuji.
    return { nilai: (Number(p[1]) / 100) * Number(f[1]) };
  },

  "geo-baca-piramida"(soal) {
    const m = soal.match(
      /\$0-14\$ tahun berjumlah \$([\d.]+)\$ ribu jiwa, usia \$15-64\$ tahun\s*\$([\d.]+)\$ ribu jiwa, dan usia \$65\$ tahun ke atas \$([\d.]+)\$ ribu jiwa/,
    );
    if (!m) return null;
    const muda = angka(m[1]);
    const produktif = angka(m[2]);
    const tua = angka(m[3]);
    if (produktif === 0) return { gagal: "penduduk usia produktif bernilai nol" };
    return { nilai: ((muda + tua) / produktif) * 100, catatan: `${muda}+${tua} / ${produktif}` };
  },
};

/**
 * Baca sepasang nilai milik satu deret pada grafik batang.
 *
 * Grafik batang punya DUA tata letak, dan pemeriksa harus mengenali keduanya.
 * Bila besaran kedua deret sebanding, keduanya berbagi satu sumbu dan
 * batangnya berselang-seling: awal-deret1, awal-deret2, akhir-deret1,
 * akhir-deret2. Bila besarannya berselisih jauh, grafiknya dipecah menjadi dua
 * panel bersumbu sendiri-sendiri, dan urutannya berubah menjadi awal-deret1,
 * akhir-deret1, awal-deret2, akhir-deret2.
 *
 * Menebak urutannya akan meloloskan kunci yang salah pada separuh soal, maka
 * yang dipakai adalah nama panelnya: pada tata letak berpanel, nama tiap deret
 * dicetak tebal di atas panelnya, dan tiap angka dimiliki panel terdekat.
 *
 * `cocokNama` menandai deret yang dicari; `bacaAngka` mengurai tulisannya.
 */
export function nilaiSeriBatang(item, cocokNama, bacaAngka) {
  const teks = (item?.gambar?.unsur ?? []).filter((u) => u.jenis === "teks");
  const angkaTebal = teks
    .filter((u) => u.tebal && /^-?[\d.,]+$/.test(String(u.isi)))
    .map((u) => ({ x: u.x, nilai: bacaAngka(String(u.isi)) }))
    .sort((a, b) => a.x - b.x);

  // Nama panel: tulisan tebal bukan angka, seukuran label sumbu.
  const namaPanel = teks.filter(
    (u) => u.tebal && u.ukuran === 8.5 && !/^-?[\d.,]+$/.test(String(u.isi)),
  );

  if (namaPanel.length >= 2) {
    const sasaran = namaPanel.find((u) => cocokNama(String(u.isi)));
    if (!sasaran) return { gagal: `panel "${namaPanel.map((u) => u.isi).join(" / ")}" tidak dikenali` };
    const milik = angkaTebal.filter((a) => {
      const terdekat = namaPanel.reduce((p, q) =>
        Math.abs(q.x - a.x) < Math.abs(p.x - a.x) ? q : p,
      );
      return terdekat === sasaran;
    });
    if (milik.length !== 2) return { gagal: `terbaca ${milik.length} batang pada panel itu, seharusnya 2` };
    return { awal: milik[0].nilai, akhir: milik[1].nilai, tataLetak: "panel" };
  }

  // Tata letak satu sumbu: deret kedua adalah batang ke-2 dan ke-4.
  if (angkaTebal.length !== 4) return { gagal: `terbaca ${angkaTebal.length} nilai batang, seharusnya 4` };
  return { awal: angkaTebal[1].nilai, akhir: angkaTebal[3].nilai, tataLetak: "satu sumbu" };
}

/** Kumpulkan seluruh label teks pada sebuah gambar. */
function labelGambar(item) {
  return (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks")
    .map((u) => ({ isi: String(u.isi), x: u.x, y: u.y }));
}

/* Hambatan pengganti dibaca dari GAMBAR, karena di situlah nilainya tertulis —
   persis seperti yang dilakukan siswa. Ditaruh terpisah agar jelas bahwa
   pemeriksa ini menempuh jalur yang sama dengan pembaca soal. */
PEMERIKSA_NILAI_GAMBAR["fis-hambatan-pengganti"] = function (soal, item) {
  const seri = /dirangkai secara\s*seri/.test(soal);
  const R = labelGambar(item)
    .map((l) => l.isi.match(/^R[₁₂₃] = (\d+) Ω$/))
    .filter(Boolean)
    .map((m) => Number(m[1]));
  if (!R.length) return null;

  if (seri) return { nilai: R.reduce((a, b) => a + b, 0), catatan: `seri ${R.join("+")}` };
  const kebalikan = R.reduce((a, r) => a + 1 / r, 0);
  if (kebalikan === 0) return { gagal: "hambatan bernilai nol" };
  return { nilai: 1 / kebalikan, catatan: `paralel ${R.join("//")}` };
};

/**
 * Membaca infografik: kunci dihitung ulang dari LABEL PADA GAMBARNYA.
 *
 * Inilah jalur yang ditempuh siswa — angkanya dibaca dari batang atau titik,
 * lalu dibandingkan. Pemeriksa ini menempuh jalur yang sama, sehingga famili
 * yang salah memasang angka pada gambarnya akan ketahuan, bukan hanya famili
 * yang salah berhitung.
 *
 * Empat templat bacaan menanyakan hal yang berbeda — selisih rupiah, selisih
 * hektare, kelipatan, dan selisih poin persen — jadi yang ditanyakan dikenali
 * dari batang soalnya, lalu angkanya diambil dari gambar sesuai pertanyaannya.
 */
PEMERIKSA_NILAI_GAMBAR["bind-baca-infografik"] = function (soal, item) {
  /* Angka pada gambar: label bercetak tebal adalah nilai batang atau titik,
     sedangkan label tipis adalah angka sumbu. Keduanya dibedakan supaya angka
     sumbu tidak ikut terhitung sebagai nilai data. */
  const nilai = (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks" && u.tebal && /^-?[\d.]+$/.test(String(u.isi)))
    .map((u) => ({ x: u.x, y: u.y, nilai: angka(String(u.isi)) }));
  if (nilai.length < 2) return null;

  // Selisih rupiah: dua batang harga, kiri tahun awal, kanan tahun akhir.
  if (/berapa rupiah kenaikan harga/.test(soal)) {
    const urut = nilai.slice().sort((a, b) => a.x - b.x);
    if (urut.length !== 2) return { gagal: `terbaca ${urut.length} nilai batang, seharusnya 2` };
    return { nilai: urut[1].nilai - urut[0].nilai, catatan: `gambar: ${urut[1].nilai} - ${urut[0].nilai}` };
  }

  // Selisih hektare: titik terendah kurva dan titik terakhirnya.
  if (/berapa hektare luas/.test(soal)) {
    if (nilai.length !== 3) return { gagal: `terbaca ${nilai.length} titik berangka, seharusnya 3` };
    const urut = nilai.slice().sort((a, b) => a.x - b.x);
    const terendah = urut.reduce((a, b) => (b.nilai < a.nilai ? b : a), urut[0]);
    const terakhir = urut[urut.length - 1];
    return {
      nilai: terakhir.nilai - terendah.nilai,
      catatan: `gambar: ${terakhir.nilai} - ${terendah.nilai}`,
    };
  }

  // Kelipatan kunjungan: deret kunjungan dicari dari nama panelnya.
  if (/berapa kali lipat jumlah kunjungan/.test(soal)) {
    const p = nilaiSeriBatang(item, (n) => /Kunjungan/i.test(n), angka);
    if (p.gagal) return p;
    if (p.awal === 0) return { gagal: "kunjungan tahun awal bernilai nol" };
    return { nilai: p.akhir / p.awal, catatan: `${p.tataLetak}: ${p.akhir} : ${p.awal}` };
  }

  // Selisih poin persen: dua batang prevalensi.
  if (/berapa poin persen penurunan/.test(soal)) {
    const urut = nilai.slice().sort((a, b) => a.x - b.x);
    if (urut.length !== 2) return { gagal: `terbaca ${urut.length} nilai batang, seharusnya 2` };
    return { nilai: urut[0].nilai - urut[1].nilai, catatan: `gambar: ${urut[0].nilai} - ${urut[1].nilai}` };
  }

  return null;
};

/**
 * Membaca grafik berbahasa Inggris.
 *
 * Sama jalurnya dengan `bind-baca-infografik`, hanya angkanya bergaya Inggris —
 * koma sebagai pemisah ribuan. Memakai pembaca angka Indonesia di sini akan
 * membaca "36,000" sebagai 36 dan membuat seluruh soalnya gagal secara diam-diam.
 */
PEMERIKSA_NILAI_GAMBAR["bing-read-chart"] = function (soal, item) {
  const angkaEn = (s) => Number(String(s).replace(/,/g, ""));
  const nilai = (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks" && u.tebal && /^-?[\d,]+$/.test(String(u.isi)))
    .map((u) => ({ x: u.x, nilai: angkaEn(String(u.isi)) }))
    .sort((a, b) => a.x - b.x);
  if (nilai.length < 2) return null;

  // Kelipatan penumpang: deret penumpang dicari dari nama panelnya.
  if (/how many times greater was the weekday ridership/.test(soal)) {
    const p = nilaiSeriBatang(item, (n) => /passenger/i.test(n), angkaEn);
    if (p.gagal) return p;
    if (p.awal === 0) return { gagal: "penumpang tahun awal bernilai nol" };
    return { nilai: p.akhir / p.awal, catatan: `${p.tataLetak}: ${p.akhir} : ${p.awal}` };
  }

  // Selisih peminjaman: deret peminjaman dicari dari nama panelnya.
  if (/how many more books were borrowed/.test(soal)) {
    const p = nilaiSeriBatang(item, (n) => /borrow/i.test(n), angkaEn);
    if (p.gagal) return p;
    return { nilai: p.akhir - p.awal, catatan: `${p.tataLetak}: ${p.akhir} - ${p.awal}` };
  }

  // Penjual yang belum pernah menjual: dua batang, terdaftar dikurangi aktif.
  if (/how many registered sellers had never made a single sale/.test(soal)) {
    if (nilai.length !== 2) return { gagal: `terbaca ${nilai.length} nilai batang, seharusnya 2` };
    return { nilai: nilai[0].nilai - nilai[1].nilai, catatan: `gambar: ${nilai[0].nilai} - ${nilai[1].nilai}` };
  }

  return null;
};

/**
 * Piramida stratifikasi: persentase dijumlahkan ulang dari LABEL gambarnya.
 *
 * Dua hal sekaligus dipagari di sini. Pertama, jumlah seluruh lapisan harus
 * tepat 100 persen — bagan yang jumlahnya 97 persen menggambarkan masyarakat
 * yang sebagian penduduknya lenyap. Kedua, lapisan harus melebar ke bawah;
 * piramida yang angkanya menurun ke bawah bertentangan dengan bentuknya
 * sendiri, dan siswa yang membaca bentuknya akan menjawab keliru justru
 * karena membacanya dengan benar.
 */
PEMERIKSA_NILAI_GAMBAR["sos-baca-stratifikasi"] = function (soal, item) {
  const persen = (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks" && u.tebal && /^\d+ persen$/.test(String(u.isi)))
    .map((u) => ({ y: u.y, nilai: Number(String(u.isi).match(/^\d+/)[0]) }))
    .sort((a, b) => a.y - b.y); // dari puncak ke dasar
  if (persen.length !== 3) return { gagal: `terbaca ${persen.length} label persen, seharusnya 3` };

  const jumlah = persen.reduce((a, p) => a + p.nilai, 0);
  if (jumlah !== 100) return { gagal: `jumlah lapisan ${jumlah} persen, seharusnya tepat 100` };
  if (!(persen[0].nilai < persen[1].nilai && persen[1].nilai < persen[2].nilai)) {
    return { gagal: `lapisan tidak melebar ke bawah: ${persen.map((p) => p.nilai).join(", ")}` };
  }

  return {
    nilai: persen[1].nilai + persen[2].nilai,
    catatan: `gambar: ${persen[1].nilai} + ${persen[2].nilai}`,
  };
};

/**
 * Pemeriksa yang membandingkan TEKS kunci, bukan angkanya.
 *
 * Sebagian soal bergambar tidak berjawaban angka — yang diuji arah arus, bukan
 * besarnya. Kuncinya tetap dapat dibuktikan, hanya buktinya berupa susunan
 * gambar: nama arus dibaca dari labelnya, arahnya dibaca dari mata panahnya,
 * dan nama pelakunya dibaca dari kotaknya. Kalimat kunci lalu disusun ulang
 * dari ketiganya dan dibandingkan apa adanya dengan kunci yang dipasang famili.
 */
export const PEMERIKSA_TEKS_GAMBAR = {
  "eko-baca-alur"(soal, item) {
    const unsur = item?.gambar?.unsur ?? [];
    const label = unsur.filter((u) => u.jenis === "teks");
    const panah = unsur.filter((u) => u.jenis === "panah");
    if (!label.length || panah.length !== 2) return null;

    // Nama pelaku: tulisan tebal di dalam kotak, dikelompokkan kiri dan kanan.
    const gabung = (sisi) =>
      label
        .filter((u) => u.tebal && (sisi === "kiri" ? u.x < 200 : u.x >= 200))
        .sort((a, b) => a.y - b.y)
        .map((u) => String(u.isi))
        .join(" ");
    const pelakuKiri = gabung("kiri");
    const pelakuKanan = gabung("kanan");
    if (!pelakuKiri || !pelakuKanan) return null;

    /* Bagian mana yang ditanyakan dibaca dari batang soalnya, lalu label dan
       panahnya diambil dari bagian itu — bukan selalu dari yang atas. */
    const bagianBawah = /bagian BAWAH/.test(soal);
    const tipis = label.filter((u) => !u.tebal).sort((a, b) => a.y - b.y);
    if (tipis.length < 2) return null;
    const nama = String((bagianBawah ? tipis[tipis.length - 1] : tipis[0]).isi);

    /* Panah bagian atas adalah yang pangkalnya paling tinggi. Arahnya TIDAK
       lagi dibaca dari selisih x, sebab jalur arusnya kini bersiku dan ruas
       terakhirnya tegak lurus — kedua panah punya x yang sama pada pangkal dan
       ujungnya. Yang dipakai adalah kotak mana yang ditunjuk mata panahnya. */
    const urut = panah.slice().sort((a, b) => a.y1 - b.y1);
    const dipakai = bagianBawah ? urut[urut.length - 1] : urut[0];

    const kotakPelaku = unsur
      .filter((u) => u.jenis === "kotak" && u.l > 80)
      .map((u) => ({ kiri: u.x, kanan: u.x + u.l }))
      .sort((a, b) => a.kiri - b.kiri);
    if (kotakPelaku.length !== 2) {
      return { gagal: `terbaca ${kotakPelaku.length} kotak pelaku, seharusnya 2` };
    }
    const keKanan = dipakai.x2 >= kotakPelaku[1].kiri;
    const asal = keKanan ? pelakuKiri : pelakuKanan;
    const tujuan = keKanan ? pelakuKanan : pelakuKiri;

    const kecil = (s) => s.charAt(0).toLowerCase() + s.slice(1);
    const besar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    return {
      teks: `${besar(nama)} yang mengalir dari ${kecil(asal)} kepada ${kecil(tujuan)}`,
      catatan: `gambar: "${nama}", panah ke ${keKanan ? "kanan" : "kiri"}`,
    };
  },
};

/* ══ Pengganti soal berfoto ═══════════════════════════════════════════════ */

/** Peta tata guna lahan: luas zona dijumlahkan ulang dari legendanya. */
PEMERIKSA_NILAI_GAMBAR["geo-baca-tata-guna"] = function (soal, item) {
  /* Legenda berbunyi "A — Permukiman: 1.200 ha". Yang dijumlahkan hanya zona
     terbangun, yaitu permukiman dan industri; nama zonanya pun dibaca dari
     legenda, bukan diandaikan urutannya. */
  const zona = (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks")
    .map((u) => String(u.isi).match(/^[A-D] — (.+?): ([\d.]+) ha$/))
    .filter(Boolean)
    .map((m) => ({ nama: m[1], luas: angka(m[2]) }));
  if (zona.length !== 4) return { gagal: `terbaca ${zona.length} baris legenda, seharusnya 4` };

  const terbangun = zona.filter((z) => /Permukiman|Industri/.test(z.nama));
  if (terbangun.length !== 2) {
    return { gagal: `terbaca ${terbangun.length} zona terbangun, seharusnya 2` };
  }
  return {
    nilai: terbangun.reduce((a, z) => a + z.luas, 0),
    catatan: `legenda: ${terbangun.map((z) => z.luas).join(" + ")}`,
  };
};

/** Tuas: gaya kuasa dihitung ulang dari panjang lengan yang tertulis di gambar. */
PEMERIKSA_NILAI_GAMBAR["fis-tuas"] = function (soal, item) {
  const label = (item?.gambar?.unsur ?? []).filter((u) => u.jenis === "teks").map((u) => String(u.isi));
  const lb = label.map((t) => t.match(/^lengan beban (\d+) cm$/)).find(Boolean);
  const lk = label.map((t) => t.match(/^lengan kuasa (\d+) cm$/)).find(Boolean);
  const w = label.map((t) => t.match(/^w = ([\d.]+) N$/)).find(Boolean);
  if (!lb || !lk || !w) return null;
  if (Number(lk[1]) === 0) return { gagal: "lengan kuasa bernilai nol" };

  // Syarat setimbang: w x lb = F x lk.
  return {
    nilai: (angka(w[1]) * Number(lb[1])) / Number(lk[1]),
    catatan: `gambar: ${w[1]} x ${lb[1]} : ${lk[1]}`,
  };
};

/* Kedua famili berikut berjawaban kalimat, jadi kuncinya dibandingkan sebagai
   teks yang disusun ulang dari susunan gambarnya. */
/** Sel saraf: peran bagian ditentukan oleh label mana yang ditandai gambar. */
PEMERIKSA_TEKS_GAMBAR["bio-baca-sel-saraf"] = function (soal, item) {
  const ditandai = (item?.gambar?.unsur ?? []).filter((u) => u.jenis === "teks" && u.tebal);
  if (ditandai.length !== 1) {
    return { gagal: `terbaca ${ditandai.length} bagian bertanda, seharusnya tepat 1` };
  }
  /* Peran tiap bagian ditulis ulang di sini, terlepas dari famili. Kalau famili
     salah memasangkan bagian dengan perannya, keduanya akan berbeda. */
  const peran = {
    dendrit: "Menerima rangsang dan meneruskannya menuju badan sel",
    "badan sel": "Mengolah rangsang yang masuk sebelum diteruskan sepanjang akson",
    "selubung mielin": "Membungkus akson sehingga impuls tidak bocor ke jaringan sekitarnya",
    "nodus Ranvier": "Mempercepat perambatan impuls karena impuls melompat antarcelah",
    "terminal akson": "Melepaskan zat penghantar menuju sel saraf berikutnya",
  }[String(ditandai[0].isi)];
  if (!peran) return { gagal: `bagian "${ditandai[0].isi}" tidak dikenali pemeriksa` };
  return { teks: peran, catatan: `gambar menandai "${ditandai[0].isi}"` };
};

/** Mobilitas sosial: jenisnya ditentukan oleh arah panah pada gambar. */
PEMERIKSA_TEKS_GAMBAR["sos-baca-mobilitas"] = function (soal, item) {
  const unsur = item?.gambar?.unsur ?? [];
  const nama = soal.match(/dialami (\w+) pada bagan/);
  if (!nama) return null;

  /* Keterangan tiap pelaku berurutan sama dengan urutan panahnya, sehingga
     panah milik seseorang dikenali dari letak namanya pada daftar itu. */
  const keterangan = unsur
    .filter((u) => u.jenis === "teks" && /^\w+: /.test(String(u.isi)))
    .sort((a, b) => a.y - b.y)
    .map((u) => String(u.isi).split(":")[0]);
  const ke = keterangan.indexOf(nama[1]);
  const panah = unsur.filter((u) => u.jenis === "panah");
  if (ke < 0 || ke >= panah.length) return { gagal: `panah milik ${nama[1]} tidak ditemukan` };

  const p = panah[ke];
  // Sumbu y menurun ke bawah, jadi y2 < y1 berarti panahnya naik.
  const jenis = p.y2 < p.y1 ? "vertikal naik" : p.y2 > p.y1 ? "vertikal turun" : "horizontal";
  return { teks: `Mobilitas sosial ${jenis}`, catatan: `panah ${nama[1]}: y ${p.y1} → ${p.y2}` };
};

export const PEMERIKSA_PERNYATAAN_GAMBAR = {
  /** Termokimia: nilai pernyataan diuji terhadap tanda ΔH pada gambarnya. */
  "kim-termokimia"(soal, opsi, item) {
    const label = labelGambar(item).find((l) => /ΔH =/.test(l.isi));
    if (!label) return null;
    const eksoterm = /ΔH = -/.test(label.isi);

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/tergolong reaksi (eksoterm|endoterm)/))) {
        return (m[1] === "eksoterm") === eksoterm;
      }
      if ((m = teks.match(/[Pp]erubahan entalpinya bernilai \$([+-])/))) {
        return (m[1] === "-") === eksoterm;
      }
      if ((m = teks.match(/lingkungan di sekitar wadah akan terasa (lebih dingin|lebih panas)/))) {
        // Reaksi eksoterm melepas kalor, sehingga wadahnya terasa lebih panas.
        return (m[1] === "lebih panas") === eksoterm;
      }
      return null;
    });
  },

  /** Rantai makanan: peran tiap makhluk diuji terhadap urutan pada gambarnya. */
  "bio-rantai-energi"(soal, opsi, item) {
    /* Nama dan perannya dibaca berpasangan dari gambar: label nama berada di
       dalam kotak, label peran tepat di bawahnya. */
    const label = labelGambar(item);
    const peran = label.filter((l) => /^(produsen|konsumen I{1,3})$/.test(l.isi));
    const nama = label.filter((l) => !/^(produsen|konsumen I{1,3})$/.test(l.isi));
    if (peran.length < 4 || nama.length < 4) return null;

    const urut = nama
      .slice()
      .sort((a, b) => a.x - b.x)
      .map((n, i) => ({ nama: n.isi, peran: peran.slice().sort((a, b) => a.x - b.x)[i]?.isi }));
    const cari = (n) => urut.find((u) => u.nama === n);

    return opsi.map((teks) => {
      let m;
      if ((m = teks.match(/^(.+?) berperan sebagai produsen karena/))) {
        return cari(m[1])?.peran === "produsen";
      }
      if ((m = teks.match(/^(.+?) berperan sebagai konsumen tingkat (I{1,3})\./))) {
        return cari(m[1])?.peran === `konsumen ${m[2]}`;
      }
      if ((m = teks.match(/^(.+?) berperan sebagai produsen pada rantai/))) {
        return cari(m[1])?.peran === "produsen";
      }
      if ((m = teks.match(/Energi mengalir dari (.+?) menuju (.+?), bukan sebaliknya/))) {
        const a = urut.findIndex((u) => u.nama === m[1]);
        const b = urut.findIndex((u) => u.nama === m[2]);
        return a >= 0 && b >= 0 && a < b;
      }
      if (/sama besar dengan energi yang tersimpan pada/.test(teks)) {
        // Energi menyusut di tiap tingkat trofik; tidak pernah berpindah utuh.
        return false;
      }
      return null;
    });
  },

};

/* Soal himpunan berkunci tunggal, jadi pemeriksanya mengembalikan satu nilai —
   bukan daftar nilai pernyataan. Angka himpunannya hidup di dalam GAMBAR, bukan
   di teks soal, sehingga pemeriksa ini membacanya dari sana persis seperti
   siswa membaca diagramnya. */
PEMERIKSA_NILAI_GAMBAR["mtk-himpunan-venn"] = function (soal, item) {
  const angkaGambar = (item?.gambar?.unsur ?? [])
    .filter((u) => u.jenis === "teks" && /^\d+$/.test(String(u.isi)))
    .map((u) => ({ x: u.x, nilai: Number(u.isi) }));
  if (angkaGambar.length < 4) return null;

  /* Tiga angka di dalam kedua lingkaran terletak berdampingan di tengah kanvas;
     angka keempat — yang di luar himpunan — ditaruh jauh di kanan bawah. */
  const dalam = angkaGambar.filter((a) => a.x < 280).sort((a, b) => a.x - b.x);
  if (dalam.length !== 3) return { gagal: `terbaca ${dalam.length} angka di dalam lingkaran, seharusnya 3` };

  return {
    nilai: dalam[0].nilai + dalam[1].nilai + dalam[2].nilai,
    catatan: `gambar: ${dalam.map((d) => d.nilai).join(" + ")}`,
  };
};

