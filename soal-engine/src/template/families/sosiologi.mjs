import { NAMA, KOTA } from "../format.mjs";
import { stratifikasi as stratifikasiSosial } from "../../gambar/ips.mjs";

/**
 * Famili Sosiologi — 30 soal per paket: 20 pilihan ganda, 6 majemuk, 4 Benar/Salah.
 *
 * BERBEDA SIFAT dari famili Matematika dan Fisika, dan perbedaan ini harus
 * disebut terus terang. Pada soal hitungan, kunci jawaban DIHITUNG oleh aturan
 * yang sama yang menyusun soalnya, sehingga benar menurut konstruksi dan bisa
 * dibuktikan ulang dari nol. Di sini tidak ada yang bisa dihitung: kebenaran
 * jawabannya bersandar pada data konsep yang dikurasi di bawah.
 *
 * Yang tetap dijamin mesin:
 *  - kunci selalu merupakan pasangan sah dari entri yang disebut pada soal;
 *  - distraktor selalu diambil dari entri LAIN pada kelompok yang sama, jadi
 *    pernyataannya benar untuk konsep lain tetapi salah untuk soal ini —
 *    distraktor yang masuk akal, bukan yang mengada-ada;
 *  - tidak ada distraktor yang kebetulan sama dengan kunci.
 *
 * Yang TIDAK dijamin mesin: kebenaran isi data itu sendiri. Itu tanggung jawab
 * penulis datanya, dan penguji `tools/uji-famili.mjs` melaporkan famili
 * semacam ini sebagai "kunci tertelusur", bukan "kunci terbukti".
 */

/* ── Teori tindakan sosial Max Weber ─────────────────────────────────────── */
const TINDAKAN_SOSIAL = [
  {
    nama: "tindakan rasional instrumental",
    ciri: "dipilih setelah menimbang cara mana yang paling efektif untuk mencapai tujuan tertentu",
    contoh: "menurunkan harga dagangan menjelang tutup pasar agar barangnya habis terjual hari itu juga",
  },
  {
    nama: "tindakan rasional berorientasi nilai",
    ciri: "dilakukan karena dianggap benar menurut nilai yang dianut, tanpa memperhitungkan untung ruginya",
    contoh: "menolak menerima uang kembalian yang berlebih meskipun tidak ada yang mengetahuinya",
  },
  {
    nama: "tindakan tradisional",
    ciri: "dilakukan karena kebiasaan yang diwariskan turun-temurun, tanpa perencanaan sadar",
    contoh: "menggelar syukuran panen setiap tahun sebagaimana dilakukan orang tuanya dahulu",
  },
  {
    nama: "tindakan afektif",
    ciri: "muncul spontan dari dorongan perasaan, bukan dari pertimbangan atau kebiasaan",
    contoh: "memeluk erat anaknya yang baru saja lolos dari kecelakaan",
  },
];

/* ── Jenis kelompok sosial ───────────────────────────────────────────────── */
const KELOMPOK_SOSIAL = [
  {
    nama: "kelompok formal",
    ciri:
      "punya aturan tertulis, susunan pengurus, dan pembagian tugas yang resmi",
    contoh:
      "organisasi siswa di sekolah yang memiliki anggaran dasar dan pengurus terpilih",
  },
  {
    nama: "kelompok informal",
    ciri:
      "tumbuh dari kedekatan pribadi tanpa aturan tertulis maupun kepengurusan resmi",
    contoh:
      "sekumpulan tetangga yang rutin berolahraga bersama setiap akhir pekan",
  },
  {
    nama: "paguyuban (gemeinschaft)",
    ciri: "ikatannya batin, bersifat alamiah, dan cenderung kekal karena tumbuh dari kedekatan pribadi",
    contoh: "kumpulan warga satu kampung halaman yang tetap saling menjenguk meski sudah merantau",
  },
  {
    nama: "patembayan (gesellschaft)",
    ciri: "ikatannya dibentuk untuk kepentingan tertentu dan berlangsung selama kepentingan itu ada",
    contoh: "serikat pekerja yang dibentuk karyawan untuk merundingkan upah dengan perusahaan",
  },
  {
    nama: "kelompok primer",
    ciri: "anggotanya sedikit, saling mengenal langsung, dan hubungannya bersifat pribadi",
    contoh: "keluarga inti yang setiap hari berbincang dan mengambil keputusan bersama",
  },
  {
    nama: "kelompok sekunder",
    ciri: "hubungan antaranggotanya tidak langsung, terbatas pada urusan tertentu, dan bersifat formal",
    contoh: "peserta rapat pemegang saham yang bertemu setahun sekali untuk membahas laporan keuangan",
  },
  {
    nama: "kelompok okupasional",
    ciri: "terbentuk dari orang-orang berprofesi sama untuk menjaga mutu dan kepentingan profesinya",
    contoh: "ikatan dokter yang menyusun kode etik dan standar praktik bagi anggotanya",
  },
];

/* ── Bentuk mobilitas sosial ─────────────────────────────────────────────── */
const MOBILITAS = [
  {
    nama: "mobilitas geografis",
    ciri:
      "perpindahan tempat tinggal yang membuka atau menutup peluang naik kedudukan",
    contoh:
      "keluarga petani pindah ke kota lalu anaknya memperoleh pekerjaan kantoran",
  },
  {
    nama: "mobilitas vertikal naik",
    ciri: "perpindahan ke kedudukan sosial yang lebih tinggi daripada kedudukan sebelumnya",
    contoh: "seorang staf diangkat menjadi kepala bagian setelah menyelesaikan pendidikan lanjutan",
  },
  {
    nama: "mobilitas vertikal turun",
    ciri: "perpindahan ke kedudukan sosial yang lebih rendah daripada kedudukan sebelumnya",
    contoh: "seorang pemilik toko beralih menjadi pegawai harian setelah usahanya bangkrut",
  },
  {
    nama: "mobilitas horizontal",
    ciri: "perpindahan kedudukan tanpa mengubah tinggi rendahnya lapisan sosial",
    contoh: "seorang guru pindah mengajar dari satu sekolah ke sekolah lain dengan jabatan yang sama",
  },
  {
    nama: "mobilitas antargenerasi",
    ciri: "perbedaan kedudukan sosial antara satu generasi dan generasi sesudahnya dalam satu keluarga",
    contoh: "anak seorang petani berhasil menjadi dokter setelah menempuh pendidikan tinggi",
  },
  {
    nama: "mobilitas intragenerasi",
    ciri: "perubahan kedudukan sosial yang dialami satu orang sepanjang hidupnya sendiri",
    contoh: "seseorang memulai karier sebagai kurir, lalu menjadi penyelia, kemudian manajer",
  },
];

/* ── Lembaga sosial dan fungsinya ────────────────────────────────────────── */
const LEMBAGA = [
  {
    nama: "lembaga keluarga",
    ciri: "menjadi tempat sosialisasi pertama sekaligus pengatur hubungan kekerabatan dan pewarisan",
    contoh: "orang tua mengajarkan sopan santun dan tata krama kepada anaknya sejak kecil",
  },
  {
    nama: "lembaga pendidikan",
    ciri: "mewariskan pengetahuan dan keterampilan secara terencana melalui jenjang yang bertingkat",
    contoh: "sekolah menyusun kurikulum berjenjang dari kelas satu hingga kelas dua belas",
  },
  {
    nama: "lembaga ekonomi",
    ciri: "mengatur produksi, distribusi, dan konsumsi barang agar kebutuhan masyarakat terpenuhi",
    contoh: "koperasi mengatur penyaluran hasil panen anggotanya dengan harga yang disepakati bersama",
  },
  {
    nama: "lembaga politik",
    ciri: "mengatur perebutan dan penggunaan kekuasaan agar berlangsung tertib dan sah",
    contoh: "komisi pemilihan menyelenggarakan pemungutan suara menurut aturan yang berlaku",
  },
  {
    nama: "lembaga agama",
    ciri: "mengatur hubungan manusia dengan Tuhan sekaligus menyediakan pedoman moral bersama",
    contoh: "pemuka agama memimpin ibadah dan memberi tuntunan perilaku bagi jemaatnya",
  },
];

/* ── Bentuk interaksi sosial ─────────────────────────────────────────────── */
const INTERAKSI = [
  {
    nama: "akulturasi",
    ciri:
      "dua kebudayaan berbaur namun ciri khas masing-masing masih dapat dikenali",
    contoh:
      "bangunan masjid kuno beratap tumpang yang meniru bentuk bangunan Jawa",
  },
  {
    nama: "pertentangan (konflik)",
    ciri:
      "perbedaan kepentingan diselesaikan dengan saling menjatuhkan pihak lawan",
    contoh:
      "dua kelompok warga saling menyerang karena berebut batas lahan",
  },
  {
    nama: "kerja sama (kooperasi)",
    ciri: "beberapa pihak berusaha bersama untuk mencapai tujuan yang sama-sama menguntungkan",
    contoh: "warga bergotong royong memperbaiki jembatan desa yang rusak diterjang banjir",
  },
  {
    nama: "akomodasi",
    ciri: "usaha meredakan pertentangan tanpa menghancurkan pihak lawan agar tercapai keseimbangan",
    contoh: "dua kelompok yang berselisih menerima keputusan pihak ketiga yang mereka tunjuk bersama",
  },
  {
    nama: "asimilasi",
    ciri: "dua kebudayaan berbaur sedemikian rupa sehingga ciri khas masing-masing memudar",
    contoh: "keturunan pendatang dan penduduk asli lama-kelamaan memakai satu bahasa sehari-hari yang sama",
  },
  {
    nama: "persaingan (kompetisi)",
    ciri: "beberapa pihak berlomba mencapai keuntungan tanpa disertai ancaman atau kekerasan",
    contoh: "dua toko di satu jalan berlomba memberi pelayanan terbaik untuk menarik pembeli",
  },
  {
    nama: "kontravensi",
    ciri: "sikap tidak senang yang disembunyikan, berada di antara persaingan dan pertentangan terbuka",
    contoh: "seorang pegawai menyebarkan keraguan tentang rencana atasannya tanpa menolaknya terang-terangan",
  },
];

/* ── Tingkatan norma sosial ──────────────────────────────────────────────── */
const NORMA = [
  {
    nama: "mode (fashion)",
    ciri:
      "cara berperilaku yang diikuti banyak orang dalam waktu singkat lalu ditinggalkan",
    contoh:
      "gaya potongan rambut tertentu yang ramai ditiru pelajar selama beberapa bulan",
  },
  {
    nama: "cara (usage)",
    ciri: "daya ikatnya paling lemah, dan pelanggarnya hanya menuai celaan ringan",
    contoh: "seseorang bersendawa keras saat makan bersama sehingga ditegur dengan gurauan",
  },
  {
    nama: "kebiasaan (folkways)",
    ciri: "perbuatan berulang yang dianggap baik, dan pelanggarnya dinilai kurang sopan",
    contoh: "warga membiasakan diri memberi salam ketika berpapasan dengan tetangga",
  },
  {
    nama: "tata kelakuan (mores)",
    ciri: "bersandar pada nilai moral, sehingga pelanggarnya mendapat sanksi sosial yang keras",
    contoh: "seseorang dikucilkan warga sekampung karena ketahuan berbuat curang berulang kali",
  },
  {
    nama: "adat istiadat (custom)",
    ciri: "berakar kuat dalam tradisi, dan pelanggarnya dapat dikenai sanksi adat yang berat",
    contoh: "seseorang dikenai denda adat karena melanggar pantangan yang dijaga turun-temurun",
  },
  {
    nama: "hukum (laws)",
    ciri: "ditulis resmi oleh negara dan sanksinya dijatuhkan lembaga yang berwenang",
    contoh: "seorang pengendara dikenai denda oleh pengadilan karena melanggar aturan lalu lintas",
  },
];

/* ── Bentuk sosialisasi ──────────────────────────────────────────────────── */
const SOSIALISASI = [
  {
    nama: "sosialisasi primer",
    ciri: "berlangsung pertama kali dalam keluarga dan membentuk dasar kepribadian anak",
    contoh: "seorang balita belajar berbicara dan mengenal nama benda dari orang tuanya",
  },
  {
    nama: "sosialisasi sekunder",
    ciri: "berlangsung di luar keluarga dan mengenalkan peran baru di lingkungan yang lebih luas",
    contoh: "seorang karyawan baru mempelajari aturan dan budaya kerja di kantornya",
  },
  {
    nama: "sosialisasi represif",
    ciri: "menekankan hukuman atas kesalahan dan menuntut kepatuhan pada perintah",
    contoh: "orang tua memberi hukuman setiap kali anaknya melanggar aturan tanpa membahas alasannya",
  },
  {
    nama: "sosialisasi partisipatoris",
    ciri: "menekankan imbalan dan mengajak anak berdialog sehingga ia memahami alasan aturannya",
    contoh: "orang tua memuji anaknya yang jujur dan menjelaskan mengapa kejujuran itu penting",
  },
  {
    nama: "sosialisasi antisipatoris",
    ciri: "mempelajari lebih dahulu peran yang belum dijalani sebagai persiapan menghadapinya",
    contoh: "seorang siswa magang mempelajari cara kerja profesi yang ia cita-citakan",
  },
];

/* ── Bentuk penyimpangan sosial ──────────────────────────────────────────── */
const PENYIMPANGAN = [
  {
    nama: "penyimpangan situasional",
    ciri:
      "muncul karena tekanan keadaan tertentu, bukan karena watak pelakunya",
    contoh:
      "seseorang mencuri makanan setelah berhari-hari tidak memperoleh penghasilan",
  },
  {
    nama: "penyimpangan sistemik",
    ciri:
      "dilakukan secara terpola oleh orang-orang di dalam sebuah organisasi",
    contoh:
      "pungutan tidak resmi yang sudah menjadi kebiasaan pada sebuah kantor pelayanan",
  },
  {
    nama: "penyimpangan primer",
    ciri: "bersifat sementara dan pelakunya masih diterima masyarakat sebagai anggota yang wajar",
    contoh: "seorang siswa terlambat masuk sekolah satu kali karena bangun kesiangan",
  },
  {
    nama: "penyimpangan sekunder",
    ciri: "dilakukan berulang sehingga pelakunya dicap menyimpang oleh masyarakat",
    contoh: "seseorang berkali-kali tertangkap mencuri sehingga dikenal sebagai pencuri di kampungnya",
  },
  {
    nama: "penyimpangan individual",
    ciri: "dilakukan seorang diri tanpa keterlibatan kelompok mana pun",
    contoh: "seorang pegawai memalsukan tanda tangan atasannya untuk kepentingan pribadi",
  },
  {
    nama: "penyimpangan kelompok",
    ciri: "dilakukan bersama-sama oleh sekelompok orang yang memiliki aturan sendiri",
    contoh: "sekelompok remaja membentuk geng yang rutin merusak fasilitas umum",
  },
  {
    nama: "penyimpangan positif",
    ciri: "menyimpang dari kebiasaan umum tetapi berdampak baik bagi masyarakat",
    contoh: "seorang perempuan menjadi montir andal di lingkungan yang menganggap pekerjaan itu hanya untuk laki-laki",
  },
];

/* ── Bentuk perubahan sosial ─────────────────────────────────────────────── */
const PERUBAHAN = [
  {
    nama: "evolusi",
    ciri: "berlangsung lambat dalam waktu panjang tanpa gejolak yang terasa",
    contoh: "cara bertani suatu masyarakat berubah sedikit demi sedikit selama beberapa generasi",
  },
  {
    nama: "revolusi",
    ciri: "berlangsung cepat dan menyentuh sendi-sendi pokok kehidupan masyarakat",
    contoh: "sistem pemerintahan suatu negara berganti seluruhnya hanya dalam hitungan pekan",
  },
  {
    nama: "perubahan yang direncanakan",
    ciri: "dikehendaki dan disiapkan lebih dahulu oleh pihak yang menghendakinya",
    contoh: "pemerintah menjalankan program wajib belajar untuk menaikkan angka melek huruf",
  },
  {
    nama: "perubahan yang tidak direncanakan",
    ciri: "terjadi di luar kehendak dan sering menimbulkan akibat yang tak terduga",
    contoh: "penduduk suatu daerah berpindah besar-besaran setelah tanggul sungainya jebol",
  },
  {
    nama: "perubahan struktural",
    ciri: "mengubah susunan lembaga dan pola hubungan sosial secara mendasar",
    contoh: "sebuah masyarakat beralih dari sistem kerajaan menjadi sistem pemerintahan bermusyawarah",
  },
];

/* ── Bentuk stratifikasi sosial ──────────────────────────────────────────── */
const STRATIFIKASI = [
  {
    nama: "stratifikasi terbuka",
    ciri: "memungkinkan anggotanya berpindah lapisan lewat usaha dan pencapaian sendiri",
    contoh: "seseorang dari keluarga sederhana menjadi pengusaha besar setelah bertahun-tahun berdagang",
  },
  {
    nama: "stratifikasi tertutup",
    ciri: "kedudukan diperoleh sejak lahir dan hampir tidak mungkin diubah sepanjang hidup",
    contoh: "seseorang tetap berada pada golongan yang sama dengan orang tuanya karena aturan kasta",
  },
  {
    nama: "stratifikasi campuran",
    ciri: "sebagian bidang terbuka bagi perpindahan lapisan sementara bidang lain tetap tertutup",
    contoh: "seseorang bebas memilih pekerjaan apa pun tetapi kedudukan adatnya tetap mengikuti garis keturunan",
  },
  {
    nama: "status yang diperoleh sejak lahir (ascribed status)",
    ciri: "melekat pada seseorang tanpa ia usahakan, seperti jenis kelamin atau garis keturunan",
    contoh: "seseorang menyandang gelar bangsawan karena terlahir dari keluarga bangsawan",
  },
  {
    nama: "status yang diusahakan (achieved status)",
    ciri: "diperoleh melalui usaha, pendidikan, atau pencapaian pribadi",
    contoh: "seseorang menjadi hakim setelah menempuh pendidikan hukum dan lulus seleksi",
  },
];

/* ── Bentuk konflik dan penyelesaiannya ──────────────────────────────────── */
const KONFLIK = [
  {
    nama: "ajudikasi",
    ciri:
      "penyelesaian diserahkan kepada pengadilan dan diputus berdasarkan hukum",
    contoh:
      "sengketa warisan antarsaudara diputuskan lewat sidang di pengadilan agama",
  },
  {
    nama: "toleransi",
    ciri:
      "kedua pihak saling membiarkan perbedaan tanpa perjanjian resmi apa pun",
    contoh:
      "dua kelompok pemeluk agama yang berbeda saling menghormati waktu ibadah masing-masing",
  },
  {
    nama: "mediasi",
    ciri: "melibatkan pihak ketiga yang membantu berunding tetapi tidak berwenang memutus",
    contoh: "kepala desa mempertemukan dua warga yang bersengketa dan membantu mereka mencari jalan tengah",
  },
  {
    nama: "arbitrase",
    ciri: "melibatkan pihak ketiga yang keputusannya wajib dipatuhi kedua belah pihak",
    contoh: "dua perusahaan menyerahkan sengketa kontraknya kepada lembaga yang putusannya mengikat",
  },
  {
    nama: "koersi",
    ciri: "penyelesaian dipaksakan oleh pihak yang lebih kuat kepada pihak yang lebih lemah",
    contoh: "sebuah kelompok memaksa kelompok lain menerima syarat yang tidak mereka kehendaki",
  },
  {
    nama: "kompromi",
    ciri: "kedua pihak sama-sama mengurangi tuntutannya agar perselisihan berakhir",
    contoh: "buruh dan pengusaha menyepakati kenaikan upah di tengah dua angka yang semula diajukan",
  },
  {
    nama: "konsiliasi",
    ciri: "mempertemukan pihak yang berselisih dalam lembaga tertentu agar tercapai kesepakatan",
    contoh: "lembaga tripartit mempertemukan wakil buruh, pengusaha, dan pemerintah untuk berunding",
  },
];

/* ── Metode pengumpulan data penelitian sosial ───────────────────────────── */
const METODE = [
  {
    nama: "survei",
    ciri:
      "mengumpulkan keterangan dari banyak responden untuk ditarik gambaran umumnya",
    contoh:
      "meneliti kebiasaan membaca pelajar dengan menyebar daftar pertanyaan ke dua puluh sekolah",
  },
  {
    nama: "observasi partisipatif",
    ciri:
      "peneliti ikut serta dalam kegiatan yang diamatinya untuk waktu yang cukup lama",
    contoh:
      "peneliti tinggal di kampung nelayan selama tiga bulan sambil ikut melaut",
  },
  {
    nama: "observasi",
    ciri: "mengumpulkan data dengan mengamati langsung gejala di tempat kejadiannya",
    contoh: "seorang peneliti duduk di pasar selama sepekan untuk mencatat cara pedagang menawar",
  },
  {
    nama: "wawancara mendalam",
    ciri: "menggali keterangan lewat percakapan terarah yang pertanyaannya berkembang saat itu juga",
    contoh: "seorang peneliti berbincang berjam-jam dengan tokoh adat untuk memahami maknanya sebuah upacara",
  },
  {
    nama: "angket",
    ciri: "mengumpulkan data dari banyak orang sekaligus lewat daftar pertanyaan tertulis yang seragam",
    contoh: "seorang peneliti membagikan lembar pertanyaan kepada seribu siswa di sepuluh sekolah",
  },
  {
    nama: "studi dokumen",
    ciri: "menggali keterangan dari catatan yang sudah ada tanpa menemui orangnya secara langsung",
    contoh: "seorang peneliti menelaah arsip kelurahan sepuluh tahun terakhir untuk melihat pola perpindahan penduduk",
  },
  {
    nama: "diskusi kelompok terarah",
    ciri: "mengumpulkan pendapat beberapa orang sekaligus agar mereka saling menanggapi dalam satu pertemuan",
    contoh: "seorang peneliti mempertemukan delapan ibu rumah tangga untuk membahas kesulitan mengatur belanja",
  },
];

/**
 * Seluruh kelompok konsep.
 *
 * Jumlah entri tiap kelompok menentukan berapa soal yang bisa dihasilkan
 * darinya, dan inilah batas sesungguhnya famili berbasis kurasi: keragamannya
 * ditentukan besarnya data, bukan lebarnya rentang angka. Menambah paket
 * berarti menambah konsep di sini, bukan melonggarkan parameter.
 *
 * Pilihan ganda perlu lima entri (satu kunci dan empat distraktor), sedangkan
 * jawaban majemuk dan Benar/Salah cukup empat.
 */
const KELOMPOK = [
  { id: "tindakan-sosial", topik: "Tindakan sosial menurut Max Weber", data: TINDAKAN_SOSIAL },
  { id: "kelompok-sosial", topik: "Kelompok sosial", data: KELOMPOK_SOSIAL },
  { id: "mobilitas", topik: "Mobilitas sosial", data: MOBILITAS },
  { id: "lembaga", topik: "Lembaga sosial", data: LEMBAGA },
  { id: "interaksi", topik: "Interaksi sosial", data: INTERAKSI },
  { id: "norma", topik: "Norma sosial", data: NORMA },
  { id: "sosialisasi", topik: "Sosialisasi", data: SOSIALISASI },
  { id: "penyimpangan", topik: "Penyimpangan sosial", data: PENYIMPANGAN },
  { id: "perubahan", topik: "Perubahan sosial", data: PERUBAHAN },
  { id: "stratifikasi", topik: "Stratifikasi sosial", data: STRATIFIKASI },
  { id: "konflik", topik: "Penyelesaian konflik sosial", data: KONFLIK },
  { id: "metode", topik: "Metode pengumpulan data penelitian sosial", data: METODE },
];

/** Kelompok yang cukup besar untuk sebuah tipe soal. */
const kelompokMinimal = (n) => KELOMPOK.filter((k) => k.data.length >= n);

/** Ambil satu entri sebagai kunci dan empat entri lain sebagai distraktor. */
function pilihKunciDanDistraktor(rng, data, jumlahDistraktor = 4) {
  if (data.length < jumlahDistraktor + 1) return null;
  const acak = rng.shuffle(data);
  return { kunci: acak[0], lain: acak.slice(1, 1 + jumlahDistraktor) };
}

/* ── Menamai konsep dari contoh kasus ────────────────────────────────────── */
export const konsepDariKasus = {
  id: "sos-konsep-kasus",
  subject: "Sosiologi",
  materi: "Konsep dasar sosiologi",
  subMateri: "Penerapan konsep pada kasus nyata",
  kompetensi:
    "Siswa mampu mengenali konsep sosiologi yang tepat untuk menjelaskan sebuah peristiwa sehari-hari.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  /* Kunci famili ini bersandar pada data kurasi, bukan pada perhitungan. */
  berbasisKurasi: true,
  prasyarat: ["Definisi tiap konsep", "Membedakan konsep sekerabat"],

  sample(rng) {
    const k = rng.pick(kelompokMinimal(5));
    const pilih = pilihKunciDanDistraktor(rng, k.data);
    if (!pilih) return null;
    const nama = rng.pick(NAMA);
    const kota = rng.pick(KOTA);

    return {
      soal:
        `Di ${kota}, ${nama} mengamati peristiwa berikut: ${pilih.kunci.contoh}. ` +
        `Berdasarkan kajian ${k.topik.toLowerCase()}, peristiwa tersebut termasuk ....`,
      jawaban: { teks: pilih.kunci.nama },
      distraktor: pilih.lain.map((d) => ({
        teks: d.nama,
        /* Distraktornya benar sebagai konsep, tetapi tidak cocok dengan kasus
           di soal. Pembahasannya menyebut apa yang membedakan keduanya. */
        alasan: `Keliru. ${kapital(d.nama)} adalah bentuk yang ${d.ciri}. Contohnya ${d.contoh} — berbeda dengan peristiwa pada soal.`,
      })),
      pembahasan: {
        konsep: `Dalam kajian ${k.topik.toLowerCase()}, tiap bentuk dibedakan oleh ciri pokoknya. ${kapital(pilih.kunci.nama)} dikenali karena ${pilih.kunci.ciri}.`,
        langkah: [
          `Baca peristiwanya: ${pilih.kunci.contoh}.`,
          `Cari ciri yang paling menonjol: peristiwa itu ${pilih.kunci.ciri}.`,
          `Cocokkan dengan daftar bentuk ${k.topik.toLowerCase()}: ciri tersebut menunjuk pada ${pilih.kunci.nama}.`,
          `Periksa bentuk lain agar tidak tertukar — masing-masing punya ciri yang berbeda, sebagaimana diuraikan pada alasan tiap pilihan.`,
        ],
        kesimpulan: `Peristiwa tersebut termasuk ${pilih.kunci.nama}, karena ${pilih.kunci.ciri}.`,
      },
      /* Konteks menandai KONSEP yang diujikan, bukan kota atau nama orang yang
         kebetulan terpilih. Memasukkan latar ke dalamnya membuat soal yang sama
         persis lolos berkali-kali hanya karena kotanya berbeda. */
      konteks: `${k.id} kasus ${pilih.kunci.nama}`,
      verifikasi: `Ditelusuri ke data konsep: entri "${pilih.kunci.nama}" pada kelompok ${k.topik} memuat contoh ini secara langsung.`,
    };
  },
};

/* ── Mengenali ciri sebuah konsep ────────────────────────────────────────── */
export const ciriKonsep = {
  id: "sos-ciri-konsep",
  subject: "Sosiologi",
  materi: "Konsep dasar sosiologi",
  subMateri: "Ciri pembeda antarkonsep",
  kompetensi:
    "Siswa mampu menyebutkan ciri pokok yang membedakan sebuah konsep sosiologi dari konsep sekerabatnya.",
  levelKognitif: "C2",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  berbasisKurasi: true,
  prasyarat: ["Definisi tiap konsep"],

  sample(rng) {
    const k = rng.pick(kelompokMinimal(5));
    const pilih = pilihKunciDanDistraktor(rng, k.data);
    if (!pilih) return null;

    return {
      soal:
        `Dalam kajian ${k.topik.toLowerCase()} dikenal beberapa bentuk yang mudah tertukar satu sama lain. ` +
        `Manakah pernyataan yang tepat mengenai ${pilih.kunci.nama}?`,
      jawaban: { teks: `Bentuk ini ${pilih.kunci.ciri}.` },
      distraktor: pilih.lain.map((d) => ({
        teks: `Bentuk ini ${d.ciri}.`,
        alasan: `Keliru. Ciri itu justru milik ${d.nama}, bukan ${pilih.kunci.nama}. Yang membedakan ${pilih.kunci.nama} adalah bahwa ia ${pilih.kunci.ciri}.`,
      })),
      pembahasan: {
        konsep: `Konsep-konsep dalam ${k.topik.toLowerCase()} sering terdengar mirip, sehingga yang harus dipegang adalah ciri pembedanya — bukan kesan umumnya.`,
        langkah: [
          `Ingat kembali batasan ${pilih.kunci.nama}: bentuk ini ${pilih.kunci.ciri}.`,
          `Uji tiap pilihan dengan batasan itu, bukan dengan perasaan mana yang terdengar paling benar.`,
          `Sisihkan pilihan yang ciri-nya milik bentuk lain: ${pilih.lain.map((d) => d.nama).join(", ")}.`,
        ],
        kesimpulan: `Pernyataan yang tepat mengenai ${pilih.kunci.nama} adalah bahwa ia ${pilih.kunci.ciri}.`,
      },
      konteks: `${k.id} ciri ${pilih.kunci.nama}`,
      verifikasi: `Ditelusuri ke data konsep: ciri pada kunci disalin langsung dari entri "${pilih.kunci.nama}".`,
    };
  },
};

/* ── Memilah contoh satu konsep: jawaban majemuk ─────────────────────────── */
export const konsepMajemuk = {
  id: "sos-konsep-majemuk",
  subject: "Sosiologi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Konsep dasar sosiologi",
  subMateri: "Memilah contoh yang termasuk satu konsep",
  kompetensi:
    "Siswa mampu memilah contoh-contoh peristiwa yang termasuk satu konsep sosiologi tertentu, dan menyisihkan contoh milik konsep sekerabatnya.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Ciri tiap konsep", "Membedakan konsep sekerabat"],

  sample(rng) {
    // Jawaban majemuk hanya perlu satu sasaran dan tiga pembanding.
    const k = rng.pick(kelompokMinimal(4));
    const acak = rng.shuffle(k.data);
    const sasaran = acak[0];
    const lain = acak.slice(1, 4);
    if (lain.length < 3) return null;

    /* Dua pernyataan benar dan tiga salah. Mesin sudah menjaga jumlah yang
       benar berada di antara dua sampai empat; di sini sengaja dua agar soalnya
       menuntut ketelitian, bukan sekadar mencentang semuanya. */
    const nama2 = rng.pickN(NAMA, 5);
    const pernyataan = [
      {
        teks: `${nama2[0]} mengamati peristiwa: ${sasaran.contoh}.`,
        benar: true,
        alasan: `Benar. Peristiwa ini ${sasaran.ciri}, tepat sebagaimana batasan ${sasaran.nama}.`,
      },
      {
        teks: `Peristiwa yang tergolong bentuk ini ${sasaran.ciri}.`,
        benar: true,
        alasan: `Benar. Kalimat ini adalah batasan ${sasaran.nama} itu sendiri.`,
      },
      ...lain.map((d, i) => ({
        teks: `${nama2[i + 1]} mengamati peristiwa: ${d.contoh}.`,
        benar: false,
        alasan: `Salah. Peristiwa ini ${d.ciri}, sehingga tergolong ${d.nama} — bukan ${sasaran.nama}.`,
      })),
    ];

    return {
      soal:
        `Dalam kajian ${k.topik.toLowerCase()} dikenal beberapa bentuk yang batasannya berdekatan. ` +
        `Pilihlah semua pernyataan yang termasuk ${sasaran.nama}! Jawaban benar lebih dari satu.`,
      pernyataan,
      pembahasan: {
        konsep: `Bentuk-bentuk dalam ${k.topik.toLowerCase()} dibedakan oleh ciri pokoknya, bukan oleh kesan sepintas. Dua peristiwa bisa tampak serupa tetapi tergolong bentuk berbeda karena ciri yang menonjol padanya berbeda.`,
        langkah: [
          `Ingat batasan ${sasaran.nama}: bentuk yang ${sasaran.ciri}.`,
          `Uji tiap pernyataan dengan batasan itu, satu per satu.`,
          `Sisihkan pernyataan yang ciri-nya cocok dengan bentuk lain: ${lain.map((d) => d.nama).join(", ")}.`,
        ],
        kesimpulan: `Dua pernyataan termasuk ${sasaran.nama}; tiga sisanya tergolong bentuk lain dalam kelompok yang sama.`,
      },
      konteks: `${k.id} majemuk ${sasaran.nama}`,
      verifikasi: `Ditelusuri ke data konsep: contoh dan ciri pada tiap pernyataan disalin langsung dari entri "${sasaran.nama}" dan entri pembandingnya.`,
    };
  },
};

/* ── Kelompok sosial: Benar/Salah ────────────────────────────────────────── */
export const kelompokBenarSalah = {
  id: "sos-kelompok-benarsalah",
  subject: "Sosiologi",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Kelompok sosial",
  subMateri: "Ciri paguyuban dan patembayan",
  kompetensi:
    "Siswa mampu menilai kesesuaian antara sebuah contoh kelompok sosial dan bentuk yang dinyatakan.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Ciri tiap bentuk kelompok sosial"],

  sample(rng) {
    const k = rng.pick(kelompokMinimal(4));
    const acak = rng.shuffle(k.data);
    const benar1 = acak[0];
    const benar2 = acak[1];
    const salahDari = acak[2];
    const salahKe = acak[3];
    if (!salahKe) return null;

    const nama2 = rng.pickN(NAMA, 3);

    return {
      soal:
        `Berikut beberapa contoh peristiwa beserta bentuk ${k.topik.toLowerCase()} yang dinyatakan untuknya. ` +
        `Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan berikut!`,
      labelOpsi: ["Sesuai", "Tidak Sesuai"],
      pernyataan: [
        {
          teks: `${nama2[0]} mengamati ${benar1.contoh}. Peristiwa itu tergolong ${benar1.nama}.`,
          benar: true,
          alasan: `Sesuai. Kelompok tersebut ${benar1.ciri}, tepat seperti batasan ${benar1.nama}.`,
        },
        {
          teks: `${nama2[1]} mengamati ${benar2.contoh}. Peristiwa itu tergolong ${benar2.nama}.`,
          benar: true,
          alasan: `Sesuai. Kelompok tersebut ${benar2.ciri}, tepat seperti batasan ${benar2.nama}.`,
        },
        {
          teks: `${nama2[2]} mengamati ${salahDari.contoh}. Peristiwa itu tergolong ${salahKe.nama}.`,
          benar: false,
          alasan: `Tidak sesuai. Kelompok itu ${salahDari.ciri}, sehingga tergolong ${salahDari.nama}. ${kapital(salahKe.nama)} justru ${salahKe.ciri}.`,
        },
      ],
      pembahasan: {
        konsep: `Bentuk dalam ${k.topik.toLowerCase()} ditentukan oleh ciri pokoknya, bukan oleh kesan sepintas. Soal semacam ini menguji apakah pasangan antara contoh dan namanya memang cocok — bukan sekadar apakah keduanya terdengar berhubungan.`,
        langkah: [
          `Untuk tiap contoh, tentukan lebih dulu ciri apa yang paling menonjol padanya.`,
          `Cocokkan ciri itu dengan bentuk yang dinyatakan di dalam pernyataan.`,
          `Pernyataan ketiga tidak cocok: contohnya menunjuk ${salahDari.nama}, tetapi yang dinyatakan ${salahKe.nama}.`,
        ],
        kesimpulan: `Dua pernyataan sesuai, satu tidak. Yang tidak sesuai keliru karena mencocokkan contoh ${salahDari.nama} dengan bentuk ${salahKe.nama}.`,
      },
      konteks: `${k.id} bs ${benar1.nama} ${benar2.nama} salah ${salahDari.nama} ke ${salahKe.nama}`,
      verifikasi: `Ditelusuri ke data konsep: tiap pasangan contoh dan bentuk diperiksa terhadap entri aslinya, termasuk pasangan yang sengaja dibuat tidak cocok.`,
    };
  },
};

/** Huruf pertama menjadi kapital, untuk memulai kalimat. */
function kapital(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

/* ── Membaca piramida stratifikasi sosial ────────────────────────────────── */
/**
 * Piramida stratifikasi hampir selalu disalahbaca dengan cara yang sama:
 * lapisan paling atas dianggap paling besar karena ia disebut "atas". Padahal
 * lebar tiap lapisan justru menyatakan banyaknya anggota, dan yang paling
 * sempit adalah yang paling sedikit.
 *
 * Kuncinya TERBUKTI: persentase tiap lapisan tertulis sebagai label pada
 * gambarnya, sehingga pemeriksa dapat menjumlahkannya ulang dari gambar itu.
 */
export const bacaStratifikasi = {
  id: "sos-baca-stratifikasi",
  subject: "Sosiologi",
  materi: "Stratifikasi sosial",
  subMateri: "Membaca piramida stratifikasi sosial",
  kompetensi:
    "Siswa mampu membaca susunan lapisan pada piramida stratifikasi sosial serta menghitung bagian penduduk yang menempati beberapa lapisan sekaligus.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Lapisan sosial", "Persentase"],

  sample(rng) {
    const dasar = rng.pick([
      { atas: "Lapisan atas", tengah: "Lapisan menengah", bawah: "Lapisan bawah",
        latar: "penggolongan menurut kekayaan" },
      { atas: "Elite", tengah: "Kelas menengah", bawah: "Kelas pekerja",
        latar: "penggolongan menurut jenis pekerjaan" },
      { atas: "Bangsawan", tengah: "Pedagang", bawah: "Petani penggarap",
        latar: "penggolongan pada masyarakat feodal" },
    ]);

    /* Piramida sungguhan selalu melebar ke bawah, jadi persentasenya harus
       menaik dari puncak ke dasar. Angka yang tidak menaik akan menghasilkan
       gambar yang bentuknya bertentangan dengan angkanya sendiri. */
    const atas = rng.int(3, 9);
    const tengah = rng.int(atas + 8, 34);
    const bawah = 100 - atas - tengah;
    if (bawah <= tengah + 8) return null;

    const kota = rng.pick(KOTA);
    const lapisan = [
      { nama: dasar.atas, keterangan: `${atas} persen` },
      { nama: dasar.tengah, keterangan: `${tengah} persen` },
      { nama: dasar.bawah, keterangan: `${bawah} persen` },
    ];

    return {
      soal:
        `Perhatikan piramida stratifikasi sosial masyarakat ${kota} berikut ini. ` +
        `Berdasarkan piramida tersebut, berapa persen penduduk yang berada di luar ${turunkanAwal(dasar.atas)}?`,
      gambar: stratifikasiSosial({ lapisan }),
      jawaban: { teks: `${tengah + bawah} persen` },
      distraktor: [
        { teks: `${atas} persen`,
          alasan: `Keliru. Angka itu justru bagian yang berada DI DALAM ${turunkanAwal(dasar.atas)}, yaitu yang dikecualikan oleh pertanyaannya.` },
        { teks: `${bawah} persen`,
          alasan: `Keliru. Hanya lapisan paling bawah yang dihitung. Yang berada di luar lapisan teratas mencakup lapisan menengah juga.` },
        { teks: `${tengah} persen`,
          alasan: `Keliru. Hanya lapisan menengah yang dihitung, padahal lapisan bawah pun berada di luar lapisan teratas.` },
        { teks: `${100 - bawah} persen`,
          alasan: `Keliru. Yang dikecualikan adalah lapisan bawah, bukan lapisan atas. Perhatikan lapisan mana yang disebut pada pertanyaannya.` },
      ],
      pembahasan: {
        konsep:
          "Lebar tiap lapisan pada piramida stratifikasi menyatakan banyaknya anggota lapisan itu, bukan kedudukannya. Lapisan teratas selalu paling sempit justru karena anggotanya paling sedikit — bukan karena kurang penting. Seluruh lapisan bila dijumlahkan menghasilkan 100 persen.",
        langkah: [
          `Baca persentase tiap lapisan pada bagan: ${dasar.atas} $${atas}$ persen, ${turunkanAwal(dasar.tengah)} $${tengah}$ persen, ${turunkanAwal(dasar.bawah)} $${bawah}$ persen.`,
          `Yang ditanyakan adalah penduduk di LUAR ${turunkanAwal(dasar.atas)}, yaitu dua lapisan sisanya.`,
          `Jumlahkan keduanya: $${tengah} + ${bawah} = ${tengah + bawah}$ persen.`,
          `Periksa ulang: $${atas} + ${tengah + bawah} = 100$ persen, sesuai dengan keseluruhan penduduk.`,
        ],
        kesimpulan: `Penduduk yang berada di luar ${turunkanAwal(dasar.atas)} berjumlah $${tengah + bawah}$ persen.`,
      },
      konteks: `sos-strata ${dasar.atas} ${kota} ${atas}-${tengah}-${bawah}`,
      verifikasi:
        `Dapat dihitung ulang dari gambarnya: persentase ketiga lapisan tertulis sebagai label, ` +
        `dan jumlah ketiganya tepat 100 persen.`,
    };
  },
};

/** Huruf pertama menjadi kecil, untuk disisipkan di tengah kalimat. */
function turunkanAwal(s) {
  return String(s).charAt(0).toLowerCase() + String(s).slice(1);
}

export const SOSIOLOGI = [
  konsepDariKasus,
  ciriKonsep,
  konsepMajemuk,
  kelompokBenarSalah,
  bacaStratifikasi,
];

/** Diekspor agar penguji dapat menelusuri kunci ke datanya. */
export const DATA_SOSIOLOGI = KELOMPOK;
