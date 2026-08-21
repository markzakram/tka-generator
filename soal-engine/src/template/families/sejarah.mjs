import { NAMA } from "../format.mjs";
import { garisWaktu } from "../../gambar/ips.mjs";

/**
 * Famili Sejarah — 30 soal per paket: 15 pilihan ganda, 9 majemuk, 6 Benar/Salah.
 *
 * Sama seperti Sosiologi, famili ini BERBASIS KURASI, bukan perhitungan. Kunci
 * jawabannya tidak dapat dibuktikan ulang dari nol seperti soal Matematika;
 * ia hanya dapat ditelusuri ke data di bawah. Penguji melaporkannya sebagai
 * "kunci tertelusur", bukan "kunci terbukti".
 *
 * Yang tetap dijamin mesin: kunci selalu pasangan sah dari entri yang disebut
 * soal, distraktor selalu diambil dari entri lain pada kelompok yang sama
 * (sehingga benar untuk peristiwa lain tetapi salah untuk soal ini), dan tidak
 * ada distraktor yang kebetulan sama dengan kunci.
 *
 * Khusus famili kronologi, tahunnya diperlakukan sebagai angka sungguhan —
 * urutan dan selisihnya DIHITUNG dari data, sehingga bagian itu memang bisa
 * diperiksa ulang.
 */

/* ── Organisasi pergerakan nasional ──────────────────────────────────────── */
const ORGANISASI = [
  {
    nama: "Tri Koro Dharmo",
    tahun: 1915,
    peran:
      "menjadi perkumpulan pemuda pertama yang menumbuhkan kebiasaan berorganisasi di kalangan pelajar, dan kelak berganti nama menjadi Jong Java",
    tokoh: "Satiman Wirjosandjojo",
  },
  {
    nama: "Kongres Pemuda II",
    tahun: 1928,
    peran:
      "melahirkan Sumpah Pemuda yang menyatukan ikrar satu tanah air, satu bangsa, dan satu bahasa",
    tokoh: "Soegondo Djojopoespito sebagai ketua",
  },
  {
    nama: "Budi Utomo",
    tahun: 1908,
    peran: "menjadi organisasi modern pertama yang menghimpun kaum terpelajar untuk memajukan pendidikan dan kebudayaan",
    tokoh: "Soetomo dan Wahidin Soedirohoesodo",
  },
  {
    nama: "Sarekat Islam",
    tahun: 1912,
    peran: "berkembang menjadi organisasi bermassa besar pertama yang membela kepentingan pedagang pribumi",
    tokoh: "H.O.S. Tjokroaminoto",
  },
  {
    nama: "Indische Partij",
    tahun: 1912,
    peran: "menjadi organisasi pertama yang terang-terangan berhaluan politik dan menuntut kesetaraan tanpa memandang ras",
    tokoh: "Douwes Dekker, Tjipto Mangoenkoesoemo, dan Soewardi Soerjaningrat",
  },
  {
    nama: "Perhimpunan Indonesia",
    tahun: 1922,
    peran: "menyuarakan kemerdekaan Indonesia dari negeri Belanda dan memperkenalkan nama Indonesia di dunia internasional",
    tokoh: "Mohammad Hatta dan kawan-kawan",
  },
  {
    nama: "Partai Nasional Indonesia",
    tahun: 1927,
    peran: "menegaskan asas nonkooperasi terhadap pemerintah kolonial dan menuntut kemerdekaan penuh",
    tokoh: "Soekarno",
  },
  {
    nama: "Taman Siswa",
    tahun: 1922,
    peran: "menyelenggarakan pendidikan bagi kaum pribumi dengan asas kemandirian di luar sekolah kolonial",
    tokoh: "Ki Hajar Dewantara",
  },
  {
    nama: "Muhammadiyah",
    tahun: 1912,
    peran: "memajukan pendidikan, kesehatan, dan pembaruan keagamaan melalui sekolah dan rumah sakit",
    tokoh: "K.H. Ahmad Dahlan",
  },
  {
    nama: "Nahdlatul Ulama",
    tahun: 1926,
    peran: "menghimpun ulama tradisional untuk menjaga ajaran keagamaan sekaligus memajukan pendidikan pesantren",
    tokoh: "K.H. Hasyim Asy'ari",
  },
];

/* ── Kebijakan ekonomi masa Demokrasi Liberal dan setelahnya ─────────────── */
const KEBIJAKAN_EKONOMI = [
  {
    nama: "Pinjaman Nasional",
    tahun: 1946,
    peran:
      "menghimpun dana dari rakyat sendiri untuk membiayai pemerintahan republik yang baru berdiri",
    tokoh: "Menteri Keuangan Sjafruddin Prawiranegara",
  },
  {
    nama: "Sanering",
    tahun: 1959,
    peran:
      "memangkas nilai uang kertas pecahan besar untuk menekan peredaran uang dan menahan inflasi",
    tokoh: "Kabinet Djuanda",
  },
  {
    nama: "Gunting Syafruddin",
    tahun: 1950,
    peran: "mengurangi jumlah uang beredar dengan memotong nilai uang kertas agar inflasi tertekan",
    tokoh: "Syafruddin Prawiranegara",
  },
  {
    nama: "Program Benteng",
    tahun: 1950,
    peran: "memberi kredit dan lisensi impor kepada pengusaha pribumi agar mampu bersaing dengan pengusaha asing",
    tokoh: "Sumitro Djojohadikusumo",
  },
  {
    nama: "Nasionalisasi De Javasche Bank",
    tahun: 1953,
    peran: "mengubah bank sirkulasi warisan kolonial menjadi bank sentral milik negara",
    tokoh: "pemerintah Republik Indonesia",
  },
  {
    nama: "Sistem Ekonomi Ali-Baba",
    tahun: 1953,
    peran: "memasangkan pengusaha pribumi dengan pengusaha Tionghoa agar terjadi alih keterampilan usaha",
    tokoh: "Iskaq Tjokroadisurjo",
  },
  {
    nama: "Deklarasi Ekonomi",
    tahun: 1963,
    peran: "mencanangkan ekonomi terpimpin untuk mencapai tatanan ekonomi yang bersifat nasional dan demokratis",
    tokoh: "Soekarno",
  },
  {
    nama: "Rencana Pembangunan Lima Tahun",
    tahun: 1969,
    peran: "menyusun pembangunan bertahap lima tahunan dengan menitikberatkan sektor pertanian",
    tokoh: "pemerintah Orde Baru",
  },
];

/* ── Peristiwa sekitar proklamasi ────────────────────────────────────────── */
const SEKITAR_PROKLAMASI = [
  {
    nama: "Pertempuran Ambarawa",
    tahun: 1945,
    peran:
      "memaksa pasukan Sekutu mundur dari Ambarawa dan mengangkat nama Soedirman sebagai panglima",
    tokoh: "Kolonel Soedirman",
  },
  {
    nama: "Bandung Lautan Api",
    tahun: 1946,
    peran:
      "membumihanguskan Bandung selatan agar kotanya tidak dapat dipakai Sekutu sebagai markas",
    tokoh: "para pejuang Bandung bersama Mohammad Toha",
  },
  {
    nama: "Perjanjian Roem-Royen",
    tahun: 1949,
    peran:
    /* Uraiannya sengaja TIDAK menyebut "Konferensi Meja Bundar", meski itulah
       lanjutannya. Nama itu adalah entri lain pada kelompok yang sama, dan
       penelusur memetakan opsi ke entri lewat nama — sehingga opsi ini akan
       terbaca sebagai entri yang keliru. */
      "membuka jalan bagi kembalinya pemerintah republik ke Yogyakarta dan bagi perundingan penyerahan kedaulatan",
    tokoh: "Mohammad Roem dan Herman van Roijen",
  },
  {
    nama: "Serangan Umum 1 Maret",
    tahun: 1949,
    peran:
      "membuktikan kepada dunia bahwa Tentara Nasional Indonesia dan republiknya masih ada",
    tokoh: "Letnan Kolonel Soeharto dan Sri Sultan Hamengkubuwono IX",
  },
  {
    nama: "Sidang pertama BPUPKI",
    tahun: 1945,
    peran: "membahas dasar negara dan melahirkan berbagai usulan yang kemudian dirumuskan menjadi Pancasila",
    tokoh: "Radjiman Wedyodiningrat sebagai ketua",
  },
  {
    nama: "Peristiwa Rengasdengklok",
    tahun: 1945,
    peran: "membawa Soekarno dan Hatta keluar Jakarta agar segera memproklamasikan kemerdekaan tanpa menunggu Jepang",
    tokoh: "golongan muda",
  },
  {
    nama: "Proklamasi Kemerdekaan",
    tahun: 1945,
    peran: "menyatakan kemerdekaan Indonesia di Jalan Pegangsaan Timur Nomor 56 Jakarta",
    tokoh: "Soekarno dan Mohammad Hatta",
  },
  {
    nama: "Sidang PPKI pertama",
    tahun: 1945,
    peran: "mengesahkan Undang-Undang Dasar serta memilih presiden dan wakil presiden pertama",
    tokoh: "anggota PPKI",
  },
  {
    nama: "Pertempuran Surabaya",
    tahun: 1945,
    peran: "menjadi perlawanan besar rakyat terhadap pasukan Sekutu yang kemudian diperingati sebagai Hari Pahlawan",
    tokoh: "Bung Tomo dan arek-arek Surabaya",
  },
  {
    nama: "Perjanjian Linggarjati",
    tahun: 1946,
    peran: "menghasilkan pengakuan Belanda atas kekuasaan Republik di Jawa, Madura, dan Sumatra",
    tokoh: "Sutan Sjahrir",
  },
  {
    nama: "Perjanjian Renville",
    tahun: 1948,
    peran: "mempersempit wilayah Republik akibat diterimanya garis demarkasi yang ditetapkan Belanda",
    tokoh: "Amir Sjarifuddin",
  },
  {
    nama: "Konferensi Meja Bundar",
    tahun: 1949,
    peran: "menghasilkan pengakuan kedaulatan Indonesia oleh Belanda dalam bentuk negara serikat",
    tokoh: "Mohammad Hatta",
  },
];

/* ── Jenis sumber sejarah ────────────────────────────────────────────────── */
const SUMBER_SEJARAH = [
  {
    nama: "sumber primer",
    ciri: "berasal langsung dari zaman peristiwanya, dibuat oleh pelaku atau saksi mata",
    contoh: "prasasti yang dipahat pada masa kerajaan sebagai catatan resmi raja",
  },
  {
    nama: "sumber sekunder",
    ciri: "disusun kemudian oleh orang yang tidak mengalami peristiwanya, berdasarkan sumber lain",
    contoh: "buku pelajaran sejarah yang ditulis seorang guru pada abad ke-21",
  },
  {
    nama: "sumber lisan",
    ciri: "diperoleh dari penuturan langsung orang yang mengalami atau menyaksikan peristiwa",
    contoh: "rekaman wawancara dengan seorang veteran tentang pengalamannya di medan perang",
  },
  {
    nama: "sumber benda",
    ciri: "berupa peninggalan berwujud yang dapat diamati dan diukur secara fisik",
    contoh: "mata uang logam dan pecahan gerabah yang ditemukan di situs permukiman kuno",
  },
  {
    nama: "sumber tertulis",
    ciri: "berupa catatan beraksara, baik resmi maupun pribadi, yang memuat keterangan peristiwa",
    contoh: "surat kabar sezaman yang memberitakan jalannya sebuah perundingan",
  },
];

/* ── Konsep berpikir sejarah ─────────────────────────────────────────────── */
const KONSEP_SEJARAH = [
  {
    nama: "kronologis",
    ciri: "menyusun peristiwa menurut urutan waktu terjadinya agar alur sebab akibatnya terbaca",
    contoh: "menyusun daftar peristiwa proklamasi dari sidang BPUPKI hingga pengesahan UUD",
  },
  {
    nama: "diakronik",
    ciri: "menelaah satu hal dalam rentang waktu yang panjang untuk melihat perubahannya",
    contoh: "menelusuri perkembangan pers Indonesia sejak masa kolonial hingga masa kini",
  },
  {
    nama: "sinkronik",
    ciri: "menelaah berbagai segi satu peristiwa pada satu kurun waktu tertentu secara mendalam",
    contoh: "membahas keadaan politik, ekonomi, dan sosial Indonesia khusus pada tahun 1965",
  },
  {
    nama: "periodisasi",
    ciri: "membagi rentang sejarah menjadi babak-babak agar mudah dipelajari",
    contoh: "membagi sejarah Indonesia menjadi masa praaksara, Hindu-Buddha, Islam, dan kolonial",
  },
  {
    nama: "anakronisme",
    ciri: "kekeliruan menempatkan sesuatu pada zaman yang bukan zamannya",
    contoh: "menggambarkan tokoh abad ke-19 sedang menggunakan telepon genggam",
  },
];

/* ── Kebijakan pemerintah kolonial ───────────────────────────────────────── */
const KEBIJAKAN_KOLONIAL = [
  {
    nama: "Pembubaran VOC",
    tahun: 1799,
    peran:
      "mengakhiri kongsi dagang yang lumpuh oleh utang dan korupsi, lalu mengalihkan Nusantara ke tangan pemerintah Belanda",
    tokoh: "pemerintah Kerajaan Belanda",
  },
  {
    nama: "Sistem Tanam Paksa",
    tahun: 1830,
    peran: "mewajibkan petani menanam komoditas ekspor pada sebagian tanahnya untuk mengisi kas negeri Belanda",
    tokoh: "Johannes van den Bosch",
  },
  {
    nama: "Undang-Undang Agraria",
    tahun: 1870,
    peran: "membuka jalan bagi modal swasta menyewa tanah sehingga perkebunan besar berkembang pesat",
    tokoh: "pemerintah kolonial Hindia Belanda",
  },
  {
    nama: "Politik Etis",
    tahun: 1901,
    peran: "menjalankan irigasi, perpindahan penduduk, dan pendidikan sebagai balas budi kepada penduduk jajahan",
    tokoh: "Conrad Theodor van Deventer",
  },
  {
    nama: "Kerja rodi pembangunan Jalan Raya Pos",
    tahun: 1808,
    peran: "menghubungkan Anyer hingga Panarukan untuk kepentingan pertahanan dengan mengerahkan tenaga rakyat",
    tokoh: "Herman Willem Daendels",
  },
  {
    nama: "Sistem sewa tanah",
    tahun: 1811,
    peran: "menarik pajak atas penggunaan tanah dengan menganggap seluruh tanah sebagai milik pemerintah",
    tokoh: "Thomas Stamford Raffles",
  },
  {
    nama: "Pembentukan VOC",
    tahun: 1602,
    peran: "menyatukan perusahaan-perusahaan dagang Belanda dan memberinya hak istimewa untuk berdagang serta berperang",
    tokoh: "Staten Generaal Belanda",
  },
];

/* ── Perlawanan daerah terhadap kolonialisme ─────────────────────────────── */
const PERLAWANAN = [
  {
    nama: "Penyerangan Sultan Agung ke Batavia",
    tahun: 1628,
    peran:
      "menantang kedudukan VOC di Jawa lewat serangan besar dari Mataram ke Batavia",
    tokoh: "Sultan Agung Hanyakrakusuma",
  },
  {
    nama: "Perlawanan Sultan Hasanuddin",
    tahun: 1666,
    peran:
      "menentang monopoli dagang VOC di perairan timur hingga berakhir pada Perjanjian Bongaya",
    tokoh: "Sultan Hasanuddin dari Gowa",
  },
  {
    nama: "Perang Jagaraga",
    tahun: 1848,
    peran:
      "mempertahankan hak tawan karang Bali dari tuntutan Belanda melalui perlawanan di benteng Jagaraga",
    tokoh: "I Gusti Ketut Jelantik",
  },
  {
    nama: "Perang Diponegoro",
    tahun: 1825,
    peran: "menjadi perlawanan terbesar di Jawa yang menguras kas pemerintah kolonial hingga mendorong lahirnya Tanam Paksa",
    tokoh: "Pangeran Diponegoro",
  },
  {
    nama: "Perang Padri",
    tahun: 1803,
    peran: "bermula dari perselisihan kaum adat dan kaum ulama di Minangkabau, lalu berubah menjadi perlawanan bersama terhadap Belanda",
    tokoh: "Tuanku Imam Bonjol",
  },
  {
    nama: "Perang Aceh",
    tahun: 1873,
    peran: "menjadi perang terpanjang yang dihadapi Belanda di Nusantara dan menelan biaya sangat besar",
    tokoh: "Teuku Umar dan Cut Nyak Dien",
  },
  {
    nama: "Perlawanan Pattimura",
    tahun: 1817,
    peran: "menentang monopoli dagang dan kerja paksa yang diberlakukan kembali di Maluku",
    tokoh: "Thomas Matulessy",
  },
  {
    nama: "Perang Banjar",
    tahun: 1859,
    peran: "menolak campur tangan Belanda dalam pergantian takhta Kesultanan Banjar",
    tokoh: "Pangeran Antasari",
  },
  {
    nama: "Perlawanan Sisingamangaraja XII",
    tahun: 1878,
    peran: "mempertahankan wilayah Batak dari perluasan kekuasaan Belanda di Sumatra Utara",
    tokoh: "Sisingamangaraja XII",
  },
];

/* ── Peristiwa masa Orde Baru hingga Reformasi ───────────────────────────── */
const ORDE_BARU_REFORMASI = [
  {
    nama: "Sidang Istimewa MPR",
    tahun: 1998,
    peran:
      "menetapkan agenda reformasi dan mempercepat penyelenggaraan pemilihan umum",
    tokoh: "Majelis Permusyawaratan Rakyat",
  },
  {
    nama: "Pemilihan umum multipartai",
    tahun: 1999,
    peran:
      "menjadi pemilu pertama era reformasi yang diikuti puluhan partai secara bebas",
    tokoh: "Komisi Pemilihan Umum",
  },
  {
    nama: "Surat Perintah Sebelas Maret",
    tahun: 1966,
    peran: "memberi wewenang kepada Soeharto untuk memulihkan keamanan, yang menjadi titik balik peralihan kekuasaan",
    tokoh: "Soekarno dan Soeharto",
  },
  {
    nama: "Indonesia kembali menjadi anggota PBB",
    tahun: 1966,
    peran: "memulihkan hubungan Indonesia dengan dunia internasional setelah sempat keluar pada tahun sebelumnya",
    tokoh: "pemerintah Orde Baru",
  },
  {
    nama: "Pembentukan ASEAN",
    tahun: 1967,
    peran: "menghimpun negara Asia Tenggara untuk kerja sama ekonomi dan menjaga keamanan kawasan",
    tokoh: "Adam Malik bersama menteri luar negeri empat negara",
  },
  {
    nama: "Peristiwa Malari",
    tahun: 1974,
    peran: "menjadi gelombang protes besar pertama terhadap kebijakan modal asing pada masa Orde Baru",
    tokoh: "mahasiswa Jakarta",
  },
  {
    nama: "Pengunduran diri Presiden Soeharto",
    tahun: 1998,
    peran: "menandai berakhirnya Orde Baru dan dimulainya masa Reformasi",
    tokoh: "Soeharto",
  },
  {
    nama: "Amendemen pertama UUD 1945",
    tahun: 1999,
    peran: "membatasi masa jabatan presiden dan memperkuat kedudukan lembaga perwakilan",
    tokoh: "Majelis Permusyawaratan Rakyat",
  },
];

/* ── Teori masuknya pengaruh asing ke Nusantara ──────────────────────────── */
const TEORI_MASUK = [
  {
    nama: "teori Brahmana",
    ciri: "menyatakan pengaruh Hindu dibawa golongan pendeta yang diundang para penguasa setempat",
    contoh: "menjelaskan penggunaan bahasa Sanskerta pada prasasti yang hanya dikuasai kalangan pendeta",
  },
  {
    nama: "teori Ksatria",
    ciri: "menyatakan pengaruh Hindu dibawa golongan prajurit yang mendirikan kekuasaan di Nusantara",
    contoh: "menjelaskan berdirinya kerajaan bercorak Hindu sebagai hasil penaklukan dari luar",
  },
  {
    nama: "teori Waisya",
    ciri: "menyatakan pengaruh Hindu dibawa para pedagang yang menetap karena menunggu arah angin",
    contoh: "menjelaskan tumbuhnya permukiman bercorak Hindu di kota-kota pelabuhan",
  },
  {
    nama: "teori Arus Balik",
    ciri: "menyatakan orang Nusantara sendiri yang belajar ke India lalu menyebarkan pengaruhnya sepulangnya",
    contoh: "menjelaskan adanya asrama pelajar Nusantara di India seperti disebut prasasti Nalanda",
  },
  {
    nama: "teori Gujarat",
    ciri: "menyatakan Islam masuk dari Gujarat di India pada sekitar abad ke-13",
    contoh: "menjelaskan kemiripan bentuk batu nisan Sultan Malik as-Saleh dengan nisan di Gujarat",
  },
  {
    nama: "teori Mekah",
    ciri: "menyatakan Islam masuk langsung dari Arab sejak sekitar abad ke-7",
    contoh: "menjelaskan catatan Cina tentang permukiman pedagang Arab di pantai barat Sumatra",
  },
];

/* ── Corak historiografi Indonesia ───────────────────────────────────────── */
const HISTORIOGRAFI = [
  {
    nama: "historiografi tradisional",
    ciri: "berpusat pada raja dan istana serta memuat unsur mitos untuk mengagungkan penguasa",
    contoh: "Babad Tanah Jawi yang menuturkan silsilah raja beserta kisah kesaktiannya",
  },
  {
    nama: "historiografi kolonial",
    ciri: "menempatkan bangsa Eropa sebagai pelaku utama dan memandang penduduk pribumi sebagai latar",
    contoh: "buku sejarah Hindia Belanda yang menonjolkan jasa gubernur jenderal dalam membangun jalan",
  },
  {
    nama: "historiografi nasional",
    ciri: "menempatkan bangsa Indonesia sebagai pelaku utama untuk membangun kesadaran kebangsaan",
    contoh: "penulisan sejarah perjuangan kemerdekaan yang menonjolkan peran pejuang Indonesia",
  },
  {
    nama: "historiografi modern",
    ciri: "menuntut metode ilmiah yang ketat dan memanfaatkan ilmu bantu seperti sosiologi dan ekonomi",
    contoh: "kajian sejarah pedesaan yang memakai data statistik panen dan catatan pajak",
  },
  {
    nama: "sejarah lisan",
    ciri: "menyusun sejarah dari penuturan pelaku sebagai pelengkap sumber tertulis yang terbatas",
    contoh: "penelitian sejarah pabrik yang disusun dari wawancara para bekas buruhnya",
  },
];

/* ── Tahapan penelitian sejarah ──────────────────────────────────────────── */
const PENELITIAN = [
  {
    nama: "pemilihan topik",
    ciri: "menetapkan pokok kajian dengan menimbang kedekatan emosional dan ketersediaan sumbernya",
    contoh: "seorang peneliti memutuskan mengkaji sejarah pasar di kotanya sendiri karena arsipnya lengkap",
  },
  {
    nama: "heuristik",
    ciri: "mengumpulkan sumber sebanyak mungkin dari arsip, wawancara, maupun peninggalan benda",
    contoh: "seorang peneliti menelusuri arsip daerah dan mewawancarai pedagang tertua di pasar itu",
  },
  {
    nama: "verifikasi",
    ciri: "menguji keaslian dan kesahihan sumber sebelum keterangannya dipakai",
    contoh: "seorang peneliti memeriksa jenis kertas dan tanda tangan pada surat yang ditemukannya",
  },
  {
    nama: "interpretasi",
    ciri: "menafsirkan fakta yang sudah teruji dan merangkainya menjadi hubungan yang bermakna",
    contoh: "seorang peneliti menyimpulkan bahwa ramainya pasar berkaitan dengan dibukanya jalur kereta",
  },
  {
    nama: "historiografi",
    ciri: "menuliskan hasil penelitian menjadi kisah sejarah yang runtut dan dapat dipertanggungjawabkan",
    contoh: "seorang peneliti menyusun laporannya menjadi buku bertema sejarah pasar tersebut",
  },
];

/* ── Corak kehidupan masa praaksara ──────────────────────────────────────── */
const PRAAKSARA = [
  {
    nama: "masa berburu dan meramu tingkat sederhana",
    ciri: "hidup berpindah-pindah mengikuti ketersediaan makanan dan memakai alat batu yang masih kasar",
    contoh: "kelompok kecil manusia tinggal di gua dan berpindah ketika buruan di sekitarnya menipis",
  },
  {
    nama: "masa berburu dan meramu tingkat lanjut",
    ciri: "mulai menetap sementara di gua atau tepi pantai dan alat batunya sudah lebih halus",
    contoh: "ditemukannya tumpukan kulit kerang setinggi beberapa meter di tepi pantai bekas permukiman",
  },
  {
    nama: "masa bercocok tanam",
    ciri: "mulai menetap, menanam sendiri, dan menjinakkan hewan sehingga muncul kehidupan berdesa",
    contoh: "ditemukannya beliung persegi dan sisa lumbung pada situs permukiman kuno",
  },
  {
    nama: "masa perundagian",
    ciri: "muncul golongan ahli yang menguasai keterampilan khusus, terutama pengecoran logam",
    contoh: "ditemukannya nekara perunggu berhias yang pembuatannya menuntut keahlian tinggi",
  },
  {
    nama: "masa megalitikum",
    ciri: "menghasilkan bangunan batu besar yang berkaitan dengan pemujaan arwah leluhur",
    contoh: "ditemukannya punden berundak dan sarkofagus di daerah pegunungan",
  },
];

/* ── Politik luar negeri dan perjuangan wilayah ──────────────────────────── */
const POLITIK_LUAR = [
  {
    nama: "Indonesia keluar dari PBB",
    tahun: 1965,
    peran:
      "memutus keanggotaan sebagai protes atas terpilihnya Malaysia menjadi anggota Dewan Keamanan",
    tokoh: "Presiden Soekarno",
  },
  {
    nama: "Konferensi Asia-Afrika",
    tahun: 1955,
    peran: "mempertemukan negara Asia dan Afrika di Bandung untuk menolak penjajahan dan merumuskan Dasasila Bandung",
    tokoh: "Ali Sastroamidjojo",
  },
  {
    nama: "Deklarasi Djuanda",
    tahun: 1957,
    peran: "menyatakan laut di antara pulau-pulau Indonesia sebagai satu kesatuan wilayah, bukan perairan bebas",
    tokoh: "Djuanda Kartawidjaja",
  },
  {
    nama: "Gerakan Non-Blok",
    tahun: 1961,
    peran: "menghimpun negara yang menolak berpihak kepada blok Barat maupun blok Timur pada masa Perang Dingin",
    tokoh: "Soekarno bersama empat pemimpin negara lain",
  },
  {
    nama: "Operasi Trikora",
    tahun: 1961,
    peran: "mengerahkan kekuatan untuk menuntut kembalinya Irian Barat ke pangkuan Republik Indonesia",
    tokoh: "Soekarno",
  },
  {
    nama: "Persetujuan New York",
    tahun: 1962,
    peran: "mengatur penyerahan Irian Barat dari Belanda kepada Indonesia melalui badan pemerintahan sementara PBB",
    tokoh: "perwakilan Indonesia dan Belanda",
  },
  {
    nama: "Penentuan Pendapat Rakyat di Irian Barat",
    tahun: 1969,
    peran: "menetapkan secara resmi bergabungnya Irian Barat ke dalam wilayah Republik Indonesia",
    tokoh: "pemerintah Indonesia bersama pengawas PBB",
  },
];

/* ── Bentuk peninggalan masa Hindu-Buddha dan Islam ──────────────────────── */
const PENINGGALAN = [
  {
    nama: "prasasti",
    ciri: "berupa tulisan yang dipahat pada batu atau logam sebagai catatan resmi penguasa",
    contoh: "Prasasti Yupa dari Kutai yang memuat keterangan tentang raja dan upacara kurban",
  },
  {
    nama: "candi",
    ciri: "berupa bangunan pemujaan bertingkat yang sekaligus menjadi tanda kebesaran kerajaan pendirinya",
    contoh: "bangunan berundak dengan relief yang menceritakan ajaran keagamaan",
  },
  {
    nama: "kitab dan karya sastra",
    ciri: "berupa tulisan panjang di atas daun lontar yang memuat kisah, silsilah, atau ajaran",
    contoh: "naskah yang menuturkan silsilah raja beserta ajaran tentang kepemimpinan",
  },
  {
    nama: "masjid berciri lokal",
    ciri: "berupa tempat ibadah yang memadukan unsur bangunan setempat dengan keperluan ibadah Islam",
    contoh: "masjid beratap tumpang bersusun tanpa kubah, mengikuti bentuk bangunan setempat",
  },
  {
    nama: "makam bernisan bertulis",
    ciri: "berupa penanda kubur beraksara yang memuat nama dan tahun wafat tokoh yang dimakamkan",
    contoh: "nisan bertulis huruf Arab yang mencantumkan tahun wafat seorang sultan",
  },
];

/** Kelompok berbasis peristiwa, yang tiap entrinya memiliki tahun. */
const PERISTIWA = [
  { id: "organisasi", topik: "Organisasi pergerakan nasional", data: ORGANISASI },
  { id: "ekonomi", topik: "Kebijakan ekonomi Indonesia", data: KEBIJAKAN_EKONOMI },
  { id: "proklamasi", topik: "Peristiwa sekitar proklamasi", data: SEKITAR_PROKLAMASI },
  { id: "kolonial", topik: "Kebijakan pemerintah kolonial", data: KEBIJAKAN_KOLONIAL },
  { id: "perlawanan", topik: "Perlawanan daerah terhadap kolonialisme", data: PERLAWANAN },
  { id: "orba", topik: "Masa Orde Baru hingga Reformasi", data: ORDE_BARU_REFORMASI },
  { id: "politik-luar", topik: "Politik luar negeri dan perjuangan wilayah", data: POLITIK_LUAR },
];

/** Kelompok berbasis konsep, yang entrinya memiliki ciri dan contoh. */
const KONSEP = [
  { id: "sumber", topik: "Sumber sejarah", data: SUMBER_SEJARAH },
  { id: "berpikir", topik: "Cara berpikir sejarah", data: KONSEP_SEJARAH },
  { id: "teori-masuk", topik: "Teori masuknya pengaruh asing ke Nusantara", data: TEORI_MASUK },
  { id: "historiografi", topik: "Corak historiografi Indonesia", data: HISTORIOGRAFI },
  { id: "penelitian", topik: "Tahapan penelitian sejarah", data: PENELITIAN },
  { id: "praaksara", topik: "Corak kehidupan masa praaksara", data: PRAAKSARA },
  { id: "peninggalan", topik: "Bentuk peninggalan sejarah", data: PENINGGALAN },
];

/** Ambil satu entri sebagai kunci dan sisanya sebagai distraktor. */
function pilihKunci(rng, data, jumlahDistraktor = 4) {
  if (data.length < jumlahDistraktor + 1) return null;
  const acak = rng.shuffle(data);
  return { kunci: acak[0], lain: acak.slice(1, 1 + jumlahDistraktor) };
}

/* ── Peran sebuah peristiwa atau organisasi ──────────────────────────────── */
export const peranPeristiwa = {
  id: "sej-peran-peristiwa",
  subject: "Sejarah",
  materi: "Sejarah Indonesia",
  subMateri: "Peran peristiwa dan organisasi",
  kompetensi:
    "Siswa mampu menjelaskan peran penting sebuah organisasi pergerakan, kebijakan, atau peristiwa bagi perjalanan bangsa Indonesia.",
  levelKognitif: "C2",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Peristiwa penting sejarah Indonesia", "Membedakan peran antarperistiwa"],

  sample(rng) {
    const k = rng.pick(PERISTIWA);
    const p = pilihKunci(rng, k.data);
    if (!p) return null;

    return {
      soal:
        `${p.kunci.nama} muncul pada tahun ${p.kunci.tahun} dan digerakkan oleh ${p.kunci.tokoh}. ` +
        `Apa peran pentingnya bagi perjalanan bangsa Indonesia?`,
      jawaban: { teks: `${kapital(p.kunci.peran)}.` },
      distraktor: p.lain.map((d) => ({
        teks: `${kapital(d.peran)}.`,
        alasan: `Keliru. Peran itu melekat pada ${d.nama} (${d.tahun}), bukan pada ${p.kunci.nama}.`,
      })),
      pembahasan: {
        konsep: `Tiap peristiwa dalam ${k.topik.toLowerCase()} punya peran yang khas. Menghafal namanya saja tidak cukup — yang diuji adalah apa yang membedakan sumbangannya dari peristiwa lain di zaman yang berdekatan.`,
        langkah: [
          `Kenali peristiwanya: ${p.kunci.nama}, tahun ${p.kunci.tahun}, digerakkan ${p.kunci.tokoh}.`,
          `Ingat sumbangan pokoknya: ${p.kunci.peran}.`,
          `Bandingkan dengan pilihan lain, yang masing-masing menyebut peran peristiwa berbeda: ${p.lain.map((d) => `${d.nama} (${d.tahun})`).join(", ")}.`,
        ],
        kesimpulan: `${p.kunci.nama} berperan ${p.kunci.peran}.`,
      },
      konteks: `${k.id} peran ${p.kunci.nama}`,
      verifikasi: `Ditelusuri ke data sejarah: peran pada kunci disalin langsung dari entri "${p.kunci.nama}" tahun ${p.kunci.tahun}.`,
    };
  },
};

/* ── Konsep dan sumber sejarah ───────────────────────────────────────────── */
export const konsepSejarah = {
  id: "sej-konsep",
  subject: "Sejarah",
  materi: "Ilmu sejarah",
  subMateri: "Sumber sejarah dan cara berpikir sejarah",
  kompetensi:
    "Siswa mampu mengenali jenis sumber sejarah dan cara berpikir sejarah yang tepat untuk sebuah contoh.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Jenis sumber sejarah", "Konsep kronologis, diakronik, dan sinkronik"],

  sample(rng) {
    const k = rng.pick(KONSEP);
    const p = pilihKunci(rng, k.data);
    if (!p) return null;
    const nama = rng.pick(NAMA);

    return {
      soal:
        `Dalam sebuah penelitian sejarah, ${nama} melakukan hal berikut: ${p.kunci.contoh}. ` +
        `Berdasarkan kajian ${k.topik.toLowerCase()}, hal tersebut termasuk ....`,
      jawaban: { teks: p.kunci.nama },
      distraktor: p.lain.map((d) => ({
        teks: d.nama,
        alasan: `Keliru. ${kapital(d.nama)} adalah yang ${d.ciri}. Contohnya ${d.contoh} — berbeda dengan yang dilakukan ${nama}.`,
      })),
      pembahasan: {
        konsep: `Dalam ${k.topik.toLowerCase()}, tiap jenis dikenali dari ciri pokoknya. ${kapital(p.kunci.nama)} adalah yang ${p.kunci.ciri}.`,
        langkah: [
          `Baca apa yang dilakukan: ${p.kunci.contoh}.`,
          `Cari ciri yang menonjol: hal itu ${p.kunci.ciri}.`,
          `Cocokkan dengan daftar jenis dalam ${k.topik.toLowerCase()}: ciri tersebut menunjuk ${p.kunci.nama}.`,
        ],
        kesimpulan: `Hal tersebut termasuk ${p.kunci.nama}, karena ${p.kunci.ciri}.`,
      },
      konteks: `${k.id} konsep ${p.kunci.nama}`,
      verifikasi: `Ditelusuri ke data: ciri dan contoh pada kunci disalin langsung dari entri "${p.kunci.nama}".`,
    };
  },
};

/* ── Kronologi: jawaban majemuk ──────────────────────────────────────────── */
export const kronologiMajemuk = {
  id: "sej-kronologi-majemuk",
  subject: "Sejarah",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Sejarah Indonesia",
  subMateri: "Kronologi peristiwa",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang urutan waktu dan selisih tahun antarperistiwa sejarah.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  /* Tahun diperlakukan sebagai angka: urutan dan selisihnya dihitung dari data,
     sehingga bagian ini benar-benar dapat diperiksa ulang. */
  berbasisKurasi: true,
  prasyarat: ["Tahun peristiwa penting", "Menghitung selisih tahun"],

  sample(rng) {
    const k = rng.pick(PERISTIWA);
    const acak = rng.shuffle(k.data);
    const [a, b, c] = acak;
    if (!c) return null;
    // Peristiwa bertahun sama membuat pernyataan urutan menjadi ambigu.
    if (a.tahun === b.tahun || b.tahun === c.tahun || a.tahun === c.tahun) return null;

    const lebihAwal = a.tahun < b.tahun ? a : b;
    const lebihAkhir = a.tahun < b.tahun ? b : a;
    const selisih = lebihAkhir.tahun - lebihAwal.tahun;

    return {
      soal:
        `Perhatikan tiga peristiwa dalam ${k.topik.toLowerCase()} berikut: ` +
        `${a.nama}, ${b.nama}, dan ${c.nama}. ` +
        `Pilihlah semua pernyataan yang benar mengenai urutan waktunya! Jawaban benar lebih dari satu.`,
      /* Garis waktu menempatkan ketiga peristiwa menurut tahunnya yang
         sesungguhnya. Justru inilah inti berpikir kronologis — urutannya
         terlihat, bukan dihafal. */
      gambar: garisWaktu({
        peristiwa: [a, b, c].map((x) => ({ tahun: x.tahun, nama: x.nama })),
      }),
      pernyataan: [
        {
          teks: `${lebihAwal.nama} terjadi lebih dahulu daripada ${lebihAkhir.nama}.`,
          benar: true,
          alasan: `Benar. ${lebihAwal.nama} pada tahun ${lebihAwal.tahun}, sedangkan ${lebihAkhir.nama} pada tahun ${lebihAkhir.tahun}.`,
        },
        {
          teks: `Jarak waktu antara ${lebihAwal.nama} dan ${lebihAkhir.nama} adalah ${selisih} tahun.`,
          benar: true,
          alasan: `Benar. ${lebihAkhir.tahun} dikurangi ${lebihAwal.tahun} sama dengan ${selisih} tahun.`,
        },
        {
          teks: `${c.nama} muncul pada tahun ${c.tahun}.`,
          benar: true,
          alasan: `Benar. ${c.nama} memang muncul pada tahun ${c.tahun}.`,
        },
        {
          teks: `${lebihAkhir.nama} terjadi lebih dahulu daripada ${lebihAwal.nama}.`,
          benar: false,
          alasan: `Salah. Urutannya terbalik: ${lebihAwal.nama} (${lebihAwal.tahun}) mendahului ${lebihAkhir.nama} (${lebihAkhir.tahun}).`,
        },
        {
          teks: `Jarak waktu antara ${lebihAwal.nama} dan ${lebihAkhir.nama} adalah ${selisih + 5} tahun.`,
          benar: false,
          alasan: `Salah. Selisih yang benar ${selisih} tahun, yaitu ${lebihAkhir.tahun} dikurangi ${lebihAwal.tahun}.`,
        },
      ],
      pembahasan: {
        konsep:
          "Berpikir kronologis menuntut penempatan peristiwa pada urutan waktunya yang tepat. Tanpa urutan yang benar, hubungan sebab akibat antarperistiwa tidak dapat dibaca dengan jujur.",
        langkah: [
          `Catat tahun tiap peristiwa: ${a.nama} (${a.tahun}), ${b.nama} (${b.tahun}), ${c.nama} (${c.tahun}).`,
          `Urutkan dari yang paling awal: ${[a, b, c].sort((x, y) => x.tahun - y.tahun).map((x) => `${x.nama} (${x.tahun})`).join(" → ")}.`,
          `Hitung selisih yang ditanyakan: ${lebihAkhir.tahun} − ${lebihAwal.tahun} = ${selisih} tahun.`,
          `Uji tiap pernyataan terhadap urutan dan selisih itu.`,
        ],
        kesimpulan: `Tiga pernyataan benar. Dua yang salah keliru pada arah urutan dan pada besar selisih tahunnya.`,
      },
      konteks: `${k.id} kronologi ${a.nama} ${b.nama} ${c.nama}`,
      verifikasi: `Diperiksa dengan hitungan: ${lebihAkhir.tahun} − ${lebihAwal.tahun} = ${selisih}, dan urutan ketiganya sesuai tahun pada data.`,
    };
  },
};

/* ── Tokoh dan peristiwa: Benar/Salah ────────────────────────────────────── */
export const tokohBenarSalah = {
  id: "sej-tokoh-benarsalah",
  subject: "Sejarah",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Sejarah Indonesia",
  subMateri: "Kesesuaian tokoh dan peristiwa",
  kompetensi:
    "Siswa mampu menilai apakah pasangan antara tokoh dan peristiwa yang dinyatakan sudah tepat.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Tokoh penting sejarah Indonesia"],

  sample(rng) {
    const k = rng.pick(PERISTIWA);
    const acak = rng.shuffle(k.data);
    const [a, b, salahDari, salahKe] = acak;
    if (!salahKe) return null;
    if (salahDari.tokoh === salahKe.tokoh) return null;

    return {
      soal:
        `Berikut beberapa pernyataan tentang ${k.topik.toLowerCase()} beserta tokoh yang dinyatakan menggerakkannya. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `${a.nama} muncul pada tahun ${a.tahun} dan digerakkan oleh ${a.tokoh}.`,
          benar: true,
          alasan: `Benar. ${a.nama} memang muncul pada tahun ${a.tahun} dan digerakkan ${a.tokoh}.`,
        },
        {
          teks: `${b.nama} muncul pada tahun ${b.tahun} dan digerakkan oleh ${b.tokoh}.`,
          benar: true,
          alasan: `Benar. ${b.nama} memang muncul pada tahun ${b.tahun} dan digerakkan ${b.tokoh}.`,
        },
        {
          teks: `${salahDari.nama} digerakkan oleh ${salahKe.tokoh}.`,
          benar: false,
          alasan: `Salah. ${salahDari.nama} digerakkan oleh ${salahDari.tokoh}. Adapun ${salahKe.tokoh} berkaitan dengan ${salahKe.nama}.`,
        },
      ],
      pembahasan: {
        konsep:
          "Menghubungkan tokoh dengan peristiwanya menuntut ketelitian, karena banyak tokoh hidup pada zaman yang sama dan terlibat dalam lebih dari satu gerakan. Yang diuji di sini adalah kecocokan pasangannya, bukan pengenalan namanya saja.",
        langkah: [
          `Periksa pernyataan pertama: ${a.nama} — ${a.tahun} — ${a.tokoh}. Cocok.`,
          `Periksa pernyataan kedua: ${b.nama} — ${b.tahun} — ${b.tokoh}. Cocok.`,
          `Periksa pernyataan ketiga: ${salahDari.nama} sebenarnya digerakkan ${salahDari.tokoh}, bukan ${salahKe.tokoh}.`,
        ],
        kesimpulan: `Dua pernyataan benar, satu salah karena memasangkan ${salahDari.nama} dengan tokoh ${salahKe.nama}.`,
      },
      konteks: `${k.id} tokoh ${a.nama} ${b.nama} salah ${salahDari.nama} ke ${salahKe.nama}`,
      verifikasi: `Ditelusuri ke data sejarah: tiap pasangan nama, tahun, dan tokoh diperiksa terhadap entri aslinya, termasuk pasangan yang sengaja dibuat tidak cocok.`,
    };
  },
};

/** Huruf pertama menjadi kapital, untuk memulai kalimat. */
function kapital(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

/* ── Penggerak sebuah peristiwa atau organisasi ──────────────────────────── */
/**
 * Menanyakan SIAPA yang menggerakkan, bukan APA perannya.
 *
 * Famili ini lahir dari pengukuran, bukan dari ide: Sejarah pilihan ganda
 * ternyata slot tersempit di seluruh cetak biru — hanya sanggup lima paket,
 * sebab kapasitasnya sama dengan banyaknya entri kurasi dan tiap entri baru
 * dipakai sekali saja. Menanyakan sisi lain dari entri yang sama melipatkan
 * persediaannya tanpa menambah satu baris data pun.
 *
 * Yang ditanyakan pun berbeda kemampuannya: mengenali peran menuntut siswa
 * memahami akibat sebuah peristiwa, sedangkan mengenali penggeraknya menuntut
 * ingatan atas pelakunya. Keduanya lazim pada soal sejarah.
 */
export const tokohPeristiwa = {
  id: "sej-tokoh-peristiwa",
  subject: "Sejarah",
  materi: "Sejarah Indonesia",
  subMateri: "Tokoh penggerak peristiwa dan organisasi",
  kompetensi:
    "Siswa mampu mengenali tokoh atau pihak yang menggerakkan sebuah organisasi pergerakan, kebijakan, atau peristiwa penting.",
  levelKognitif: "C1",
  kesulitan: "mudah",
  tipeStimulus: "kasus",
  berbasisKurasi: true,
  prasyarat: ["Tokoh pergerakan nasional", "Peristiwa penting sejarah Indonesia"],

  sample(rng) {
    const k = rng.pick(PERISTIWA);
    const p = pilihKunci(rng, k.data);
    if (!p) return null;

    /* Dua entri boleh saja digerakkan pihak yang sama — misalnya beberapa
       kebijakan kolonial sama-sama "pemerintah Kerajaan Belanda". Bila itu
       terjadi, soalnya punya dua jawaban benar dan harus dibatalkan. */
    const semuaTokoh = [p.kunci.tokoh, ...p.lain.map((d) => d.tokoh)];
    if (new Set(semuaTokoh).size !== semuaTokoh.length) return null;

    return {
      soal:
        `${p.kunci.nama} pada tahun ${p.kunci.tahun} berperan ${p.kunci.peran}. ` +
        `Siapa yang menggerakkannya?`,
      jawaban: { teks: `${kapital(p.kunci.tokoh)}.` },
      distraktor: p.lain.map((d) => ({
        teks: `${kapital(d.tokoh)}.`,
        alasan: `Keliru. Nama itu terkait dengan ${d.nama} (${d.tahun}), bukan dengan ${p.kunci.nama}.`,
      })),
      pembahasan: {
        konsep: `Pada ${k.topik.toLowerCase()}, tiap peristiwa punya penggeraknya sendiri. Nama-nama yang muncul pada pilihan jawaban umumnya sezaman, sehingga yang membedakan bukan zamannya melainkan peristiwa mana yang ia gerakkan.`,
        langkah: [
          `Kenali peristiwanya dari batang soal: ${p.kunci.nama}, tahun ${p.kunci.tahun}.`,
          `Ingat sumbangan pokoknya: ${p.kunci.peran}.`,
          `Kaitkan dengan penggeraknya: ${p.kunci.tokoh}.`,
          `Sisihkan nama lain yang menggerakkan peristiwa berbeda: ${p.lain.map((d) => `${d.tokoh} pada ${d.nama}`).join("; ")}.`,
        ],
        kesimpulan: `${p.kunci.nama} digerakkan oleh ${p.kunci.tokoh}.`,
      },
      konteks: `${k.id} tokoh ${p.kunci.nama}`,
      verifikasi: `Ditelusuri ke data sejarah: nama pada kunci disalin langsung dari entri "${p.kunci.nama}" tahun ${p.kunci.tahun}.`,
    };
  },
};

export const SEJARAH = [peranPeristiwa, tokohPeristiwa, konsepSejarah, kronologiMajemuk, tokohBenarSalah];

/** Diekspor agar penguji dapat menelusuri kunci ke datanya. */
export const DATA_SEJARAH = [...PERISTIWA, ...KONSEP];
