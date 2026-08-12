import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../config.mjs";
import { buildPayload, loadPembahasanTim } from "../lib/payload.mjs";
import { REVIEW_HTML } from "./review-page.mjs";

/**
 * Bekukan data peninjau menjadi situs yang bisa dideploy.
 *
 * Bawaannya menghasilkan SATU berkas mandiri: datanya ditanam di dalam
 * index.html. Ini disengaja — berkas terpisah menimbulkan dua kegagalan yang
 * sama-sama tampil sebagai halaman kosong: salah setel Root Directory di
 * Vercel, dan data/snapshot.json yang tertahan .gitignore sehingga tak ikut
 * ter-push. Satu berkas menghapus kedua kemungkinan itu, dan bisa dibuka
 * langsung lewat file:// tanpa server.
 *
 * Halamannya berkas yang sama dengan yang dipakai server lokal; modenya
 * dideteksi saat dimuat, jadi tidak ada dua versi yang bisa berbeda isi.
 */

const WEB_DIR = path.join(ROOT, "web");
const PLACEHOLDER = "__SNAPSHOT_DATA__";

/**
 * Tanam JSON ke dalam <script type="application/json">.
 * "<" di-escape agar teks soal yang kebetulan memuat "</script" tidak
 * menutup taginya lebih awal. Hasilnya tetap JSON yang sah.
 */
function tanamkan(html, payload) {
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");
  return html.replace(PLACEHOLDER, () => json);
}

export async function snapshot({ pembahasanTim = null, out = WEB_DIR, split = false } = {}) {
  const timMap = pembahasanTim ? loadPembahasanTim(pembahasanTim) : new Map();

  // Penilaian sengaja tidak ikut dibekukan: tiap penilai menilai di perambannya
  // sendiri, lalu CSV-nya digabung. Penilaian yang saling independen juga lebih
  // layak dipakai sebagai bukti dalam adu pembahasan.
  const payload = buildPayload({ pembahasanTim: timMap, includeNotes: false });

  if (payload.ringkasan.terpecahkan === 0 && payload.ringkasan.hasilRegenerate === 0) {
    throw new Error(
      "Belum ada data untuk dibekukan. Jalankan `solve` (dan `generate`) terlebih dahulu.",
    );
  }

  fs.mkdirSync(out, { recursive: true });

  const jsonBytes = Buffer.byteLength(JSON.stringify(payload));
  const ditulis = [];

  if (split) {
    fs.mkdirSync(path.join(out, "data"), { recursive: true });
    fs.writeFileSync(path.join(out, "index.html"), REVIEW_HTML.replace(PLACEHOLDER, ""), "utf8");
    fs.writeFileSync(path.join(out, "data", "snapshot.json"), JSON.stringify(payload), "utf8");
    ditulis.push(["index.html", "halaman peninjau (data terpisah)"]);
    ditulis.push(["data/snapshot.json", `${(jsonBytes / 1048576).toFixed(2)} MB`]);
  } else {
    const html = tanamkan(REVIEW_HTML, payload);
    fs.writeFileSync(path.join(out, "index.html"), html, "utf8");
    ditulis.push([
      "index.html",
      `${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB — berkas mandiri, datanya sudah di dalam`,
    ]);
    // Sisa berkas terpisah dari jalan sebelumnya akan menimpa data tertanam
    // pada sebagian peramban lewat cache; dibersihkan agar tidak membingungkan.
    const stale = path.join(out, "data", "snapshot.json");
    if (fs.existsSync(stale)) {
      fs.rmSync(stale);
      fs.rmSync(path.join(out, "data"), { recursive: true, force: true });
    }
  }

  // Situs statis murni: tanpa build, tanpa kerangka kerja, tanpa rahasia.
  // Sengaja tidak menyetel framework/buildCommand/outputDirectory — Vercel
  // melayani berkas apa adanya, dan itu yang paling sedikit bisa salah.
  fs.writeFileSync(
    path.join(out, "vercel.json"),
    JSON.stringify(
      {
        $schema: "https://openapi.vercel.sh/vercel.json",
        headers: [
          {
            source: "/(.*)",
            headers: [
              { key: "X-Robots-Tag", value: "noindex, nofollow" },
              { key: "X-Content-Type-Options", value: "nosniff" },
              { key: "Referrer-Policy", value: "no-referrer" },
            ],
          },
        ],
      },
      null,
      2,
    ),
    "utf8",
  );
  ditulis.push(["vercel.json", "konfigurasi situs statis"]);

  fs.writeFileSync(path.join(out, "robots.txt"), "User-agent: *\nDisallow: /\n", "utf8");
  ditulis.push(["robots.txt", "larangan pengindeksan"]);

  const s = payload.ringkasan;
  console.log(`\nSitus ditulis ke:\n  ${out}\n`);
  for (const [nama, ket] of ditulis) console.log(`  ${nama.padEnd(20)} ${ket}`);
  console.log(`\n  Isi: ${s.terpecahkan} soal dibahas, ${s.hasilRegenerate} soal hasil regenerate.`);

  if (timMap.size) {
    console.log(`  ${timMap.size} pembahasan tim ikut dibekukan — mode buta aktif di halaman.`);
  } else {
    console.log(
      `\n  Belum ada pembahasan tim. Tanpa itu mode buta tidak muncul dan penilai\n` +
        `  akan tahu mana yang buatan AI. Muat dengan:\n` +
        `    node src/cli.mjs snapshot --pembahasan-tim berkas.csv   (kolom: id, pembahasan)`,
    );
  }

  if (!split && jsonBytes > 6 * 1048576) {
    console.log(
      `\n  Berkas mandiri ini cukup besar untuk sekali unduh. Bila terasa berat,\n` +
        `  pakai --split agar datanya jadi berkas terpisah, atau bekukan sebagian\n` +
        `  saja dengan menyalin data ke folder lain lebih dulu.`,
    );
  }

  console.log(`\n  Cara deploy tercepat (tanpa menyentuh GitHub):`);
  console.log(`    cd ${path.relative(process.cwd(), out) || "."} && vercel deploy --prod`);
  console.log(`\n  Isinya naskah soal, kunci jawaban, dan pembahasan.`);
  console.log(`  Nyalakan Deployment Protection di Vercel sebelum membagikan tautannya.`);

  return { out, bytes: jsonBytes, ringkasan: s };
}
