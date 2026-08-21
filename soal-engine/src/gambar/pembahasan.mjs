import { WARNA, gambar, kotak, panah, teks, bungkusTeks, ukurTeks } from "./bentuk.mjs";
import { latexKeTeks } from "../lib/latex.mjs";

/**
 * Visual pembahasan otomatis.
 *
 * Famili soal boleh menyediakan `gambarPembahasan` sendiri bila penjelasannya
 * memerlukan anotasi khusus. Bila tidak, mesin tetap membuat visual yang
 * berguna dan konsisten:
 *
 *  - soal bergambar: diagram soal dipertahankan lalu diberi panel inti jawaban;
 *  - soal tanpa gambar: tiga langkah utama disusun menjadi bagan alur.
 *
 * Hasilnya memakai spesifikasi vektor yang sama dengan gambar soal. Karena itu
 * satu objek dapat ditampilkan di Studio sebagai SVG dan dicetak ke PDF tanpa
 * rasterisasi, file sementara, atau layanan gambar eksternal.
 */

const BERSIH = (nilai) =>
  latexKeTeks(String(nilai ?? ""))
    .replace(/\s+/g, " ")
    .replace(/^\d+[.)]\s*/, "")
    .trim();

function batasi(teks, maks = 210) {
  const s = BERSIH(teks);
  if (s.length <= maks) return s;
  const potong = s.slice(0, maks - 1).replace(/\s+\S*$/, "").trim();
  return `${potong || s.slice(0, maks - 1)}…`;
}

function barisTeks(teksIsi, lebar, ukuran, maksBaris = 3) {
  const semua = bungkusTeks(batasi(teksIsi), lebar, ukuran, { maksBaris: 50 });
  if (!semua.length) return ["—"];
  const baris = semua.slice(0, maksBaris);
  if (semua.length > maksBaris) baris[baris.length - 1] += "…";
  /* Penambahan elipsis bisa mendorong baris terakhir sedikit melewati kotak.
     Pangkas di batas kata sampai ukuran aktualnya kembali muat. */
  while (ukurTeks(baris[baris.length - 1], ukuran) > lebar && baris[baris.length - 1].includes(" ")) {
    baris[baris.length - 1] = `${baris[baris.length - 1].replace(/…$/, "").replace(/\s+\S*$/, "").trim()}…`;
  }
  return baris;
}

function tulisBaris(x, y, baris, { ukuran = 8.5, jarak = 11, warna = WARNA.garis, tebal = false } = {}) {
  return baris.map((isi, i) => teks(x, y + i * jarak, isi, { ukuran, warna, tebal }));
}

/** Tambahkan panel ringkasan di bawah diagram yang dipakai pada soal. */
function anotasiDiagram(gambarSoal, { jawaban, kesimpulan }) {
  const W = gambarSoal.lebar;
  const pad = Math.max(12, Math.min(18, W * 0.04));
  const barisJawaban = barisTeks(jawaban ? `Jawaban: ${jawaban}` : "Inti jawaban", W - pad * 2 - 20, 9, 2);
  const ringkasan = barisTeks(
    kesimpulan || jawaban || "Lihat kembali bagian yang ditandai pada diagram.",
    W - pad * 2 - 20,
    8.5,
    3,
  );
  const tinggiPanel = 20 + barisJawaban.length * 11 + ringkasan.length * 11;
  const y0 = gambarSoal.tinggi + 8;

  return gambar(W, y0 + tinggiPanel + 8, [
    ...(gambarSoal.unsur ?? []).map((u) => ({ ...u })),
    kotak(pad, y0, W - pad * 2, tinggiPanel, {
      isian: WARNA.isianKetiga,
      garis: WARNA.hijau,
      tebal: 1,
    }),
    ...tulisBaris(pad + 10, y0 + 16, barisJawaban, {
      ukuran: 9,
      jarak: 11,
      tebal: true,
      warna: WARNA.hijau,
    }),
    ...tulisBaris(pad + 10, y0 + 18 + barisJawaban.length * 11, ringkasan, { ukuran: 8.5, jarak: 11 }),
  ]);
}

/** Susun langkah pembahasan menjadi bagan alur untuk soal tanpa gambar. */
function baganLangkah({ langkah, jawaban, kesimpulan }) {
  const W = 420;
  const x = 58;
  const lebar = W - x - 22;
  const daftar = (langkah ?? []).filter(Boolean).slice(0, 3);
  if (!daftar.length && kesimpulan) daftar.push(kesimpulan);
  if (!daftar.length) daftar.push("Gunakan konsep pada pembahasan untuk menentukan jawaban.");

  const unsur = [
    teks(W / 2, 17, "Alur penyelesaian", {
      rata: "tengah",
      ukuran: 10,
      tebal: true,
      warna: WARNA.aksen,
    }),
  ];

  let y = 31;
  for (const [i, isi] of daftar.entries()) {
    const baris = barisTeks(isi, lebar - 20, 8.5, 3);
    const tinggi = Math.max(37, 19 + baris.length * 11);
    unsur.push(
      kotak(x, y, lebar, tinggi, {
        isian: i % 2 ? WARNA.isianKedua : WARNA.isian,
        garis: WARNA.aksen,
        tebal: 0.9,
      }),
      kotak(20, y + tinggi / 2 - 12, 25, 24, {
        isian: WARNA.aksen,
        garis: WARNA.aksen,
        tebal: 0.8,
      }),
      teks(32.5, y + tinggi / 2 + 3.5, String(i + 1), {
        rata: "tengah",
        ukuran: 9,
        tebal: true,
        warna: WARNA.putih,
      }),
      ...tulisBaris(x + 10, y + 17, baris, { ukuran: 8.5, jarak: 11 }),
    );
    if (i < daftar.length - 1) {
      unsur.push(panah(32.5, y + tinggi + 3, 32.5, y + tinggi + 14, { warna: WARNA.aksen, tebal: 1.1 }));
    }
    y += tinggi + 18;
  }

  const akhir = [jawaban ? `Jawaban: ${jawaban}` : "", kesimpulan]
    .filter(Boolean)
    .join(" — ") || "Jawaban diperoleh dari alur di atas.";
  const barisAkhir = barisTeks(akhir, W - 56, 8.5, 2);
  const tinggiAkhir = 27 + barisAkhir.length * 11;
  unsur.push(
    kotak(20, y, W - 40, tinggiAkhir, {
      isian: WARNA.isianKetiga,
      garis: WARNA.hijau,
      tebal: 1,
    }),
    teks(30, y + 16, "Hasil akhir", {
      ukuran: 9,
      tebal: true,
      warna: WARNA.hijau,
    }),
    ...tulisBaris(30, y + 31, barisAkhir, { ukuran: 8.5, jarak: 11 }),
  );

  return gambar(W, y + tinggiAkhir + 10, unsur);
}

export function visualPembahasanOtomatis({ gambarSoal = null, pembahasan = {}, jawaban = "" } = {}) {
  if (gambarSoal?.unsur?.length) {
    return anotasiDiagram(gambarSoal, {
      jawaban,
      kesimpulan: pembahasan.kesimpulan,
    });
  }
  return baganLangkah({
    langkah: pembahasan.langkah,
    jawaban,
    kesimpulan: pembahasan.kesimpulan,
  });
}
