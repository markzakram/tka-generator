import {
  GAYA_PEMBAHASAN,
  ATURAN_ORISINALITAS,
  FORMAT_KUNCI,
  OUTPUT_CONTRACT,
} from "./style.mjs";
import { LETTERS, TYPES } from "../lib/source.mjs";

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
