import { ribuan, desimal } from "../format.mjs";
import {
  batangBanding, garisTren, piktogramBaris, lingkaranBagian, alurLangkah,
} from "../../gambar/infografik.mjs";

/**
 * Templat bacaan berbahasa Indonesia.
 *
 * Tiap templat menghasilkan bacaan sepanjang kira-kira 250 kata — sepadan
 * dengan bacaan pada tryout aslinya, yang panjangnya 213 sampai 355 kata.
 * Yang berubah antarvarian bukan hanya nama dan tempat, melainkan seluruh
 * angka yang dirujuk pertanyaannya.
 *
 * Pembagian tugasnya disengaja:
 *  - Angka pada bacaan berasal dari parameter, sehingga soal "detail tersurat"
 *    kuncinya dapat DIBUKTIKAN dengan membaca ulang bacaannya.
 *  - Ide pokok, simpulan, dan makna kata melekat pada templatnya, sehingga
 *    kuncinya hanya dapat DITELUSURI ke data — bukan dihitung.
 *
 * Batas yang harus disebut apa adanya: bacaan dari satu templat berkerangka
 * kalimat sama dan hanya berbeda angka serta latar. Itu wajar untuk soal
 * paralel, tetapi lebih kentara pada teks bacaan daripada pada soal hitungan.
 */

/**
 * Susun bacaan dari templat beserta parameternya.
 *
 * `ragamGambar` memilih bentuk infografik penyertanya. Tiap templat menyediakan
 * dua bentuk, sehingga bacaan dari templat yang sama pun tidak selalu tampil
 * dengan grafik yang sama — sedikit menambah keragaman pada bagian yang paling
 * seragam dari seluruh mesin ini.
 */
export function susunBacaan(t, p, ragamGambar = 0) {
  return {
    judul: t.judul(p),
    teks: t.paragraf(p).join("\n\n"),
    /* Infografiknya memuat angka yang SAMA dengan yang tertulis pada bacaan.
       Grafik yang menyebut angka lain akan membuat dua jawaban sama-sama
       benar, dan siswa paling teliti justru yang paling dirugikan. */
    gambar: t.infografik ? t.infografik(p, ragamGambar) : null,
    bacaGambar: t.bacaGambar ? t.bacaGambar(p, ragamGambar) : null,
    idePokok: t.idePokok,
    simpulan: t.simpulan,
    kata: t.kata,
    /* Fakta yang tersurat di dalam bacaan. Tiap butir memuat pertanyaannya,
       jawabannya, dan salah baca yang khas — semuanya diturunkan dari
       parameter, jadi dapat diperiksa ulang terhadap teksnya. */
    fakta: t.fakta(p),
  };
}

/**
 * Satuan harga dipisahkan dari satuan panen.
 *
 * Menyamakan keduanya menghasilkan angka yang mustahil — "kakao 39.000 rupiah
 * per ton" terbaca sebagai harga yang seribu kali di bawah kenyataan. Soal
 * boleh memakai angka rekaan, tetapi tidak boleh memakai angka yang mustahil,
 * sebab siswa yang paham justru akan tersesat olehnya.
 */
const KOMODITAS = [
  { nama: "kopi arabika", satuan: "ton", satuanHarga: "kilogram", tempat: "dataran tinggi" },
  { nama: "kakao", satuan: "ton", satuanHarga: "kilogram", tempat: "pesisir" },
  { nama: "garam rakyat", satuan: "ton", satuanHarga: "kilogram", tempat: "pesisir" },
  { nama: "rumput laut", satuan: "ton", satuanHarga: "kilogram", tempat: "perairan dangkal" },
  { nama: "tenun ikat", satuan: "lembar", satuanHarga: "lembar", tempat: "sentra kerajinan" },
  { nama: "gerabah", satuan: "buah", satuanHarga: "buah", tempat: "sentra kerajinan" },
  { nama: "madu hutan", satuan: "liter", satuanHarga: "liter", tempat: "kawasan hutan" },
  { nama: "vanili", satuan: "kilogram", satuanHarga: "kilogram", tempat: "lereng pegunungan" },
];

const DAERAH = [
  "Kabupaten Ngada", "Kabupaten Sumba Timur", "Kabupaten Toraja Utara",
  "Kabupaten Rembang", "Kabupaten Jepara", "Kabupaten Bantaeng",
  "Kabupaten Lombok Tengah", "Kabupaten Kerinci", "Kabupaten Sambas",
  "Kabupaten Buleleng", "Kabupaten Wonosobo", "Kabupaten Trenggalek",
];

/* ── Templat 1: geliat komoditas daerah ──────────────────────────────────── */
const TEMPLAT_KOMODITAS = {
  id: "komoditas",
  judul: (p) => `Menghidupkan Kembali ${kapital(p.komoditas.nama)} ${p.daerah}`,
  idePokok:
    "Pendampingan yang berkelanjutan mampu menaikkan mutu dan nilai jual komoditas daerah, bukan sekadar menambah jumlah produksinya.",
  simpulan:
    "Kenaikan pendapatan petani terjadi karena mutu produknya membaik, sehingga harganya naik meski jumlah panennya tidak berlipat.",
  kata: [
    {
      kata: "pendampingan",
      makna: "kegiatan membimbing secara terus-menerus hingga yang dibimbing mampu mandiri",
      salah: [
        "pemberian bantuan berupa uang tunai tanpa disertai bimbingan",
        "pengawasan ketat yang disertai sanksi bila aturan dilanggar",
        "penyediaan tempat tinggal sementara bagi pekerja musiman",
        "penggantian tenaga manusia dengan mesin agar pekerjaan lebih cepat",
      ],
    },
    {
      kata: "berkelanjutan",
      makna: "berlangsung terus-menerus dan dapat dipertahankan dalam jangka panjang",
      salah: [
        "berlangsung sangat cepat dalam waktu yang singkat",
        "dilakukan hanya sekali tetapi dengan biaya sangat besar",
        "dikerjakan berganti-ganti oleh pihak yang berbeda-beda",
        "diteruskan kepada generasi berikutnya tanpa perubahan apa pun",
      ],
    },
  ],
  paragraf: (p) => [
    `${p.daerah} dikenal sebagai penghasil ${p.komoditas.nama} sejak puluhan tahun silam. ` +
      `Namun selama bertahun-tahun hasil panennya dijual mentah kepada pengumpul dengan harga yang ditentukan sepihak. ` +
      `Pada tahun ${p.tahunAwal}, tercatat ${ribuan(p.petani)} petani menggantungkan hidup pada komoditas ini, ` +
      `sementara harga yang mereka terima hanya ${ribuan(p.hargaAwal)} rupiah per ${p.komoditas.satuanHarga}. ` +
      `Sebagian besar dari mereka mengolah lahan sempit di ${p.komoditas.tempat} dan tidak memiliki alat pengolahan sendiri. ` +
      `Keadaan itu membuat mereka sulit menawar, apalagi menentukan mutu barang yang dijual.`,

    `Perubahan mulai terasa ketika pemerintah daerah bersama sebuah lembaga pendamping menjalankan program pelatihan pascapanen. ` +
      `Program itu berjalan selama ${p.bulanProgram} bulan dan diikuti ${ribuan(p.pesertaLatih)} petani. ` +
      `Materinya sederhana tetapi jarang diajarkan sebelumnya: memilah hasil panen menurut mutu, mengeringkannya dengan kadar air yang tepat, ` +
      `serta mengemasnya agar tidak rusak selama pengangkutan. ` +
      `Pendampingan tidak berhenti pada pelatihan. Petugas lapangan datang berkala ke ${ribuan(p.desa)} desa untuk memastikan cara baru itu benar-benar dijalankan, ` +
      `bukan sekadar dicatat dalam buku laporan.`,

    `Hasilnya terlihat pada tahun ${p.tahunAkhir}. Harga yang diterima petani naik menjadi ${ribuan(p.hargaAkhir)} rupiah per ${p.komoditas.satuanHarga}, ` +
      `atau naik ${desimal(p.kenaikanPersen)} persen dibanding tahun ${p.tahunAwal}. ` +
      `Yang menarik, jumlah panennya sendiri hanya bertambah tipis, dari ${ribuan(p.panenAwal)} menjadi ${ribuan(p.panenAkhir)} ${p.komoditas.satuan} setahun. ` +
      `Dengan kata lain, tambahan pendapatan itu datang dari mutu, bukan dari banyaknya barang. ` +
      `Pembeli bersedia membayar lebih karena barang yang diterimanya seragam dan terjaga. ` +
      `Pengalaman ${p.daerah} menunjukkan bahwa memperbaiki cara kerja kadang lebih membuahkan hasil daripada memperluas lahan.`,
  ],
  fakta: (p) => [
    {
      tanya: `Berapa harga yang diterima petani pada tahun ${p.tahunAwal}?`,
      jawab: `${ribuan(p.hargaAwal)} rupiah per ${p.komoditas.satuanHarga}`,
      salah: [
        `${ribuan(p.hargaAkhir)} rupiah per ${p.komoditas.satuanHarga}`,
        `${ribuan(p.petani)} rupiah per ${p.komoditas.satuanHarga}`,
        `${ribuan(p.panenAwal)} rupiah per ${p.komoditas.satuanHarga}`,
        `${ribuan(p.hargaAwal * 2)} rupiah per ${p.komoditas.satuanHarga}`,
      ],
    },
    {
      tanya: `Berapa banyak petani yang mengikuti pelatihan pascapanen?`,
      jawab: `${ribuan(p.pesertaLatih)} petani`,
      salah: [
        `${ribuan(p.petani)} petani`,
        `${ribuan(p.desa)} petani`,
        `${ribuan(p.pesertaLatih * 2)} petani`,
        `${ribuan(p.bulanProgram)} petani`,
      ],
    },
    {
      tanya: `Berapa lama program pelatihan itu berjalan?`,
      jawab: `${p.bulanProgram} bulan`,
      salah: [
        `${p.bulanProgram + 6} bulan`,
        `${p.desa} bulan`,
        `${p.tahunAkhir - p.tahunAwal} bulan`,
        `${p.bulanProgram * 2} bulan`,
      ],
    },
  ],
  /** Pernyataan benar dan salah untuk soal majemuk serta Benar/Salah. */
  pernyataan: (p) => ({
    benar: [
      `Harga yang diterima petani pada tahun ${p.tahunAkhir} adalah ${ribuan(p.hargaAkhir)} rupiah per ${p.komoditas.satuanHarga}.`,
      `Program pelatihan pascapanen diikuti ${ribuan(p.pesertaLatih)} petani.`,
      `Petugas lapangan mendatangi ${ribuan(p.desa)} desa secara berkala.`,
      `Jumlah panen bertambah dari ${ribuan(p.panenAwal)} menjadi ${ribuan(p.panenAkhir)} ${p.komoditas.satuan} setahun.`,
    ],
    salah: [
      `Harga yang diterima petani pada tahun ${p.tahunAkhir} adalah ${ribuan(p.hargaAwal)} rupiah per ${p.komoditas.satuanHarga}.`,
      `Kenaikan pendapatan petani disebabkan panennya berlipat ganda.`,
      `Program pelatihan berlangsung selama ${p.bulanProgram * 3} bulan.`,
      `Seluruh petani di ${p.daerah} telah memiliki alat pengolahan sendiri sejak tahun ${p.tahunAwal}.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? alurLangkah({
          judul: `Tahapan program pendampingan pascapanen di ${p.daerah}`,
          langkah: [
            "Memilah hasil panen menurut mutu",
            "Mengeringkan sampai kadar air tepat",
            "Mengemas agar tidak rusak diangkut",
            `Pendampingan berkala ke ${ribuan(p.desa)} desa`,
          ],
          keterangan: `Program berjalan ${p.bulanProgram} bulan dan diikuti ${ribuan(p.pesertaLatih)} petani.`,
        })
      : batangBanding({
          judul: `Harga ${p.komoditas.nama} yang diterima petani ${p.daerah}`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [{ nama: `Harga per ${p.komoditas.satuanHarga}`, nilai: [p.hargaAwal, p.hargaAkhir] }],
          labelY: "rupiah",
        }),

  bacaGambar: (p) => ({
    tanya: `Berdasarkan grafik tersebut, berapa rupiah kenaikan harga per ${p.komoditas.satuanHarga} yang diterima petani dari tahun ${p.tahunAwal} ke tahun ${p.tahunAkhir}?`,
    jawab: `${ribuan(p.hargaAkhir - p.hargaAwal)} rupiah`,
    salah: [
      { teks: `${ribuan(p.hargaAkhir)} rupiah`, alasan: "Keliru. Angka ini adalah harga pada tahun terakhir, bukan selisih kedua batangnya. Yang ditanyakan adalah kenaikannya." },
      { teks: `${ribuan(p.hargaAwal)} rupiah`, alasan: "Keliru. Angka ini adalah harga pada tahun awal, yaitu batang yang lebih pendek — bukan selisih keduanya." },
      { teks: `${ribuan(p.hargaAwal + p.hargaAkhir)} rupiah`, alasan: "Keliru. Kedua batang dijumlahkan, padahal yang diminta selisihnya. Menjumlahkan harga dua tahun tidak bermakna apa pun." },
      { teks: `${ribuan(Math.round((p.hargaAkhir - p.hargaAwal) / 2))} rupiah`, alasan: "Keliru. Selisihnya dibagi dua, seolah kenaikannya dibagi rata ke dua tahun. Grafiknya menunjukkan selisih utuh." },
    ],
    jalan: [
      `Baca tinggi batang tahun ${p.tahunAwal}: ${ribuan(p.hargaAwal)} rupiah.`,
      `Baca tinggi batang tahun ${p.tahunAkhir}: ${ribuan(p.hargaAkhir)} rupiah.`,
      `Kurangkan: $${ribuan(p.hargaAkhir)} - ${ribuan(p.hargaAwal)} = ${ribuan(p.hargaAkhir - p.hargaAwal)}$ rupiah.`,
    ],
  }),
};

/* ── Templat 2: pemulihan lingkungan ─────────────────────────────────────── */
const TEMPLAT_LINGKUNGAN = {
  id: "lingkungan",
  judul: (p) => `Menanam Kembali ${p.ekosistem.nama} di ${p.daerah}`,
  idePokok:
    "Pemulihan lingkungan berhasil bila warga setempat ikut merawatnya, sebab penanaman saja tidak menjamin tanaman itu bertahan hidup.",
  simpulan:
    "Angka tanaman yang bertahan hidup lebih menentukan keberhasilan daripada jumlah bibit yang ditanam.",
  kata: [
    {
      kata: "rehabilitasi",
      makna: "usaha memulihkan sesuatu kembali kepada keadaan semula yang lebih baik",
      salah: [
        "usaha mengganti sesuatu yang rusak dengan barang yang sama sekali baru",
        "usaha memindahkan penduduk ke wilayah yang lebih aman",
        "usaha membagi wilayah menjadi beberapa kawasan pengelolaan",
        "usaha mencatat kerusakan agar dapat diajukan sebagai ganti rugi",
      ],
    },
    {
      kata: "swadaya",
      /* Panjang kunci dan distraktor dijaga setara. Kunci yang jauh lebih
         panjang membocorkan jawaban tanpa siswa perlu memahami katanya —
         cacat yang paling sering lolos pada soal makna kata. */
      makna: "dikerjakan dengan kekuatan dan biaya sendiri tanpa bantuan pihak lain",
      salah: [
        "dikerjakan bersama oleh beberapa lembaga pemerintah yang ditunjuk",
        "dibiayai sepenuhnya oleh sumbangan yang datang dari luar negeri",
        "dikerjakan secara bergiliran menurut jadwal yang telah ditetapkan",
        "diserahkan kepada perusahaan yang dipilih melalui proses lelang",
      ],
    },
  ],
  paragraf: (p) => [
    `Pesisir ${p.daerah} pernah kehilangan sebagian besar ${p.ekosistem.nama}-nya. ` +
      `Catatan pemerintah daerah menunjukkan luasnya menyusut dari ${ribuan(p.luasAwal)} hektare pada tahun ${p.tahunAwal} ` +
      `menjadi ${ribuan(p.luasSusut)} hektare sepuluh tahun kemudian. ` +
      `Penyebabnya beragam: pembukaan tambak, penebangan untuk kayu bakar, serta abrasi yang tidak tertahan lagi. ` +
      `Akibatnya terasa langsung oleh warga. Air laut mulai masuk ke lahan pertanian, dan hasil tangkapan nelayan ${p.ekosistem.dampak} menurun.`,

    `Program rehabilitasi dimulai pada tahun ${p.tahunProgram} dengan menanam ${ribuan(p.bibit)} bibit. ` +
      `Pada mulanya, penanaman dikerjakan secara serentak dalam waktu singkat, lalu ditinggalkan. ` +
      `Hasilnya mengecewakan: hanya ${desimal(p.hidupAwalPersen)} persen bibit yang bertahan sampai tahun berikutnya. ` +
      `Setelah ditelaah, sebabnya bukan pada jenis bibitnya, melainkan pada tidak adanya yang merawat setelah penanaman selesai. ` +
      `Bibit yang tertimbun sampah atau tergeser arus tidak ada yang menggantinya.`,

    `Cara kerja kemudian diubah. Sebanyak ${ribuan(p.kelompok)} kelompok warga dilibatkan sejak awal dan diberi tanggung jawab atas petak masing-masing. ` +
      `Mereka bekerja secara swadaya, dengan pemerintah daerah menyediakan bibit dan pelatihan singkat. ` +
      `Pada tahun ${p.tahunAkhir}, bibit yang bertahan hidup naik menjadi ${desimal(p.hidupAkhirPersen)} persen, ` +
      `dan luas ${p.ekosistem.nama} pulih menjadi ${ribuan(p.luasAkhir)} hektare. ` +
      `Pengalaman ini menegaskan satu hal sederhana: menanam adalah pekerjaan sehari, sedangkan merawat adalah pekerjaan bertahun-tahun. ` +
      `Yang menentukan bukan berapa banyak bibit yang ditancapkan, melainkan berapa banyak yang akhirnya tumbuh.`,
  ],
  fakta: (p) => [
    {
      tanya: `Berapa luas ${p.ekosistem.nama} pada tahun ${p.tahunAwal}?`,
      jawab: `${ribuan(p.luasAwal)} hektare`,
      salah: [
        `${ribuan(p.luasSusut)} hektare`,
        `${ribuan(p.luasAkhir)} hektare`,
        `${ribuan(p.bibit)} hektare`,
        `${ribuan(p.luasAwal * 2)} hektare`,
      ],
    },
    {
      tanya: `Berapa banyak bibit yang ditanam pada awal program?`,
      jawab: `${ribuan(p.bibit)} bibit`,
      salah: [
        `${ribuan(p.kelompok)} bibit`,
        `${ribuan(p.luasAwal)} bibit`,
        `${ribuan(p.bibit * 2)} bibit`,
        `${ribuan(Math.round(p.bibit / 2))} bibit`,
      ],
    },
    {
      tanya: `Berapa persen bibit yang bertahan hidup pada tahun ${p.tahunAkhir}?`,
      jawab: `${desimal(p.hidupAkhirPersen)} persen`,
      salah: [
        `${desimal(p.hidupAwalPersen)} persen`,
        `${desimal(p.hidupAkhirPersen + 10)} persen`,
        `${desimal(100 - p.hidupAkhirPersen)} persen`,
        `${desimal(p.hidupAwalPersen + p.hidupAkhirPersen)} persen`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `Luas ${p.ekosistem.nama} pada tahun ${p.tahunAwal} adalah ${ribuan(p.luasAwal)} hektare.`,
      `Program rehabilitasi dimulai pada tahun ${p.tahunProgram} dengan menanam ${ribuan(p.bibit)} bibit.`,
      `Sebanyak ${ribuan(p.kelompok)} kelompok warga dilibatkan dan diberi tanggung jawab atas petaknya.`,
      `Bibit yang bertahan hidup naik dari ${desimal(p.hidupAwalPersen)} persen menjadi ${desimal(p.hidupAkhirPersen)} persen.`,
    ],
    salah: [
      `Luas ${p.ekosistem.nama} pada tahun ${p.tahunAwal} adalah ${ribuan(p.luasSusut)} hektare.`,
      `Kegagalan penanaman pertama disebabkan jenis bibitnya yang keliru.`,
      `Program rehabilitasi sepenuhnya dibiayai bantuan dari luar negeri.`,
      `Bibit yang bertahan hidup pada awal program mencapai ${desimal(p.hidupAkhirPersen)} persen.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? batangBanding({
          judul: `Bibit ${p.ekosistem.nama} yang bertahan hidup di ${p.daerah}`,
          kategori: ["Penanaman serentak", "Penanaman berkelompok"],
          seri: [{ nama: "Bibit bertahan hidup", nilai: [p.hidupAwalPersen, p.hidupAkhirPersen] }],
          labelY: "persen",
        })
      : garisTren({
          judul: `Luas ${p.ekosistem.nama} di ${p.daerah}`,
          titik: [
            { x: p.tahunAwal, y: p.luasAwal },
            { x: p.tahunProgram, y: p.luasSusut },
            { x: p.tahunAkhir, y: p.luasAkhir },
          ],
          labelX: "tahun",
          labelY: "hektare",
          // Soalnya menanyakan titik terendah, jadi ketiga titik harus berangka.
          labelSemua: true,
        }),

  bacaGambar: (p) => ({
    tanya: `Berdasarkan grafik tersebut, berapa hektare luas ${p.ekosistem.nama} yang pulih antara tahun ${p.tahunProgram} dan tahun ${p.tahunAkhir}?`,
    jawab: `${ribuan(p.luasAkhir - p.luasSusut)} hektare`,
    salah: [
      { teks: `${ribuan(p.luasAwal - p.luasSusut)} hektare`, alasan: `Keliru. Angka ini adalah luas yang HILANG antara tahun ${p.tahunAwal} dan ${p.tahunProgram} — bagian kurva yang menurun, bukan yang menaik.` },
      { teks: `${ribuan(p.luasAkhir)} hektare`, alasan: "Keliru. Angka ini adalah luas pada titik terakhir kurva, bukan selisihnya terhadap titik terendah." },
      { teks: `${ribuan(p.luasAwal - p.luasAkhir)} hektare`, alasan: `Keliru. Angka ini adalah luas yang belum pulih bila dibandingkan tahun ${p.tahunAwal}, bukan luas yang bertambah sejak titik terendah.` },
      { teks: `${ribuan(p.luasSusut)} hektare`, alasan: "Keliru. Angka ini adalah luas pada titik terendah kurva, yaitu titik awal pemulihan — bukan besarnya pemulihan." },
    ],
    jalan: [
      `Cari titik terendah kurva, yaitu tahun ${p.tahunProgram}: ${ribuan(p.luasSusut)} hektare.`,
      `Cari titik terakhir kurva, yaitu tahun ${p.tahunAkhir}: ${ribuan(p.luasAkhir)} hektare.`,
      `Kurangkan: $${ribuan(p.luasAkhir)} - ${ribuan(p.luasSusut)} = ${ribuan(p.luasAkhir - p.luasSusut)}$ hektare.`,
    ],
  }),
};

/* ── Templat 3: literasi dan perpustakaan ────────────────────────────────── */
const TEMPLAT_LITERASI = {
  id: "literasi",
  judul: (p) => `Perpustakaan Kecil yang Mengubah Kebiasaan di ${p.daerah}`,
  idePokok:
    "Kebiasaan membaca tumbuh bila bahan bacaan mudah dijangkau dan kegiatannya dirancang menarik, bukan sekadar karena jumlah bukunya banyak.",
  simpulan:
    "Kunjungan meningkat setelah letak perpustakaan didekatkan dan jam bukanya disesuaikan dengan waktu luang warga.",
  kata: [
    {
      kata: "aksesibilitas",
      makna: "keadaan mudah dijangkau atau dicapai oleh orang yang membutuhkannya",
      salah: [
        "keadaan tersedia dalam jumlah yang sangat banyak",
        "keadaan terjaga keamanannya dari kerusakan dan kehilangan",
        "keadaan tersusun rapi menurut aturan penomoran tertentu",
        "keadaan dikenal luas oleh masyarakat melalui pemberitaan",
      ],
    },
    {
      kata: "berkala",
      makna: "dilakukan berulang menurut selang waktu yang tetap",
      salah: [
        "terjadi tiba-tiba tanpa dapat diperkirakan sebelumnya",
        "dilakukan hanya pada saat benar-benar dibutuhkan",
        "berlangsung terus-menerus tanpa pernah berhenti sejenak",
        "dikerjakan bersama-sama oleh banyak orang sekaligus",
      ],
    },
  ],
  paragraf: (p) => [
    `Selama bertahun-tahun, satu-satunya perpustakaan di ${p.daerah} berdiri di pusat kabupaten. ` +
      `Koleksinya tidak sedikit, tercatat ${ribuan(p.koleksiAwal)} judul pada tahun ${p.tahunAwal}. ` +
      `Namun jumlah pengunjungnya hanya ${ribuan(p.kunjunganAwal)} orang sepanjang tahun itu. ` +
      `Bagi warga yang tinggal di ${p.komoditas.tempat}, perjalanan ke pusat kabupaten menghabiskan waktu berjam-jam. ` +
      `Jam bukanya pun bertabrakan dengan waktu kerja: pukul delapan pagi hingga pukul tiga sore pada hari kerja saja.`,

    `Pemerintah daerah kemudian mencoba pendekatan lain. Alih-alih menambah koleksi di satu tempat, ` +
      `mereka membuka ${ribuan(p.pojokBaca)} pojok baca di balai desa dan menjalankan ${p.motorKeliling} motor perpustakaan keliling. ` +
      `Setiap pojok baca menerima kiriman buku secara berkala, dan koleksinya dirotasi setiap ${p.bulanRotasi} bulan agar tidak membosankan. ` +
      `Jam layanan diubah menjadi sore hingga malam, menyesuaikan waktu pulang warga dari kebun dan pasar. ` +
      `Kegiatan membaca nyaring untuk anak diadakan setiap akhir pekan.`,

    `Dalam ${p.tahunAkhir - p.tahunAwal} tahun, jumlah kunjungan melonjak menjadi ${ribuan(p.kunjunganAkhir)} orang pada tahun ${p.tahunAkhir}. ` +
      `Jumlah koleksinya sendiri hanya bertambah menjadi ${ribuan(p.koleksiAkhir)} judul — kenaikan yang jauh lebih kecil daripada kenaikan kunjungannya. ` +
      `Petugas mencatat bahwa pengunjung terbanyak datang pada rentang pukul empat hingga tujuh malam, waktu yang dahulu justru perpustakaan sudah tutup. ` +
      `Pengalaman ${p.daerah} memperlihatkan bahwa persoalannya sejak awal bukan pada sedikitnya buku, ` +
      `melainkan pada jauhnya jarak dan tidak cocoknya waktu layanan.`,
  ],
  fakta: (p) => [
    {
      tanya: `Berapa jumlah pengunjung perpustakaan pada tahun ${p.tahunAwal}?`,
      jawab: `${ribuan(p.kunjunganAwal)} orang`,
      salah: [
        `${ribuan(p.kunjunganAkhir)} orang`,
        `${ribuan(p.koleksiAwal)} orang`,
        `${ribuan(p.pojokBaca)} orang`,
        `${ribuan(p.kunjunganAwal * 2)} orang`,
      ],
    },
    {
      tanya: `Berapa banyak pojok baca yang dibuka di balai desa?`,
      jawab: `${ribuan(p.pojokBaca)} pojok baca`,
      salah: [
        `${ribuan(p.motorKeliling)} pojok baca`,
        `${ribuan(p.bulanRotasi)} pojok baca`,
        `${ribuan(p.pojokBaca * 2)} pojok baca`,
        `${ribuan(p.koleksiAwal)} pojok baca`,
      ],
    },
    {
      tanya: `Setiap berapa bulan koleksi pojok baca dirotasi?`,
      jawab: `${p.bulanRotasi} bulan`,
      salah: [
        `${p.bulanRotasi + 3} bulan`,
        `${p.motorKeliling} bulan`,
        `${p.bulanRotasi * 2} bulan`,
        `${p.tahunAkhir - p.tahunAwal} bulan`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `Jumlah kunjungan pada tahun ${p.tahunAkhir} mencapai ${ribuan(p.kunjunganAkhir)} orang.`,
      `Pemerintah daerah membuka ${ribuan(p.pojokBaca)} pojok baca di balai desa.`,
      `Koleksi pojok baca dirotasi setiap ${p.bulanRotasi} bulan.`,
      `Jumlah koleksi bertambah dari ${ribuan(p.koleksiAwal)} menjadi ${ribuan(p.koleksiAkhir)} judul.`,
    ],
    salah: [
      `Jumlah kunjungan pada tahun ${p.tahunAwal} mencapai ${ribuan(p.kunjunganAkhir)} orang.`,
      `Kenaikan kunjungan terjadi karena jumlah koleksi bertambah berlipat ganda.`,
      `Perpustakaan keliling dijalankan dengan ${p.motorKeliling * 5} motor.`,
      `Jam layanan perpustakaan tetap dipertahankan pada pagi hingga sore hari.`,
    ],
  }),

  /* Kedua deret sengaja ditaruh pada satu sumbu meski satuannya berbeda jauh.
     Justru timpangnya itulah pesan bacaannya: koleksi nyaris tidak bertambah,
     sedangkan kunjungan melonjak berlipat. */
  infografik: (p, ragam) =>
    ragam === 1
      ? piktogramBaris({
          judul: `Kunjungan perpustakaan ${p.daerah}`,
          baris: [
            { label: String(p.tahunAwal), nilai: p.kunjunganAwal },
            { label: String(p.tahunAkhir), nilai: p.kunjunganAkhir },
          ],
          perLambang: Math.max(100, Math.round(p.kunjunganAkhir / 8 / 100) * 100),
          jenis: "orang",
          satuan: "pengunjung",
        })
      : batangBanding({
          judul: `Koleksi dan kunjungan perpustakaan ${p.daerah}`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [
            { nama: "Koleksi (judul)", nilai: [p.koleksiAwal, p.koleksiAkhir] },
            { nama: "Kunjungan (orang)", nilai: [p.kunjunganAwal, p.kunjunganAkhir] },
          ],
          labelY: "jumlah",
        }),

  bacaGambar: (p) => ({
    tanya: `Berdasarkan grafik tersebut, berapa kali lipat jumlah kunjungan pada tahun ${p.tahunAkhir} dibanding tahun ${p.tahunAwal}?`,
    jawab: `${p.kunjunganAkhir / p.kunjunganAwal} kali lipat`,
    salah: [
      { teks: `${p.koleksiAkhir / p.koleksiAwal < 2 ? 2 : 3} kali lipat`, alasan: "Keliru. Yang dibandingkan adalah batang koleksi, bukan batang kunjungan. Justru perbedaan keduanya yang menjadi pokok bacaannya." },
      { teks: `${p.kunjunganAkhir / p.kunjunganAwal + 1} kali lipat`, alasan: "Keliru. Selisihnya ikut dihitung sebagai satu lipatan tambahan. Kelipatan diperoleh dengan membagi, bukan membagi lalu menambah satu." },
      { teks: `${ribuan(p.kunjunganAkhir - p.kunjunganAwal)} kali lipat`, alasan: "Keliru. Angka ini adalah SELISIH kunjungan dalam satuan orang, bukan kelipatannya." },
      { teks: `${p.kunjunganAkhir / p.kunjunganAwal - 1} kali lipat`, alasan: "Keliru. Ini adalah pertambahannya relatif terhadap tahun awal, sedangkan yang ditanyakan berapa kali lipat jumlah akhirnya terhadap jumlah awal." },
    ],
    jalan: [
      `Baca batang kunjungan tahun ${p.tahunAwal}: ${ribuan(p.kunjunganAwal)} orang.`,
      `Baca batang kunjungan tahun ${p.tahunAkhir}: ${ribuan(p.kunjunganAkhir)} orang.`,
      `Bagi keduanya: $${ribuan(p.kunjunganAkhir)} : ${ribuan(p.kunjunganAwal)} = ${p.kunjunganAkhir / p.kunjunganAwal}$ kali lipat.`,
    ],
  }),
};

/* ── Templat 4: kesehatan masyarakat ─────────────────────────────────────── */
const TEMPLAT_KESEHATAN = {
  id: "kesehatan",
  judul: (p) => `Menekan Angka ${p.masalah.nama} di ${p.daerah}`,
  idePokok:
    "Penanganan masalah kesehatan masyarakat menuntut perbaikan kebiasaan sehari-hari, tidak cukup dengan menambah jumlah petugas dan obat.",
  simpulan:
    "Penurunan angka kasus terjadi setelah penyuluhan menyasar keluarga, bukan hanya menunggu warga datang ke fasilitas kesehatan.",
  kata: [
    {
      kata: "prevalensi",
      makna: "jumlah kasus penyakit pada satu kelompok penduduk",
      salah: [
        "kecepatan menularnya penyakit dari satu orang ke orang lain",
        "tingkat keparahan gejala yang dialami seorang penderita",
        "biaya yang dibutuhkan untuk mengobati seorang penderita",
        "lamanya waktu yang dibutuhkan seseorang untuk sembuh",
      ],
    },
    {
      kata: "menyasar",
      makna: "menjadikan sesuatu sebagai tujuan yang dituju secara sengaja",
      salah: [
        "melewati sesuatu tanpa sengaja karena kurang teliti",
        "membagi sesuatu menjadi beberapa bagian yang sama besar",
        "mengganti tujuan semula dengan tujuan yang lebih mudah",
        "menunda pelaksanaan sesuatu hingga waktu yang lebih tepat",
      ],
    },
  ],
  paragraf: (p) => [
    `Dinas kesehatan ${p.daerah} mencatat prevalensi ${p.masalah.nama} sebesar ${desimal(p.prevalensiAwal)} persen pada tahun ${p.tahunAwal}. ` +
      `Angka itu berada di atas rata-rata provinsi dan menempatkan kabupaten ini pada urutan yang mengkhawatirkan. ` +
      `Pada mulanya penanganan dipusatkan di puskesmas: menambah ${p.petugas} tenaga kesehatan dan memperbanyak persediaan ${p.masalah.bantuan}. ` +
      `Namun setelah dua tahun berjalan, penurunannya tipis saja. ` +
      `Petugas menemukan sebabnya ketika menelusuri ke rumah-rumah: banyak keluarga tidak datang ke puskesmas karena merasa anaknya tidak sakit.`,

    `Pendekatan lalu diubah. Sebanyak ${ribuan(p.kader)} kader dilatih dan ditugaskan mengunjungi keluarga secara berkala, ` +
      `bukan menunggu keluarga datang. Kunjungan dilakukan setiap ${p.bulanKunjungan} bulan ke setiap rumah yang memiliki anak balita. ` +
      `Kader tidak hanya menimbang dan mencatat, tetapi juga memasak bersama ibu-ibu untuk menunjukkan cara mengolah bahan pangan setempat. ` +
      `Kegiatan ini menjangkau ${ribuan(p.keluarga)} keluarga di ${ribuan(p.desa)} desa.`,

    `Hasilnya tampak pada tahun ${p.tahunAkhir}. Prevalensi ${p.masalah.nama} turun menjadi ${desimal(p.prevalensiAkhir)} persen, ` +
      `atau berkurang ${desimal(p.turunPoin)} poin persen dibanding tahun ${p.tahunAwal}. ` +
      `Jumlah tenaga kesehatan pada periode itu tidak bertambah lagi, bahkan persediaan ${p.masalah.bantuan} sedikit berkurang karena kebutuhannya menurun. ` +
      `Kepala dinas menyimpulkan bahwa yang berubah bukan banyaknya sumber daya, melainkan cara menjangkau warga. ` +
      `Masalah kesehatan yang berakar pada kebiasaan sehari-hari memang tidak selesai hanya dengan menunggu di ruang periksa.`,
  ],
  fakta: (p) => [
    {
      tanya: `Berapa prevalensi ${p.masalah.nama} pada tahun ${p.tahunAwal}?`,
      jawab: `${desimal(p.prevalensiAwal)} persen`,
      salah: [
        `${desimal(p.prevalensiAkhir)} persen`,
        `${desimal(p.turunPoin)} persen`,
        `${desimal(p.prevalensiAwal + 5)} persen`,
        `${desimal(100 - p.prevalensiAwal)} persen`,
      ],
    },
    {
      tanya: `Berapa banyak kader yang dilatih untuk mengunjungi keluarga?`,
      jawab: `${ribuan(p.kader)} kader`,
      salah: [
        `${ribuan(p.petugas)} kader`,
        `${ribuan(p.desa)} kader`,
        `${ribuan(p.kader * 2)} kader`,
        `${ribuan(p.keluarga)} kader`,
      ],
    },
    {
      tanya: `Setiap berapa bulan kader mengunjungi rumah yang memiliki anak balita?`,
      jawab: `${p.bulanKunjungan} bulan`,
      salah: [
        `${p.bulanKunjungan + 2} bulan`,
        `${p.petugas} bulan`,
        `${p.bulanKunjungan * 3} bulan`,
        `${p.tahunAkhir - p.tahunAwal} bulan`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `Prevalensi ${p.masalah.nama} pada tahun ${p.tahunAkhir} adalah ${desimal(p.prevalensiAkhir)} persen.`,
      `Sebanyak ${ribuan(p.kader)} kader dilatih untuk mengunjungi keluarga.`,
      `Kegiatan kunjungan menjangkau ${ribuan(p.keluarga)} keluarga di ${ribuan(p.desa)} desa.`,
      `Kunjungan ke rumah balita dilakukan setiap ${p.bulanKunjungan} bulan.`,
    ],
    salah: [
      `Prevalensi ${p.masalah.nama} pada tahun ${p.tahunAkhir} adalah ${desimal(p.prevalensiAwal)} persen.`,
      `Penurunan angka kasus terjadi karena jumlah tenaga kesehatan terus ditambah.`,
      `Kader hanya bertugas menimbang dan mencatat tanpa kegiatan lain.`,
      `Persediaan ${p.masalah.bantuan} terus ditambah hingga tahun ${p.tahunAkhir}.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? lingkaranBagian({
          judul: `Keadaan balita di ${p.daerah} pada tahun ${p.tahunAkhir}`,
          bagian: [
            { nama: `Mengalami ${p.masalah.nama}`, nilai: p.prevalensiAkhir },
            { nama: "Tidak mengalami", nilai: 100 - p.prevalensiAkhir },
          ],
        })
      : batangBanding({
          judul: `Prevalensi ${p.masalah.nama} di ${p.daerah}`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [{ nama: "Prevalensi", nilai: [p.prevalensiAwal, p.prevalensiAkhir] }],
          labelY: "persen",
        }),

  bacaGambar: (p) => ({
    tanya: `Berdasarkan grafik tersebut, berapa poin persen penurunan prevalensi ${p.masalah.nama} dari tahun ${p.tahunAwal} ke tahun ${p.tahunAkhir}?`,
    jawab: `${desimal(p.turunPoin)} poin persen`,
    salah: [
      { teks: `${desimal(p.prevalensiAkhir)} poin persen`, alasan: "Keliru. Angka ini adalah tinggi batang tahun terakhir, yaitu prevalensi yang tersisa — bukan besarnya penurunan." },
      { teks: `${desimal(p.prevalensiAwal)} poin persen`, alasan: "Keliru. Angka ini adalah tinggi batang tahun awal. Penurunan hanya dapat diperoleh dengan mengurangkan kedua batang." },
      { teks: `${desimal(p.prevalensiAwal + p.prevalensiAkhir)} poin persen`, alasan: "Keliru. Kedua batang dijumlahkan, padahal yang diminta selisihnya." },
      { teks: `${desimal(Math.round((p.turunPoin / p.prevalensiAwal) * 100))} poin persen`, alasan: "Keliru. Angka ini adalah penurunan dalam PERSEN RELATIF terhadap angka awal, bukan dalam poin persen. Keduanya berbeda: turun dari 30 ke 20 berarti 10 poin persen, tetapi 33 persen relatif." },
    ],
    jalan: [
      `Baca tinggi batang tahun ${p.tahunAwal}: ${desimal(p.prevalensiAwal)} persen.`,
      `Baca tinggi batang tahun ${p.tahunAkhir}: ${desimal(p.prevalensiAkhir)} persen.`,
      `Kurangkan: $${desimal(p.prevalensiAwal)} - ${desimal(p.prevalensiAkhir)} = ${desimal(p.turunPoin)}$ poin persen.`,
    ],
  }),
};

export const TEMPLAT_BACAAN_ID = [
  TEMPLAT_KOMODITAS,
  TEMPLAT_LINGKUNGAN,
  TEMPLAT_LITERASI,
  TEMPLAT_KESEHATAN,
];

/** Acak parameter untuk sebuah templat. */
export function parameterBacaan(rng, templat) {
  const tahunAwal = rng.int(2012, 2019);
  const tahunAkhir = tahunAwal + rng.int(3, 6);
  const daerah = rng.pick(DAERAH);
  const komoditas = rng.pick(KOMODITAS);

  const dasar = { tahunAwal, tahunAkhir, daerah, komoditas };

  if (templat.id === "komoditas") {
    const hargaAwal = rng.kelipatan(8_000, 40_000, 500);
    const kenaikanPersen = rng.pick([25, 40, 50, 60, 75, 80, 100, 120]);
    const hargaAkhir = hargaAwal * (1 + kenaikanPersen / 100);
    if (!Number.isInteger(hargaAkhir)) return null;
    const panenAwal = rng.kelipatan(400, 4_000, 50);
    return {
      ...dasar,
      petani: rng.kelipatan(800, 9_000, 100),
      hargaAwal,
      hargaAkhir,
      kenaikanPersen,
      bulanProgram: rng.pick([6, 8, 9, 10, 12, 15, 18]),
      pesertaLatih: rng.kelipatan(150, 2_000, 50),
      desa: rng.int(8, 45),
      panenAwal,
      panenAkhir: panenAwal + rng.kelipatan(20, 200, 10),
    };
  }

  if (templat.id === "lingkungan") {
    const ekosistem = rng.pick([
      { nama: "hutan mangrove", dampak: "di perairan dangkal" },
      { nama: "terumbu karang", dampak: "di perairan pantai" },
      { nama: "hutan pantai", dampak: "di sekitar muara" },
      { nama: "padang lamun", dampak: "di dasar perairan" },
    ]);
    const luasAwal = rng.kelipatan(1_200, 9_000, 100);
    const luasSusut = Math.round(luasAwal * rng.pick([0.3, 0.35, 0.4, 0.45, 0.5]));
    const luasAkhir = luasSusut + rng.kelipatan(300, 2_000, 100);
    if (luasAkhir > luasAwal) return null;
    /* Bacaannya menyebut luas menyusut "sepuluh tahun kemudian", lalu program
       rehabilitasi dimulai, BARU hasilnya terlihat pada tahun akhir. Karena
       `tahunAkhir` baku hanya tiga sampai enam tahun sesudah `tahunAwal`,
       urutan itu terbalik — programnya seolah dimulai sesudah hasilnya
       diketahui. Ketahuan sewaktu ketiga tahun ini hendak diplot pada satu
       sumbu waktu, dan di situ titiknya berjalan mundur. */
    const tahunProgram = tahunAwal + rng.int(10, 12);
    return {
      ...dasar,
      ekosistem,
      luasAwal,
      luasSusut,
      luasAkhir,
      tahunProgram,
      tahunAkhir: tahunProgram + rng.int(3, 6),
      bibit: rng.kelipatan(20_000, 300_000, 5_000),
      hidupAwalPersen: rng.pick([12, 15, 18, 20, 22, 25]),
      hidupAkhirPersen: rng.pick([62, 68, 71, 75, 78, 82, 85]),
      kelompok: rng.int(12, 90),
    };
  }

  if (templat.id === "literasi") {
    const kunjunganAwal = rng.kelipatan(1_200, 9_000, 100);
    const koleksiAwal = rng.kelipatan(4_000, 20_000, 500);
    return {
      ...dasar,
      koleksiAwal,
      koleksiAkhir: koleksiAwal + rng.kelipatan(500, 4_000, 500),
      kunjunganAwal,
      kunjunganAkhir: kunjunganAwal * rng.pick([3, 4, 5, 6, 8]),
      pojokBaca: rng.int(15, 120),
      motorKeliling: rng.int(2, 9),
      bulanRotasi: rng.pick([2, 3, 4, 6]),
    };
  }

  if (templat.id === "kesehatan") {
    const masalah = rng.pick([
      { nama: "gizi kurang pada balita", bantuan: "makanan tambahan" },
      { nama: "anemia pada remaja putri", bantuan: "tablet tambah darah" },
      { nama: "kekurangan vitamin A", bantuan: "kapsul vitamin" },
      { nama: "diare pada balita", bantuan: "oralit" },
    ]);
    const prevalensiAwal = rng.pick([18, 21, 24, 27, 30, 33, 36]);
    const turunPoin = rng.pick([6, 8, 9, 11, 12, 14]);
    const prevalensiAkhir = prevalensiAwal - turunPoin;
    if (prevalensiAkhir < 4) return null;
    return {
      ...dasar,
      masalah,
      prevalensiAwal,
      prevalensiAkhir,
      turunPoin,
      petugas: rng.int(6, 40),
      kader: rng.kelipatan(120, 1_500, 20),
      bulanKunjungan: rng.pick([1, 2, 3]),
      keluarga: rng.kelipatan(1_500, 20_000, 500),
      desa: rng.int(10, 60),
    };
  }
  return null;
}

function kapital(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}
