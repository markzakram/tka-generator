import fs from "node:fs/promises";
import path from "node:path";
import { latexKeTeks, sisaLatex } from "../soal-engine/src/lib/latex.mjs";

const WORK = path.resolve(import.meta.dirname, "..", "working", "pahamify_event_95fceff3");
const d = JSON.parse(await fs.readFile(path.join(WORK, "bank_soal_lengkap.json"), "utf8"));
const mentah = JSON.parse(await fs.readFile(path.join(WORK, "scraped_answers.json"), "utf8"));
const petaMentah = new Map(mentah.soal.map((s) => [s.questionId, s]));

const dilihat = new Set();
let n = 0;
for (const s of d.soal) {
  for (const p of [s.questionText, s.pembahasanTeks, ...s.choices]) {
    const hasil = latexKeTeks(p);
    for (const c of sisaLatex(hasil)) {
      if (dilihat.has(c) || n >= 9) continue;
      dilihat.add(c);
      n += 1;
      const i = hasil.indexOf(c);
      console.log(`── ${c}  (${s.subject} #${s.questionNumber})`);
      console.log(`   HASIL : ...${hasil.slice(Math.max(0, i - 70), i + 90).replace(/\n/g, " ")}...`);
      // Cari potongan mentahnya untuk melihat bentuk aslinya.
      const raw = String(petaMentah.get(s.questionId)?.pembahasanMentah ?? "");
      const inti = c.slice(1, 7);
      const j = raw.indexOf(inti);
      if (j >= 0) console.log(`   MENTAH: ...${raw.slice(Math.max(0, j - 80), j + 100)}...`);
      console.log();
    }
  }
}
