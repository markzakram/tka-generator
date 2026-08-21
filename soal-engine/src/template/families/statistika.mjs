import { desimal } from "../format.mjs";
import { diagramBatang } from "../../lib/gambar.mjs";

/**
 * Famili aturan Statistika data berkelompok.
 *
 * Famili ini penting karena membuktikan mesin aturan bisa menghasilkan soal
 * yang membawa TABEL, bukan cuma paragraf — sama seperti soal Matematika #8
 * pada bank soal asli. Tabelnya keluar sebagai struktur baris/kolom, sehingga
 * penyusun PDF menggambarnya sebagai tabel bergaris sungguhan, bukan sebagai
 * teks yang diratakan.
 */

/** Pasangan selisih frekuensi yang menghasilkan modus berangka bulat pada p = 10. */
const PASANGAN = [
  [3, 2], [2, 3], [1, 1], [4, 1], [1, 4], [3, 7], [7, 3], [2, 8], [8, 2], [4, 6], [6, 4],
];

export const modusBerkelompok = {
  id: "mtk-modus-tabel",
  subject: "Matematika",
  materi: "Statistika",
  subMateri: "Modus data berkelompok",
  kompetensi:
    "Siswa mampu menentukan kelas modus dari tabel distribusi frekuensi, lalu menghitung modusnya dengan memakai tepi bawah kelas dan selisih frekuensi terhadap kelas di sekitarnya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "tabel",
  prasyarat: ["Membaca tabel distribusi frekuensi", "Memahami tepi bawah kelas dan panjang kelas"],

  sample(rng) {
    const p = 10; // panjang kelas
    const awal = rng.pick([31, 41, 51, 61]);
    const batas = Array.from({ length: 5 }, (_, i) => [awal + i * p, awal + i * p + (p - 1)]);

    const posisi = rng.int(1, 3); // kelas modus tidak di ujung, supaya d1 dan d2 ada
    const [d1, d2] = rng.pick(PASANGAN);
    const fMo = rng.int(Math.max(d1, d2) + 4, Math.max(d1, d2) + 9);

    const freq = [];
    for (let i = 0; i < 5; i++) {
      if (i === posisi) freq.push(fMo);
      else if (i === posisi - 1) freq.push(fMo - d1);
      else if (i === posisi + 1) freq.push(fMo - d2);
      else freq.push(rng.int(3, Math.max(4, fMo - Math.max(d1, d2) - 1)));
    }
    // Kelas modus harus tunggal, kalau tidak soalnya jadi bermakna ganda.
    if (freq.filter((f) => f === fMo).length !== 1) return null;
    if (freq.some((f) => f < 1)) return null;

    const tepiBawah = batas[posisi][0] - 0.5;
    const modus = tepiBawah + p * (d1 / (d1 + d2));
    if (!Number.isInteger(modus * 2)) return null;

    const total = freq.reduce((a, b) => a + b, 0);
    const nilaiTengah = (batas[posisi][0] + batas[posisi][1]) / 2;
    const pakaiTepiAtas = batas[posisi][1] + 0.5 - p * (d1 / (d1 + d2));
    const rasioSalah = tepiBawah + p * (d1 / d2);
    const lupaTepi = batas[posisi][0] + p * (d1 / (d1 + d2));

    const mapel = rng.pick([
      "Matematika", "Fisika", "Kimia", "Biologi", "Ekonomi", "Sosiologi",
      "Geografi", "Sejarah", "Bahasa Indonesia", "Bahasa Inggris",
    ]);
    const kelas = rng.pick(["X", "XI", "XII"]);

    /* Ragam kalimat pembuka, bukan sekadar hiasan. Seluruh angka soal ini hidup
       di tabel, sehingga batang soalnya hampir tidak punya apa pun yang bisa
       membedakan satu varian dari varian lain — dua soal berdata berbeda pun
       akan tampil dengan kalimat yang sama persis di dalam satu bank soal. */
    const pembuka = rng.pick([
      `Tabel berikut memuat hasil ulangan ${mapel} yang diikuti $${total}$ siswa kelas ${kelas}.`,
      `Nilai ulangan ${mapel} dari $${total}$ siswa kelas ${kelas} disajikan pada tabel berikut.`,
      `Seorang guru ${mapel} mencatat perolehan nilai $${total}$ siswa kelas ${kelas} seperti pada tabel berikut.`,
      `Hasil penilaian harian ${mapel} pada kelas ${kelas} yang berjumlah $${total}$ siswa terangkum dalam tabel berikut.`,
      `Data nilai ${mapel} sebanyak $${total}$ siswa kelas ${kelas} dikelompokkan seperti tabel berikut.`,
    ]);

    return {
      soal: `${pembuka} Modus dari data pada tabel tersebut adalah ....`,
      /* Diagram batang menyajikan ulang tabel yang sama. Sebagian soal
         statistika pada bank aslinya memang disertai grafik, dan membaca
         sebaran dari gambar adalah keterampilan yang ikut diuji. */
      gambar: diagramBatang({
        label: batas.map(([a, b]) => `${a}-${b}`),
        nilai: freq,
      }),
      tabel: [
        {
          kepala: ["Nilai", "Frekuensi"],
          baris: batas.map(([a, b], i) => [`$${a}-${b}$`, `$${freq[i]}$`]),
        },
      ],
      jawaban: { teks: `$${desimal(modus)}$` },
      distraktor: [
        {
          teks: `$${desimal(nilaiTengah)}$`,
          alasan: `Ini nilai tengah kelas modus, yaitu $\\dfrac{${batas[posisi][0]}+${batas[posisi][1]}}{2}$. Nilai tengah dipakai untuk menghitung rata-rata, bukan modus.`,
        },
        {
          teks: `$${desimal(pakaiTepiAtas)}$`,
          alasan: `Muncul kalau yang dipakai tepi atas kelas modus ($${desimal(batas[posisi][1] + 0.5)}$) lalu dikurangi. Rumus modus bertolak dari tepi bawah dan selalu menambah.`,
        },
        {
          teks: `$${desimal(rasioSalah)}$`,
          alasan: `Muncul kalau pecahannya ditulis $\\dfrac{d_1}{d_2}$, bukan $\\dfrac{d_1}{d_1+d_2}$. Penyebutnya harus jumlah kedua selisih.`,
        },
        {
          teks: `$${desimal(lupaTepi)}$`,
          alasan: `Muncul kalau batas bawah kelas ($${batas[posisi][0]}$) dipakai langsung tanpa dikurangi $0{,}5$. Data nilai ulangan bersifat diskret, sehingga tepi bawahnya $${desimal(tepiBawah)}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada data berkelompok, modus tidak bisa dibaca langsung dari tabel karena nilai aslinya sudah dikelompokkan. Yang dipakai rumus $Mo = Tb + p\\left(\\dfrac{d_1}{d_1+d_2}\\right)$, dengan $Tb$ tepi bawah kelas modus, $p$ panjang kelas, serta $d_1$ dan $d_2$ selisih frekuensi kelas modus terhadap kelas sebelum dan sesudahnya.",
        langkah: [
          `Cari kelas dengan frekuensi terbesar. Frekuensi tertinggi adalah $${fMo}$, yaitu pada kelas $${batas[posisi][0]}-${batas[posisi][1]}$. Inilah kelas modus.`,
          `Tentukan tepi bawahnya. Karena datanya bilangan bulat, tepi bawah kelas itu $${batas[posisi][0]} - 0{,}5 = ${desimal(tepiBawah)}$.`,
          `Tentukan panjang kelas: $p = ${batas[posisi][1]} - ${batas[posisi][0]} + 1 = ${p}$.`,
          `Hitung kedua selisih frekuensi. Terhadap kelas sebelumnya: $d_1 = ${fMo} - ${freq[posisi - 1]} = ${d1}$. Terhadap kelas sesudahnya: $d_2 = ${fMo} - ${freq[posisi + 1]} = ${d2}$.`,
          `Masukkan ke rumus: $Mo = ${desimal(tepiBawah)} + ${p}\\left(\\dfrac{${d1}}{${d1}+${d2}}\\right) = ${desimal(tepiBawah)} + ${p} \\times \\dfrac{${d1}}{${d1 + d2}} = ${desimal(modus)}$.`,
        ],
        kesimpulan: `Modus data tersebut adalah $${desimal(modus)}$. Nilainya jatuh di dalam kelas $${batas[posisi][0]}-${batas[posisi][1]}$, dan condong ke sisi kelas yang frekuensinya lebih rendah selisihnya.`,
      },
      konteks: `tabel frekuensi ${mapel} kelas ${kelas} modus ${desimal(modus)} pembuka ${pembuka.slice(0, 20)}`,
      verifikasi: `Diperiksa: kelas modus tunggal dengan frekuensi $${fMo}$, dan $Tb + p\\dfrac{d_1}{d_1+d_2} = ${desimal(tepiBawah)} + ${desimal((p * d1) / (d1 + d2))} = ${desimal(modus)}$.`,
    };
  },
};

export const STATISTIKA = [modusBerkelompok];
