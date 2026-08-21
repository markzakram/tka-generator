/**
 * Perender SVG untuk spesifikasi gambar.
 *
 * SATU sumber untuk dua tempat. Galeri memanggilnya langsung di sisi Node,
 * sedangkan studio menyisipkan kode fungsi ini apa adanya ke dalam halamannya
 * lewat `sumberRenderSvg()`. Menyalinnya menjadi dua versi akan membuat
 * tampilan galeri dan tampilan studio perlahan berbeda tanpa ada yang
 * menyadarinya — dan itu persis yang hendak dicegah.
 *
 * Karena kodenya ikut dikirim ke peramban sebagai teks, fungsi di bawah tidak
 * boleh memakai impor atau variabel dari luar dirinya sendiri.
 */

/** Ubah spesifikasi gambar menjadi satu elemen SVG. */
export function gambarKeSvg(g, { lebarMaks = null } = {}) {
  if (!g || !g.unsur || !g.unsur.length) return "";

  const rgb = (c) => "rgb(" + c.map((v) => Math.round(v * 255)).join(",") + ")";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const bagian = g.unsur
    .map((u) => {
      const garis = rgb(u.garis || u.warna || [0.15, 0.17, 0.2]);
      const isian = u.isian ? rgb(u.isian) : "none";
      const w = u.tebal == null ? 1 : u.tebal;
      const putus = u.putus ? ' stroke-dasharray="4 3"' : "";

      if (u.jenis === "garis" || u.jenis === "panah") {
        const kepala = u.jenis === "panah" ? ' marker-end="url(#ujungPanah)"' : "";
        return `<line x1="${u.x1}" y1="${u.y1}" x2="${u.x2}" y2="${u.y2}" stroke="${garis}" stroke-width="${w}"${putus}${kepala}/>`;
      }
      if (u.jenis === "kotak") {
        return `<rect x="${u.x}" y="${u.y}" width="${u.l}" height="${u.t}" fill="${isian}" stroke="${garis}" stroke-width="${w}"/>`;
      }
      if (u.jenis === "lingkaran") {
        return `<circle cx="${u.cx}" cy="${u.cy}" r="${u.r}" fill="${isian}" stroke="${garis}" stroke-width="${w}"/>`;
      }
      if (u.jenis === "jalur" || u.jenis === "poligon") {
        const titik = u.titik.map((t) => t[0] + "," + t[1]).join(" ");
        const tag = u.jenis === "poligon" ? "polygon" : "polyline";
        return `<${tag} points="${titik}" fill="${u.jenis === "poligon" ? isian : "none"}" stroke="${garis}" stroke-width="${w}"${putus}/>`;
      }
      if (u.jenis === "teks") {
        const anchor = u.rata === "tengah" ? "middle" : u.rata === "kanan" ? "end" : "start";
        // `putar` berputar searah jarum jam mengelilingi titik jangkarnya.
        const putar = u.putar ? ` transform="rotate(${u.putar} ${u.x} ${u.y})"` : "";
        return `<text x="${u.x}" y="${u.y}" font-size="${u.ukuran == null ? 9 : u.ukuran}" text-anchor="${anchor}" fill="${rgb(u.warna || [0.11, 0.13, 0.16])}"${u.tebal ? ' font-weight="700"' : ""} font-family="Helvetica, Arial, sans-serif"${putar}>${esc(u.isi)}</text>`;
      }
      return "";
    })
    .join("");

  const gaya = lebarMaks ? ` style="max-width:${lebarMaks}px"` : "";
  return (
    `<svg class="diagram" viewBox="0 0 ${g.lebar} ${g.tinggi}"${gaya} xmlns="http://www.w3.org/2000/svg" role="img">` +
    `<defs><marker id="ujungPanah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">` +
    `<path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>` +
    `<rect width="100%" height="100%" fill="#ffffff"/>${bagian}</svg>`
  );
}

/**
 * Kode sumber fungsi di atas, untuk disisipkan ke halaman studio.
 * Dengan begitu peramban menjalankan fungsi yang sama persis, bukan salinannya.
 */
export function sumberRenderSvg() {
  return gambarKeSvg.toString();
}
