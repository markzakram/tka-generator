/**
 * Ekstraksi JSON dari balasan model.
 *
 * Jalur API dan jalur manual memakai prompt yang sama, jadi keduanya menghasilkan
 * blok ```json yang sama. Berkas ini yang menjadikan jalur manual benar-benar setara:
 * teks yang ditempel balik dari Claude.ai diperlakukan persis seperti respons API.
 */

/** Ambil kandidat blok JSON, dari yang paling eksplisit ke yang paling longgar. */
function candidates(raw) {
  const text = String(raw ?? "");
  const out = [];

  for (const m of text.matchAll(/```(?:json|JSON)\s*\n([\s\S]*?)```/g)) out.push(m[1]);
  for (const m of text.matchAll(/```\s*\n([\s\S]*?)```/g)) out.push(m[1]);

  // Objek terluar tanpa pagar kode: hitung kurung sambil melewati isi string.
  const start = text.indexOf("{");
  if (start >= 0) {
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          out.push(text.slice(start, i + 1));
          break;
        }
      }
    }
  }

  return out;
}

/** Perbaikan aman untuk kesalahan yang lazim muncul pada keluaran model. */
function repair(s) {
  return (
    s
      .replace(/^﻿/, "")
      // tanda kutip tipografis di luar konteks kode
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      // koma menggantung sebelum penutup
      .replace(/,(\s*[}\]])/g, "$1")
      // komentar gaya JS
      .replace(/^\s*\/\/.*$/gm, "")
      .trim()
  );
}

/**
 * Backslash LaTeX tunggal (\frac) bukan escape JSON yang sah.
 * Model kadang lupa menggandakannya; ini menyelamatkan respons yang selain itu valid.
 */
function escapeLoneBackslashes(s) {
  return s.replace(/\\(?!["\\/bfnrtu])/g, "\\\\");
}

export function extractJson(raw) {
  const tried = [];
  for (const cand of candidates(raw)) {
    for (const variant of [cand, repair(cand), escapeLoneBackslashes(repair(cand))]) {
      try {
        return { ok: true, value: JSON.parse(variant) };
      } catch (e) {
        tried.push(e.message);
      }
    }
  }
  return {
    ok: false,
    error: `Tidak menemukan JSON yang valid. Percobaan terakhir: ${tried[tried.length - 1] ?? "tidak ada blok JSON ditemukan"}`,
  };
}

/** Ambil array pada kunci tertentu, dengan pesan galat yang menjelaskan apa yang salah. */
export function extractArray(raw, key) {
  const res = extractJson(raw);
  if (!res.ok) return res;
  const arr = res.value?.[key];
  if (!Array.isArray(arr)) {
    const keys = Object.keys(res.value ?? {});
    return {
      ok: false,
      error: `JSON valid tetapi tidak ada array "${key}". Kunci yang ada: ${keys.join(", ") || "(kosong)"}`,
    };
  }
  return { ok: true, value: arr };
}
