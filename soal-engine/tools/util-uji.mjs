/**
 * Perkakas bersama untuk penguji famili.
 *
 * Semua fungsi di sini bekerja pada teks soal yang sudah jadi — persis yang
 * dilihat siswa. Tidak satu pun mengimpor kode dari famili, supaya kesalahan
 * rumus di famili tidak ikut terbawa ke pemeriksanya.
 */

/** Baca angka bergaya Indonesia: "1.234.567" → 1234567, "2,5" → 2.5 */
export const angka = (s) => Number(String(s).replace(/\./g, "").replace(",", "."));

export const dekat = (a, b, toleransi = 1e-6) =>
  Math.abs(a - b) < Math.max(toleransi, Math.abs(b) * 1e-9);

/**
 * Ambil nilai dari sebuah opsi jawaban.
 *
 * Bentuk rupiah ditangani lebih dulu: pada "$\text{Rp}64.500{,}00$" angka
 * terakhirnya adalah "00" dari sen, bukan nilai yang dimaksud.
 */
export function nilaiOpsi(teks) {
  const s = String(teks);
  const rp = s.match(/\\text\{Rp\}(-?[\d.]+)\{,\}\d+/);
  if (rp) return angka(rp[1]);
  /* Tanda minus wajib ikut terbaca. Tanpa itu, kunci $-110$ terbaca sebagai
     $110$ dan pemeriksa melaporkan selisih tanda pada soal yang sebenarnya
     sudah benar — kegagalan palsu yang menutupi kegagalan sungguhan. */
  const m = s.match(/-?\d[\d.]*(?:,\d+)?/);
  return m ? angka(m[0]) : undefined;
}

/**
 * Baca angka bergaya Inggris: "4,800" → 4800, "12.5" → 12.5
 *
 * Dipakai famili Bahasa Inggris, yang batang soal dan opsinya memang ditulis
 * dengan kebiasaan Inggris. Membacanya dengan pembaca Indonesia akan mengubah
 * "4,800" menjadi 4,8 — dan pemeriksa lalu melaporkan seluruh kuncinya salah
 * padahal yang salah pembacanya sendiri.
 */
export function nilaiOpsiInggris(teks) {
  const m = String(teks).match(/-?\d[\d,]*(?:\.\d+)?/);
  return m ? Number(m[0].replace(/,/g, "")) : undefined;
}

/**
 * Uraikan polinomial satu peubah menjadi peta pangkat → koefisien.
 * "2x^3 + 6x^2 - 8x + 7" menjadi { 3: 2, 2: 6, 1: -8, 0: 7 }.
 */
export function polinom(str) {
  const s = String(str).replace(/\s+/g, "").replace(/-/g, "+-");
  const out = {};
  for (const suku of s.split("+")) {
    if (!suku) continue;
    const m = suku.match(/^(-?)(\d*)(?:x(?:\^(\d+))?)?$/);
    if (!m) continue;
    const tanda = m[1] === "-" ? -1 : 1;
    const punyaX = suku.includes("x");
    const pangkat = punyaX ? (m[3] ? Number(m[3]) : 1) : 0;
    const koef = m[2] === "" ? 1 : Number(m[2]);
    out[pangkat] = (out[pangkat] ?? 0) + tanda * koef;
  }
  return out;
}

/** Nilai polinomial di suatu titik. */
export const nilaiPolinom = (p, x) =>
  Object.entries(p).reduce((a, [k, v]) => a + v * x ** Number(k), 0);

/**
 * Ubah rumus kimia bergaya LaTeX menjadi bentuk polos beserta koefisiennya.
 * "4\text{Al}" → { koef: 4, rumus: "Al" }
 * "2\text{Al}_2\text{O}_3" → { koef: 2, rumus: "Al_2O_3" }
 */
export function suku(latex) {
  const polos = String(latex)
    .replace(/\\text\{/g, "")
    .replace(/\}/g, "")
    .replace(/\s+/g, "");
  const m = polos.match(/^(\d*)(.+)$/);
  if (!m) return null;
  return { koef: m[1] === "" ? 1 : Number(m[1]), rumus: m[2] };
}

/** Cari koefisien satu zat di dalam salah satu ruas persamaan reaksi. */
export function koefisien(ruas, rumus) {
  for (const bagian of String(ruas).split("+")) {
    const s = suku(bagian);
    if (s && s.rumus === rumus) return s.koef;
  }
  return null;
}
