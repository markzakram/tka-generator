/**
 * Pembaca potongan HTML pada soal hasil scrape.
 *
 * Dua hal yang perlu ditangani, dan keduanya nyata di data:
 *
 * 1. Tabel. Tujuh soal memuat <table> di questionHtml. Tabelnya bukan hiasan —
 *    datanya diperlukan untuk menjawab, jadi harus ikut ke PDF sebagai tabel
 *    sungguhan, bukan diratakan jadi satu paragraf.
 *
 * 2. CSS yang bocor. Pada questionText, blok gaya ".tg{border-collapse:...}"
 *    ikut terbawa sebagai teks biasa. Kalau dibiarkan, sampah itu masuk ke
 *    naskah soal, ikut dihitung mesin kemiripan, dan ikut dikirim ke model.
 */

/** Buang blok CSS yang terbawa ke dalam teks soal. */
export function bersihkanCss(teks) {
  return (
    String(teks ?? "")
      // Blok gaya bergaya ".tg{...}" atau ".tg td{...}", termasuk rentetannya.
      .replace(/(?:\.[a-zA-Z][\w-]*(?:\s+[a-zA-Z][\w-]*)?\s*\{[^{}]*\}\s*)+/g, " ")
      .replace(/@media[^{]*\{[\s\S]*?\}\s*\}/g, " ")
      // Nama kelas yatim yang tertinggal setelah blok gayanya dibuang,
      // misalnya ".tg" atau ".tg-1x9m" yang berdiri sendiri sebagai kata.
      .replace(/(^|\s)\.[a-zA-Z][\w-]*(?=\s|$)/g, " ")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}

function bukaEntitas(s) {
  return String(s ?? "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—");
}

function teksSel(html) {
  return bukaEntitas(
    String(html)
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Ambil semua tabel dari potongan HTML.
 * Mengembalikan array { kepala: string[], baris: string[][] }.
 */
export function ekstrakTabel(html) {
  const src = String(html ?? "");
  const tabel = [];

  for (const m of src.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)) {
    const isi = m[1];
    const baris = [];
    let kepala = null;

    for (const tr of isi.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const sel = [];
      let adaTh = false;
      for (const td of tr[1].matchAll(/<(t[hd])[^>]*>([\s\S]*?)<\/\1>/gi)) {
        if (td[1].toLowerCase() === "th") adaTh = true;
        sel.push(teksSel(td[2]));
      }
      if (!sel.length) continue;
      if (adaTh && !kepala) kepala = sel;
      else baris.push(sel);
    }

    if (kepala || baris.length) {
      // Samakan jumlah kolom supaya penggambar tabel tidak perlu menebak.
      const kolom = Math.max(kepala?.length ?? 0, ...baris.map((b) => b.length));
      const rapikan = (r) => {
        const out = (r ?? []).slice(0, kolom);
        while (out.length < kolom) out.push("");
        return out;
      };
      tabel.push({ kepala: kepala ? rapikan(kepala) : null, baris: baris.map(rapikan), kolom });
    }
  }
  return tabel;
}

/** Buang tag <table> dari HTML; dipakai setelah tabelnya diambil terpisah. */
export function buangTabel(html) {
  return String(html ?? "").replace(/<table[^>]*>[\s\S]*?<\/table>/gi, "\n");
}

/** Ubah potongan HTML soal menjadi teks biasa yang rapi. */
export function htmlKeTeks(html) {
  const s = buangTabel(html)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<\/(p|div|tr|li|h[1-6])>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "");
  return bersihkanCss(bukaEntitas(s))
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l, i, a) => l || (i > 0 && a[i - 1]))
    .join("\n")
    .trim();
}
