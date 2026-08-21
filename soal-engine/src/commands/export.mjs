import fs from "node:fs";
import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { LETTERS, TYPES } from "../lib/source.mjs";
import { JsonlStore, writeText } from "../lib/store.mjs";
import { keyToIndices } from "../lib/validator.mjs";
import { gambarKeSvg } from "../lib/svg.mjs";
import { GENERATED_PATH } from "./generate.mjs";

/** Ubah pembahasan terstruktur menjadi teks yang enak dibaca guru maupun siswa. */
export function pembahasanToText(p) {
  if (!p) return "";
  const bagian = [];
  if (p.konsep) bagian.push(`Konsep yang diuji\n${p.konsep}`);
  if (p.langkah?.length) {
    bagian.push(`Langkah penyelesaian\n${p.langkah.map((l, i) => `${i + 1}. ${l}`).join("\n")}`);
  }
  if (p.kesimpulan) bagian.push(`Kesimpulan\n${p.kesimpulan}`);
  if (p.distraktor?.length) {
    bagian.push(
      `Mengapa opsi lain salah\n${p.distraktor.map((d) => `• ${d.opsi}: ${d.alasan}`).join("\n")}`,
    );
  }
  return bagian.join("\n\n");
}

export function kunciToText(item) {
  if (item.type === TYPES.SUB) {
    const arr = Array.isArray(item.kunci) ? item.kunci : [item.kunci];
    return arr.map((k, i) => `${i + 1}. ${k}`).join(" | ");
  }
  const idx = keyToIndices(item.kunci, item).filter((i) => i >= 0);
  return idx.map((i) => LETTERS[i]).join(", ");
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows, headers) {
  return [headers.join(","), ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(","))].join("\n");
}

function rowFor(item, { asli = false } = {}) {
  const teks = asli ? item.text : item.soal;
  const opsi = asli ? item.choices : item.opsi;
  const row = {
    No: item.nomor,
    Paket: item.paket ?? "",
    "Mata Pelajaran": item.subject,
    Kategori: item.kategori,
    "Tipe Soal": item.type,
    Pertanyaan: teks,
  };
  for (let i = 0; i < 5; i++) row[`Pilihan ${LETTERS[i]}`] = opsi?.[i] ?? "";
  row["Opsi Subsoal"] = (item.labelOpsi ?? item.optionLabels ?? []).join(" | ");
  row["Kunci Jawaban"] = kunciToText(item);
  row["Pembahasan"] = pembahasanToText(item.pembahasan);
  row["Materi"] = item.blueprint?.materi ?? "";
  row["Sub Materi"] = item.blueprint?.subMateri ?? "";
  row["Level Kognitif"] = item.blueprint?.levelKognitif ?? "";
  row["Kesulitan"] = item.blueprint?.kesulitan ?? "";
  row["Konteks"] = item.konteks ?? item.blueprint?.konteks ?? "";
  row["Keyakinan Kunci"] = item.keyakinan ?? "";
  row["Catatan Peninjauan"] = [
    item.catatanKeraguan,
    ...(item.validasi?.warnings ?? []).map((w) => w.pesan),
  ]
    .filter(Boolean)
    .join(" | ");
  row["Media URL"] = (item.media ?? []).join("\n");
  row["Diagram Soal (JSON)"] = item.gambar ? JSON.stringify(item.gambar) : "";
  row["Media Pembahasan URL"] = (
    item.pembahasan?.media?.length ? item.pembahasan.media : item.mediaPembahasan ?? []
  ).join("\n");
  row["Diagram Pembahasan (JSON)"] = item.pembahasan?.gambar
    ? JSON.stringify(item.pembahasan.gambar)
    : item.gambarPembahasan
      ? JSON.stringify(item.gambarPembahasan)
      : "";
  row["ID"] = item.id;
  return row;
}

const HEADERS = [
  "No",
  "Paket",
  "Mata Pelajaran",
  "Kategori",
  "Tipe Soal",
  "Pertanyaan",
  "Pilihan A",
  "Pilihan B",
  "Pilihan C",
  "Pilihan D",
  "Pilihan E",
  "Opsi Subsoal",
  "Kunci Jawaban",
  "Pembahasan",
  "Materi",
  "Sub Materi",
  "Level Kognitif",
  "Kesulitan",
  "Konteks",
  "Keyakinan Kunci",
  "Catatan Peninjauan",
  "Media URL",
  "Diagram Soal (JSON)",
  "Media Pembahasan URL",
  "Diagram Pembahasan (JSON)",
  "ID",
];

function esc(s) {
  return String(s ?? "").replace(
    /[&<>\"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
}

function mediaHtml(daftar, kelas) {
  return (daftar ?? [])
    .map((url) => `<img class="media-image ${kelas}" src="${esc(url)}" alt="Gambar ${kelas}" loading="lazy">`)
    .join("");
}

/** HTML siap cetak — dipakai guru yang ingin membaca/mengoreksi tanpa membuka Excel. */
export function toHtml(title, items, { asli = false } = {}) {
  const blocks = items
    .map((item, i) => {
      const teks = asli ? item.text : item.soal;
      const opsi = asli ? item.choices : item.opsi;
      const isSub = item.type === TYPES.SUB;
      const labels = item.labelOpsi ?? item.optionLabels ?? [];
      const kunciIdx = new Set(keyToIndices(item.kunci, item));
      const kunciArr = Array.isArray(item.kunci) ? item.kunci : [item.kunci];

      const opsiHtml = (opsi ?? [])
        .map((o, j) => {
          const benar = isSub ? false : kunciIdx.has(j);
          const tanda = isSub ? `<b>${esc(kunciArr[j] ?? "?")}</b>` : `${LETTERS[j]}.`;
          return `<li class="${benar ? "benar" : ""}">${tanda} ${esc(o)}</li>`;
        })
        .join("");

      const p = item.pembahasan ?? {};
      return `<article>
  <h3>Soal ${i + 1}<span class="meta">${esc(item.subject)} · ${esc(item.type)}${item.paket ? ` · paket ${item.paket}` : ""}</span></h3>
  <div class="soal">${esc(teks).replace(/\n/g, "<br>")}</div>
  ${gambarKeSvg(item.gambar)}
  ${mediaHtml(item.media, "soal")}
  ${isSub ? `<p class="labels">Label penilaian: ${esc(labels.join(" / "))}</p>` : ""}
  <ol class="opsi ${isSub ? "sub" : ""}">${opsiHtml}</ol>
  <div class="kunci"><strong>Kunci:</strong> ${esc(kunciToText(item))}</div>
  <details open>
    <summary>Pembahasan</summary>
    ${p.konsep ? `<p><em>Konsep:</em> ${esc(p.konsep)}</p>` : ""}
    ${p.langkah?.length ? `<ol class="langkah">${p.langkah.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>` : ""}
    ${p.kesimpulan ? `<p><em>Kesimpulan:</em> ${esc(p.kesimpulan)}</p>` : ""}
    ${gambarKeSvg(p.gambar ?? item.gambarPembahasan)}
    ${mediaHtml(p.media?.length ? p.media : item.mediaPembahasan, "pembahasan")}
    ${
      p.distraktor?.length
        ? `<ul class="distraktor">${p.distraktor.map((d) => `<li><b>${esc(d.opsi)}</b> — ${esc(d.alasan)}</li>`).join("")}</ul>`
        : ""
    }
  </details>
</article>`;
    })
    .join("\n");

  return `<!doctype html><html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
 :root{--ink:#1f2937;--muted:#64748b;--line:#e2e8f0;--navy:#1d3962;--ok:#166534;--okbg:#ddf4e4}
 *{box-sizing:border-box}
 body{font:16px/1.65 Georgia,'Times New Roman',serif;color:var(--ink);max-width:820px;margin:0 auto;padding:2rem 1.25rem}
 h1{font-size:1.6rem;color:var(--navy);border-bottom:3px solid var(--navy);padding-bottom:.5rem}
 article{border:1px solid var(--line);border-radius:8px;padding:1rem 1.25rem;margin:1.25rem 0;break-inside:avoid}
 h3{margin:0 0 .75rem;font-size:1.05rem;color:var(--navy);display:flex;justify-content:space-between;align-items:baseline;gap:1rem}
 .meta{font:400 .78rem/1 system-ui,sans-serif;color:var(--muted)}
 .soal{margin-bottom:.85rem}
  svg.diagram{display:block;width:100%;max-width:620px;height:auto;margin:.8rem auto;background:#fff;border:1px solid var(--line);border-radius:8px;padding:6px}
  .media-image{display:block;max-width:100%;max-height:420px;object-fit:contain;margin:.8rem auto;border-radius:6px}
 .labels{font:400 .85rem/1.4 system-ui,sans-serif;color:var(--muted);margin:.25rem 0}
 ol.opsi{margin:.5rem 0;padding-left:1.25rem;list-style:none}
 ol.opsi li{margin:.3rem 0;padding:.15rem .4rem;border-radius:4px}
 ol.opsi li.benar{background:var(--okbg);color:var(--ok);font-weight:700}
 .kunci{margin:.75rem 0;font:600 .95rem/1.4 system-ui,sans-serif;color:var(--ok)}
 details{border-top:1px dashed var(--line);padding-top:.6rem;margin-top:.5rem}
 summary{cursor:pointer;font:600 .9rem/1 system-ui,sans-serif;color:var(--navy);margin-bottom:.5rem}
 .langkah li{margin:.3rem 0}
 .distraktor{padding-left:1.1rem;color:var(--muted)}
 .distraktor li{margin:.25rem 0}
 @media print{body{max-width:none}article{border-color:#999}details{display:block}summary{display:none}}
</style></head><body>
<h1>${esc(title)}</h1>
<p class="meta">${items.length} soal · dibuat ${new Date().toLocaleString("id-ID")}</p>
${blocks}
</body></html>`;
}

async function tryXlsx(outPath, sheets) {
  let ExcelJS;
  try {
    ({ default: ExcelJS } = await import("exceljs"));
  } catch {
    return false;
  }
  const wb = new ExcelJS.Workbook();
  for (const { name, rows } of sheets) {
    const ws = wb.addWorksheet(name.slice(0, 31));
    ws.columns = HEADERS.map((h) => ({
      header: h,
      key: h,
      width: h === "Pertanyaan" || h === "Pembahasan" ? 70 : h.startsWith("Pilihan") ? 32 : 18,
    }));
    ws.addRows(rows);
    ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1D3962" } };
    ws.getRow(1).alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    ws.views = [{ state: "frozen", ySplit: 1 }];
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: HEADERS.length } };
    for (let r = 2; r <= rows.length + 1; r++) {
      ws.getRow(r).alignment = { vertical: "top", wrapText: true };
    }
  }
  await wb.xlsx.writeFile(outPath);
  return true;
}

export async function exportAll({ format = "all" } = {}) {
  ensureDirs();
  const solved = [...new JsonlStore(config.solvedPath).readLatestByKey().values()].sort(
    (a, b) => a.subject.localeCompare(b.subject) || a.nomor - b.nomor,
  );
  const generated = new JsonlStore(GENERATED_PATH()).readAll();

  if (!solved.length && !generated.length) {
    console.log("Belum ada yang bisa diekspor. Jalankan `solve` (dan `generate`) terlebih dahulu.");
    return;
  }

  const out = config.exportDir;
  const ditulis = [];
  const wantXlsx = format === "all" || format === "xlsx";

  // ── Bank soal asli + kunci & pembahasan (bahan pembanding tim akademik).
  if (solved.length) {
    const rows = solved.map((s) => rowFor(s, { asli: true }));
    const base = "kunci-pembahasan-soal-asli";
    writeText(path.join(out, `${base}.csv`), toCsv(rows, HEADERS));
    writeText(path.join(out, `${base}.json`), JSON.stringify(solved, null, 2));
    writeText(
      path.join(out, `${base}.html`),
      toHtml("Kunci Jawaban & Pembahasan — Tryout TKA SMA PREMIS 2026 #01", solved, { asli: true }),
    );
    ditulis.push(`${base}.csv`, `${base}.json`, `${base}.html`);

    if (wantXlsx) {
      const bySubject = new Map();
      for (const s of solved) {
        if (!bySubject.has(s.subject)) bySubject.set(s.subject, []);
        bySubject.get(s.subject).push(rowFor(s, { asli: true }));
      }
      const ok = await tryXlsx(
        path.join(out, `${base}.xlsx`),
        [...bySubject].map(([name, rows]) => ({ name, rows })),
      );
      if (ok) ditulis.push(`${base}.xlsx`);
    }
  }

  // ── Paket hasil regenerate, satu berkas per paket.
  const paketList = [...new Set(generated.map((g) => g.paket))].sort((a, b) => a - b);
  for (const p of paketList) {
    const isi = generated
      .filter((g) => g.paket === p)
      .sort((a, b) => a.subject.localeCompare(b.subject) || a.nomor - b.nomor);
    const base = `paket-${String(p).padStart(2, "0")}`;
    const rows = isi.map((g) => rowFor(g));
    writeText(path.join(out, `${base}.csv`), toCsv(rows, HEADERS));
    writeText(path.join(out, `${base}.json`), JSON.stringify(isi, null, 2));
    writeText(path.join(out, `${base}.html`), toHtml(`Paket ${p} — Regenerate TKA SMA`, isi));
    ditulis.push(`${base}.csv`, `${base}.json`, `${base}.html`);

    if (wantXlsx) {
      const bySubject = new Map();
      for (const g of isi) {
        if (!bySubject.has(g.subject)) bySubject.set(g.subject, []);
        bySubject.get(g.subject).push(rowFor(g));
      }
      const ok = await tryXlsx(
        path.join(out, `${base}.xlsx`),
        [...bySubject].map(([name, rows]) => ({ name, rows })),
      );
      if (ok) ditulis.push(`${base}.xlsx`);
    }
  }

  console.log(`\n${ditulis.length} berkas ditulis ke:\n  ${out}\n`);
  for (const f of ditulis) console.log(`  ${f}`);

  if (wantXlsx && !ditulis.some((f) => f.endsWith(".xlsx"))) {
    console.log(
      `\nExcel dilewati karena paket 'exceljs' belum terpasang.` +
        `\nJalankan \`npm install\` di folder soal-engine bila perlu berkas .xlsx.` +
        `\nBerkas .csv sudah bisa langsung dibuka di Excel.`,
    );
  }
}
