import { ribuan, desimal, NAMA, KOTA } from "../format.mjs";
import {
  vektorBidang, transformasiBidang, lingkaranSatuan,
} from "../../gambar/matematika.mjs";
import { lensaCembung, katrol, lajuReaksi, modelAtom, jaringMakanan } from "../../gambar/ipa.mjs";
import { lapisanTanah, jaringanInteraksi } from "../../gambar/ips.mjs";

/**
 * Famili bergambar gelombang kedua.
 *
 * Semuanya mengikuti aturan yang sama dengan `bergambar.mjs`: gambar bukan
 * hiasan di samping soal, melainkan tempat keterangan yang dibutuhkan untuk
 * menjawab. Angka yang dipakai menghitung tertulis pada gambarnya, sehingga
 * pemeriksa dapat menghitung ulang dari sana — jalur yang sama dengan yang
 * ditempuh siswa.
 *
 * Sasaran utamanya Matematika Tingkat Lanjut, satu-satunya mata pelajaran yang
 * sebelumnya tidak punya satu gambar pun.
 */

/* ── Matematika Tingkat Lanjut: resultan vektor ──────────────────────────── */
/* Tripel Pythagoras dipakai agar panjang resultannya bilangan bulat. Resultan
   berekor desimal membuat soal pilihan ganda memerlukan pembulatan, dan
   pembulatan pada opsi adalah sumber sengketa kunci yang tidak perlu. */
const TRIPEL = [
  [3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13],
];

export const vektorResultan = {
  id: "mtkl-vektor-resultan",
  subject: "Matematika Tingkat Lanjut",
  materi: "Vektor",
  subMateri: "Panjang resultan dua vektor",
  kompetensi:
    "Siswa mampu membaca komponen dua vektor dari bidang koordinat, menjumlahkannya, lalu menentukan panjang resultannya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Komponen vektor", "Teorema Pythagoras"],

  sample(rng) {
    const [px, py, panjang] = rng.pick(TRIPEL);
    const tandaX = rng.pick([1, -1]);
    const tandaY = rng.pick([1, -1]);
    const rx = px * tandaX;
    const ry = py * tandaY;

    // Resultan dipecah menjadi dua vektor yang keduanya tidak bernilai nol.
    const ax = rng.int(Math.min(0, rx) - 2, Math.max(0, rx) + 2);
    const ay = rng.int(Math.min(0, ry) - 2, Math.max(0, ry) + 2);
    const bx = rx - ax;
    const by = ry - ay;
    if ((ax === 0 && ay === 0) || (bx === 0 && by === 0)) return null;
    // Kedua vektor tidak boleh sama, dan tidak boleh berimpit dengan resultannya.
    if (ax === bx && ay === by) return null;
    if ((ax === rx && ay === ry) || (bx === rx && by === ry)) return null;

    /* Vektor yang terlalu pendek tergambar lebih pendek daripada kepala
       panahnya sendiri, sehingga tampak seperti gumpalan, bukan panah. */
    if (Math.hypot(ax, ay) < 2 || Math.hypot(bx, by) < 2) return null;

    /* Nama tiap vektor didorong searah vektornya. Bila dua vektor arahnya
       hampir sama, kedua namanya terdorong ke tempat yang sama lalu bertumpuk.
       Karena itu ketiga arah harus terpisah setidaknya dua puluh derajat. */
    const sudutAntara = (ux, uy, vx, vy) =>
      (Math.acos(
        Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)))),
      ) *
        180) /
      Math.PI;
    if (sudutAntara(ax, ay, bx, by) < 20) return null;
    if (sudutAntara(ax, ay, rx, ry) < 20) return null;
    if (sudutAntara(bx, by, rx, ry) < 20) return null;

    const panjangA = Math.round(Math.hypot(ax, ay));
    const salah = [
      Math.abs(rx) + Math.abs(ry),
      panjang + 2,
      Math.abs(rx - ax) + Math.abs(ry - ay),
      panjangA + Math.round(Math.hypot(bx, by)),
    ];
    if (salah.includes(panjang) || new Set(salah).size !== salah.length) return null;

    return {
      soal:
        `Perhatikan dua vektor pada bidang koordinat berikut. ` +
        `Berapa panjang vektor resultan $\\vec{a} + \\vec{b}$?`,
      gambar: vektorBidang({ ax, ay, bx, by }),
      jawaban: { teks: `$${panjang}$ satuan` },
      distraktor: [
        { teks: `$${salah[0]}$ satuan`,
          alasan: `Keliru. Kedua komponen resultan dijumlahkan begitu saja, padahal panjang vektor diperoleh dari $\\sqrt{x^2+y^2}$, bukan $|x|+|y|$.` },
        { teks: `$${salah[1]}$ satuan`,
          alasan: `Keliru. Hasil akarnya meleset dua satuan. Periksa kembali: $${Math.abs(rx)}^2 + ${Math.abs(ry)}^2 = ${rx * rx + ry * ry}$, dan $\\sqrt{${rx * rx + ry * ry}} = ${panjang}$.` },
        { teks: `$${salah[2]}$ satuan`,
          alasan: `Keliru. Yang dihitung hanya vektor $\\vec{b}$ saja, bukan jumlah keduanya.` },
        { teks: `$${salah[3]}$ satuan`,
          alasan: `Keliru. Panjang kedua vektor dijumlahkan sendiri-sendiri. Panjang resultan tidak sama dengan jumlah panjang, kecuali bila kedua vektor searah.` },
      ],
      pembahasan: {
        konsep:
          "Resultan dua vektor diperoleh dengan menjumlahkan komponennya masing-masing, bukan dengan menjumlahkan panjangnya. Barulah sesudah komponen resultan diketahui, panjangnya dihitung dengan teorema Pythagoras.",
        langkah: [
          `Baca komponen kedua vektor pada gambar: $\\vec{a} = (${ax}, ${ay})$ dan $\\vec{b} = (${bx}, ${by})$.`,
          `Jumlahkan komponennya: $\\vec{a}+\\vec{b} = (${ax}+${bx}, ${ay}+${by}) = (${rx}, ${ry})$.`,
          `Hitung panjangnya: $\\sqrt{${rx}^2 + ${ry}^2} = \\sqrt{${rx * rx} + ${ry * ry}} = \\sqrt{${rx * rx + ry * ry}}$.`,
          `Hasilnya $${panjang}$ satuan.`,
        ],
        kesimpulan: `Panjang vektor resultannya adalah $${panjang}$ satuan.`,
      },
      konteks: `vektor ${ax},${ay} ${bx},${by}`,
      verifikasi: `Diperiksa balik: $${rx}^2 + ${ry}^2 = ${rx * rx + ry * ry} = ${panjang}^2$.`,
    };
  },
};

/* ── Matematika Tingkat Lanjut: mengenali transformasi ───────────────────── */
const TRANSFORMASI = [
  { nama: "Pencerminan terhadap sumbu-x", peta: ([x, y]) => [x, -y], cermin: "x" },
  { nama: "Pencerminan terhadap sumbu-y", peta: ([x, y]) => [-x, y], cermin: "y" },
  { nama: "Rotasi $90^\\circ$ berlawanan arah jarum jam terhadap titik $O$", peta: ([x, y]) => [-y, x], cermin: null },
  { nama: "Rotasi $180^\\circ$ terhadap titik $O$", peta: ([x, y]) => [-x, -y], cermin: null },
];

export const kenaliTransformasi = {
  id: "mtkl-kenali-transformasi",
  subject: "Matematika Tingkat Lanjut",
  materi: "Transformasi geometri",
  subMateri: "Mengenali jenis transformasi dari bayangannya",
  kompetensi:
    "Siswa mampu menentukan jenis transformasi yang memetakan sebuah bangun menjadi bayangannya, dengan membandingkan koordinat titik sudut keduanya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Koordinat kartesius", "Pencerminan dan rotasi"],

  sample(rng) {
    const t = rng.pick(TRANSFORMASI);
    /* Bangunnya dipilih tidak simetris terhadap sumbu mana pun. Segitiga yang
       simetris akan dipetakan menjadi dirinya sendiri oleh dua transformasi
       sekaligus, sehingga soalnya punya dua jawaban benar. */
    const titik = [
      [rng.int(1, 4), rng.int(1, 3)],
      [rng.int(5, 7), rng.int(1, 3)],
      [rng.int(2, 6), rng.int(4, 6)],
    ];
    const bayangan = titik.map(t.peta);

    /* Dua titik sudut yang sejajar mendatar dan berdekatan membuat nama
       koordinatnya bertumpuk — nama seperti "P'2(-3, 6)" lebarnya sendiri
       hampir tiga satuan kisi. Karena itu tiap pasang titik harus berbeda
       tingginya, atau berjarak cukup mendatar. */
    for (let i = 0; i < titik.length; i++) {
      for (let j = i + 1; j < titik.length; j++) {
        const dx = Math.abs(titik[i][0] - titik[j][0]);
        const dy = Math.abs(titik[i][1] - titik[j][1]);
        if (dy < 1 && dx < 3) return null;
        if (dx < 1 && dy < 2) return null;
      }
    }

    // Tidak boleh ada transformasi lain yang menghasilkan bayangan yang sama.
    const sama = (a, b) => a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]);
    const kembar = TRANSFORMASI.filter((u) => sama(titik.map(u.peta), bayangan));
    if (kembar.length !== 1) return null;
    if (sama(titik, bayangan)) return null;

    return {
      soal:
        `Perhatikan bangun $P$ beserta bayangannya $P'$ pada bidang koordinat berikut. ` +
        `Transformasi yang memetakan $P$ menjadi $P'$ adalah ....`,
      gambar: transformasiBidang({ titik, bayangan, jenis: "", sumbuCermin: t.cermin }),
      jawaban: { teks: t.nama },
      distraktor: TRANSFORMASI.filter((u) => u.nama !== t.nama).map((u) => ({
        teks: u.nama,
        alasan:
          `Keliru. Dengan ${turunkan(u.nama)}, titik $(${titik[0][0]}, ${titik[0][1]})$ akan berpindah ke ` +
          `$(${u.peta(titik[0])[0]}, ${u.peta(titik[0])[1]})$, sedangkan pada gambar bayangannya berada di ` +
          `$(${bayangan[0][0]}, ${bayangan[0][1]})$.`,
      })).concat({
        teks: `Translasi oleh $\\begin{pmatrix} ${bayangan[0][0] - titik[0][0]} \\\\ ${bayangan[0][1] - titik[0][1]} \\end{pmatrix}$`,
        alasan:
          `Keliru. Pergeseran itu memang tepat untuk titik pertama, tetapi translasi menggeser SELURUH titik sejauh yang sama. ` +
          `Periksa titik kedua: pada gambar ia berpindah ke $(${bayangan[1][0]}, ${bayangan[1][1]})$, bukan ke ` +
          `$(${titik[1][0] + bayangan[0][0] - titik[0][0]}, ${titik[1][1] + bayangan[0][1] - titik[0][1]})$.`,
      }).slice(0, 4),
      pembahasan: {
        konsep:
          "Jenis transformasi tidak dapat disimpulkan dari satu titik saja. Satu pasang titik cocok untuk banyak transformasi sekaligus; yang menentukan adalah apakah aturan yang sama berlaku untuk SEMUA titik sudutnya.",
        langkah: [
          `Baca koordinat titik sudut bangun $P$ pada gambar: $(${titik.map((p) => p.join(", ")).join(")$, $(")})$.`,
          `Baca koordinat bayangannya $P'$: $(${bayangan.map((p) => p.join(", ")).join(")$, $(")})$.`,
          `Bandingkan pasangan demi pasangan, lalu cari aturan yang berlaku untuk ketiganya.`,
          `Aturan yang cocok adalah ${turunkan(t.nama)}.`,
        ],
        kesimpulan: `Transformasi yang memetakan $P$ menjadi $P'$ adalah ${turunkan(t.nama)}.`,
      },
      konteks: `transformasi ${t.nama} ${titik.flat().join(",")}`,
      verifikasi: `Diperiksa: aturan ini berlaku untuk ketiga titik sudutnya, dan hanya satu dari empat transformasi yang menghasilkan bayangan itu.`,
    };
  },
};

/* ── Matematika Tingkat Lanjut: tanda perbandingan trigonometri ──────────── */
export const tandaTrigonometri = {
  id: "mtkl-tanda-trigonometri",
  subject: "Matematika Tingkat Lanjut",
  materi: "Trigonometri",
  subMateri: "Tanda perbandingan trigonometri tiap kuadran",
  kompetensi:
    "Siswa mampu menentukan tanda sinus, kosinus, dan tangen sebuah sudut dari letak jari-jarinya pada lingkaran satuan.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Lingkaran satuan", "Kuadran"],

  sample(rng) {
    // Sudut dijauhkan dari sumbu, agar kuadrannya tidak meragukan.
    const kuadran = rng.int(1, 4);
    const sudut = (kuadran - 1) * 90 + rng.pick([20, 30, 40, 50, 60, 70]);
    const rad = (sudut * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);

    const tanda = (v) => (v > 0 ? "positif" : "negatif");
    const benar = `$\\sin$ ${tanda(sin)}, $\\cos$ ${tanda(cos)}, $\\tan$ ${tanda(sin / cos)}`;

    const semua = [
      "$\\sin$ positif, $\\cos$ positif, $\\tan$ positif",
      "$\\sin$ positif, $\\cos$ negatif, $\\tan$ negatif",
      "$\\sin$ negatif, $\\cos$ negatif, $\\tan$ positif",
      "$\\sin$ negatif, $\\cos$ positif, $\\tan$ negatif",
    ];
    const namaKuadran = ["I", "II", "III", "IV"];

    return {
      soal:
        `Perhatikan lingkaran satuan berikut. ` +
        `Berdasarkan letak jari-jari pada gambar, tanda perbandingan trigonometri untuk sudut $${sudut}^\\circ$ adalah ....`,
      gambar: lingkaranSatuan({ sudut }),
      jawaban: { teks: benar },
      distraktor: semua
        .filter((s) => s !== benar)
        .map((s, i) => ({
          teks: s,
          alasan:
            `Keliru. Susunan tanda itu berlaku untuk kuadran ${namaKuadran[semua.indexOf(s)]}, ` +
            `sedangkan pada gambar jari-jarinya berada di kuadran ${namaKuadran[kuadran - 1]}.`,
        }))
        /* Pilihan keempat: tanda tangennya saja yang dibalik. Semula dipakai
           "sin dan cos tertukar", tetapi pada kuadran I dan III kedua tandanya
           sama sehingga pilihan itu menjadi salinan persis kuncinya — dan
           seluruh soal kuadran I dan III gagal terbentuk tanpa satu pun pesan. */
        .concat({
          teks: `$\\sin$ ${tanda(sin)}, $\\cos$ ${tanda(cos)}, $\\tan$ ${tanda(-sin / cos)}`,
          alasan:
            `Keliru pada tangennya saja. Tangen adalah $\\sin$ dibagi $\\cos$; ` +
            `karena keduanya ${sin * cos > 0 ? "setanda" : "berlawanan tanda"}, hasil baginya bernilai ${tanda(sin / cos)}.`,
        })
        .slice(0, 4),
      pembahasan: {
        konsep:
          "Pada lingkaran satuan, kosinus adalah panjang proyeksi mendatar dan sinus adalah panjang proyeksi tegak. Tandanya karena itu mengikuti arah proyeksinya: ke kanan dan ke atas bernilai positif, ke kiri dan ke bawah bernilai negatif. Tangen adalah hasil bagi keduanya, sehingga tandanya positif bila keduanya setanda.",
        langkah: [
          `Tentukan letak jari-jarinya pada gambar: sudut $${sudut}^\\circ$ berada di kuadran ${namaKuadran[kuadran - 1]}.`,
          `Baca arah proyeksi mendatarnya: ke ${cos > 0 ? "kanan" : "kiri"}, sehingga $\\cos$ bernilai ${tanda(cos)}.`,
          `Baca arah proyeksi tegaknya: ke ${sin > 0 ? "atas" : "bawah"}, sehingga $\\sin$ bernilai ${tanda(sin)}.`,
          `Tangen adalah $\\sin$ dibagi $\\cos$, jadi tandanya ${tanda(sin / cos)}.`,
        ],
        kesimpulan: `Untuk sudut $${sudut}^\\circ$: ${benar}.`,
      },
      konteks: `trigonometri kuadran ${kuadran} ${sudut}`,
      verifikasi: `Dapat diperiksa pada gambarnya: jari-jari sudut $${sudut}^\\circ$ tergambar di kuadran ${namaKuadran[kuadran - 1]}.`,
    };
  },
};

/* ── Fisika: lensa cembung ───────────────────────────────────────────────── */
export const jarakBayanganLensa = {
  id: "fis-lensa-cembung",
  subject: "Fisika",
  materi: "Optika geometri",
  subMateri: "Jarak bayangan pada lensa cembung",
  kompetensi:
    "Siswa mampu menghitung jarak bayangan pada lensa cembung dari jarak benda dan jarak fokus yang terbaca pada bagan sinar.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Rumus lensa", "Sifat bayangan"],

  sample(rng) {
    /* Pasangan jarak dicari, bukan ditebak dari kelipatan tetap. Dengan
       kelipatan tetap, hanya tiga pasangan yang menghasilkan jarak bayangan
       bilangan bulat, dan famili ini hanya sanggup tiga soal untuk lima paket. */
    const jarakFokus = rng.pick([6, 8, 10, 12, 15, 18, 20, 24, 30]);
    /* Jarak benda dibatasi antara 1,5 dan 3 kali jarak fokus. Di luar selang
       itu perbesarannya menjadi sangat kecil atau sangat besar, sehingga panah
       bayangan pada bagan menjadi lebih pendek daripada kepala panahnya sendiri
       — atau justru menjulur keluar kanvas. */
    const kemungkinan = [];
    for (let s = Math.ceil(jarakFokus * 1.5); s <= jarakFokus * 3; s++) {
      if ((s * jarakFokus) % (s - jarakFokus) === 0 && s % 2 === 0) kemungkinan.push(s);
    }
    if (!kemungkinan.length) return null;
    const jarakBenda = rng.pick(kemungkinan);

    const bayangan = (jarakBenda * jarakFokus) / (jarakBenda - jarakFokus);
    if (!Number.isInteger(bayangan)) return null;
    // Benda di dalam titik fokus menghasilkan bayangan maya; bagannya berbeda.
    if (jarakBenda <= jarakFokus) return null;

    const salah = [jarakBenda - jarakFokus, jarakBenda + jarakFokus, jarakFokus * 2, jarakBenda / 2];
    if (salah.includes(bayangan) || new Set(salah).size !== salah.length) return null;
    if (salah.some((v) => !Number.isInteger(v))) return null;

    return {
      soal:
        `Perhatikan bagan sinar pada lensa cembung berikut. ` +
        `Berdasarkan jarak benda dan jarak fokus yang tertera pada gambar, berapa jarak bayangan dari lensa?`,
      gambar: lensaCembung({ jarakBenda, jarakFokus }),
      jawaban: { teks: `$${bayangan}\\text{ cm}$` },
      distraktor: [
        { teks: `$${salah[0]}\\text{ cm}$`,
          alasan: `Keliru. Jarak fokus dikurangkan dari jarak benda. Rumus lensa menghubungkan KEBALIKAN ketiga jaraknya, bukan jaraknya langsung.` },
        { teks: `$${salah[1]}\\text{ cm}$`,
          alasan: `Keliru. Kedua jarak dijumlahkan begitu saja, padahal yang berlaku adalah $\\frac{1}{f} = \\frac{1}{s} + \\frac{1}{s'}$.` },
        { teks: `$${salah[2]}\\text{ cm}$`,
          alasan: `Keliru. Angka itu adalah letak titik $2F$, yang hanya menjadi jarak bayangan bila bendanya juga tepat di $2F$ — dan pada gambar bendanya tidak di sana.` },
        { teks: `$${salah[3]}\\text{ cm}$`,
          alasan: `Keliru. Jarak bendanya dibagi dua tanpa melibatkan jarak fokus sama sekali.` },
      ],
      pembahasan: {
        konsep:
          "Rumus lensa berlaku untuk kebalikan jaraknya, bukan jaraknya sendiri: $\\frac{1}{f} = \\frac{1}{s} + \\frac{1}{s'}$. Karena itu jarak bayangan tidak pernah diperoleh dengan menjumlahkan atau mengurangkan jarak benda dan jarak fokus secara langsung.",
        langkah: [
          `Baca kedua angka pada gambar: $s = ${jarakBenda}\\text{ cm}$ dan $f = ${jarakFokus}\\text{ cm}$.`,
          `Susun rumusnya: $\\frac{1}{s'} = \\frac{1}{f} - \\frac{1}{s} = \\frac{1}{${jarakFokus}} - \\frac{1}{${jarakBenda}}$.`,
          `Samakan penyebutnya: $\\frac{1}{s'} = \\frac{${jarakBenda} - ${jarakFokus}}{${jarakBenda * jarakFokus}} = \\frac{${jarakBenda - jarakFokus}}{${jarakBenda * jarakFokus}}$.`,
          `Balikkan: $s' = \\frac{${jarakBenda * jarakFokus}}{${jarakBenda - jarakFokus}} = ${bayangan}\\text{ cm}$.`,
        ],
        kesimpulan: `Jarak bayangan dari lensa adalah $${bayangan}\\text{ cm}$.`,
      },
      konteks: `lensa ${jarakBenda} ${jarakFokus}`,
      verifikasi: `Diperiksa balik: $\\frac{1}{${jarakBenda}} + \\frac{1}{${bayangan}} = \\frac{1}{${jarakFokus}}$.`,
    };
  },
};

/* ── Fisika: katrol majemuk ──────────────────────────────────────────────── */
/* Adegan pemakaian katrol di dunia nyata. Selain membedakan soal ini dari soal
   tuas, keragaman adegannya juga melipatgandakan persediaan variannya. */
const ADEGAN_KATROL = [
  { pelaku: "Seorang pekerja bangunan", kerja: "menaikkan peti semen ke lantai dua", benda: "peti" },
  { pelaku: "Petugas gudang", kerja: "mengangkat drum berisi oli ke rak paling atas", benda: "drum" },
  { pelaku: "Seorang nelayan", kerja: "menarik jangkar ke atas dermaga", benda: "jangkar" },
  { pelaku: "Regu penyelamat", kerja: "mengangkat balok beton dari dalam lubang", benda: "balok" },
  { pelaku: "Seorang montir", kerja: "menurunkan mesin mobil dari dudukannya", benda: "mesin" },
  { pelaku: "Petugas pelabuhan", kerja: "menaikkan peti kemas kecil ke atas truk", benda: "peti kemas" },
];

export const gayaKatrol = {
  id: "fis-katrol-majemuk",
  subject: "Fisika",
  materi: "Pesawat sederhana",
  subMateri: "Keuntungan mekanis katrol majemuk",
  kompetensi:
    "Siswa mampu menentukan gaya kuasa pada sistem katrol majemuk dengan menghitung banyaknya tali penyangga pada gambarnya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Keuntungan mekanis", "Berat benda"],

  sample(rng) {
    /* Soal ini pernah MATI TOTAL: tiga puluh variannya tertolak seluruhnya
       ketika dijalankan sesudah `fis-tuas`, sebab batang soalnya nyaris
       kembar — sama-sama "beban seberat X N ... dalam keadaan setimbang ...
       berapa besar gaya kuasa yang diperlukan". Penyaring kemiripannya benar;
       yang salah penulisan soalnya. Karena itu soal ini kini berpijak pada
       ADEGAN NYATA dan menanyakan "gaya tarik pada ujung tali", bukan
       pengulangan kalimat baku yang sama. */
    const adegan = rng.pick(ADEGAN_KATROL);
    const taliPenyangga = rng.pick([2, 3, 4, 5, 6]);
    const kuasa = rng.kelipatan(50, 400, 25);
    const beban = kuasa * taliPenyangga;

    const salah = [beban, kuasa * 2, beban - kuasa, Math.round(beban / (taliPenyangga + 1))];
    if (salah.includes(kuasa) || new Set(salah).size !== salah.length) return null;

    return {
      soal:
        `${adegan.pelaku} ${adegan.kerja} memakai sistem katrol pada gambar berikut. ` +
        `Berat ${adegan.benda} itu $${ribuan(beban)}\\text{ N}$. ` +
        `Berapa gaya tarik yang harus diberikan pada ujung talinya?`,
      gambar: katrol({ taliPenyangga, labelBeban: `w = ${ribuan(beban)} N` }),
      jawaban: { teks: `$${ribuan(kuasa)}\\text{ N}$` },
      distraktor: [
        { teks: `$${ribuan(salah[0])}\\text{ N}$`,
          alasan: `Keliru. Angka ini adalah berat bebannya sendiri. Bila gaya kuasa sama dengan beban, katrolnya tidak meringankan apa pun.` },
        { teks: `$${ribuan(salah[1])}\\text{ N}$`,
          alasan: `Keliru. Beban dibagi dua, seolah tali penyangganya selalu dua. Pada gambar ada $${taliPenyangga}$ tali.` },
        { teks: `$${ribuan(salah[2])}\\text{ N}$`,
          alasan: `Keliru. Beban dikurangi gaya kuasanya. Hubungan keduanya pembagian oleh banyaknya tali, bukan pengurangan.` },
        { teks: `$${ribuan(salah[3])}\\text{ N}$`,
          alasan: `Keliru. Tali yang ditarik ikut terhitung sebagai penyangga. Yang menanggung beban hanya tali yang menghubungkan katrol bergerak ke atas.` },
      ],
      pembahasan: {
        konsep:
          "Pada katrol majemuk, berat beban ditanggung bersama oleh seluruh tali yang menyangga katrol bergeraknya. Banyaknya tali itulah keuntungan mekanisnya, dan gaya kuasa yang diperlukan menjadi berat beban dibagi bilangan tersebut.",
        langkah: [
          `Hitung tali penyangga pada gambar: ada $${taliPenyangga}$ tali.`,
          `Keuntungan mekanisnya karena itu $${taliPenyangga}$.`,
          `Bagi berat bebannya: $F = \\frac{${ribuan(beban)}}{${taliPenyangga}} = ${ribuan(kuasa)}\\text{ N}$.`,
        ],
        kesimpulan: `Gaya kuasa yang diperlukan adalah $${ribuan(kuasa)}\\text{ N}$.`,
      },
      konteks: `katrol ${taliPenyangga} ${beban}`,
      verifikasi: `Diperiksa balik: $${ribuan(kuasa)} \\times ${taliPenyangga} = ${ribuan(beban)}\\text{ N}$, sama dengan berat bebannya.`,
    };
  },
};

/* ── Kimia: laju reaksi rata-rata ────────────────────────────────────────── */
export const lajuRataRata = {
  id: "kim-laju-rata-rata",
  subject: "Kimia",
  materi: "Laju reaksi",
  subMateri: "Laju reaksi rata-rata dari grafik",
  kompetensi:
    "Siswa mampu menghitung laju reaksi rata-rata dari grafik penurunan kadar pereaksi terhadap waktu.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Kemolaran", "Laju reaksi"],

  sample(rng) {
    const zat = rng.pick(["N₂O₅", "H₂O₂", "SO₂Cl₂", "NO₂"]);
    const waktu = rng.pick([20, 25, 40, 50, 80, 100]);

    /* Seluruh kadar dihitung dalam SERATUSAN molar sebagai bilangan bulat,
       baru dibagi seratus di akhir. Dijumlahkan langsung sebagai pecahan
       desimal, $0{,}4 + 0{,}2$ menghasilkan 0,6000000000000001 — dan angka
       itu benar-benar tercetak apa adanya sebagai label pada grafiknya. */
    const turunPer100 = rng.pick([20, 25, 40, 50, 60]);
    const awalPer100 = turunPer100 + rng.pick([10, 20, 25]);
    const akhirPer100 = awalPer100 - turunPer100;
    if (akhirPer100 <= 5) return null;

    const turun = turunPer100 / 100;
    const awal = awalPer100 / 100;
    const akhir = akhirPer100 / 100;

    // Laju dinyatakan dalam 10^-3 M/detik agar angkanya tidak berekor panjang.
    const laju = (turunPer100 * 10) / waktu;
    if (!Number.isInteger(laju)) return null;

    const salah = [
      Math.round((awalPer100 * 10) / waktu),
      Math.round((akhirPer100 * 10) / waktu),
      laju * 2,
      turunPer100,
    ];
    if (salah.includes(laju) || new Set(salah).size !== salah.length) return null;

    return {
      soal:
        `Perhatikan grafik penurunan kadar ${zat} terhadap waktu berikut. ` +
        `Berapa laju reaksi rata-rata berkurangnya ${zat} selama selang waktu itu, ` +
        `dinyatakan dalam $10^{-3}\\text{ M/detik}$?`,
      gambar: lajuReaksi({ awal, akhir, waktu, zat }),
      jawaban: { teks: `$${laju} \\times 10^{-3}\\text{ M/detik}$` },
      distraktor: [
        { teks: `$${salah[0]} \\times 10^{-3}\\text{ M/detik}$`,
          alasan: `Keliru. Yang dibagi adalah kadar AWAL saja, bukan selisih kadar awal dan akhir. Laju mengukur perubahan, bukan keadaan.` },
        { teks: `$${salah[1]} \\times 10^{-3}\\text{ M/detik}$`,
          alasan: `Keliru. Yang dibagi adalah kadar AKHIR saja. Perhatikan bahwa yang berkurang adalah selisih kedua titik pada grafiknya.` },
        { teks: `$${salah[2]} \\times 10^{-3}\\text{ M/detik}$`,
          alasan: `Keliru. Hasilnya dikalikan dua. Laju rata-rata cukup membagi selisih kadar dengan selang waktunya, sekali saja.` },
        { teks: `$${salah[3]} \\times 10^{-3}\\text{ M/detik}$`,
          alasan: `Keliru. Yang dilaporkan hanya besarnya penurunan kadar, tanpa dibagi dengan selang waktunya — itu satuan molar, bukan molar per detik.` },
      ],
      pembahasan: {
        konsep:
          "Laju reaksi rata-rata adalah perubahan kadar dibagi selang waktunya. Untuk pereaksi, kadarnya berkurang, sehingga yang dipakai adalah selisih kadar awal dikurangi kadar akhir.",
        langkah: [
          `Baca kedua titik yang ditandai pada grafik: kadar awal $${desimal(awal)}\\text{ M}$ dan kadar akhir $${desimal(akhir)}\\text{ M}$.`,
          `Hitung penurunannya: $${desimal(awal)} - ${desimal(akhir)} = ${desimal(turun)}\\text{ M}$.`,
          `Baca selang waktunya pada sumbu datar: $${waktu}\\text{ detik}$.`,
          `Bagi keduanya: $\\frac{${desimal(turun)}}{${waktu}} = ${laju} \\times 10^{-3}\\text{ M/detik}$.`,
        ],
        kesimpulan: `Laju reaksi rata-ratanya adalah $${laju} \\times 10^{-3}\\text{ M/detik}$.`,
      },
      konteks: `laju ${zat} ${awal} ${akhir} ${waktu}`,
      verifikasi: `Diperiksa balik: $${laju} \\times 10^{-3} \\times ${waktu} = ${desimal(turun)}\\text{ M}$, sama dengan penurunan kadarnya.`,
    };
  },
};

/* ── Kimia: golongan dan periode dari model atom ─────────────────────────── */
const UNSUR = [
  { lambang: "Li", nomorAtom: 3, kulit: [2, 1] },
  { lambang: "Be", nomorAtom: 4, kulit: [2, 2] },
  { lambang: "B", nomorAtom: 5, kulit: [2, 3] },
  { lambang: "C", nomorAtom: 6, kulit: [2, 4] },
  { lambang: "N", nomorAtom: 7, kulit: [2, 5] },
  { lambang: "O", nomorAtom: 8, kulit: [2, 6] },
  { lambang: "F", nomorAtom: 9, kulit: [2, 7] },
  { lambang: "Na", nomorAtom: 11, kulit: [2, 8, 1] },
  { lambang: "Mg", nomorAtom: 12, kulit: [2, 8, 2] },
  { lambang: "Al", nomorAtom: 13, kulit: [2, 8, 3] },
  { lambang: "Si", nomorAtom: 14, kulit: [2, 8, 4] },
  { lambang: "P", nomorAtom: 15, kulit: [2, 8, 5] },
  { lambang: "S", nomorAtom: 16, kulit: [2, 8, 6] },
  { lambang: "Cl", nomorAtom: 17, kulit: [2, 8, 7] },
  { lambang: "K", nomorAtom: 19, kulit: [2, 8, 8, 1] },
  { lambang: "Ca", nomorAtom: 20, kulit: [2, 8, 8, 2] },
];
const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export const golonganPeriode = {
  id: "kim-golongan-periode",
  subject: "Kimia",
  materi: "Struktur atom",
  subMateri: "Golongan dan periode dari susunan elektron",
  kompetensi:
    "Siswa mampu menentukan golongan dan periode sebuah unsur dari banyaknya kulit dan banyaknya elektron pada kulit terluar.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Konfigurasi elektron", "Sistem periodik"],

  sample(rng) {
    const u = rng.pick(UNSUR);
    const periode = u.kulit.length;
    const golongan = u.kulit[u.kulit.length - 1];
    const benar = `Golongan ${ROMAWI[golongan - 1]}A, periode ${periode}`;

    const salah = [
      `Golongan ${ROMAWI[periode - 1]}A, periode ${golongan}`,
      `Golongan ${ROMAWI[Math.min(7, golongan)]}A, periode ${periode}`,
      `Golongan ${ROMAWI[golongan - 1]}A, periode ${periode + 1}`,
      `Golongan ${ROMAWI[Math.min(7, Math.max(0, u.nomorAtom % 8))]}A, periode ${periode}`,
    ];
    if (salah.includes(benar) || new Set(salah).size !== salah.length) return null;

    return {
      soal:
        `Perhatikan model atom berikut. ` +
        `Berdasarkan susunan elektron pada gambar, unsur tersebut terletak pada ....`,
      gambar: modelAtom({ kulit: u.kulit, lambang: u.lambang, nomorAtom: u.nomorAtom }),
      jawaban: { teks: benar },
      distraktor: [
        { teks: salah[0],
          alasan: `Keliru. Golongan dan periode tertukar. Golongan ditentukan elektron pada kulit TERLUAR, sedangkan periode ditentukan BANYAKNYA kulit.` },
        { teks: salah[1],
          alasan: `Keliru. Nomor golongannya meleset satu. Pada gambar, kulit terluarnya berisi $${golongan}$ elektron.` },
        { teks: salah[2],
          alasan: `Keliru. Banyaknya kulit terhitung satu lebih banyak. Hitung kembali lingkaran pada gambar: ada $${periode}$ kulit.` },
        { teks: salah[3],
          alasan: `Keliru. Golongan ditentukan dari elektron kulit terluar, bukan dari sisa pembagian nomor atomnya.` },
      ],
      pembahasan: {
        konsep:
          "Letak unsur golongan utama dalam sistem periodik terbaca langsung dari susunan elektronnya: banyaknya kulit menunjukkan periodenya, dan banyaknya elektron pada kulit terluar menunjukkan nomor golongannya.",
        langkah: [
          `Hitung kulit pada gambar: ${u.kulit.map((n, i) => `${"KLMNO"[i]} = ${n}`).join(", ")}.`,
          `Banyaknya kulit ada $${periode}$, sehingga unsur ini berada pada periode $${periode}$.`,
          `Kulit terluarnya berisi $${golongan}$ elektron, sehingga golongannya ${ROMAWI[golongan - 1]}A.`,
          `Periksa dengan nomor atomnya: $${u.kulit.join(" + ")} = ${u.nomorAtom}$, sesuai dengan yang tertera pada inti.`,
        ],
        kesimpulan: `Unsur ${u.lambang} terletak pada golongan ${ROMAWI[golongan - 1]}A, periode $${periode}$.`,
      },
      konteks: `atom ${u.lambang}`,
      verifikasi: `Diperiksa balik: jumlah elektron seluruh kulit $${u.kulit.join(" + ")} = ${u.nomorAtom}$, sama dengan nomor atomnya.`,
    };
  },
};

/* ── Biologi: jaring-jaring makanan ──────────────────────────────────────── */
const JARING = [
  /* Tiap panah harus naik TEPAT satu tingkat. Susunan lama memuat "Katak →
     Ular" padahal keduanya ditaruh pada tingkat yang sama, sehingga panahnya
     tergambar mendatar melintasi seluruh bagan — dan lebih buruk lagi, ia
     mengajarkan bahwa pemangsa dan mangsanya berada pada tingkat trofik yang
     sama. `jaringMakanan` sekarang menolak susunan semacam itu. */
  {
    tingkat: [["Rumput"], ["Belalang", "Tikus"], ["Katak", "Ular"], ["Elang"]],
    panah: [["Rumput", "Belalang"], ["Rumput", "Tikus"], ["Belalang", "Katak"],
      ["Belalang", "Ular"], ["Tikus", "Ular"], ["Katak", "Elang"], ["Ular", "Elang"]],
  },
  {
    tingkat: [["Fitoplankton"], ["Zooplankton", "Udang"], ["Ikan kecil", "Kepiting"], ["Ikan besar"]],
    panah: [["Fitoplankton", "Zooplankton"], ["Fitoplankton", "Udang"],
      ["Zooplankton", "Ikan kecil"], ["Udang", "Kepiting"], ["Udang", "Ikan kecil"],
      ["Ikan kecil", "Ikan besar"], ["Kepiting", "Ikan besar"]],
  },
  {
    tingkat: [["Padi"], ["Wereng", "Burung pipit"], ["Laba-laba", "Ular sawah"], ["Burung hantu"]],
    panah: [["Padi", "Wereng"], ["Padi", "Burung pipit"], ["Wereng", "Laba-laba"],
      ["Burung pipit", "Ular sawah"], ["Wereng", "Ular sawah"],
      ["Laba-laba", "Burung hantu"], ["Ular sawah", "Burung hantu"]],
  },
  {
    tingkat: [["Lumut"], ["Siput", "Ulat", "Kutu daun"], ["Kadal", "Burung jalak"], ["Musang"]],
    panah: [["Lumut", "Siput"], ["Lumut", "Ulat"], ["Lumut", "Kutu daun"],
      ["Siput", "Kadal"], ["Ulat", "Kadal"], ["Ulat", "Burung jalak"],
      ["Kutu daun", "Burung jalak"], ["Kadal", "Musang"], ["Burung jalak", "Musang"]],
  },
  {
    tingkat: [["Alga"], ["Keong", "Berudu"], ["Ikan mujair", "Capung"], ["Bangau"]],
    panah: [["Alga", "Keong"], ["Alga", "Berudu"], ["Keong", "Ikan mujair"],
      ["Berudu", "Ikan mujair"], ["Berudu", "Capung"],
      ["Ikan mujair", "Bangau"], ["Capung", "Bangau"]],
  },
  {
    tingkat: [["Daun jati"], ["Rayap", "Jangkrik", "Belalang kayu"], ["Cicak", "Ayam hutan"], ["Elang jawa"]],
    panah: [["Daun jati", "Rayap"], ["Daun jati", "Jangkrik"], ["Daun jati", "Belalang kayu"],
      ["Rayap", "Cicak"], ["Jangkrik", "Cicak"], ["Jangkrik", "Ayam hutan"],
      ["Belalang kayu", "Ayam hutan"], ["Cicak", "Elang jawa"], ["Ayam hutan", "Elang jawa"]],
  },
  {
    tingkat: [["Sawi"], ["Ulat kubis", "Belalang"], ["Burung gereja", "Katak sawah"], ["Ular tanah"]],
    panah: [["Sawi", "Ulat kubis"], ["Sawi", "Belalang"], ["Ulat kubis", "Burung gereja"],
      ["Belalang", "Burung gereja"], ["Belalang", "Katak sawah"],
      ["Burung gereja", "Ular tanah"], ["Katak sawah", "Ular tanah"]],
  },
];

export const bacaJaringMakanan = {
  id: "bio-jaring-makanan",
  subject: "Biologi",
  materi: "Ekosistem",
  subMateri: "Membaca jaring-jaring makanan",
  kompetensi:
    "Siswa mampu menelusuri aliran energi pada jaring-jaring makanan serta menghitung banyaknya pemangsa sebuah makhluk hidup.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Rantai makanan", "Tingkat trofik"],
  /* Jati diri soal ini terletak pada PASANGAN jaring dan makhluk yang
     ditanyakan, bukan pada angkanya. Angka jawabannya memang hanya berkisar
     dua sampai empat, sehingga bila dibedakan lewat sidik angka seperti famili
     hitungan, seluruh jaring yang berbeda akan dianggap soal yang sama. */
  berbasisKurasi: true,

  sample(rng) {
    const j = rng.pick(JARING);
    const semua = j.tingkat.flat();

    /* Makhluk yang ditanyakan harus punya lebih dari satu pemangsa, sebab
       itulah yang membedakan jaring-jaring dari rantai lurus — dan hanya bisa
       diperoleh dengan menelusuri panahnya, bukan urutan kiri ke kanan. */
    const hitung = (n) => j.panah.filter(([dari]) => dari === n).length;
    const kandidat = semua.filter((n) => hitung(n) >= 2);
    if (!kandidat.length) return null;
    const sasaran = rng.pick(kandidat);
    const jumlah = hitung(sasaran);

    /* Distraktor "jumlah dikurangi satu" sempat dipakai, tetapi ia bertabrakan
       dengan banyaknya panah masuk setiap kali makhluknya punya satu makanan —
       dan itu keadaan yang paling lazim, sehingga hampir seluruh soal gugup
       terbentuk. Diganti "jumlah ditambah dua" yang tidak pernah berimpit. */
    const masuk = j.panah.filter(([, ke]) => ke === sasaran).length;
    const salah = [jumlah + 1, jumlah + 2, masuk, semua.length - 1];
    if (salah.includes(jumlah) || new Set(salah).size !== salah.length) return null;
    if (salah.some((v) => v < 1)) return null;

    return {
      soal:
        `Perhatikan jaring-jaring makanan berikut. ` +
        `Berdasarkan bagan tersebut, berapa jenis makhluk hidup yang memangsa ${turunkan(sasaran)}?`,
      gambar: jaringMakanan(j),
      jawaban: { teks: `$${jumlah}$ jenis` },
      distraktor: [
        { teks: `$${salah[0]}$ jenis`,
          alasan: `Keliru. Ada satu panah yang terhitung dua kali. Telusuri kembali panah yang KELUAR dari ${turunkan(sasaran)}.` },
        { teks: `$${salah[1]}$ jenis`,
          alasan: `Keliru. Ada dua panah yang terhitung berlebih. Hanya panah yang BERPANGKAL di kotak ${turunkan(sasaran)} yang menunjuk pemangsanya.` },
        { teks: `$${salah[2]}$ jenis`,
          alasan: `Keliru. Yang dihitung adalah panah yang MASUK, yaitu makanan ${turunkan(sasaran)} — bukan pemangsanya.` },
        { teks: `$${salah[3]}$ jenis`,
          alasan: `Keliru. Seluruh makhluk lain dihitung sebagai pemangsa, padahal hanya yang terhubung panah keluar yang memangsanya.` },
      ],
      pembahasan: {
        konsep:
          "Pada jaring-jaring makanan, arah panah menyatakan aliran energi: dari yang dimakan menuju yang memakan. Karena itu pemangsa sebuah makhluk hidup adalah ujung dari panah yang KELUAR darinya, dan satu makhluk boleh dimangsa lebih dari satu jenis — inilah yang membedakan jaring-jaring dari rantai makanan yang lurus.",
        langkah: [
          `Temukan kotak ${turunkan(sasaran)} pada bagan.`,
          `Telusuri panah yang keluar dari kotak itu, bukan yang masuk ke dalamnya.`,
          `Hitung ujung panahnya: ada $${jumlah}$ jenis.`,
        ],
        kesimpulan: `Ada $${jumlah}$ jenis makhluk hidup yang memangsa ${turunkan(sasaran)}.`,
      },
      konteks: `jaring ${j.tingkat[0][0]} ${sasaran}`,
      verifikasi: `Dapat dihitung ulang pada gambarnya: panah yang berpangkal di kotak ${sasaran} berjumlah $${jumlah}$.`,
    };
  },
};

/* ── Geografi: profil lapisan tanah ──────────────────────────────────────── */
export const bacaLapisanTanah = {
  id: "geo-baca-lapisan-tanah",
  subject: "Geografi",
  materi: "Tanah",
  subMateri: "Membaca profil lapisan tanah",
  kompetensi:
    "Siswa mampu membaca tebal tiap lapisan pada profil tanah serta menghitung kedalaman gabungan beberapa lapisan.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "gambar",
  prasyarat: ["Horizon tanah", "Penjumlahan"],

  sample(rng) {
    const serasah = rng.int(4, 12);
    const atas = rng.kelipatan(15, 40, 5);
    const bawah = rng.kelipatan(30, 70, 5);
    const induk = rng.kelipatan(40, 90, 5);
    const subur = serasah + atas;
    const total = serasah + atas + bawah + induk;

    const nilai = [serasah, atas, bawah, induk, subur, total];
    if (new Set(nilai).size !== nilai.length) return null;

    const lapisan = [
      { nama: "Serasah", tebal: serasah, arsir: 0 },
      { nama: "Tanah atas", tebal: atas, arsir: 45 },
      { nama: "Tanah bawah", tebal: bawah, arsir: -45 },
      { nama: "Batuan induk", tebal: induk, arsir: 90 },
    ];

    return {
      soal:
        `Perhatikan profil lapisan tanah berikut. ` +
        `Lapisan yang paling banyak mengandung bahan organik adalah serasah dan tanah atas. ` +
        `Berapa sentimeter tebal kedua lapisan itu bila digabungkan?`,
      gambar: lapisanTanah({ lapisan, judul: `Profil tanah di ${rng.pick(KOTA)}` }),
      jawaban: { teks: `$${subur}\\text{ cm}$` },
      distraktor: [
        { teks: `$${atas}\\text{ cm}$`,
          alasan: `Keliru. Hanya lapisan tanah atas yang dihitung; serasah di permukaannya belum ditambahkan.` },
        { teks: `$${serasah + atas + bawah}\\text{ cm}$`,
          alasan: `Keliru. Lapisan tanah bawah ikut dijumlahkan, padahal yang diminta hanya dua lapisan teratas.` },
        { teks: `$${total}\\text{ cm}$`,
          alasan: `Keliru. Seluruh lapisan dijumlahkan, termasuk batuan induk yang tidak mengandung bahan organik sama sekali.` },
        { teks: `$${bawah}\\text{ cm}$`,
          alasan: `Keliru. Yang dibaca adalah lapisan tanah bawah, bukan kedua lapisan teratas.` },
      ],
      pembahasan: {
        konsep:
          "Profil tanah tersusun berlapis dari permukaan ke bawah. Serasah dan tanah atas adalah lapisan yang paling kaya bahan organik, sebab di situlah sisa tumbuhan dan hewan diuraikan. Tebal tiap lapisan dibaca dari keterangan di sampingnya, bukan ditaksir dari tinggi petaknya.",
        langkah: [
          `Baca tebal lapisan serasah pada gambar: $${serasah}\\text{ cm}$.`,
          `Baca tebal lapisan tanah atas: $${atas}\\text{ cm}$.`,
          `Jumlahkan keduanya: $${serasah} + ${atas} = ${subur}\\text{ cm}$.`,
        ],
        kesimpulan: `Tebal kedua lapisan itu bila digabungkan adalah $${subur}\\text{ cm}$.`,
      },
      konteks: `lapisan tanah ${serasah}-${atas}-${bawah}-${induk}`,
      verifikasi: `Dapat dijumlahkan ulang dari keterangan gambarnya: $${serasah} + ${atas} = ${subur}$.`,
    };
  },
};

/* ── Sosiologi: jaringan interaksi ───────────────────────────────────────── */
export const bacaJaringanInteraksi = {
  id: "sos-baca-jaringan",
  subject: "Sosiologi",
  materi: "Interaksi sosial",
  subMateri: "Membaca jaringan interaksi warga",
  kompetensi:
    "Siswa mampu membaca bagan jaringan interaksi serta menentukan individu yang paling banyak berhubungan dengan individu lain.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Interaksi sosial", "Kelompok sosial"],

  sample(rng) {
    const orang = rng.shuffle(NAMA).slice(0, 6);
    const [a, b, c, d, e, f] = orang;

    /* Susunan hubungan disusun agar tepat satu orang paling banyak
       berhubungan. Bila ada dua yang sama banyak, soalnya punya dua jawaban
       benar dan tidak dapat dipakai. */
    const hubungan = rng.pick([
      [[a, b], [a, c], [a, d], [a, e], [b, c], [d, f]],
      [[a, b], [b, c], [b, d], [b, e], [c, f], [e, f]],
      [[a, c], [b, c], [c, d], [c, e], [a, b], [d, f]],
    ]);

    const derajat = (n) => hubungan.filter(([x, y]) => x === n || y === n).length;
    const urut = orang.slice().sort((x, y) => derajat(y) - derajat(x));
    if (derajat(urut[0]) === derajat(urut[1])) return null;
    const sasaran = urut[0];
    const paling = derajat(sasaran);

    return {
      soal:
        `Perhatikan bagan jaringan interaksi warga berikut. ` +
        `Setiap garis menunjukkan hubungan langsung antara dua warga. ` +
        `Warga yang paling banyak berhubungan langsung dengan warga lain adalah ....`,
      gambar: jaringanInteraksi({
        orang, hubungan, judul: `Jaringan interaksi warga RT 04 ${rng.pick(KOTA)}`,
      }),
      jawaban: { teks: sasaran },
      distraktor: urut.slice(1, 5).map((n) => ({
        teks: n,
        alasan:
          `Keliru. Pada bagan, ${n} terhubung dengan $${derajat(n)}$ warga, ` +
          `sedangkan ${sasaran} terhubung dengan $${paling}$ warga.`,
      })),
      pembahasan: {
        konsep:
          "Pada bagan jaringan, kedudukan seseorang tidak ditentukan oleh letak lingkarannya, melainkan oleh banyaknya garis yang menyentuhnya. Orang yang paling banyak terhubung berperan sebagai penghubung antarkelompok, dan lewat dialah kabar serta pengaruh paling cepat menyebar.",
        langkah: [
          `Telusuri garis yang menyentuh tiap lingkaran satu per satu.`,
          `Hitung banyaknya: ${orang.map((n) => `${n} $${derajat(n)}$`).join(", ")}.`,
          `Bandingkan hasilnya; yang terbanyak adalah ${sasaran} dengan $${paling}$ hubungan.`,
        ],
        kesimpulan: `Warga yang paling banyak berhubungan langsung adalah ${sasaran}, dengan $${paling}$ hubungan.`,
      },
      konteks: `jaringan ${sasaran} ${hubungan.length}`,
      verifikasi: `Dapat dihitung ulang pada gambarnya: garis yang menyentuh lingkaran ${sasaran} berjumlah $${paling}$.`,
    };
  },
};

/** Huruf pertama menjadi kecil, untuk disisipkan di tengah kalimat. */
function turunkan(s) {
  return String(s).charAt(0).toLowerCase() + String(s).slice(1);
}

export const BERGAMBAR_LANJUT = [
  vektorResultan,
  kenaliTransformasi,
  tandaTrigonometri,
  jarakBayanganLensa,
  gayaKatrol,
  lajuRataRata,
  golonganPeriode,
  bacaJaringMakanan,
  bacaLapisanTanah,
  bacaJaringanInteraksi,
];
