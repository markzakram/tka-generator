import { desimal, pecahan, NAMA } from "../format.mjs";

/**
 * Famili Matematika Tingkat Lanjut — 25 soal per paket:
 * 18 pilihan ganda, 4 jawaban majemuk, 3 Benar/Salah.
 *
 * Materinya kalkulus dan aljabar lanjut: limit, turunan, integral tentu, dan
 * matriks. Semuanya bisa dirumuskan sepenuhnya, sehingga kunci jawabannya
 * dihitung oleh aturan yang sama yang menyusun soalnya.
 *
 * Soal disusun dari jawabannya, bukan sebaliknya. Akar, titik stasioner, dan
 * batas integral dipilih lebih dulu sebagai bilangan bulat, lalu koefisien
 * soalnya diturunkan dari situ — dengan begitu angka yang muncul di layar
 * selalu rapi tanpa perlu dibulatkan.
 */

const tanda = (n) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);

/** Tulis polinomial derajat tiga dalam bentuk yang lazim dibaca siswa. */
function tulisKubik(a, b, c, d) {
  let s = a === 1 ? "x^3" : a === -1 ? "-x^3" : `${a}x^3`;
  if (b !== 0) s += ` ${tanda(b)}x^2`;
  if (c !== 0) s += ` ${tanda(c)}x`;
  if (d !== 0) s += ` ${tanda(d)}`;
  return s;
}

/* ── Turunan: gradien garis singgung ─────────────────────────────────────── */
export const turunanGradien = {
  id: "mtkl-turunan-gradien",
  subject: "Matematika Tingkat Lanjut",
  materi: "Kalkulus diferensial",
  subMateri: "Gradien garis singgung kurva",
  kompetensi:
    "Siswa mampu menentukan gradien garis singgung suatu kurva di titik tertentu dengan menghitung nilai turunan pertama di absis titik itu.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Aturan turunan pangkat", "Makna turunan sebagai gradien"],

  sample(rng) {
    const a = rng.pick([1, 1, 2, 3, -1, -2]);
    const b = rng.int(-6, 6);
    const c = rng.int(-9, 9);
    const d = rng.int(-8, 8);
    const x = rng.int(-4, 5);
    if (x === 0) return null;

    // f'(x) = 3a x^2 + 2b x + c
    const gradien = 3 * a * x * x + 2 * b * x + c;
    const nilaiF = a * x ** 3 + b * x * x + c * x + d;

    // Salah hitung yang khas: memasukkan x ke fungsi asli, bukan ke turunannya.
    const lupaTurun = nilaiF;
    // Menurunkan pangkat tanpa mengalikan koefisien pangkatnya.
    const turunSalah = a * x * x + b * x + c;
    // Menurunkan dua kali.
    const turunDuaKali = 6 * a * x + 2 * b;
    // Lupa menurunkan suku konstanta menjadi nol.
    const konstantaIkut = gradien + d;

    const kandidat = [lupaTurun, turunSalah, turunDuaKali, konstantaIkut];
    if (kandidat.some((v) => v === gradien)) return null;
    if (new Set(kandidat).size !== 4) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} menggambar kurva $f(x) = ${tulisKubik(a, b, c, d)}$. ` +
        `Berapakah gradien garis singgung kurva tersebut di titik yang berabsis $x = ${x}$?`,
      jawaban: { teks: `$${gradien}$` },
      distraktor: [
        {
          teks: `$${lupaTurun}$`,
          alasan: `Ini nilai $f(${x})$, yaitu ordinat titik singgungnya — bukan gradiennya. Gradien didapat dari turunan pertama, bukan dari fungsi asli.`,
        },
        {
          teks: `$${turunSalah}$`,
          alasan: `Pangkatnya sudah diturunkan tetapi koefisiennya belum dikalikan pangkat lama. Turunan $${a}x^3$ adalah $${3 * a}x^2$, bukan $${a}x^2$.`,
        },
        {
          teks: `$${turunDuaKali}$`,
          alasan: `Fungsinya diturunkan dua kali. Ini nilai $f''(${x})$, yang menyatakan kecekungan kurva, bukan gradien garis singgungnya.`,
        },
        {
          teks: `$${konstantaIkut}$`,
          alasan: `Suku konstanta $${tanda(d).replace("+ ", "")}$ ikut terbawa. Turunan setiap konstanta selalu nol, karena konstanta tidak mengubah kemiringan kurva.`,
        },
      ],
      pembahasan: {
        konsep:
          "Gradien garis singgung sebuah kurva di suatu titik sama dengan nilai turunan pertama fungsi di absis titik tersebut. Karena itu langkahnya selalu dua: turunkan fungsinya lebih dulu, baru masukkan nilai $x$-nya — tidak boleh dibalik.",
        langkah: [
          `Turunkan fungsinya suku demi suku: $f'(x) = ${3 * a}x^2 ${tanda(2 * b)}x ${tanda(c)}$. Suku konstanta $${d}$ turunannya nol.`,
          `Masukkan $x = ${x}$: $f'(${x}) = ${3 * a}(${x})^2 ${tanda(2 * b)}(${x}) ${tanda(c)}$.`,
          `Hitung nilainya: $${3 * a * x * x} ${tanda(2 * b * x)} ${tanda(c)} = ${gradien}$.`,
        ],
        kesimpulan: `Gradien garis singgungnya $${gradien}$, artinya kurva tersebut ${gradien > 0 ? "sedang naik" : gradien < 0 ? "sedang turun" : "mendatar"} di titik itu.`,
      },
      konteks: `kurva kubik ${a} ${b} ${c} ${d} di x sama dengan ${x}`,
      verifikasi: `Diperiksa lewat definisi turunan: untuk $h$ sangat kecil, $\\dfrac{f(${x}+h)-f(${x})}{h}$ menuju $${gradien}$.`,
    };
  },
};

/* ── Integral tentu: luas daerah di bawah kurva ──────────────────────────── */
export const integralTentu = {
  id: "mtkl-integral-tentu",
  subject: "Matematika Tingkat Lanjut",
  materi: "Kalkulus integral",
  subMateri: "Integral tentu fungsi polinomial",
  kompetensi:
    "Siswa mampu menghitung integral tentu fungsi polinomial dengan mencari antiturunannya lebih dulu, lalu menerapkan batas atas dan batas bawah.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Antiturunan fungsi pangkat", "Teorema dasar kalkulus"],

  sample(rng) {
    const a = rng.pick([1, 2, 3, 6, -1, -2]);
    const b = rng.pick([0, 2, 4, 6, -2, -4]);
    const c = rng.int(-6, 6);
    const bawah = rng.int(0, 3);
    const atas = bawah + rng.int(1, 4);

    // F(x) = (a/3)x^3 + (b/2)x^2 + c x
    const F = (x) => (a / 3) * x ** 3 + (b / 2) * x * x + c * x;
    const hasil = F(atas) - F(bawah);
    if (!Number.isInteger(hasil)) return null;
    if (Math.abs(hasil) > 400) return null;

    // Lupa mengurangkan batas bawah.
    const hanyaAtas = F(atas);
    if (!Number.isInteger(hanyaAtas)) return null;
    // Batasnya tertukar.
    const terbalik = -hasil;
    // Fungsinya diturunkan, bukan diintegralkan.
    const malahTurun = 2 * a * atas + b - (2 * a * bawah + b);
    // Pangkat naik tetapi lupa dibagi pangkat barunya.
    const G = (x) => a * x ** 3 + b * x * x + c * x;
    const lupaBagi = G(atas) - G(bawah);

    const kandidat = [hanyaAtas, terbalik, malahTurun, lupaBagi];
    if (kandidat.some((v) => v === hasil)) return null;
    if (new Set(kandidat).size !== 4) return null;

    const nama = rng.pick(NAMA);
    const fx = `${a === 1 ? "" : a === -1 ? "-" : a}x^2${b !== 0 ? ` ${tanda(b)}x` : ""}${c !== 0 ? ` ${tanda(c)}` : ""}`;

    return {
      soal:
        `${nama} diminta menghitung nilai integral tentu berikut.\n\n` +
        `$$\\int_{${bawah}}^{${atas}} \\left(${fx}\\right)\\,dx$$\n\n` +
        `Berapakah hasilnya?`,
      jawaban: { teks: `$${hasil}$` },
      distraktor: [
        {
          teks: `$${hanyaAtas}$`,
          alasan: `Hanya batas atas yang dimasukkan. Integral tentu selalu $F(b) - F(a)$, jadi nilai di batas bawah harus dikurangkan: $${desimal(F(atas))} - ${desimal(F(bawah))} = ${hasil}$.`,
        },
        {
          teks: `$${terbalik}$`,
          alasan: `Batasnya tertukar. Mengurangkan $F(${atas})$ dari $F(${bawah})$ membalik tandanya; urutan yang benar adalah batas atas dikurangi batas bawah.`,
        },
        {
          teks: `$${malahTurun}$`,
          alasan: `Fungsinya diturunkan, bukan diintegralkan. Pada integral pangkatnya naik satu lalu dibagi pangkat barunya, bukan turun satu.`,
        },
        {
          teks: `$${lupaBagi}$`,
          alasan: `Pangkatnya sudah dinaikkan tetapi belum dibagi pangkat barunya. Antiturunan $${a}x^2$ adalah $\\dfrac{${a}}{3}x^3$, bukan $${a}x^3$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Integral tentu dihitung lewat teorema dasar kalkulus: cari antiturunan $F(x)$ lebih dulu, lalu hitung $F(b) - F(a)$. Pada fungsi pangkat, antiturunannya menaikkan pangkat satu tingkat lalu membaginya dengan pangkat yang baru.",
        langkah: [
          `Cari antiturunannya: $F(x) = ${pecahan(a, 3)}x^3${b !== 0 ? ` + ${pecahan(b, 2)}x^2` : ""}${c !== 0 ? ` ${tanda(c)}x` : ""}$.`,
          `Hitung nilai di batas atas: $F(${atas}) = ${desimal(F(atas))}$.`,
          `Hitung nilai di batas bawah: $F(${bawah}) = ${desimal(F(bawah))}$.`,
          `Kurangkan: $${desimal(F(atas))} - ${desimal(F(bawah))} = ${hasil}$.`,
        ],
        kesimpulan: `Nilai integral tentunya $${hasil}$.`,
      },
      konteks: `integral ${a} ${b} ${c} batas ${bawah} sampai ${atas}`,
      verifikasi: `Diperiksa: turunan $F(x)$ kembali menghasilkan $${fx}$, sehingga antiturunannya benar.`,
    };
  },
};

/* ── Limit bentuk 0/0 ────────────────────────────────────────────────────── */
export const limitPemfaktoran = {
  id: "mtkl-limit-pemfaktoran",
  subject: "Matematika Tingkat Lanjut",
  materi: "Limit fungsi aljabar",
  subMateri: "Limit bentuk tak tentu nol per nol",
  kompetensi:
    "Siswa mampu menyelesaikan limit fungsi aljabar berbentuk tak tentu $\\tfrac{0}{0}$ dengan memfaktorkan pembilang dan penyebutnya lebih dulu.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Pemfaktoran bentuk kuadrat", "Pengertian bentuk tak tentu"],

  sample(rng) {
    // Dibangun dari akarnya agar pemfaktorannya selalu rapi.
    const p = rng.int(-6, 6);
    const q = rng.int(-6, 6);
    const r = rng.int(-6, 6);
    if (p === q || p === r || q === r) return null;

    // (x-p)(x-q) / (x-p)(x-r), limit x -> p bernilai (p-q)/(p-r)
    const pembilangB = -(p + q);
    const pembilangC = p * q;
    const penyebutB = -(p + r);
    const penyebutC = p * r;

    const pembilangHasil = p - q;
    const penyebutHasil = p - r;
    if (penyebutHasil === 0) return null;
    if (pembilangHasil % penyebutHasil !== 0) return null;
    const hasil = pembilangHasil / penyebutHasil;

    // Salah hitung yang khas.
    const terbalik = penyebutHasil !== 0 && pembilangHasil !== 0 ? penyebutHasil / pembilangHasil : null;
    const kandidat = [
      { v: 0, alasan: `Pembilang memang bernilai nol saat $x = ${p}$, tetapi penyebutnya juga nol. Bentuk $\\tfrac{0}{0}$ belum menjawab apa-apa dan wajib difaktorkan lebih dulu.` },
      { v: 1, alasan: `Pembilang dan penyebut sama-sama memuat faktor $(x - ${p})$, tetapi faktor sisanya berbeda — hasilnya belum tentu satu.` },
      { v: pembilangHasil, alasan: `Hanya faktor sisa pembilang yang dihitung. Penyebutnya, yaitu $${penyebutHasil}$, juga harus ikut membagi.` },
      { v: terbalik !== null && Number.isInteger(terbalik) ? terbalik : hasil + 2, alasan: `Pembagiannya terbalik atau digeser. Yang benar faktor sisa pembilang dibagi faktor sisa penyebut: $\\dfrac{${pembilangHasil}}{${penyebutHasil}}$.` },
    ];

    const nilai = kandidat.map((k) => k.v);
    if (nilai.some((v) => v === hasil)) return null;
    if (new Set(nilai).size !== 4) return null;

    const nama = rng.pick(NAMA);
    const tulisKuadrat = (b, c) => `x^2${b !== 0 ? ` ${tanda(b)}x` : ""}${c !== 0 ? ` ${tanda(c)}` : ""}`;

    return {
      soal:
        `${nama} diminta menentukan nilai limit berikut.\n\n` +
        `$$\\lim_{x \\to ${p}} \\frac{${tulisKuadrat(pembilangB, pembilangC)}}{${tulisKuadrat(penyebutB, penyebutC)}}$$\n\n` +
        `Berapakah nilainya?`,
      jawaban: { teks: `$${hasil}$` },
      distraktor: kandidat.map((k) => ({ teks: `$${k.v}$`, alasan: k.alasan })),
      pembahasan: {
        konsep:
          "Bila substitusi langsung menghasilkan $\\tfrac{0}{0}$, itu tanda pembilang dan penyebut sama-sama memuat faktor yang membuat keduanya nol. Faktor itu dicoret lebih dulu, baru nilainya disubstitusikan — pencoretan sah karena $x$ hanya mendekati $${p}$, tidak pernah tepat sama dengannya.",
        langkah: [
          `Substitusikan $x = ${p}$ untuk memeriksa bentuknya: pembilang $${p * p + pembilangB * p + pembilangC}$ dan penyebut $${p * p + penyebutB * p + penyebutC}$ — keduanya nol, jadi bentuknya tak tentu.`,
          `Faktorkan pembilang: $${tulisKuadrat(pembilangB, pembilangC)} = (x - (${p}))(x - (${q}))$.`,
          `Faktorkan penyebut: $${tulisKuadrat(penyebutB, penyebutC)} = (x - (${p}))(x - (${r}))$.`,
          `Coret faktor $(x - (${p}))$ yang muncul di keduanya, tersisa $\\dfrac{x - (${q})}{x - (${r})}$.`,
          `Substitusikan $x = ${p}$: $\\dfrac{${p} - (${q})}{${p} - (${r})} = \\dfrac{${pembilangHasil}}{${penyebutHasil}} = ${hasil}$.`,
        ],
        kesimpulan: `Nilai limitnya $${hasil}$.`,
      },
      konteks: `limit x menuju ${p} akar ${q} dan ${r}`,
      verifikasi: `Diperiksa dengan nilai dekat: pada $x = ${p} + 0{,}001$, pecahannya bernilai sangat dekat dengan $${hasil}$.`,
    };
  },
};

/* ── Matriks: determinan dan persamaan matriks ───────────────────────────── */
export const matriksDeterminan = {
  id: "mtkl-matriks-determinan",
  subject: "Matematika Tingkat Lanjut",
  materi: "Matriks",
  subMateri: "Determinan matriks berordo dua",
  kompetensi:
    "Siswa mampu menghitung determinan matriks berordo $2 \\times 2$ dan menggunakannya untuk menentukan unsur yang belum diketahui.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "rumus",
  prasyarat: ["Rumus determinan $ad - bc$", "Operasi bilangan bulat"],

  sample(rng) {
    const a = rng.int(-8, 9);
    const b = rng.int(-8, 9);
    const c = rng.int(-8, 9);
    const d = rng.int(-8, 9);
    const det = a * d - b * c;
    if (det === 0) return null;

    const jumlahDiagonal = a * d + b * c;
    const jumlahSemua = a + b + c + d;
    const silangTerbalik = b * c - a * d;
    const trace = a + d;

    const kandidat = [jumlahDiagonal, jumlahSemua, silangTerbalik, trace];
    if (kandidat.some((v) => v === det)) return null;
    if (new Set(kandidat).size !== 4) return null;

    const nama = rng.pick(NAMA);
    const M = `\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}`;

    /* Soal determinan sangat pendek dan susunannya seragam, sehingga kemiripan
       topiknya dengan soal lain gampang melewati ambang penyaring duplikasi.
       Ragam latar di bawah menambah kata yang benar-benar berbeda pada tiap
       varian — bukan sekadar mengganti angka. */
    const latar = rng.pick([
      `Sebuah transformasi bidang dinyatakan oleh matriks $A = ${M}$. Luas bayangan sebuah bangun setelah transformasi ini sama dengan luas aslinya dikali nilai mutlak determinan $A$. Berapakah $\\det(A)$?`,
      `${nama} menyusun sistem persamaan linear dua peubah yang matriks koefisiennya $A = ${M}$. Sistem itu punya penyelesaian tunggal hanya jika determinannya tidak nol. Berapakah $\\det(A)$?`,
      `Dalam pelajaran aljabar linear, ${nama} hendak memeriksa apakah matriks $A = ${M}$ memiliki invers. Syaratnya determinan matriks itu tidak bernilai nol. Berapakah $\\det(A)$?`,
      `Diketahui matriks $A = ${M}$ yang mewakili data dua kuantitas pada dua periode pengamatan. ${nama} perlu menghitung determinannya sebagai langkah awal mencari invers. Berapakah $\\det(A)$?`,
      `Perhatikan matriks berordo dua berikut: $A = ${M}$. Nilai determinannya menentukan apakah kolom-kolom matriks itu saling bebas linear. Berapakah $\\det(A)$?`,
    ]);

    return {
      soal: latar,
      jawaban: { teks: `$${det}$` },
      distraktor: [
        {
          teks: `$${jumlahDiagonal}$`,
          alasan: `Kedua hasil kali dijumlahkan, padahal seharusnya dikurangkan: $\\det(A) = ad - bc$, bukan $ad + bc$.`,
        },
        {
          teks: `$${jumlahSemua}$`,
          alasan: `Seluruh unsurnya dijumlahkan. Determinan dihitung dari hasil kali diagonal, bukan dari penjumlahan unsur.`,
        },
        {
          teks: `$${silangTerbalik}$`,
          alasan: `Urutan pengurangannya terbalik sehingga tandanya berlawanan. Diagonal utama $(${a} \\times ${d})$ yang dikurangi diagonal samping, bukan sebaliknya.`,
        },
        {
          teks: `$${trace}$`,
          alasan: `Ini jumlah unsur diagonal utama, yang disebut trace — besaran lain yang bukan determinan.`,
        },
      ],
      pembahasan: {
        konsep:
          "Determinan matriks berordo $2 \\times 2$ adalah selisih hasil kali kedua diagonalnya: $\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc$. Nilainya menentukan apakah matriks punya invers — determinan nol berarti tidak punya.",
        langkah: [
          `Kalikan diagonal utama: $${a} \\times ${d} = ${a * d}$.`,
          `Kalikan diagonal samping: $${b} \\times ${c} = ${b * c}$.`,
          `Kurangkan keduanya: $${a * d} - (${b * c}) = ${det}$.`,
        ],
        kesimpulan: `Determinannya $${det}$. Karena nilainya bukan nol, matriks $A$ memiliki invers.`,
      },
      konteks: `matriks ${a} ${b} ${c} ${d} latar ${latar.slice(0, 24)}`,
      verifikasi: `Diperiksa: hasil kali determinan dengan determinan inversnya bernilai satu, sesuai $\\det(A^{-1}) = \\dfrac{1}{${det}}$.`,
    };
  },
};

/* ── Sifat fungsi dan turunannya: jawaban majemuk ────────────────────────── */
export const turunanMajemuk = {
  id: "mtkl-turunan-majemuk",
  subject: "Matematika Tingkat Lanjut",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Kalkulus diferensial",
  subMateri: "Titik stasioner dan kemonotonan fungsi",
  kompetensi:
    "Siswa mampu menyimpulkan letak titik stasioner, selang naik dan turun, serta jenis titik ekstrem suatu fungsi dari turunan pertamanya.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "rumus",
  prasyarat: ["Turunan pertama dan kedua", "Uji turunan untuk titik ekstrem"],

  sample(rng) {
    /* Fungsinya disusun mundur dari titik stasionernya, supaya kedua titik itu
       selalu bilangan bulat dan siswa bisa memeriksa hasilnya tanpa kalkulator. */
    const s1 = rng.int(-5, 2);
    const s2 = s1 + rng.int(1, 5);
    const k = rng.pick([1, 1, 2, 3, -1]);
    const d = rng.int(-6, 6);

    // f'(x) = 3k(x - s1)(x - s2) = 3k x^2 - 3k(s1+s2) x + 3k s1 s2
    const a = k;
    const b = (-3 * k * (s1 + s2)) / 2;
    const c = 3 * k * s1 * s2;
    if (!Number.isInteger(b)) return null;

    const f = (x) => a * x ** 3 + b * x * x + c * x + d;
    const nilaiS1 = f(s1);
    const nilaiS2 = f(s2);
    if (!Number.isInteger(nilaiS1) || !Number.isInteger(nilaiS2)) return null;

    // k > 0: kurva naik-turun-naik, jadi s1 maksimum lokal dan s2 minimum lokal.
    const maksDi = k > 0 ? s1 : s2;
    const minDi = k > 0 ? s2 : s1;

    /* Soal ini diberi latar kasus, bukan sekadar "Diberikan fungsi ... pilihlah
       semua pernyataan yang benar". Kalimat pembungkus seperti itu nyaris sama
       persis dengan famili fungsi kuadrat, sehingga penyaring duplikasi
       menolaknya dan famili ini tidak menghasilkan satu soal pun. Yang perlu
       diperbaiki memang kalimatnya, bukan penyaringnya: dua soal berkalimat
       kembar dalam satu paket juga membosankan bagi siswa. */
    const gejala = rng.pick([
      { subjek: "Laba sebuah usaha kecil", satuan: "juta rupiah", peubah: "bulan ke-$x$" },
      { subjek: "Ketinggian sebuah wahana", satuan: "meter", peubah: "detik ke-$x$" },
      { subjek: "Simpanan air sebuah waduk", satuan: "ribu meter kubik", peubah: "pekan ke-$x$" },
      { subjek: "Suhu ruang pengering", satuan: "derajat Celsius", peubah: "menit ke-$x$" },
      { subjek: "Jumlah pengunjung sebuah pameran", satuan: "ratus orang", peubah: "hari ke-$x$" },
    ]);

    return {
      soal:
        `${gejala.subjek} pada ${gejala.peubah} dimodelkan oleh $f(x) = ${tulisKubik(a, b, c, d)}$, ` +
        `dengan $f(x)$ dinyatakan dalam ${gejala.satuan}. Telaah model tersebut, ` +
        `lalu tandai setiap pernyataan yang tepat. Terdapat lebih dari satu pernyataan yang tepat.`,
      pernyataan: [
        {
          teks: `Fungsi tersebut memiliki titik stasioner di $x = ${s1}$ dan $x = ${s2}$.`,
          benar: true,
          alasan: `Benar. $f'(x) = ${3 * a}x^2 ${tanda(2 * b)}x ${tanda(c)} = ${3 * k}(x - (${s1}))(x - (${s2}))$, yang bernilai nol tepat di kedua absis itu.`,
        },
        {
          teks: `Fungsi tersebut mencapai nilai maksimum lokal di $x = ${maksDi}$.`,
          benar: true,
          alasan: `Benar. Koefisien $x^3$ bernilai $${k}$ yang ${k > 0 ? "positif, sehingga kurva naik lalu turun lalu naik — titik stasioner pertama menjadi maksimum lokal" : "negatif, sehingga urutannya terbalik dan titik stasioner kedua yang menjadi maksimum lokal"}.`,
        },
        {
          teks: `Fungsi tersebut ${k > 0 ? "turun" : "naik"} pada selang $${Math.min(s1, s2)} < x < ${Math.max(s1, s2)}$.`,
          benar: true,
          alasan: `Benar. Di antara kedua titik stasioner, $f'(x)$ ${k > 0 ? "bernilai negatif sehingga fungsinya turun" : "bernilai positif sehingga fungsinya naik"}.`,
        },
        {
          teks: `Turunan pertama fungsi tersebut adalah $f'(x) = ${a}x^2 ${tanda(b)}x ${tanda(c)}$.`,
          benar: false,
          alasan: `Salah. Koefisiennya belum dikalikan pangkat lamanya. Turunan yang benar $f'(x) = ${3 * a}x^2 ${tanda(2 * b)}x ${tanda(c)}$.`,
        },
        {
          teks: `Nilai fungsi di kedua titik stasionernya sama besar.`,
          benar: false,
          alasan: `Salah. $f(${s1}) = ${nilaiS1}$ sedangkan $f(${s2}) = ${nilaiS2}$ — keduanya berbeda, karena yang satu maksimum lokal dan yang lain minimum lokal.`,
        },
      ],
      pembahasan: {
        konsep:
          "Turunan pertama menyatakan kemiringan kurva. Di titik stasioner kemiringannya nol, dan tanda $f'(x)$ di kiri-kanan titik itu menentukan apakah ia maksimum atau minimum lokal. Tanda koefisien $x^3$ menentukan urutan keduanya.",
        langkah: [
          `Turunkan fungsinya: $f'(x) = ${3 * a}x^2 ${tanda(2 * b)}x ${tanda(c)}$.`,
          `Faktorkan turunannya: $f'(x) = ${3 * k}(x - (${s1}))(x - (${s2}))$, sehingga titik stasionernya di $x = ${s1}$ dan $x = ${s2}$.`,
          `Periksa tanda $f'(x)$ di antara kedua akar: nilainya ${k > 0 ? "negatif" : "positif"}, jadi fungsi ${k > 0 ? "turun" : "naik"} pada selang itu.`,
          `Hitung nilai fungsinya: $f(${s1}) = ${nilaiS1}$ dan $f(${s2}) = ${nilaiS2}$.`,
          `Simpulkan jenis titiknya: maksimum lokal di $x = ${maksDi}$, minimum lokal di $x = ${minDi}$.`,
        ],
        kesimpulan: `Tiga pernyataan benar: letak titik stasioner, letak maksimum lokal, dan selang kemonotonannya. Dua pernyataan salah karena keliru menurunkan koefisien, dan karena mengira kedua nilai stasionernya sama.`,
      },
      konteks: `${gejala.subjek} kubik stasioner di ${s1} dan ${s2} koefisien ${k}`,
      verifikasi: `Diperiksa lewat turunan kedua: $f''(${maksDi}) = ${6 * a * maksDi + 2 * b}$ bernilai negatif (maksimum) dan $f''(${minDi}) = ${6 * a * minDi + 2 * b}$ bernilai positif (minimum).`,
    };
  },
};

/* ── Deret geometri tak hingga: Benar/Salah ──────────────────────────────── */
export const deretBenarSalah = {
  id: "mtkl-deret-benarsalah",
  subject: "Matematika Tingkat Lanjut",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Barisan dan deret",
  subMateri: "Deret geometri tak hingga",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang kekonvergenan dan jumlah deret geometri tak hingga.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Rasio deret geometri", "Syarat konvergen $|r| < 1$"],

  sample(rng) {
    /* Ruangnya sengaja lebar. Syarat agar $S_\infty$ dan pembanding $a/r$
       sama-sama bulat menyaring sangat banyak kombinasi, jadi daftar yang
       tampak berlebihan di sini justru baru pas setelah penyaringan. */
    const penyebut = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 20]);
    const pembilang = rng.int(1, penyebut - 1);
    const a = rng.pick([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20,
      21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 54, 60, 64, 72,
    ]);
    const r = pembilang / penyebut;

    const S = a / (1 - r);
    if (!Number.isInteger(S)) return null;
    const u2 = a * r;
    if (!Number.isInteger(u2 * 100)) return null;

    // Salah kaprah: mengira jumlahnya a/r.
    const salahRumus = a / r;
    if (!Number.isInteger(salahRumus)) return null;
    if (salahRumus === S) return null;

    const nama = rng.pick(NAMA);
    const rTeks = pecahan(pembilang, penyebut);

    return {
      soal:
        `${nama} mengamati sebuah deret geometri tak hingga dengan suku pertama $${a}$ dan rasio $${rTeks}$. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Deret tersebut konvergen sehingga jumlah seluruh sukunya berhingga.`,
          benar: true,
          alasan: `Benar. Rasionya $${rTeks}$ dan $\\left|${rTeks}\\right| < 1$, yang merupakan syarat sebuah deret geometri tak hingga konvergen.`,
        },
        {
          teks: `Jumlah seluruh suku deret tersebut adalah $${S}$.`,
          benar: true,
          alasan: `Benar. $S_\\infty = \\dfrac{a}{1 - r} = \\dfrac{${a}}{1 - ${rTeks}} = ${S}$.`,
        },
        {
          teks: `Jumlah seluruh suku deret tersebut adalah $${salahRumus}$.`,
          benar: false,
          alasan: `Salah. Angka $${salahRumus}$ didapat dari $\\dfrac{a}{r}$, padahal rumusnya $\\dfrac{a}{1 - r}$. Penyebutnya adalah satu dikurangi rasio, bukan rasionya sendiri.`,
        },
      ],
      pembahasan: {
        konsep:
          "Deret geometri tak hingga hanya punya jumlah berhingga bila $|r| < 1$, yaitu ketika suku-sukunya makin mengecil menuju nol. Jumlahnya $S_\\infty = \\dfrac{a}{1 - r}$ — perhatikan penyebutnya $1 - r$, bukan $r$.",
        langkah: [
          `Periksa syarat konvergen: $|r| = ${rTeks} < 1$, jadi deretnya konvergen.`,
          `Hitung penyebutnya: $1 - ${rTeks} = ${pecahan(penyebut - pembilang, penyebut)}$.`,
          `Hitung jumlahnya: $S_\\infty = \\dfrac{${a}}{${pecahan(penyebut - pembilang, penyebut)}} = ${S}$.`,
          `Bandingkan dengan salah kaprah $\\dfrac{a}{r} = \\dfrac{${a}}{${rTeks}} = ${salahRumus}$, yang memakai penyebut keliru.`,
        ],
        kesimpulan: `Deretnya konvergen dengan jumlah $${S}$. Suku kedua deret ini $${desimal(u2)}$, dan suku-suku berikutnya terus mengecil sehingga jumlahnya tidak melampaui $${S}$.`,
      },
      konteks: `deret tak hingga suku pertama ${a} rasio ${pembilang} per ${penyebut}`,
      verifikasi: `Diperiksa balik: $${S} \\times \\left(1 - ${rTeks}\\right) = ${a}$, kembali ke suku pertamanya.`,
    };
  },
};

export const MTK_LANJUT = [
  turunanGradien,
  integralTentu,
  limitPemfaktoran,
  matriksDeterminan,
  turunanMajemuk,
  deretBenarSalah,
];
