/**
 * Pemformat angka dan nama, mengikuti konvensi bank soal Pahamify:
 * pemisah ribuan titik, desimal koma, dan notasi matematika dalam LaTeX $...$.
 */

/** 1234567 → "1.234.567" */
export function ribuan(n) {
  const neg = n < 0;
  const [bulat, desimal] = Math.abs(n).toString().split(".");
  const t = bulat.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "-" : "") + (desimal ? `${t},${desimal}` : t);
}

/** Rupiah bergaya bank soal: $\text{Rp}1.000.000{,}00$ */
export function rupiah(n) {
  return `$\\text{Rp}${ribuan(Math.round(n))}{,}00$`;
}

/** Desimal dengan koma, memangkas nol yang tidak perlu. */
export function desimal(n, digit = 2) {
  const s = Number(n)
    .toFixed(digit)
    .replace(/\.?0+$/, "");
  return s.replace(".", ",");
}

/** Bungkus sebagai LaTeX inline bila belum. */
export const mtk = (s) => `$${s}$`;

/** Angka + satuan dalam LaTeX, mis. 12 → "$12\\text{ m}$" */
export function satuan(n, unit) {
  return `$${typeof n === "number" ? desimal(n) : n}\\text{ ${unit}}$`;
}

/** Pecahan LaTeX yang sudah disederhanakan. */
export function pecahan(pembilang, penyebut) {
  const g = gcd(Math.abs(pembilang), Math.abs(penyebut));
  const p = pembilang / g;
  const q = penyebut / g;
  if (q === 1) return String(p);
  return `\\dfrac{${p}}{${q}}`;
}

export function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Nama orang bergaya soal Indonesia; dipakai agar konteks tiap varian berbeda. */
export const NAMA = [
  "Andi", "Bayu", "Citra", "Dewi", "Eka", "Fajar", "Gita", "Hana", "Indra", "Joko",
  "Kirana", "Lukman", "Maya", "Nadia", "Oscar", "Putri", "Rangga", "Sari", "Tari", "Usman",
  "Vina", "Wahyu", "Yuda", "Zahra", "Bima", "Cakra", "Dinda", "Elang", "Farhan", "Galuh",
];

export const KOTA = [
  "Bandung", "Surabaya", "Medan", "Makassar", "Semarang", "Palembang", "Denpasar",
  "Balikpapan", "Pontianak", "Manado", "Padang", "Yogyakarta", "Malang", "Solo", "Jayapura",
];

/** Huruf opsi. */
export const HURUF = ["A", "B", "C", "D", "E"];
