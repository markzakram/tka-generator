/**
 * Mesin anti-duplikasi.
 *
 * Satu ukuran kemiripan saja mudah dikelabui: parafrase lolos dari pencocokan kata,
 * sedangkan soal matematika yang cuma ganti nama orang lolos dari pencocokan makna.
 * Karena itu setiap soal dinilai lewat lima sudut sekaligus, dan cukup satu sudut
 * yang melewati ambang untuk menolak soal.
 */

/**
 * Berkas ini sengaja tidak mengimpor apa pun: salinannya dikirim apa adanya ke
 * peramban oleh perintah `snapshot`, supaya pemeriksaan kemiripan di halaman web
 * memakai kode yang sama persis dengan yang dipakai di mesin lokal.
 */
export const DEFAULT_THRESHOLDS = {
  wordJaccard: 0.25,
  tfidfCosine: 0.6,
  choiceOverlap: 0.4,
  charShingle: 0.3,
  entityOverlap: 0.5,
};

const STOPWORDS = new Set(
  `yang di ke dari dan atau untuk pada dengan adalah ialah akan telah sudah dapat bisa
   itu ini tersebut sebagai oleh karena jika maka agar supaya sehingga tetapi namun
   dalam atas bawah antara para suatu sebuah seorang seekor banyak lebih paling sangat
   tidak bukan belum juga hanya saja pun lah kah nya se ter ber me di ku mu
   berikut manakah apakah mengapa bagaimana kapan dimana siapa berapa
   soal jawaban pernyataan pilihan benar salah sesuai tepat berdasarkan bacaan teks
   the of a an is are was were to in on for and or with that this it as by be
   nilai hasil jumlah besar kecil`
    .split(/\s+/)
    .filter(Boolean),
);

/** Buang LaTeX, tanda baca, dan angka; sisakan kata dasar untuk perbandingan makna. */
export function normalizeText(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/\$[^$]*\$/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(input, { keepStopwords = false } = {}) {
  const words = normalizeText(input).split(" ").filter(Boolean);
  return keepStopwords ? words : words.filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function ngrams(tokens, n) {
  const out = new Set();
  for (let i = 0; i + n <= tokens.length; i++) out.add(tokens.slice(i, i + n).join(" "));
  return out;
}

/** Shingle karakter menangkap parafrase ringan yang lolos dari n-gram kata. */
function charShingles(text, k = 5) {
  const s = normalizeText(text).replace(/\s+/g, " ");
  const out = new Set();
  for (let i = 0; i + k <= s.length; i++) out.add(s.slice(i, i + k));
  return out;
}

export function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const v of small) if (large.has(v)) inter++;
  return inter / (a.size + b.size - inter);
}

/**
 * Sidik jari numerik: multiset angka dalam soal.
 * Soal matematika yang hanya berganti nama tokoh akan punya sidik jari identik.
 */
export function numericFingerprint(text) {
  const nums = String(text || "").match(/\d[\d.,]*/g) || [];
  return nums
    .map((n) => n.replace(/[.,]$/, "").replace(/[.,](?=\d{3}\b)/g, ""))
    .filter((n) => n.length > 0)
    .sort()
    .join("|");
}

/** Entitas = token berhuruf kapital di tengah kalimat (nama orang, tempat, lembaga). */
export function entitySet(text) {
  const out = new Set();
  const raw = String(text || "").replace(/\$[^$]*\$/g, " ");
  for (const m of raw.matchAll(/(?<![.!?]\s)\b([A-Z][a-zA-Z]{2,})\b/g)) {
    const w = m[1].toLowerCase();
    if (!STOPWORDS.has(w)) out.add(w);
  }
  return out;
}

function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const MINHASH_PERMS = 64;
const PERM_SEEDS = Array.from({ length: MINHASH_PERMS }, (_, i) => hash32(`perm-${i}`));

/** Tanda tangan MinHash — dipakai LSH untuk menyaring kandidat sebelum skoring penuh. */
export function minhash(shingleSet) {
  const sig = new Array(MINHASH_PERMS).fill(0xffffffff);
  for (const sh of shingleSet) {
    const h = hash32(sh);
    for (let i = 0; i < MINHASH_PERMS; i++) {
      const v = (h ^ PERM_SEEDS[i]) >>> 0;
      if (v < sig[i]) sig[i] = v;
    }
  }
  return sig;
}

/**
 * Ratakan tabel menjadi daftar sel.
 *
 * Isinya dipakai HANYA untuk sidik angka, tidak untuk ukuran kemiripan prosa.
 * Alasannya penting: setiap soal tabel frekuensi memakai label baku yang sama
 * — "31-40", "41-50", "Frekuensi" — sehingga memasukkannya ke ukuran kemiripan
 * huruf membuat dua soal statistika mana pun terlihat mirip, sekalipun datanya
 * sama sekali berbeda. Untuk sidik angka justru sebaliknya: di sanalah seluruh
 * data soal berada, dan mengabaikannya berarti membandingkan dua soal lewat
 * bagian yang paling sedikit membedakannya.
 */
function selTabel(tables) {
  if (!Array.isArray(tables)) return [];
  return tables.flatMap((t) => [...(t?.kepala ?? []), ...(t?.baris ?? []).flat()]).map(String);
}

/** Bangun profil sekali per soal; dipakai berulang saat pembandingan. */
export function buildProfile(item) {
  const text = [item.text ?? "", ...(item.choices ?? [])].join("\n");
  const tokens = tokenize(text);
  const shingles = charShingles(text);
  return {
    id: item.id,
    subject: item.subject ?? null,
    slot: item.slot ?? null,
    text,
    tokens,
    tokenSet: new Set(tokens),
    tri: ngrams(tokens, 3),
    bi: ngrams(tokens, 2),
    shingles,
    signature: minhash(shingles),
    numeric: numericFingerprint([text, ...selTabel(item.tables)].join("\n")),
    /* Konteks ikut disimpan supaya keunikan dapat dijaga LINTAS pemanggilan.
       Famili berbasis kurasi tidak punya angka yang bisa dijadikan sidik, dan
       tanpa ini konsep yang sama akan muncul lagi pada paket berikutnya. */
    konteks: item.konteks ?? null,
    entities: entitySet([item.text ?? "", ...(item.choices ?? [])].join("\n")),
    choiceSet: new Set((item.choices ?? []).map((c) => normalizeText(c)).filter(Boolean)),
  };
}

function cosineTfIdf(a, b, idf) {
  const tf = (tokens) => {
    const m = new Map();
    for (const t of tokens) m.set(t, (m.get(t) || 0) + 1);
    return m;
  };
  const ta = tf(a.tokens);
  const tb = tf(b.tokens);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, c] of ta) {
    const w = c * (idf.get(t) ?? 1);
    na += w * w;
    const cb = tb.get(t);
    if (cb !== undefined) dot += w * (cb * (idf.get(t) ?? 1));
  }
  for (const [t, c] of tb) {
    const w = c * (idf.get(t) ?? 1);
    nb += w * w;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** Indeks korpus + LSH. Menampung soal asli dan seluruh soal yang sudah dihasilkan. */
export class Corpus {
  constructor({ bands = 16 } = {}) {
    this.profiles = [];
    this.byId = new Map();
    this.bands = bands;
    this.rowsPerBand = MINHASH_PERMS / bands;
    this.buckets = new Map();
    this.df = new Map();
    this._idf = null;
  }

  get size() {
    return this.profiles.length;
  }

  add(item) {
    const p = item.tokens ? item : buildProfile(item);
    if (this.byId.has(p.id)) return p;
    this.profiles.push(p);
    this.byId.set(p.id, p);
    for (const t of new Set(p.tokens)) this.df.set(t, (this.df.get(t) || 0) + 1);
    this._idf = null;
    for (const key of this._bandKeys(p.signature)) {
      let arr = this.buckets.get(key);
      if (!arr) this.buckets.set(key, (arr = []));
      arr.push(p);
    }
    return p;
  }

  addAll(items) {
    for (const it of items) this.add(it);
    return this;
  }

  _bandKeys(sig) {
    const keys = [];
    for (let b = 0; b < this.bands; b++) {
      const slice = sig.slice(b * this.rowsPerBand, (b + 1) * this.rowsPerBand);
      keys.push(`${b}:${hash32(slice.join(","))}`);
    }
    return keys;
  }

  get idf() {
    if (this._idf) return this._idf;
    const n = Math.max(1, this.profiles.length);
    this._idf = new Map();
    for (const [t, d] of this.df) this._idf.set(t, Math.log((n + 1) / (d + 1)) + 1);
    return this._idf;
  }

  /** Kandidat dari LSH; jauh lebih murah daripada membandingkan ke seluruh korpus. */
  candidates(profile, { sameSubjectOnly = false } = {}) {
    const seen = new Set();
    const out = [];
    for (const key of this._bandKeys(profile.signature)) {
      for (const p of this.buckets.get(key) ?? []) {
        if (p.id === profile.id || seen.has(p.id)) continue;
        if (sameSubjectOnly && profile.subject && p.subject && p.subject !== profile.subject) continue;
        seen.add(p.id);
        out.push(p);
      }
    }
    return out;
  }

  /**
   * Nilai satu soal terhadap korpus.
   * Mengembalikan kecocokan terburuk beserta alasan penolakan (bila ada).
   */
  score(
    item,
    {
      thresholds = DEFAULT_THRESHOLDS,
      extraCandidates = [],
      slotSebagaiPembanding = true,
      slotSerumpun = [],
    } = {},
  ) {
    const p = item.tokens ? item : buildProfile(item);
    const pool = new Map();
    for (const c of this.candidates(p)) pool.set(c.id, c);

    /* Slot serumpun: famili yang MEMANG berbagi stimulus dengan famili ini.
       Pada soal membaca, satu bacaan melayani beberapa pertanyaan — itu cara
       kerja tes membaca, bukan penjiplakan. Kemiripan teks antarsesamanya
       tinggi karena bacaannya sama, sehingga membandingkannya akan menolak
       hampir semua soal. Keunikannya dijaga lewat konteks di mesin aturan.
       Perbandingan terhadap bank soal asli tetap berjalan. */
    if (slotSerumpun.length) {
      const rumpun = new Set(slotSerumpun);
      for (const q of this.profiles) if (rumpun.has(q.slot)) pool.delete(q.id);
    }

    if (p.slot != null) {
      if (slotSebagaiPembanding) {
        // Jalur model: soal satu slot berasal dari soal acuan yang sama,
        // jadi di sinilah penjiplakan paling mungkin muncul — dibandingkan penuh.
        for (const q of this.profiles) if (q.slot === p.slot && q.id !== p.id) pool.set(q.id, q);
      } else {
        // Jalur mesin aturan: satu slot berarti satu famili, dan kerangka
        // kalimatnya memang sengaja seragam seperti pada bank soal sungguhan.
        // Kemiripan teks antarsesamanya bukan tanda jiplakan, jadi tidak dinilai
        // di sini; keunikannya dijaga lewat angka dan konteks di mesin aturan.
        for (const q of this.profiles) if (q.slot === p.slot) pool.delete(q.id);
      }
    }
    for (const c of extraCandidates) {
      const cp = c.tokens ? c : buildProfile(c);
      if (cp.id !== p.id) pool.set(cp.id, cp);
    }

    const idf = this.idf;
    let worst = null;

    for (const c of pool.values()) {
      const metrics = {
        wordJaccard: jaccard(p.tri, c.tri),
        bigramJaccard: jaccard(p.bi, c.bi),
        charShingle: jaccard(p.shingles, c.shingles),
        tfidfCosine: cosineTfIdf(p, c, idf),
        choiceOverlap: jaccard(p.choiceSet, c.choiceSet),
        entityOverlap: jaccard(p.entities, c.entities),
        sameNumbers: p.numeric.length > 0 && p.numeric === c.numeric,
      };

      const reasons = [];
      if (metrics.wordJaccard > thresholds.wordJaccard)
        reasons.push(`kesamaan urutan kata ${(metrics.wordJaccard * 100).toFixed(0)}%`);
      if (metrics.tfidfCosine > thresholds.tfidfCosine)
        reasons.push(`kemiripan topik ${(metrics.tfidfCosine * 100).toFixed(0)}%`);
      if (metrics.charShingle > thresholds.charShingle)
        reasons.push(`kemiripan huruf ${(metrics.charShingle * 100).toFixed(0)}%`);
      if (metrics.choiceOverlap > thresholds.choiceOverlap)
        reasons.push(`opsi jawaban beririsan ${(metrics.choiceOverlap * 100).toFixed(0)}%`);
      // Angka identik saja belum tentu jiplakan — baru masalah bila topiknya juga dekat.
      if (metrics.sameNumbers && metrics.tfidfCosine > 0.35)
        reasons.push("seluruh angka pada soal identik");
      if (
        metrics.entityOverlap > thresholds.entityOverlap &&
        metrics.tfidfCosine > 0.4 &&
        p.entities.size >= 2
      )
        reasons.push(`memakai nama/tempat yang sama (${(metrics.entityOverlap * 100).toFixed(0)}%)`);

      const severity = Math.max(
        metrics.wordJaccard / thresholds.wordJaccard,
        metrics.tfidfCosine / thresholds.tfidfCosine,
        metrics.charShingle / thresholds.charShingle,
        metrics.choiceOverlap / thresholds.choiceOverlap,
      );

      if (!worst || severity > worst.severity) {
        worst = { severity, against: c.id, againstSlot: c.slot ?? null, metrics, reasons };
      }
    }

    return {
      ok: !worst || worst.reasons.length === 0,
      compared: pool.size,
      worst,
      reasons: worst?.reasons ?? [],
    };
  }
}

/**
 * Pemindaian menyeluruh: bandingkan semua soal terhadap semua soal.
 * Dipakai perintah `verify` sebagai jaring pengaman terakhir setelah generate.
 */
export function crossCheck(items, { thresholds = DEFAULT_THRESHOLDS } = {}) {
  const corpus = new Corpus();
  const profiles = items.map((i) => buildProfile(i));
  for (const p of profiles) corpus.add(p);

  const findings = [];
  const seenPairs = new Set();
  for (const p of profiles) {
    const res = corpus.score(p, { thresholds });
    if (!res.ok) {
      const pair = [p.id, res.worst.against].sort().join("::");
      if (seenPairs.has(pair)) continue;
      seenPairs.add(pair);
      findings.push({
        id: p.id,
        slot: p.slot,
        duplikatDengan: res.worst.against,
        alasan: res.worst.reasons,
        metrik: res.worst.metrics,
      });
    }
  }
  return { total: profiles.length, findings };
}
