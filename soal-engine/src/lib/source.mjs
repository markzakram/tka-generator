import fs from "node:fs";
import { config } from "../config.mjs";
import { ekstrakTabel, htmlKeTeks, bersihkanCss } from "./html.mjs";

export const TYPES = {
  MC: "MULTIPLE_CHOICE",
  MA: "MULTIPLE_ANSWER",
  SUB: "SUB_QUESTIONS",
};

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/**
 * Baris boilerplate platform yang tidak termasuk isi soal.
 * Dibuang supaya tidak ikut dinilai kemiripan maupun dijadikan contoh saat regenerate.
 */
const BOILERPLATE = [
  /^Bantuan:\s*Pastikan kamu mengerjakan soal ini di aplikasi Pahamify.*$/gim,
  /^Pilihlah jawaban yang benar!\s*Jawaban benar lebih dari satu\.?\s*$/gim,
  /^Pilihlah satu jawaban yang benar!?\s*$/gim,
];

/** Label opsi sub-soal datang dengan variasi kapital & spasi; disamakan bentuknya. */
function normalizeOptionLabels(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  return raw.map((s) => String(s).trim()).filter(Boolean);
}

function parseMeta(metaJson) {
  try {
    const meta = JSON.parse(metaJson || "{}");
    let options = meta.Options;
    if (typeof options === "string" && options.trim()) options = JSON.parse(options);
    return {
      options: normalizeOptionLabels(options),
      audioUrl: meta.AudioFileUrl || null,
    };
  } catch {
    return { options: null, audioUrl: null };
  }
}

function splitMedia(mediaUrls) {
  if (!mediaUrls) return [];
  const raw = Array.isArray(mediaUrls) ? mediaUrls : String(mediaUrls).split(/\r?\n/);
  return raw.map((s) => String(s).trim()).filter((s) => /^https?:\/\//i.test(s));
}

function stripBoilerplate(text) {
  let out = String(text || "");
  for (const re of BOILERPLATE) out = out.replace(re, "");
  return out.replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Pisahkan stimulus (bacaan/kasus) dari kalimat perintah.
 * Heuristik: baris terakhir yang diakhiri "…", "....", tanda tanya, atau titik dua
 * hampir selalu kalimat perintahnya pada bank soal ini.
 */
function splitStimulus(text) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length <= 1) return { stimulus: "", perintah: text.trim() };
  const last = lines[lines.length - 1];
  const looksLikePrompt =
    /(\.{3,}|…|\?|:)\s*$/.test(last) || /^(Berdasarkan|Manakah|Apa|Mengapa|Bagaimana|Tentukan|Hitung|Pernyataan)/i.test(last);
  if (looksLikePrompt && last.length < 400) {
    return { stimulus: lines.slice(0, -1).join("\n\n"), perintah: last };
  }
  return { stimulus: lines.slice(0, -1).join("\n\n"), perintah: last };
}

/** Buang sumber kutipan agar tidak dianggap bagian materi. */
function extractAttribution(text) {
  const m = text.match(/^\((?:Diadaptasi|Sumber|Dikutip)[^)]*\)\s*$/im);
  return m ? m[0] : null;
}

function normalizeQuestion(q, index) {
  const meta = parseMeta(q.metaJson);
  const media = splitMedia(q.mediaUrls);

  // Teks diambil dari questionHtml, bukan questionText.
  // Alasannya: questionText membawa blok CSS tabel sebagai teks biasa dan
  // meratakan isi tabel jadi satu baris tak terbaca. Dari HTML-nya, tabel bisa
  // diambil sebagai struktur tersendiri dan teksnya tinggal bersih.
  const tabel = ekstrakTabel(q.questionHtml);
  const dariHtml = q.questionHtml ? htmlKeTeks(q.questionHtml) : "";
  const cleanText = stripBoilerplate(dariHtml || bersihkanCss(q.questionText));
  const { stimulus, perintah } = splitStimulus(cleanText);
  const choices = (q.choices || []).map((c) => String(c).trim()).filter(Boolean);

  return {
    id: q.questionId,
    ord: index,
    nomor: q.questionNumber,
    subject: q.subject,
    kategori: q.category,
    moduleId: q.moduleId,
    moduleName: q.moduleName,
    type: q.type,
    /** Teks soal utuh tanpa boilerplate — dasar untuk perbandingan kemiripan. */
    text: cleanText,
    stimulus,
    perintah,
    attribution: extractAttribution(cleanText),
    choices,
    /** Tabel yang menyertai soal; datanya diperlukan untuk menjawab. */
    tabel,
    /** Untuk SUB_QUESTIONS: label opsi biner (mis. ["Benar","Salah"]). */
    optionLabels: meta.options,
    media,
    audioUrl: meta.audioUrl || q.audioUrl || null,
    hasLatex: /\$[^$]+\$/.test(cleanText) || choices.some((c) => /\$[^$]+\$/.test(c)),
    sourceUrl: q.sourceUrl,
    /** Belum tersedia dari platform — inilah yang akan diisi tahap solve. */
    kunci: null,
    pembahasan: null,
  };
}

/** Jumlah kunci yang diharapkan per tipe soal. */
export function expectedKeyShape(q) {
  switch (q.type) {
    case TYPES.MC:
      return { kind: "single", n: 1, of: q.choices.length };
    case TYPES.MA:
      return { kind: "multi", min: 2, max: q.choices.length - 1, of: q.choices.length };
    case TYPES.SUB:
      return {
        kind: "per-statement",
        n: q.choices.length,
        labels: q.optionLabels ?? ["Benar", "Salah"],
      };
    default:
      return { kind: "unknown" };
  }
}

export function loadSource(sourcePath = config.sourcePath) {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(
      `Berkas sumber tidak ditemukan: ${sourcePath}\n` +
        `Atur lewat variabel SOAL_SOURCE atau letakkan scraped_questions.json di lokasi tersebut.`,
    );
  }
  const raw = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  const questions = (raw.questions || []).map(normalizeQuestion);

  const modules = (raw.modules || []).map((m) => ({
    id: m.moduleId,
    name: m.moduleName,
    subject: m.subject,
    kategori: m.category,
    durasiMenit: Math.round((m.durationSeconds || 0) / 60),
    jumlahSoal: questions.filter((q) => q.moduleId === m.moduleId).length,
  }));

  return { event: raw.event, modules, questions, scrapedAt: raw.scrapedAt };
}

/** Ringkasan cepat untuk ditampilkan di CLI. */
export function summarize(src) {
  const bySubject = {};
  const byType = {};
  for (const q of src.questions) {
    bySubject[q.subject] = (bySubject[q.subject] || 0) + 1;
    byType[q.type] = (byType[q.type] || 0) + 1;
  }
  return {
    total: src.questions.length,
    bySubject,
    byType,
    denganGambar: src.questions.filter((q) => q.media.length).length,
    denganLatex: src.questions.filter((q) => q.hasLatex).length,
  };
}
