import { MATEMATIKA } from "./matematika.mjs";
import { FISIKA } from "./fisika.mjs";

/**
 * Daftar famili aturan.
 *
 * Menambah topik baru cukup menulis satu objek famili lalu mendaftarkannya di
 * sini — tidak ada bagian lain yang perlu disentuh. Kontraknya satu:
 * `sample(rng)` mengembalikan soal, jawaban benar, empat distraktor beserta
 * alasan masing-masing, dan pembahasan bertahap.
 */
export const FAMILI = [...MATEMATIKA, ...FISIKA];

export function familiById(id) {
  return FAMILI.find((f) => f.id === id) ?? null;
}

export function familiUntukSubjek(subject) {
  if (!subject) return FAMILI;
  const needle = String(subject).toLowerCase();
  return FAMILI.filter((f) => f.subject.toLowerCase().includes(needle));
}
