import fs from "node:fs";
import path from "node:path";
import { config, ensureDirs } from "../config.mjs";
import { DIAGRAM, KELOMPOK, semuaContoh } from "../gambar/index.mjs";
import { periksaSemuaGambar } from "../gambar/periksa.mjs";
import { gambarKeSvg } from "../lib/svg.mjs";
import { Pdf } from "../lib/pdf.mjs";

/**
 * Galeri diagram: satu halaman berisi seluruh diagram yang tersedia.
 *
 * Gunanya bukan hiasan. Diagram dibangun dari kode, sehingga satu-satunya cara
 * memastikan hasilnya benar adalah melihatnya. Galeri ini menampilkan semuanya
 * sekaligus, dari parameter contoh yang tersimpan bersama tiap diagram,
 * sehingga diagram yang rusak langsung terlihat tanpa perlu menyusun paket soal
 * lebih dahulu.
 *
 * Keluarannya dua bentuk agar keduanya bisa dibandingkan: HTML memakai perender
 * SVG yang dipakai studio, PDF memakai perender vektor yang dipakai naskah.
 * Bila keduanya berbeda, salah satu perendernya keliru.
 */
export async function galeri({ format = "keduanya" } = {}) {
  ensureDirs();
  const semua = semuaContoh();
  const gagal = semua.filter((d) => !d.gambar);
  const ditulis = [];

  if (format === "html" || format === "keduanya") {
    const berkas = path.join(config.exportDir, "galeri-diagram.html");
    fs.writeFileSync(berkas, halamanHtml(semua), "utf8");
    ditulis.push(berkas);
  }

  if (format === "pdf" || format === "keduanya") {
    const pdf = new Pdf({ judulDok: "Galeri diagram soal" });
    pdf.teks("Galeri Diagram Soal", { ukuran: 20, tebal: true, spasiBaris: 26 });
    pdf.teks(
      `${DIAGRAM.length} diagram dalam ${KELOMPOK.length} kelompok. ` +
        `Semuanya digambar sebagai vektor, tanpa berkas gambar apa pun.`,
      { ukuran: 10, warna: [0.35, 0.4, 0.46] },
    );
    pdf.garis({ atas: 8, bawah: 14 });

    for (const k of KELOMPOK) {
      const isi = semua.filter((d) => k.mapel.includes(d.mapel) && d.gambar);
      if (!isi.length) continue;
      pdf.pastikanRuang(120);
      pdf.teks(k.nama.toUpperCase(), {
        ukuran: 12, tebal: true, warna: [0.11, 0.22, 0.38], spasiBaris: 18,
      });
      pdf.garis({ atas: 2, bawah: 8, tebal: 1, warna: [0.11, 0.22, 0.38] });
      for (const d of isi) {
        pdf.pastikanRuang(90);
        pdf.teks(`${d.nama}  ·  ${d.id}`, { ukuran: 9, tebal: true, warna: [0.35, 0.42, 0.5] });
        pdf.diagram(d.gambar, { lebarMaks: Math.min(pdf.lebarIsi, 420) });
      }
    }

    const berkas = path.join(config.exportDir, "galeri-diagram.pdf");
    fs.writeFileSync(berkas, pdf.selesai({ catatanKaki: "Galeri diagram — soal-engine" }));
    ditulis.push(berkas);
  }

  console.log(`\n${DIAGRAM.length} diagram dalam ${KELOMPOK.length} kelompok:\n`);
  for (const k of KELOMPOK) {
    const isi = semua.filter((d) => k.mapel.includes(d.mapel));
    if (!isi.length) continue;
    console.log(`  ${k.nama}`);
    for (const d of isi) {
      const tanda = d.gambar ? `${String(d.gambar.unsur.length).padStart(3)} unsur` : "  GAGAL";
      console.log(`    ${d.id.padEnd(24)} ${tanda}  ${d.nama}`);
    }
    console.log();
  }

  if (gagal.length) {
    console.log(`  ${gagal.length} diagram gagal dibangun:`);
    for (const g of gagal) console.log(`    ${g.id}: ${g.galat}`);
    process.exitCode = 1;
  }

  /* Galeri memperlihatkan bentuknya; pemeriksa ini menilai hal yang sulit
     dilihat mata — label bertindih dan unsur yang keluar kanvas. Keduanya
     dilaporkan berdampingan supaya jelas mana yang sudah dijamin mesin dan
     mana yang masih perlu dilihat sendiri. */
  const mutu = periksaSemuaGambar(semua.map((d) => ({ nama: d.id, gambar: d.gambar, galat: d.galat })));
  if (mutu.galat.length || mutu.peringatan.length) {
    console.log(`  Pemeriksaan tata letak: ${mutu.galat.length} galat, ${mutu.peringatan.length} peringatan`);
    for (const t of [...mutu.galat, ...mutu.peringatan].slice(0, 8)) {
      console.log(`    ${t.berat === "galat" ? "✗" : "!"} ${t.nama}: ${t.pesan}`);
    }
    if (mutu.galat.length) process.exitCode = 1;
    console.log();
  } else {
    console.log(`  Pemeriksaan tata letak: bersih — tidak ada label bertindih atau unsur keluar kanvas.\n`);
  }
  console.log(
    `  Contoh galeri hanya satu gambar per diagram. Untuk memeriksa diagram\n` +
      `  pada banyak nilai sekaligus, jalankan: node tools/uji-gambar.mjs\n` +
      `  Untuk melihat bentuknya sebagai berkas gambar: node tools/pratinjau-gambar.mjs\n`,
  );

  console.log(`Ditulis:`);
  for (const b of ditulis) console.log(`  ${b}`);
  return { total: DIAGRAM.length, gagal: gagal.length, ditulis };
}

function halamanHtml(semua) {
  const bagian = KELOMPOK.map((k) => {
    const isi = semua.filter((d) => k.mapel.includes(d.mapel));
    if (!isi.length) return "";
    const kartu = isi
      .map(
        (d) => `<figure>
      <figcaption><b>${escHtml(d.nama)}</b><span>${escHtml(d.id)}</span></figcaption>
      ${d.gambar ? gambarKeSvg(d.gambar) : `<p class="galat">Gagal: ${escHtml(d.galat)}</p>`}
    </figure>`,
      )
      .join("\n");
    return `<section><h2>${escHtml(k.nama)}</h2><div class="petak">${kartu}</div></section>`;
  }).join("\n");

  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Galeri Diagram Soal</title>
<style>
:root{--bg:#f6f7f9;--panel:#fff;--garis:#dfe3e8;--teks:#16181d;--redup:#666e7a;--aksen:#1f5fd0}
@media (prefers-color-scheme:dark){:root{--bg:#14161a;--panel:#1c1f25;--garis:#30353d;--teks:#e8eaed;--redup:#9aa2ad;--aksen:#7aa7ff}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--teks);
  font:14px/1.55 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;padding:24px}
h1{font-size:19px;margin:0 0 4px}
.sub{color:var(--redup);font-size:13px;margin-bottom:22px}
h2{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;
  color:var(--redup);margin:26px 0 10px}
.petak{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:14px}
figure{margin:0;background:var(--panel);border:1px solid var(--garis);border-radius:10px;padding:12px}
figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:10px;
  font-size:12px;margin-bottom:8px}
figcaption span{color:var(--redup);font-size:11px;font-family:ui-monospace,monospace}
svg{display:block;width:100%;height:auto;background:#fff;border:1px solid var(--garis);
  border-radius:8px;padding:6px}
.galat{color:#b3261e;font-size:12px}
</style></head><body>
<h1>Galeri Diagram Soal</h1>
<div class="sub">${DIAGRAM.length} diagram, seluruhnya vektor — tidak ada berkas gambar yang disematkan.
Halaman ini memakai perender SVG yang sama dengan studio.</div>
${bagian}
</body></html>`;
}

function escHtml(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
