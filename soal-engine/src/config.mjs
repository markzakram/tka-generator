import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..");
export const REPO = path.resolve(ROOT, "..");

/** Muat .env sederhana (tanpa dependensi) bila ada. */
function loadDotEnv() {
  const p = path.join(ROOT, ".env");
  if (!fs.existsSync(p)) return;
  for (const raw of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadDotEnv();

export const config = {
  /** Sumber data hasil scrape. */
  sourcePath:
    process.env.SOAL_SOURCE ??
    path.join(REPO, "working", "pahamify_event_95fceff3", "scraped_questions.json"),

  dataDir: path.join(ROOT, "data"),
  get solvedPath() {
    return path.join(this.dataDir, "solved", "solved.jsonl");
  },
  get packagesDir() {
    return path.join(this.dataDir, "packages");
  },
  get manualDir() {
    return path.join(this.dataDir, "manual");
  },
  get exportDir() {
    return path.join(ROOT, "out");
  },

  /** Model. Opus 5 dipilih untuk kualitas pembahasan tertinggi. */
  model: process.env.SOAL_MODEL ?? "claude-opus-5",
  /** Model khusus tahap generate (boleh beda, mis. hemat biaya). */
  generateModel: process.env.SOAL_GENERATE_MODEL ?? null,

  effort: process.env.SOAL_EFFORT ?? "high",
  maxTokens: Number(process.env.SOAL_MAX_TOKENS ?? 32000),

  /** Berapa panggilan API paralel. */
  concurrency: Number(process.env.SOAL_CONCURRENCY ?? 4),

  /** Jumlah paket hasil regenerate. */
  packages: Number(process.env.SOAL_PACKAGES ?? 10),
  /** Berapa varian paket dihasilkan per satu panggilan API. */
  variantBatch: Number(process.env.SOAL_VARIANT_BATCH ?? 5),
  /** Berapa soal per file prompt di mode manual. */
  manualBatch: Number(process.env.SOAL_MANUAL_BATCH ?? 5),
  /** Maksimum percobaan ulang bila soal ditolak mesin anti-duplikasi. */
  maxRegenAttempts: Number(process.env.SOAL_MAX_REGEN ?? 3),

  /** Ambang batas kemiripan — di atas nilai ini soal ditolak. */
  thresholds: {
    wordJaccard: Number(process.env.SOAL_T_JACCARD ?? 0.25),
    tfidfCosine: Number(process.env.SOAL_T_COSINE ?? 0.6),
    choiceOverlap: Number(process.env.SOAL_T_CHOICE ?? 0.4),
    charShingle: Number(process.env.SOAL_T_SHINGLE ?? 0.3),
    entityOverlap: Number(process.env.SOAL_T_ENTITY ?? 0.5),
  },

  apiKey: process.env.ANTHROPIC_API_KEY ?? null,
};

/** Harga per 1 juta token (USD), untuk estimasi biaya. */
export const PRICING = {
  "claude-opus-5": { in: 5, out: 25 },
  "claude-opus-4-8": { in: 5, out: 25 },
  "claude-sonnet-5": { in: 3, out: 15 },
  "claude-haiku-4-5": { in: 1, out: 5 },
};

export function ensureDirs() {
  for (const d of [
    config.dataDir,
    path.join(config.dataDir, "solved"),
    config.packagesDir,
    config.manualDir,
    path.join(config.manualDir, "solve"),
    path.join(config.manualDir, "generate"),
    path.join(config.manualDir, "inbox"),
    config.exportDir,
  ]) {
    fs.mkdirSync(d, { recursive: true });
  }
}
