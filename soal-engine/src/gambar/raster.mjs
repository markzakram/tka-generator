import zlib from "node:zlib";

/**
 * Perender diagram menjadi berkas PNG.
 *
 * Ada satu lubang yang tidak tertutup oleh pemeriksa mana pun sebelumnya:
 * pemeriksa tata letak menilai ANGKA — apakah unsurnya keluar kanvas, apakah
 * labelnya bertindih — tetapi ia tidak dapat menilai apakah bentuknya masuk
 * akal. Sebuah bagan bisa lolos seluruh pemeriksaan sambil menggambar ketupat
 * yang tidak dimaksudkan siapa pun, atau mata panah yang melayang lepas dari
 * jalurnya. Cacat semacam itu hanya kelihatan kalau gambarnya dilihat.
 *
 * Berkas ini membuatnya bisa dilihat: spesifikasi gambar dirasterkan menjadi
 * PNG, tanpa pustaka luar, memakai zlib bawaan Node untuk memampatkannya.
 *
 * Tulisan digambar sebagai batang kelabu selebar tulisan sebenarnya, bukan
 * huruf demi huruf. Yang hendak diperiksa dengan mata adalah BENTUK dan TATA
 * LETAKNYA; isi tulisannya sendiri sudah diperiksa sebagai teks, dan lebarnya
 * diukur dengan metrik yang sama dengan naskah cetak — sehingga batang itu
 * menempati ruang yang sama persis dengan tulisan yang akan tercetak.
 */

/* ── Kanvas ───────────────────────────────────────────────────────────────── */

/** Gambar dilukis dua kali lipat lalu dikecilkan, agar tepinya tidak bergerigi. */
const LIPAT = 2;

function buatKanvas(lebar, tinggi) {
  const px = new Uint8Array(lebar * tinggi * 3).fill(255);
  return { lebar, tinggi, px };
}

function titik(k, x, y, warna, kuat = 1) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= k.lebar || yi >= k.tinggi) return;
  const i = (yi * k.lebar + xi) * 3;
  for (let c = 0; c < 3; c++) {
    const lama = k.px[i + c];
    k.px[i + c] = Math.round(lama + (warna[c] * 255 - lama) * kuat);
  }
}

/** Garis tebal: cakram kecil disapukan sepanjang ruasnya. */
function garisKanvas(k, x1, y1, x2, y2, warna, tebal) {
  const panjang = Math.hypot(x2 - x1, y2 - y1);
  const langkah = Math.max(1, Math.ceil(panjang * 2));
  const r = Math.max(0.5, tebal / 2);
  for (let i = 0; i <= langkah; i++) {
    const t = i / langkah;
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.hypot(dx, dy) <= r) titik(k, cx + dx, cy + dy, warna);
      }
    }
  }
}

/** Isi bangun tertutup dengan aturan ganjil-genap, baris demi baris. */
function isiPoligon(k, titikBangun, warna) {
  const ys = titikBangun.map((t) => t[1]);
  const atas = Math.max(0, Math.floor(Math.min(...ys)));
  const bawah = Math.min(k.tinggi - 1, Math.ceil(Math.max(...ys)));
  for (let y = atas; y <= bawah; y++) {
    const potong = [];
    for (let i = 0; i < titikBangun.length; i++) {
      const [x1, y1] = titikBangun[i];
      const [x2, y2] = titikBangun[(i + 1) % titikBangun.length];
      if (y1 === y2) continue;
      if (y + 0.5 < Math.min(y1, y2) || y + 0.5 >= Math.max(y1, y2)) continue;
      potong.push(x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1));
    }
    potong.sort((a, b) => a - b);
    for (let i = 0; i + 1 < potong.length; i += 2) {
      for (let x = Math.floor(potong[i]); x <= Math.ceil(potong[i + 1]); x++) {
        titik(k, x, y, warna);
      }
    }
  }
}

const lingkaranTitik = (cx, cy, r, n = 48) =>
  Array.from({ length: n }, (_, i) => {
    const d = (i / n) * 2 * Math.PI;
    return [cx + r * Math.cos(d), cy + r * Math.sin(d)];
  });

/* ── Rasterisasi spesifikasi gambar ───────────────────────────────────────── */

const KELABU_TEKS = [0.42, 0.45, 0.5];

/**
 * Ubah spesifikasi gambar menjadi kanvas piksel.
 * `ukurTeks` disuntikkan agar berkas ini tidak bergantung pada penyusun PDF.
 */
function lukis(g, ukurTeks) {
  const k = buatKanvas(Math.ceil(g.lebar * LIPAT), Math.ceil(g.tinggi * LIPAT));
  const S = (v) => v * LIPAT;

  for (const u of g.unsur) {
    const warnaGaris = u.garis ?? u.warna ?? [0.15, 0.17, 0.2];
    const tebal = Math.max(1, (u.tebal ?? 1) * LIPAT);

    if (u.jenis === "garis" || u.jenis === "panah") {
      garisKanvas(k, S(u.x1), S(u.y1), S(u.x2), S(u.y2), warnaGaris, tebal);
      if (u.jenis === "panah") {
        const sudut = Math.atan2(u.y2 - u.y1, u.x2 - u.x1);
        const p = 6 * LIPAT;
        isiPoligon(
          k,
          [
            [S(u.x2), S(u.y2)],
            [S(u.x2) - p * Math.cos(sudut - 0.4), S(u.y2) - p * Math.sin(sudut - 0.4)],
            [S(u.x2) - p * Math.cos(sudut + 0.4), S(u.y2) - p * Math.sin(sudut + 0.4)],
          ],
          warnaGaris,
        );
      }
      continue;
    }

    if (u.jenis === "kotak") {
      const sudutKotak = [
        [S(u.x), S(u.y)], [S(u.x + u.l), S(u.y)],
        [S(u.x + u.l), S(u.y + u.t)], [S(u.x), S(u.y + u.t)],
      ];
      if (u.isian) isiPoligon(k, sudutKotak, u.isian);
      for (let i = 0; i < 4; i++) {
        const a = sudutKotak[i];
        const b = sudutKotak[(i + 1) % 4];
        garisKanvas(k, a[0], a[1], b[0], b[1], warnaGaris, tebal);
      }
      continue;
    }

    if (u.jenis === "lingkaran") {
      const t = lingkaranTitik(S(u.cx), S(u.cy), S(u.r));
      if (u.isian) isiPoligon(k, t, u.isian);
      for (let i = 0; i < t.length; i++) {
        const a = t[i];
        const b = t[(i + 1) % t.length];
        garisKanvas(k, a[0], a[1], b[0], b[1], warnaGaris, tebal);
      }
      continue;
    }

    if (u.jenis === "jalur" || u.jenis === "poligon") {
      const t = (u.titik ?? []).map(([x, y]) => [S(x), S(y)]);
      if (t.length < 2) continue;
      if (u.jenis === "poligon" && u.isian) isiPoligon(k, t, u.isian);
      const batas = u.jenis === "poligon" ? t.length : t.length - 1;
      for (let i = 0; i < batas; i++) {
        const a = t[i];
        const b = t[(i + 1) % t.length];
        garisKanvas(k, a[0], a[1], b[0], b[1], warnaGaris, tebal);
      }
      continue;
    }

    if (u.jenis === "teks") {
      /* Tulisan dilukis sebagai batang selebar tulisan sebenarnya. Yang
         diperiksa mata adalah letak dan bentuk; isinya sudah diperiksa
         sebagai teks di tempat lain. */
      const uk = u.ukuran ?? 9;
      const w = ukurTeks(String(u.isi ?? ""), uk, Boolean(u.tebal));
      const geser = u.rata === "tengah" ? -w / 2 : u.rata === "kanan" ? -w : 0;
      const sudut = ((u.putar ?? 0) * Math.PI) / 180;
      const c = Math.cos(sudut);
      const s = Math.sin(sudut);
      const sudutKotak = [
        [geser, -uk * 0.72], [geser + w, -uk * 0.72],
        [geser + w, uk * 0.18], [geser, uk * 0.18],
      ].map(([dx, dy]) => [S(u.x + dx * c - dy * s), S(u.y + dx * s + dy * c)]);
      isiPoligon(k, sudutKotak, u.warna ?? KELABU_TEKS);
      continue;
    }
  }
  return k;
}

/** Kecilkan kanvas kembali ke ukuran aslinya, merata-ratakan tiap petak. */
function kecilkan(k) {
  const lebar = Math.floor(k.lebar / LIPAT);
  const tinggi = Math.floor(k.tinggi / LIPAT);
  const out = buatKanvas(lebar, tinggi);
  for (let y = 0; y < tinggi; y++) {
    for (let x = 0; x < lebar; x++) {
      for (let c = 0; c < 3; c++) {
        let jumlah = 0;
        for (let dy = 0; dy < LIPAT; dy++) {
          for (let dx = 0; dx < LIPAT; dx++) {
            jumlah += k.px[((y * LIPAT + dy) * k.lebar + (x * LIPAT + dx)) * 3 + c];
          }
        }
        out.px[(y * lebar + x) * 3 + c] = Math.round(jumlah / (LIPAT * LIPAT));
      }
    }
  }
  return out;
}

/* ── Penyusun berkas PNG ──────────────────────────────────────────────────── */

const TABEL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = TABEL_CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bagian(jenis, data) {
  const panjang = Buffer.alloc(4);
  panjang.writeUInt32BE(data.length);
  const isi = Buffer.concat([Buffer.from(jenis, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(isi));
  return Buffer.concat([panjang, isi, crc]);
}

/** Susun kanvas menjadi berkas PNG warna sejati tanpa saringan baris. */
function kePng(k) {
  const baris = Buffer.alloc((k.lebar * 3 + 1) * k.tinggi);
  for (let y = 0; y < k.tinggi; y++) {
    const awal = y * (k.lebar * 3 + 1);
    baris[awal] = 0; // saringan "none"
    for (let x = 0; x < k.lebar * 3; x++) baris[awal + 1 + x] = k.px[y * k.lebar * 3 + x];
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(k.lebar, 0);
  ihdr.writeUInt32BE(k.tinggi, 4);
  ihdr[8] = 8; // kedalaman bit
  ihdr[9] = 2; // warna sejati RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bagian("IHDR", ihdr),
    bagian("IDAT", zlib.deflateSync(baris, { level: 9 })),
    bagian("IEND", Buffer.alloc(0)),
  ]);
}

/** Ubah satu spesifikasi gambar menjadi berkas PNG. */
export function gambarKePng(g, { ukurTeks }) {
  if (!g?.unsur?.length) return null;
  return kePng(kecilkan(lukis(g, ukurTeks)));
}

/**
 * Susun beberapa gambar menjadi satu lembar contoh bertumpuk ke bawah,
 * supaya banyak diagram dapat dilihat sekaligus dalam satu berkas.
 */
export function lembarContoh(daftar, { ukurTeks, jarak = 14, lebarMaks = 460 }) {
  const kanvas = daftar
    .filter((d) => d.gambar?.unsur?.length)
    .map((d) => ({ nama: d.nama, k: kecilkan(lukis(d.gambar, ukurTeks)) }));
  if (!kanvas.length) return null;

  const lebar = Math.min(lebarMaks, Math.max(...kanvas.map((c) => c.k.lebar)));
  const tinggi = kanvas.reduce((a, c) => a + c.k.tinggi + jarak, jarak);
  const out = buatKanvas(lebar, tinggi);

  let y = jarak;
  for (const c of kanvas) {
    const kiri = Math.floor((lebar - c.k.lebar) / 2);
    for (let by = 0; by < c.k.tinggi; by++) {
      for (let bx = 0; bx < c.k.lebar; bx++) {
        const tx = kiri + bx;
        if (tx < 0 || tx >= lebar || y + by >= tinggi) continue;
        for (let ch = 0; ch < 3; ch++) {
          out.px[((y + by) * lebar + tx) * 3 + ch] = c.k.px[(by * c.k.lebar + bx) * 3 + ch];
        }
      }
    }
    // Garis pemisah tipis antargambar.
    y += c.k.tinggi + jarak;
    if (y - jarak / 2 < tinggi) {
      for (let x = 0; x < lebar; x++) {
        const i = (Math.floor(y - jarak / 2) * lebar + x) * 3;
        out.px[i] = out.px[i + 1] = out.px[i + 2] = 214;
      }
    }
  }
  return kePng(out);
}
