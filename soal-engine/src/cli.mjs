#!/usr/bin/env node
import { config, PRICING } from "./config.mjs";
import { loadSource, summarize } from "./lib/source.mjs";
import { hasApiAccess } from "./lib/llm.mjs";

function parseArgs(argv) {
  const cmd = argv[0];
  const flags = {};
  const positional = [];
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next && !next.startsWith("--")) {
          flags[a.slice(2)] = next;
          i++;
        } else {
          flags[a.slice(2)] = true;
        }
      }
    } else positional.push(a);
  }
  return { cmd, flags, positional };
}

const num = (v, d = null) => (v === undefined || v === true ? d : Number(v));

const HELP = `
soal-engine — mesin kunci jawaban, pembahasan, dan regenerate paket tryout

PENGGUNAAN
  node src/cli.mjs <perintah> [opsi]

PERINTAH
  status                 Tampilkan ringkasan data sumber dan kemajuan pekerjaan
  solve                  Buat kunci jawaban + pembahasan + kisi-kisi untuk soal asli
  generate               Susun paket soal baru berdasarkan kisi-kisi hasil solve
  paket                  Susun paket utuh 300 soal / 11 mapel sesuai tryout asli
  famili                 Daftar famili aturan yang bisa dipakai tanpa API
  import                 Masukkan hasil dari jalur manual (folder data/manual/inbox)
  verify                 Periksa duplikasi menyeluruh, validasi butir, dan mutu paket
  export                 Tulis berkas siap pakai (csv, json, html, xlsx)
  pdf                    Tulis naskah soal & kunci sebagai PDF (gambar + tabel)
  galeri                 Tampilkan seluruh diagram yang tersedia (html + pdf)
  studio                 Studio lokal: atur paket, lihat hasil, unduh PDF
  review                 Jalankan peninjau web lokal untuk membandingkan pembahasan
  snapshot               Bekukan peninjau jadi situs statis siap deploy (Vercel)
  biaya                  Perkirakan biaya sebelum menjalankan pekerjaan penuh

OPSI UMUM
  --mesin <template|llm> Pilih mesin generate. "template" memakai famili aturan:
                         tanpa API, tanpa biaya, dan kuncinya terbukti benar.
                         "llm" (bawaan) memakai model bahasa.
  --per-paket <n>        (mesin template) Jumlah soal per paket
  --seed <teks>          (mesin template) Seed agar hasilnya dapat diulang persis
  --cetak-biru           (paket) Tampilkan susunan dan cakupan saja, tanpa membuat
  --pisah <cara>         (pdf) Cara memisah berkas: gabung, paket, sesi, mapel,
                         paket-mapel, atau tipe. Bawaannya "paket".
  --mapel <nama>         (pdf) Batasi pada satu mata pelajaran saja
  --manual               Hasilkan berkas prompt untuk ditempel ke Claude.ai
                         (dipakai otomatis bila ANTHROPIC_API_KEY belum diisi)
  --subject <teks>       Batasi ke mata pelajaran tertentu, mis. --subject Fisika
  --limit <n>            Batasi jumlah soal (solve)
  --slots <n>            Batasi jumlah slot soal (generate)
  --packages <n>         Jumlah paket yang dibuat (bawaan ${config.packages})
  --batch-size <n>       Jumlah soal per panggilan/berkas prompt
  --force                Kerjakan ulang meski hasilnya sudah ada
  --keep                 (import) Jangan pindahkan berkas yang sudah diproses
  --pembahasan-tim <f>   (review/snapshot) Muat pembahasan tim dari csv/json
                         agar bisa diadu berdampingan dan dinilai secara buta
  --split                (snapshot) Pisahkan data jadi data/snapshot.json.
                         Bawaannya datanya ditanam di index.html jadi satu
                         berkas mandiri yang bisa dideploy ke mana saja.

CONTOH
  node src/cli.mjs status
  node src/cli.mjs solve --subject Fisika --limit 10
  node src/cli.mjs solve --manual
  node src/cli.mjs import
  node src/cli.mjs generate --packages 2 --slots 25
  node src/cli.mjs paket --cetak-biru
  node src/cli.mjs paket --paket 1 --force
  node src/cli.mjs verify
  node src/cli.mjs export
  node src/cli.mjs review
`;

async function cmdStatus() {
  const src = loadSource();
  const s = summarize(src);
  const { JsonlStore } = await import("./lib/store.mjs");
  const { GENERATED_PATH } = await import("./commands/generate.mjs");
  const solved = new JsonlStore(config.solvedPath).readLatestByKey();
  const generated = new JsonlStore(GENERATED_PATH()).readAll();

  console.log(`\n── Sumber data ──`);
  console.log(`  ${src.event?.eventName ?? "(tanpa nama)"}`);
  console.log(`  Berkas : ${config.sourcePath}`);
  console.log(`  Total  : ${s.total} soal, ${src.modules.length} modul`);
  console.log(`  Dengan gambar: ${s.denganGambar} · dengan LaTeX: ${s.denganLatex}`);
  console.log(`\n  Per tipe:`);
  for (const [k, v] of Object.entries(s.byType)) console.log(`    ${k.padEnd(18)} ${v}`);
  console.log(`\n  Per mata pelajaran:`);
  for (const [k, v] of Object.entries(s.bySubject)) console.log(`    ${k.padEnd(28)} ${v}`);

  const pct = ((solved.size / s.total) * 100).toFixed(0);
  console.log(`\n── Kemajuan ──`);
  console.log(`  Kunci & pembahasan : ${solved.size}/${s.total} (${pct}%)`);

  if (generated.length) {
    const perPaket = {};
    for (const g of generated) perPaket[g.paket] = (perPaket[g.paket] || 0) + 1;
    console.log(`  Soal hasil regenerate: ${generated.length}`);
    for (const [p, n] of Object.entries(perPaket).sort((a, b) => a[0] - b[0])) {
      console.log(`    paket ${String(p).padStart(2, "0")}: ${n} soal`);
    }
  } else {
    console.log(`  Soal hasil regenerate: belum ada`);
  }

  console.log(`\n── Konfigurasi ──`);
  console.log(`  Model      : ${config.model}${config.generateModel ? ` (generate: ${config.generateModel})` : ""}`);
  console.log(`  Effort     : ${config.effort}`);
  console.log(`  Konkurensi : ${config.concurrency}`);
  console.log(`  API key    : ${hasApiAccess() ? "terpasang" : "BELUM DIISI — jalur manual akan dipakai"}`);
  console.log();
}

async function cmdBiaya(flags) {
  const src = loadSource();
  const paket = num(flags.packages, config.packages);
  const price = PRICING[config.model] ?? PRICING["claude-opus-5"];

  // Perkiraan kasar dari ukuran nyata bank soal ini.
  const nSolve = src.questions.length;
  const batchSolve = Math.ceil(nSolve / 5);
  const inSolve = batchSolve * 9000;
  const outSolve = nSolve * 900;

  const nGen = nSolve * paket;
  const callGen = nSolve * Math.ceil(paket / config.variantBatch);
  const inGen = callGen * 3500;
  const outGen = nGen * 1100;

  const biaya = (i, o) => (i / 1e6) * price.in + (o / 1e6) * price.out;
  const bSolve = biaya(inSolve, outSolve);
  const bGen = biaya(inGen, outGen);

  console.log(`\n── Perkiraan biaya (model ${config.model}) ──`);
  console.log(`  Harga: US$${price.in}/juta token masuk, US$${price.out}/juta token keluar\n`);
  console.log(`  Tahap solve   : ${nSolve} soal dalam ${batchSolve} panggilan`);
  console.log(`                  ≈ US$${bSolve.toFixed(2)}`);
  console.log(`  Tahap generate: ${nGen} soal (${paket} paket) dalam ${callGen} panggilan`);
  console.log(`                  ≈ US$${bGen.toFixed(2)}`);
  console.log(`  ─────────────────────────────────────────`);
  console.log(`  Total         ≈ US$${(bSolve + bGen).toFixed(2)}`);
  console.log(`\n  Angka ini sebelum potongan cache prompt (biasanya memangkas sisi masukan cukup banyak),`);
  console.log(`  dan belum menghitung pengulangan akibat soal yang ditolak penyaring duplikasi.`);
  console.log(`  Siapkan kelebihan sekitar 20-30% dari angka di atas.\n`);
  console.log(`  Coba dulu skala kecil untuk mengukur:`);
  console.log(`    node src/cli.mjs solve --limit 10`);
  console.log(`    node src/cli.mjs generate --slots 5 --packages 2\n`);
}

async function main() {
  const { cmd, flags } = parseArgs(process.argv.slice(2));

  if (!cmd || cmd === "help" || flags.help) {
    console.log(HELP);
    return;
  }

  try {
    switch (cmd) {
      case "status":
        await cmdStatus();
        break;

      case "biaya":
      case "cost":
        await cmdBiaya(flags);
        break;

      case "solve": {
        const { solve } = await import("./commands/solve.mjs");
        await solve({
          manual: Boolean(flags.manual),
          limit: num(flags.limit),
          subject: typeof flags.subject === "string" ? flags.subject : null,
          batchSize: num(flags["batch-size"]),
          force: Boolean(flags.force),
        });
        break;
      }

      case "famili": {
        const { daftarFamili } = await import("./commands/generate-template.mjs");
        daftarFamili();
        break;
      }

      case "generate": {
        if (flags.mesin === "template") {
          const { generateTemplate } = await import("./commands/generate-template.mjs");
          await generateTemplate({
            packages: num(flags.packages, config.packages),
            perPaket: num(flags["per-paket"]),
            subject: typeof flags.subject === "string" ? flags.subject : null,
            seed: typeof flags.seed === "string" ? flags.seed : undefined,
            force: Boolean(flags.force),
          });
          break;
        }
        const { generate } = await import("./commands/generate.mjs");
        await generate({
          manual: Boolean(flags.manual),
          packages: num(flags.packages, config.packages),
          slots: num(flags.slots),
          subject: typeof flags.subject === "string" ? flags.subject : null,
          force: Boolean(flags.force),
        });
        break;
      }

      case "paket": {
        const { buatPaket } = await import("./commands/paket.mjs");
        await buatPaket({
          paket: num(flags.paket, 1),
          seed: typeof flags.seed === "string" ? flags.seed : undefined,
          force: Boolean(flags.force),
          hanyaCetakBiru: Boolean(flags["cetak-biru"]),
        });
        break;
      }

      case "import": {
        const { importInbox } = await import("./commands/import.mjs");
        await importInbox({ force: Boolean(flags.force), keep: Boolean(flags.keep) });
        break;
      }

      case "verify": {
        const { verify } = await import("./commands/verify.mjs");
        await verify({});
        break;
      }

      case "export": {
        const { exportAll } = await import("./commands/export.mjs");
        await exportAll({ format: typeof flags.format === "string" ? flags.format : "all" });
        break;
      }

      case "pdf": {
        const { exportPdf } = await import("./commands/pdf.mjs");
        await exportPdf({
          paket: num(flags.paket),
          asli: Boolean(flags.asli),
          tanpaKunci: Boolean(flags["tanpa-kunci"]),
          pisah: typeof flags.pisah === "string" ? flags.pisah : "paket",
          mapel: typeof flags.mapel === "string" ? flags.mapel : null,
        });
        break;
      }

      case "galeri": {
        const { galeri } = await import("./commands/galeri.mjs");
        await galeri({ format: typeof flags.format === "string" ? flags.format : "keduanya" });
        break;
      }

      case "studio": {
        const { studio } = await import("./commands/studio.mjs");
        await studio({ port: num(flags.port, 5174) });
        break;
      }

      case "review": {
        const { serve } = await import("./commands/review.mjs");
        await serve({
          port: num(flags.port, 5173),
          pembahasanTim: typeof flags["pembahasan-tim"] === "string" ? flags["pembahasan-tim"] : null,
        });
        break;
      }

      case "snapshot": {
        const { snapshot } = await import("./commands/snapshot.mjs");
        await snapshot({
          pembahasanTim: typeof flags["pembahasan-tim"] === "string" ? flags["pembahasan-tim"] : null,
          out: typeof flags.out === "string" ? flags.out : undefined,
          split: Boolean(flags.split),
        });
        break;
      }

      default:
        console.error(`Perintah tidak dikenal: ${cmd}`);
        console.log(HELP);
        process.exitCode = 1;
    }
  } catch (err) {
    console.error(`\nGagal: ${err.message}`);
    if (process.env.SOAL_DEBUG) console.error(err.stack);
    process.exitCode = 1;
  }
}

main();
