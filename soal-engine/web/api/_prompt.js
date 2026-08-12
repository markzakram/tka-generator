// Dihasilkan otomatis oleh `node src/cli.mjs snapshot` — jangan disunting langsung.
// Sumbernya: src/prompts/style.mjs dan src/prompts/generate.mjs
const LETTERS = ["A","B","C","D","E","F","G","H"];
const TYPES = {"MC":"MULTIPLE_CHOICE","MA":"MULTIPLE_ANSWER","SUB":"SUB_QUESTIONS"};

/**
 * Panduan gaya yang dipakai bersama oleh tahap solve dan generate.
 * Dipisah agar satu perubahan gaya langsung berlaku di kedua tahap — dan agar
 * tim akademik punya satu berkas untuk direvisi tanpa menyentuh kode lain.
 */

export const GAYA_PEMBAHASAN = `PANDUAN MENULIS PEMBAHASAN

Pembaca: siswa SMA kelas 11-12 yang baru saja salah menjawab soal ini. Dia tidak
bodoh, tapi dia juga tidak akan bertanya kalau bingung. Tulis seperti guru yang
sabar menjelaskan di depan satu murid.

Yang harus ada:
- Jalan berpikirnya, bukan cuma hasilnya. Siswa harus bisa meniru langkah ini di soal lain.
- Setiap istilah teknis dijelaskan singkat saat pertama kali muncul.
- Untuk hitungan: tulis rumusnya, masukkan angkanya, baru hasilnya. Jangan melompati langkah,
  sekalipun langkah itu terasa sepele bagi yang sudah paham.
- Untuk soal bacaan: tunjuk bukti tekstualnya secara spesifik, misalnya
  "kalimat kedua paragraf 3 menyebut ...". Jangan hanya menyimpulkan.
- Alasan setiap opsi lain salah, spesifik pada isinya. "Kurang tepat" bukan alasan;
  "menukar sebab dengan akibat" atau "angka ini muncul kalau lupa mengubah satuan" adalah alasan.

Yang harus dihindari:
- Kata yang meremehkan: "sudah jelas", "tinggal", "mudah saja", "cukup", "sederhana".
  Pembaca sedang kesulitan; kata-kata ini membuatnya merasa bodoh.
- Menyebut diri sebagai AI, menyapa berlebihan, atau memuji soal.
- Kalimat pembuka basa-basi seperti "Baik, mari kita bahas soal ini."
- Menyalin ulang seluruh stimulus ke dalam pembahasan.

Format:
- Bahasa Indonesia baku yang wajar, bukan bahasa terjemahan.
- Panjang wajar 120-350 kata; soal hitungan bertahap boleh lebih panjang.
- Notasi matematika memakai LaTeX inline $...$, persis konvensi yang dipakai soalnya.`;

export const ATURAN_ORISINALITAS = `ATURAN ORISINALITAS

Soal baru harus mengukur kompetensi yang sama persis, tetapi terbaca seperti ditulis
orang lain yang belum pernah melihat soal acuan.

Wajib diganti seluruhnya:
- Konteks dan latar cerita
- Nama orang, tempat, lembaga, produk
- Seluruh angka dan data
- Sudut pertanyaannya (kalau acuan menanyakan sebab, tanyakan dampak atau syaratnya)

Ketentuan per jenis:
- Soal bacaan: tulis stimulus baru dari nol tentang topik lain di ranah keilmuan yang sama.
  Jangan memparafrase stimulus acuan.
- Soal hitungan: ubah skenarionya DAN angkanya. Mengganti nama variabel sambil
  mempertahankan angka yang sama tetap terhitung duplikat.
- Opsi jawaban: tulis ulang semuanya. Distraktor harus lahir dari kesalahan berpikir
  yang masuk akal pada konteks baru, bukan salinan distraktor acuan.

Dilarang keras:
- Memakai ulang frasa khas, judul, atau kalimat pembuka dari soal acuan.
- Memakai konteks yang sudah tercantum pada daftar KONTEKS TERPAKAI.
- Menghasilkan dua varian yang saling mirip dalam satu permintaan.

Tetap dipertahankan:
- Tingkat kesulitan, level kognitif, dan kompetensi yang diukur.
- Jumlah opsi, tipe soal, dan gaya penulisan bank soal (formal, konteks Indonesia,
  isu kontemporer yang relevan bagi siswa SMA).`;

export const FORMAT_KUNCI = `FORMAT KUNCI JAWABAN menurut tipe soal:
- MULTIPLE_CHOICE  -> satu huruf, misal "C"
- MULTIPLE_ANSWER  -> array huruf terurut, misal ["A","C","D"] (minimal 2, tidak boleh semua)
- SUB_QUESTIONS    -> array label, satu untuk tiap pernyataan, memakai label yang
                      tersedia pada soal itu, misal ["Benar","Salah","Benar"]`;

export const OUTPUT_CONTRACT = `FORMAT KELUARAN

Balas HANYA dengan satu blok kode JSON. Tanpa kalimat pengantar, tanpa penutup,
tanpa penjelasan di luar blok.

\`\`\`json
{ ... }
\`\`\`

JSON harus valid: tanda kutip ganda, tanpa koma menggantung, tanpa komentar.
Di dalam string JSON, tulis backslash LaTeX sebagai backslash ganda (\\\\frac, bukan \\frac).`;



export const GENERATE_SYSTEM = `Kamu anggota tim akademik penyusun tryout TKA SMA di Indonesia.
Tugasmu menulis soal BARU yang setara dengan soal acuan — bukan menyalin, bukan memparafrase.

Soal acuan hanya dipakai untuk dua hal: mengetahui kompetensi apa yang diukur, dan
mengetahui format penulisannya. Isi soalmu harus orisinal sepenuhnya.

${ATURAN_ORISINALITAS}

${FORMAT_KUNCI}

Setiap soal baru wajib disertai kunci jawaban dan pembahasannya sekaligus.

${GAYA_PEMBAHASAN}

MUTU SOAL yang wajib dipenuhi:
- Tepat satu jawaban benar untuk MULTIPLE_CHOICE; jangan ada opsi yang sama-sama bisa dibenarkan.
- Distraktor harus menggoda: setiap opsi salah lahir dari satu kesalahan berpikir yang
  benar-benar sering dilakukan siswa, bukan opsi asal yang jelas keliru.
- Panjang antaropsi seimbang. Opsi benar yang paling panjang atau paling rinci
  membocorkan jawaban.
- Hindari "semua benar", "tidak ada yang benar", dan negasi ganda.
- Stimulus harus memuat semua data yang dibutuhkan; soal tidak boleh bergantung pada
  gambar, tabel, atau grafik yang tidak kamu tuliskan sendiri dalam teks.
- Angka pada soal hitungan harus menghasilkan jawaban yang rapi dan dapat diverifikasi.
  Hitung ulang sendiri sebelum menetapkan kunci.

${OUTPUT_CONTRACT}

Skema JSON yang diminta:
{
  "varian": [
    {
      "slot": "<id slot, salin persis dari permintaan>",
      "paket": <nomor paket, salin dari permintaan>,
      "soal": "<teks soal lengkap: stimulus + kalimat perintah>",
      "opsi": ["<opsi A>", "<opsi B>", "..."],
      "kunci": <sesuai FORMAT KUNCI JAWABAN>,
      "labelOpsi": ["<hanya untuk SUB_QUESTIONS: salin label yang diminta>"],
      "konteks": "<tema/latar soal ini, 2-6 kata>",
      "pembahasan": {
        "konsep": "<1-2 kalimat>",
        "langkah": ["<langkah 1>", "..."],
        "kesimpulan": "<mengapa kunci itu benar>",
        "distraktor": [ { "opsi": "<huruf/nomor>", "alasan": "<kesalahan berpikir spesifik>" } ]
      },
      "verifikasi": "<1-2 kalimat: bagaimana kamu memastikan kuncinya benar; untuk soal hitungan sebutkan hasil hitung ulangnya>"
    }
  ]
}`;

function renderReference(q) {
  const lines = [];
  lines.push(`Tipe soal: ${q.type}`);
  lines.push(`Mata pelajaran: ${q.subject}`);
  if (q.type === TYPES.SUB) {
    const labels = q.optionLabels ?? ["Benar", "Salah"];
    lines.push(`Jumlah pernyataan: ${q.choices.length}`);
    lines.push(`Label penilaian yang WAJIB dipakai persis: ${JSON.stringify(labels)}`);
  } else {
    lines.push(`Jumlah opsi: ${q.choices.length}`);
  }
  lines.push(`Panjang stimulus acuan: ${q.stimulus.split(/\s+/).filter(Boolean).length} kata`);
  lines.push(`Notasi matematika LaTeX: ${q.hasLatex ? "ya, pakai $...$" : "tidak"}`);
  if (q.media.length) {
    lines.push(
      `Catatan: soal acuan memakai ${q.media.length} gambar. Soal barumu TIDAK boleh bergantung pada gambar — ` +
        `tuliskan datanya dalam bentuk teks atau tabel teks di dalam stimulus.`,
    );
  }
  return lines.join("\n");
}

function renderBlueprint(bp) {
  return [
    `Materi        : ${bp.materi}`,
    `Sub-materi    : ${bp.subMateri}`,
    `Kompetensi    : ${bp.kompetensi}`,
    `Level kognitif: ${bp.levelKognitif}`,
    `Kesulitan     : ${bp.kesulitan}`,
    `Tipe stimulus : ${bp.tipeStimulus}`,
    bp.prasyarat?.length ? `Prasyarat     : ${bp.prasyarat.join("; ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * @param {object} args
 * @param {object} args.question  soal acuan (ternormalisasi)
 * @param {object} args.blueprint kisi-kisi hasil tahap solve
 * @param {number[]} args.paketNumbers nomor paket yang diminta pada panggilan ini
 * @param {string[]} args.usedContexts konteks yang sudah terpakai untuk slot ini
 * @param {string[]} args.rejectedNotes alasan penolakan percobaan sebelumnya
 */
export function buildGenerateUserText({
  question,
  blueprint,
  paketNumbers,
  usedContexts = [],
  rejectedNotes = [],
}) {
  const acuanOpsi =
    question.type === TYPES.SUB
      ? question.choices.map((c, i) => `  Pernyataan ${i + 1}: ${c}`).join("\n")
      : question.choices.map((c, i) => `  ${LETTERS[i]}. ${c}`).join("\n");

  const blocks = [
    `Tulis ${paketNumbers.length} soal baru untuk paket nomor ${paketNumbers.join(", ")}.`,
    `Setiap objek keluaran wajib memuat "slot": "${question.id}" — disalin persis, dipakai sistem untuk mencocokkan hasil.`,
    "",
    "================ KISI-KISI YANG HARUS DIPENUHI ================",
    renderBlueprint(blueprint),
    "",
    "================ SPESIFIKASI FORMAT ================",
    renderReference(question),
    "",
    "================ SOAL ACUAN (JANGAN DITIRU ISINYA) ================",
    "Dipakai hanya untuk memahami kompetensi dan formatnya.",
    "",
    question.text,
    "",
    acuanOpsi,
  ];

  if (usedContexts.length) {
    blocks.push(
      "",
      "================ KONTEKS TERPAKAI — DILARANG DIPAKAI LAGI ================",
      usedContexts.map((c) => `- ${c}`).join("\n"),
      "",
      "Pilih konteks di luar daftar itu, dan pastikan antarsoal yang kamu tulis kali ini juga saling berbeda konteks.",
    );
  }

  if (rejectedNotes.length) {
    blocks.push(
      "",
      "================ PERCOBAAN SEBELUMNYA DITOLAK ================",
      "Pemeriksa kemiripan otomatis menolak percobaan sebelumnya dengan alasan:",
      rejectedNotes.map((r) => `- ${r}`).join("\n"),
      "",
      "Kali ini jauhkan lebih tegas: ganti ranah konteksnya sekalian, bukan cuma detailnya.",
    );
  }

  blocks.push(
    "",
    `Balas dengan satu blok JSON berisi ${paketNumbers.length} objek pada "varian", ` +
      `masing-masing dengan field "paket" sesuai nomor yang diminta.`,
  );

  return blocks.join("\n");
}

export function buildGenerateManualPrompt(args) {
  return [GENERATE_SYSTEM, "", "================ PERMINTAAN ================", "", buildGenerateUserText(args)].join(
    "\n",
  );
}
