import fs from "node:fs/promises";
import path from "node:path";
import { htmlKeTeks, paragrafPembahasan } from "./lib/teks.mjs";
import { latexKeTeks, sisaLatex } from "../soal-engine/src/lib/latex.mjs";

/**
 * Uji pembersih teks terhadap kasus yang benar-benar bermasalah pada naskah.
 *
 * Contohnya diambil dari bank soal sungguhan, bukan dikarang: satu pembahasan
 * ber-\begin{aligned}, satu ber-<style>, dan satu bertabel. Ketiganya pernah
 * tercetak mentah di PDF.
 */
const WORK = path.resolve(import.meta.dirname, "..", "working", "pahamify_event_95fceff3");
const data = JSON.parse(await fs.readFile(path.join(WORK, "scraped_answers.json"), "utf8"));

const kasus = [
  ["\\begin{aligned}", data.soal.find((s) => /begin\{aligned\}/.test(s.pembahasanMentah ?? ""))],
  ["<style> / tabel", data.soal.find((s) => /<style|border-collapse/.test(s.pembahasanMentah ?? ""))],
  ["pembatas \\(...\\)", data.soal.find((s) => /\\\\\(/.test(JSON.stringify(s.pembahasanMentah ?? "")))],
];

for (const [nama, s] of kasus) {
  if (!s) {
    console.log(`── ${nama}: tidak ada contohnya\n`);
    continue;
  }
  const paragraf = paragrafPembahasan(s.pembahasanMentah);
  const teks = paragraf.map((p) => latexKeTeks(p)).join("\n\n");
  console.log(`── ${nama} — ${s.section} (${paragraf.length} paragraf)`);
  console.log(teks.slice(0, 700).split("\n").map((l) => "   " + l).join("\n"));
  console.log(`   [sisa perintah LaTeX: ${sisaLatex(teks).slice(0, 8).join(" ") || "tidak ada"}]`);
  console.log();
}
