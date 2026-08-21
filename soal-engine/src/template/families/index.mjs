import { MATEMATIKA } from "./matematika.mjs";
import { FISIKA } from "./fisika.mjs";
import { STATISTIKA } from "./statistika.mjs";
import { MAJEMUK } from "./majemuk.mjs";
import { KIMIA } from "./kimia.mjs";
import { MTK_LANJUT } from "./mtk-lanjut.mjs";
import { EKONOMI } from "./ekonomi.mjs";
import { GEOGRAFI } from "./geografi.mjs";
import { BIOLOGI } from "./biologi.mjs";
import { SOSIOLOGI } from "./sosiologi.mjs";
import { SEJARAH } from "./sejarah.mjs";
import { BAHASA_INDONESIA } from "./bahasa-indonesia.mjs";
import { BAHASA_INGGRIS } from "./bahasa-inggris.mjs";
import { BERGAMBAR } from "./bergambar.mjs";
import { BERGAMBAR_LANJUT } from "./bergambar-lanjut.mjs";

/**
 * Daftar famili aturan.
 *
 * Menambah topik baru cukup menulis satu objek famili lalu mendaftarkannya di
 * sini — tidak ada bagian lain yang perlu disentuh. Kontraknya satu:
 * `sample(rng)` mengembalikan soal, jawaban benar, empat distraktor beserta
 * alasan masing-masing, dan pembahasan bertahap.
 */
export const FAMILI = [
  ...MATEMATIKA,
  ...STATISTIKA,
  ...MAJEMUK,
  ...FISIKA,
  ...KIMIA,
  ...MTK_LANJUT,
  ...EKONOMI,
  ...GEOGRAFI,
  ...BIOLOGI,
  ...SOSIOLOGI,
  ...SEJARAH,
  ...BAHASA_INDONESIA,
  ...BAHASA_INGGRIS,
  ...BERGAMBAR,
  ...BERGAMBAR_LANJUT,
];

export function familiById(id) {
  return FAMILI.find((f) => f.id === id) ?? null;
}

export function familiUntukSubjek(subject) {
  if (!subject) return FAMILI;
  const needle = String(subject).toLowerCase();
  return FAMILI.filter((f) => f.subject.toLowerCase().includes(needle));
}
