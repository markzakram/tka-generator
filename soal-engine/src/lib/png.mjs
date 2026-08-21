import zlib from "node:zlib";

/**
 * Dekoder PNG seperlunya, tanpa pustaka luar.
 *
 * PDF tidak bisa menyematkan PNG apa adanya: berkas PNG memakai penyaring
 * per-baris yang harus dibatalkan lebih dulu. JPEG bisa disematkan langsung
 * (DCTDecode), PNG tidak. Berkas ini membalik penyaring itu lalu mengembalikan
 * piksel mentah yang siap dipadatkan ulang sebagai FlateDecode.
 *
 * Yang didukung: kedalaman 8 bit, tipe warna 0/2/3/4/6, tanpa interlace —
 * mencakup seluruh 45 gambar PNG pada bank soal ini. Kanal alfa disusun di atas
 * putih, karena diagram soal memang dicetak di atas kertas putih.
 */

const SIG = [137, 80, 78, 71, 13, 10, 26, 10];

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

/** Batalkan penyaring per-baris PNG. */
function bukaFilter(data, lebar, tinggi, bytePerPiksel) {
  const stride = lebar * bytePerPiksel;
  const out = Buffer.alloc(tinggi * stride);
  let pos = 0;
  for (let y = 0; y < tinggi; y++) {
    const filter = data[pos++];
    const baris = data.subarray(pos, pos + stride);
    pos += stride;
    const tujuan = out.subarray(y * stride, (y + 1) * stride);
    const atas = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;

    for (let i = 0; i < stride; i++) {
      const raw = baris[i];
      const a = i >= bytePerPiksel ? tujuan[i - bytePerPiksel] : 0;
      const b = atas ? atas[i] : 0;
      const c = atas && i >= bytePerPiksel ? atas[i - bytePerPiksel] : 0;
      let nilai;
      switch (filter) {
        case 0: nilai = raw; break;
        case 1: nilai = raw + a; break;
        case 2: nilai = raw + b; break;
        case 3: nilai = raw + ((a + b) >> 1); break;
        case 4: nilai = raw + paeth(a, b, c); break;
        default:
          throw new Error(`Penyaring PNG tidak dikenal: ${filter}`);
      }
      tujuan[i] = nilai & 0xff;
    }
  }
  return out;
}

/**
 * @returns {{lebar:number, tinggi:number, kanal:1|3, data:Buffer}}
 *   `kanal` 1 berarti abu-abu, 3 berarti RGB.
 */
export function bacaPng(buf) {
  for (let i = 0; i < 8; i++) {
    if (buf[i] !== SIG[i]) throw new Error("Bukan berkas PNG.");
  }

  let pos = 8;
  let ihdr = null;
  let palet = null;
  let trns = null;
  const idat = [];

  while (pos < buf.length) {
    const panjang = buf.readUInt32BE(pos);
    const tipe = buf.toString("latin1", pos + 4, pos + 8);
    const isi = buf.subarray(pos + 8, pos + 8 + panjang);
    pos += 12 + panjang; // panjang + tipe + data + crc

    if (tipe === "IHDR") {
      ihdr = {
        lebar: isi.readUInt32BE(0),
        tinggi: isi.readUInt32BE(4),
        kedalaman: isi[8],
        tipeWarna: isi[9],
        interlace: isi[12],
      };
    } else if (tipe === "PLTE") palet = Buffer.from(isi);
    else if (tipe === "tRNS") trns = Buffer.from(isi);
    else if (tipe === "IDAT") idat.push(Buffer.from(isi));
    else if (tipe === "IEND") break;
  }

  if (!ihdr) throw new Error("PNG tanpa IHDR.");
  if (ihdr.interlace !== 0) throw new Error("PNG interlace belum didukung.");
  if (ihdr.kedalaman !== 8) throw new Error(`Kedalaman ${ihdr.kedalaman} bit belum didukung.`);

  const { lebar, tinggi, tipeWarna } = ihdr;
  const komponen = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[tipeWarna];
  if (!komponen) throw new Error(`Tipe warna PNG ${tipeWarna} belum didukung.`);

  const mentah = bukaFilter(zlib.inflateSync(Buffer.concat(idat)), lebar, tinggi, komponen);

  // Susun jadi RGB atau abu-abu, sekaligus meratakan alfa di atas putih.
  const abuSaja = tipeWarna === 0 || tipeWarna === 4;
  const kanal = abuSaja ? 1 : 3;
  const out = Buffer.alloc(lebar * tinggi * kanal);

  for (let i = 0, n = lebar * tinggi; i < n; i++) {
    const s = i * komponen;
    let r, g, b, alfa = 255;

    if (tipeWarna === 0) { r = g = b = mentah[s]; }
    else if (tipeWarna === 4) { r = g = b = mentah[s]; alfa = mentah[s + 1]; }
    else if (tipeWarna === 2) { r = mentah[s]; g = mentah[s + 1]; b = mentah[s + 2]; }
    else if (tipeWarna === 6) { r = mentah[s]; g = mentah[s + 1]; b = mentah[s + 2]; alfa = mentah[s + 3]; }
    else {
      const idx = mentah[s];
      r = palet[idx * 3]; g = palet[idx * 3 + 1]; b = palet[idx * 3 + 2];
      if (trns && idx < trns.length) alfa = trns[idx];
    }

    if (alfa !== 255) {
      const a = alfa / 255;
      r = Math.round(r * a + 255 * (1 - a));
      g = Math.round(g * a + 255 * (1 - a));
      b = Math.round(b * a + 255 * (1 - a));
    }

    if (kanal === 1) out[i] = r;
    else { out[i * 3] = r; out[i * 3 + 1] = g; out[i * 3 + 2] = b; }
  }

  return { lebar, tinggi, kanal, data: out };
}

/** Baca ukuran JPEG dari penanda SOF, tanpa mendekode isinya. */
export function ukuranJpeg(buf) {
  let pos = 2;
  while (pos < buf.length) {
    if (buf[pos] !== 0xff) { pos++; continue; }
    const penanda = buf[pos + 1];
    // SOF0..SOF15 kecuali DHT(c4), JPG(c8), DAC(cc)
    if (penanda >= 0xc0 && penanda <= 0xcf && penanda !== 0xc4 && penanda !== 0xc8 && penanda !== 0xcc) {
      return { tinggi: buf.readUInt16BE(pos + 5), lebar: buf.readUInt16BE(pos + 7), komponen: buf[pos + 9] };
    }
    pos += 2 + buf.readUInt16BE(pos + 2);
  }
  throw new Error("Ukuran JPEG tidak ditemukan.");
}
