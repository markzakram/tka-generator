// Fungsi Vercel: generate soal sesuai permintaan.
//
// Disalin apa adanya ke web/api/generate.js oleh `node src/cli.mjs snapshot`.
// Disimpan sebagai berkas .js sungguhan (bukan string di dalam kode) supaya
// bisa diperiksa sintaksnya dan disunting seperti berkas biasa.
//
// Batasnya disengaja: satu sampai tiga soal sekali panggil. Pekerjaan borongan
// 3.000 soal tetap dijalankan dari mesin sendiri lewat `node src/cli.mjs generate`,
// karena butuh berjam-jam dan hasil antaranya harus tersimpan — dua hal yang
// tidak dimiliki fungsi serverless.

import Anthropic from "@anthropic-ai/sdk";
import { GENERATE_SYSTEM, buildGenerateUserText } from "./_prompt.js";

export const config = { maxDuration: 300 };

const MODEL = process.env.SOAL_MODEL || "claude-opus-5";
const EFFORT = process.env.SOAL_EFFORT || "high";
const MAX_JUMLAH = 3;
const PAGAR = /```(?:json)?\s*\n([\s\S]*?)```/g;

/** Ambil blok JSON dari balasan model; toleran terhadap pagar kode dan basa-basi. */
function extractJson(raw) {
  const text = String(raw ?? "");
  const kandidat = [];
  for (const m of text.matchAll(PAGAR)) kandidat.push(m[1]);

  const start = text.indexOf("{");
  if (start >= 0) {
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < text.length; i++) {
      const c = text[i];
      if (esc) {
        esc = false;
        continue;
      }
      if (c === "\\") {
        esc = true;
        continue;
      }
      if (c === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (c === "{") depth++;
      else if (c === "}" && --depth === 0) {
        kandidat.push(text.slice(start, i + 1));
        break;
      }
    }
  }

  for (const c of kandidat) {
    for (const v of [c, c.replace(/,(\s*[}\]])/g, "$1")]) {
      try {
        return JSON.parse(v);
      } catch {
        // coba kandidat berikutnya
      }
    }
  }
  return null;
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 2e6) reject(new Error("Permintaan terlalu besar."));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Gunakan metode POST." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      kode: "TANPA_KUNCI",
      error:
        "ANTHROPIC_API_KEY belum disetel di proyek Vercel ini. " +
        "Buka Settings → Environment Variables, tambahkan ANTHROPIC_API_KEY, lalu deploy ulang.",
    });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (e) {
    return res.status(400).json({ ok: false, error: "Isi permintaan bukan JSON yang sah: " + e.message });
  }

  const {
    slot,
    subject,
    type,
    soalAcuan,
    opsiAcuan = [],
    labelOpsi = null,
    blueprint,
    hindariKonteks = [],
    hasLatex = false,
  } = body;

  if (!soalAcuan || !blueprint || !type) {
    return res.status(400).json({ ok: false, error: "Butuh field: soalAcuan, blueprint, dan type." });
  }

  const jumlah = Math.min(MAX_JUMLAH, Math.max(1, Number(body.jumlah) || 1));

  // Bentuk ulang objek soal seperti yang diharapkan pembangun prompt.
  const question = {
    id: slot || "adhoc",
    type,
    subject: subject || "",
    choices: opsiAcuan,
    optionLabels: labelOpsi,
    text: soalAcuan,
    stimulus: soalAcuan,
    hasLatex: Boolean(hasLatex),
    media: [],
  };

  const userText = buildGenerateUserText({
    question,
    blueprint,
    paketNumbers: Array.from({ length: jumlah }, (_, i) => i + 1),
    usedContexts: Array.isArray(hindariKonteks) ? hindariKonteks.slice(0, 60) : [],
    rejectedNotes: [],
  });

  const client = new Anthropic({ apiKey, maxRetries: 2 });

  try {
    // Streaming dipakai supaya panggilan panjang tidak putus di lapisan HTTP.
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: "text", text: GENERATE_SYSTEM, cache_control: { type: "ephemeral" } }],
      thinking: { type: "adaptive" },
      output_config: { effort: EFFORT },
      messages: [{ role: "user", content: [{ type: "text", text: userText }] }],
    });
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") {
      const kategori = message.stop_details?.category ?? "tanpa kategori";
      return res.status(200).json({
        ok: false,
        error: "Permintaan ditolak klasifikasi keamanan (" + kategori + ").",
      });
    }
    if (message.stop_reason === "max_tokens") {
      return res.status(200).json({
        ok: false,
        error: "Balasan terpotong. Kurangi jumlah soal per permintaan.",
      });
    }

    const teks = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    const data = extractJson(teks);

    if (!data || !Array.isArray(data.varian)) {
      return res.status(200).json({
        ok: false,
        error: 'Model tidak mengembalikan array "varian" yang bisa dibaca. Coba lagi.',
      });
    }

    return res.status(200).json({
      ok: true,
      model: message.model,
      varian: data.varian.slice(0, jumlah),
      pemakaian: {
        masuk: message.usage?.input_tokens ?? 0,
        keluar: message.usage?.output_tokens ?? 0,
        cacheBaca: message.usage?.cache_read_input_tokens ?? 0,
      },
    });
  } catch (err) {
    const status = err?.status ?? 500;
    const pesan =
      status === 401
        ? "ANTHROPIC_API_KEY ditolak. Periksa kembali nilainya di Environment Variables."
        : status === 429
          ? "Kena batas laju API. Tunggu sebentar lalu coba lagi."
          : status >= 500
            ? "Layanan model sedang bermasalah. Coba lagi sebentar lagi."
            : (err?.message ?? String(err));
    return res.status(200).json({ ok: false, error: pesan });
  }
}
