/**
 * Pembersih isi HTML dari Pahamify.
 *
 * Medan seperti QuestionContent, ChoiceArray, dan Solution semuanya dikirim
 * sebagai untaian JSON berisi potongan HTML. Bentuknya sama persis di ketiga
 * medan itu, sehingga penanganannya dikumpulkan di sini.
 *
 * Catatan: `scrape_all_questions.mjs` memuat salinan fungsi-fungsi ini dan
 * sengaja TIDAK diubah — berkas itu sudah pernah dijalankan sampai tuntas dan
 * hasilnya dipakai, jadi tidak disentuh hanya demi kerapian. Scraper baru
 * memakai berkas ini.
 */

const ENTITAS = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ndash: "–", mdash: "—", hellip: "…",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
};

/** Baca untaian JSON; kembalikan `cadangan` bila bukan JSON yang sah. */
export function uraikanJson(nilai, cadangan) {
  if (nilai === null || nilai === undefined || nilai === "") return cadangan;
  if (typeof nilai !== "string") return nilai;
  try {
    return JSON.parse(nilai);
  } catch {
    return cadangan;
  }
}

export function bacaEntitas(nilai) {
  return String(nilai ?? "")
    .replace(/&#(\d+);/g, (_, kode) => String.fromCodePoint(Number(kode)))
    .replace(/&#x([0-9a-f]+);/gi, (_, kode) => String.fromCodePoint(Number.parseInt(kode, 16)))
    .replace(/&([a-z]+);/gi, (utuh, nama) => ENTITAS[nama.toLowerCase()] ?? utuh);
}

/** Kumpulkan seluruh alamat gambar dan audio di dalam sepotong HTML. */
export function ambilMedia(html) {
  const hasil = [];
  const pola = /<(?:img|audio|source)[^>]+(?:src|href)=["']([^"']+)["']/gi;
  for (const cocok of String(html ?? "").matchAll(pola)) hasil.push(cocok[1]);
  return hasil;
}

/**
 * Ubah HTML menjadi teks biasa.
 *
 * Gambar dan audio TIDAK dibuang melainkan ditandai, supaya penyusun naskah
 * tahu ada lampiran yang harus disertakan — bukan diam-diam kehilangannya.
 *
 * Dua hal yang dahulu keliru dan kini ditangani:
 *
 *  - Isi <style> dan <script> IKUT TERCETAK. Membuang tagnya saja tidak cukup;
 *    yang tersisa justru badan CSS-nya, sehingga naskah memuat baris seperti
 *    ".tg{border-collapse:collapse;border-spacing:0}" di tengah pembahasan.
 *
 *  - Sel tabel MENYATU tanpa pemisah. Hanya </tr> yang diberi pergantian baris,
 *    sehingga baris tabel "51–60" dan frekuensinya "5" tercetak menjadi
 *    "51–605" — angka yang sama sekali bukan salah satunya, dan tak seorang pun
 *    dapat menebak bahwa itu dua nilai.
 */
export function htmlKeTeks(html) {
  let nilai = String(html ?? "");

  // Badan <style> dan <script> dibuang berikut isinya.
  nilai = nilai.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "");
  nilai = nilai.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "");
  // Sisa <style> tak tertutup: buang sampai tag berikutnya, jangan sampai bocor.
  nilai = nilai.replace(/<style\b[^>]*>[\s\S]*$/gi, "");

  nilai = nilai.replace(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi, "\n[GAMBAR: $1]\n");
  nilai = nilai.replace(/<(?:audio|source)[^>]+src=["']([^"']+)["'][^>]*>/gi, "\n[AUDIO: $1]\n");
  nilai = nilai.replace(/<\s*br\s*\/?\s*>/gi, "\n");

  // Sel tabel dipisah tegak lurus, barisnya diakhiri pergantian baris.
  nilai = nilai.replace(/<\/(?:td|th)\s*>/gi, " | ");
  nilai = nilai.replace(/<\/tr\s*>/gi, "\n");
  nilai = nilai.replace(/<\/(?:table|thead|tbody)\s*>/gi, "\n");

  nilai = nilai.replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, "\n");
  nilai = nilai.replace(/<li[^>]*>/gi, "• ");
  nilai = nilai.replace(/<[^>]+>/g, "");
  nilai = bacaEntitas(nilai);

  return nilai
    .replace(/\r/g, "")
    // Pemisah sel yang menggantung di ujung baris tidak menandai apa pun.
    .replace(/\s*\|\s*(?=\n|$)/g, "")
    .replace(/(^|\n)\s*\|\s*/g, "$1")
    .replace(/[ \t]*\|[ \t]*/g, " | ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Ratakan susunan bersarang menjadi satu teks. */
export function ratakan(nilai) {
  if (Array.isArray(nilai)) return nilai.map(ratakan).filter(Boolean).join("\n");
  if (nilai && typeof nilai === "object") return JSON.stringify(nilai);
  return htmlKeTeks(nilai);
}

/**
 * Ubah medan Solution menjadi daftar paragraf.
 *
 * Bentuknya susunan bersarang: tiap butir luar adalah satu langkah pembahasan,
 * isinya potongan teks. Untaian kosong dibuang, sebab ia hanya pemisah dan
 * bukan langkah yang sebenarnya.
 */
export function paragrafPembahasan(solution) {
  const isi = uraikanJson(solution, []);
  const keluar = [];
  const susuri = (nilai) => {
    if (Array.isArray(nilai)) {
      nilai.forEach(susuri);
      return;
    }
    const teks = htmlKeTeks(nilai);
    if (teks) keluar.push(teks);
  };
  susuri(isi);
  return keluar;
}
