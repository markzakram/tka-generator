import { ribuan, desimal, NAMA, KOTA } from "../format.mjs";
/* Diberi nama berawalan `diagram` karena famili di berkas ini memakai nama
   `skalaPeta` untuk dirinya sendiri. */
import { kontur as diagramKontur, skalaPeta as diagramSkala } from "../../gambar/ips.mjs";

/**
 * Famili Geografi — 30 soal per paket: 13 pilihan ganda, 6 majemuk, 11 Benar/Salah.
 *
 * Porsi Benar/Salah pada mata pelajaran ini paling besar di seluruh cetak biru,
 * jadi famili bertipe itu dibuat dua buah dengan ruang parameter yang lebar.
 *
 * Yang dikerjakan mesin aturan adalah geografi teknis: skala peta, kemiringan
 * lereng dari garis kontur, kepadatan penduduk, dan perbedaan waktu menurut
 * garis bujur. Soal geografi yang menuntut pengetahuan wilayah nyata —
 * persebaran tambang, karakter iklim daerah tertentu — tidak dibuat di sini.
 */

const OBJEK_PETA = [
  "jalan utama", "rel kereta", "sungai", "garis pantai", "batas desa",
  "saluran irigasi", "jalur pipa", "jalan setapak",
];

/* ── Skala peta ──────────────────────────────────────────────────────────── */
export const skalaPeta = {
  id: "geo-skala-peta",
  subject: "Geografi",
  materi: "Pengetahuan peta",
  subMateri: "Hubungan skala, jarak peta, dan jarak sebenarnya",
  kompetensi:
    "Siswa mampu menghitung jarak sebenarnya dari jarak pada peta dan skalanya, termasuk mengubah satuan sentimeter menjadi kilometer.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Arti skala peta", "Konversi satuan panjang"],

  sample(rng) {
    const skala = rng.pick([
      5_000, 10_000, 20_000, 25_000, 50_000, 100_000, 200_000, 250_000, 500_000, 1_000_000,
    ]);
    const jarakPeta = rng.pick([2, 2.5, 3, 4, 4.5, 5, 6, 7.5, 8, 10, 12, 15, 18, 20]);

    // Jarak sebenarnya dalam sentimeter, lalu diubah ke kilometer.
    const cm = jarakPeta * skala;
    const km = cm / 100_000;
    if (!Number.isInteger(km * 100)) return null;
    if (km < 0.1 || km > 250) return null;

    const objek = rng.pick(OBJEK_PETA);
    const kota = rng.pick(KOTA);
    const nama = rng.pick(NAMA);

    /* Salah hitung yang khas. Perhatikan bahwa "cm dibagi 1.000" sudah bernilai
       $km \times 100$, jadi distraktor "hasilnya seratus kali terlalu besar"
       akan kembar dengannya — itulah yang membuat seluruh famili ini gugur
       sebelum diperbaiki. Penggantinya digeser ke arah sebaliknya. */
    const lupaBagi = cm / 1000; // berhenti di meter, dikira kilometer
    const bagiSeratus = cm / 100; // hanya diubah ke meter
    const bagiSkala = jarakPeta / skala;
    const kurangSatuNol = km / 10;

    const kandidat = [lupaBagi, bagiSeratus, bagiSkala, kurangSatuNol];
    if (kandidat.some((v) => Math.abs(v - km) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(6))).size !== 4) return null;

    return {
      soal:
        `Pada peta wilayah ${kota} berskala $1 : ${ribuan(skala)}$, ${nama} mengukur panjang ${objek} ` +
        `sebesar $${desimal(jarakPeta)}\\text{ cm}$. Berapakah panjang ${objek} tersebut di lapangan?`,
      /* Batang skala pada gambar memakai penyebut yang sama dengan soal, jadi
         siswa dapat memperkirakan jawabannya dari gambar lalu memastikannya
         lewat hitungan — dua jalan yang harus bertemu di angka yang sama. */
      gambar: diagramSkala({ penyebut: skala, jarakPetaCm: jarakPeta, labelObjek: objek }),
      jawaban: { teks: `$${desimal(km)}\\text{ km}$` },
      distraktor: [
        {
          teks: `$${desimal(lupaBagi)}\\text{ km}$`,
          alasan: `Satuannya berhenti di meter tetapi ditulis kilometer. $${ribuan(cm)}\\text{ cm}$ sama dengan $${ribuan(cm / 100)}\\text{ m}$, dan itu masih harus dibagi seribu lagi untuk menjadi kilometer.`,
        },
        {
          teks: `$${desimal(bagiSeratus)}\\text{ km}$`,
          alasan: `Baru satu tahap konversi yang dilakukan, yaitu sentimeter ke meter. Satu kilometer sama dengan $100.000$ sentimeter, bukan $100$.`,
        },
        {
          teks: `$${desimal(bagiSkala, 6)}\\text{ km}$`,
          alasan: `Jarak petanya dibagi skala, padahal seharusnya dikalikan. Skala $1 : ${ribuan(skala)}$ berarti setiap $1\\text{ cm}$ di peta mewakili $${ribuan(skala)}\\text{ cm}$ di lapangan.`,
        },
        {
          teks: `$${desimal(kurangSatuNol, 4)}\\text{ km}$`,
          alasan: `Ada satu angka nol berlebih pada pembaginya. Dari sentimeter ke kilometer dibagi $100.000$, bukan $1.000.000$.`,
        },
      ],
      pembahasan: {
        konsep:
          `Skala peta menyatakan perbandingan jarak di peta terhadap jarak sebenarnya. Skala $1 : ${ribuan(skala)}$ berarti satu satuan di peta mewakili $${ribuan(skala)}$ satuan yang sama di lapangan. Karena skala tidak bersatuan, hasil perkaliannya masih dalam sentimeter dan harus dikonversi ke kilometer.`,
        langkah: [
          `Kalikan jarak peta dengan skalanya: $${desimal(jarakPeta)} \\times ${ribuan(skala)} = ${ribuan(cm)}\\text{ cm}$.`,
          `Ubah sentimeter menjadi kilometer dengan membagi $100.000$: $\\dfrac{${ribuan(cm)}}{100.000} = ${desimal(km)}\\text{ km}$.`,
        ],
        kesimpulan: `Panjang ${objek} yang sebenarnya adalah $${desimal(km)}\\text{ km}$.`,
      },
      konteks: `peta ${kota} skala ${skala} jarak ${jarakPeta} cm`,
      verifikasi: `Diperiksa balik: $${desimal(km)}\\text{ km} = ${ribuan(cm)}\\text{ cm}$, lalu dibagi skala $${ribuan(skala)}$ menghasilkan $${desimal(jarakPeta)}\\text{ cm}$ — kembali ke jarak di peta.`,
    };
  },
};

/* ── Kemiringan lereng dari kontur ───────────────────────────────────────── */
export const kemiringanLereng = {
  id: "geo-kemiringan-lereng",
  subject: "Geografi",
  materi: "Pengetahuan peta",
  subMateri: "Kontur dan kemiringan lereng",
  kompetensi:
    "Siswa mampu menghitung kemiringan lereng dari beda tinggi dua titik kontur dan jarak mendatarnya, lalu menggolongkan bentuk lerengnya.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  prasyarat: ["Interval kontur", "Kemiringan sebagai perbandingan tinggi terhadap jarak"],

  sample(rng) {
    const skala = rng.pick([25_000, 50_000, 100_000, 200_000]);
    // Interval kontur pada peta topografi Indonesia: 1/2000 dari penyebut skala.
    const interval = skala / 2000;
    const selisihKontur = rng.int(2, 8);
    const bedaTinggi = interval * selisihKontur;

    const jarakPetaCm = rng.pick([2, 2.5, 4, 5, 8, 10, 12.5, 16, 20]);
    const jarakLapanganM = (jarakPetaCm * skala) / 100;
    const kemiringan = (bedaTinggi / jarakLapanganM) * 100;

    if (!Number.isInteger(kemiringan * 100)) return null;
    if (kemiringan < 0.5 || kemiringan > 60) return null;

    const golongan =
      kemiringan < 8 ? "landai" : kemiringan < 15 ? "agak curam" : kemiringan < 25 ? "curam" : "sangat curam";

    // Salah hitung yang khas.
    const jarakPetaDipakai = (bedaTinggi / jarakPetaCm) * 100;
    const lupaPersen = bedaTinggi / jarakLapanganM;
    const terbalik = (jarakLapanganM / bedaTinggi) * 100;
    const intervalSaja = (interval / jarakLapanganM) * 100;

    const kandidat = [jarakPetaDipakai, lupaPersen, terbalik, intervalSaja];
    if (kandidat.some((v) => Math.abs(v - kemiringan) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(6))).size !== 4) return null;

    const kota = rng.pick(KOTA);
    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} mengamati peta topografi daerah perbukitan di ${kota} yang berskala $1 : ${ribuan(skala)}$. ` +
        `Titik $A$ dan titik $B$ terpisah oleh $${selisihKontur}$ garis kontur, dengan jarak keduanya di peta ` +
        `$${desimal(jarakPetaCm)}\\text{ cm}$. Pada peta topografi, interval kontur bernilai $\\dfrac{1}{2000}$ ` +
        `dari penyebut skalanya. Berapakah kemiringan lereng antara titik $A$ dan titik $B$?`,
      /* Jumlah garis kontur pada gambar sama dengan yang disebut soal, dan
         ketinggiannya bertambah menurut interval yang dihitung dari skalanya —
         supaya siswa yang membaca gambar sampai pada angka yang sama dengan
         siswa yang hanya membaca teksnya. */
      gambar: diagramKontur({ selisihKontur, interval }),
      jawaban: { teks: `$${desimal(kemiringan)}\\%$` },
      distraktor: [
        {
          teks: `$${desimal(jarakPetaDipakai)}\\%$`,
          alasan: `Jarak di peta dipakai langsung sebagai jarak mendatar. Jarak $${desimal(jarakPetaCm)}\\text{ cm}$ itu harus dikalikan skala lebih dulu menjadi $${ribuan(jarakLapanganM)}\\text{ m}$ di lapangan.`,
        },
        {
          teks: `$${desimal(lupaPersen, 4)}\\%$`,
          alasan: `Hasil pembagiannya belum dikalikan seratus persen. Kemiringan lereng dinyatakan dalam persen, jadi perbandingan $${desimal(lupaPersen, 4)}$ masih harus dikali $100\\%$.`,
        },
        {
          teks: `$${desimal(terbalik)}\\%$`,
          alasan: `Perbandingannya terbalik. Kemiringan adalah beda tinggi dibagi jarak mendatar, bukan jarak mendatar dibagi beda tinggi.`,
        },
        {
          teks: `$${desimal(intervalSaja)}\\%$`,
          alasan: `Hanya satu interval kontur yang dihitung. Kedua titik terpisah $${selisihKontur}$ garis kontur, sehingga beda tingginya $${selisihKontur} \\times ${ribuan(interval)} = ${ribuan(bedaTinggi)}\\text{ m}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Kemiringan lereng adalah perbandingan beda tinggi terhadap jarak mendatar, dinyatakan dalam persen. Dua besaran itu harus dalam satuan yang sama, jadi jarak di peta wajib dikalikan skala lebih dulu — inilah langkah yang paling sering terlewat.",
        langkah: [
          `Hitung interval konturnya: $\\dfrac{${ribuan(skala)}}{2000} = ${ribuan(interval)}\\text{ m}$.`,
          `Hitung beda tingginya: $${selisihKontur} \\times ${ribuan(interval)} = ${ribuan(bedaTinggi)}\\text{ m}$.`,
          `Ubah jarak peta menjadi jarak lapangan: $${desimal(jarakPetaCm)} \\times ${ribuan(skala)} = ${ribuan(jarakPetaCm * skala)}\\text{ cm} = ${ribuan(jarakLapanganM)}\\text{ m}$.`,
          `Hitung kemiringannya: $\\dfrac{${ribuan(bedaTinggi)}}{${ribuan(jarakLapanganM)}} \\times 100\\% = ${desimal(kemiringan)}\\%$.`,
          `Golongkan bentuk lerengnya: $${desimal(kemiringan)}\\%$ termasuk lereng ${golongan}.`,
        ],
        kesimpulan: `Kemiringan lerengnya $${desimal(kemiringan)}\\%$, sehingga tergolong lereng ${golongan}.`,
      },
      konteks: `kontur ${kota} skala ${skala} beda ${selisihKontur} kontur jarak ${jarakPetaCm} cm`,
      verifikasi: `Diperiksa balik: $${desimal(kemiringan)}\\% \\times ${ribuan(jarakLapanganM)}\\text{ m} = ${ribuan(bedaTinggi)}\\text{ m}$, sesuai beda tinggi yang dihitung dari konturnya.`,
    };
  },
};

/* ── Kepadatan penduduk aritmatik ────────────────────────────────────────── */
export const kepadatanPenduduk = {
  id: "geo-kepadatan-penduduk",
  subject: "Geografi",
  materi: "Dinamika kependudukan",
  subMateri: "Kepadatan penduduk aritmatik dan agraris",
  kompetensi:
    "Siswa mampu menghitung kepadatan penduduk aritmatik maupun agraris dan membedakan penyebut yang dipakai keduanya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Pembagian bilangan besar", "Perbedaan luas wilayah dan luas lahan pertanian"],

  sample(rng) {
    const luas = rng.kelipatan(200, 4000, 100);
    const kepadatan = rng.kelipatan(50, 1500, 25);
    const penduduk = luas * kepadatan;
    const persenTani = rng.pick([20, 25, 40, 50]);
    const luasTani = (luas * persenTani) / 100;
    if (!Number.isInteger(luasTani)) return null;

    const kepadatanAgraris = penduduk / luasTani;
    if (!Number.isInteger(kepadatanAgraris)) return null;
    if (kepadatanAgraris === kepadatan) return null;

    const kabupaten = `Kabupaten ${rng.pick(KOTA)}`;

    const kandidat = [kepadatanAgraris, luas / kepadatan, penduduk / 1000, kepadatan * 2];
    if (kandidat.some((v) => Math.abs(v - kepadatan) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(6))).size !== 4) return null;

    return {
      soal:
        `${kabupaten} memiliki luas wilayah $${ribuan(luas)}\\text{ km}^2$ dengan jumlah penduduk ` +
        `$${ribuan(penduduk)}$ jiwa. Sebanyak $${persenTani}\\%$ dari luas wilayahnya berupa lahan pertanian. ` +
        `Berapakah kepadatan penduduk aritmatik ${kabupaten}?`,
      jawaban: { teks: `$${ribuan(kepadatan)}\\text{ jiwa/km}^2$` },
      distraktor: [
        {
          teks: `$${ribuan(kepadatanAgraris)}\\text{ jiwa/km}^2$`,
          alasan: `Ini kepadatan penduduk agraris, yang penyebutnya luas lahan pertanian $(${ribuan(luasTani)}\\text{ km}^2)$. Kepadatan aritmatik memakai seluruh luas wilayah.`,
        },
        {
          teks: `$${desimal(luas / kepadatan, 4)}\\text{ jiwa/km}^2$`,
          alasan: `Pembagiannya terbalik. Kepadatan penduduk adalah jumlah penduduk dibagi luas wilayah, bukan luas dibagi penduduk.`,
        },
        {
          teks: `$${ribuan(penduduk / 1000)}\\text{ jiwa/km}^2$`,
          alasan: `Jumlah penduduknya dibagi seribu, bukan dibagi luas wilayah. Angka ini tidak menyatakan kepadatan apa pun.`,
        },
        {
          teks: `$${ribuan(kepadatan * 2)}\\text{ jiwa/km}^2$`,
          alasan: `Hasilnya dua kali lipat dari yang benar. Periksa kembali pembagiannya: $\\dfrac{${ribuan(penduduk)}}{${ribuan(luas)}} = ${ribuan(kepadatan)}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Kepadatan penduduk aritmatik membagi jumlah penduduk dengan seluruh luas wilayah, sedangkan kepadatan agraris membagi dengan luas lahan pertaniannya saja. Keduanya memakai pembilang yang sama tetapi penyebut berbeda, jadi soal seperti ini selalu perlu dibaca teliti.",
        langkah: [
          `Catat besarannya: penduduk $${ribuan(penduduk)}$ jiwa dan luas wilayah $${ribuan(luas)}\\text{ km}^2$.`,
          `Bagi keduanya: $\\dfrac{${ribuan(penduduk)}}{${ribuan(luas)}} = ${ribuan(kepadatan)}\\text{ jiwa/km}^2$.`,
          `Sebagai pembanding, luas lahan pertaniannya $${persenTani}\\% \\times ${ribuan(luas)} = ${ribuan(luasTani)}\\text{ km}^2$, sehingga kepadatan agrarisnya $${ribuan(kepadatanAgraris)}\\text{ jiwa/km}^2$ — angka yang berbeda.`,
        ],
        kesimpulan: `Kepadatan penduduk aritmatik ${kabupaten} adalah $${ribuan(kepadatan)}\\text{ jiwa/km}^2$.`,
      },
      konteks: `${kabupaten} luas ${luas} penduduk ${penduduk}`,
      verifikasi: `Diperiksa balik: $${ribuan(kepadatan)} \\times ${ribuan(luas)} = ${ribuan(penduduk)}$ jiwa, sesuai jumlah penduduk semula.`,
    };
  },
};

/* ── Peta dan skala: jawaban majemuk ─────────────────────────────────────── */
export const petaMajemuk = {
  id: "geo-peta-majemuk",
  subject: "Geografi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Pengetahuan peta",
  subMateri: "Perbesaran peta dan perubahan skala",
  kompetensi:
    "Siswa mampu menyimpulkan pengaruh perbesaran dan pengecilan peta terhadap skala, jarak di peta, dan jarak sebenarnya.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  prasyarat: ["Hubungan skala dan jarak", "Sifat skala saat peta diperbesar"],
  /* Seluruh data peta — skala dan jarak — tertulis sebagai angka di dalam
     teksnya, jadi penyebutan "peta tersebut" tidak menuntut lampiran gambar. */
  stimulusMandiri: true,

  sample(rng) {
    const skala = rng.pick([10_000, 25_000, 50_000, 100_000, 200_000, 500_000]);
    const faktor = rng.pick([2, 3, 4, 5]);
    const jarakPeta = rng.pick([2, 3, 4, 5, 6, 8, 10]);

    const skalaBaru = skala / faktor;
    const jarakBaru = jarakPeta * faktor;
    const cm = jarakPeta * skala;
    const km = cm / 100_000;
    if (!Number.isInteger(km * 100)) return null;
    if (!Number.isInteger(skalaBaru)) return null;

    const kota = rng.pick(KOTA);
    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} memiliki peta wilayah ${kota} berskala $1 : ${ribuan(skala)}$. Pada peta itu, jarak antara ` +
        `dua kota tercatat $${desimal(jarakPeta)}\\text{ cm}$. Peta tersebut kemudian diperbesar $${faktor}$ kali. ` +
        `Pilihlah semua pernyataan yang benar mengenai peta setelah diperbesar! Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Skala peta setelah diperbesar menjadi $1 : ${ribuan(skalaBaru)}$.`,
          benar: true,
          alasan: `Benar. Memperbesar peta $${faktor}$ kali membagi penyebut skalanya dengan $${faktor}$: $\\dfrac{${ribuan(skala)}}{${faktor}} = ${ribuan(skalaBaru)}$.`,
        },
        {
          teks: `Jarak kedua kota pada peta yang baru menjadi $${desimal(jarakBaru)}\\text{ cm}$.`,
          benar: true,
          alasan: `Benar. Seluruh ukuran gambar ikut membesar $${faktor}$ kali: $${desimal(jarakPeta)} \\times ${faktor} = ${desimal(jarakBaru)}\\text{ cm}$.`,
        },
        {
          teks: `Jarak sebenarnya kedua kota tetap $${desimal(km)}\\text{ km}$.`,
          benar: true,
          alasan: `Benar. Memperbesar peta hanya mengubah gambarnya, bukan keadaan di lapangan. Buktinya $${desimal(jarakBaru)}\\text{ cm} \\times ${ribuan(skalaBaru)} = ${ribuan(cm)}\\text{ cm} = ${desimal(km)}\\text{ km}$ — sama seperti sebelumnya.`,
        },
        {
          teks: `Skala peta setelah diperbesar menjadi $1 : ${ribuan(skala * faktor)}$.`,
          benar: false,
          alasan: `Salah. Penyebut skala yang makin besar justru berarti peta makin kecil dan wilayahnya makin luas. Memperbesar peta mengecilkan penyebutnya, menjadi $${ribuan(skalaBaru)}$.`,
        },
        {
          teks: `Jarak sebenarnya kedua kota ikut menjadi $${faktor}$ kali lipat.`,
          benar: false,
          alasan: `Salah. Yang berubah hanya ukuran gambar di kertas. Jarak sebenarnya di lapangan tetap $${desimal(km)}\\text{ km}$ berapa kali pun petanya digandakan.`,
        },
      ],
      pembahasan: {
        konsep:
          "Memperbesar peta membuat gambar dan jaraknya di kertas ikut membesar, sementara keadaan di lapangan tidak berubah sedikit pun. Agar hubungan keduanya tetap benar, penyebut skalanya harus mengecil dengan faktor yang sama.",
        langkah: [
          `Hitung jarak sebenarnya pada peta awal: $${desimal(jarakPeta)} \\times ${ribuan(skala)} = ${ribuan(cm)}\\text{ cm} = ${desimal(km)}\\text{ km}$.`,
          `Hitung skala setelah diperbesar $${faktor}$ kali: $\\dfrac{${ribuan(skala)}}{${faktor}} = ${ribuan(skalaBaru)}$, jadi skalanya $1 : ${ribuan(skalaBaru)}$.`,
          `Hitung jarak pada peta baru: $${desimal(jarakPeta)} \\times ${faktor} = ${desimal(jarakBaru)}\\text{ cm}$.`,
          `Periksa kembali jarak sebenarnya dengan angka baru: $${desimal(jarakBaru)} \\times ${ribuan(skalaBaru)} = ${ribuan(cm)}\\text{ cm} = ${desimal(km)}\\text{ km}$ — tidak berubah.`,
        ],
        kesimpulan: `Tiga pernyataan benar: skala baru, jarak baru di peta, dan jarak sebenarnya yang tetap. Dua pernyataan salah karena mengira memperbesar peta memperbesar penyebut skalanya, dan karena mengira jarak di lapangan ikut berubah.`,
      },
      konteks: `peta ${kota} skala ${skala} diperbesar ${faktor} kali jarak ${jarakPeta}`,
      verifikasi: `Diperiksa: hasil kali jarak peta dengan penyebut skalanya tetap $${ribuan(cm)}\\text{ cm}$ sebelum maupun sesudah diperbesar.`,
    };
  },
};

/* ── Perbedaan waktu menurut bujur: Benar/Salah ──────────────────────────── */
export const waktuBujurBenarSalah = {
  id: "geo-waktu-benarsalah",
  subject: "Geografi",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Bumi sebagai ruang kehidupan",
  subMateri: "Perbedaan waktu berdasarkan garis bujur",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang selisih waktu dua tempat berdasarkan selisih garis bujurnya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Setiap 15 derajat bujur setara satu jam", "Arah bujur timur dan barat"],

  sample(rng) {
    const bujurA = rng.kelipatan(0, 165, 15);
    const selisihDerajat = rng.kelipatan(15, 120, 15);
    const bujurB = bujurA + selisihDerajat;
    if (bujurB > 180) return null;

    const selisihJam = selisihDerajat / 15;
    const jamA = rng.int(1, 12);
    const jamB = (jamA + selisihJam) % 24;

    const dua = (n) => String(n).padStart(2, "0");

    return {
      soal:
        `Kota $P$ terletak pada $${bujurA}^\\circ$ Bujur Timur dan kota $Q$ pada $${bujurB}^\\circ$ Bujur Timur. ` +
        `Setiap $15^\\circ$ selisih bujur setara dengan selisih waktu satu jam. ` +
        `Ketika di kota $P$ menunjukkan pukul ${dua(jamA)}.00, ` +
        `tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Selisih waktu antara kota $P$ dan kota $Q$ adalah $${selisihJam}$ jam.`,
          benar: true,
          alasan: `Benar. Selisih bujurnya $${bujurB} - ${bujurA} = ${selisihDerajat}^\\circ$, sehingga selisih waktunya $\\dfrac{${selisihDerajat}}{15} = ${selisihJam}$ jam.`,
        },
        {
          teks: `Saat itu di kota $Q$ menunjukkan pukul ${dua(jamB)}.00.`,
          benar: true,
          alasan: `Benar. Kota $Q$ berada lebih ke timur, sehingga waktunya lebih cepat: pukul ${dua(jamA)}.00 ditambah $${selisihJam}$ jam menjadi pukul ${dua(jamB)}.00.`,
        },
        {
          teks: `Matahari terbit lebih dahulu di kota $P$ daripada di kota $Q$.`,
          benar: false,
          alasan: `Salah. Bumi berotasi dari barat ke timur, sehingga tempat yang lebih ke timur lebih dahulu menghadap matahari. Kota $Q$ berada di $${bujurB}^\\circ$ BT, lebih timur daripada kota $P$, jadi matahari terbit lebih dahulu di kota $Q$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Bumi berputar $360^\\circ$ dalam $24$ jam, sehingga setiap $15^\\circ$ bujur setara satu jam. Karena rotasinya dari barat ke timur, tempat yang lebih ke timur lebih dahulu menghadap matahari — waktunya lebih cepat dan mataharinya terbit lebih awal.",
        langkah: [
          `Hitung selisih bujurnya: $${bujurB}^\\circ - ${bujurA}^\\circ = ${selisihDerajat}^\\circ$.`,
          `Ubah menjadi selisih waktu: $\\dfrac{${selisihDerajat}^\\circ}{15^\\circ} = ${selisihJam}$ jam.`,
          `Tentukan arahnya: kota $Q$ lebih ke timur, jadi waktunya lebih cepat $${selisihJam}$ jam.`,
          `Hitung waktu di kota $Q$: pukul ${dua(jamA)}.00 $+ ${selisihJam}$ jam $=$ pukul ${dua(jamB)}.00.`,
        ],
        kesimpulan: `Selisih waktunya $${selisihJam}$ jam dan di kota $Q$ pukul ${dua(jamB)}.00. Pernyataan tentang matahari terbit salah, karena tempat yang lebih ke timur justru lebih dahulu mengalami pagi.`,
      },
      konteks: `bujur ${bujurA} dan ${bujurB} pukul ${jamA}`,
      verifikasi: `Diperiksa balik: pukul ${dua(jamB)}.00 dikurangi $${selisihJam}$ jam kembali ke pukul ${dua(jamA)}.00 di kota $P$.`,
    };
  },
};

/* ── Pertumbuhan penduduk: Benar/Salah ───────────────────────────────────── */
export const pertumbuhanBenarSalah = {
  id: "geo-pertumbuhan-benarsalah",
  subject: "Geografi",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Dinamika kependudukan",
  subMateri: "Pertumbuhan penduduk alami dan total",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang pertumbuhan penduduk alami dan total dari data kelahiran, kematian, dan migrasi.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Pertumbuhan alami sebagai selisih lahir dan mati", "Peran migrasi pada pertumbuhan total"],

  sample(rng) {
    const penduduk = rng.kelipatan(200_000, 5_000_000, 100_000);
    const lahir = rng.kelipatan(2_000, 60_000, 500);
    const mati = rng.kelipatan(1_000, 30_000, 500);
    const masuk = rng.kelipatan(500, 20_000, 500);
    const keluar = rng.kelipatan(500, 20_000, 500);

    const alami = lahir - mati;
    const total = alami + (masuk - keluar);
    if (alami <= 0 || total <= 0 || alami === total) return null;

    const persenAlami = (alami / penduduk) * 100;
    if (!Number.isInteger(persenAlami * 1000)) return null;

    const kabupaten = `Kabupaten ${rng.pick(KOTA)}`;

    return {
      soal:
        `${kabupaten} berpenduduk $${ribuan(penduduk)}$ jiwa pada awal tahun. Selama setahun tercatat ` +
        `$${ribuan(lahir)}$ kelahiran, $${ribuan(mati)}$ kematian, $${ribuan(masuk)}$ penduduk masuk, ` +
        `dan $${ribuan(keluar)}$ penduduk keluar. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Pertumbuhan penduduk alami ${kabupaten} sebanyak $${ribuan(alami)}$ jiwa.`,
          benar: true,
          alasan: `Benar. Pertumbuhan alami hanya memperhitungkan kelahiran dan kematian: $${ribuan(lahir)} - ${ribuan(mati)} = ${ribuan(alami)}$ jiwa.`,
        },
        {
          teks: `Pertumbuhan penduduk total ${kabupaten} sebanyak $${ribuan(total)}$ jiwa.`,
          benar: true,
          alasan: `Benar. Pertumbuhan total menambahkan migrasi neto: $${ribuan(alami)} + (${ribuan(masuk)} - ${ribuan(keluar)}) = ${ribuan(total)}$ jiwa.`,
        },
        {
          teks: `Pertumbuhan penduduk alami dan pertumbuhan penduduk total bernilai sama, karena migrasi tidak memengaruhi jumlah penduduk.`,
          benar: false,
          alasan: `Salah. Keduanya berbeda: $${ribuan(alami)}$ jiwa dan $${ribuan(total)}$ jiwa. Migrasi memang tidak mengubah jumlah penduduk dunia, tetapi jelas mengubah jumlah penduduk satu daerah.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pertumbuhan penduduk alami hanya menghitung selisih kelahiran dan kematian. Pertumbuhan total menambahkan migrasi neto, yaitu selisih penduduk masuk dan keluar. Keduanya baru sama nilainya bila migrasi masuk dan keluar kebetulan seimbang.",
        langkah: [
          `Hitung pertumbuhan alami: $${ribuan(lahir)} - ${ribuan(mati)} = ${ribuan(alami)}$ jiwa.`,
          `Hitung migrasi neto: $${ribuan(masuk)} - ${ribuan(keluar)} = ${ribuan(masuk - keluar)}$ jiwa.`,
          `Jumlahkan keduanya untuk mendapat pertumbuhan total: $${ribuan(alami)} + (${ribuan(masuk - keluar)}) = ${ribuan(total)}$ jiwa.`,
          `Bandingkan dengan jumlah penduduk awal: pertumbuhan alaminya setara $${desimal(persenAlami, 3)}\\%$ dari $${ribuan(penduduk)}$ jiwa.`,
        ],
        kesimpulan: `Pertumbuhan alaminya $${ribuan(alami)}$ jiwa dan pertumbuhan totalnya $${ribuan(total)}$ jiwa — berbeda karena migrasi netonya $${ribuan(masuk - keluar)}$ jiwa.`,
      },
      konteks: `${kabupaten} lahir ${lahir} mati ${mati} masuk ${masuk} keluar ${keluar}`,
      verifikasi: `Diperiksa: penduduk akhir tahun $${ribuan(penduduk)} + ${ribuan(total)} = ${ribuan(penduduk + total)}$ jiwa, sesuai seluruh komponen perubahannya.`,
    };
  },
};

export const GEOGRAFI = [
  skalaPeta,
  kemiringanLereng,
  kepadatanPenduduk,
  petaMajemuk,
  waktuBujurBenarSalah,
  pertumbuhanBenarSalah,
];
