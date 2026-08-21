import { desimal, NAMA } from "../format.mjs";
import { gelasUkur } from "../../gambar/ipa.mjs";

/**
 * Famili Kimia — 25 soal per paket: 15 pilihan ganda, 5 majemuk, 5 Benar/Salah.
 *
 * Kimia SMA banyak bertumpu pada hitungan yang rumusnya pasti: mol, molaritas,
 * pH, dan hukum gas. Justru di sinilah mesin aturan paling kuat, karena kunci
 * jawabannya dihitung oleh aturan yang sama yang menyusun soalnya.
 *
 * Distraktornya bukan angka acak. Tiap distraktor adalah satu salah hitung yang
 * memang sering dilakukan siswa — lupa membagi Mr, menukar rumus, atau salah
 * membaca pangkat logaritma — sehingga pembahasannya bisa menyebut kekeliruan
 * itu dengan tepat.
 */

/** Zat yang massa molarnya bulat, supaya angka soalnya rapi. */
const ZAT = [
  { rumus: "NaOH", nama: "natrium hidroksida", mr: 40 },
  { rumus: "NaCl", nama: "natrium klorida", mr: 58.5 },
  { rumus: "KOH", nama: "kalium hidroksida", mr: 56 },
  { rumus: "CaCO_3", nama: "kalsium karbonat", mr: 100 },
  { rumus: "H_2SO_4", nama: "asam sulfat", mr: 98 },
  { rumus: "C_6H_{12}O_6", nama: "glukosa", mr: 180 },
  { rumus: "MgO", nama: "magnesium oksida", mr: 40 },
  { rumus: "CaO", nama: "kalsium oksida", mr: 56 },
  { rumus: "KCl", nama: "kalium klorida", mr: 74.5 },
  { rumus: "Na_2CO_3", nama: "natrium karbonat", mr: 106 },
];

/* ── Molaritas larutan ───────────────────────────────────────────────────── */
export const molaritas = {
  id: "kim-molaritas",
  subject: "Kimia",
  materi: "Larutan",
  subMateri: "Konsentrasi molar larutan",
  kompetensi:
    "Siswa mampu menghitung molaritas larutan dari massa zat terlarut dan volume larutan, dengan mengubah massa menjadi mol lebih dulu.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Massa molar", "Hubungan mol, massa, dan volume"],

  sample(rng) {
    const z = rng.pick(ZAT);
    const mol = rng.pick([0.1, 0.2, 0.25, 0.4, 0.5, 0.75, 1, 1.5, 2, 2.5]);
    const volMl = rng.pick([100, 200, 250, 400, 500, 800, 1000, 1250, 2000, 2500]);
    const massa = mol * z.mr;
    const volL = volMl / 1000;
    const M = mol / volL;

    // Angka soal harus wajar dibaca siswa, bukan sekadar benar secara aritmetika.
    if (!Number.isInteger(massa * 10) || M > 12 || M < 0.05) return null;
    if (!Number.isInteger(M * 1000)) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} melarutkan $${desimal(massa)}\\text{ gram}$ ${z.nama} $(${z.rumus})$ ` +
        `hingga volume larutannya menjadi $${volMl}\\text{ mL}$. ` +
        `Jika $M_r\\ ${z.rumus} = ${desimal(z.mr)}$, berapakah molaritas larutan tersebut?`,
      /* Gelas digambar dengan tinggi permukaan sebanding volumenya, sebagai
         penggambaran keadaan — bukan sebagai sumber jawaban. Molaritasnya tetap
         harus dihitung dari massa dan volume yang tertulis. */
      gambar: gelasUkur({
        gelas: [{
          label: z.rumus.replace(/[_{}]/g, ""),
          keterangan: `${volMl} mL`,
          bagian: Math.min(0.9, volMl / 2500 + 0.25),
        }],
      }),
      jawaban: { teks: `$${desimal(M, 3)}\\text{ M}$` },
      distraktor: [
        {
          teks: `$${desimal(mol, 3)}\\text{ M}$`,
          alasan: `Ini jumlah molnya $(${desimal(mol, 3)}\\text{ mol})$, belum dibagi volume larutan dalam liter. Mol bukan molaritas.`,
        },
        {
          teks: `$${desimal(mol / volMl, 5)}\\text{ M}$`,
          alasan: `Volumenya masih dalam mililiter. Molaritas memakai satuan mol per liter, jadi $${volMl}\\text{ mL}$ harus diubah dulu menjadi $${desimal(volL, 3)}\\text{ L}$.`,
        },
        {
          teks: `$${desimal(massa / volL, 3)}\\text{ M}$`,
          alasan: `Massanya langsung dibagi volume tanpa diubah menjadi mol. Massa harus dibagi $M_r$ lebih dulu: $${desimal(massa)} \\div ${desimal(z.mr)} = ${desimal(mol, 3)}\\text{ mol}$.`,
        },
        {
          teks: `$${desimal(volL / mol, 3)}\\text{ M}$`,
          alasan: `Pembagiannya terbalik. Molaritas adalah mol dibagi liter, bukan liter dibagi mol.`,
        },
      ],
      pembahasan: {
        konsep:
          "Molaritas menyatakan berapa mol zat terlarut yang ada dalam satu liter larutan: $M = \\dfrac{n}{V}$. Karena itu massa harus diubah menjadi mol lebih dulu, dan volume harus dalam liter — dua langkah yang paling sering dilewati.",
        langkah: [
          `Ubah massa menjadi mol: $n = \\dfrac{${desimal(massa)}}{${desimal(z.mr)}} = ${desimal(mol, 3)}\\text{ mol}$.`,
          `Ubah volume menjadi liter: $${volMl}\\text{ mL} = ${desimal(volL, 3)}\\text{ L}$.`,
          `Hitung molaritasnya: $M = \\dfrac{${desimal(mol, 3)}}{${desimal(volL, 3)}} = ${desimal(M, 3)}\\text{ M}$.`,
        ],
        kesimpulan: `Molaritas larutan tersebut $${desimal(M, 3)}\\text{ M}$.`,
      },
      konteks: `${z.rumus} ${desimal(massa)} gram dalam ${volMl} mL`,
      verifikasi: `Diperiksa balik: $${desimal(M, 3)}\\text{ M} \\times ${desimal(volL, 3)}\\text{ L} = ${desimal(mol, 3)}\\text{ mol}$, lalu $\\times ${desimal(z.mr)} = ${desimal(massa)}\\text{ gram}$ — kembali ke massa semula.`,
    };
  },
};

/* ── Stoikiometri: massa produk dari massa pereaksi ──────────────────────── */

/**
 * Hanya reaksi yang perbandingan koefisiennya BUKAN 1 : 1.
 *
 * Ini bukan pilihan gaya. Distraktor utama soal ini adalah "lupa mengalikan
 * perbandingan koefisien" — dan pada reaksi 1 : 1 salah hitung itu justru
 * menghasilkan jawaban yang benar, sehingga distraktornya kembar dengan kunci
 * dan seluruh soalnya gugur tanpa suara. Sifat ini ditegakkan oleh pemeriksa di
 * bawah, bukan sekadar dipercayakan pada kedisiplinan penulisnya.
 */
const REAKSI = [
  {
    persamaan: "\\text{N}_2 + 3\\text{H}_2 \\rightarrow 2\\text{NH}_3",
    pereaksi: { rumus: "N_2", nama: "gas nitrogen", mr: 28, koef: 1 },
    produk: { rumus: "NH_3", nama: "amonia", mr: 17, koef: 2 },
  },
  {
    persamaan: "4\\text{Al} + 3\\text{O}_2 \\rightarrow 2\\text{Al}_2\\text{O}_3",
    pereaksi: { rumus: "Al", nama: "aluminium", mr: 27, koef: 4 },
    produk: { rumus: "Al_2O_3", nama: "aluminium oksida", mr: 102, koef: 2 },
  },
  {
    persamaan: "\\text{CH}_4 + 2\\text{O}_2 \\rightarrow \\text{CO}_2 + 2\\text{H}_2\\text{O}",
    pereaksi: { rumus: "CH_4", nama: "gas metana", mr: 16, koef: 1 },
    produk: { rumus: "H_2O", nama: "uap air", mr: 18, koef: 2 },
  },
  {
    persamaan: "2\\text{KClO}_3 \\rightarrow 2\\text{KCl} + 3\\text{O}_2",
    pereaksi: { rumus: "KClO_3", nama: "kalium klorat", mr: 122.5, koef: 2 },
    produk: { rumus: "O_2", nama: "gas oksigen", mr: 32, koef: 3 },
  },
  {
    persamaan: "2\\text{Na} + 2\\text{H}_2\\text{O} \\rightarrow 2\\text{NaOH} + \\text{H}_2",
    pereaksi: { rumus: "Na", nama: "logam natrium", mr: 23, koef: 2 },
    produk: { rumus: "H_2", nama: "gas hidrogen", mr: 2, koef: 1 },
  },
  {
    persamaan: "\\text{C}_3\\text{H}_8 + 5\\text{O}_2 \\rightarrow 3\\text{CO}_2 + 4\\text{H}_2\\text{O}",
    pereaksi: { rumus: "C_3H_8", nama: "gas propana", mr: 44, koef: 1 },
    produk: { rumus: "CO_2", nama: "karbon dioksida", mr: 44, koef: 3 },
  },
  {
    persamaan: "\\text{Fe}_2\\text{O}_3 + 3\\text{CO} \\rightarrow 2\\text{Fe} + 3\\text{CO}_2",
    pereaksi: { rumus: "Fe_2O_3", nama: "bijih besi", mr: 160, koef: 1 },
    produk: { rumus: "Fe", nama: "logam besi", mr: 56, koef: 2 },
  },
  {
    persamaan: "2\\text{H}_2\\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O} + \\text{O}_2",
    pereaksi: { rumus: "H_2O_2", nama: "hidrogen peroksida", mr: 34, koef: 2 },
    produk: { rumus: "O_2", nama: "gas oksigen", mr: 32, koef: 1 },
  },
  {
    persamaan: "\\text{N}_2 + \\text{O}_2 \\rightarrow 2\\text{NO}",
    pereaksi: { rumus: "N_2", nama: "gas nitrogen", mr: 28, koef: 1 },
    produk: { rumus: "NO", nama: "nitrogen monoksida", mr: 30, koef: 2 },
  },
];

export const stoikiometri = {
  id: "kim-stoikiometri",
  subject: "Kimia",
  materi: "Stoikiometri",
  subMateri: "Perhitungan massa zat hasil reaksi",
  kompetensi:
    "Siswa mampu menghitung massa produk suatu reaksi dari massa pereaksi, dengan memakai perbandingan koefisien reaksi.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "rumus",
  prasyarat: ["Persamaan reaksi setara", "Perbandingan mol dari koefisien"],

  sample(rng) {
    const r = rng.pick(REAKSI);
    const molPereaksi = rng.pick([0.2, 0.25, 0.4, 0.5, 0.75, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8]);
    const massaPereaksi = molPereaksi * r.pereaksi.mr;
    const molProduk = (molPereaksi * r.produk.koef) / r.pereaksi.koef;
    const massaProduk = molProduk * r.produk.mr;

    if (!Number.isInteger(massaPereaksi * 100) || !Number.isInteger(massaProduk * 100)) return null;
    if (massaProduk > 999 || massaPereaksi > 999) return null;

    const nama = rng.pick(NAMA);
    const salahKoefisien = molPereaksi * r.produk.mr;
    const koefTerbalik = ((molPereaksi * r.pereaksi.koef) / r.produk.koef) * r.produk.mr;

    /* Keempat distraktor harus benar-benar berbeda dari kunci. Bila salah satu
       kebetulan bernilai sama, soalnya punya dua jawaban benar — cacat yang
       tidak boleh lolos hanya karena angkanya terlihat berbeda di layar. */
    const nilaiDistraktor = [salahKoefisien, koefTerbalik, molProduk, massaPereaksi];
    if (nilaiDistraktor.some((d) => Math.abs(d - massaProduk) < 1e-9)) return null;
    if (new Set(nilaiDistraktor.map((d) => d.toFixed(6))).size !== 4) return null;

    return {
      soal:
        `Pada percobaan di laboratorium, ${nama} mereaksikan $${desimal(massaPereaksi)}\\text{ gram}$ ` +
        `${r.pereaksi.nama} $(${r.pereaksi.rumus})$ menurut persamaan reaksi setara berikut.\n\n` +
        `$$${r.persamaan}$$\n\n` +
        `Jika $M_r\\ ${r.pereaksi.rumus} = ${desimal(r.pereaksi.mr)}$ dan $M_r\\ ${r.produk.rumus} = ${desimal(r.produk.mr)}$, ` +
        `berapa massa ${r.produk.nama} $(${r.produk.rumus})$ yang dihasilkan?`,
      jawaban: { teks: `$${desimal(massaProduk)}\\text{ gram}$` },
      distraktor: [
        {
          teks: `$${desimal(salahKoefisien)}\\text{ gram}$`,
          alasan: `Perbandingan koefisien diabaikan. Mol produk bukan sama dengan mol pereaksi, melainkan $\\dfrac{${r.produk.koef}}{${r.pereaksi.koef}}$ kalinya.`,
        },
        {
          teks: `$${desimal(koefTerbalik)}\\text{ gram}$`,
          alasan: `Perbandingan koefisiennya terbalik. Yang benar mol pereaksi dikali $\\dfrac{${r.produk.koef}}{${r.pereaksi.koef}}$, bukan $\\dfrac{${r.pereaksi.koef}}{${r.produk.koef}}$.`,
        },
        {
          teks: `$${desimal(molProduk, 3)}\\text{ gram}$`,
          alasan: `Ini jumlah mol produknya, belum dikali $M_r$. Mol bukan massa.`,
        },
        {
          teks: `$${desimal(massaPereaksi)}\\text{ gram}$`,
          alasan: `Massa pereaksi disalin begitu saja. Massa produk tidak sama dengan massa pereaksi kecuali seluruh unsurnya kebetulan berpindah utuh.`,
        },
      ],
      pembahasan: {
        konsep:
          "Perhitungan stoikiometri selalu lewat mol, tidak pernah langsung dari massa ke massa. Massa diubah menjadi mol, mol dikalikan perbandingan koefisien, lalu hasilnya baru diubah kembali menjadi massa.",
        langkah: [
          `Ubah massa pereaksi menjadi mol: $n = \\dfrac{${desimal(massaPereaksi)}}{${r.pereaksi.mr}} = ${desimal(molPereaksi, 3)}\\text{ mol}$.`,
          `Pakai perbandingan koefisien $${r.pereaksi.koef} : ${r.produk.koef}$ untuk mendapat mol produk: $${desimal(molPereaksi, 3)} \\times \\dfrac{${r.produk.koef}}{${r.pereaksi.koef}} = ${desimal(molProduk, 3)}\\text{ mol}$.`,
          `Ubah mol produk menjadi massa: $${desimal(molProduk, 3)} \\times ${r.produk.mr} = ${desimal(massaProduk)}\\text{ gram}$.`,
        ],
        kesimpulan: `Massa ${r.produk.nama} yang dihasilkan $${desimal(massaProduk)}\\text{ gram}$.`,
      },
      konteks: `${r.pereaksi.rumus} ${desimal(massaPereaksi)} gram jadi ${r.produk.rumus}`,
      verifikasi: `Diperiksa balik: $${desimal(massaProduk)} \\div ${r.produk.mr} = ${desimal(molProduk, 3)}\\text{ mol}$, dan $${desimal(molProduk, 3)} \\times \\dfrac{${r.pereaksi.koef}}{${r.produk.koef}} = ${desimal(molPereaksi, 3)}\\text{ mol}$ — sesuai mol pereaksi semula.`,
    };
  },
};

/* ── pH asam kuat dan basa kuat ──────────────────────────────────────────── */
export const phAsamBasa = {
  id: "kim-ph-larutan",
  subject: "Kimia",
  materi: "Asam dan basa",
  subMateri: "pH larutan asam kuat dan basa kuat",
  kompetensi:
    "Siswa mampu menghitung pH larutan asam kuat maupun basa kuat, termasuk memperhitungkan valensi zatnya.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Logaritma bilangan berpangkat sepuluh", "Valensi asam dan basa"],

  sample(rng) {
    const jenis = rng.pick(["asam", "basa"]);
    const pangkatAwal = rng.int(1, 4);
    /* Hanya zat bervalensi satu yang dipakai. Valensi dua membuat $[\text{H}^+]$
       menjadi $2 \times 10^{-n}$, dan pH-nya tidak lagi bulat — soal seperti itu
       menuntut tabel logaritma, yang tidak tersedia saat ujian. */
    const zat =
      jenis === "asam"
        ? rng.pick([
            { rumus: "HCl", nama: "asam klorida", valensi: 1 },
            { rumus: "HNO_3", nama: "asam nitrat", valensi: 1 },
            { rumus: "HBr", nama: "asam bromida", valensi: 1 },
          ])
        : rng.pick([
            { rumus: "NaOH", nama: "natrium hidroksida", valensi: 1 },
            { rumus: "KOH", nama: "kalium hidroksida", valensi: 1 },
            { rumus: "LiOH", nama: "litium hidroksida", valensi: 1 },
          ]);

    /* Langkah pengenceran ditambahkan bukan sekadar untuk memperbanyak varian.
       Tanpanya, pH hanya bergantung pada satu pangkat sehingga famili ini cuma
       punya delapan soal yang benar-benar berbeda — jauh dari cukup untuk
       sepuluh paket. Sekaligus, pH setelah pengenceran memang materi yang
       diujikan. */
    const faktor = rng.pick([10, 100]);
    const V1 = rng.pick([10, 20, 25, 50, 100, 200]);
    const V2 = V1 * faktor;
    const pangkat = pangkatAwal + Math.log10(faktor);
    if (V2 > 5000 || pangkat > 6) return null;

    const pH = jenis === "asam" ? pangkat : 14 - pangkat;
    const pOH = 14 - pH;
    const nama = rng.pick(NAMA);
    const konsTeks = `10^{-${pangkatAwal}}`;

    return {
      soal:
        `${nama} mengambil $${V1}\\text{ mL}$ larutan ${zat.nama} $(${zat.rumus})$ berkonsentrasi ` +
        `$${konsTeks}\\text{ M}$, lalu menambahkan air suling hingga volumenya menjadi $${V2}\\text{ mL}$. ` +
        `${zat.rumus} tergolong ${jenis} kuat yang terionisasi sempurna dalam air. ` +
        `Berapakah pH larutan setelah pengenceran tersebut?`,
      jawaban: { teks: `$${pH}$` },
      distraktor: [
        {
          teks: `$${jenis === "asam" ? pangkatAwal : 14 - pangkatAwal}$`,
          alasan: `Ini pH larutan **sebelum** diencerkan. Menambahkan air mengubah konsentrasinya menjadi $\\dfrac{1}{${faktor}}$ kali, sehingga pH-nya ikut bergeser sebanyak $\\log ${faktor} = ${Math.log10(faktor)}$ satuan.`,
        },
        {
          teks: `$${pOH}$`,
          alasan:
            jenis === "basa"
              ? `Ini nilai pOH-nya, belum diubah menjadi pH. Hubungannya $\\text{pH} = 14 - \\text{pOH}$.`
              : `Ini hasil mengurangkan pH dari 14, padahal untuk asam kuat pH langsung sama dengan $-\\log[\\text{H}^+]$ tanpa dikurangkan dari 14.`,
        },
        {
          teks: `$${jenis === "asam" ? pangkat + Math.log10(faktor) : pH - Math.log10(faktor)}$`,
          alasan: `Pergeserannya dihitung dua kali. Pengenceran $${faktor}$ kali menggeser pH sebanyak $${Math.log10(faktor)}$ satuan saja, dari $${jenis === "asam" ? pangkatAwal : 14 - pangkatAwal}$ menjadi $${pH}$.`,
        },
        {
          teks: `$${jenis === "asam" ? Math.max(0, pangkatAwal - Math.log10(faktor)) : pH + Math.log10(faktor)}$`,
          alasan: `Arah pergeserannya terbalik. Mengencerkan ${jenis === "asam" ? "asam membuat larutan makin mendekati netral, jadi pH naik" : "basa membuat larutan makin mendekati netral, jadi pH turun"} — bukan sebaliknya.`,
        },
      ],
      pembahasan: {
        konsep:
          "Asam kuat dan basa kuat terionisasi sempurna, sehingga konsentrasi ionnya sama dengan konsentrasi larutannya. Mengencerkan larutan $10$ kali menurunkan konsentrasi ion menjadi sepersepuluh, yang menggeser pH tepat satu satuan ke arah netral. Untuk basa, yang didapat lebih dulu adalah pOH, baru diubah menjadi pH lewat $\\text{pH} + \\text{pOH} = 14$.",
        langkah: [
          `Hitung konsentrasi setelah pengenceran dengan $M_1V_1 = M_2V_2$: $${konsTeks} \\times ${V1} = M_2 \\times ${V2}$, sehingga $M_2 = 10^{-${pangkat}}\\text{ M}$.`,
          ...(jenis === "asam"
            ? [
                `Karena ${zat.rumus} asam kuat bervalensi $${zat.valensi}$, seluruhnya terionisasi: $[\\text{H}^+] = 10^{-${pangkat}}\\text{ M}$.`,
                `Hitung pH: $\\text{pH} = -\\log(10^{-${pangkat}}) = ${pH}$.`,
              ]
            : [
                `Karena ${zat.rumus} basa kuat bervalensi $${zat.valensi}$, seluruhnya terionisasi: $[\\text{OH}^-] = 10^{-${pangkat}}\\text{ M}$.`,
                `Hitung pOH lebih dulu: $\\text{pOH} = -\\log(10^{-${pangkat}}) = ${pangkat}$.`,
                `Ubah menjadi pH: $\\text{pH} = 14 - ${pangkat} = ${pH}$.`,
              ]),
        ],
        kesimpulan: `pH larutan setelah pengenceran adalah $${pH}$, bergeser $${Math.log10(faktor)}$ satuan dari pH semula $${jenis === "asam" ? pangkatAwal : 14 - pangkatAwal}$ ke arah netral.`,
      },
      konteks: `${zat.rumus} 10 pangkat minus ${pangkatAwal} diencerkan ${V1} ke ${V2} mL`,
      verifikasi: `Diperiksa: pH $${pH}$ dan pOH $${pOH}$ berjumlah $${pH + pOH}$, sesuai ketentuan $\\text{pH} + \\text{pOH} = 14$.`,
    };
  },
};

/* ── Sifat larutan: pilih semua pernyataan yang benar ────────────────────── */
export const larutanMajemuk = {
  id: "kim-larutan-majemuk",
  subject: "Kimia",
  tipeSoal: "MULTIPLE_ANSWER",
  materi: "Larutan",
  subMateri: "Pengenceran dan sifat larutan",
  kompetensi:
    "Siswa mampu menyimpulkan pengaruh pengenceran terhadap jumlah mol, konsentrasi, dan volume larutan, serta membedakan besaran mana yang berubah dan mana yang tetap.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Rumus pengenceran $M_1V_1 = M_2V_2$", "Konsep mol yang kekal saat diencerkan"],

  sample(rng) {
    const M1 = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]);
    const V1 = rng.pick([20, 25, 40, 50, 80, 100, 125, 200]);
    const faktor = rng.pick([2, 4, 5, 8, 10]);
    const V2 = V1 * faktor;
    const M2 = M1 / faktor;
    const mol = (M1 * V1) / 1000;

    if (!Number.isInteger(M2 * 1000) || !Number.isInteger(mol * 1000)) return null;
    if (V2 > 2500) return null;

    const nama = rng.pick(NAMA);
    const zat = rng.pick(["HCl", "NaOH", "KCl", "NaCl", "H_2SO_4"]);
    const airDitambah = V2 - V1;

    return {
      soal:
        `${nama} mengambil $${V1}\\text{ mL}$ larutan $${zat}$ berkonsentrasi $${desimal(M1)}\\text{ M}$, ` +
        `lalu menambahkan air suling hingga volumenya menjadi $${V2}\\text{ mL}$. ` +
        `Pilihlah semua pernyataan yang benar mengenai larutan setelah pengenceran! ` +
        `Jawaban benar lebih dari satu.`,
      pernyataan: [
        {
          teks: `Konsentrasi larutan setelah diencerkan menjadi $${desimal(M2, 3)}\\text{ M}$.`,
          benar: true,
          alasan: `Benar. Dari $M_1V_1 = M_2V_2$: $${desimal(M1)} \\times ${V1} = M_2 \\times ${V2}$, sehingga $M_2 = ${desimal(M2, 3)}\\text{ M}$.`,
        },
        {
          teks: `Jumlah mol zat terlarut tetap $${desimal(mol, 3)}\\text{ mol}$ sebelum dan sesudah pengenceran.`,
          benar: true,
          alasan: `Benar. Pengenceran hanya menambah pelarut; zat terlarutnya tidak bertambah maupun berkurang, jadi molnya tetap $${desimal(mol, 3)}\\text{ mol}$.`,
        },
        {
          teks: `Volume air yang ditambahkan adalah $${airDitambah}\\text{ mL}$.`,
          benar: true,
          alasan: `Benar. Volume akhir dikurangi volume awal: $${V2} - ${V1} = ${airDitambah}\\text{ mL}$.`,
        },
        {
          teks: `Jumlah mol zat terlarut ikut menjadi $\\dfrac{1}{${faktor}}$ kali semula.`,
          benar: false,
          alasan: `Salah. Yang menjadi $\\dfrac{1}{${faktor}}$ kali adalah konsentrasinya, bukan molnya. Mol zat terlarut justru tetap — itulah dasar rumus $M_1V_1 = M_2V_2$.`,
        },
        {
          teks: `Konsentrasi larutan setelah diencerkan menjadi $${desimal(M1 * faktor)}\\text{ M}$.`,
          benar: false,
          alasan: `Salah. Menambah air membuat larutan lebih encer, jadi konsentrasinya turun, bukan naik. Angka $${desimal(M1 * faktor)}$ didapat dari mengalikan, padahal seharusnya membagi dengan $${faktor}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Saat larutan diencerkan, jumlah mol zat terlarut tidak berubah sama sekali — yang bertambah hanya pelarutnya. Karena mol tetap sedangkan volume naik, konsentrasinya turun dengan perbandingan yang persis sama. Inilah asal rumus $M_1V_1 = M_2V_2$: kedua ruas sama-sama menyatakan jumlah mol.",
        langkah: [
          `Hitung mol zat terlarut mula-mula: $n = ${desimal(M1)} \\times ${desimal(V1 / 1000, 4)} = ${desimal(mol, 3)}\\text{ mol}$.`,
          `Catat bahwa mol ini tidak berubah setelah air ditambahkan.`,
          `Hitung konsentrasi barunya: $M_2 = \\dfrac{${desimal(mol, 3)}}{${desimal(V2 / 1000, 4)}} = ${desimal(M2, 3)}\\text{ M}$.`,
          `Hitung air yang ditambahkan: $${V2} - ${V1} = ${airDitambah}\\text{ mL}$.`,
          `Bandingkan: volumenya menjadi $${faktor}$ kali, konsentrasinya menjadi $\\dfrac{1}{${faktor}}$ kali, sedangkan molnya tetap.`,
        ],
        kesimpulan: `Tiga pernyataan benar: konsentrasi baru, mol yang tetap, dan volume air yang ditambahkan. Dua pernyataan salah karena mengira mol ikut berkurang, dan karena mengira pengenceran menaikkan konsentrasi.`,
      },
      konteks: `pengenceran ${zat} ${desimal(M1)} M dari ${V1} ke ${V2} mL`,
      verifikasi: `Diperiksa balik: $${desimal(M2, 3)} \\times ${desimal(V2 / 1000, 4)} = ${desimal(mol, 3)}\\text{ mol}$, sama dengan mol sebelum diencerkan.`,
    };
  },
};

/* ── Hukum gas: Benar/Salah ──────────────────────────────────────────────── */
export const gasBenarSalah = {
  id: "kim-gas-benarsalah",
  subject: "Kimia",
  tipeSoal: "SUB_QUESTIONS",
  materi: "Stoikiometri gas",
  subMateri: "Volume molar gas pada keadaan standar",
  kompetensi:
    "Siswa mampu menilai kebenaran pernyataan tentang hubungan mol, volume, dan massa gas pada keadaan standar.",
  levelKognitif: "C4",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Volume molar 22,4 L/mol pada STP", "Massa molar gas"],

  sample(rng) {
    const gas = rng.pick([
      { rumus: "O_2", nama: "gas oksigen", mr: 32 },
      { rumus: "N_2", nama: "gas nitrogen", mr: 28 },
      { rumus: "CO_2", nama: "gas karbon dioksida", mr: 44 },
      { rumus: "CH_4", nama: "gas metana", mr: 16 },
      { rumus: "H_2", nama: "gas hidrogen", mr: 2 },
      { rumus: "NH_3", nama: "amonia", mr: 17 },
      { rumus: "SO_2", nama: "belerang dioksida", mr: 64 },
    ]);
    const mol = rng.pick([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5]);
    const volume = mol * 22.4;
    const massa = mol * gas.mr;
    const partikel = mol * 6.02;

    if (!Number.isInteger(volume * 100) || !Number.isInteger(massa * 100)) return null;

    const nama = rng.pick(NAMA);

    return {
      soal:
        `${nama} menampung $${desimal(mol, 3)}\\text{ mol}$ ${gas.nama} $(${gas.rumus})$ pada keadaan standar (STP), ` +
        `yaitu keadaan dengan volume molar $22{,}4\\text{ L/mol}$. Diketahui $M_r\\ ${gas.rumus} = ${desimal(gas.mr)}$. ` +
        `Tentukan Benar atau Salah untuk setiap pernyataan berikut!`,
      labelOpsi: ["Benar", "Salah"],
      pernyataan: [
        {
          teks: `Volume gas tersebut pada keadaan standar adalah $${desimal(volume)}\\text{ L}$.`,
          benar: true,
          alasan: `Benar. $V = n \\times 22{,}4 = ${desimal(mol, 3)} \\times 22{,}4 = ${desimal(volume)}\\text{ L}$.`,
        },
        {
          teks: `Massa gas tersebut adalah $${desimal(massa)}\\text{ gram}$.`,
          benar: true,
          alasan: `Benar. $m = n \\times M_r = ${desimal(mol, 3)} \\times ${gas.mr} = ${desimal(massa)}\\text{ gram}$.`,
        },
        {
          /* Miskonsepsi yang paling sering muncul: mengira gas yang lebih berat
             menempati ruang lebih besar pada jumlah mol yang sama. */
          teks: `Bila gas tersebut diganti gas lain dengan jumlah mol yang sama, volumenya pada STP akan berbeda karena $M_r$-nya berbeda.`,
          benar: false,
          alasan: `Salah. Pada keadaan standar, satu mol gas apa pun menempati $22{,}4\\text{ L}$ — tidak bergantung jenis gasnya. Yang berbeda hanya massanya, yaitu $${desimal(massa)}\\text{ gram}$ untuk ${gas.nama}, sedangkan volumenya tetap $${desimal(volume)}\\text{ L}$.`,
        },
      ],
      pembahasan: {
        konsep:
          "Mol adalah penghubung semua besaran gas. Dari mol, volume didapat dengan mengalikan volume molar, massa dengan mengalikan $M_r$, dan jumlah partikel dengan mengalikan bilangan Avogadro. Ketiganya berangkat dari mol yang sama, jadi ketiganya sebanding lurus terhadap mol.",
        langkah: [
          `Catat jumlah molnya: $n = ${desimal(mol, 3)}\\text{ mol}$.`,
          `Hitung volume pada STP: $V = ${desimal(mol, 3)} \\times 22{,}4 = ${desimal(volume)}\\text{ L}$.`,
          `Hitung massanya: $m = ${desimal(mol, 3)} \\times ${gas.mr} = ${desimal(massa)}\\text{ gram}$.`,
          `Periksa pernyataan terakhir: volume molar $22{,}4\\text{ L/mol}$ berlaku untuk semua gas pada STP, tanpa memandang $M_r$-nya. Sebagai pembanding, $${desimal(mol, 3)}\\text{ mol}$ gas apa pun tetap bervolume $${desimal(volume)}\\text{ L}$, hanya massanya yang berbeda.`,
        ],
        kesimpulan: `Volume dan massanya benar. Pernyataan ketiga salah karena mencampuradukkan massa dengan volume: pada jumlah mol yang sama, gas yang lebih berat memang lebih besar massanya, tetapi volumenya sama persis.`,
      },
      konteks: `${gas.rumus} sebanyak ${desimal(mol, 3)} mol pada STP`,
      verifikasi: `Diperiksa balik: $${desimal(volume)} \\div 22{,}4 = ${desimal(mol, 3)}\\text{ mol}$ dan $${desimal(massa)} \\div ${gas.mr} = ${desimal(mol, 3)}\\text{ mol}$ — keduanya kembali ke mol semula.`,
    };
  },
};

export const KIMIA = [molaritas, stoikiometri, phAsamBasa, larutanMajemuk, gasBenarSalah];
