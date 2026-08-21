import { ribuan, rupiah, desimal, NAMA, KOTA } from "../format.mjs";
import { keseimbanganPasar as keseimbanganKurva, alurEkonomi } from "../../gambar/ips.mjs";

/** Huruf pertama menjadi kapital, untuk memulai kalimat. */
const kapital = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/**
 * Famili Ekonomi — 30 soal per paket: 18 pilihan ganda, 7 majemuk, 5 Benar/Salah.
 *
 * Ekonomi SMA punya inti hitungan yang rumusnya pasti: keseimbangan pasar,
 * elastisitas, pendapatan nasional, dan indeks harga. Bagian itulah yang
 * dikerjakan mesin aturan. Soal ekonomi yang menuntut penalaran kebijakan atau
 * pengetahuan peristiwa nyata tidak dibuat di sini.
 *
 * Distraktornya diambil dari salah hitung yang benar-benar sering terjadi:
 * menukar $Q_d$ dengan $Q_s$, memakai harga awal sebagai penyebut elastisitas,
 * atau mencampur pendapatan nasional dengan pendapatan per kapita.
 */

const BARANG = [
  "beras premium", "minyak goreng", "gula pasir", "telur ayam", "daging sapi",
  "cabai merah", "bawang merah", "tepung terigu", "susu kemasan", "kedelai",
];

/**
 * Apakah keempat distraktor cukup terpisah dari kunci dan dari satu sama lain?
 *
 * Distraktor yang nilainya hanya berbeda tipis dari kunci — misalnya $0{,}99\%$
 * berdampingan dengan $1\%$ — menguji ketelitian membaca, bukan pemahaman.
 * Soal seperti itu menghukum siswa yang sudah paham, jadi ditolak di sini.
 */
function terpisahCukup(kunci, nilai, minRelatif = 0.05) {
  const semua = [kunci, ...nilai];
  for (let i = 0; i < semua.length; i++) {
    for (let j = i + 1; j < semua.length; j++) {
      const skala = Math.max(Math.abs(semua[i]), Math.abs(semua[j]), 1e-9);
      if (Math.abs(semua[i] - semua[j]) / skala < minRelatif) return false;
    }
  }
  return true;
}

/* ── Keseimbangan pasar ──────────────────────────────────────────────────── */
export const keseimbanganPasar = {
  id: "eko-keseimbangan-pasar",
  subject: "Ekonomi",
  materi: "Permintaan dan penawaran",
  subMateri: "Harga dan jumlah keseimbangan pasar",
  kompetensi:
    "Siswa mampu menentukan harga dan jumlah keseimbangan pasar dari fungsi permintaan dan fungsi penawaran yang diberikan.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Sistem persamaan linear", "Makna fungsi permintaan dan penawaran"],

  sample(rng) {
    /* Disusun mundur dari titik keseimbangannya, supaya harga dan jumlahnya
       selalu bilangan bulat yang wajar dibaca. */
    const P = rng.kelipatan(2000, 30000, 500);
    const Q = rng.kelipatan(20, 400, 10);
    const b = rng.pick([0.002, 0.004, 0.005, 0.01, 0.02]);
    const d = rng.pick([0.002, 0.004, 0.005, 0.01, 0.02]);
    if (b === d) return null;

    // Qd = a - bP dan Qs = -c + dP, keduanya melewati (P, Q).
    const a = Q + b * P;
    const c = d * P - Q;
    if (!Number.isInteger(a) || !Number.isInteger(c)) return null;
    if (c <= 0 || a <= 0) return null;

    const barang = rng.pick(BARANG);
    const kota = rng.pick(KOTA);

    /* Salah hitung yang khas. Perhatikan bahwa $(a+c)/(b+d)$ BUKAN distraktor —
       itu justru rumus yang benar, karena $a + c = (b + d)P$ menurut konstruksi
       soalnya. Memakainya sebagai distraktor membuat setiap soal punya dua
       jawaban benar dan seluruh famili gugur tanpa suara. */
    const tandaCTerbawa = (a - c) / (b + d); // mengira $Q_s = c + dP$, tanda minusnya hilang
    const kemiringanDikurang = (a + c) / Math.abs(d - b); // kemiringan dikurangkan, bukan dijumlahkan

    const nilaiDistraktor = [
      Math.round(tandaCTerbawa),
      Math.round(kemiringanDikurang),
      Math.round(P * 1.2),
      Math.round(P * 0.8),
    ];
    if (!terpisahCukup(P, nilaiDistraktor, 0.03)) return null;

    return {
      soal:
        `Pasar ${barang} di ${kota} memiliki fungsi permintaan $Q_d = ${ribuan(a)} - ${desimal(b, 4)}P$ ` +
        `dan fungsi penawaran $Q_s = -${ribuan(c)} + ${desimal(d, 4)}P$, dengan $P$ dalam rupiah per kilogram ` +
        `dan $Q$ dalam ton. Berapakah harga keseimbangan pasar tersebut?`,
      /* Kurvanya menggambarkan bentuk umum permintaan dan penawaran beserta
         titik potongnya. Angka keseimbangannya sengaja tidak dicantumkan pada
         gambar — itulah yang ditanyakan. */
      gambar: keseimbanganKurva({ labelHarga: "Pₑ", labelJumlah: "Qₑ" }),
      jawaban: { teks: rupiah(P) },
      distraktor: [
        {
          teks: rupiah(nilaiDistraktor[0]),
          alasan: `Konstanta penawaran dianggap positif. Pada $Q_s = -${ribuan(c)} + ${desimal(d, 4)}P$ nilai $-${ribuan(c)}$ memang negatif, jadi ketika dipindah ke ruas kiri ia menjadi $+${ribuan(c)}$ — bukan dikurangkan.`,
        },
        {
          teks: rupiah(nilaiDistraktor[1]),
          alasan: `Kedua kemiringan dikurangkan. Saat suku $P$ dikumpulkan di satu ruas, $-${desimal(b, 4)}P$ berpindah menjadi $+${desimal(b, 4)}P$, sehingga keduanya dijumlahkan menjadi $${desimal(b + d, 4)}$.`,
        },
        {
          teks: rupiah(nilaiDistraktor[2]),
          alasan: `Angka ini di atas harga keseimbangan. Pada harga setinggi itu jumlah yang ditawarkan melebihi jumlah yang diminta, sehingga terjadi kelebihan penawaran dan harga akan turun kembali.`,
        },
        {
          teks: rupiah(nilaiDistraktor[3]),
          alasan: `Angka ini di bawah harga keseimbangan. Pada harga serendah itu jumlah yang diminta melebihi jumlah yang ditawarkan, sehingga terjadi kelangkaan dan harga akan naik kembali.`,
        },
      ],
      pembahasan: {
        konsep:
          "Keseimbangan pasar tercapai ketika jumlah yang diminta sama dengan jumlah yang ditawarkan, yaitu $Q_d = Q_s$. Harga pada titik itu disebut harga keseimbangan: satu-satunya harga yang tidak menimbulkan kelebihan permintaan maupun kelebihan penawaran.",
        langkah: [
          `Samakan kedua fungsi: $${ribuan(a)} - ${desimal(b, 4)}P = -${ribuan(c)} + ${desimal(d, 4)}P$.`,
          `Kumpulkan suku $P$ di satu ruas dan konstanta di ruas lain: $${ribuan(a)} + ${ribuan(c)} = ${desimal(d, 4)}P + ${desimal(b, 4)}P$.`,
          `Sederhanakan: $${ribuan(a + c)} = ${desimal(b + d, 4)}P$.`,
          `Bagi kedua ruas: $P = \\dfrac{${ribuan(a + c)}}{${desimal(b + d, 4)}} = ${ribuan(P)}$.`,
          `Periksa jumlahnya dengan memasukkan $P$ ke salah satu fungsi: $Q = ${ribuan(a)} - ${desimal(b, 4)}(${ribuan(P)}) = ${ribuan(Q)}$ ton.`,
        ],
        kesimpulan: `Harga keseimbangannya ${rupiah(P)} per kilogram, dengan jumlah keseimbangan $${ribuan(Q)}$ ton.`,
      },
      konteks: `pasar ${barang} di ${kota} harga ${P} jumlah ${Q}`,
      verifikasi: `Diperiksa lewat kedua fungsi: $Q_d = ${ribuan(a)} - ${desimal(b, 4)}(${ribuan(P)}) = ${ribuan(Q)}$ dan $Q_s = -${ribuan(c)} + ${desimal(d, 4)}(${ribuan(P)}) = ${ribuan(Q)}$ — keduanya bertemu di jumlah yang sama.`,
    };
  },
};

/* ── Elastisitas permintaan ──────────────────────────────────────────────── */
export const elastisitas = {
  id: "eko-elastisitas",
  subject: "Ekonomi",
  materi: "Elastisitas",
  subMateri: "Koefisien elastisitas permintaan",
  kompetensi:
    "Siswa mampu menghitung koefisien elastisitas permintaan dari perubahan harga dan jumlah, serta menafsirkan sifat elastisitasnya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Persentase perubahan", "Makna elastis dan inelastis"],

  sample(rng) {
    const P1 = rng.kelipatan(4000, 40000, 1000);
    const Q1 = rng.kelipatan(100, 900, 50);
    const naikPersen = rng.pick([10, 20, 25, 50]);
    const turunPersen = rng.pick([5, 10, 20, 25, 40]);

    const P2 = P1 * (1 + naikPersen / 100);
    const Q2 = Q1 * (1 - turunPersen / 100);
    if (!Number.isInteger(P2) || !Number.isInteger(Q2)) return null;

    const E = turunPersen / naikPersen;
    if (!Number.isInteger(E * 100)) return null;

    const sifat = E > 1 ? "elastis" : E < 1 ? "inelastis" : "elastis uniter";
    // Salah hitung yang khas: perbandingannya dibalik.
    const terbalik = naikPersen / turunPersen;
    if (!Number.isInteger(terbalik * 100)) return null;
    if (Math.abs(terbalik - E) < 1e-9) return null;

    const barang = rng.pick(BARANG);
    const nama = rng.pick(NAMA);
    const selisihQ = Q1 - Q2;
    const selisihP = P2 - P1;

    return {
      soal:
        `${nama} mencatat bahwa ketika harga ${barang} naik dari ${rupiah(P1)} menjadi ${rupiah(P2)} per kilogram, ` +
        `jumlah yang diminta turun dari $${ribuan(Q1)}$ kilogram menjadi $${ribuan(Q2)}$ kilogram per hari. ` +
        `Berapakah koefisien elastisitas permintaan ${barang} tersebut?`,
      jawaban: { teks: `$${desimal(E)}$` },
      distraktor: [
        {
          teks: `$${desimal(terbalik)}$`,
          alasan: `Perbandingannya terbalik. Elastisitas permintaan adalah persentase perubahan jumlah dibagi persentase perubahan harga, bukan sebaliknya.`,
        },
        {
          teks: `$${desimal(selisihQ / selisihP, 4)}$`,
          alasan: `Yang dibagi adalah selisih mentahnya, bukan persentase perubahannya. Elastisitas selalu memakai perbandingan relatif supaya nilainya tidak bergantung satuan.`,
        },
        {
          teks: `$${desimal(turunPersen)}$`,
          alasan: `Ini persentase penurunan jumlah, yaitu $${turunPersen}\\%$ — baru satu bagian dari perhitungan. Angka itu masih harus dibagi persentase kenaikan harga.`,
        },
        {
          teks: `$${desimal(E + 1)}$`,
          alasan: `Nilainya tergeser satu. Batas antara elastis dan inelastis memang angka $1$, tetapi batas itu tidak ditambahkan ke hasil perhitungan.`,
        },
      ],
      pembahasan: {
        konsep:
          "Elastisitas permintaan mengukur seberapa peka jumlah yang diminta terhadap perubahan harga: $E_d = \\dfrac{\\%\\Delta Q}{\\%\\Delta P}$. Karena keduanya persentase, hasilnya tidak bersatuan dan bisa dibandingkan antarbarang. Nilai lebih dari satu berarti elastis — pembeli sangat peka terhadap harga.",
        langkah: [
          `Hitung persentase perubahan jumlah: $\\dfrac{${ribuan(Q1)} - ${ribuan(Q2)}}{${ribuan(Q1)}} \\times 100\\% = ${desimal(turunPersen)}\\%$.`,
          `Hitung persentase perubahan harga: $\\dfrac{${ribuan(P2)} - ${ribuan(P1)}}{${ribuan(P1)}} \\times 100\\% = ${desimal(naikPersen)}\\%$.`,
          `Bagi keduanya: $E_d = \\dfrac{${desimal(turunPersen)}\\%}{${desimal(naikPersen)}\\%} = ${desimal(E)}$.`,
          `Tafsirkan hasilnya: karena $E_d ${E > 1 ? ">" : E < 1 ? "<" : "="} 1$, permintaan ${barang} bersifat ${sifat}.`,
        ],
        kesimpulan: `Koefisien elastisitasnya $${desimal(E)}$, sehingga permintaan ${barang} tergolong ${sifat}. ${E > 1 ? "Kenaikan harga akan menurunkan penerimaan penjual, karena jumlah yang terjual turun lebih tajam daripada kenaikan harganya." : "Kenaikan harga justru menaikkan penerimaan penjual, karena jumlah yang terjual turun lebih landai daripada kenaikan harganya."}`,
      },
      konteks: `${barang} harga ${P1} ke ${P2} jumlah ${Q1} ke ${Q2}`,
      verifikasi: `Diperiksa balik: $${desimal(E)} \\times ${desimal(naikPersen)}\\% = ${desimal(turunPersen)}\\%$, sesuai penurunan jumlah yang tercatat.`,
    };
  },
};

/* ── Pendapatan per kapita ───────────────────────────────────────────────── */
export const pendapatanPerKapita = {
  id: "eko-pendapatan-perkapita",
  subject: "Ekonomi",
  materi: "Pendapatan nasional",
  subMateri: "Pendapatan per kapita dan pertumbuhannya",
  kompetensi:
    "Siswa mampu menghitung pendapatan per kapita dari pendapatan nasional dan jumlah penduduk, serta membedakannya dari pendapatan nasional itu sendiri.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Operasi bilangan besar", "Perbedaan pendapatan nasional dan per kapita"],

  sample(rng) {
    const penduduk = rng.kelipatan(2, 60, 2) * 1e6;
    const perKapita = rng.kelipatan(15, 90, 5) * 1e6;
    const pendapatan = penduduk * perKapita;
    if (pendapatan > 1e16) return null;

    const negara = rng.pick([
      "Negara Alfa", "Negara Beta", "Negara Gamma", "Negara Delta",
      "Negara Epsilon", "Negara Zeta", "Negara Eta", "Negara Theta",
    ]);

    const triliun = pendapatan / 1e12;
    const juta = penduduk / 1e6;

    return {
      soal:
        `${negara} mencatat pendapatan nasional sebesar $${desimal(triliun)}$ triliun rupiah dalam satu tahun ` +
        `dengan jumlah penduduk $${desimal(juta)}$ juta jiwa. ` +
        `Berapakah pendapatan per kapita ${negara} pada tahun tersebut?`,
      jawaban: { teks: rupiah(perKapita) },
      distraktor: [
        {
          teks: rupiah(perKapita * 10),
          alasan: `Ada satu angka nol yang bergeser saat mengubah triliun dan juta menjadi satuan rupiah. Periksa kembali: $${desimal(triliun)}$ triliun berarti $${desimal(triliun)} \\times 10^{12}$.`,
        },
        {
          teks: rupiah(Math.round(perKapita / 12)),
          alasan: `Ini pendapatan per kapita per bulan. Pertanyaannya meminta pendapatan per kapita per tahun, sesuai periode pencatatan pendapatan nasionalnya.`,
        },
        {
          teks: rupiah(Math.round(perKapita / 1000)),
          alasan: `Pendapatan nasionalnya terbaca sebagai miliar, bukan triliun. Satu triliun adalah seribu miliar, sehingga hasilnya seribu kali lebih kecil daripada seharusnya.`,
        },
        {
          teks: rupiah(Math.round(perKapita * 0.5)),
          alasan: `Hasilnya separuh dari yang benar. Kemungkinan jumlah penduduknya terbaca dua kali lipat saat mengubah satuan juta.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pendapatan per kapita adalah pendapatan nasional dibagi jumlah penduduk. Angka ini memberi gambaran rata-rata kesejahteraan, tetapi tidak menunjukkan pemerataannya — dua negara dengan pendapatan per kapita sama bisa sangat berbeda tingkat ketimpangannya.",
        langkah: [
          `Ubah pendapatan nasional ke satuan rupiah: $${desimal(triliun)}$ triliun $= ${ribuan(pendapatan)}$ rupiah.`,
          `Ubah jumlah penduduk ke satuan jiwa: $${desimal(juta)}$ juta $= ${ribuan(penduduk)}$ jiwa.`,
          `Bagi keduanya: $\\dfrac{${ribuan(pendapatan)}}{${ribuan(penduduk)}} = ${ribuan(perKapita)}$.`,
        ],
        kesimpulan: `Pendapatan per kapita ${negara} adalah ${rupiah(perKapita)} per tahun.`,
      },
      konteks: `${negara} pendapatan ${triliun} triliun penduduk ${juta} juta`,
      verifikasi: `Diperiksa balik: $${ribuan(perKapita)} \\times ${ribuan(penduduk)} = ${ribuan(pendapatan)}$, kembali ke pendapatan nasional semula.`,
    };
  },
};

/* ── Inflasi dari indeks harga ───────────────────────────────────────────── */
export const inflasiIndeks = {
  id: "eko-inflasi-indeks",
  subject: "Ekonomi",
  materi: "Indeks harga dan inflasi",
  subMateri: "Laju inflasi dari indeks harga konsumen",
  kompetensi:
    "Siswa mampu menghitung laju inflasi dari indeks harga konsumen dua periode dan menggolongkan tingkat inflasinya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Persentase perubahan", "Penggolongan tingkat inflasi"],

  sample(rng) {
    const ihkAwal = rng.kelipatan(100, 300, 5);
    const persen = rng.pick([1, 2, 2.5, 4, 5, 8, 10, 12.5, 20, 25]);
    const ihkAkhir = ihkAwal * (1 + persen / 100);
    if (!Number.isInteger(ihkAkhir * 100)) return null;

    const golongan =
      persen < 10 ? "inflasi ringan" : persen < 30 ? "inflasi sedang" : "inflasi berat";

    /* Salah hitung yang khas. Distraktor "memakai IHK akhir sebagai penyebut"
       sengaja TIDAK dipakai: nilainya hanya berbeda tipis dari kunci pada
       inflasi rendah — $0{,}99\%$ berdampingan dengan $1\%$ — sehingga soalnya
       berubah menjadi uji ketelitian membaca, bukan uji pemahaman. */
    const dasarSeratus = ihkAkhir - 100; // mengira indeks dasar 100 sebagai pembanding
    const selisihMentah = ihkAkhir - ihkAwal;
    const rasio = (ihkAkhir / ihkAwal) * 100;
    const bulanan = persen / 12;

    const kandidat = [dasarSeratus, selisihMentah, rasio, bulanan];
    if (!terpisahCukup(persen, kandidat, 0.15)) return null;

    const tahun = rng.int(2018, 2025);
    const negara = rng.pick(KOTA);

    return {
      soal:
        `Badan statistik mencatat indeks harga konsumen (IHK) di ${negara} sebesar $${desimal(ihkAwal)}$ ` +
        `pada tahun ${tahun} dan $${desimal(ihkAkhir)}$ pada tahun ${tahun + 1}. ` +
        `Berapakah laju inflasi ${negara} pada tahun ${tahun + 1}?`,
      jawaban: { teks: `$${desimal(persen)}\\%$` },
      distraktor: [
        {
          teks: `$${desimal(dasarSeratus)}\\%$`,
          alasan: `Pembandingnya memakai angka dasar $100$, bukan IHK tahun ${tahun}. Laju inflasi selalu diukur terhadap indeks periode sebelumnya, yaitu $${desimal(ihkAwal)}$ — bukan terhadap tahun dasar penyusunan indeks.`,
        },
        {
          teks: `$${desimal(selisihMentah)}\\%$`,
          alasan: `Ini selisih indeksnya, bukan persentasenya. Selisih $${desimal(selisihMentah)}$ poin masih harus dibagi indeks awal lalu dikali seratus persen.`,
        },
        {
          teks: `$${desimal(rasio)}\\%$`,
          alasan: `Ini perbandingan kedua indeks, yang selalu di atas seratus persen bila harga naik. Laju inflasi mengukur pertambahannya saja, jadi angka ini masih harus dikurangi $100\\%$.`,
        },
        {
          teks: `$${desimal(bulanan, 3)}\\%$`,
          alasan: `Hasilnya sudah dibagi dua belas menjadi laju bulanan. Yang ditanyakan laju inflasi tahunan, sesuai periode kedua indeks yang dibandingkan.`,
        },
      ],
      pembahasan: {
        konsep:
          "Laju inflasi adalah persentase kenaikan indeks harga konsumen terhadap periode sebelumnya: $\\text{inflasi} = \\dfrac{IHK_n - IHK_{n-1}}{IHK_{n-1}} \\times 100\\%$. Penyebutnya selalu periode yang lebih awal, karena yang diukur adalah pertumbuhan dari titik itu.",
        langkah: [
          `Hitung selisih indeksnya: $${desimal(ihkAkhir)} - ${desimal(ihkAwal)} = ${desimal(selisihMentah)}$.`,
          `Bagi dengan indeks tahun sebelumnya: $\\dfrac{${desimal(selisihMentah)}}{${desimal(ihkAwal)}} = ${desimal(persen / 100, 4)}$.`,
          `Ubah menjadi persen: $${desimal(persen / 100, 4)} \\times 100\\% = ${desimal(persen)}\\%$.`,
          `Golongkan tingkatnya: $${desimal(persen)}\\%$ termasuk ${golongan}.`,
        ],
        kesimpulan: `Laju inflasi ${negara} pada tahun ${tahun + 1} sebesar $${desimal(persen)}\\%$, yang tergolong ${golongan}.`,
      },
      konteks: `IHK ${negara} ${ihkAwal} ke ${ihkAkhir} tahun ${tahun}`,
      verifikasi: `Diperiksa balik: $${desimal(ihkAwal)} \\times \\left(1 + ${desimal(persen / 100, 4)}\\right) = ${desimal(ihkAkhir)}$, sesuai indeks tahun ${tahun + 1}.`,
    };
  },
};

/* ── Pergeseran kurva permintaan: jawaban majemuk ────────────────────────── */
export const pasarMajemuk = {
  id: "eko-pasar-majemuk",
  subject: "Ekonomi",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Permintaan dan penawaran",
  subMateri: "Kelebihan permintaan dan kelebihan penawaran",
  kompetensi:
    "Siswa mampu menyimpulkan keadaan pasar pada harga di luar harga keseimbangan, serta arah penyesuaian harga yang akan terjadi.",
  levelKognitif: "C4",
  kesulitan: "sukar",
  tipeStimulus: "rumus",
  prasyarat: ["Fungsi permintaan dan penawaran", "Konsep surplus dan kelangkaan"],

  sample(rng) {
    const P = rng.kelipatan(3000, 24000, 1000);
    const Q = rng.kelipatan(40, 300, 20);
    const b = rng.pick([0.005, 0.01, 0.02]);
    const d = rng.pick([0.005, 0.01, 0.02]);
    if (b === d) return null;

    const a = Q + b * P;
    const c = d * P - Q;
    if (!Number.isInteger(a) || !Number.isInteger(c) || c <= 0) return null;

    // Harga uji di atas keseimbangan, sehingga terjadi kelebihan penawaran.
    const Puji = P + rng.kelipatan(1000, 6000, 1000);
    const QdUji = a - b * Puji;
    const QsUji = -c + d * Puji;
    if (QdUji <= 0 || QsUji <= 0) return null;
    if (!Number.isInteger(QdUji) || !Number.isInteger(QsUji)) return null;
    const surplus = QsUji - QdUji;
    if (surplus <= 0) return null;

    const barang = rng.pick(BARANG);
    const kota = rng.pick(KOTA);

    return {
      soal:
        `Pasar ${barang} di ${kota} memiliki fungsi permintaan $Q_d = ${ribuan(a)} - ${desimal(b, 4)}P$ ` +
        `dan fungsi penawaran $Q_s = -${ribuan(c)} + ${desimal(d, 4)}P$. ` +
        `Pemerintah daerah menetapkan harga eceran tertinggi pada ${rupiah(Puji)}. ` +
        `Pilihlah semua pernyataan yang benar mengenai keadaan pasar pada harga tersebut! ` +
        `Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Harga keseimbangan pasar tersebut adalah ${rupiah(P)}.`,
          benar: true,
          alasan: `Benar. Dari $Q_d = Q_s$ diperoleh $${ribuan(a + c)} = ${desimal(b + d, 4)}P$, sehingga $P = ${ribuan(P)}$.`,
        },
        {
          teks: `Pada harga ${rupiah(Puji)} terjadi kelebihan penawaran sebesar $${ribuan(surplus)}$ unit.`,
          benar: true,
          alasan: `Benar. Pada harga itu $Q_s = ${ribuan(QsUji)}$ sedangkan $Q_d = ${ribuan(QdUji)}$, selisihnya $${ribuan(surplus)}$ unit yang tidak terserap pasar.`,
        },
        {
          teks: `Jumlah yang diminta pada harga ${rupiah(Puji)} adalah $${ribuan(QdUji)}$ unit.`,
          benar: true,
          alasan: `Benar. $Q_d = ${ribuan(a)} - ${desimal(b, 4)}(${ribuan(Puji)}) = ${ribuan(QdUji)}$ unit.`,
        },
        {
          teks: `Pada harga ${rupiah(Puji)} terjadi kelangkaan karena permintaan melebihi penawaran.`,
          benar: false,
          alasan: `Salah. Harga ${rupiah(Puji)} berada **di atas** harga keseimbangan ${rupiah(P)}, sehingga yang terjadi justru kelebihan penawaran, bukan kelangkaan. Kelangkaan muncul bila harganya di bawah keseimbangan.`,
        },
        {
          teks: `Jumlah keseimbangan pasar tersebut adalah $${ribuan(QsUji)}$ unit.`,
          benar: false,
          alasan: `Salah. Angka $${ribuan(QsUji)}$ adalah jumlah yang ditawarkan pada harga ${rupiah(Puji)}, bukan jumlah keseimbangan. Jumlah keseimbangannya $${ribuan(Q)}$ unit, yaitu saat $Q_d = Q_s$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Hanya pada harga keseimbangan jumlah yang diminta sama dengan jumlah yang ditawarkan. Di atas harga itu penjual ingin menjual lebih banyak sedangkan pembeli ingin membeli lebih sedikit, sehingga muncul kelebihan penawaran. Di bawahnya terjadi kebalikannya, yaitu kelangkaan.",
        langkah: [
          `Cari harga keseimbangan: $${ribuan(a)} - ${desimal(b, 4)}P = -${ribuan(c)} + ${desimal(d, 4)}P$, sehingga $P = ${ribuan(P)}$ dan $Q = ${ribuan(Q)}$ unit.`,
          `Hitung jumlah yang diminta pada harga ${rupiah(Puji)}: $Q_d = ${ribuan(a)} - ${desimal(b, 4)}(${ribuan(Puji)}) = ${ribuan(QdUji)}$ unit.`,
          `Hitung jumlah yang ditawarkan pada harga yang sama: $Q_s = -${ribuan(c)} + ${desimal(d, 4)}(${ribuan(Puji)}) = ${ribuan(QsUji)}$ unit.`,
          `Bandingkan keduanya: $${ribuan(QsUji)} > ${ribuan(QdUji)}$, jadi terdapat kelebihan penawaran sebesar $${ribuan(surplus)}$ unit.`,
          `Simpulkan arah penyesuaiannya: kelebihan penawaran mendorong penjual menurunkan harga sampai kembali ke ${rupiah(P)}.`,
        ],
        kesimpulan: `Tiga pernyataan benar: harga keseimbangan, besar kelebihan penawaran, dan jumlah yang diminta. Dua pernyataan salah karena menukar kelebihan penawaran dengan kelangkaan, dan karena mengira jumlah pada harga eceran tertinggi adalah jumlah keseimbangan.`,
      },
      konteks: `pasar ${barang} ${kota} keseimbangan ${P} diuji ${Puji}`,
      verifikasi: `Diperiksa: pada harga keseimbangan ${rupiah(P)}, $Q_d = Q_s = ${ribuan(Q)}$ unit, sehingga tidak ada kelebihan maupun kekurangan.`,
    };
  },
};

/* ── Bunga majemuk tabungan: Benar/Salah ─────────────────────────────────── */
export const bungaMajemukBenarSalah = {
  id: "eko-bunga-benarsalah",
  subject: "Ekonomi",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Lembaga jasa keuangan",
  subMateri: "Perbandingan bunga tunggal dan bunga majemuk",
  kompetensi:
    "Siswa mampu membedakan hasil bunga tunggal dan bunga majemuk pada nilai pokok dan jangka waktu yang sama.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Perhitungan persen", "Perbedaan bunga tunggal dan majemuk"],

  sample(rng) {
    const pokok = rng.kelipatan(2_000_000, 40_000_000, 500_000);
    const bunga = rng.pick([5, 10, 20, 25]);
    const tahun = rng.pick([2, 3]);

    const majemuk = pokok * (1 + bunga / 100) ** tahun;
    const tunggal = pokok * (1 + (bunga * tahun) / 100);
    if (!Number.isInteger(majemuk) || !Number.isInteger(tunggal)) return null;
    if (majemuk === tunggal) return null;

    const selisih = majemuk - tunggal;
    const nama = rng.pick(NAMA);
    const bank = rng.pick(["Bank Nusantara", "Bank Sejahtera", "Bank Amanah", "Bank Harapan"]);

    return {
      soal:
        `${nama} menyimpan ${rupiah(pokok)} di ${bank} dengan bunga majemuk $${bunga}\\%$ per tahun ` +
        `selama $${tahun}$ tahun. Bunga majemuk berarti bunga tahun sebelumnya ikut berbunga pada tahun berikutnya. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Saldo tabungan ${nama} setelah $${tahun}$ tahun adalah ${rupiah(majemuk)}.`,
          benar: true,
          alasan: `Benar. $M = ${ribuan(pokok)} \\times \\left(1 + ${desimal(bunga / 100, 4)}\\right)^{${tahun}} = ${ribuan(majemuk)}$.`,
        },
        {
          teks: `Bila bank memakai bunga tunggal, saldonya menjadi ${rupiah(tunggal)}, yaitu ${rupiah(selisih)} lebih kecil.`,
          benar: true,
          alasan: `Benar. Bunga tunggal hanya menghitung bunga dari pokok: $${ribuan(pokok)} \\times \\left(1 + ${desimal((bunga * tahun) / 100, 4)}\\right) = ${ribuan(tunggal)}$. Selisihnya $${ribuan(selisih)}$ adalah bunga yang berbunga.`,
        },
        {
          teks: `Bunga majemuk $${bunga}\\%$ selama $${tahun}$ tahun sama hasilnya dengan bunga tunggal $${bunga * tahun}\\%$ sekaligus.`,
          benar: false,
          alasan: `Salah. Keduanya menghasilkan ${rupiah(majemuk)} dan ${rupiah(tunggal)} — berbeda ${rupiah(selisih)}. Pada bunga majemuk, bunga tahun pertama ikut berbunga di tahun berikutnya, sehingga hasilnya selalu lebih besar.`,
        },
      ],
      pembahasan: {
        konsep:
          "Bunga tunggal selalu dihitung dari pokok yang tetap, sedangkan bunga majemuk dihitung dari saldo yang terus bertambah. Karena itu bunga majemuk selalu menghasilkan lebih banyak, dan selisihnya makin membesar seiring bertambahnya jangka waktu.",
        langkah: [
          `Hitung saldo dengan bunga majemuk: $${ribuan(pokok)} \\times \\left(1 + ${desimal(bunga / 100, 4)}\\right)^{${tahun}} = ${ribuan(majemuk)}$.`,
          `Hitung saldo dengan bunga tunggal sebagai pembanding: $${ribuan(pokok)} \\times \\left(1 + ${desimal((bunga * tahun) / 100, 4)}\\right) = ${ribuan(tunggal)}$.`,
          `Hitung selisihnya: $${ribuan(majemuk)} - ${ribuan(tunggal)} = ${ribuan(selisih)}$.`,
          `Simpulkan asal selisih itu: bunga tahun-tahun sebelumnya yang ikut berbunga.`,
        ],
        kesimpulan: `Saldo akhirnya ${rupiah(majemuk)}. Bunga majemuk $${bunga}\\%$ selama $${tahun}$ tahun tidak sama dengan bunga tunggal $${bunga * tahun}\\%$ — selisihnya ${rupiah(selisih)}.`,
      },
      konteks: `${nama} menabung ${pokok} bunga ${bunga} persen ${tahun} tahun di ${bank}`,
      verifikasi: `Diperiksa bertahap: saldo tahun pertama $${ribuan(pokok * (1 + bunga / 100))}$, lalu dikalikan $\\left(1 + ${desimal(bunga / 100, 4)}\\right)$ sebanyak sisa tahunnya menghasilkan $${ribuan(majemuk)}$.`,
    };
  },
};

/* ── Membaca diagram alur kegiatan ekonomi ───────────────────────────────── */
/**
 * Arus barang dan arus uang mengalir berlawanan, dan itulah yang paling sering
 * tertukar. Soal ini menaruh salah satu arus pada bagan, lalu menanyakan arah
 * yang tergambar — bukan arah yang dihafal.
 *
 * Kuncinya TERTELUSUR ke gambarnya sendiri: arah panah dan nama arusnya
 * tertulis di dalam spesifikasi gambar, sehingga pemeriksa membacanya dari
 * sana, bukan dari parameter famili.
 */
export const alurKegiatan = {
  id: "eko-baca-alur",
  subject: "Ekonomi",
  materi: "Pelaku kegiatan ekonomi",
  subMateri: "Membaca diagram alur kegiatan ekonomi dua sektor",
  kompetensi:
    "Siswa mampu membaca arah arus pada diagram alur kegiatan ekonomi dua sektor, serta membedakan arus barang dari arus uang yang mengalir berlawanan arah.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "gambar",
  prasyarat: ["Pelaku ekonomi dua sektor", "Faktor produksi"],

  sample(rng) {
    const arus = rng.pick(["barang", "uang"]);
    const uang = arus === "uang";
    /* Penamaan pelaku dibedakan karena buku pelajaran pun berbeda-beda
       menyebutnya, dan siswa harus mengenali perannya, bukan sebutannya. */
    const pelaku = rng.pick([
      { kiri: "Rumah tangga konsumen", kanan: "Rumah tangga produsen" },
      { kiri: "Rumah tangga", kanan: "Perusahaan" },
      { kiri: "Masyarakat pemilik faktor produksi", kanan: "Perusahaan" },
    ]);
    const bagian = rng.pick(["atas", "bawah"]);

    const kecil = (s) => String(s).charAt(0).toLowerCase() + String(s).slice(1);
    const kiri = kecil(pelaku.kiri);
    const kanan = kecil(pelaku.kanan);

    /* Arus barang: atas mengalir ke kanan, bawah ke kiri.
       Arus uang berjalan sebaliknya pada kedua-duanya. */
    const namaAtas = uang ? "sewa, upah, bunga, dan laba" : "faktor produksi";
    const namaBawah = uang ? "belanja barang dan jasa" : "barang dan jasa";
    const atasKeKanan = !uang;

    const diminta = bagian === "atas" ? namaAtas : namaBawah;
    const seberang = bagian === "atas" ? namaBawah : namaAtas;
    const keKanan = bagian === "atas" ? atasKeKanan : !atasKeKanan;
    const asal = keKanan ? kiri : kanan;
    const tujuan = keKanan ? kanan : kiri;

    return {
      soal:
        `Perhatikan diagram alur kegiatan ekonomi dua sektor berikut. ` +
        `Arus yang digambarkan pada bagian ${bagian.toUpperCase()} diagram tersebut adalah ....`,
      gambar: alurEkonomi({ arus, pelakuKiri: pelaku.kiri, pelakuKanan: pelaku.kanan }),
      jawaban: { teks: `${kapital(diminta)} yang mengalir dari ${asal} kepada ${tujuan}` },
      distraktor: [
        {
          teks: `${kapital(diminta)} yang mengalir dari ${tujuan} kepada ${asal}`,
          alasan: `Keliru. Namanya sudah tepat, tetapi arahnya terbalik. Perhatikan mata panah pada bagan: ia menunjuk ke arah ${tujuan}, bukan sebaliknya.`,
        },
        {
          teks: `${kapital(seberang)} yang mengalir dari ${tujuan} kepada ${asal}`,
          alasan: `Keliru. Yang diuraikan adalah arus pada bagian ${bagian === "atas" ? "BAWAH" : "ATAS"} diagram. Kedua arus itu memang berpasangan, tetapi pertanyaannya menunjuk bagian ${bagian}.`,
        },
        {
          teks: `${kapital(seberang)} yang mengalir dari ${asal} kepada ${tujuan}`,
          alasan: `Keliru pada keduanya sekaligus: yang disebut arus bagian seberangnya, dan arahnya pun terbalik dari yang tergambar.`,
        },
        {
          teks: `Pajak yang mengalir dari ${asal} kepada pemerintah`,
          alasan: `Keliru. Pajak baru muncul pada diagram tiga sektor, yang menyertakan pemerintah sebagai pelaku. Diagram ini hanya memuat dua pelaku, dan pemerintah tidak tergambar sama sekali.`,
        },
      ],
      pembahasan: {
        konsep:
          "Pada perekonomian dua sektor, arus barang dan arus uang selalu mengalir berlawanan arah. Rumah tangga menyerahkan faktor produksi kepada perusahaan, dan perusahaan membalasnya dengan sewa, upah, bunga, serta laba. Karena itu yang menentukan jawaban bukan letak tulisannya, melainkan ke mana mata panahnya menunjuk.",
        langkah: [
          `Baca nama arus yang tertulis pada bagian ${bagian} bagan: ${diminta}.`,
          `Ikuti mata panahnya, bukan letak tulisannya — panah itulah penunjuk arahnya.`,
          `Panah menunjuk ke kotak ${tujuan}, sehingga arus itu mengalir dari ${asal}.`,
          `Periksa kesesuaiannya: ${uang ? "balas jasa faktor produksi memang dibayarkan perusahaan kepada rumah tangga, sedangkan belanja barang berjalan sebaliknya" : "faktor produksi memang dimiliki rumah tangga dan diserahkan kepada perusahaan, sedangkan barang jadinya mengalir kembali"}.`,
        ],
        kesimpulan: `Arus bagian ${bagian} adalah ${diminta} yang mengalir dari ${asal} kepada ${tujuan}.`,
      },
      konteks: `eko-alur ${arus} ${bagian} ${pelaku.kiri}`,
      verifikasi:
        `Dapat diperiksa ulang pada gambarnya: label arus ${bagian} berbunyi "${diminta}" ` +
        `dan mata panahnya menunjuk ke kotak ${tujuan}.`,
    };
  },
};

export const EKONOMI = [
  keseimbanganPasar,
  alurKegiatan,
  elastisitas,
  pendapatanPerKapita,
  inflasiIndeks,
  pasarMajemuk,
  bungaMajemukBenarSalah,
];
