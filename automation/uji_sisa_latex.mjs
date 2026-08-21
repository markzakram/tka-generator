import fs from "node:fs/promises";
import path from "node:path";
import { latexKeTeks, sisaLatex } from "../soal-engine/src/lib/latex.mjs";

/**
 * Hitung notasi LaTeX yang masih tersisa sesudah diterjemahkan.
 *
 * Ini pemeriksaan yang tidak bisa dikerjakan dengan mata: satu perintah yang
 * lolos akan tercetak mentah pada satu soal di antara tiga ratus, dan tidak
 * ada yang menemukannya sampai ada guru yang mengeluh.
 */
const WORK = path.resolve(import.meta.dirname, "..", "working", "pahamify_event_95fceff3");
const d = JSON.parse(await fs.readFile(path.join(WORK, "bank_soal_lengkap.json"), "utf8"));

const sisa = {};
let total = 0;
let soalBermasalah = new Set();

for (const s of d.soal) {
  const potong = [s.questionText, s.pembahasanTeks, ...s.choices];
  for (const p of potong) {
    for (const c of sisaLatex(latexKeTeks(p))) {
      sisa[c] = (sisa[c] ?? 0) + 1;
      total += 1;
      soalBermasalah.add(`${s.subject} #${s.questionNumber}`);
    }
  }
}

console.log(`sisa perintah LaTeX: ${total} pada ${soalBermasalah.size} soal dari ${d.soal.length}`);
for (const [k, n] of Object.entries(sisa).sort((a, b) => b[1] - a[1]).slice(0, 20)) {
  console.log(`  ${k.padEnd(18)}${n}x`);
}
if (soalBermasalah.size) console.log(`\ncontoh soal: ${[...soalBermasalah].slice(0, 8).join(", ")}`);
