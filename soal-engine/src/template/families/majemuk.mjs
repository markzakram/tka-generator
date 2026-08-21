import { ribuan, rupiah, desimal, NAMA } from "../format.mjs";
import { diagramParabola } from "../../lib/gambar.mjs";

/**
 * Famili bertipe MULTIPLE_ANSWER dan SUB_QUESTIONS.
 *
 * Cetak biru satu paket menuntut 68 soal berjawaban majemuk dan 63 soal
 * Benar/Salah. Tanpa famili bertipe ini, mesin aturan hanya bisa mengisi bagian
 * pilihan ganda dan paketnya tidak akan pernah setara dengan tryout aslinya.
 *
 * Keuntungan mesin aturan justru paling terasa di sini: tiap pernyataan
 * nilainya dihitung, jadi tidak ada risiko satu pernyataan bernilai ganda —
 * cacat yang paling sering lolos pada soal Benar/Salah buatan manusia.
 */

/* ── Fungsi kuadrat: pilih semua pernyataan yang benar ────────────────────── */
export const kuadratMajemuk = {
  id: "mtk-kuadrat-majemuk",
  subject: "Matematika",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Fungsi kuadrat",
  subMateri: "Sifat grafik fungsi kuadrat",
  kompetensi:
    "Siswa mampu menyimpulkan sifat grafik fungsi kuadrat — arah bukaan, titik potong, sumbu simetri, dan titik puncak — dari bentuk aljabarnya.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Diskriminan", "Sumbu simetri dan titik puncak", "Pemfaktoran"],

  sample(rng) {
    // Dibangun dari akar-akarnya supaya seluruh sifatnya berangka rapi.
    const p = rng.int(-6, 3);
    const q = rng.int(p + 2, p + 8);
    const a = rng.pick([1, 1, 1, 2, -1]);
    if (p === q) return null;

    // f(x) = a(x-p)(x-q) = a x^2 - a(p+q) x + a p q
    const b = -a * (p + q);
    const c = a * p * q;
    const sumbu = (p + q) / 2;
    const puncakY = a * (sumbu - p) * (sumbu - q);
    const diskriminan = b * b - 4 * a * c;
    if (!Number.isInteger(sumbu * 2)) return null;

    /* Bila $c$ bernilai nol, lawan bilangannya juga nol — dan pernyataan
       "memotong sumbu-$y$ di $(0,-c)$" yang dimaksudkan SALAH justru menjadi
       benar. Itu terjadi setiap kali salah satu akarnya nol. Pernyataan yang
       dikunci salah tetapi sebenarnya benar adalah cacat terburuk pada soal
       jawaban majemuk: siswa yang paling paham justru yang dinyatakan keliru. */
    if (c === 0) return null;

    const tanda = (n) => (n < 0 ? `- ${Math.abs(n)}` : `+ ${n}`);
    const rumus = `f(x)=${a === 1 ? "" : a === -1 ? "-" : a}x^2 ${tanda(b)}x ${tanda(c)}`;

    const pernyataan = [
      {
        teks: `Grafik fungsi tersebut memotong sumbu-$x$ di titik $(${p},0)$ dan $(${q},0)$.`,
        benar: true,
        alasan: `Benar. Dengan memfaktorkan, $f(x)=${a === 1 ? "" : a}(x-(${p}))(x-(${q}))$, sehingga $f(x)=0$ tepat saat $x=${p}$ atau $x=${q}$.`,
      },
      {
        teks: `Sumbu simetri grafik tersebut adalah garis $x=${desimal(sumbu)}$.`,
        benar: true,
        alasan: `Benar. Sumbu simetri berada di tengah kedua akar: $\\dfrac{${p}+${q}}{2}=${desimal(sumbu)}$.`,
      },
      {
        teks: `Grafik fungsi tersebut terbuka ke ${a > 0 ? "bawah" : "atas"}.`,
        benar: false,
        alasan: `Salah. Koefisien $x^2$ adalah $${a}$ yang bernilai ${a > 0 ? "positif" : "negatif"}, sehingga grafiknya terbuka ke ${a > 0 ? "atas" : "bawah"}.`,
      },
      {
        teks: `Nilai ${a > 0 ? "minimum" : "maksimum"} fungsi tersebut adalah $${desimal(puncakY)}$.`,
        benar: true,
        alasan: `Benar. Nilai itu diperoleh dengan memasukkan sumbu simetri: $f(${desimal(sumbu)})=${desimal(puncakY)}$.`,
      },
      {
        teks: `Grafik fungsi tersebut memotong sumbu-$y$ di titik $(0,${-c})$.`,
        benar: false,
        alasan: `Salah. Titik potong sumbu-$y$ diperoleh saat $x=0$, yaitu $f(0)=${c}$, jadi titiknya $(0,${c})$ — bukan lawannya.`,
      },
    ];

    return {
      soal:
        `Diberikan fungsi kuadrat $${rumus}$. ` +
        `Pilihlah semua pernyataan yang benar mengenai grafik fungsi tersebut! ` +
        `Jawaban benar lebih dari satu.`,
      /* Kurvanya dihitung dari koefisien a, b, dan c yang sama dengan yang
         tertulis di soal, bukan digambar kira-kira. */
      gambar: diagramParabola({ a, b, c, xMin: Math.min(p, q) - 3, xMax: Math.max(p, q) + 3 }),
      pernyataan,
      pembahasan: {
        konsep:
          "Seluruh sifat grafik fungsi kuadrat bisa dibaca dari bentuk aljabarnya. Arah bukaan ditentukan tanda koefisien $x^2$, titik potong sumbu-$x$ dari akar-akarnya, sumbu simetri dari $x=-\\dfrac{b}{2a}$, dan titik potong sumbu-$y$ dari nilai $f(0)$.",
        langkah: [
          `Faktorkan agar akarnya terlihat: $${rumus}$ dapat ditulis $f(x)=${a === 1 ? "" : a}(x-(${p}))(x-(${q}))$, sehingga akarnya $x=${p}$ dan $x=${q}$.`,
          `Tentukan arah bukaan dari koefisien $x^2$, yaitu $${a}$. Karena ${a > 0 ? "positif" : "negatif"}, grafik terbuka ke ${a > 0 ? "atas" : "bawah"}.`,
          `Hitung sumbu simetri: $x=-\\dfrac{${b}}{2(${a})}=${desimal(sumbu)}$, sama dengan titik tengah kedua akar.`,
          `Hitung nilai ${a > 0 ? "minimum" : "maksimum"} dengan memasukkan sumbu simetri: $f(${desimal(sumbu)})=${desimal(puncakY)}$.`,
          `Tentukan titik potong sumbu-$y$: $f(0)=${c}$, jadi grafik memotong sumbu-$y$ di $(0,${c})$.`,
        ],
        kesimpulan: `Tiga pernyataan bernilai benar: titik potong sumbu-$x$, sumbu simetri, dan nilai ${a > 0 ? "minimum" : "maksimum"}. Dua sisanya keliru pada arah bukaan dan tanda titik potong sumbu-$y$.`,
      },
      konteks: `fungsi kuadrat akar ${p} dan ${q} koefisien ${a}`,
      verifikasi: `Diperiksa: $D=${b}^2-4(${a})(${c})=${diskriminan}$, bernilai positif sehingga benar grafiknya memotong sumbu-$x$ di dua titik berbeda.`,
    };
  },
};

/* ── Diskon berjenjang: Benar/Salah ──────────────────────────────────────── */
export const diskonBenarSalah = {
  id: "mtk-diskon-benarsalah",
  subject: "Matematika",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Aritmetika sosial",
  subMateri: "Diskon berjenjang dan perbandingan harga",
  kompetensi:
    "Siswa mampu menghitung harga akhir setelah diskon berjenjang, dan menilai apakah pernyataan tentang perbandingan harga bernilai benar atau salah.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Operasi persen bertingkat", "Membandingkan dua skenario harga"],

  sample(rng) {
    /* Matematika menuntut 9 soal Benar/Salah tiap paket — kuota terbesar untuk
       tipe ini di antara semua mapel. Ruang parameternya harus lebar sejak awal
       agar tidak kehabisan varian di paket-paket akhir. */
    const harga = rng.kelipatan(150_000, 1_500_000, 25_000);
    const d1 = rng.pick([10, 15, 20, 25, 30, 40]);
    const d2 = rng.pick([10, 15, 20, 25]);
    const nama = rng.pick(NAMA);
    const toko = rng.pick([
      "Toko Sinar", "Toko Melati", "Toko Harapan", "Toko Cahaya",
      "Toko Anugerah", "Toko Rejeki", "Toko Bahagia",
    ]);

    const berjenjang = harga * (1 - d1 / 100) * (1 - d2 / 100);
    const sekaligus = harga * (1 - (d1 + d2) / 100);
    if (!Number.isInteger(berjenjang) || !Number.isInteger(sekaligus)) return null;

    const selisih = berjenjang - sekaligus;
    const setara = 100 - (berjenjang / harga) * 100;
    if (!Number.isInteger(setara * 10)) return null;

    return {
      soal:
        `${toko} memasang harga sebuah tas ${rupiah(harga)}. Pada akhir tahun, toko itu memberi ` +
        `diskon $${d1}\\%$, lalu dari harga setelah diskon tersebut diberikan potongan tambahan $${d2}\\%$. ` +
        `${nama} hendak membeli tas itu. Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Harga yang harus dibayar ${nama} adalah ${rupiah(berjenjang)}.`,
          benar: true,
          alasan: `Benar. Diskon dikenakan bertahap: $${ribuan(harga)} \\times ${desimal(1 - d1 / 100)} = ${ribuan(harga * (1 - d1 / 100))}$, lalu $\\times ${desimal(1 - d2 / 100)} = ${ribuan(berjenjang)}$.`,
        },
        {
          teks: `Diskon berjenjang $${d1}\\%$ lalu $${d2}\\%$ sama saja dengan diskon tunggal $${d1 + d2}\\%$.`,
          benar: false,
          alasan: `Salah. Diskon tunggal $${d1 + d2}\\%$ menghasilkan ${rupiah(sekaligus)}, sedangkan diskon berjenjang menghasilkan ${rupiah(berjenjang)} — selisihnya ${rupiah(selisih)}. Diskon kedua dihitung dari harga yang sudah turun, jadi nilainya lebih kecil.`,
        },
        {
          teks: `Total potongan yang diterima ${nama} setara dengan diskon tunggal sebesar $${desimal(setara)}\\%$.`,
          benar: true,
          alasan: `Benar. Potongan seluruhnya $${ribuan(harga - berjenjang)}$ dari harga awal $${ribuan(harga)}$, yaitu $${desimal(setara)}\\%$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Diskon berjenjang tidak boleh dijumlahkan. Diskon kedua dikenakan pada harga yang sudah turun, bukan pada harga awal, sehingga hasil akhirnya selalu lebih tinggi daripada diskon tunggal sebesar jumlah keduanya.",
        langkah: [
          `Hitung harga setelah diskon pertama: $${ribuan(harga)} \\times (1 - ${desimal(d1 / 100)}) = ${ribuan(harga * (1 - d1 / 100))}$.`,
          `Kenakan diskon kedua pada hasil itu: $${ribuan(harga * (1 - d1 / 100))} \\times (1 - ${desimal(d2 / 100)}) = ${ribuan(berjenjang)}$.`,
          `Bandingkan dengan diskon tunggal $${d1 + d2}\\%$: $${ribuan(harga)} \\times ${desimal(1 - (d1 + d2) / 100)} = ${ribuan(sekaligus)}$. Selisihnya $${ribuan(selisih)}$.`,
          `Hitung diskon tunggal yang setara: potongan seluruhnya $${ribuan(harga - berjenjang)}$, yaitu $\\dfrac{${ribuan(harga - berjenjang)}}{${ribuan(harga)}} \\times 100\\% = ${desimal(setara)}\\%$.`,
        ],
        kesimpulan: `Harga akhirnya ${rupiah(berjenjang)}, setara diskon tunggal $${desimal(setara)}\\%$ — bukan $${d1 + d2}\\%$. Inilah sebabnya penawaran "diskon $${d1}\\%$ + $${d2}\\%$" tidak sama dengan "diskon $${d1 + d2}\\%$".`,
      },
      konteks: `diskon berjenjang ${d1} lalu ${d2} persen di ${toko}`,
      verifikasi: `Diperiksa: $${ribuan(harga)} \\times ${desimal((1 - d1 / 100) * (1 - d2 / 100))} = ${ribuan(berjenjang)}$, cocok dengan hitungan bertahap.`,
    };
  },
};

/* ── GLBB: Benar/Salah tentang gerak ─────────────────────────────────────── */
export const gerakBenarSalah = {
  id: "fis-gerak-benarsalah",
  subject: "Fisika",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Kinematika",
  subMateri: "Gerak lurus berubah beraturan",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang jarak, waktu, dan kecepatan pada benda yang bergerak dengan percepatan tetap.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Persamaan GLBB", "Hubungan kuadratik antara jarak dan waktu"],

  sample(rng) {
    /* Ruang parameternya dibuat lebar sejak awal. Lima paket membutuhkan 25 soal
       Benar/Salah Fisika, jadi famili yang cuma punya 20 kombinasi akan
       kehabisan varian di paket keempat — dan kekurangan itu baru ketahuan
       setelah paket terlanjur disusun. */
    const a = rng.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]);
    const t = rng.pick([4, 5, 6, 8, 10, 12, 14, 16, 20]);
    const v = a * t;
    const s = 0.5 * a * t * t;
    if (!Number.isInteger(s) || !Number.isInteger(v)) return null;

    const t2 = t * 2;
    const s2 = 0.5 * a * t2 * t2;
    const benda = rng.pick([
      "troli", "mobil mainan", "kereta luncur", "skuter listrik",
      "gerobak", "papan luncur", "kereta dorong",
    ]);
    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} mendorong sebuah ${benda} dari keadaan diam sehingga bergerak lurus dengan percepatan ` +
        `tetap $${desimal(a)}\\text{ m/s}^2$ pada lintasan mendatar yang licin. Berdasarkan keterangan tersebut, ` +
        `tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Setelah $${t}\\text{ s}$, kecepatan ${benda} tersebut mencapai $${v}\\text{ m/s}$.`,
          benar: true,
          alasan: `Benar. Dari $v_t = v_0 + at$ dengan $v_0=0$, diperoleh $v_t = ${desimal(a)} \\times ${t} = ${v}\\text{ m/s}$.`,
        },
        {
          teks: `Jarak yang ditempuh selama $${t}\\text{ s}$ pertama adalah $${ribuan(v * t)}\\text{ m}$.`,
          benar: false,
          alasan: `Salah. Angka $${ribuan(v * t)}$ diperoleh dari $v \\times t$, yang hanya berlaku untuk kecepatan tetap. Karena kecepatannya berubah, jaraknya $s=\\tfrac{1}{2}at^2 = ${ribuan(s)}\\text{ m}$, yaitu separuhnya.`,
        },
        {
          teks: `Bila waktunya dijadikan dua kali lipat, jarak tempuhnya menjadi empat kali lipat.`,
          benar: true,
          alasan: `Benar. Pada $s=\\tfrac{1}{2}at^2$, jarak sebanding dengan kuadrat waktu. Buktinya: dalam $${t2}\\text{ s}$ jaraknya $${ribuan(s2)}\\text{ m}$, tepat $4 \\times ${ribuan(s)}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada gerak dengan percepatan tetap dari keadaan diam, kecepatan tumbuh sebanding dengan waktu ($v=at$), tetapi jarak tumbuh sebanding dengan kuadrat waktu ($s=\\tfrac{1}{2}at^2$). Perbedaan inilah yang paling sering tertukar.",
        langkah: [
          `Catat besarannya: $v_0=0$ karena mulai dari diam, dan $a=${desimal(a)}\\text{ m/s}^2$.`,
          `Hitung kecepatan setelah $${t}\\text{ s}$: $v_t = 0 + ${desimal(a)}(${t}) = ${v}\\text{ m/s}$.`,
          `Hitung jaraknya: $s = \\tfrac{1}{2}(${desimal(a)})(${t})^2 = ${ribuan(s)}\\text{ m}$. Bandingkan dengan $v \\times t = ${ribuan(v * t)}\\text{ m}$ yang keliru karena mengabaikan bahwa kecepatan awalnya nol.`,
          `Uji hubungan kuadratik: untuk $t=${t2}\\text{ s}$, $s = \\tfrac{1}{2}(${desimal(a)})(${t2})^2 = ${ribuan(s2)}\\text{ m}$, yaitu $4$ kali jarak semula.`,
        ],
        kesimpulan: `Pernyataan tentang kecepatan dan hubungan kuadratik bernilai benar, sedangkan pernyataan tentang jarak salah karena memakai rumus kecepatan tetap pada gerak yang kecepatannya berubah.`,
      },
      konteks: `${benda} dari diam percepatan ${a} selama ${t} detik`,
      verifikasi: `Diperiksa lewat jalur lain: $v^2 = 2as \\Rightarrow ${v}^2 = 2(${desimal(a)})(${ribuan(s)})$, yaitu $${v * v} = ${ribuan(2 * a * s)}$, cocok.`,
    };
  },
};

/* ── Daya listrik: pilih semua yang benar ────────────────────────────────── */
export const listrikMajemuk = {
  id: "fis-listrik-majemuk",
  subject: "Fisika",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Listrik dinamis",
  subMateri: "Hubungan daya, energi, dan biaya",
  kompetensi:
    "Siswa mampu menyimpulkan hubungan antara daya alat, lama pemakaian, energi terpakai, dan biaya listrik, serta membedakan besaran mana yang berubah bila salah satunya diubah.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Energi listrik sebagai daya dikali waktu", "Konversi watt ke kilowatt"],

  sample(rng) {
    const daya = rng.pick([150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200, 1500]);
    const jam = rng.pick([2, 3, 4, 5, 6, 8]);
    const hari = rng.pick([28, 30, 31]);
    const tarif = rng.pick([1352, 1444, 1699, 1035, 1600]);
    const kwh = (daya * jam * hari) / 1000;
    if (!Number.isInteger(kwh * tarif)) return null;
    const biaya = kwh * tarif;
    const alat = rng.pick([
      "pemanas air", "mesin cuci", "pompa air", "oven listrik",
      "penanak nasi", "penyedot debu", "pendingin ruangan", "kulkas",
    ]);

    return {
      soal:
        `Sebuah ${alat} berdaya $${daya}\\text{ W}$ dipakai $${jam}$ jam setiap hari selama $${hari}$ hari. ` +
        `Tarif listrik yang berlaku ${rupiah(tarif)} per kWh. ` +
        `Pilihlah semua pernyataan yang benar! Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Energi listrik yang terpakai selama sebulan adalah $${desimal(kwh)}\\text{ kWh}$.`,
          benar: true,
          alasan: `Benar. $W = \\dfrac{${daya}}{1000} \\times ${jam} \\times ${hari} = ${desimal(kwh)}\\text{ kWh}$.`,
        },
        {
          teks: `Biaya listrik ${alat} tersebut selama sebulan adalah ${rupiah(biaya)}.`,
          benar: true,
          alasan: `Benar. $${desimal(kwh)} \\times ${ribuan(tarif)} = ${ribuan(biaya)}$.`,
        },
        {
          teks: `Bila lama pemakaian harian dijadikan dua kali lipat, biayanya juga menjadi dua kali lipat.`,
          benar: true,
          alasan: `Benar. Energi sebanding lurus dengan waktu, sehingga biayanya ikut berlipat dua menjadi ${rupiah(biaya * 2)}.`,
        },
        {
          teks: `Mengganti alat dengan yang berdaya setengahnya membuat biaya turun menjadi seperempat.`,
          benar: false,
          alasan: `Salah. Energi sebanding lurus dengan daya, bukan dengan kuadratnya. Daya setengah membuat biaya menjadi setengah, yaitu ${rupiah(biaya / 2)}.`,
        },
        {
          teks: `Satuan kWh adalah satuan daya, sama seperti watt.`,
          benar: false,
          alasan: `Salah. Watt adalah satuan daya, sedangkan kWh satuan energi — yaitu daya dikali waktu. Tagihan listrik dihitung dari energi, bukan dari daya.`,
        },
      ],
      pembahasan: {
        konsep:
          "Yang dibayar pada tagihan listrik adalah energi, bukan daya. Energi $W = P \\times t$, sehingga ia sebanding lurus terhadap daya maupun lama pemakaian — melipatduakan salah satunya melipatduakan biayanya, bukan melipatempatkannya.",
        langkah: [
          `Ubah daya ke kilowatt: $${daya}\\text{ W} = ${desimal(daya / 1000, 3)}\\text{ kW}$.`,
          `Hitung total jam sebulan: $${jam} \\times ${hari} = ${jam * hari}$ jam.`,
          `Hitung energinya: $${desimal(daya / 1000, 3)} \\times ${jam * hari} = ${desimal(kwh)}\\text{ kWh}$.`,
          `Hitung biayanya: $${desimal(kwh)} \\times ${ribuan(tarif)} = ${ribuan(biaya)}$.`,
          `Periksa sifat perbandingannya: karena $W = P \\times t$, menggandakan $t$ menggandakan biaya, dan memotong $P$ menjadi separuh memotong biaya menjadi separuh pula.`,
        ],
        kesimpulan: `Tiga pernyataan benar: besar energi, besar biaya, dan sifat sebanding lurus terhadap waktu. Dua pernyataan salah karena mengira hubungannya kuadratik, dan karena menyamakan satuan energi dengan satuan daya.`,
      },
      konteks: `${alat} ${daya} W ${jam} jam tarif ${tarif}`,
      verifikasi: `Diperiksa balik: $\\dfrac{${ribuan(biaya)}}{${ribuan(tarif)}} = ${desimal(kwh)}\\text{ kWh}$, sesuai energi yang dihitung.`,
    };
  },
};

export const MAJEMUK = [kuadratMajemuk, diskonBenarSalah, gerakBenarSalah, listrikMajemuk];
