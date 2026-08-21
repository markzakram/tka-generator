import { ribuan, desimal, pecahan, NAMA } from "../format.mjs";
import { punnett } from "../../gambar/ipa.mjs";

/**
 * Famili Biologi — 30 soal per paket: 12 pilihan ganda, 11 majemuk, 7 Benar/Salah.
 *
 * Porsi jawaban majemuknya paling besar di seluruh cetak biru, jadi famili
 * bertipe itu dibuat dua buah dengan ruang parameter yang lebar.
 *
 * Yang dikerjakan mesin aturan adalah genetika kuantitatif: persilangan
 * monohibrid dan dihibrid, serta frekuensi alel dalam populasi. Bagian biologi
 * yang menuntut hafalan struktur, nama organ, atau proses metabolik tidak
 * dibuat di sini karena tidak bisa dirumuskan.
 */

const SIFAT = [
  { organisme: "tanaman ercis", dominan: "batang tinggi", resesif: "batang pendek", huruf: "T" },
  { organisme: "tanaman mawar", dominan: "bunga merah", resesif: "bunga putih", huruf: "M" },
  { organisme: "tanaman jagung", dominan: "biji bulat", resesif: "biji keriput", huruf: "B" },
  { organisme: "kelinci", dominan: "bulu hitam", resesif: "bulu putih", huruf: "H" },
  { organisme: "tanaman padi", dominan: "bulir panjang", resesif: "bulir pendek", huruf: "P" },
  { organisme: "marmot", dominan: "bulu kasar", resesif: "bulu halus", huruf: "K" },
  { organisme: "tanaman kacang", dominan: "polong hijau", resesif: "polong kuning", huruf: "J" },
  { organisme: "lalat buah", dominan: "sayap panjang", resesif: "sayap pendek", huruf: "S" },
];

/* ── Persilangan monohibrid ──────────────────────────────────────────────── */
export const monohibrid = {
  id: "bio-monohibrid",
  subject: "Biologi",
  materi: "Pewarisan sifat",
  subMateri: "Persilangan monohibrid dan rasio keturunannya",
  kompetensi:
    "Siswa mampu menentukan jumlah keturunan bergenotipe atau berfenotipe tertentu pada persilangan monohibrid dengan menggunakan rasio Mendel.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Diagram Punnett", "Rasio fenotipe 3 : 1 pada F2"],

  sample(rng) {
    const s = rng.pick(SIFAT);
    /* Bilangan pembagi 4 agar seluruh bagian rasio Mendel jatuh bulat, dengan
       rentang lebar supaya famili ini sanggup memasok sepuluh paket. */
    const total = rng.kelipatan(80, 2000, 4);
    const H = s.huruf;
    const h = H.toLowerCase();

    /* Hanya persilangan sesama heterozigot yang dipakai.
       Pada Hh x hh, bagian resesifnya tepat separuh — sehingga distraktor
       "separuh keturunan" berimpit dengan kunci dan soalnya punya dua jawaban
       benar. Pada HH x hh tidak ada keturunan resesif sama sekali. Keduanya
       membuat famili ini tidak menghasilkan satu soal pun sebelum diperbaiki. */
    const p1 = `${H}${h}`;
    const p2 = `${H}${h}`;

    const berFenotipeResesif = total / 4;
    const berFenotipeDominan = (total * 3) / 4;
    const heterozigot = total / 2;
    if (!Number.isInteger(berFenotipeResesif)) return null;

    /* Homozigot dominan dan homozigot resesif sama-sama seperempat, jadi ia
       tidak dipakai sebagai distraktor. Penggantinya seperdelapan, yang lahir
       dari mengira rasio dihibrid berlaku di sini. */
    const seperdelapan = total / 8;
    if (!Number.isInteger(seperdelapan)) return null;

    const kandidat = [berFenotipeDominan, heterozigot, seperdelapan, total];
    if (kandidat.some((v) => Math.abs(v - berFenotipeResesif) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(4))).size !== 4) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} menyilangkan dua ${s.organisme} yang sama-sama bergenotipe $${p1}$. ` +
        `Sifat ${s.dominan} $(${H})$ dominan penuh terhadap ${s.resesif} $(${h})$. ` +
        `Bila keturunannya berjumlah $${ribuan(total)}$ individu, ` +
        `berapa banyak keturunan yang ${s.resesif}?`,
      /* Diagram Punnett memperlihatkan keempat kombinasi gametnya. Ia tidak
         membocorkan jawaban: jumlah keturunannya tetap harus dihitung dari
         bagian rasio dikali jumlah total yang tertulis di soal. */
      gambar: punnett({
        gametInduk1: [H, h],
        gametInduk2: [H, h],
        isiKotak: [
          [`${H}${H}`, `${H}${h}`],
          [`${H}${h}`, `${h}${h}`],
        ],
      }),
      jawaban: { teks: `$${ribuan(berFenotipeResesif)}$ individu` },
      distraktor: [
        {
          teks: `$${ribuan(berFenotipeDominan)}$ individu`,
          alasan: `Ini jumlah keturunan yang ${s.dominan}, bukan yang ${s.resesif}. Perbandingan fenotipenya $3 : 1$, jadi yang ${s.resesif} justru bagian terkecilnya.`,
        },
        {
          teks: `$${ribuan(heterozigot)}$ individu`,
          alasan: `Ini jumlah keturunan bergenotipe heterozigot $(${H}${h})$, yaitu bagian $\\dfrac{2}{4}$. Individu heterozigot berfenotipe ${s.dominan} karena $${H}$ dominan penuh, jadi bukan yang ditanyakan.`,
        },
        {
          teks: `$${ribuan(seperdelapan)}$ individu`,
          alasan: `Bagian $\\dfrac{1}{8}$ tidak muncul pada persilangan monohibrid. Diagram Punnett $${p1} \\times ${p2}$ hanya punya empat kotak, sehingga bagian terkecilnya $\\dfrac{1}{4}$.`,
        },
        {
          teks: `$${ribuan(total)}$ individu`,
          alasan: `Ini seluruh keturunannya. Yang ${s.resesif} hanya yang bergenotipe $${h}${h}$, yaitu satu dari empat kotak Punnett.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada persilangan monohibrid, perbandingan keturunan dapat dibaca langsung dari diagram Punnett. Yang sering tertukar adalah rasio genotipe dan rasio fenotipe: individu heterozigot punya genotipe berbeda dari homozigot dominan, tetapi fenotipenya sama karena sifat dominan menutupi resesif.",
        langkah: [
          `Susun diagram Punnett untuk $${p1} \\times ${p2}$, menghasilkan $${H}${H}$, $${H}${h}$, $${H}${h}$, dan $${h}${h}$.`,
          `Baca perbandingan fenotipenya: ${s.dominan} berbanding ${s.resesif} $= 3 : 1$, karena hanya $${h}${h}$ yang ${s.resesif}.`,
          `Hitung bagian yang ${s.resesif}: $\\dfrac{1}{4} \\times ${ribuan(total)} = ${ribuan(berFenotipeResesif)}$ individu.`,
        ],
        kesimpulan: `Keturunan yang ${s.resesif} berjumlah $${ribuan(berFenotipeResesif)}$ individu dari total $${ribuan(total)}$ individu.`,
      },
      konteks: `${s.organisme} monohibrid ${p1} total ${total}`,
      verifikasi: `Diperiksa: $${ribuan(berFenotipeResesif)} + ${ribuan(berFenotipeDominan)} = ${ribuan(total)}$ individu, sesuai jumlah keturunan seluruhnya.`,
    };
  },
};

/* ── Persilangan dihibrid ────────────────────────────────────────────────── */
export const dihibrid = {
  id: "bio-dihibrid",
  subject: "Biologi",
  materi: "Pewarisan sifat",
  subMateri: "Persilangan dihibrid dan rasio 9 : 3 : 3 : 1",
  kompetensi:
    "Siswa mampu menentukan jumlah keturunan berfenotipe tertentu pada persilangan dihibrid sesama heterozigot.",
  levelKognitif: "C3",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  prasyarat: ["Hukum pemisahan bebas Mendel", "Rasio dihibrid 9 : 3 : 3 : 1"],

  sample(rng) {
    const a = rng.pick(SIFAT);
    let b = rng.pick(SIFAT);
    if (a.huruf === b.huruf) return null;

    /* Kelipatan 16 agar seluruh bagian rasio $9 : 3 : 3 : 1$ jatuh bulat.
       Rentangnya lebar karena keunikan soal ini diukur dari angkanya, dan
       jumlah keturunan adalah satu-satunya angka yang muncul di batang soal. */
    const total = rng.kelipatan(160, 6400, 16);
    const bagian = { 9: (total * 9) / 16, 3: (total * 3) / 16, 1: total / 16 };
    if (!Number.isInteger(bagian[9]) || !Number.isInteger(bagian[1])) return null;

    const A = a.huruf;
    const B = b.huruf;
    // Huruf kecilnya diberi nama tersendiri; `a` dan `b` sudah dipakai untuk
    // objek sifatnya, dan memakainya sebagai huruf akan menghasilkan "[object Object]".
    const ak = A.toLowerCase();
    const bk = B.toLowerCase();
    const P = `${A}${ak}${B}${bk}`;

    // Yang ditanyakan: keduanya resesif, bagian 1/16.
    const kandidat = [bagian[9], bagian[3], total / 4, total / 2];
    if (kandidat.some((v) => Math.abs(v - bagian[1]) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(4))).size !== 4) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} menyilangkan dua ${a.organisme} yang sama-sama bergenotipe $${P}$. ` +
        `Sifat ${a.dominan} $(${A})$ dominan terhadap ${a.resesif} $(${A.toLowerCase()})$, ` +
        `dan sifat ${b.dominan} $(${B})$ dominan terhadap ${b.resesif} $(${B.toLowerCase()})$. ` +
        `Kedua sifat itu diwariskan secara bebas. Bila keturunannya berjumlah $${ribuan(total)}$ individu, ` +
        `berapa banyak keturunan yang ${a.resesif} sekaligus ${b.resesif}?`,
      /* Papan Punnett 4 x 4 memperlihatkan keenam belas kombinasi gamet.
         Justru inilah yang membuat rasio 9 : 3 : 3 : 1 terlihat, bukan dihafal. */
      gambar: punnett({
        gametInduk1: [`${A}${B}`, `${A}${bk}`, `${ak}${B}`, `${ak}${bk}`],
        gametInduk2: [`${A}${B}`, `${A}${bk}`, `${ak}${B}`, `${ak}${bk}`],
        isiKotak: [
          [`${A}${A}${B}${B}`, `${A}${A}${B}${bk}`, `${A}${ak}${B}${B}`, `${A}${ak}${B}${bk}`],
          [`${A}${A}${B}${bk}`, `${A}${A}${bk}${bk}`, `${A}${ak}${B}${bk}`, `${A}${ak}${bk}${bk}`],
          [`${A}${ak}${B}${B}`, `${A}${ak}${B}${bk}`, `${ak}${ak}${B}${B}`, `${ak}${ak}${B}${bk}`],
          [`${A}${ak}${B}${bk}`, `${A}${ak}${bk}${bk}`, `${ak}${ak}${B}${bk}`, `${ak}${ak}${bk}${bk}`],
        ],
      }),
      jawaban: { teks: `$${ribuan(bagian[1])}$ individu` },
      distraktor: [
        {
          teks: `$${ribuan(bagian[9])}$ individu`,
          alasan: `Ini bagian $\\dfrac{9}{16}$, yaitu keturunan yang ${a.dominan} sekaligus ${b.dominan} — kebalikan dari yang ditanyakan.`,
        },
        {
          teks: `$${ribuan(bagian[3])}$ individu`,
          alasan: `Ini bagian $\\dfrac{3}{16}$, yaitu keturunan yang dominan pada satu sifat dan resesif pada sifat lainnya. Yang ditanyakan resesif pada kedua sifat sekaligus.`,
        },
        {
          teks: `$${ribuan(total / 4)}$ individu`,
          alasan: `Bagian $\\dfrac{1}{4}$ berlaku untuk persilangan monohibrid. Pada dihibrid, peluangnya $\\dfrac{1}{4} \\times \\dfrac{1}{4} = \\dfrac{1}{16}$ karena kedua sifat harus sama-sama resesif.`,
        },
        {
          teks: `$${ribuan(total / 2)}$ individu`,
          alasan: `Separuh keturunan jauh terlalu banyak. Genotipe resesif rangkap $${A.toLowerCase()}${A.toLowerCase()}${B.toLowerCase()}${B.toLowerCase()}$ hanya muncul pada satu dari enam belas kotak Punnett.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada persilangan dihibrid sesama heterozigot, kedua sifat diwariskan secara bebas sehingga peluangnya dikalikan. Perbandingan fenotipe keturunannya $9 : 3 : 3 : 1$ — dan bagian terkecil, yaitu $\\dfrac{1}{16}$, adalah individu yang resesif pada kedua sifat.",
        langkah: [
          `Tentukan peluang resesif untuk sifat pertama: dari $${A}${A.toLowerCase()} \\times ${A}${A.toLowerCase()}$ diperoleh $\\dfrac{1}{4}$ bergenotipe $${A.toLowerCase()}${A.toLowerCase()}$.`,
          `Tentukan peluang resesif untuk sifat kedua: dari $${B}${B.toLowerCase()} \\times ${B}${B.toLowerCase()}$ diperoleh $\\dfrac{1}{4}$ bergenotipe $${B.toLowerCase()}${B.toLowerCase()}$.`,
          `Kalikan keduanya karena diwariskan bebas: $\\dfrac{1}{4} \\times \\dfrac{1}{4} = \\dfrac{1}{16}$.`,
          `Hitung jumlahnya: $\\dfrac{1}{16} \\times ${ribuan(total)} = ${ribuan(bagian[1])}$ individu.`,
        ],
        kesimpulan: `Keturunan yang ${a.resesif} sekaligus ${b.resesif} berjumlah $${ribuan(bagian[1])}$ individu.`,
      },
      konteks: `dihibrid ${a.organisme} ${A} dan ${B} total ${total}`,
      verifikasi: `Diperiksa: $${ribuan(bagian[9])} + ${ribuan(bagian[3])} + ${ribuan(bagian[3])} + ${ribuan(bagian[1])} = ${ribuan(total)}$ individu, sesuai perbandingan $9 : 3 : 3 : 1$.`,
    };
  },
};

/* ── Hardy-Weinberg ──────────────────────────────────────────────────────── */
export const hardyWeinberg = {
  id: "bio-hardy-weinberg",
  subject: "Biologi",
  materi: "Evolusi",
  subMateri: "Frekuensi alel dalam populasi",
  kompetensi:
    "Siswa mampu menghitung frekuensi alel dan frekuensi genotipe dalam populasi seimbang dengan hukum Hardy-Weinberg.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  prasyarat: ["Hukum Hardy-Weinberg $p^2 + 2pq + q^2 = 1$", "Akar kuadrat pecahan desimal"],

  sample(rng) {
    /* Frekuensi alel disimpan sebagai bilangan bulat persen, dan seluruh
       hitungannya dilakukan dalam bilangan bulat.
       Dengan pecahan desimal, $0{,}3 \times 0{,}3$ menghasilkan
       $0{,}08999999999999998$ — bukan $0{,}09$ — sehingga pemeriksaan bilangan
       bulat selalu gagal dan famili ini tidak menghasilkan satu soal pun. */
    const qPersen = rng.pick([10, 20, 25, 30, 40, 50, 60, 70, 75, 80]);
    const pPersen = 100 - qPersen;
    const populasi = rng.kelipatan(1_000, 40_000, 1_000);

    // Pembagi 10.000 karena kedua frekuensi masing-masing berskala perseratus.
    const resesif = (populasi * qPersen * qPersen) / 10_000;
    const heterozigot = (populasi * 2 * pPersen * qPersen) / 10_000;
    const homDominan = (populasi * pPersen * pPersen) / 10_000;
    if (!Number.isInteger(resesif) || !Number.isInteger(heterozigot) || !Number.isInteger(homDominan)) {
      return null;
    }
    if (resesif === 0 || heterozigot === 0) return null;

    const q = qPersen / 100;
    const p = pPersen / 100;
    const qq = (qPersen * qPersen) / 10_000;
    const pp = (pPersen * pPersen) / 10_000;
    const pq2 = (2 * pPersen * qPersen) / 10_000;

    const kandidat = [resesif, homDominan, populasi * q, heterozigot / 2];
    if (kandidat.some((v) => Math.abs(v - heterozigot) < 1e-9)) return null;
    if (new Set(kandidat.map((v) => v.toFixed(4))).size !== 4) return null;

    const sifat = rng.pick([
      { nama: "albino", alel: "a" },
      { nama: "buta warna", alel: "c" },
      { nama: "kemampuan menggulung lidah yang tidak dimiliki", alel: "r" },
      { nama: "golongan darah rhesus negatif", alel: "d" },
      { nama: "rambut lurus", alel: "s" },
    ]);
    const desa = `Desa ${rng.pick(["Sukamaju", "Mekarsari", "Tirtayasa", "Cempaka", "Rejosari", "Wanareja", "Karangsari"])}`;

    return {
      soal:
        `Dari $${ribuan(populasi)}$ penduduk ${desa}, tercatat $${ribuan(resesif)}$ orang bersifat ${sifat.nama}, ` +
        `yaitu sifat resesif yang muncul hanya pada genotipe homozigot $(${sifat.alel}${sifat.alel})$. ` +
        `Populasi tersebut dianggap memenuhi kesetimbangan Hardy-Weinberg. ` +
        `Berapa banyak penduduk yang bergenotipe heterozigot?`,
      jawaban: { teks: `$${ribuan(heterozigot)}$ orang` },
      distraktor: [
        {
          teks: `$${ribuan(homDominan)}$ orang`,
          alasan: `Ini jumlah penduduk homozigot dominan, yaitu bagian $p^2 = ${desimal(pp, 3)}$. Yang ditanyakan bagian $2pq$.`,
        },
        {
          teks: `$${ribuan(populasi * q)}$ orang`,
          alasan: `Yang dihitung frekuensi alelnya $(q = ${desimal(q, 2)})$, bukan frekuensi genotipenya. Frekuensi alel menghitung alel, bukan individu.`,
        },
        {
          teks: `$${ribuan(populasi * pq2 * 0.5)}$ orang`,
          alasan: `Faktor $2$ pada $2pq$ terlewat. Genotipe heterozigot dapat terbentuk dari dua arah — alel dominan dari induk pertama atau dari induk kedua — sehingga peluangnya $2pq$, bukan $pq$.`,
        },
        {
          teks: `$${ribuan(resesif)}$ orang`,
          alasan: `Ini jumlah yang bersifat ${sifat.nama}, yaitu yang sudah diketahui di soal. Yang ditanyakan penduduk heterozigot, yang justru tidak menampakkan sifat itu.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada populasi yang setimbang, frekuensi genotipe mengikuti $p^2 + 2pq + q^2 = 1$, dengan $p + q = 1$. Sifat resesif hanya tampak pada genotipe homozigot resesif, sehingga bagiannya sama dengan $q^2$ — dari situlah $q$ dapat dicari dengan menarik akar.",
        langkah: [
          `Hitung frekuensi genotipe homozigot resesif: $q^2 = \\dfrac{${ribuan(resesif)}}{${ribuan(populasi)}} = ${desimal(qq, 3)}$.`,
          `Tarik akarnya untuk mendapat frekuensi alel resesif: $q = \\sqrt{${desimal(qq, 3)}} = ${desimal(q, 2)}$.`,
          `Hitung frekuensi alel dominan: $p = 1 - ${desimal(q, 2)} = ${desimal(p, 2)}$.`,
          `Hitung frekuensi genotipe heterozigot: $2pq = 2 \\times ${desimal(p, 2)} \\times ${desimal(q, 2)} = ${desimal(pq2, 3)}$.`,
          `Kalikan dengan jumlah penduduk: $${desimal(pq2, 3)} \\times ${ribuan(populasi)} = ${ribuan(heterozigot)}$ orang.`,
        ],
        kesimpulan: `Penduduk bergenotipe heterozigot berjumlah $${ribuan(heterozigot)}$ orang. Mereka tidak bersifat ${sifat.nama}, tetapi membawa alelnya.`,
      },
      konteks: `populasi ${populasi} ${sifat.nama} sebanyak ${resesif}`,
      verifikasi: `Diperiksa: $${ribuan(homDominan)} + ${ribuan(heterozigot)} + ${ribuan(resesif)} = ${ribuan(populasi)}$ orang, sesuai $p^2 + 2pq + q^2 = 1$.`,
    };
  },
};

/* ── Genetika: jawaban majemuk ───────────────────────────────────────────── */
export const genetikaMajemuk = {
  id: "bio-genetika-majemuk",
  subject: "Biologi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Pewarisan sifat",
  subMateri: "Rasio genotipe dan fenotipe persilangan monohibrid",
  kompetensi:
    "Siswa mampu membedakan rasio genotipe dan rasio fenotipe pada persilangan monohibrid, serta menghitung jumlah keturunan tiap kelompok.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Diagram Punnett", "Perbedaan genotipe dan fenotipe"],

  sample(rng) {
    const s = rng.pick(SIFAT);
    const total = rng.kelipatan(80, 3000, 4);
    const H = s.huruf;
    const h = H.toLowerCase();

    const homDom = total / 4;
    const het = total / 2;
    const res = total / 4;
    const fenDom = homDom + het;
    if (!Number.isInteger(homDom)) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} menyilangkan dua ${s.organisme} yang sama-sama bergenotipe $${H}${h}$. ` +
        `Sifat ${s.dominan} $(${H})$ dominan penuh terhadap ${s.resesif} $(${h})$, ` +
        `dan keturunannya berjumlah $${ribuan(total)}$ individu. ` +
        `Pilihlah semua pernyataan yang benar! Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Perbandingan genotipe keturunannya adalah $${H}${H} : ${H}${h} : ${h}${h} = 1 : 2 : 1$.`,
          benar: true,
          alasan: `Benar. Diagram Punnett $${H}${h} \\times ${H}${h}$ menghasilkan satu $${H}${H}$, dua $${H}${h}$, dan satu $${h}${h}$.`,
        },
        {
          teks: `Keturunan yang ${s.dominan} berjumlah $${ribuan(fenDom)}$ individu.`,
          benar: true,
          alasan: `Benar. Genotipe $${H}${H}$ dan $${H}${h}$ sama-sama berfenotipe ${s.dominan}, yaitu $${ribuan(homDom)} + ${ribuan(het)} = ${ribuan(fenDom)}$ individu.`,
        },
        {
          teks: `Keturunan bergenotipe heterozigot berjumlah $${ribuan(het)}$ individu.`,
          benar: true,
          alasan: `Benar. Bagian heterozigot $\\dfrac{2}{4} \\times ${ribuan(total)} = ${ribuan(het)}$ individu.`,
        },
        {
          teks: `Perbandingan fenotipe keturunannya juga $1 : 2 : 1$, sama dengan perbandingan genotipenya.`,
          benar: false,
          alasan: `Salah. Perbandingan fenotipenya $3 : 1$, karena $${H}${H}$ dan $${H}${h}$ tidak dapat dibedakan dari penampakannya — keduanya ${s.dominan}.`,
        },
        {
          teks: `Keturunan yang ${s.resesif} berjumlah $${ribuan(het)}$ individu.`,
          benar: false,
          alasan: `Salah. Yang ${s.resesif} hanya bergenotipe $${h}${h}$, yaitu $\\dfrac{1}{4} \\times ${ribuan(total)} = ${ribuan(res)}$ individu — bukan $${ribuan(het)}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Rasio genotipe dan rasio fenotipe adalah dua hal berbeda. Genotipe menghitung susunan alelnya, sedangkan fenotipe menghitung penampakannya. Karena sifat dominan menutupi resesif, dua genotipe berbeda bisa berpenampakan sama — di situlah kedua rasio itu berpisah.",
        langkah: [
          `Susun diagram Punnett $${H}${h} \\times ${H}${h}$, menghasilkan $${H}${H}$, $${H}${h}$, $${H}${h}$, dan $${h}${h}$.`,
          `Baca rasio genotipenya: $${H}${H} : ${H}${h} : ${h}${h} = 1 : 2 : 1$.`,
          `Baca rasio fenotipenya: ${s.dominan} berbanding ${s.resesif} $= 3 : 1$, karena $${H}${H}$ dan $${H}${h}$ berpenampakan sama.`,
          `Hitung jumlah tiap kelompok: homozigot dominan $${ribuan(homDom)}$, heterozigot $${ribuan(het)}$, homozigot resesif $${ribuan(res)}$ individu.`,
          `Jumlahkan yang berfenotipe dominan: $${ribuan(homDom)} + ${ribuan(het)} = ${ribuan(fenDom)}$ individu.`,
        ],
        kesimpulan: `Tiga pernyataan benar: rasio genotipe, jumlah yang ${s.dominan}, dan jumlah heterozigot. Dua pernyataan salah karena menyamakan rasio fenotipe dengan rasio genotipe, dan karena menghitung yang ${s.resesif} sebagai bagian heterozigot.`,
      },
      konteks: `monohibrid ${s.organisme} heterozigot total ${total}`,
      verifikasi: `Diperiksa: $${ribuan(homDom)} + ${ribuan(het)} + ${ribuan(res)} = ${ribuan(total)}$ individu, sesuai seluruh keturunan.`,
    };
  },
};

/* ── Golongan darah: jawaban majemuk ─────────────────────────────────────── */
export const golonganDarahMajemuk = {
  id: "bio-golongan-darah-majemuk",
  subject: "Biologi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Pewarisan sifat",
  subMateri: "Alel ganda pada golongan darah sistem ABO",
  kompetensi:
    "Siswa mampu menentukan kemungkinan golongan darah keturunan dari genotipe kedua orang tuanya pada sistem alel ganda.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "kasus",
  prasyarat: ["Alel ganda $I^A$, $I^B$, dan $I^O$", "Sifat kodominan $I^A$ dan $I^B$"],

  sample(rng) {
    const A = "I^A";
    const B = "I^B";
    const O = "I^O";

    /* Pasangan genotipe dipilih agar keturunannya selalu memuat lebih dari satu
       golongan, sehingga soalnya punya daya beda. */
    const kasus = rng.pick([
      {
        ayah: `${A}${O}`, ibu: `${B}${O}`,
        gametAyah: ["A", "O"], gametIbu: ["B", "O"],
        label: "keduanya heterozigot pembawa alel O",
      },
      {
        ayah: `${A}${B}`, ibu: `${A}${O}`,
        gametAyah: ["A", "B"], gametIbu: ["A", "O"],
        label: "ayah bergolongan AB",
      },
      {
        ayah: `${A}${B}`, ibu: `${B}${O}`,
        gametAyah: ["A", "B"], gametIbu: ["B", "O"],
        label: "ayah bergolongan AB",
      },
      {
        ayah: `${A}${O}`, ibu: `${A}${O}`,
        gametAyah: ["A", "O"], gametIbu: ["A", "O"],
        label: "keduanya bergolongan A heterozigot",
      },
      {
        ayah: `${A}${B}`, ibu: `${A}${B}`,
        gametAyah: ["A", "B"], gametIbu: ["A", "B"],
        label: "keduanya bergolongan AB",
      },
    ]);

    /** Golongan darah dari sepasang alel. */
    const golongan = (x, y) => {
      const set = [x, y].sort().join("");
      if (set === "AA" || set === "AO") return "A";
      if (set === "BB" || set === "BO") return "B";
      if (set === "AB") return "AB";
      return "O";
    };

    const hasil = [];
    for (const x of kasus.gametAyah) for (const y of kasus.gametIbu) hasil.push(golongan(x, y));
    const mungkin = [...new Set(hasil)].sort();
    const takMungkin = ["A", "B", "AB", "O"].filter((g) => !mungkin.includes(g));
    if (!takMungkin.length || mungkin.length < 2) return null;

    const hitung = (g) => hasil.filter((h) => h === g).length;
    const gTerbanyak = mungkin.reduce((a, b) => (hitung(a) >= hitung(b) ? a : b));
    const peluangTerbanyak = pecahan(hitung(gTerbanyak), 4);

    const ayahGol = golongan(...kasus.gametAyah);
    const ibuGol = golongan(...kasus.gametIbu);

    /* Pada setiap pasangan yang lolos penyaringan di atas, selalu ada golongan
       yang berbeda dari kedua orang tuanya — itulah yang membuat pernyataan
       keempat bernilai salah. Sifat ini diperiksa, bukan diandaikan. */
    const bedaDariOrangTua = mungkin.filter((g) => g !== ayahGol && g !== ibuGol);
    if (!bedaDariOrangTua.length) return null;

    /* Jumlah anak yang diamati bukan hiasan. Tanpa satu pun angka di batang
       soal, penyaring duplikasi tidak punya apa pun untuk membedakan dua soal
       yang genotipe orang tuanya sama — famili ini cuma menghasilkan dua soal
       untuk seluruh paket sebelum angka ini ditambahkan. Sekaligus, harapan
       jumlah keturunan memang bagian dari materi genetika. */
    const anakDiamati = rng.kelipatan(80, 2000, 4);
    const harapanTerbanyak = (anakDiamati * hitung(gTerbanyak)) / 4;
    if (!Number.isInteger(harapanTerbanyak)) return null;

    return {
      soal:
        `Seorang ayah bergenotipe $${kasus.ayah}$ menikah dengan seorang ibu bergenotipe $${kasus.ibu}$ ` +
        `(${kasus.label}). Pada sistem golongan darah ABO, alel $${A}$ dan $${B}$ bersifat kodominan ` +
        `dan keduanya dominan terhadap $${O}$. Sebuah penelitian mendata $${ribuan(anakDiamati)}$ anak ` +
        `dari banyak pasangan yang genotipenya sama seperti mereka. ` +
        `Pilihlah semua pernyataan yang benar! Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Anak-anak mereka mungkin bergolongan darah ${mungkin.join(", ")}.`,
          benar: true,
          alasan: `Benar. Dari kombinasi gamet $${kasus.gametAyah.join("$ dan $")}$ dengan $${kasus.gametIbu.join("$ dan $")}$, golongan yang muncul adalah ${mungkin.join(", ")}.`,
        },
        {
          teks: `Tidak mungkin lahir anak bergolongan darah ${takMungkin.join(" maupun ")}.`,
          benar: true,
          alasan: `Benar. Golongan ${takMungkin.join(" dan ")} menuntut kombinasi alel yang tidak dapat dihasilkan kedua orang tua ini.`,
        },
        {
          teks: `Dari $${ribuan(anakDiamati)}$ anak yang didata, diperkirakan $${ribuan(harapanTerbanyak)}$ anak bergolongan darah ${gTerbanyak}.`,
          benar: true,
          alasan: `Benar. Peluang golongan ${gTerbanyak} adalah $${peluangTerbanyak}$, sehingga harapannya $${peluangTerbanyak} \\times ${ribuan(anakDiamati)} = ${ribuan(harapanTerbanyak)}$ anak.`,
        },
        {
          teks: `Seluruh anak mereka pasti bergolongan darah sama dengan salah satu orang tuanya.`,
          benar: false,
          alasan: `Salah. Golongan ${bedaDariOrangTua.join(" dan ")} juga mungkin muncul, padahal orang tuanya bergolongan ${ayahGol} dan ${ibuGol}. Yang diwariskan adalah alel, bukan golongan darahnya — dan pasangan alel yang diterima anak bisa berbeda dari pasangan milik kedua orang tuanya.`,
        },
        {
          teks: `Semua anak mereka pasti membawa alel $${O}$.`,
          benar: false,
          alasan: `Salah. Alel $${O}$ hanya diwariskan bila orang tuanya memang membawanya, dan bahkan pada kasus itu tidak semua anak menerimanya. ${kasus.ayah.includes(O) || kasus.ibu.includes(O) ? "Sebagian anak menerima alel lain dari kedua orang tuanya." : "Kedua orang tua di sini bahkan tidak membawa alel $I^O$ sama sekali."}`,
        },
      ],
      pembahasan: {
        konsep:
          "Golongan darah ABO ditentukan tiga alel: $I^A$, $I^B$, dan $I^O$. Alel $I^A$ dan $I^B$ bersifat kodominan sehingga keduanya sama-sama muncul sebagai golongan AB, sedangkan $I^O$ resesif terhadap keduanya. Karena itu satu golongan darah bisa berasal dari lebih dari satu genotipe.",
        langkah: [
          `Tentukan gamet ayah $${kasus.ayah}$: $${kasus.gametAyah.join("$ dan $")}$.`,
          `Tentukan gamet ibu $${kasus.ibu}$: $${kasus.gametIbu.join("$ dan $")}$.`,
          `Susun keempat kombinasinya, lalu terjemahkan tiap pasangan alel menjadi golongan darah.`,
          `Kumpulkan golongan yang muncul: ${mungkin.join(", ")}; sedangkan ${takMungkin.join(" dan ")} tidak mungkin muncul.`,
          `Hitung peluang tiap golongan dari banyaknya kotak yang menghasilkannya, misalnya golongan ${gTerbanyak} sebanyak $${hitung(gTerbanyak)}$ dari $4$ kotak.`,
        ],
        kesimpulan: `Anak-anak mereka mungkin bergolongan ${mungkin.join(", ")}, dan tidak mungkin bergolongan ${takMungkin.join(" maupun ")}.`,
      },
      /* Jumlah anak ikut masuk konteks. Hanya ada lima pasangan genotipe yang
         layak diujikan, jadi tanpa angka ini famili hanya punya empat konteks
         berbeda dan pasokannya berhenti di situ. */
      konteks: `golongan darah ${kasus.ayah} kali ${kasus.ibu} dari ${anakDiamati} anak`,
      verifikasi: `Diperiksa: keempat kotak Punnett menghasilkan ${hasil.join(", ")} — seluruhnya tercakup dalam daftar golongan yang mungkin.`,
    };
  },
};

/* ── Pewarisan sifat: Benar/Salah ────────────────────────────────────────── */
export const pewarisanBenarSalah = {
  id: "bio-pewarisan-benarsalah",
  subject: "Biologi",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Pewarisan sifat",
  subMateri: "Persilangan resiprok dan uji silang",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang hasil uji silang dan makna rasio keturunannya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Uji silang dengan induk resesif", "Rasio 1 : 1 sebagai penanda heterozigot"],

  sample(rng) {
    const s = rng.pick(SIFAT);
    const total = rng.kelipatan(60, 1800, 2);
    const H = s.huruf;
    const h = H.toLowerCase();

    const separuh = total / 2;
    if (!Number.isInteger(separuh)) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} ingin mengetahui genotipe seekor ${s.organisme} yang ${s.dominan}, apakah $${H}${H}$ atau $${H}${h}$. ` +
        `Ia menyilangkannya dengan ${s.organisme} yang ${s.resesif} $(${h}${h})$ — cara ini disebut uji silang. ` +
        `Dari $${ribuan(total)}$ keturunan, ternyata $${ribuan(separuh)}$ ekor ${s.dominan} dan ` +
        `$${ribuan(separuh)}$ ekor ${s.resesif}. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Genotipe ${s.organisme} yang diuji tersebut adalah $${H}${h}$.`,
          benar: true,
          alasan: `Benar. Rasio $1 : 1$ hanya muncul bila induk yang diuji heterozigot. Bila genotipenya $${H}${H}$, seluruh keturunannya akan ${s.dominan}.`,
        },
        {
          teks: `Perbandingan fenotipe keturunannya adalah $1 : 1$.`,
          benar: true,
          alasan: `Benar. $${ribuan(separuh)}$ berbanding $${ribuan(separuh)}$ menyederhana menjadi $1 : 1$.`,
        },
        {
          teks: `Bila genotipe induk yang diuji adalah $${H}${H}$, hasilnya akan sama saja yaitu $1 : 1$.`,
          benar: false,
          alasan: `Salah. Induk $${H}${H}$ hanya menghasilkan gamet $${H}$, sehingga seluruh keturunannya bergenotipe $${H}${h}$ dan semuanya ${s.dominan} — rasionya $1 : 0$, bukan $1 : 1$. Justru perbedaan inilah yang membuat uji silang berguna.`,
        },
      ],
      pembahasan: {
        konsep:
          "Uji silang menyilangkan individu bergenotipe belum diketahui dengan individu homozigot resesif. Induk resesif hanya menyumbang alel resesif, sehingga penampakan keturunannya langsung memperlihatkan alel apa yang disumbang induk yang diuji.",
        langkah: [
          `Tuliskan kemungkinan pertama: bila induk $${H}${H}$, gametnya hanya $${H}$, sehingga seluruh keturunan $${H}${h}$ dan semuanya ${s.dominan}.`,
          `Tuliskan kemungkinan kedua: bila induk $${H}${h}$, gametnya $${H}$ dan $${h}$, sehingga keturunannya separuh $${H}${h}$ dan separuh $${h}${h}$.`,
          `Bandingkan dengan data: $${ribuan(separuh)}$ ${s.dominan} dan $${ribuan(separuh)}$ ${s.resesif}, yaitu $1 : 1$.`,
          `Simpulkan genotipenya: hasil itu hanya cocok dengan kemungkinan kedua, jadi induknya $${H}${h}$.`,
        ],
        kesimpulan: `Induk yang diuji bergenotipe $${H}${h}$. Munculnya keturunan yang ${s.resesif} sudah cukup membuktikannya, karena alel resesif itu pasti berasal dari kedua induk.`,
      },
      konteks: `uji silang ${s.organisme} total ${total}`,
      verifikasi: `Diperiksa: $${ribuan(separuh)} + ${ribuan(separuh)} = ${ribuan(total)}$ keturunan, sesuai jumlah yang diamati.`,
    };
  },
};

export const BIOLOGI = [
  monohibrid,
  dihibrid,
  hardyWeinberg,
  genetikaMajemuk,
  golonganDarahMajemuk,
  pewarisanBenarSalah,
];
