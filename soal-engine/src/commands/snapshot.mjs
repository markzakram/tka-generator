import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../config.mjs";
import { LETTERS, TYPES } from "../lib/source.mjs";
import { buildPayload, loadPembahasanTim } from "../lib/payload.mjs";
import { REVIEW_HTML } from "./review-page.mjs";


/**
 * Bekukan peninjau menjadi situs yang bisa dideploy, lengkap dengan generator
 * soal sesuai permintaan.
 *
 * Yang bisa dideploy adalah generator PER SOAL, bukan pekerjaan borongan.
 * Membuat 3.000 soal butuh berjam-jam dan hasil antaranya harus tersimpan;
 * fungsi serverless tidak menyimpan apa pun antarpermintaan dan dibatasi waktu.
 * Satu soal sekali klik justru pas: satu permintaan, satu jawaban.
 *
 * Datanya ditanam di dalam index.html, bukan dipisah, karena berkas terpisah
 * menimbulkan dua kegagalan yang sama-sama tampil sebagai halaman kosong:
 * Root Directory salah setel di Vercel, dan data yang tertahan .gitignore
 * sehingga tak ikut ter-push.
 */

const WEB_DIR = path.join(ROOT, "web");
const SRC = path.join(ROOT, "src");
const PLACEHOLDER = "__SNAPSHOT_DATA__";
const SIM_PLACEHOLDER = "/*__SIMILARITY__*/";
const TPL_PLACEHOLDER = "/*__TEMPLATE__*/";

/**
 * Tanam JSON ke dalam <script type="application/json">.
 * "<" di-escape agar teks soal yang kebetulan memuat "</script" tidak menutup
 * tag itu lebih awal. Hasilnya tetap JSON yang sah.
 */
function tanamData(html, payload) {
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");
  return html.replace(PLACEHOLDER, () => json);
}

/** Buang blok import; dipakai saat menyatukan modul jadi satu berkas. */
function stripImports(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let skipping = false;
  for (const line of lines) {
    if (!skipping && /^\s*import\s/.test(line)) {
      skipping = !/;\s*$/.test(line);
      continue;
    }
    if (skipping) {
      if (/;\s*$/.test(line)) skipping = false;
      continue;
    }
    out.push(line);
  }
  return out.join("\n");
}

/**
 * Salin mesin anti-duplikasi ke peramban apa adanya, supaya soal yang baru
 * dibuat lewat web diperiksa dengan kode yang sama persis dengan yang dipakai
 * di mesin lokal — bukan versi tiruan yang bisa menyimpang diam-diam.
 */
function bundleSimilarity() {
  const src = fs.readFileSync(path.join(SRC, "lib", "similarity.mjs"), "utf8");
  return (
    stripImports(src).replace(/^export /gm, "") +
    "\nwindow.SIM = { Corpus, buildProfile, DEFAULT_THRESHOLDS };\n"
  );
}

/**
 * Satukan mesin aturan menjadi satu blok skrip untuk peramban.
 *
 * Inilah yang membuat halaman hasil deploy bisa membuat soal tanpa API key
 * sama sekali: seluruh famili, validator, dan perakitnya ikut dikirim, dan
 * berkasnya sama persis dengan yang dipakai di mesin lokal.
 */
function bundleTemplate() {
  const baca = (...p) => fs.readFileSync(path.join(SRC, ...p), "utf8");
  const bagian = [
    // validator.mjs memerlukan keduanya; di peramban tidak ada modul source.mjs.
    `const LETTERS = ${JSON.stringify(LETTERS)};`,
    `const TYPES = ${JSON.stringify(TYPES)};`,
    baca("template", "format.mjs"),
    baca("template", "rng.mjs"),
    baca("template", "families", "matematika.mjs"),
    baca("template", "families", "fisika.mjs"),
    baca("template", "families", "index.mjs"),
    baca("lib", "validator.mjs"),
    baca("template", "engine.mjs"),
  ];
  return (
    bagian.map((s) => stripImports(s).replace(/^export /gm, "")).join("\n") +
    "\nwindow.TPL = { FAMILI, generateDariFamili, buatSoal, makeRng };\n"
  );
}

/** Satukan prompt generate + panduan gaya jadi satu modul untuk fungsi Vercel. */
function bundlePrompt() {
  const style = fs.readFileSync(path.join(SRC, "prompts", "style.mjs"), "utf8");
  const generate = fs.readFileSync(path.join(SRC, "prompts", "generate.mjs"), "utf8");
  return [
    "// Dihasilkan otomatis oleh `node src/cli.mjs snapshot` — jangan disunting langsung.",
    "// Sumbernya: src/prompts/style.mjs dan src/prompts/generate.mjs",
    `const LETTERS = ${JSON.stringify(LETTERS)};`,
    `const TYPES = ${JSON.stringify(TYPES)};`,
    "",
    stripImports(style),
    "",
    stripImports(generate),
  ].join("\n");
}

export async function snapshot({ pembahasanTim = null, out = WEB_DIR, split = false } = {}) {
  const timMap = pembahasanTim ? loadPembahasanTim(pembahasanTim) : new Map();

  // Penilaian sengaja tidak ikut dibekukan: tiap penilai menilai di perambannya
  // sendiri lalu CSV-nya digabung. Penilaian yang saling independen juga lebih
  // layak dipakai sebagai bukti dalam adu pembahasan.
  const payload = buildPayload({ pembahasanTim: timMap, includeNotes: false });

  if (payload.ringkasan.terpecahkan === 0 && payload.ringkasan.hasilRegenerate === 0) {
    throw new Error(
      "Belum ada data untuk dibekukan. Jalankan `solve` (dan `generate`) terlebih dahulu.",
    );
  }

  fs.mkdirSync(path.join(out, "api"), { recursive: true });

  const jsonBytes = Buffer.byteLength(JSON.stringify(payload));
  const ditulis = [];

  let html = REVIEW_HTML.replace(SIM_PLACEHOLDER, () => bundleSimilarity()).replace(
    TPL_PLACEHOLDER,
    () => bundleTemplate(),
  );

  if (split) {
    fs.mkdirSync(path.join(out, "data"), { recursive: true });
    fs.writeFileSync(path.join(out, "index.html"), html.replace(PLACEHOLDER, ""), "utf8");
    fs.writeFileSync(path.join(out, "data", "snapshot.json"), JSON.stringify(payload), "utf8");
    ditulis.push(["index.html", "halaman peninjau (data terpisah)"]);
    ditulis.push(["data/snapshot.json", `${(jsonBytes / 1048576).toFixed(2)} MB`]);
  } else {
    html = tanamData(html, payload);
    fs.writeFileSync(path.join(out, "index.html"), html, "utf8");
    ditulis.push([
      "index.html",
      `${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB — mandiri, data & penyaring di dalam`,
    ]);
    const stale = path.join(out, "data", "snapshot.json");
    if (fs.existsSync(stale)) {
      fs.rmSync(stale);
      fs.rmSync(path.join(out, "data"), { recursive: true, force: true });
    }
  }

  // ── Generator soal sesuai permintaan (Vercel Function).
  fs.writeFileSync(path.join(out, "api", "_prompt.js"), bundlePrompt(), "utf8");
  fs.copyFileSync(path.join(SRC, "templates", "api-generate.js"), path.join(out, "api", "generate.js"));
  ditulis.push(["api/generate.js", "generator soal sesuai permintaan"]);
  ditulis.push(["api/_prompt.js", "prompt generate (dihasilkan dari src/prompts)"]);

  // package.json membuat Vercel memasang SDK untuk fungsi di atas.
  // Tanpa skrip build: berkas statis tetap dilayani apa adanya.
  fs.writeFileSync(
    path.join(out, "package.json"),
    JSON.stringify(
      {
        name: "soal-engine-web",
        private: true,
        type: "module",
        dependencies: { "@anthropic-ai/sdk": "^0.116.0" },
      },
      null,
      2,
    ),
    "utf8",
  );
  ditulis.push(["package.json", "dependensi fungsi generate"]);

  // Ketiga baris framework/buildCommand/outputDirectory WAJIB ada.
  // package.json di folder ini diperlukan agar Vercel memasang SDK untuk fungsi
  // generate — tetapi keberadaannya membuat Vercel masuk ke mode build, lalu
  // mencari hasil build di folder public/ yang tidak pernah ada di sini.
  // Akibatnya index.html tidak ikut dipublikasikan dan seluruh situs jadi 404.
  // Ketiga baris ini mematikan deteksi framework, menyatakan tidak ada langkah
  // build, dan menunjuk folder ini sendiri sebagai hasil yang disajikan.
  fs.writeFileSync(
    path.join(out, "vercel.json"),
    JSON.stringify(
      {
        $schema: "https://openapi.vercel.sh/vercel.json",
        framework: null,
        buildCommand: "",
        outputDirectory: ".",
        functions: { "api/generate.js": { maxDuration: 300 } },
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
  ditulis.push(["vercel.json", "konfigurasi + batas waktu fungsi"]);

  fs.writeFileSync(path.join(out, "robots.txt"), "User-agent: *\nDisallow: /\n", "utf8");
  ditulis.push(["robots.txt", "larangan pengindeksan"]);

  const s = payload.ringkasan;
  console.log(`\nSitus ditulis ke:\n  ${out}\n`);
  for (const [nama, ket] of ditulis) console.log(`  ${nama.padEnd(20)} ${ket}`);
  console.log(`\n  Isi: ${s.terpecahkan} soal dibahas, ${s.hasilRegenerate} soal hasil regenerate.`);

  if (timMap.size) {
    console.log(`  ${timMap.size} pembahasan tim ikut dibekukan — mode buta aktif di halaman.`);
  }

  console.log(`\n  Deploy:`);
  console.log(`    cd ${path.relative(process.cwd(), out) || "."} && vercel deploy --prod`);
  console.log(`\n  Agar tab "Buat Soal" berfungsi, tambahkan variabel lingkungan di Vercel:`);
  console.log(`    ANTHROPIC_API_KEY   (Settings → Environment Variables)`);
  console.log(`  Tanpa itu, halaman tetap jalan tetapi tombol generate akan menolak dengan pesan jelas.`);
  console.log(`\n  Isinya naskah soal, kunci jawaban, dan pembahasan.`);
  console.log(`  Nyalakan Deployment Protection sebelum membagikan tautannya.`);

  return { out, bytes: jsonBytes, ringkasan: s };
}
