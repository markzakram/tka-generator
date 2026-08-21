import zlib from "node:zlib";

/**
 * Penulis ZIP seadanya — cukup untuk membungkus beberapa PDF menjadi satu unduhan.
 *
 * Ditulis sendiri karena proyek ini memang tanpa dependensi runtime, dan yang
 * dibutuhkan hanya sebagian kecil dari format ZIP: berkas biasa, tanpa folder
 * bersarang, tanpa enkripsi, tanpa zip64.
 *
 * Isinya dipadatkan dengan deflate lewat zlib bawaan Node. PDF hasil mesin ini
 * sudah memadatkan aliran datanya sendiri, jadi penyusutannya kecil — tetapi
 * metode deflate tetap dipilih karena beberapa alat pembuka ZIP di Windows
 * menolak arsip yang seluruh isinya tersimpan mentah.
 */

/** Tabel CRC-32 dibangun sekali saat modul dimuat. */
const TABEL_CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = TABEL_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

/**
 * Waktu berkas dalam format MS-DOS.
 * Seluruh isi arsip diberi cap waktu yang sama supaya arsip dari isi yang sama
 * menghasilkan bita yang sama pula — memudahkan pemeriksaan ulang.
 */
function capWaktuDos(tanggal) {
  const d = tanggal ?? new Date();
  const waktu = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const hari = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { waktu, hari };
}

/** Nama berkas yang aman dipakai di Windows maupun POSIX. */
export function namaBerkasAman(teks, cadangan = "berkas") {
  const bersih = String(teks)
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return bersih || cadangan;
}

/**
 * Bungkus beberapa berkas menjadi satu arsip ZIP.
 * @param {{nama: string, data: Buffer}[]} berkas
 * @returns {Buffer}
 */
export function buatZip(berkas, { tanggal = null } = {}) {
  if (!berkas.length) throw new Error("Tidak ada berkas untuk dibungkus.");

  const { waktu, hari } = capWaktuDos(tanggal);
  const potongan = [];
  const pusat = [];
  let posisi = 0;

  for (const b of berkas) {
    const nama = Buffer.from(b.nama, "utf8");
    const isi = Buffer.from(b.data);
    const padat = zlib.deflateRawSync(isi, { level: 6 });
    const crc = crc32(isi);

    const lokal = Buffer.alloc(30);
    lokal.writeUInt32LE(0x04034b50, 0); // tanda kepala lokal
    lokal.writeUInt16LE(20, 4); // versi minimum
    lokal.writeUInt16LE(0x0800, 6); // nama berkas dalam UTF-8
    lokal.writeUInt16LE(8, 8); // metode deflate
    lokal.writeUInt16LE(waktu, 10);
    lokal.writeUInt16LE(hari, 12);
    lokal.writeUInt32LE(crc, 14);
    lokal.writeUInt32LE(padat.length, 18);
    lokal.writeUInt32LE(isi.length, 22);
    lokal.writeUInt16LE(nama.length, 26);
    lokal.writeUInt16LE(0, 28); // tanpa medan tambahan

    potongan.push(lokal, nama, padat);

    const masuk = Buffer.alloc(46);
    masuk.writeUInt32LE(0x02014b50, 0); // tanda kepala direktori pusat
    masuk.writeUInt16LE(20, 4); // versi pembuat
    masuk.writeUInt16LE(20, 6); // versi minimum
    masuk.writeUInt16LE(0x0800, 8);
    masuk.writeUInt16LE(8, 10);
    masuk.writeUInt16LE(waktu, 12);
    masuk.writeUInt16LE(hari, 14);
    masuk.writeUInt32LE(crc, 16);
    masuk.writeUInt32LE(padat.length, 20);
    masuk.writeUInt32LE(isi.length, 24);
    masuk.writeUInt16LE(nama.length, 28);
    masuk.writeUInt16LE(0, 30); // medan tambahan
    masuk.writeUInt16LE(0, 32); // komentar
    masuk.writeUInt16LE(0, 34); // nomor cakram
    masuk.writeUInt16LE(0, 36); // atribut dalam
    masuk.writeUInt32LE(0, 38); // atribut luar
    masuk.writeUInt32LE(posisi, 42); // pergeseran kepala lokal
    pusat.push(masuk, nama);

    posisi += lokal.length + nama.length + padat.length;
  }

  const isiPusat = Buffer.concat(pusat);
  const akhir = Buffer.alloc(22);
  akhir.writeUInt32LE(0x06054b50, 0); // tanda akhir direktori pusat
  akhir.writeUInt16LE(0, 4);
  akhir.writeUInt16LE(0, 6);
  akhir.writeUInt16LE(berkas.length, 8);
  akhir.writeUInt16LE(berkas.length, 10);
  akhir.writeUInt32LE(isiPusat.length, 12);
  akhir.writeUInt32LE(posisi, 16);
  akhir.writeUInt16LE(0, 20); // tanpa komentar arsip

  return Buffer.concat([...potongan, isiPusat, akhir]);
}
