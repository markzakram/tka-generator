import { MATEMATIKA } from "./matematika.mjs";
import { IPA } from "./ipa.mjs";
import { IPS } from "./ips.mjs";
import { INFOGRAFIK } from "./infografik.mjs";
import { SKEMA } from "./skema.mjs";

/**
 * Registri diagram.
 *
 * Menambah diagram baru cukup menulis satu fungsi di berkas mapelnya lalu
 * mendaftarkannya di sana — tidak ada bagian lain yang perlu disentuh.
 * Kontraknya satu: `buat(parameter)` mengembalikan objek gambar dari
 * `bentuk.mjs`, dan `contoh` menyediakan parameter yang cukup untuk
 * menampilkannya di galeri.
 */

export const DIAGRAM = [
  ...MATEMATIKA.map((d) => ({ mapel: "Matematika", ...d })),
  ...IPA,
  ...IPS,
  ...INFOGRAFIK,
  ...SKEMA,
];

/** Kelompok untuk ditampilkan di galeri, mengikuti urutan cetak biru. */
export const KELOMPOK = [
  { nama: "Matematika & Statistika", mapel: ["Matematika"] },
  { nama: "Fisika", mapel: ["Fisika"] },
  { nama: "Kimia", mapel: ["Kimia"] },
  { nama: "Biologi", mapel: ["Biologi"] },
  { nama: "Geografi", mapel: ["Geografi"] },
  { nama: "Ekonomi", mapel: ["Ekonomi"] },
  { nama: "Sosiologi & Sejarah", mapel: ["Sosiologi", "Sejarah"] },
  { nama: "Infografik penyerta bacaan", mapel: ["Bahasa Indonesia"] },
];

export function diagramById(id) {
  return DIAGRAM.find((d) => d.id === id) ?? null;
}

/** Bangun seluruh diagram dari parameter contohnya — dipakai galeri dan uji. */
export function semuaContoh() {
  return DIAGRAM.map((d) => {
    try {
      return { ...d, gambar: d.buat(d.contoh) };
    } catch (err) {
      return { ...d, gambar: null, galat: err.message };
    }
  });
}

export { WARNA } from "./bentuk.mjs";
