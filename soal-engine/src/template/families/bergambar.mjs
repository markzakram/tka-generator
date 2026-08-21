import { ribuan, desimal, rupiah, NAMA, KOTA } from "../format.mjs";
import {
  segitigaSiku, juringLingkaran, balok, venn, garisBilangan, lingkaranData,
} from "../../gambar/matematika.mjs";
import { rangkaian, gelombang, bidangMiring, tingkatEnergi, rantaiMakanan, pertumbuhanPopulasi } from "../../gambar/ipa.mjs";
import { piramidaPenduduk } from "../../gambar/ips.mjs";
import { petaTataGuna, selSaraf, tuas, mobilitasSosial } from "../../gambar/skema.mjs";

/**
 * Famili soal yang gambarnya menjadi bagian pertanyaan.
 *
 * Berbeda dari famili lain yang gambarnya sekadar membantu membayangkan
 * keadaan, di sini gambar memuat keterangan yang dibutuhkan untuk menjawab —
 * persis seperti soal bergambar pada bank soal asli, yang jumlahnya 41 dari
 * 300 soal.
 *
 * Kuncinya tetap dihitung oleh aturan yang menyusun soalnya, sehingga tetap
 * dapat dibuktikan ulang. Yang berubah hanya cara keterangannya disampaikan:
 * sebagian lewat kalimat, sebagian lewat gambar.
 */

/* ══ Matematika ═══════════════════════════════════════════════════════════ */

/** Teorema Pythagoras pada segitiga siku-siku. */
export const pythagoras = {
  id: "mtk-pythagoras",
  subject: "Matematika",
  materi: "Geometri",
  subMateri: "Teorema Pythagoras",
  kompetensi:
    "Siswa mampu menghitung panjang sisi miring segitiga siku-siku dari kedua sisi tegaknya.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "gambar",
  prasyarat: ["Teorema Pythagoras", "Akar kuadrat"],

  sample(rng) {
    // Tripel Pythagoras dipakai agar sisi miringnya bilangan bulat.
    const dasar = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
    const kali = rng.pick([1, 2, 3, 4, 5]);
    const [a, b, c] = dasar.map((v) => v * kali);
    if (c > 220) return null;

    const nama = rng.pick(NAMA);
    const salah = [a + b, Math.round((a + b) / 2), c - kali, Math.round(Math.sqrt(a * b))];
    if (new Set([...salah, c]).size !== 5) return null;

    return {
      soal:
        `${nama} membuat rangka penopang berbentuk segitiga siku-siku seperti pada gambar. ` +
        `Panjang sisi tegaknya $${a}\\text{ cm}$ dan $${b}\\text{ cm}$. ` +
        `Berapakah panjang sisi miringnya?`,
      gambar: segitigaSiku({
        alas: a, tinggi: b,
        labelAlas: `${a} cm`, labelTinggi: `${b} cm`, labelMiring: "?",
      }),
      jawaban: { teks: `$${c}\\text{ cm}$` },
      distraktor: [
        { teks: `$${salah[0]}\\text{ cm}$`,
          alasan: `Kedua sisi tegaknya dijumlahkan langsung. Pada segitiga siku-siku yang dijumlahkan adalah kuadratnya: $${a}^2 + ${b}^2$, bukan $${a} + ${b}$.` },
        { teks: `$${salah[1]}\\text{ cm}$`,
          alasan: `Ini rata-rata kedua sisi tegaknya. Sisi miring selalu lebih panjang daripada masing-masing sisi tegak, bukan berada di tengah-tengahnya.` },
        { teks: `$${salah[2]}\\text{ cm}$`,
          alasan: `Hasilnya meleset sedikit. Periksa kembali: $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, dan $\\sqrt{${c * c}} = ${c}$.` },
        { teks: `$${salah[3]}\\text{ cm}$`,
          alasan: `Kedua sisinya dikalikan lalu diakar. Yang benar adalah menjumlahkan kuadratnya lebih dahulu, baru diakar.` },
      ],
      pembahasan: {
        konsep:
          "Pada segitiga siku-siku, kuadrat sisi miring sama dengan jumlah kuadrat kedua sisi tegaknya: $c^2 = a^2 + b^2$. Sisi miring selalu berhadapan dengan sudut siku-siku, dan selalu menjadi sisi terpanjang.",
        langkah: [
          `Kenali sisi miringnya dari gambar: sisi yang berhadapan dengan sudut siku-siku.`,
          `Kuadratkan kedua sisi tegak: $${a}^2 = ${a * a}$ dan $${b}^2 = ${b * b}$.`,
          `Jumlahkan: $${a * a} + ${b * b} = ${c * c}$.`,
          `Tarik akarnya: $\\sqrt{${c * c}} = ${c}\\text{ cm}$.`,
        ],
        kesimpulan: `Panjang sisi miringnya $${c}\\text{ cm}$.`,
      },
      konteks: `pythagoras ${a} ${b} ${c}`,
      verifikasi: `Diperiksa balik: $${c}^2 - ${b}^2 = ${c * c - b * b} = ${a}^2$, sesuai sisi tegak yang diketahui.`,
    };
  },
};

/** Luas juring lingkaran dari sudut pusatnya. */
export const luasJuring = {
  id: "mtk-luas-juring",
  subject: "Matematika",
  materi: "Geometri",
  subMateri: "Luas juring lingkaran",
  kompetensi:
    "Siswa mampu menghitung luas juring lingkaran dari sudut pusat dan jari-jarinya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Luas lingkaran", "Perbandingan sudut pusat terhadap 360°"],

  sample(rng) {
    // Jari-jari kelipatan 7 agar pembagian dengan 22/7 jatuh bulat.
    const r = rng.pick([7, 14, 21, 28, 35, 42, 49, 56, 70]);
    const sudut = rng.pick([30, 40, 45, 60, 72, 90, 120, 135, 144, 150, 180, 210, 240, 270, 300]);
    const luasLingkaran = (22 / 7) * r * r;
    const luas = (luasLingkaran * sudut) / 360;
    if (!Number.isInteger(luas)) return null;

    const keliling = 2 * (22 / 7) * r;
    const busurPanjang = (keliling * sudut) / 360;
    const salah = [luasLingkaran, Math.round(busurPanjang), Math.round(luas * 2), Math.round(luas / 2)];
    if (new Set([...salah, luas]).size !== 5) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} memotong sepotong kue berbentuk juring lingkaran seperti pada gambar. ` +
        `Jari-jari kuenya $${r}\\text{ cm}$ dan sudut pusat potongannya $${sudut}^\\circ$. ` +
        `Dengan $\\pi = \\dfrac{22}{7}$, berapakah luas potongan kue tersebut?`,
      gambar: juringLingkaran({ sudut, labelJari: `r = ${r} cm`, labelSudut: `${sudut}°` }),
      jawaban: { teks: `$${ribuan(luas)}\\text{ cm}^2$` },
      distraktor: [
        { teks: `$${ribuan(Math.round(salah[0]))}\\text{ cm}^2$`,
          alasan: `Ini luas lingkaran seluruhnya. Juring hanya sebagian, yaitu $\\dfrac{${sudut}}{360}$ bagian darinya.` },
        { teks: `$${ribuan(salah[1])}\\text{ cm}^2$`,
          alasan: `Ini panjang busurnya, yang satuannya sentimeter — bukan luas yang satuannya sentimeter persegi.` },
        { teks: `$${ribuan(salah[2])}\\text{ cm}^2$`,
          alasan: `Hasilnya dua kali lipat. Kemungkinan jari-jarinya tertukar dengan diameter saat menghitung luas lingkarannya.` },
        { teks: `$${ribuan(salah[3])}\\text{ cm}^2$`,
          alasan: `Hasilnya separuh dari yang benar. Periksa kembali perbandingan sudutnya: $\\dfrac{${sudut}}{360}$.` },
      ],
      pembahasan: {
        konsep:
          "Luas juring adalah bagian dari luas lingkaran, sebanding dengan sudut pusatnya terhadap $360^\\circ$. Karena itu rumusnya $L = \\dfrac{\\alpha}{360} \\times \\pi r^2$.",
        langkah: [
          `Hitung luas lingkaran seluruhnya: $\\dfrac{22}{7} \\times ${r}^2 = ${ribuan(Math.round(luasLingkaran))}\\text{ cm}^2$.`,
          `Tentukan bagian juringnya dari gambar: sudut pusatnya $${sudut}^\\circ$ dari $360^\\circ$.`,
          `Kalikan keduanya: $\\dfrac{${sudut}}{360} \\times ${ribuan(Math.round(luasLingkaran))} = ${ribuan(luas)}\\text{ cm}^2$.`,
        ],
        kesimpulan: `Luas potongan kue itu $${ribuan(luas)}\\text{ cm}^2$.`,
      },
      konteks: `juring r ${r} sudut ${sudut}`,
      verifikasi: `Diperiksa balik: $${ribuan(luas)} \\times \\dfrac{360}{${sudut}} = ${ribuan(Math.round(luasLingkaran))}\\text{ cm}^2$, kembali ke luas lingkaran penuh.`,
    };
  },
};

/** Volume dan luas permukaan balok. */
export const volumeBalok = {
  id: "mtk-volume-balok",
  subject: "Matematika",
  materi: "Geometri",
  subMateri: "Volume dan luas permukaan balok",
  kompetensi:
    "Siswa mampu menghitung volume balok dari panjang, lebar, dan tingginya.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "gambar",
  prasyarat: ["Rumus volume balok", "Membedakan volume dan luas permukaan"],

  sample(rng) {
    const p = rng.int(6, 30);
    const l = rng.int(4, 20);
    const t = rng.int(3, 18);
    if (p === l && l === t) return null;

    const volume = p * l * t;
    const permukaan = 2 * (p * l + p * t + l * t);
    const keliling = 4 * (p + l + t);
    const salah = [permukaan, keliling, p + l + t, 2 * volume];
    if (new Set([...salah, volume]).size !== 5) return null;

    const nama = rng.pick(NAMA);
    const benda = rng.pick(["akuarium", "kotak penyimpanan", "bak penampung", "peti kayu"]);

    return {
      soal:
        `${nama} membuat sebuah ${benda} berbentuk balok seperti pada gambar, dengan panjang ` +
        `$${p}\\text{ cm}$, lebar $${l}\\text{ cm}$, dan tinggi $${t}\\text{ cm}$. ` +
        `Berapakah volume ${benda} tersebut?`,
      gambar: balok({ p, l, t, labelP: `${p} cm`, labelL: `${l} cm`, labelT: `${t} cm` }),
      jawaban: { teks: `$${ribuan(volume)}\\text{ cm}^3$` },
      distraktor: [
        { teks: `$${ribuan(salah[0])}\\text{ cm}^3$`,
          alasan: `Ini luas permukaannya, yang satuannya sentimeter persegi. Volume mengalikan ketiga rusuknya, bukan menjumlahkan luas sisi-sisinya.` },
        { teks: `$${ribuan(salah[1])}\\text{ cm}^3$`,
          alasan: `Ini jumlah panjang seluruh rusuknya, yang satuannya sentimeter.` },
        { teks: `$${ribuan(salah[2])}\\text{ cm}^3$`,
          alasan: `Ketiga ukurannya dijumlahkan, bukan dikalikan. Volume selalu hasil kali tiga ukuran.` },
        { teks: `$${ribuan(salah[3])}\\text{ cm}^3$`,
          alasan: `Hasilnya dua kali lipat. Faktor $2$ dipakai pada rumus luas permukaan, bukan pada volume.` },
      ],
      pembahasan: {
        konsep:
          "Volume balok adalah hasil kali ketiga ukurannya: $V = p \\times l \\times t$. Satuannya sentimeter kubik, karena tiga besaran panjang dikalikan.",
        langkah: [
          `Baca ketiga ukuran dari gambar: panjang $${p}\\text{ cm}$, lebar $${l}\\text{ cm}$, tinggi $${t}\\text{ cm}$.`,
          `Kalikan panjang dan lebar: $${p} \\times ${l} = ${ribuan(p * l)}$.`,
          `Kalikan hasilnya dengan tinggi: $${ribuan(p * l)} \\times ${t} = ${ribuan(volume)}\\text{ cm}^3$.`,
        ],
        kesimpulan: `Volume ${benda} tersebut $${ribuan(volume)}\\text{ cm}^3$.`,
      },
      konteks: `balok ${p} ${l} ${t}`,
      verifikasi: `Diperiksa balik: $${ribuan(volume)} \\div ${t} \\div ${l} = ${p}$, kembali ke panjang semula.`,
    };
  },
};

/** Irisan dua himpunan pada diagram Venn. */
export const himpunanVenn = {
  id: "mtk-himpunan-venn",
  subject: "Matematika",
  materi: "Himpunan",
  subMateri: "Irisan dan gabungan dua himpunan",
  kompetensi:
    "Siswa mampu membaca diagram Venn untuk menentukan banyak anggota irisan, gabungan, dan komplemen.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Membaca diagram Venn", "Rumus gabungan dua himpunan"],

  sample(rng) {
    const hanyaA = rng.int(6, 24);
    const irisan = rng.int(3, 12);
    const hanyaB = rng.int(5, 22);
    const luar = rng.int(2, 10);
    const total = hanyaA + irisan + hanyaB + luar;

    const gabungan = hanyaA + irisan + hanyaB;
    /* `total` sama dengan `gabungan + luar` menurut definisinya, jadi keduanya
       tidak boleh sama-sama dipakai sebagai distraktor — sebelum diperbaiki,
       famili ini tidak menghasilkan satu soal pun karena selalu ada dua
       pilihan yang bernilai sama. */
    const salah = [total, hanyaA + hanyaB, irisan, hanyaA + irisan];
    if (new Set([...salah, gabungan]).size !== 5) return null;

    const kegiatan = rng.pick([
      ["Basket", "Voli"], ["Paduan suara", "Teater"], ["Pramuka", "PMR"],
      ["Robotik", "Fotografi"], ["Futsal", "Badminton"],
    ]);
    const kelas = rng.pick(["X", "XI", "XII"]);

    return {
      soal:
        `Diagram Venn berikut menunjukkan pilihan kegiatan ekstrakurikuler siswa kelas ${kelas}. ` +
        `Berapa banyak siswa yang mengikuti sedikitnya satu di antara ${kegiatan[0]} atau ${kegiatan[1]}?`,
      gambar: venn({ hanyaA, irisan, hanyaB, luar, namaA: kegiatan[0], namaB: kegiatan[1] }),
      jawaban: { teks: `$${gabungan}$ siswa` },
      distraktor: [
        { teks: `$${salah[0]}$ siswa`,
          alasan: `Ini seluruh siswa di kelas itu, termasuk $${luar}$ siswa yang tidak mengikuti keduanya. Yang ditanyakan hanya yang mengikuti sedikitnya satu.` },
        { teks: `$${salah[1]}$ siswa`,
          alasan: `Siswa yang mengikuti keduanya sekaligus, yaitu $${irisan}$ orang, ikut terlewat. Mereka tetap termasuk "sedikitnya satu".` },
        { teks: `$${salah[2]}$ siswa`,
          alasan: `Ini hanya yang mengikuti keduanya sekaligus, yaitu irisannya. Yang ditanyakan gabungannya.` },
        { teks: `$${salah[3]}$ siswa`,
          alasan: `Hanya lingkaran ${kegiatan[0]} yang dihitung. Siswa yang hanya mengikuti ${kegiatan[1]} juga termasuk "sedikitnya satu".` },
      ],
      pembahasan: {
        konsep:
          "Gabungan dua himpunan mencakup semua anggota yang berada di salah satu himpunan, termasuk yang berada di keduanya. Anggota irisan dihitung satu kali, bukan dua kali — itulah sebabnya $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$.",
        langkah: [
          `Baca ketiga bagian di dalam lingkaran: hanya ${kegiatan[0]} $= ${hanyaA}$, keduanya $= ${irisan}$, hanya ${kegiatan[1]} $= ${hanyaB}$.`,
          `Jumlahkan ketiganya: $${hanyaA} + ${irisan} + ${hanyaB} = ${gabungan}$ siswa.`,
          `Abaikan $${luar}$ siswa di luar kedua lingkaran, karena mereka tidak mengikuti satu pun.`,
        ],
        kesimpulan: `Sebanyak $${gabungan}$ siswa mengikuti sedikitnya satu di antara kedua kegiatan itu.`,
      },
      konteks: `venn ${hanyaA} ${irisan} ${hanyaB} ${luar}`,
      verifikasi: `Diperiksa: $${gabungan} + ${luar} = ${total}$, sama dengan seluruh siswa pada diagramnya.`,
    };
  },
};

/* ══ Fisika ═══════════════════════════════════════════════════════════════ */

/** Hambatan pengganti rangkaian seri atau paralel. */
export const hambatanPengganti = {
  id: "fis-hambatan-pengganti",
  subject: "Fisika",
  materi: "Listrik dinamis",
  subMateri: "Hambatan pengganti rangkaian",
  kompetensi:
    "Siswa mampu menghitung hambatan pengganti rangkaian seri maupun paralel, dan membedakan cara menghitung keduanya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Hambatan seri dijumlahkan", "Hambatan paralel dijumlahkan kebalikannya"],

  sample(rng) {
    const seri = rng.bool();
    let R;
    let pengganti;

    if (seri) {
      R = [rng.int(2, 18), rng.int(2, 18), rng.int(2, 18)];
      pengganti = R.reduce((a, b) => a + b, 0);
    } else {
      // Pasangan yang hambatan penggantinya bulat, agar tanpa pecahan.
      const pasang = rng.pick([[6, 3], [12, 4], [10, 15], [20, 5], [8, 8], [12, 6], [30, 20]]);
      R = pasang;
      pengganti = (R[0] * R[1]) / (R[0] + R[1]);
      if (!Number.isInteger(pengganti)) return null;
    }

    const jumlah = R.reduce((a, b) => a + b, 0);
    const salah = seri
      ? [Math.round((R[0] * R[1]) / (R[0] + R[1])), Math.round(jumlah / R.length), R[0], jumlah * 2]
      : [jumlah, Math.round(jumlah / 2), Math.max(...R), Math.min(...R)];
    if (new Set([...salah, pengganti]).size !== 5) return null;

    const tegangan = rng.pick([6, 9, 12, 18, 24]);

    return {
      soal:
        `Perhatikan rangkaian hambatan pada gambar. Ketiganya dirangkai secara ` +
        `${seri ? "seri" : "paralel"} dan dihubungkan dengan sumber tegangan $${tegangan}\\text{ V}$. ` +
        `Berapakah hambatan penggantinya?`,
      gambar: rangkaian({
        jenis: seri ? "seri" : "paralel",
        hambatan: R.map((v, i) => `R${["₁", "₂", "₃"][i]} = ${v} Ω`),
        tegangan: `${tegangan} V`,
      }),
      jawaban: { teks: `$${desimal(pengganti)}\\ \\Omega$` },
      distraktor: salah.map((v, i) => ({
        teks: `$${desimal(v)}\\ \\Omega$`,
        alasan: seri
          ? [
              `Ini hasil rumus paralel, padahal rangkaiannya seri. Pada rangkaian seri hambatannya cukup dijumlahkan.`,
              `Ini rata-rata ketiga hambatannya. Rangkaian seri menjumlahkan, bukan merata-ratakan.`,
              `Ini hanya salah satu hambatannya. Ketiganya dilalui arus yang sama, jadi semuanya ikut menghambat.`,
              `Hasilnya dua kali lipat. Periksa kembali penjumlahannya.`,
            ][i]
          : [
              `Hambatannya dijumlahkan seperti rangkaian seri, padahal rangkaiannya paralel. Pada paralel yang dijumlahkan adalah kebalikannya.`,
              `Ini separuh dari jumlah hambatannya, yang hanya kebetulan benar bila kedua hambatannya sama besar.`,
              `Ini hambatan terbesarnya. Pada rangkaian paralel, hambatan penggantinya justru selalu lebih kecil daripada hambatan terkecil.`,
              `Ini hambatan terkecilnya. Hambatan pengganti paralel selalu lebih kecil lagi daripada itu.`,
            ][i],
      })),
      pembahasan: {
        konsep: seri
          ? "Pada rangkaian seri, arus yang sama melewati setiap hambatan, sehingga hambatannya bertambah: $R_s = R_1 + R_2 + R_3$."
          : "Pada rangkaian paralel, arus terbagi ke tiap cabang sehingga jalannya justru makin lapang. Yang dijumlahkan adalah kebalikannya: $\\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}$, dan hasilnya selalu lebih kecil daripada hambatan terkecilnya.",
        langkah: seri
          ? [
              `Kenali susunannya dari gambar: ketiga hambatan berjajar pada satu jalur, berarti seri.`,
              `Jumlahkan seluruhnya: $${R.join(" + ")} = ${pengganti}\\ \\Omega$.`,
            ]
          : [
              `Kenali susunannya dari gambar: hambatan bercabang di antara dua titik yang sama, berarti paralel.`,
              `Jumlahkan kebalikannya: $\\dfrac{1}{${R[0]}} + \\dfrac{1}{${R[1]}} = \\dfrac{${R[1]} + ${R[0]}}{${R[0] * R[1]}} = \\dfrac{${R[0] + R[1]}}{${R[0] * R[1]}}$.`,
              `Balik hasilnya: $R_p = \\dfrac{${R[0] * R[1]}}{${R[0] + R[1]}} = ${pengganti}\\ \\Omega$.`,
            ],
        kesimpulan: `Hambatan penggantinya $${desimal(pengganti)}\\ \\Omega$.`,
      },
      konteks: `rangkaian ${seri ? "seri" : "paralel"} ${R.join("-")}`,
      verifikasi: seri
        ? `Diperiksa balik: $${pengganti} - ${R.slice(1).join(" - ")} = ${R[0]}\\ \\Omega$, kembali ke hambatan pertama.`
        : `Diperiksa balik: $\\dfrac{1}{${pengganti}} = ${desimal(1 / pengganti, 4)}$, sama dengan $\\dfrac{1}{${R[0]}} + \\dfrac{1}{${R[1]}} = ${desimal(1 / R[0] + 1 / R[1], 4)}$.`,
    };
  },
};

/** Cepat rambat gelombang dari panjang gelombang dan frekuensinya. */
export const cepatRambat = {
  id: "fis-cepat-rambat",
  subject: "Fisika",
  materi: "Gelombang",
  subMateri: "Hubungan cepat rambat, panjang gelombang, dan frekuensi",
  kompetensi:
    "Siswa mampu menghitung cepat rambat gelombang dari panjang gelombang yang terbaca pada gambar dan frekuensinya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Membaca panjang gelombang dari grafik", "Rumus $v = \\lambda f$"],

  sample(rng) {
    const panjangCm = rng.pick([20, 25, 40, 50, 60, 80, 100, 120]);
    const frekuensi = rng.pick([2, 4, 5, 8, 10, 20, 25]);
    const panjangM = panjangCm / 100;
    const cepat = panjangM * frekuensi;
    if (!Number.isInteger(cepat * 100)) return null;

    const jumlahGelombang = rng.pick([2, 3]);
    const amplitudo = rng.pick([3, 4, 5, 6, 8]);
    /* `cepat * 100` sama persis dengan `panjangCm * frekuensi` menurut
       definisinya, jadi keduanya tidak boleh sama-sama menjadi distraktor. */
    const salah = [panjangM / frekuensi, frekuensi / panjangM, cepat * 100, cepat / 2];
    if (new Set([...salah.map((v) => v.toFixed(4)), cepat.toFixed(4)]).size !== 5) return null;

    return {
      soal:
        `Gambar berikut menunjukkan bentuk sebuah gelombang berjalan pada seutas tali. ` +
        `Panjang gelombangnya $${panjangCm}\\text{ cm}$ dan frekuensinya $${frekuensi}\\text{ Hz}$. ` +
        `Berapakah cepat rambat gelombang tersebut?`,
      gambar: gelombang({
        jumlahGelombang,
        labelPanjang: `λ = ${panjangCm} cm`,
        labelAmplitudo: `A = ${amplitudo} cm`,
      }),
      jawaban: { teks: `$${desimal(cepat)}\\text{ m/s}$` },
      distraktor: [
        { teks: `$${desimal(salah[0], 4)}\\text{ m/s}$`,
          alasan: `Panjang gelombang dibagi frekuensi. Yang benar dikalikan: $v = \\lambda f$.` },
        { teks: `$${desimal(salah[1], 4)}\\text{ m/s}$`,
          alasan: `Pembagiannya terbalik. Frekuensi dibagi panjang gelombang tidak menghasilkan satuan kecepatan.` },
        { teks: `$${desimal(salah[2])}\\text{ m/s}$`,
          alasan: `Panjang gelombangnya belum diubah ke meter. $${panjangCm}\\text{ cm} = ${desimal(panjangM, 3)}\\text{ m}$.` },
        { teks: `$${desimal(salah[3])}\\text{ m/s}$`,
          alasan: `Hasilnya separuh dari yang benar. Kemungkinan yang terbaca dari gambar hanya setengah gelombang, padahal $\\lambda$ adalah satu gelombang penuh.` },
      ],
      pembahasan: {
        konsep:
          "Cepat rambat gelombang adalah hasil kali panjang gelombang dan frekuensinya: $v = \\lambda f$. Satuan panjang gelombang harus dalam meter agar hasilnya meter per sekon — langkah inilah yang paling sering terlewat.",
        langkah: [
          `Baca panjang gelombang dari gambar: satu gelombang penuh sepanjang $${panjangCm}\\text{ cm}$.`,
          `Ubah ke meter: $${panjangCm}\\text{ cm} = ${desimal(panjangM, 3)}\\text{ m}$.`,
          `Kalikan dengan frekuensinya: $${desimal(panjangM, 3)} \\times ${frekuensi} = ${desimal(cepat)}\\text{ m/s}$.`,
        ],
        kesimpulan: `Cepat rambat gelombangnya $${desimal(cepat)}\\text{ m/s}$.`,
      },
      konteks: `gelombang ${panjangCm} cm ${frekuensi} Hz`,
      verifikasi: `Diperiksa balik: $${desimal(cepat)} \\div ${frekuensi} = ${desimal(panjangM, 3)}\\text{ m}$, sesuai panjang gelombang pada gambar.`,
    };
  },
};

/* ══ Kimia ════════════════════════════════════════════════════════════════ */

/** Membaca bagan tingkat energi reaksi. */
export const termokimia = {
  id: "kim-termokimia",
  subject: "Kimia",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Termokimia",
  subMateri: "Membaca bagan tingkat energi",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang jenis reaksi dan tanda perubahan entalpi berdasarkan bagan tingkat energinya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Reaksi eksoterm dan endoterm", "Tanda ΔH"],

  sample(rng) {
    const eksoterm = rng.bool();
    const dH = rng.kelipatan(40, 480, 20);
    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} mengamati bagan tingkat energi sebuah reaksi seperti pada gambar, ` +
        `dengan selisih energi antara pereaksi dan hasil reaksi sebesar $${ribuan(dH)}\\text{ kJ}$. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      gambar: tingkatEnergi({
        eksoterm,
        labelAwal: "pereaksi",
        labelAkhir: "hasil reaksi",
        labelPerubahan: `ΔH = ${eksoterm ? "-" : "+"}${ribuan(dH)} kJ`,
      }),
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Reaksi tersebut tergolong reaksi ${eksoterm ? "eksoterm" : "endoterm"}.`,
          benar: true,
          alasan: `Benar. Pada bagan itu, energi hasil reaksi ${eksoterm ? "lebih rendah" : "lebih tinggi"} daripada energi pereaksinya, yang menandakan reaksi ${eksoterm ? "melepas" : "menyerap"} kalor.`,
        },
        {
          teks: `Perubahan entalpinya bernilai $${eksoterm ? "-" : "+"}${ribuan(dH)}\\text{ kJ}$.`,
          benar: true,
          alasan: `Benar. Reaksi ${eksoterm ? "eksoterm melepas kalor sehingga ΔH bertanda negatif" : "endoterm menyerap kalor sehingga ΔH bertanda positif"}.`,
        },
        {
          teks: `Selama reaksi berlangsung, lingkungan di sekitar wadah akan terasa ${eksoterm ? "lebih dingin" : "lebih panas"}.`,
          benar: false,
          alasan: `Salah. Reaksi ${eksoterm ? "eksoterm melepas kalor ke lingkungan, sehingga wadahnya justru terasa lebih panas" : "endoterm menyerap kalor dari lingkungan, sehingga wadahnya justru terasa lebih dingin"}.`,
        },
      ],
      pembahasan: {
        konsep:
          "Bagan tingkat energi dibaca dari ketinggian garis pereaksi dibanding garis hasil reaksi. Bila hasil reaksi lebih rendah, energi terlepas ke lingkungan — reaksi eksoterm, ΔH negatif, dan lingkungan terasa panas. Bila lebih tinggi, sebaliknya.",
        langkah: [
          `Bandingkan kedua garis mendatar pada gambar: hasil reaksi berada ${eksoterm ? "di bawah" : "di atas"} pereaksi.`,
          `Simpulkan jenis reaksinya: ${eksoterm ? "eksoterm" : "endoterm"}.`,
          `Tentukan tanda perubahan entalpinya: ${eksoterm ? "negatif karena kalor keluar dari sistem" : "positif karena kalor masuk ke sistem"}.`,
          `Terjemahkan ke pengamatan sehari-hari: wadahnya terasa ${eksoterm ? "panas" : "dingin"}.`,
        ],
        kesimpulan: `Reaksi itu ${eksoterm ? "eksoterm dengan ΔH negatif, dan wadahnya terasa panas" : "endoterm dengan ΔH positif, dan wadahnya terasa dingin"}.`,
      },
      konteks: `termokimia ${eksoterm ? "ekso" : "endo"} ${dH}`,
      verifikasi: `Diperiksa: arah panah perubahan entalpi pada gambar menunjuk ${eksoterm ? "ke bawah" : "ke atas"}, sesuai tanda ΔH yang dinyatakan.`,
    };
  },
};

/* ══ Biologi ══════════════════════════════════════════════════════════════ */

/* Keragaman famili ini dibatasi banyaknya rantai yang ditulis di sini, bukan
   rentang angka — sama seperti famili berbasis kurasi lainnya. Menambah paket
   berarti menambah rantai, bukan melonggarkan parameter. */
const RANTAI = [
  { mata: [["Padi", "produsen"], ["Belalang", "konsumen I"], ["Katak", "konsumen II"], ["Ular", "konsumen III"]] },
  { mata: [["Fitoplankton", "produsen"], ["Zooplankton", "konsumen I"], ["Ikan kecil", "konsumen II"], ["Ikan besar", "konsumen III"]] },
  { mata: [["Rumput", "produsen"], ["Kelinci", "konsumen I"], ["Ular", "konsumen II"], ["Elang", "konsumen III"]] },
  { mata: [["Daun jati", "produsen"], ["Ulat", "konsumen I"], ["Burung kecil", "konsumen II"], ["Musang", "konsumen III"]] },
  { mata: [["Alga", "produsen"], ["Siput", "konsumen I"], ["Bebek", "konsumen II"], ["Musang air", "konsumen III"]] },
  { mata: [["Rumput laut", "produsen"], ["Bulu babi", "konsumen I"], ["Ikan kakap", "konsumen II"], ["Hiu karang", "konsumen III"]] },
  { mata: [["Sawi", "produsen"], ["Ulat daun", "konsumen I"], ["Laba-laba", "konsumen II"], ["Burung gereja", "konsumen III"]] },
  { mata: [["Tebu", "produsen"], ["Wereng", "konsumen I"], ["Capung", "konsumen II"], ["Cecak", "konsumen III"]] },
  { mata: [["Lumut", "produsen"], ["Keong", "konsumen I"], ["Ikan gabus", "konsumen II"], ["Bangau", "konsumen III"]] },
  { mata: [["Jagung", "produsen"], ["Tikus sawah", "konsumen I"], ["Ular sawah", "konsumen II"], ["Elang bondol", "konsumen III"]] },
  { mata: [["Serasah daun", "produsen"], ["Cacing tanah", "konsumen I"], ["Ayam hutan", "konsumen II"], ["Musang", "konsumen III"]] },
  { mata: [["Nektar bunga", "produsen"], ["Lebah", "konsumen I"], ["Burung layang-layang", "konsumen II"], ["Alap-alap", "konsumen III"]] },
];

/** Membaca peran tiap makhluk pada rantai makanan. */
export const rantaiEnergi = {
  id: "bio-rantai-energi",
  subject: "Biologi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Ekologi",
  subMateri: "Aliran energi pada rantai makanan",
  kompetensi:
    "Siswa mampu menentukan peran tiap makhluk hidup pada rantai makanan dan menjelaskan arah aliran energinya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  /* Peran tiap makhluk melekat pada data rantainya, bukan dihitung. */
  berbasisKurasi: false,
  prasyarat: ["Produsen dan tingkatan konsumen", "Arah aliran energi"],

  sample(rng) {
    const r = rng.pick(RANTAI);
    const [p, k1, k2, k3] = r.mata;

    return {
      soal:
        `Perhatikan rantai makanan pada gambar berikut. ` +
        `Pilihlah semua pernyataan yang benar mengenai rantai makanan tersebut! ` +
        `Jawaban benar lebih dari satu.`,
      gambar: rantaiMakanan({ mata: r.mata.map(([nama, peran]) => ({ nama, peran })) }),
      pernyataan: [
        { teks: `${p[0]} berperan sebagai produsen karena mampu menyusun makanannya sendiri.`,
          benar: true,
          alasan: `Benar. Produsen berada di awal rantai dan tidak memangsa makhluk lain.` },
        { teks: `${k2[0]} berperan sebagai konsumen tingkat II.`,
          benar: true,
          alasan: `Benar. Ia memangsa ${k1[0]} yang merupakan konsumen tingkat I.` },
        { teks: `Energi mengalir dari ${p[0]} menuju ${k3[0]}, bukan sebaliknya.`,
          benar: true,
          alasan: `Benar. Anak panah pada rantai makanan menunjukkan arah perpindahan energi, yaitu dari yang dimakan ke yang memakan.` },
        { teks: `${k3[0]} berperan sebagai produsen pada rantai makanan tersebut.`,
          benar: false,
          alasan: `Salah. ${k3[0]} berada di ujung rantai dan memangsa makhluk lain, sehingga ia konsumen tingkat III — bukan produsen.` },
        { teks: `Energi yang sampai ke ${k3[0]} sama besar dengan energi yang tersimpan pada ${p[0]}.`,
          benar: false,
          alasan: `Salah. Pada setiap perpindahan tingkat, sebagian besar energi terlepas sebagai panas dan untuk aktivitas hidup. Hanya sekitar sepersepuluhnya yang berpindah ke tingkat berikutnya.` },
      ],
      pembahasan: {
        konsep:
          "Rantai makanan menggambarkan arah perpindahan energi, bukan sekadar siapa memakan siapa. Anak panah selalu mengarah dari yang dimakan ke yang memakan, dan pada setiap tingkat sebagian besar energinya hilang sebagai panas.",
        langkah: [
          `Baca urutan pada gambar: ${r.mata.map((m) => m[0]).join(" → ")}.`,
          `Tetapkan perannya: ${p[0]} produsen, ${k1[0]} konsumen I, ${k2[0]} konsumen II, ${k3[0]} konsumen III.`,
          `Ingat arah anak panahnya — dari yang dimakan menuju yang memakan.`,
          `Ingat pula bahwa energi menyusut di tiap tingkat, sehingga yang sampai ke ujung jauh lebih kecil.`,
        ],
        kesimpulan: `Tiga pernyataan benar. Dua yang salah keliru pada peran ${k3[0]} dan pada anggapan bahwa energi berpindah utuh.`,
      },
      konteks: `rantai ${r.mata.map((m) => m[0]).join("-")}`,
      verifikasi: `Diperiksa: urutan peran pada gambar sama dengan urutan yang dinyatakan pernyataan, dan keduanya diambil dari data rantai yang sama.`,
    };
  },
};

/* ══ Geografi ═════════════════════════════════════════════════════════════ */

/** Membaca piramida penduduk. */
export const bacaPiramida = {
  id: "geo-baca-piramida",
  subject: "Geografi",
  materi: "Dinamika kependudukan",
  subMateri: "Membaca piramida penduduk",
  kompetensi:
    "Siswa mampu menghitung rasio ketergantungan dari piramida penduduk yang disajikan.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "gambar",
  prasyarat: ["Kelompok usia produktif dan nonproduktif", "Rumus rasio ketergantungan"],

  sample(rng) {
    // Angka dipilih agar rasionya jatuh bulat.
    const produktif = rng.kelipatan(200, 900, 50);
    const rasio = rng.pick([40, 45, 50, 55, 60, 65]);
    const nonProduktif = (produktif * rasio) / 100;
    if (!Number.isInteger(nonProduktif)) return null;

    const muda = Math.round(nonProduktif * 0.72);
    const tua = nonProduktif - muda;
    if (tua < 10) return null;

    const kabupaten = `Kabupaten ${rng.pick(KOTA)}`;
    const salah = [
      Math.round((produktif / nonProduktif) * 100),
      Math.round((muda / produktif) * 100),
      Math.round((nonProduktif / (produktif + nonProduktif)) * 100),
      rasio + 10,
    ];
    if (new Set([...salah, rasio]).size !== 5) return null;

    // Piramida digambar dari angka yang sama dengan yang dihitung.
    const kelompok = [
      { usia: "65+", pria: Math.round(tua / 2), wanita: tua - Math.round(tua / 2) },
      { usia: "45-64", pria: Math.round(produktif * 0.19), wanita: Math.round(produktif * 0.2) },
      { usia: "25-44", pria: Math.round(produktif * 0.3), wanita: Math.round(produktif * 0.31) },
      { usia: "15-24", pria: Math.round(produktif * 0.16), wanita: Math.round(produktif * 0.15) },
      { usia: "0-14", pria: Math.round(muda / 2), wanita: muda - Math.round(muda / 2) },
    ];

    return {
      soal:
        `Piramida penduduk ${kabupaten} disajikan pada gambar berikut, dengan satuan ribu jiwa. ` +
        `Penduduk usia $0-14$ tahun berjumlah $${ribuan(muda)}$ ribu jiwa, usia $15-64$ tahun ` +
        `$${ribuan(produktif)}$ ribu jiwa, dan usia $65$ tahun ke atas $${ribuan(tua)}$ ribu jiwa. ` +
        `Berapakah rasio ketergantungan ${kabupaten}?`,
      gambar: piramidaPenduduk({ kelompok }),
      jawaban: { teks: `$${rasio}$` },
      distraktor: [
        { teks: `$${salah[0]}$`,
          alasan: `Pembagiannya terbalik. Rasio ketergantungan membagi penduduk nonproduktif dengan penduduk produktif, bukan sebaliknya.` },
        { teks: `$${salah[1]}$`,
          alasan: `Hanya kelompok usia muda yang dihitung. Penduduk usia $65$ tahun ke atas juga termasuk nonproduktif.` },
        { teks: `$${salah[2]}$`,
          alasan: `Penyebutnya memakai seluruh penduduk. Rumus rasio ketergantungan hanya memakai penduduk usia produktif sebagai penyebut.` },
        { teks: `$${salah[3]}$`,
          alasan: `Hasilnya meleset. Periksa kembali: $\\dfrac{${ribuan(muda)} + ${ribuan(tua)}}{${ribuan(produktif)}} \\times 100 = ${rasio}$.` },
      ],
      pembahasan: {
        konsep:
          "Rasio ketergantungan menunjukkan berapa banyak penduduk nonproduktif yang ditanggung setiap seratus penduduk produktif. Nonproduktif mencakup DUA kelompok sekaligus: usia di bawah 15 tahun dan usia 65 tahun ke atas.",
        langkah: [
          `Kumpulkan penduduk nonproduktif: $${ribuan(muda)} + ${ribuan(tua)} = ${ribuan(nonProduktif)}$ ribu jiwa.`,
          `Catat penduduk produktifnya: $${ribuan(produktif)}$ ribu jiwa.`,
          `Bagi lalu kalikan seratus: $\\dfrac{${ribuan(nonProduktif)}}{${ribuan(produktif)}} \\times 100 = ${rasio}$.`,
          `Tafsirkan hasilnya: setiap $100$ penduduk produktif menanggung sekitar $${rasio}$ penduduk nonproduktif.`,
        ],
        kesimpulan: `Rasio ketergantungan ${kabupaten} adalah $${rasio}$.`,
      },
      konteks: `piramida ${muda} ${produktif} ${tua}`,
      verifikasi: `Diperiksa balik: $${rasio} \\times ${ribuan(produktif)} \\div 100 = ${ribuan(nonProduktif)}$ ribu jiwa, sesuai jumlah penduduk nonproduktif.`,
    };
  },
};

/* ══ Pengganti soal berfoto ═══════════════════════════════════════════════ */
/**
 * Empat famili berikut menggantikan soal yang pada bank aslinya bergantung
 * pada FOTO — citra satelit, peta tematik dari situs pemerintah, ilustrasi sel
 * dari kamus biologi, dan foto alat peraga. Semuanya milik pihak lain dan tidak
 * dapat dibangkitkan mesin, jadi soalnya dirancang ulang agar cukup dengan
 * bagan skematik.
 *
 * Perubahannya nyata dan disebut apa adanya di `src/gambar/skema.mjs`: membaca
 * bagan tidak sama dengan membaca citra. Yang dipertahankan adalah pokok
 * bahasannya dan bahwa jawabannya tetap diambil dari gambar.
 */

/* ── Geografi: membaca peta tata guna lahan ──────────────────────────────── */
export const bacaTataGuna = {
  id: "geo-baca-tata-guna",
  subject: "Geografi",
  materi: "Penggunaan lahan",
  subMateri: "Membaca peta tata guna lahan",
  kompetensi:
    "Siswa mampu membaca luas tiap zona pada peta tata guna lahan melalui legendanya, lalu menghitung bagian wilayah yang memenuhi syarat tertentu.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Membaca legenda peta", "Persentase"],

  sample(rng) {
    const kecamatan = rng.pick(KOTA);
    /* Luas dipilih kelipatan 100 hektare agar angkanya wajar untuk sebuah
       kecamatan dan pembagiannya tidak berujung pada pecahan berekor. */
    const permukiman = rng.kelipatan(600, 2_000, 100);
    const sawah = rng.kelipatan(1_200, 3_500, 100);
    const hutan = rng.kelipatan(800, 3_000, 100);
    const industri = rng.kelipatan(200, 900, 100);
    const total = permukiman + sawah + hutan + industri;

    /* Yang ditanyakan adalah bagian TERBANGUN — permukiman ditambah industri.
       Angkanya harus berbeda dari tiap zona satu per satu, sebab kalau sama,
       ada dua pilihan yang sama-sama benar. */
    const terbangun = permukiman + industri;
    const nilai = [permukiman, sawah, hutan, industri, terbangun];
    if (new Set(nilai).size !== nilai.length) return null;
    if (terbangun === total - terbangun) return null;

    const zona = [
      { tanda: "A", nama: "Permukiman", luas: permukiman, arsir: 45 },
      { tanda: "B", nama: "Sawah", luas: sawah, arsir: -45 },
      { tanda: "C", nama: "Hutan", luas: hutan, arsir: 90 },
      { tanda: "D", nama: "Industri", luas: industri, arsir: 0 },
    ];

    return {
      soal:
        `Perhatikan peta tata guna lahan berikut ini. ` +
        `Berdasarkan legenda peta tersebut, berapa hektare luas lahan TERBANGUN ` +
        `— yaitu permukiman dan industri — di wilayah itu?`,
      gambar: petaTataGuna({ zona, judul: `Peta tata guna lahan Kecamatan ${kecamatan}` }),
      jawaban: { teks: `${ribuan(terbangun)} hektare` },
      distraktor: [
        { teks: `${ribuan(permukiman)} hektare`,
          alasan: `Keliru. Hanya zona A yang dihitung. Kawasan industri pada zona D juga termasuk lahan terbangun.` },
        { teks: `${ribuan(total - terbangun)} hektare`,
          alasan: `Keliru. Yang dijumlahkan justru sawah dan hutan, yaitu lahan yang BUKAN terbangun.` },
        { teks: `${ribuan(total)} hektare`,
          alasan: `Keliru. Angka itu adalah luas seluruh wilayah, tanpa memilah zonanya sama sekali.` },
        { teks: `${ribuan(permukiman + sawah)} hektare`,
          alasan: `Keliru. Sawah ikut dihitung sebagai lahan terbangun, padahal sawah adalah lahan pertanian yang tidak terbangun.` },
      ],
      pembahasan: {
        konsep:
          "Lahan terbangun adalah lahan yang tertutup bangunan — permukiman, industri, perdagangan, dan sarana umum. Sawah dan hutan bukan lahan terbangun meskipun keduanya dimanfaatkan manusia. Luas tiap zona tidak dibaca dari besar petaknya, melainkan dari angka pada legendanya.",
        langkah: [
          `Baca legenda: zona A permukiman $${ribuan(permukiman)}$ ha, zona D industri $${ribuan(industri)}$ ha.`,
          `Kedua zona itulah yang tergolong lahan terbangun; sawah dan hutan tidak.`,
          `Jumlahkan keduanya: $${ribuan(permukiman)} + ${ribuan(industri)} = ${ribuan(terbangun)}$ hektare.`,
        ],
        kesimpulan: `Luas lahan terbangun di wilayah itu adalah $${ribuan(terbangun)}$ hektare.`,
      },
      konteks: `geo-tataguna ${kecamatan} ${permukiman}-${sawah}-${hutan}-${industri}`,
      verifikasi: `Dapat dijumlahkan ulang dari legendanya: $${ribuan(permukiman)} + ${ribuan(industri)} = ${ribuan(terbangun)}$ hektare.`,
    };
  },
};

/* ── Biologi: membaca bagan sel saraf ────────────────────────────────────── */
export const bacaSelSaraf = {
  id: "bio-baca-sel-saraf",
  subject: "Biologi",
  materi: "Sistem saraf",
  subMateri: "Bagian sel saraf dan jalannya impuls",
  kompetensi:
    "Siswa mampu mengenali bagian sel saraf pada bagan serta menjelaskan peranannya dalam perambatan impuls.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Struktur sel saraf", "Perambatan impuls"],

  sample(rng) {
    const soalBagian = rng.pick([
      {
        tanda: "dendrit",
        tanya: "Bagian yang bertanda tebal pada bagan tersebut berfungsi untuk ....",
        benar: "menerima rangsang dan meneruskannya menuju badan sel",
        salah: [
          { teks: "meneruskan impuls dari badan sel menuju sel saraf lain",
            alasan: "Keliru. Itu tugas akson, bukan dendrit. Perhatikan panah arah impuls pada bagan: ia berjalan menuju kanan, meninggalkan badan sel melalui akson." },
          { teks: "mempercepat perambatan impuls dengan cara melompat",
            alasan: "Keliru. Yang mempercepat perambatan adalah nodus Ranvier, yaitu celah di antara ruas selubung mielin." },
          { teks: "mengatur seluruh kegiatan sel saraf",
            alasan: "Keliru. Pengaturan kegiatan sel berpusat pada inti di dalam badan sel, bukan pada cabang penerima rangsang." },
          { teks: "melepaskan zat penghantar ke sel saraf berikutnya",
            alasan: "Keliru. Zat penghantar dilepaskan di terminal akson, yaitu ujung percabangan di sebelah kanan bagan." },
        ],
      },
      {
        tanda: "nodus Ranvier",
        tanya: "Bagian yang bertanda tebal pada bagan tersebut berperan ....",
        benar: "mempercepat perambatan impuls karena impuls melompat antarcelah",
        salah: [
          { teks: "memperlambat perambatan impuls agar rangsang tidak berlebihan",
            alasan: "Keliru. Arahnya justru sebaliknya. Adanya celah membuat impuls melompat dari satu celah ke celah berikutnya, sehingga rambatannya lebih cepat." },
          { teks: "menerima rangsang dari lingkungan di sekitar sel",
            alasan: "Keliru. Penerimaan rangsang dilakukan dendrit, yaitu cabang-cabang pendek di sebelah kiri bagan." },
          { teks: "membungkus akson agar impuls tidak bocor ke jaringan sekitar",
            alasan: "Keliru. Itu peran selubung mielin. Nodus Ranvier justru celah DI ANTARA ruas selubung itu." },
          { teks: "menghubungkan sel saraf dengan pembuluh darah di sekitarnya",
            alasan: "Keliru. Sel saraf tidak terhubung ke pembuluh darah melalui bagian ini; yang ada di ujungnya adalah terminal akson." },
        ],
      },
      {
        tanda: "terminal akson",
        tanya: "Bagian yang bertanda tebal pada bagan tersebut berfungsi untuk ....",
        benar: "melepaskan zat penghantar menuju sel saraf berikutnya",
        salah: [
          { teks: "menerima rangsang dari sel saraf sebelumnya",
            alasan: "Keliru. Penerimaan rangsang terjadi di dendrit, yaitu ujung yang berlawanan. Perhatikan panah arah impuls pada bagan." },
          { teks: "menghasilkan selubung mielin yang membungkus akson",
            alasan: "Keliru. Selubung mielin membungkus batang akson, dan tidak dihasilkan oleh ujung percabangannya." },
          { teks: "menyimpan cadangan makanan bagi sel saraf",
            alasan: "Keliru. Tidak ada bagian sel saraf yang berperan demikian; kebutuhan energinya dipenuhi badan sel." },
          { teks: "mengatur kecepatan perambatan impuls sepanjang akson",
            alasan: "Keliru. Kecepatan rambat ditentukan selubung mielin beserta celah nodus Ranvier, bukan ujung percabangannya." },
        ],
      },
      {
        tanda: "badan sel",
        tanya: "Bagian yang bertanda tebal pada bagan tersebut berperan ....",
        benar: "mengolah rangsang yang masuk sebelum diteruskan sepanjang akson",
        salah: [
          { teks: "menerima rangsang langsung dari lingkungan luar tubuh",
            alasan: "Keliru. Rangsang diterima lebih dahulu oleh dendrit, dan baru sesudah itu sampai ke bagian ini. Perhatikan arah panah impuls pada bagan." },
          { teks: "melompatkan impuls dari satu celah ke celah berikutnya",
            alasan: "Keliru. Pelompatan impuls terjadi di sepanjang akson, pada celah nodus Ranvier di antara ruas selubung mielin." },
          { teks: "melepaskan zat penghantar ke sel saraf berikutnya",
            alasan: "Keliru. Pelepasan zat penghantar terjadi di terminal akson, yaitu ujung percabangan paling kanan pada bagan." },
          { teks: "membungkus akson agar impuls tidak bocor ke jaringan sekitar",
            alasan: "Keliru. Itu peran selubung mielin, yaitu ruas-ruas yang membungkus batang akson." },
        ],
      },
      {
        tanda: "selubung mielin",
        tanya: "Bagian yang bertanda tebal pada bagan tersebut berfungsi untuk ....",
        benar: "membungkus akson sehingga impuls tidak bocor ke jaringan sekitarnya",
        salah: [
          { teks: "menerima rangsang dan meneruskannya menuju badan sel",
            alasan: "Keliru. Itu tugas dendrit, yaitu cabang-cabang pendek di sebelah kiri bagan." },
          { teks: "menghasilkan impuls saraf yang akan dirambatkan",
            alasan: "Keliru. Impuls tidak dihasilkan oleh pembungkusnya; ia datang dari rangsang yang diterima dendrit." },
          { teks: "menghubungkan dua sel saraf yang berdekatan",
            alasan: "Keliru. Penghubung antarsel saraf adalah terminal akson beserta celah sinapsisnya, bukan pembungkus akson." },
          { teks: "mengatur seluruh kegiatan sel saraf",
            alasan: "Keliru. Pengaturan kegiatan sel berpusat pada inti di dalam badan sel." },
        ],
      },
    ]);

    return {
      soal: `Perhatikan bagan sel saraf berikut ini. ${soalBagian.tanya}`,
      gambar: selSaraf({ tandaiBagian: soalBagian.tanda }),
      jawaban: { teks: kapitalAwal(soalBagian.benar) },
      distraktor: soalBagian.salah.map((s) => ({ teks: kapitalAwal(s.teks), alasan: s.alasan })),
      pembahasan: {
        konsep:
          "Impuls saraf berjalan satu arah: diterima dendrit, diolah badan sel, diteruskan sepanjang akson, lalu dilepaskan di terminal akson. Selubung mielin membungkus akson, sedangkan celah di antara ruas selubung itu — nodus Ranvier — membuat impuls melompat sehingga rambatannya jauh lebih cepat.",
        langkah: [
          `Tentukan lebih dahulu bagian mana yang ditandai pada bagan: ${soalBagian.tanda}.`,
          `Perhatikan letaknya terhadap arah panah impuls, yang berjalan dari kiri ke kanan.`,
          `Cocokkan letak itu dengan peranannya dalam perjalanan impuls.`,
          `Sisihkan pilihan yang menguraikan peran bagian lain pada bagan yang sama.`,
        ],
        kesimpulan: `Bagian yang ditandai adalah ${soalBagian.tanda}, yang berfungsi ${soalBagian.benar}.`,
      },
      konteks: `bio-saraf ${soalBagian.tanda}`,
      verifikasi: `Dapat diperiksa pada gambarnya: label "${soalBagian.tanda}" adalah satu-satunya yang dicetak tebal dan berwarna berbeda.`,
    };
  },
};

/* ── Fisika: tuas ────────────────────────────────────────────────────────── */
export const gayaTuas = {
  id: "fis-tuas",
  subject: "Fisika",
  materi: "Pesawat sederhana",
  subMateri: "Tuas dan keuntungan mekanis",
  kompetensi:
    "Siswa mampu menghitung gaya kuasa pada tuas berdasarkan panjang kedua lengan yang terbaca pada gambar.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Momen gaya", "Kesetimbangan"],

  sample(rng) {
    const lenganBeban = rng.kelipatan(20, 60, 10);
    const kelipatan = rng.pick([2, 3, 4, 5]);
    const lenganKuasa = lenganBeban * kelipatan;
    const beban = rng.kelipatan(300, 1_800, 100);
    const kuasa = (beban * lenganBeban) / lenganKuasa;
    if (!Number.isInteger(kuasa)) return null;

    /* Distraktor harus berbeda dari kuncinya. Gaya kuasa dikali dua kebetulan
       sama dengan bebannya setiap kali kelipatan lengannya tepat dua. */
    const salah = [beban, beban * kelipatan, kuasa * 2, beban - kuasa];
    if (salah.includes(kuasa) || new Set(salah).size !== salah.length) return null;

    return {
      soal:
        `Perhatikan gambar tuas berikut ini. ` +
        `Beban seberat $${ribuan(beban)}\\text{ N}$ hendak diangkat dalam keadaan setimbang. ` +
        `Berapa besar gaya kuasa yang diperlukan?`,
      gambar: tuas({
        lenganBeban, lenganKuasa,
        labelBeban: `w = ${ribuan(beban)} N`,
        labelKuasa: "F = ?",
      }),
      jawaban: { teks: `$${ribuan(kuasa)}\\text{ N}$` },
      distraktor: [
        { teks: `$${ribuan(beban)}\\text{ N}$`,
          alasan: `Keliru. Ini besar bebannya sendiri. Gaya kuasa sama dengan beban hanya bila kedua lengannya sama panjang, sedangkan pada gambar lengan kuasa $${kelipatan}$ kali lebih panjang.` },
        { teks: `$${ribuan(beban * kelipatan)}\\text{ N}$`,
          alasan: `Keliru. Beban justru dikalikan, bukan dibagi. Lengan kuasa yang lebih panjang MERINGANKAN, sehingga gaya yang diperlukan lebih kecil daripada bebannya.` },
        { teks: `$${ribuan(kuasa * 2)}\\text{ N}$`,
          alasan: `Keliru. Perbandingan lengannya terbaca dua kali lipat, padahal pada gambar lengan kuasa $${kelipatan}$ kali lengan beban.` },
        { teks: `$${ribuan(beban - kuasa)}\\text{ N}$`,
          alasan: `Keliru. Beban dikurangi hasilnya, seolah gaya kuasa adalah sisa beban. Hubungan keduanya perkalian momen, bukan pengurangan.` },
      ],
      pembahasan: {
        konsep:
          "Tuas setimbang bila momen di kedua sisi titik tumpu sama besar: $w \\times l_b = F \\times l_k$. Karena itu lengan kuasa yang lebih panjang membuat gaya yang diperlukan lebih kecil — itulah gunanya tuas.",
        langkah: [
          `Baca kedua lengan pada gambar: lengan beban $${lenganBeban}\\text{ cm}$, lengan kuasa $${lenganKuasa}\\text{ cm}$.`,
          `Tulis syarat setimbangnya: $w \\times l_b = F \\times l_k$.`,
          `Masukkan angkanya: $${ribuan(beban)} \\times ${lenganBeban} = F \\times ${lenganKuasa}$.`,
          `Selesaikan: $F = \\dfrac{${ribuan(beban)} \\times ${lenganBeban}}{${lenganKuasa}} = ${ribuan(kuasa)}\\text{ N}$.`,
        ],
        kesimpulan: `Gaya kuasa yang diperlukan adalah $${ribuan(kuasa)}\\text{ N}$.`,
      },
      konteks: `tuas ${beban} ${lenganBeban} ${lenganKuasa}`,
      verifikasi: `Diperiksa balik: $${ribuan(kuasa)} \\times ${lenganKuasa} = ${ribuan(kuasa * lenganKuasa)}$ dan $${ribuan(beban)} \\times ${lenganBeban} = ${ribuan(beban * lenganBeban)}$ — momennya sama besar.`,
    };
  },
};

/* ── Sosiologi: membaca bagan mobilitas sosial ───────────────────────────── */
export const bacaMobilitas = {
  id: "sos-baca-mobilitas",
  subject: "Sosiologi",
  materi: "Mobilitas sosial",
  subMateri: "Membaca bagan mobilitas sosial",
  kompetensi:
    "Siswa mampu menentukan jenis mobilitas sosial seseorang dari arah perpindahannya pada bagan lapisan sosial.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Jenis mobilitas sosial", "Lapisan sosial"],

  sample(rng) {
    const kasus = [
      { jenis: "naik", dari: 2, ke: 0, keterangan: "anak petani menjadi dokter" },
      { jenis: "naik", dari: 1, ke: 0, keterangan: "guru diangkat menjadi kepala dinas" },
      { jenis: "turun", dari: 0, ke: 2, keterangan: "pengusaha bangkrut dan menjadi buruh" },
      { jenis: "turun", dari: 0, ke: 1, keterangan: "direktur turun jabatan menjadi staf" },
      { jenis: "mendatar", dari: 1, ke: 1, keterangan: "guru pindah ke sekolah lain" },
      { jenis: "mendatar", dari: 2, ke: 2, keterangan: "buruh pindah ke pabrik lain" },
      { jenis: "naik", dari: 2, ke: 1, keterangan: "buruh lulus kuliah dan menjadi penyelia" },
      { jenis: "turun", dari: 1, ke: 2, keterangan: "pedagang gulung tikar dan menjadi kuli" },
      { jenis: "mendatar", dari: 0, ke: 0, keterangan: "notaris pindah ke kota lain" },
      { jenis: "naik", dari: 1, ke: 0, keterangan: "perawat menjadi kepala rumah sakit" },
    ];
    const dipilih = rng.shuffle(kasus).slice(0, 2);
    // Kedua kasus harus berbeda jenisnya, agar yang ditanyakan tidak rancu.
    if (dipilih[0].jenis === dipilih[1].jenis) return null;

    const nama = rng.shuffle(NAMA).slice(0, 2);
    const perpindahan = dipilih.map((k, i) => ({ ...k, nama: nama[i] }));
    const sasaran = perpindahan[0];

    const uraian = {
      naik: "mobilitas sosial vertikal naik",
      turun: "mobilitas sosial vertikal turun",
      mendatar: "mobilitas sosial horizontal",
    };
    const alasanKunci = {
      naik: "Panahnya mengarah ke lapisan yang lebih tinggi.",
      turun: "Panahnya mengarah ke lapisan yang lebih rendah.",
      mendatar: "Panahnya mendatar, tetap pada lapisan yang sama.",
    };

    const lain = ["naik", "turun", "mendatar"].filter((j) => j !== sasaran.jenis);

    return {
      soal:
        `Perhatikan bagan mobilitas sosial berikut ini. ` +
        `Perpindahan yang dialami ${sasaran.nama} pada bagan tersebut tergolong ....`,
      gambar: mobilitasSosial({ perpindahan }),
      jawaban: { teks: kapitalAwal(uraian[sasaran.jenis]) },
      distraktor: [
        ...lain.map((j) => ({
          teks: kapitalAwal(uraian[j]),
          alasan: `Keliru. ${alasanKunci[sasaran.jenis]} Yang disebut pilihan ini justru perpindahan yang ${j === "mendatar" ? "tidak berganti lapisan" : `mengarah ke lapisan lebih ${j === "naik" ? "tinggi" : "rendah"}`}.`,
        })),
        {
          teks: "Mobilitas sosial antargenerasi turun",
          alasan: `Keliru. Antargenerasi menyangkut perbandingan kedudukan anak dengan orang tuanya, sedangkan bagan ini hanya menggambarkan perpindahan seorang saja.`,
        },
        {
          teks: "Bukan mobilitas sosial, melainkan perubahan sosial",
          alasan: `Keliru. Perubahan sosial menyangkut berubahnya susunan masyarakat secara keseluruhan, bukan berpindahnya seseorang dari satu lapisan ke lapisan lain.`,
        },
      ].slice(0, 4),
      pembahasan: {
        konsep:
          "Mobilitas sosial vertikal berarti berpindah ke lapisan yang berbeda — naik bila ke lapisan lebih tinggi, turun bila ke lapisan lebih rendah. Mobilitas horizontal berarti berpindah kedudukan tanpa berganti lapisan. Pada bagan, yang menentukan bukan jauhnya panah, melainkan arahnya.",
        langkah: [
          `Cari panah milik ${sasaran.nama} pada bagan.`,
          `Perhatikan lapisan pangkalnya dan lapisan ujungnya.`,
          `${alasanKunci[sasaran.jenis]}`,
          `Karena itu perpindahannya tergolong ${uraian[sasaran.jenis]}.`,
        ],
        kesimpulan: `Perpindahan ${sasaran.nama} tergolong ${uraian[sasaran.jenis]}.`,
      },
      konteks: `sos-mobilitas ${sasaran.jenis} ${sasaran.keterangan}`,
      verifikasi: `Dapat diperiksa pada gambarnya: panah ${sasaran.nama} berpangkal di lapisan ke-${sasaran.dari + 1} dan berujung di lapisan ke-${sasaran.ke + 1}.`,
    };
  },
};

/** Huruf pertama menjadi kapital, untuk memulai kalimat pilihan jawaban. */
function kapitalAwal(s) {
  return String(s).charAt(0).toUpperCase() + String(s).slice(1);
}

export const BERGAMBAR = [
  pythagoras,
  luasJuring,
  volumeBalok,
  himpunanVenn,
  hambatanPengganti,
  cepatRambat,
  termokimia,
  rantaiEnergi,
  bacaPiramida,
  bacaTataGuna,
  bacaSelSaraf,
  gayaTuas,
  bacaMobilitas,
];
