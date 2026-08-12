import { ribuan, rupiah, desimal, NAMA, KOTA } from "../format.mjs";

/**
 * Famili aturan Matematika.
 *
 * Tiap famili menulis sendiri salah hitung yang menghasilkan tiap distraktor.
 * Ini bukan hiasan: distraktor yang lahir dari kekeliruan nyata membuat soal
 * bisa membedakan siswa yang paham dari yang menghafal, dan membuat pembahasan
 * bisa menyebut kekeliruannya dengan tepat alih-alih menulis "kurang tepat".
 */

/* ── Barisan geometri ────────────────────────────────────────────────────── */
export const barisanGeometri = {
  id: "mtk-barisan-geometri",
  subject: "Matematika",
  materi: "Barisan dan deret",
  subMateri: "Suku ke-n barisan geometri",
  kompetensi:
    "Siswa mampu menentukan rasio dan suku pertama barisan geometri dari dua suku yang diketahui, lalu menghitung suku lain yang diminta.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Memahami rumus suku ke-n barisan geometri", "Menyelesaikan persamaan berpangkat"],

  sample(rng) {
    const r = rng.pick([2, 3]);
    const u1 = rng.int(2, 6);
    const [a, b] = rng.pick([
      [3, 6],
      [2, 5],
      [3, 7],
      [2, 6],
    ]);
    const n = rng.int(Math.max(b + 2, 8), b + 4);

    const suku = (k) => u1 * r ** (k - 1);
    const ua = suku(a);
    const ub = suku(b);
    const benar = suku(n);
    if (benar > 5_000_000) return null;

    const nama = rng.pick(NAMA);

    // Kekeliruan yang benar-benar sering muncul di pekerjaan siswa.
    const salahAritmetika = ua + ((ub - ua) / (b - a)) * (n - a);
    const salahPangkat = u1 * r ** n;
    const salahRasio = ua * (ub / ua) ** (n - a);
    const salahSukuPertama = (ua / r ** a) * r ** (n - 1);

    return {
      soal:
        `Suku ke-${a} dan suku ke-${b} suatu barisan geometri berturut-turut adalah $${ua}$ dan $${ub}$. ` +
        `${nama} diminta menentukan suku ke-${n} dari barisan tersebut. ` +
        `Nilai suku ke-${n} barisan itu adalah ....`,
      jawaban: { teks: `$${ribuan(benar)}$` },
      distraktor: [
        {
          teks: `$${ribuan(Math.round(salahAritmetika))}$`,
          alasan: `Muncul kalau barisannya diperlakukan sebagai barisan aritmetika. Selisih $${ub} - ${ua} = ${ub - ua}$ dibagi ${b - a} langkah, lalu ditambahkan terus. Pada barisan geometri yang tetap adalah hasil bagi antarsuku, bukan selisihnya.`,
        },
        {
          teks: `$${ribuan(salahPangkat)}$`,
          alasan: `Muncul kalau rumusnya ditulis $U_n = a \\cdot r^{n}$. Pangkat yang benar adalah $n-1$, karena suku pertama sudah memakai $r^0$.`,
        },
        {
          teks: `$${ribuan(Math.round(salahRasio))}$`,
          alasan: `Muncul kalau $\\dfrac{U_{${b}}}{U_{${a}}} = ${ub / ua}$ langsung dianggap sebagai rasio $r$. Padahal hasil bagi itu bernilai $r^{${b - a}}$, jadi masih harus diakarkan.`,
        },
        {
          teks: `$${ribuan(Math.round(salahSukuPertama))}$`,
          alasan: `Muncul kalau suku pertama dihitung dengan $a = \\dfrac{U_{${a}}}{r^{${a}}}$. Pembaginya seharusnya $r^{${a - 1}}$, bukan $r^{${a}}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada barisan geometri, tiap suku diperoleh dengan mengalikan suku sebelumnya dengan bilangan tetap yang disebut rasio. Rumus suku ke-$n$-nya $U_n = a \\cdot r^{n-1}$, dengan $a$ suku pertama.",
        langkah: [
          `Tulis kedua suku yang diketahui dengan rumus itu: $U_{${a}} = a \\cdot r^{${a - 1}} = ${ua}$ dan $U_{${b}} = a \\cdot r^{${b - 1}} = ${ub}$.`,
          `Bagi yang besar dengan yang kecil supaya $a$ hilang: $\\dfrac{U_{${b}}}{U_{${a}}} = \\dfrac{a \\cdot r^{${b - 1}}}{a \\cdot r^{${a - 1}}} = r^{${b - a}}$, jadi $r^{${b - a}} = \\dfrac{${ub}}{${ua}} = ${ub / ua}$.`,
          `Akarkan untuk mendapat rasionya: $r = \\sqrt[${b - a}]{${ub / ua}} = ${r}$.`,
          `Kembalikan ke salah satu suku untuk mencari $a$: dari $a \\cdot ${r}^{${a - 1}} = ${ua}$ diperoleh $a = \\dfrac{${ua}}{${r ** (a - 1)}} = ${u1}$.`,
          `Hitung suku yang diminta: $U_{${n}} = ${u1} \\cdot ${r}^{${n - 1}} = ${ribuan(benar)}$.`,
        ],
        kesimpulan: `Rasio barisan itu $${r}$ dengan suku pertama $${u1}$, sehingga suku ke-${n}-nya bernilai $${ribuan(benar)}$.`,
      },
      konteks: `barisan geometri ${ua} ke ${ub} suku ke-${n}`,
      verifikasi: `Diperiksa balik: $${u1} \\cdot ${r}^{${a - 1}} = ${ua}$ dan $${u1} \\cdot ${r}^{${b - 1}} = ${ub}$, keduanya cocok dengan soal.`,
    };
  },
};

/* ── Sistem persamaan linear dua variabel, konteks belanja ───────────────── */
export const spldvBelanja = {
  id: "mtk-spldv-belanja",
  subject: "Matematika",
  materi: "Sistem persamaan linear",
  subMateri: "SPLDV pada masalah kontekstual",
  kompetensi:
    "Siswa mampu menyusun sistem persamaan linear dua variabel dari situasi jual beli, menyelesaikannya, lalu memakai hasilnya untuk menghitung biaya kombinasi lain.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Menyusun persamaan dari kalimat", "Metode eliminasi atau substitusi"],

  sample(rng) {
    const barang = rng.pick([
      ["buku tulis", "pulpen"],
      ["roti", "susu kotak"],
      ["pensil", "penghapus"],
      ["nasi bungkus", "air mineral"],
      ["bibit cabai", "bibit tomat"],
      ["masker", "hand sanitizer"],
    ]);
    const x = rng.kelipatan(2000, 12000, 500);
    const y = rng.kelipatan(1000, 8000, 500);
    if (x === y) return null;

    const [a1, b1] = [rng.int(2, 5), rng.int(1, 4)];
    const [a2, b2] = [rng.int(1, 4), rng.int(2, 5)];
    if (a1 * b2 - a2 * b1 === 0) return null;

    const [a3, b3] = [rng.int(2, 6), rng.int(2, 6)];
    const t1 = a1 * x + b1 * y;
    const t2 = a2 * x + b2 * y;
    const benar = a3 * x + b3 * y;

    const nama = rng.pick(NAMA);
    const nama2 = rng.pick(NAMA.filter((n) => n !== nama));
    const nama3 = rng.pick(NAMA.filter((n) => n !== nama && n !== nama2));

    const tertukar = a3 * y + b3 * x;
    const salahJumlah = (a3 + b3) * x;
    const salahRata = ((t1 + t2) / (a1 + b1 + a2 + b2)) * (a3 + b3);
    const salahSatuPersamaan = (t1 / (a1 + b1)) * (a3 + b3);

    return {
      soal:
        `Di sebuah koperasi sekolah, ${nama} membeli ${a1} ${barang[0]} dan ${b1} ${barang[1]} ` +
        `dengan total ${rupiah(t1)}. ${nama2} membeli ${a2} ${barang[0]} dan ${b2} ${barang[1]} ` +
        `dengan total ${rupiah(t2)}. Harga tiap jenis barang sama untuk semua pembeli. ` +
        `Jika ${nama3} membeli ${a3} ${barang[0]} dan ${b3} ${barang[1]}, jumlah uang yang harus dibayarnya adalah ....`,
      jawaban: { teks: rupiah(benar) },
      distraktor: [
        {
          teks: rupiah(tertukar),
          alasan: `Muncul kalau harga ${barang[0]} dan ${barang[1]} tertukar saat dimasukkan ke perhitungan akhir. Nilai keduanya benar, tetapi dipasangkan ke barang yang salah.`,
        },
        {
          teks: rupiah(salahJumlah),
          alasan: `Muncul kalau kedua barang dianggap berharga sama, lalu ${a3 + b3} barang dikalikan harga ${barang[0]} saja.`,
        },
        {
          teks: rupiah(Math.round(salahRata / 500) * 500),
          alasan: `Muncul kalau seluruh belanjaan dirata-ratakan menjadi satu harga per barang. Cara ini mengabaikan bahwa kedua barang memang berbeda harga.`,
        },
        {
          teks: rupiah(Math.round(salahSatuPersamaan / 500) * 500),
          alasan: `Muncul kalau hanya pembelian ${nama} yang dipakai. Satu persamaan tidak cukup untuk menentukan dua harga yang belum diketahui.`,
        },
      ],
      pembahasan: {
        konsep:
          "Ada dua hal yang belum diketahui, yaitu harga tiap jenis barang. Dua keterangan pembelian memberi dua persamaan, dan dua persamaan itulah yang membuat keduanya bisa ditentukan.",
        langkah: [
          `Misalkan $x$ = harga satu ${barang[0]} dan $y$ = harga satu ${barang[1]}.`,
          `Terjemahkan kedua pembelian: $${a1}x + ${b1}y = ${ribuan(t1)}$ dan $${a2}x + ${b2}y = ${ribuan(t2)}$.`,
          `Samakan koefisien $y$ dengan mengalikan persamaan pertama dengan $${b2}$ dan persamaan kedua dengan $${b1}$, lalu kurangkan. Diperoleh $${a1 * b2 - a2 * b1}x = ${ribuan(b2 * t1 - b1 * t2)}$, sehingga $x = ${ribuan(x)}$.`,
          `Masukkan kembali ke persamaan pertama: $${a1}(${ribuan(x)}) + ${b1}y = ${ribuan(t1)}$, sehingga $${b1}y = ${ribuan(t1 - a1 * x)}$ dan $y = ${ribuan(y)}$.`,
          `Hitung belanja ${nama3}: $${a3}(${ribuan(x)}) + ${b3}(${ribuan(y)}) = ${ribuan(a3 * x)} + ${ribuan(b3 * y)} = ${ribuan(benar)}$.`,
        ],
        kesimpulan: `Harga satu ${barang[0]} adalah ${rupiah(x)} dan satu ${barang[1]} adalah ${rupiah(y)}, sehingga ${nama3} harus membayar ${rupiah(benar)}.`,
      },
      konteks: `belanja ${a1} ${barang[0]} dan ${b1} ${barang[1]} di koperasi`,
      verifikasi: `Diperiksa balik ke kedua persamaan: $${a1}(${ribuan(x)}) + ${b1}(${ribuan(y)}) = ${ribuan(t1)}$ dan $${a2}(${ribuan(x)}) + ${b2}(${ribuan(y)}) = ${ribuan(t2)}$, keduanya cocok.`,
    };
  },
};

/* ── Bunga tunggal ───────────────────────────────────────────────────────── */
export const bungaTunggal = {
  id: "mtk-bunga-tunggal",
  subject: "Matematika",
  materi: "Aritmetika sosial",
  subMateri: "Bunga tunggal",
  kompetensi:
    "Siswa mampu menghitung besar bunga tunggal dan saldo akhir tabungan untuk jangka waktu yang dinyatakan dalam bulan.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "kasus",
  prasyarat: ["Operasi persen", "Mengubah satuan bulan ke tahun"],

  sample(rng) {
    const modal = rng.kelipatan(1_000_000, 8_000_000, 500_000);
    const persen = rng.pick([6, 8, 9, 10, 12, 15]);
    const bulan = rng.pick([8, 9, 15, 16, 18, 20, 21]);
    const nama = rng.pick(NAMA);
    const kota = rng.pick(KOTA);

    const bunga = (modal * persen * bulan) / (100 * 12);
    if (!Number.isInteger(bunga)) return null;
    const benar = modal + bunga;

    const bulanJadiTahun = modal + (modal * persen * bulan) / 100;
    const bungaSaja = bunga;
    const majemuk = Math.round(modal * (1 + persen / 100) ** (bulan / 12));
    const lupaBagiDuaBelas = modal + (modal * persen) / 100;

    return {
      soal:
        `${nama} menabung ${rupiah(modal)} di sebuah bank di ${kota} yang menerapkan bunga tunggal ` +
        `sebesar $${persen}\\%$ per tahun. Selama menabung, ${nama} tidak pernah mengambil maupun ` +
        `menambah uangnya. Setelah ${bulan} bulan, jumlah tabungan ${nama} menjadi ....`,
      jawaban: { teks: rupiah(benar) },
      distraktor: [
        {
          teks: rupiah(bulanJadiTahun),
          alasan: `Muncul kalau ${bulan} bulan langsung dimasukkan sebagai ${bulan} tahun. Persen yang diberikan berlaku per tahun, jadi waktunya harus diubah dulu menjadi $\\dfrac{${bulan}}{12}$ tahun.`,
        },
        {
          teks: rupiah(bungaSaja),
          alasan: `Ini besar bunganya saja. Yang ditanyakan jumlah tabungan, jadi modal awal masih harus ditambahkan.`,
        },
        {
          teks: rupiah(majemuk),
          alasan: `Muncul kalau dihitung sebagai bunga majemuk, yaitu bunga yang ikut berbunga. Soal menyebut bunga tunggal, sehingga bunga selalu dihitung dari modal awal saja.`,
        },
        {
          teks: rupiah(lupaBagiDuaBelas),
          alasan: `Muncul kalau lama menabung diabaikan dan bunga dihitung untuk satu tahun penuh.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada bunga tunggal, bunga selalu dihitung dari modal awal, tidak dari saldo yang sudah bertambah. Rumusnya $B = M \\times \\dfrac{p}{100} \\times t$, dengan $t$ dalam tahun karena persennya per tahun.",
        langkah: [
          `Ubah lama menabung ke tahun: ${bulan} bulan $= \\dfrac{${bulan}}{12}$ tahun.`,
          `Hitung bunganya: $B = ${ribuan(modal)} \\times \\dfrac{${persen}}{100} \\times \\dfrac{${bulan}}{12} = ${ribuan(bunga)}$.`,
          `Jumlahkan dengan modal awal: $${ribuan(modal)} + ${ribuan(bunga)} = ${ribuan(benar)}$.`,
        ],
        kesimpulan: `Bunga yang diperoleh ${rupiah(bunga)}, sehingga tabungan ${nama} setelah ${bulan} bulan menjadi ${rupiah(benar)}.`,
      },
      konteks: `tabungan bunga tunggal ${persen} persen ${bulan} bulan`,
      verifikasi: `Diperiksa balik: bunga ${ribuan(bunga)} adalah $${desimal((bunga / modal) * 100)}\\%$ dari modal, sesuai $${persen}\\% \\times \\dfrac{${bulan}}{12}$.`,
    };
  },
};

/* ── Rata-rata gabungan ──────────────────────────────────────────────────── */
export const rataGabungan = {
  id: "mtk-rata-gabungan",
  subject: "Matematika",
  materi: "Statistika",
  subMateri: "Rata-rata gabungan dua kelompok",
  kompetensi:
    "Siswa mampu menghitung rata-rata gabungan dua kelompok yang jumlah anggotanya berbeda, dengan memperhitungkan bobot tiap kelompok.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Pengertian rata-rata sebagai jumlah dibagi banyak data"],

  sample(rng) {
    const n1 = rng.int(12, 30);
    const n2 = rng.int(12, 30);
    if (Math.abs(n1 - n2) < 4) return null;
    const x1 = rng.int(60, 80);

    // Rata-rata gabungan harus jatuh di angka yang rapi, supaya siswa bisa
    // memeriksa hitungannya tanpa kalkulator. Daripada mengacak $x_2$ lalu
    // berharap hasilnya bulat, nilai yang memenuhi syarat itu dikumpulkan dulu.
    const kandidat = [];
    for (let c = 60; c <= 90; c++) {
      if (Math.abs(x1 - c) < 4) continue;
      if ((n1 * x1 + n2 * c) % (n1 + n2) !== 0) continue;
      kandidat.push(c);
    }
    if (!kandidat.length) return null;
    const x2 = rng.pick(kandidat);

    const total = n1 * x1 + n2 * x2;
    const benarNilai = total / (n1 + n2);

    const salahRataRata = (x1 + x2) / 2;
    if (Math.abs(salahRataRata - benarNilai) < 0.5) return null;

    const bobotTertukar = (n2 * x1 + n1 * x2) / (n1 + n2);
    const lupaBagi = total / 100;
    // Membagi hanya dengan jumlah siswa kelas terbesar, bukan seluruhnya.
    const bagiKelasTerbesar = total / Math.max(n1, n2);

    const mapel = rng.pick(["Matematika", "Fisika", "Kimia", "Biologi", "Ekonomi"]);
    const kelasA = rng.pick(["XI-A", "XII-1", "XI IPA 2", "XII MIPA 3"]);
    const kelasB = rng.pick(["XI-B", "XII-2", "XI IPA 4", "XII MIPA 1"]);
    if (kelasA === kelasB) return null;

    return {
      soal:
        `Ulangan ${mapel} diikuti dua kelas. Kelas ${kelasA} terdiri atas $${n1}$ siswa dengan ` +
        `rata-rata nilai $${x1}$, sedangkan kelas ${kelasB} terdiri atas $${n2}$ siswa dengan ` +
        `rata-rata nilai $${x2}$. Rata-rata nilai gabungan kedua kelas tersebut adalah ....`,
      jawaban: { teks: `$${desimal(benarNilai)}$` },
      distraktor: [
        {
          teks: `$${desimal(salahRataRata)}$`,
          alasan: `Muncul kalau kedua rata-rata langsung dijumlahkan lalu dibagi dua. Cara itu hanya benar bila jumlah siswanya sama; di sini kelas ${n1 > n2 ? kelasA : kelasB} lebih banyak sehingga pengaruhnya lebih besar.`,
        },
        {
          teks: `$${desimal(bobotTertukar)}$`,
          alasan: `Muncul kalau jumlah siswanya tertukar: nilai kelas ${kelasA} dikalikan banyak siswa kelas ${kelasB}, dan sebaliknya.`,
        },
        {
          teks: `$${desimal(lupaBagi)}$`,
          alasan: `Muncul kalau jumlah seluruh nilai dibagi $100$ alih-alih dibagi banyak siswa seluruhnya, yaitu $${n1 + n2}$.`,
        },
        {
          teks: `$${desimal(bagiKelasTerbesar)}$`,
          alasan: `Muncul kalau jumlah seluruh nilai dibagi dengan banyak siswa kelas ${n1 > n2 ? kelasA : kelasB} saja ($${Math.max(n1, n2)}$ siswa), bukan dengan banyak siswa kedua kelas ($${n1 + n2}$ siswa).`,
        },
      ],
      pembahasan: {
        konsep:
          "Rata-rata gabungan bukan rata-rata dari dua rata-rata, melainkan jumlah seluruh nilai dibagi banyak seluruh siswa. Kelompok yang anggotanya lebih banyak memberi pengaruh lebih besar.",
        langkah: [
          `Hitung jumlah nilai kelas ${kelasA}: $${n1} \\times ${x1} = ${ribuan(n1 * x1)}$.`,
          `Hitung jumlah nilai kelas ${kelasB}: $${n2} \\times ${x2} = ${ribuan(n2 * x2)}$.`,
          `Jumlahkan keduanya: $${ribuan(n1 * x1)} + ${ribuan(n2 * x2)} = ${ribuan(total)}$.`,
          `Bagi dengan banyak siswa seluruhnya: $\\dfrac{${ribuan(total)}}{${n1} + ${n2}} = \\dfrac{${ribuan(total)}}{${n1 + n2}} = ${desimal(benarNilai)}$.`,
        ],
        kesimpulan: `Rata-rata gabungan kedua kelas adalah $${desimal(benarNilai)}$, dan nilainya condong ke kelas ${n1 > n2 ? kelasA : kelasB} karena jumlah siswanya lebih banyak.`,
      },
      konteks: `rata-rata ${mapel} ${kelasA} ${n1} vs ${kelasB} ${n2}`,
      verifikasi: `Diperiksa balik: $${desimal(benarNilai)} \\times ${n1 + n2} = ${ribuan(total)}$, sama dengan jumlah seluruh nilai.`,
    };
  },
};

export const MATEMATIKA = [barisanGeometri, spldvBelanja, bungaTunggal, rataGabungan];
