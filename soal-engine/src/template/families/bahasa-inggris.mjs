import {
  TEMPLAT_BACAAN_EN,
  buildPassage,
  parameterPassage,
  lengkapiParameter,
} from "./bacaan-en.mjs";

/**
 * Famili Bahasa Inggris — 25 soal per paket: 17 pilihan ganda, 5 majemuk, 3 Benar/Salah.
 *
 * Susunannya mengikuti famili Bahasa Indonesia, dengan satu perbedaan yang
 * disengaja: batang pertanyaan ditulis dalam bahasa Inggris, sedangkan
 * pembahasannya dalam bahasa Indonesia. Bank soal aslinya memang begitu —
 * yang diuji kemampuan membaca teks Inggris, sementara penjelasannya harus
 * dipahami siswa dalam bahasanya sendiri.
 *
 * Sama seperti Bahasa Indonesia, kepastian kuncinya bertingkat: soal detail
 * dan pernyataan dapat DIBUKTIKAN dengan membaca ulang bacaannya, sedangkan
 * main idea, conclusion, dan vocabulary hanya dapat DITELUSURI ke templatnya.
 */

function ambilBacaan(rng) {
  const templat = rng.pick(TEMPLAT_BACAAN_EN);
  const p = lengkapiParameter(templat, parameterPassage(rng, templat));
  if (!p) return null;
  return { templat, p, bacaan: buildPassage(templat, p, rng.int(0, 1)) };
}

/**
 * Sebagian kecil bacaan disertai grafik.
 *
 * Porsinya sengaja jauh lebih kecil daripada Bahasa Indonesia — dua dari
 * sepuluh, bukan enam. Alasannya: pada bank soal aslinya, Bahasa Indonesia
 * memuat 10 gambar sedangkan Bahasa Inggris TIDAK SATU PUN. Menaruh grafik
 * pada banyak soal Inggris memang menambah gambar, tetapi menjauhkan naskahnya
 * dari bentuk aslinya. Yang tetap selalu bergambar hanya `bing-read-chart`,
 * karena di sana grafiknya memang menjadi pertanyaannya.
 */
function kadangBergambar(rng, a) {
  return rng.int(1, 10) <= 2 ? a.bacaan.gambar : null;
}

function templatLain(rng, dipakai, n) {
  return rng.shuffle(TEMPLAT_BACAAN_EN.filter((t) => t.id !== dipakai.id)).slice(0, n);
}

function stimulus(b) {
  return `Read the following text carefully!\n\n${b.judul}\n\n${b.teks}\n\n`;
}

/* ── Main idea ───────────────────────────────────────────────────────────── */
export const mainIdea = {
  id: "bing-main-idea",
  subject: "Bahasa Inggris",
  materi: "Reading comprehension",
  subMateri: "Identifying the main idea",
  kompetensi:
    "Siswa mampu menentukan gagasan utama sebuah teks berbahasa Inggris berdasarkan keseluruhan isinya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  berbasisKurasi: true,
  prasyarat: ["Membedakan main idea dan supporting detail"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const lain = templatLain(rng, a.templat, 2);
    if (lain.length < 2) return null;

    return {
      soal: `${stimulus(a.bacaan)}What is the main idea of the text?`,
      jawaban: { teks: a.bacaan.idePokok },
      distraktor: [
        {
          teks: a.bacaan.simpulan,
          alasan: `Keliru. Kalimat ini adalah simpulan pada bagian akhir teks, bukan gagasan yang menaungi seluruhnya. Main idea menjawab "teks ini tentang apa", sedangkan conclusion menjawab "jadi apa akibatnya".`,
        },
        ...lain.map((t) => ({
          teks: t.idePokok,
          alasan: `Keliru. Gagasan ini tidak dibahas di dalam teks tersebut; ia merupakan main idea bacaan bertema lain.`,
        })),
        {
          teks: lain[0].simpulan,
          alasan: `Keliru. Selain tidak dibahas di dalam teks, kalimat ini juga berupa simpulan, bukan gagasan utama.`,
        },
      ],
      pembahasan: {
        konsep:
          "Main idea adalah gagasan yang menaungi seluruh teks, bukan kalimat yang paling menarik. Ujilah dengan bertanya: apakah gagasan itu berlaku untuk semua paragraf, atau hanya untuk salah satunya?",
        langkah: [
          `Baca ketiga paragraf, lalu catat pokok bahasan masing-masing.`,
          `Cari gagasan yang menghubungkan ketiganya sekaligus.`,
          `Sisihkan pilihan yang membahas hal di luar teks.`,
          `Sisihkan pula pilihan yang sebenarnya merupakan simpulan bagian akhir.`,
        ],
        kesimpulan: `Main idea teks tersebut adalah gagasan bahwa ${turunkan(a.bacaan.idePokok)}`,
      },
      konteks: `bing-main ${a.templat.id} ${a.p.kota} ${a.p.tahunAwal}`,
      verifikasi: `Ditelusuri ke data: main idea pada kunci disalin langsung dari templat bacaan "${a.templat.id}".`,
    };
  },
};

/* ── Explicit detail ─────────────────────────────────────────────────────── */
export const explicitDetail = {
  id: "bing-explicit-detail",
  subject: "Bahasa Inggris",
  materi: "Reading comprehension",
  subMateri: "Locating explicit information",
  kompetensi:
    "Siswa mampu menemukan keterangan yang dinyatakan langsung di dalam teks berbahasa Inggris.",
  levelKognitif: "C2",
  kesulitan: "mudah",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  prasyarat: ["Scanning"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const f = rng.pick(a.bacaan.fakta);
    const salah = f.salah.filter((s) => s !== f.jawab).slice(0, 4);
    if (salah.length < 4) return null;

    return {
      soal: `${stimulus(a.bacaan)}${f.tanya}`,
      gambar: kadangBergambar(rng, a),
      jawaban: { teks: f.jawab },
      distraktor: salah.map((s) => ({
        teks: s,
        alasan: `Keliru. Angka ini memang muncul di dalam teks, tetapi bukan sebagai jawaban pertanyaan tersebut. Periksa kembali kalimat yang menyebutkannya.`,
      })),
      pembahasan: {
        konsep:
          "Soal explicit detail dijawab dengan menunjuk kalimatnya, bukan dengan menyimpulkan. Kekeliruan yang paling sering terjadi adalah mengambil angka dari kalimat yang berbeda, bukan salah menghitung.",
        langkah: [
          `Baca pertanyaannya, lalu tandai kata kuncinya.`,
          `Pindai teks untuk menemukan kalimat yang memuat kata kunci itu.`,
          `Baca kalimat tersebut secara utuh, termasuk keterangan tahun dan satuannya.`,
          `Jawaban yang tepat adalah ${f.jawab}.`,
        ],
        kesimpulan: `Jawabannya ${f.jawab}, sebagaimana dinyatakan langsung di dalam teks.`,
      },
      konteks: `bing-detail ${a.templat.id} ${a.p.kota} ${a.p.tahunAwal} ${f.tanya.slice(0, 30)}`,
      verifikasi: `Dapat diperiksa ulang: jawaban "${f.jawab}" tertulis apa adanya di dalam bacaan.`,
    };
  },
};

/* ── Vocabulary in context ───────────────────────────────────────────────── */
export const vocabulary = {
  id: "bing-vocabulary",
  subject: "Bahasa Inggris",
  materi: "Vocabulary",
  subMateri: "Word meaning in context",
  kompetensi:
    "Siswa mampu menentukan makna sebuah kata sesuai penggunaannya di dalam teks berbahasa Inggris.",
  levelKognitif: "C2",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  berbasisKurasi: true,
  prasyarat: ["Makna kontekstual"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const k = rng.pick(a.bacaan.kata);
    const salah = rng.shuffle(k.salah).slice(0, 4);
    if (salah.length < 4) return null;

    return {
      soal: `${stimulus(a.bacaan)}The word "${k.kata}" in the text is closest in meaning to ....`,
      jawaban: { teks: kapital(k.makna) },
      distraktor: salah.map((s) => ({
        teks: kapital(s),
        alasan: `Keliru. Makna ini tidak sesuai dengan cara kata "${k.kata}" dipakai di dalam teks. Perhatikan kalimat tempat kata itu muncul.`,
      })),
      pembahasan: {
        konsep: `Makna sebuah kata ditentukan kalimat tempatnya berada. Langkah pertama bukan mengingat artinya, melainkan membaca kembali kalimatnya.`,
        langkah: [
          `Temukan kata "${k.kata}" di dalam teks.`,
          `Baca kalimat lengkapnya beserta kalimat sebelum dan sesudahnya.`,
          `Ganti kata itu dengan tiap pilihan, lalu periksa mana yang membuat kalimatnya tetap masuk akal.`,
          `Pilihan yang tepat bermakna ${k.makna}.`,
        ],
        kesimpulan: `Kata "${k.kata}" pada teks tersebut bermakna ${k.makna}.`,
      },
      konteks: `bing-vocab ${a.templat.id} ${k.kata} ${a.p.kota}`,
      verifikasi: `Ditelusuri ke data: makna pada kunci disalin langsung dari daftar kata templat "${a.templat.id}".`,
    };
  },
};

/* ── Conclusion ──────────────────────────────────────────────────────────── */
export const conclusion = {
  id: "bing-conclusion",
  subject: "Bahasa Inggris",
  materi: "Reading comprehension",
  subMateri: "Drawing a conclusion",
  kompetensi:
    "Siswa mampu menarik simpulan yang didukung seluruh isi teks berbahasa Inggris.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  berbasisKurasi: true,
  prasyarat: ["Membedakan simpulan dan pendapat"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const lain = templatLain(rng, a.templat, 2);
    if (lain.length < 2) return null;

    return {
      soal: `${stimulus(a.bacaan)}What can be concluded from the text?`,
      jawaban: { teks: a.bacaan.simpulan },
      distraktor: [
        {
          teks: a.bacaan.idePokok,
          alasan: `Keliru. Kalimat ini adalah main idea yang menaungi seluruh teks, bukan simpulan yang ditarik dari uraiannya.`,
        },
        ...lain.map((t) => ({
          teks: t.simpulan,
          alasan: `Keliru. Simpulan ini tidak didukung keterangan mana pun di dalam teks; ia ditarik dari bacaan bertema lain.`,
        })),
        {
          teks: lain[0].idePokok,
          alasan: `Keliru. Selain tidak dibahas di dalam teks, kalimat ini juga berupa main idea, bukan simpulan.`,
        },
      ],
      pembahasan: {
        konsep:
          "Simpulan harus berpijak pada keterangan yang benar-benar ada di dalam teks. Kalimat yang terdengar bijak tetapi tidak didukung teks tetap salah.",
        langkah: [
          `Kumpulkan keterangan pokok dari ketiga paragraf.`,
          `Tanyakan hubungan apa yang ditunjukkan keterangan-keterangan itu.`,
          `Uji tiap pilihan — adakah kalimat di dalam teks yang mendukungnya?`,
          `Sisihkan pilihan yang membahas hal di luar teks, dan pilihan yang sebenarnya main idea.`,
        ],
        kesimpulan: `Simpulan yang tepat adalah bahwa ${turunkan(a.bacaan.simpulan)}`,
      },
      konteks: `bing-conclusion ${a.templat.id} ${a.p.kota} ${a.p.tahunAkhir}`,
      verifikasi: `Ditelusuri ke data: simpulan pada kunci disalin langsung dari templat bacaan "${a.templat.id}".`,
    };
  },
};

/* ── True statements: multiple answer ────────────────────────────────────── */
export const statementsMajemuk = {
  id: "bing-statements-majemuk",
  subject: "Bahasa Inggris",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Reading comprehension",
  subMateri: "Selecting statements that match the text",
  kompetensi:
    "Siswa mampu memilah pernyataan yang sesuai dengan isi teks berbahasa Inggris dan menyisihkan yang bertentangan.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  prasyarat: ["Scanning", "Mencocokkan pernyataan dengan teks"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const p = a.templat.pernyataan(a.p);
    const benar = rng.shuffle(p.benar).slice(0, 3);
    const salah = rng.shuffle(p.salah).slice(0, 2);
    if (benar.length < 3 || salah.length < 2) return null;

    return {
      soal:
        `${stimulus(a.bacaan)}Select all statements that match the text! ` +
        `More than one answer is correct.`,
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
          alasan: `Tidak sesuai. Teks menyatakan hal yang berbeda; periksa kembali kalimat yang membahasnya.`,
        })),
      ],
      pembahasan: {
        konsep:
          "Soal seperti ini menuntut pencocokan satu per satu, bukan kesan umum. Pernyataan yang terdengar masuk akal tetap salah bila teksnya menyatakan hal lain.",
        langkah: [
          `Baca tiap pernyataan, lalu cari kalimat di dalam teks yang membahas hal yang sama.`,
          `Bandingkan angka, tahun, dan satuannya dengan teliti.`,
          `Tandai sesuai hanya bila keduanya benar-benar cocok.`,
          `Jangan menambahkan pengetahuan dari luar teks.`,
        ],
        kesimpulan: `Tiga pernyataan sesuai dengan isi teks, dua lainnya bertentangan dengan keterangan yang tertulis di dalamnya.`,
      },
      konteks: `bing-majemuk ${a.templat.id} ${a.p.kota} ${a.p.tahunAwal} ${benar[0].slice(0, 24)}`,
      verifikasi: `Dapat diperiksa ulang: tiap pernyataan dicocokkan dengan kalimat di dalam bacaan.`,
    };
  },
};

/* ── True or false ───────────────────────────────────────────────────────── */
export const statementsBenarSalah = {
  id: "bing-statements-benarsalah",
  subject: "Bahasa Inggris",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Reading comprehension",
  subMateri: "Judging statements against the text",
  kompetensi:
    "Siswa mampu menilai benar tidaknya sebuah pernyataan berdasarkan keterangan di dalam teks berbahasa Inggris.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "bacaan",
  /* Seluruh famili mapel ini menarik bacaan dari bank yang sama, sehingga
     kemiripan teks antarsesamanya wajar dan tidak dinilai sebagai jiplakan. */
  kelompokStimulus: "bacaan-en",
  prasyarat: ["Scanning"],

  sample(rng) {
    const a = ambilBacaan(rng);
    if (!a) return null;
    const p = a.templat.pernyataan(a.p);
    const benar = rng.shuffle(p.benar).slice(0, 2);
    const salah = rng.shuffle(p.salah).slice(0, 1);
    if (benar.length < 2 || salah.length < 1) return null;

    return {
      soal: `${stimulus(a.bacaan)}Decide whether each statement is True or False based on the text!`,
      gambar: kadangBergambar(rng, a),
      labelOpsi: ["True", "False"],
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
          "Yang dinilai adalah kesesuaian dengan teks, bukan kebenaran menurut pengetahuan umum. Sebuah pernyataan bisa benar di dunia nyata tetapi tetap dinilai False karena tidak sesuai bacaannya.",
        langkah: [
          `Untuk tiap pernyataan, temukan kalimat di dalam teks yang membahas hal yang sama.`,
          `Bandingkan angka dan keterangannya satu per satu.`,
          `Tandai True hanya bila teks benar-benar menyatakan demikian.`,
        ],
        kesimpulan: `Dua pernyataan sesuai dengan teks, satu tidak sesuai.`,
      },
      konteks: `bing-bs ${a.templat.id} ${a.p.kota} ${a.p.tahunAkhir} ${benar[0].slice(0, 24)}`,
      verifikasi: `Dapat diperiksa ulang: tiap pernyataan dicocokkan dengan kalimat di dalam bacaan.`,
    };
  },
};

/* ── Reading a chart ─────────────────────────────────────────────────────── */
/**
 * Soal yang menuntut siswa membaca GRAFIKNYA, bukan mencari kalimat.
 *
 * Kembaran dari `bind-baca-infografik`, dengan batang soal berbahasa Inggris.
 * Kuncinya TERBUKTI: kedua nilai yang dibandingkan tertulis sebagai label pada
 * gambarnya, sehingga penguji dapat menghitung ulang dari gambar itu sendiri.
 */
export const readChart = {
  id: "bing-read-chart",
  subject: "Bahasa Inggris",
  materi: "Reading comprehension",
  subMateri: "Reading data from a chart",
  kompetensi:
    "Siswa mampu membaca nilai pada grafik penyerta teks berbahasa Inggris lalu membandingkan dua nilai untuk menjawab pertanyaan yang jawabannya tidak tertulis dalam bentuk jadi.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "bacaan bergambar",
  kelompokStimulus: "bacaan-en",
  prasyarat: ["Membaca sumbu grafik", "Kosakata angka dan perbandingan"],

  sample(rng) {
    const templat = rng.pick(TEMPLAT_BACAAN_EN);
    const p = lengkapiParameter(templat, parameterPassage(rng, templat));
    if (!p) return null;
    // Ragam 0 selalu grafik batang berangka; ragam lain belum tentu berangka.
    const bacaan = buildPassage(templat, p, 0);
    const b = bacaan.bacaGambar;
    if (!b || !bacaan.gambar) return null;

    return {
      soal: `${stimulus(bacaan)}Study the chart below.\n\n${b.tanya}`,
      gambar: bacaan.gambar,
      jawaban: { teks: b.jawab },
      distraktor: b.salah.map((s) => ({ teks: s.teks, alasan: s.alasan })),
      pembahasan: {
        konsep:
          "Pertanyaan tentang grafik hampir tidak pernah dijawab oleh satu angka yang tertera. Yang tertera adalah tinggi tiap batang; jawabannya baru muncul setelah kedua nilai itu dibandingkan.",
        langkah: b.jalan,
        kesimpulan: `Jawabannya adalah ${b.jawab}.`,
      },
      konteks: `bing-grafik ${templat.id} ${p.kota} ${p.tahunAwal} ${p.tahunAkhir}`,
      verifikasi:
        "Dapat diperiksa ulang: kedua nilai yang dibandingkan tertulis sebagai label pada gambarnya, " +
        "sehingga hasilnya dapat dihitung ulang langsung dari gambar itu.",
    };
  },
};

function turunkan(s) {
  return String(s).charAt(0).toLowerCase() + String(s).slice(1);
}

function kapital(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

export const BAHASA_INGGRIS = [
  mainIdea,
  explicitDetail,
  vocabulary,
  conclusion,
  statementsMajemuk,
  statementsBenarSalah,
  readChart,
];
