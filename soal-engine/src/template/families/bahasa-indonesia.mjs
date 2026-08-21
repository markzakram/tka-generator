import { TEMPLAT_BACAAN_ID, susunBacaan, parameterBacaan } from "./bacaan-id.mjs";

/**
 * Famili Bahasa Indonesia — 25 soal per paket: 16 pilihan ganda, 4 majemuk, 5 Benar/Salah.
 *
 * Inilah mata pelajaran yang paling menuntut pada seluruh cetak biru. Seluruh
 * soal aslinya berstimulus bacaan sepanjang 213 sampai 355 kata; tidak ada satu
 * pun yang pendek. Karena itu tiap soal di sini membawa bacaannya sendiri,
 * disusun dari templat berparameter di `bacaan-id.mjs`.
 *
 * DUA TINGKAT KEPASTIAN, dan keduanya jangan disamakan:
 *
 *  - Soal detail tersurat, jawaban majemuk, dan Benar/Salah bertumpu pada angka
 *    yang tertulis di dalam bacaan. Kuncinya DAPAT DIBUKTIKAN dengan membaca
 *    ulang bacaannya — persis seperti yang dilakukan siswa.
 *
 *  - Soal ide pokok, simpulan, dan makna kata bertumpu pada penilaian yang
 *    melekat pada templatnya. Kuncinya hanya DAPAT DITELUSURI ke data.
 *
 * Batas yang harus disebut apa adanya: bacaan dari satu templat berkerangka
 * kalimat sama dan hanya berbeda angka, daerah, serta komoditasnya. Pada soal
 * hitungan hal itu lumrah; pada teks bacaan ia lebih kentara. Menambah keragaman
 * berarti menambah templat baru di `bacaan-id.mjs`, bukan melonggarkan parameter.
 */

/** Ambil satu bacaan acak beserta templat asalnya. */
function ambilBacaan(rng) {
  const templat = rng.pick(TEMPLAT_BACAAN_ID);
  const p = parameterBacaan(rng, templat);
  if (!p) return null;
  return { templat, p, bacaan: susunBacaan(templat, p, rng.int(0, 1)) };
}

/**
 * Sebagian bacaan disertai infografik, sebagian tidak.
 *
 * Pada bank soal aslinya, 10 dari 25 soal Bahasa Indonesia bergambar — kira-kira
 * empat dari sepuluh. Menyertakan gambar pada SEMUA soal akan membuat naskahnya
 * tidak lagi menyerupai aslinya, dan menambah tiga halaman cetak tanpa menambah
 * satu pun kemampuan yang diuji.
 */
function kadangBergambar(rng, a) {
  return rng.int(1, 10) <= 6 ? a.bacaan.gambar : null;
}

/** Templat selain yang dipakai, sebagai sumber distraktor yang sebanding. */
function templatLain(rng, dipakai, n) {
  return rng.shuffle(TEMPLAT_BACAAN_ID.filter((t) => t.id !== dipakai.id)).slice(0, n);
}

/** Awalan bacaan yang dipakai seluruh famili, agar tampilannya seragam. */
function stimulus(b) {
  return `Bacalah teks berikut dengan saksama!\n\n${b.judul}\n\n${b.teks}\n\n`;
}

/* ── Ide pokok bacaan ────────────────────────────────────────────────────── */
export const idePokok = {
  id: "bind-ide-pokok",
  subject: "Bahasa Indonesia",
  materi: "Membaca pemahaman",
  subMateri: "Menentukan ide pokok teks",
  kompetensi:
    "Siswa mampu menentukan ide pokok sebuah teks eksposisi berdasarkan keseluruhan isinya, bukan berdasarkan satu kalimat yang menonjol.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  berbasisKurasi: true,
  prasyarat: ["Membedakan ide pokok dan kalimat penjelas"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const lain = templatLain(rng, a.templat, 3);
    if (lain.length < 3) return null;

    return {
      soal: `${stimulus(a.bacaan)}Ide pokok teks tersebut adalah ....`,
      jawaban: { teks: a.bacaan.idePokok },
      distraktor: [
        {
          teks: a.bacaan.simpulan,
          alasan: `Keliru. Kalimat ini adalah simpulan yang ditarik pada bagian akhir, bukan gagasan yang menaungi seluruh teks. Ide pokok berlaku untuk semua paragraf, sedangkan simpulan hanya menutup uraiannya.`,
        },
        ...lain.map((t) => ({
          teks: t.idePokok,
          alasan: `Keliru. Gagasan ini tidak dibahas dalam teks tersebut sama sekali; ia merupakan ide pokok bacaan bertema lain.`,
        })),
      ],
      pembahasan: {
        konsep:
          "Ide pokok adalah gagasan yang menaungi seluruh teks, bukan kalimat yang paling menarik atau paling panjang. Cara mengujinya sederhana: bila sebuah gagasan hanya cocok untuk satu paragraf, ia bukan ide pokok teksnya.",
        langkah: [
          `Baca ketiga paragraf, lalu tandai apa yang dibahas masing-masing.`,
          `Cari benang yang menghubungkan ketiganya, bukan yang hanya muncul di salah satunya.`,
          `Uji tiap pilihan: apakah gagasan itu benar-benar dibahas sepanjang teks?`,
          `Sisihkan pilihan yang membahas hal di luar teks, dan pilihan yang hanya merupakan simpulan bagian akhir.`,
        ],
        kesimpulan: `Ide pokok teks tersebut adalah ${turunkan(a.bacaan.idePokok)}`,
      },
      konteks: `bind-ide ${a.templat.id} ${a.p.daerah} ${a.p.tahunAwal}`,
      verifikasi: `Ditelusuri ke data: ide pokok pada kunci disalin langsung dari templat bacaan "${a.templat.id}".`,
    };
  },
};

/* ── Detail tersurat ─────────────────────────────────────────────────────── */
export const detailTersurat = {
  id: "bind-detail-tersurat",
  subject: "Bahasa Indonesia",
  materi: "Membaca pemahaman",
  subMateri: "Menemukan informasi tersurat",
  kompetensi:
    "Siswa mampu menemukan informasi yang dinyatakan langsung di dalam teks tanpa menambahkan tafsiran sendiri.",
  levelKognitif: "C2",
  kesulitan: "mudah",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  prasyarat: ["Membaca memindai"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const f = rng.pick(a.bacaan.fakta);
    // Distraktor yang kebetulan bernilai sama dengan kunci membuat soal cacat.
    const salah = f.salah.filter((s) => s !== f.jawab).slice(0, 4);
    if (salah.length < 4) return null;

    return {
      soal: `${stimulus(a.bacaan)}${f.tanya}`,
      gambar: kadangBergambar(rng, a),
      jawaban: { teks: f.jawab },
      distraktor: salah.map((s) => ({
        teks: s,
        alasan: `Keliru. Angka ini memang muncul di dalam teks, tetapi bukan sebagai jawaban atas pertanyaan itu. Periksa kembali kalimat yang menyebutkannya.`,
      })),
      pembahasan: {
        konsep:
          "Soal informasi tersurat dijawab dengan menunjuk kalimat yang memuatnya, bukan dengan menyimpulkan. Kesalahan yang paling sering terjadi bukan salah hitung, melainkan mengambil angka dari kalimat yang berbeda.",
        langkah: [
          `Baca kembali pertanyaannya, lalu tandai kata kuncinya.`,
          `Pindai teks untuk mencari kalimat yang memuat kata kunci itu.`,
          `Baca kalimat tersebut utuh, termasuk keterangan tahun dan satuannya.`,
          `Cocokkan dengan pilihan yang tersedia — jawabannya ${f.jawab}.`,
        ],
        kesimpulan: `Jawabannya ${f.jawab}, sebagaimana dinyatakan langsung di dalam teks.`,
      },
      konteks: `bind-detail ${a.templat.id} ${a.p.daerah} ${a.p.tahunAwal} ${f.tanya.slice(0, 30)}`,
      verifikasi: `Dapat diperiksa ulang: jawaban "${f.jawab}" tertulis apa adanya di dalam bacaan, bukan hasil penafsiran.`,
    };
  },
};

/* ── Makna kata dalam konteks ────────────────────────────────────────────── */
export const maknaKata = {
  id: "bind-makna-kata",
  subject: "Bahasa Indonesia",
  materi: "Kosakata",
  subMateri: "Makna kata dalam konteks kalimat",
  kompetensi:
    "Siswa mampu menentukan makna sebuah kata sesuai penggunaannya di dalam teks, bukan menurut tebakan bunyi katanya.",
  levelKognitif: "C2",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  berbasisKurasi: true,
  prasyarat: ["Makna leksikal dan makna kontekstual"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const k = rng.pick(a.bacaan.kata);
    const salah = rng.shuffle(k.salah).slice(0, 4);
    if (salah.length < 4) return null;

    return {
      soal: `${stimulus(a.bacaan)}Makna kata "${k.kata}" pada teks tersebut adalah ....`,
      jawaban: { teks: kapital(k.makna) },
      distraktor: salah.map((s) => ({
        teks: kapital(s),
        alasan: `Keliru. Makna ini tidak sesuai dengan cara kata "${k.kata}" dipakai di dalam teks. Perhatikan kalimat tempat kata itu muncul.`,
      })),
      pembahasan: {
        konsep: `Makna sebuah kata ditentukan oleh kalimat tempatnya berada. Karena itu langkah pertama bukan mengingat-ingat artinya, melainkan membaca kembali kalimat yang memuatnya.`,
        langkah: [
          `Temukan kata "${k.kata}" di dalam teks.`,
          `Baca kalimat lengkapnya, termasuk kalimat sebelum dan sesudahnya.`,
          `Ganti kata itu dengan tiap pilihan, lalu periksa mana yang membuat kalimatnya tetap masuk akal.`,
          `Pilihan yang tepat adalah yang bermakna ${k.makna}.`,
        ],
        kesimpulan: `Kata "${k.kata}" pada teks tersebut bermakna ${k.makna}.`,
      },
      konteks: `bind-makna ${a.templat.id} ${k.kata} ${a.p.daerah}`,
      verifikasi: `Ditelusuri ke data: makna pada kunci disalin langsung dari daftar kata templat "${a.templat.id}".`,
    };
  },
};

/* ── Simpulan bacaan ─────────────────────────────────────────────────────── */
export const simpulanBacaan = {
  id: "bind-simpulan",
  subject: "Bahasa Indonesia",
  materi: "Membaca pemahaman",
  subMateri: "Menarik simpulan dari teks",
  kompetensi:
    "Siswa mampu menarik simpulan yang didukung seluruh isi teks, bukan simpulan yang melampaui keterangan yang tersedia.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  berbasisKurasi: true,
  prasyarat: ["Membedakan simpulan dan pendapat pribadi"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const lain = templatLain(rng, a.templat, 3);
    if (lain.length < 3) return null;

    return {
      soal: `${stimulus(a.bacaan)}Simpulan yang tepat berdasarkan teks tersebut adalah ....`,
      jawaban: { teks: a.bacaan.simpulan },
      distraktor: [
        {
          teks: a.bacaan.idePokok,
          alasan: `Keliru. Kalimat ini adalah ide pokok yang menaungi seluruh teks, bukan simpulan yang ditarik dari uraiannya. Simpulan menjawab "jadi apa akibatnya", sedangkan ide pokok menjawab "teks ini membahas apa".`,
        },
        ...lain.map((t) => ({
          teks: t.simpulan,
          alasan: `Keliru. Simpulan ini tidak didukung keterangan mana pun di dalam teks tersebut; ia ditarik dari bacaan bertema lain.`,
        })),
      ],
      pembahasan: {
        konsep:
          "Simpulan harus berpijak pada keterangan yang benar-benar ada di dalam teks. Simpulan yang terdengar bijak tetapi tidak didukung teks tetap salah, begitu pula simpulan yang melampaui apa yang diuraikan.",
        langkah: [
          `Kumpulkan keterangan pokok dari ketiga paragraf.`,
          `Tanyakan: hubungan apa yang ditunjukkan keterangan-keterangan itu?`,
          `Uji tiap pilihan — adakah kalimat di dalam teks yang mendukungnya?`,
          `Sisihkan pilihan yang membahas hal di luar teks, dan pilihan yang sebenarnya merupakan ide pokok.`,
        ],
        kesimpulan: `Simpulan yang tepat adalah ${turunkan(a.bacaan.simpulan)}`,
      },
      konteks: `bind-simpulan ${a.templat.id} ${a.p.daerah} ${a.p.tahunAkhir}`,
      verifikasi: `Ditelusuri ke data: simpulan pada kunci disalin langsung dari templat bacaan "${a.templat.id}".`,
    };
  },
};

/* ── Fakta bacaan: jawaban majemuk ───────────────────────────────────────── */
export const faktaMajemuk = {
  id: "bind-fakta-majemuk",
  subject: "Bahasa Indonesia",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Membaca pemahaman",
  subMateri: "Memilah pernyataan yang sesuai isi teks",
  kompetensi:
    "Siswa mampu memilah pernyataan yang sesuai dengan isi teks dan menyisihkan pernyataan yang bertentangan dengannya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  prasyarat: ["Membaca memindai", "Mencocokkan pernyataan dengan teks"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const p = a.templat.pernyataan(a.p);
    const benar = rng.shuffle(p.benar).slice(0, 3);
    const salah = rng.shuffle(p.salah).slice(0, 2);
    if (benar.length < 3 || salah.length < 2) return null;

    return {
      soal:
        `${stimulus(a.bacaan)}Pilihlah semua pernyataan yang sesuai dengan isi teks tersebut! ` +
        `Jawaban benar lebih dari satu.`,
      gambar: kadangBergambar(rng, a),
      pernyataan: [
        ...benar.map((t) => ({
          teks: t,
          benar: true,
          alasan: `Sesuai. Keterangan ini dinyatakan langsung di dalam teks.`,
        })),
        ...salah.map((t) => ({
          teks: t,
          benar: false,
          alasan: `Tidak sesuai. Teks menyatakan hal yang berbeda dari pernyataan ini; periksa kembali kalimat yang membahasnya.`,
        })),
      ],
      pembahasan: {
        konsep:
          "Soal seperti ini menuntut pencocokan satu per satu, bukan kesan umum. Pernyataan yang terdengar masuk akal tetap salah bila teksnya menyatakan hal lain — dan itulah yang diuji.",
        langkah: [
          `Baca tiap pernyataan, lalu cari kalimat di dalam teks yang membahas hal yang sama.`,
          `Bandingkan angka, tahun, dan satuannya secara teliti.`,
          `Tandai sesuai bila keduanya cocok, dan tidak sesuai bila berbeda meski hanya pada angkanya.`,
          `Jangan menambahkan pengetahuan dari luar teks — yang dinilai hanya kesesuaian dengan bacaan.`,
        ],
        kesimpulan: `Tiga pernyataan sesuai dengan isi teks, dua lainnya bertentangan dengan keterangan yang tertulis di dalamnya.`,
      },
      konteks: `bind-majemuk ${a.templat.id} ${a.p.daerah} ${a.p.tahunAwal} ${benar[0].slice(0, 24)}`,
      verifikasi: `Dapat diperiksa ulang: tiap pernyataan dicocokkan dengan kalimat yang tertulis di dalam bacaan.`,
    };
  },
};

/* ── Fakta bacaan: Benar/Salah ───────────────────────────────────────────── */
export const faktaBenarSalah = {
  id: "bind-fakta-benarsalah",
  subject: "Bahasa Indonesia",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Membaca pemahaman",
  subMateri: "Menilai kesesuaian pernyataan dengan teks",
  kompetensi:
    "Siswa mampu menilai benar tidaknya sebuah pernyataan berdasarkan keterangan yang tertulis di dalam teks.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-id",
  prasyarat: ["Membaca memindai"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const p = a.templat.pernyataan(a.p);
    const benar = rng.shuffle(p.benar).slice(0, 2);
    const salah = rng.shuffle(p.salah).slice(0, 1);
    if (benar.length < 2 || salah.length < 1) return null;

    return {
      soal:
        `${stimulus(a.bacaan)}Berdasarkan teks tersebut, tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      gambar: kadangBergambar(rng, a),
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        ...benar.map((t) => ({
          teks: t,
          benar: true,
          alasan: `Benar. Keterangan ini dinyatakan langsung di dalam teks.`,
        })),
        ...salah.map((t) => ({
          teks: t,
          benar: false,
          alasan: `Salah. Teks menyatakan hal yang berbeda; periksa kembali kalimat yang membahasnya.`,
        })),
      ],
      pembahasan: {
        konsep:
          "Yang dinilai adalah kesesuaian dengan teks, bukan kebenaran menurut pengetahuan umum. Sebuah pernyataan bisa saja benar di dunia nyata tetapi tetap dinilai salah karena tidak sesuai dengan isi bacaannya.",
        langkah: [
          `Untuk tiap pernyataan, temukan kalimat di dalam teks yang membahas hal yang sama.`,
          `Bandingkan angka dan keterangannya satu per satu.`,
          `Tandai Benar hanya bila teks benar-benar menyatakan demikian.`,
        ],
        kesimpulan: `Dua pernyataan sesuai dengan teks, satu tidak sesuai.`,
      },
      konteks: `bind-bs ${a.templat.id} ${a.p.daerah} ${a.p.tahunAkhir} ${benar[0].slice(0, 24)}`,
      verifikasi: `Dapat diperiksa ulang: tiap pernyataan dicocokkan dengan kalimat yang tertulis di dalam bacaan.`,
    };
  },
};

/* ── Membaca infografik penyerta bacaan ──────────────────────────────────── */
/**
 * Soal yang menuntut siswa MEMBACA GRAFIKNYA, bukan mencari kalimat.
 *
 * Bank soal aslinya memuat 10 gambar garis pada Bahasa Indonesia — terbanyak
 * di antara seluruh mata pelajaran — berupa infografik yang mendampingi teks
 * bacaan. Kemampuan yang diuji berbeda: menemukan angka pada sumbu, lalu
 * membandingkan dua nilai. Siswa yang hanya memindai kalimat tidak akan
 * menemukan jawabannya dalam bentuk jadi.
 *
 * Kuncinya TERBUKTI, bukan sekadar tertelusur: angkanya sama dengan angka yang
 * tertulis pada bacaan sekaligus pada label grafiknya, sehingga penguji dapat
 * menghitung ulang selisihnya dari label gambar itu sendiri.
 */
export const bacaInfografik = {
  id: "bind-baca-infografik",
  subject: "Bahasa Indonesia",
  materi: "Membaca pemahaman",
  subMateri: "Membaca data pada infografik",
  kompetensi:
    "Siswa mampu membaca nilai pada grafik penyerta teks lalu membandingkan dua nilai untuk menjawab pertanyaan yang jawabannya tidak tertulis dalam bentuk jadi.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "bacaan bergambar",
  kelompokStimulus: "bacaan-id",
  prasyarat: ["Membaca sumbu grafik", "Operasi hitung dasar"],

  sample(rng) {
    const templat = rng.pick(TEMPLAT_BACAAN_ID);
    const p = parameterBacaan(rng, templat);
    if (!p) return null;
    // Ragam 0 selalu grafik berangka; ragam lain belum tentu memuat angka.
    const bacaan = susunBacaan(templat, p, 0);
    const b = bacaan.bacaGambar;
    if (!b || !bacaan.gambar) return null;

    return {
      soal: `${stimulus(bacaan)}Perhatikan grafik berikut.\n\n${b.tanya}`,
      gambar: bacaan.gambar,
      jawaban: { teks: b.jawab },
      distraktor: b.salah.map((s) => ({ teks: s.teks, alasan: s.alasan })),
      pembahasan: {
        konsep:
          "Pertanyaan tentang grafik hampir tidak pernah dijawab oleh satu angka yang tertera. Yang tertera adalah nilai tiap titik atau tiap batang; jawabannya diperoleh setelah kedua nilai itu dibandingkan — dikurangkan, dibagi, atau dicari selisihnya.",
        langkah: b.jalan,
        kesimpulan: `Jawabannya adalah ${b.jawab}.`,
      },
      konteks: `bind-grafik ${templat.id} ${p.daerah} ${p.tahunAwal} ${p.tahunAkhir}`,
      verifikasi:
        "Dapat diperiksa ulang: kedua nilai yang dibandingkan tertulis sebagai label pada gambarnya, " +
        "sehingga selisihnya dapat dihitung ulang langsung dari gambar itu.",
    };
  },
};

/** Huruf pertama menjadi kecil, untuk disisipkan di tengah kalimat. */
function turunkan(s) {
  return String(s).charAt(0).toLowerCase() + String(s).slice(1);
}

function kapital(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

export const BAHASA_INDONESIA = [
  idePokok,
  detailTersurat,
  maknaKata,
  simpulanBacaan,
  faktaMajemuk,
  faktaBenarSalah,
  bacaInfografik,
];
