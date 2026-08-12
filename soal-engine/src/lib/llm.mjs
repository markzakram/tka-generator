import { config, PRICING } from "../config.mjs";

/**
 * Pembungkus Claude API.
 *
 * SDK dimuat malas (lazy) supaya seluruh jalur manual — export prompt, import hasil,
 * validasi, export Excel — tetap jalan di mesin yang belum `npm install` sama sekali.
 */

let _client = null;

async function getClient() {
  if (_client) return _client;
  if (!config.apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY belum diisi.\n" +
        "Isi di soal-engine/.env, atau pakai jalur manual: `node src/cli.mjs solve --manual`.",
    );
  }
  let Anthropic;
  try {
    ({ default: Anthropic } = await import("@anthropic-ai/sdk"));
  } catch {
    throw new Error(
      "Paket @anthropic-ai/sdk belum terpasang.\n" +
        "Jalankan `npm install` di dalam folder soal-engine terlebih dahulu.",
    );
  }
  _client = new Anthropic({ apiKey: config.apiKey, maxRetries: 3 });
  return _client;
}

export const usage = {
  calls: 0,
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  refusals: 0,
  get costUsd() {
    const price = PRICING[config.model] ?? PRICING["claude-opus-5"];
    const cachedRead = (this.cacheReadTokens / 1e6) * price.in * 0.1;
    const cachedWrite = (this.cacheWriteTokens / 1e6) * price.in * 1.25;
    const fresh = (this.inputTokens / 1e6) * price.in;
    const out = (this.outputTokens / 1e6) * price.out;
    return cachedRead + cachedWrite + fresh + out;
  },
  report() {
    return (
      `${this.calls} panggilan | masuk ${this.inputTokens.toLocaleString("id-ID")} tok ` +
      `(cache baca ${this.cacheReadTokens.toLocaleString("id-ID")}) | ` +
      `keluar ${this.outputTokens.toLocaleString("id-ID")} tok | ` +
      `≈ US$${this.costUsd.toFixed(2)}`
    );
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Satu panggilan model. Selalu streaming: max_tokens besar tanpa streaming
 * berisiko kena batas waktu HTTP di SDK.
 */
export async function callModel({
  system,
  content,
  model = config.model,
  maxTokens = config.maxTokens,
  effort = config.effort,
  attempt = 0,
} = {}) {
  const client = await getClient();

  try {
    const stream = client.messages.stream({
      model,
      max_tokens: maxTokens,
      // Prompt sistem stabil dan panjang — di-cache agar panggilan berikutnya jauh lebih murah.
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      thinking: { type: "adaptive" },
      output_config: { effort },
      messages: [{ role: "user", content }],
    });

    const message = await stream.finalMessage();

    usage.calls++;
    usage.inputTokens += message.usage?.input_tokens ?? 0;
    usage.outputTokens += message.usage?.output_tokens ?? 0;
    usage.cacheReadTokens += message.usage?.cache_read_input_tokens ?? 0;
    usage.cacheWriteTokens += message.usage?.cache_creation_input_tokens ?? 0;

    // Klasifikasi keamanan bisa menolak permintaan; ini datang sebagai HTTP 200.
    if (message.stop_reason === "refusal") {
      usage.refusals++;
      return {
        ok: false,
        error: `Permintaan ditolak oleh klasifikasi keamanan (${message.stop_details?.category ?? "tanpa kategori"}).`,
        stopReason: "refusal",
      };
    }
    if (message.stop_reason === "max_tokens") {
      return {
        ok: false,
        error: `Balasan terpotong karena mencapai max_tokens (${maxTokens}). Kecilkan ukuran batch atau naikkan SOAL_MAX_TOKENS.`,
        stopReason: "max_tokens",
      };
    }

    const text = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return { ok: true, text, stopReason: message.stop_reason };
  } catch (err) {
    const status = err?.status ?? err?.response?.status;
    const retriable = status === 429 || (status >= 500 && status < 600) || err?.name === "APIConnectionError";
    if (retriable && attempt < 4) {
      const wait = Math.min(60_000, 2 ** attempt * 2000 + Math.random() * 1000);
      await sleep(wait);
      return callModel({ system, content, model, maxTokens, effort, attempt: attempt + 1 });
    }
    return { ok: false, error: `${err?.name ?? "Error"}: ${err?.message ?? String(err)}`, status };
  }
}

/** Jalankan pekerjaan paralel dengan batas konkurensi dan pelaporan kemajuan. */
export async function runPool(items, worker, { concurrency = config.concurrency, onProgress } = {}) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;

  async function runner() {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      try {
        results[i] = await worker(items[i], i);
      } catch (err) {
        results[i] = { ok: false, error: err?.message ?? String(err) };
      }
      done++;
      onProgress?.(done, items.length, results[i]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runner));
  return results;
}

export function hasApiAccess() {
  return Boolean(config.apiKey);
}
