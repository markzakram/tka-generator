/**
 * PRNG deterministik: seed yang sama selalu menghasilkan paket soal yang sama.
 *
 * Ini yang membuat mesin aturan bisa diaudit. Kalau ada soal yang keliru,
 * seed-nya cukup dicatat, dan siapa pun bisa memunculkan ulang soal yang persis
 * sama untuk diperiksa — sesuatu yang tidak bisa dilakukan pada keluaran model.
 */
export function makeRng(seed) {
  let a = typeof seed === "string" ? hashString(seed) : (seed >>> 0) || 1;

  function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const rng = {
    next,
    float: (lo, hi) => lo + next() * (hi - lo),
    /** Bilangan bulat inklusif di kedua ujung. */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    bool: (p = 0.5) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    /** Kelipatan `k` dalam rentang; dipakai agar angka soal tetap bulat dan wajar. */
    kelipatan: (lo, hi, k) => k * rng.int(Math.ceil(lo / k), Math.floor(hi / k)),
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    pickN(arr, n) {
      return rng.shuffle(arr).slice(0, n);
    },
  };
  return rng;
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < String(s).length; i++) {
    h ^= String(s).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
