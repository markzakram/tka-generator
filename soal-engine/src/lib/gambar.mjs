/**
 * Jalur lama menuju sistem gambar.
 *
 * Isinya sudah dipindahkan ke `src/gambar/`, mengikuti susunan proyek
 * `diagrammatical`: primitif bentuk dipisah dari komposisi diagram, dan
 * diagramnya dikelompokkan per mata pelajaran dengan satu registri.
 *
 * Berkas ini dipertahankan supaya famili yang sudah menyebut nama lama tetap
 * jalan. Untuk diagram baru, ambil langsung dari `src/gambar/`.
 */
export { WARNA, gambar, garis, kotak, lingkaran, jalur, poligon, teks, panah } from "../gambar/bentuk.mjs";

export { parabola as diagramParabola, batang as diagramBatang } from "../gambar/matematika.mjs";
export { hidrolik as diagramHidrolik, gerakLurus as diagramGerak, punnett as diagramPunnett } from "../gambar/ipa.mjs";
export { kontur as diagramKontur } from "../gambar/ips.mjs";
