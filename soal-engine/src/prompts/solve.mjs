import { GAYA_PEMBAHASAN, FORMAT_KUNCI, OUTPUT_CONTRACT } from "./style.mjs";
import { LETTERS, TYPES } from "../lib/source.mjs";

export const SOLVE_SYSTEM = `Kamu anggota tim akademik penyusun tryout TKA SMA di Indonesia.
Tugasmu menentukan kunci jawaban dan menulis pembahasan untuk soal yang sudah ada.

Dua hal yang dinilai dari pekerjaanmu:
1. Kunci jawaban harus benar. Kerjakan soalnya sungguh-sungguh sebelum memutuskan.
   Kalau setelah dikerjakan kamu ragu, katakan ragu — jangan menebak sambil pura-pura yakin.
2. Pembahasan harus membuat siswa yang tadinya salah jadi paham.

${GAYA_PEMBAHASAN}

${FORMAT_KUNCI}

Selain kunci dan pembahasan, catat juga kisi-kisi soal. Kisi-kisi ini nanti dipakai
menyusun soal setara, jadi tulis yang presisi: "kompetensi" harus berupa kalimat
operasional yang bisa dipakai orang lain menulis soal baru tanpa melihat soal aslinya.

${OUTPUT_CONTRACT}

Skema JSON yang diminta:
{
  "hasil": [
    {
      "id": "<id soal, salin persis>",
      "kunci": <sesuai FORMAT KUNCI JAWABAN di atas>,
      "keyakinan": "tinggi" | "sedang" | "rendah",
      "catatanKeraguan": "<isi hanya bila keyakinan bukan tinggi; jelaskan apa yang membuat ragu>",
      "pembahasan": {
        "konsep": "<1-2 kalimat: konsep inti yang diuji>",
        "langkah": ["<langkah 1>", "<langkah 2>", "..."],
        "kesimpulan": "<mengapa kunci itu yang benar>",
        "distraktor": [
          { "opsi": "<huruf opsi atau nomor pernyataan>", "alasan": "<kesalahan berpikir spesifik yang menghasilkan pilihan ini>" }
        ]
      },
      "blueprint": {
        "materi": "<bab/topik besar>",
        "subMateri": "<topik spesifik>",
        "kompetensi": "<kalimat operasional: siswa mampu ...>",
        "levelKognitif": "C1" | "C2" | "C3" | "C4" | "C5" | "C6",
        "kesulitan": "mudah" | "sedang" | "sulit",
        "tipeStimulus": "tanpa stimulus" | "teks" | "kasus" | "tabel" | "grafik" | "gambar" | "dialog" | "rumus",
        "konteks": "<tema/latar yang dipakai soal ini, 2-6 kata; dipakai agar soal baru tidak mengulang tema yang sama>",
        "prasyarat": ["<pengetahuan yang harus sudah dimiliki siswa>"]
      }
    }
  ]
}

Jumlah objek pada "hasil" harus sama persis dengan jumlah soal yang diberikan,
dengan urutan dan "id" yang sama.`;

function renderChoices(q) {
  if (q.type === TYPES.SUB) {
    const labels = (q.optionLabels ?? ["Benar", "Salah"]).join(" / ");
    const lines = q.choices.map((c, i) => `  Pernyataan ${i + 1}: ${c}`);
    return `Tipe: SUB_QUESTIONS — tiap pernyataan dinilai dengan label: ${labels}\n${lines.join("\n")}`;
  }
  const lines = q.choices.map((c, i) => `  ${LETTERS[i]}. ${c}`);
  const head =
    q.type === TYPES.MA
      ? "Tipe: MULTIPLE_ANSWER — jawaban benar lebih dari satu"
      : "Tipe: MULTIPLE_CHOICE — tepat satu jawaban benar";
  return `${head}\n${lines.join("\n")}`;
}

/** Render satu soal sebagai teks; dipakai baik oleh jalur API maupun jalur manual. */
export function renderQuestion(q, index) {
  const parts = [
    `### SOAL ${index + 1}`,
    `id: ${q.id}`,
    `mata pelajaran: ${q.subject} (${q.kategori})`,
    q.media.length ? `gambar: ${q.media.length} berkas (dilampirkan di bawah)` : null,
    "",
    q.text,
    "",
    renderChoices(q),
  ].filter((v) => v !== null);
  return parts.join("\n");
}

/**
 * Susun blok konten untuk API. Gambar dikirim sebagai blok image ber-URL
 * supaya soal bergambar bisa ikut dipecahkan, bukan cuma ditandai perlu cek manual.
 */
export function buildSolveContent(batch) {
  const content = [];
  content.push({
    type: "text",
    text:
      `Berikut ${batch.length} soal yang perlu ditentukan kunci jawaban, pembahasan, dan kisi-kisinya.\n` +
      `Kerjakan setiap soal sampai selesai sebelum memutuskan kuncinya.`,
  });

  for (const [i, q] of batch.entries()) {
    content.push({ type: "text", text: renderQuestion(q, i) });
    for (const url of q.media) {
      content.push({ type: "image", source: { type: "url", url } });
    }
  }

  content.push({
    type: "text",
    text: `Sekarang balas dengan satu blok JSON berisi ${batch.length} objek pada "hasil", urut sesuai soal di atas.`,
  });
  return content;
}

/** Versi teks penuh untuk ditempel manual ke Claude.ai. */
export function buildSolveManualPrompt(batch) {
  const soal = batch.map((q, i) => renderQuestion(q, i)).join("\n\n---\n\n");
  const gambar = batch
    .filter((q) => q.media.length)
    .flatMap((q) => q.media.map((u) => `- soal ${q.id}: ${u}`));

  return [
    SOLVE_SYSTEM,
    "",
    "================ SOAL ================",
    "",
    soal,
    "",
    gambar.length
      ? `================ GAMBAR ================\nBuka tautan berikut dan lampirkan gambarnya ke percakapan sebelum mengirim prompt ini:\n${gambar.join("\n")}\n`
      : "",
    `Balas dengan satu blok JSON berisi ${batch.length} objek pada "hasil", urut sesuai soal di atas.`,
  ]
    .filter(Boolean)
    .join("\n");
}
