import { ribuan, rupiah, desimal, NAMA, KOTA } from "../format.mjs";
import { diagramHidrolik, diagramGerak } from "../../lib/gambar.mjs";

/**
 * Famili aturan Fisika.
 *
 * Konvensi penulisannya mengikuti bank soal aslinya: satuan ditulis di dalam
 * LaTeX dengan \text{}, dan angkanya dipilih supaya hasilnya bulat atau
 * berdesimal satu angka — bukan supaya mudah, melainkan supaya siswa bisa
 * memeriksa hitungannya sendiri tanpa kalkulator.
 */

/* ── GLBB: jarak tempuh saat mengerem ────────────────────────────────────── */
export const glbbPengereman = {
  id: "fis-glbb-pengereman",
  subject: "Fisika",
  materi: "Kinematika",
  subMateri: "Gerak lurus berubah beraturan",
  kompetensi:
    "Siswa mampu menghitung jarak tempuh benda yang mengalami perlambatan sampai berhenti dengan memilih persamaan GLBB yang sesuai dengan besaran yang diketahui.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Persamaan GLBB", "Membedakan percepatan dan perlambatan"],

  sample(rng) {
    const v0 = rng.pick([10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 36, 40, 45]);
    const a = rng.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7.5, 8]);
    const jarak = v0 ** 2 / (2 * a);
    if (!Number.isInteger(jarak * 10)) return null;
    const waktu = v0 / a;

    const kendaraan = rng.pick([
      ["mobil", "pengemudi"],
      ["sepeda motor", "pengendara"],
      ["bus sekolah", "sopir"],
      ["kereta mainan besar", "petugas"],
    ]);
    const nama = rng.pick(NAMA);

    // Keempatnya harus berbeda secara aljabar, bukan sekadar terlihat berbeda.
    // Karena $t = v_0/a$, bentuk $v_0 t$ dan $a t^2$ sama-sama menyederhanakan
    // menjadi $v_0^2/a$ — memakai ketiganya sekaligus akan membuat soal punya
    // tiga opsi bernilai sama.
    const lupaBagiDua = v0 ** 2 / a;
    const pakaiVBukanV2 = v0 / (2 * a);
    const jarakDikiraWaktu = v0 / a;
    const kaliBukanBagi = 2 * a * v0;

    return {
      soal:
        `Sebuah ${kendaraan[0]} melaju dengan kecepatan tetap $${v0}\\text{ m/s}$ di jalan lurus. ` +
        `Melihat ada penyeberang jalan di depannya, ${nama} sebagai ${kendaraan[1]} langsung mengerem ` +
        `sehingga ${kendaraan[0]} itu mengalami perlambatan tetap sebesar $${desimal(a)}\\text{ m/s}^2$ ` +
        `hingga akhirnya berhenti. Jarak yang masih ditempuh ${kendaraan[0]} sejak mulai direm sampai ` +
        `berhenti adalah ....`,
      /* Jaraknya sengaja TIDAK ditulis pada gambar — itulah yang ditanyakan.
         Gambar hanya menyajikan kembali besaran yang sudah diketahui, supaya
         membantu siswa membayangkan keadaannya tanpa membocorkan jawabannya. */
      gambar: diagramGerak({
        v0: `${v0} m/s`,
        a: `${desimal(a)} m/s²`,
        jarak: "?",
        satuanJarak: "m",
      }),
      jawaban: { teks: `$${desimal(jarak)}\\text{ m}$` },
      distraktor: [
        {
          teks: `$${desimal(lupaBagiDua)}\\text{ m}$`,
          alasan: `Muncul kalau pembagi $2$ pada rumus $v_t^2 = v_0^2 - 2as$ terlewat, sehingga hasilnya menjadi dua kali lipat.`,
        },
        {
          teks: `$${desimal(pakaiVBukanV2)}\\text{ m}$`,
          alasan: `Muncul kalau kecepatan tidak dikuadratkan. Pada persamaan itu yang dipakai $v_0^2$, bukan $v_0$.`,
        },
        {
          teks: `$${desimal(jarakDikiraWaktu)}\\text{ m}$`,
          alasan: `Ini lama waktu pengereman, yaitu $t = \\dfrac{v_0}{a} = ${desimal(waktu)}\\text{ s}$, bukan jaraknya. Perhitungannya berhenti satu langkah terlalu awal.`,
        },
        {
          teks: `$${desimal(kaliBukanBagi)}\\text{ m}$`,
          alasan: `Muncul kalau $2a$ ikut dikalikan, bukan dijadikan pembagi. Pada $v_t^2 = v_0^2 - 2as$, suku $2as$ berpindah ruas sehingga $s$ diperoleh dengan membagi.`,
        },
      ],
      pembahasan: {
        konsep:
          "Benda yang direm mengalami perlambatan tetap, jadi gerakannya GLBB. Karena yang diketahui kecepatan awal, perlambatan, dan kecepatan akhir (nol saat berhenti), persamaan yang paling langsung adalah $v_t^2 = v_0^2 - 2as$ — persamaan ini tidak memuat waktu, sehingga waktunya tidak perlu dicari lebih dulu.",
        langkah: [
          `Catat besarannya: $v_0 = ${v0}\\text{ m/s}$, $a = ${desimal(a)}\\text{ m/s}^2$ (perlambatan), dan $v_t = 0$ karena berhenti.`,
          `Masukkan ke $v_t^2 = v_0^2 - 2as$: $0 = ${v0}^2 - 2(${desimal(a)})s$.`,
          `Pindahkan ruas: $2(${desimal(a)})s = ${v0 ** 2}$, sehingga $${desimal(2 * a)}\\,s = ${v0 ** 2}$.`,
          `Bagi kedua ruas: $s = \\dfrac{${v0 ** 2}}{${desimal(2 * a)}} = ${desimal(jarak)}\\text{ m}$.`,
        ],
        kesimpulan: `Sejak mulai direm, ${kendaraan[0]} itu masih menempuh $${desimal(jarak)}\\text{ m}$ sebelum benar-benar berhenti. Inilah alasan jarak aman berkendara harus lebih besar daripada perkiraan sekilas.`,
      },
      konteks: `pengereman ${kendaraan[0]} dari ${v0} m/s`,
      verifikasi: `Diperiksa lewat jalur lain: waktu berhenti $t = \\dfrac{${v0}}{${desimal(a)}} = ${desimal(waktu)}\\text{ s}$, lalu $s = v_0 t - \\tfrac{1}{2}at^2 = ${desimal(v0 * waktu - 0.5 * a * waktu ** 2)}\\text{ m}$, sama hasilnya.`,
    };
  },
};

/* ── Hukum Pascal pada dongkrak hidrolik ─────────────────────────────────── */
export const hidrolik = {
  id: "fis-hidrolik",
  subject: "Fisika",
  materi: "Fluida statis",
  subMateri: "Hukum Pascal pada dongkrak hidrolik",
  kompetensi:
    "Siswa mampu menerapkan hukum Pascal untuk menghitung gaya pada salah satu penampang, dengan memperhatikan bahwa perbandingan gaya sebanding dengan perbandingan luas, bukan diameter.",
  levelKognitif: "C3",
  kesulitan: "sedang",
  tipeStimulus: "kasus",
  prasyarat: ["Hukum Pascal", "Luas lingkaran", "Berat sebagai massa dikali percepatan gravitasi"],

  sample(rng) {
    const d1 = rng.pick([3, 4, 5, 6, 8, 10, 12]);
    const kali = rng.pick([2, 3, 4, 5, 6]);
    const d2 = d1 * kali;
    const massa = rng.pick([
      180, 200, 240, 250, 300, 320, 360, 400, 450, 500, 540, 600, 720, 800, 900, 1000, 1200, 1500,
    ]);
    const g = 10;

    const beban = massa * g;
    const benar = beban / kali ** 2;
    if (!Number.isInteger(benar)) return null;

    const pakaiDiameter = beban / kali;
    const kebalik = beban * kali ** 2;
    const lupaGravitasi = massa / kali ** 2;
    const pakaiJariJari = beban / (kali ** 2 / 2);

    const nama = rng.pick(NAMA);
    const kota = rng.pick(KOTA);

    return {
      soal:
        `Sebuah bengkel di ${kota} memakai dongkrak hidrolik dengan dua penampang berbentuk lingkaran. ` +
        `Penampang kecil berdiameter $${d1}\\text{ cm}$ dan penampang besar berdiameter $${d2}\\text{ cm}$. ` +
        `${nama} hendak mengangkat mobil bermassa $${ribuan(massa)}\\text{ kg}$ yang diletakkan di atas ` +
        `penampang besar. Jika percepatan gravitasi $g = ${g}\\text{ m/s}^2$, gaya minimum yang harus ` +
        `diberikan ${nama} pada penampang kecil adalah ....`,
      /* Diagramnya digambar dengan perbandingan lebar penampang yang mengikuti
         perbandingan diameter sungguhan, sehingga siswa yang mengukur gambarnya
         mendapati hal yang sama dengan yang tertulis di soal. */
      gambar: diagramHidrolik({
        d1,
        d2,
        labelKecil: "gaya F",
        labelBesar: `beban ${ribuan(massa)} kg`,
      }),
      jawaban: { teks: `$${ribuan(benar)}\\text{ N}$` },
      distraktor: [
        {
          teks: `$${ribuan(pakaiDiameter)}\\text{ N}$`,
          alasan: `Muncul kalau yang dibandingkan diameternya langsung, yaitu $${d2} : ${d1} = ${kali}$. Yang menentukan adalah luas penampang, dan luas sebanding dengan kuadrat diameter, jadi perbandingannya $${kali}^2 = ${kali ** 2}$.`,
        },
        {
          teks: `$${ribuan(kebalik)}\\text{ N}$`,
          alasan: `Muncul kalau perbandingannya terbalik: penampang kecil dianggap butuh gaya lebih besar. Justru sebaliknya, penampang kecil hanya perlu gaya kecil karena luasnya kecil.`,
        },
        {
          teks: `$${ribuan(lupaGravitasi)}\\text{ N}$`,
          alasan: `Muncul kalau massa langsung dipakai sebagai gaya. Massa bersatuan kilogram harus diubah dulu menjadi berat dengan mengalikan $g$.`,
        },
        {
          teks: `$${ribuan(pakaiJariJari)}\\text{ N}$`,
          alasan: `Muncul kalau diameter diubah ke jari-jari hanya pada salah satu penampang, sehingga perbandingan luasnya menjadi separuh dari yang seharusnya.`,
        },
      ],
      pembahasan: {
        konsep:
          "Hukum Pascal menyatakan tekanan yang diberikan pada zat cair dalam ruang tertutup diteruskan sama besar ke segala arah. Karena tekanannya sama, berlaku $\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$. Yang sering terlewat: $A$ adalah luas, dan luas lingkaran sebanding dengan kuadrat diameternya.",
        langkah: [
          `Ubah massa mobil menjadi berat: $F_2 = m \\cdot g = ${ribuan(massa)} \\times ${g} = ${ribuan(beban)}\\text{ N}$.`,
          `Bandingkan luas kedua penampang. Karena $A = \\tfrac{1}{4}\\pi d^2$, maka $\\dfrac{A_2}{A_1} = \\left(\\dfrac{${d2}}{${d1}}\\right)^2 = ${kali}^2 = ${kali ** 2}$.`,
          `Terapkan hukum Pascal: $\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$, sehingga $F_1 = F_2 \\times \\dfrac{A_1}{A_2} = \\dfrac{${ribuan(beban)}}{${kali ** 2}}$.`,
          `Hitung hasilnya: $F_1 = ${ribuan(benar)}\\text{ N}$.`,
        ],
        kesimpulan: `Gaya minimum yang diperlukan hanya $${ribuan(benar)}\\text{ N}$ untuk mengangkat beban seberat $${ribuan(beban)}\\text{ N}$. Perbandingan diameter $${kali}$ kali menghasilkan keuntungan mekanis $${kali ** 2}$ kali, karena yang berperan adalah luas.`,
      },
      konteks: `dongkrak hidrolik ${d1}-${d2} cm beban ${massa} kg`,
      verifikasi: `Diperiksa balik: tekanan pada kedua penampang sama, $\\dfrac{${ribuan(benar)}}{1} = \\dfrac{${ribuan(beban)}}{${kali ** 2}}$, keduanya bernilai ${ribuan(benar)}.`,
    };
  },
};

/* ── Energi listrik dan biayanya ─────────────────────────────────────────── */
export const dayaListrik = {
  id: "fis-daya-listrik",
  subject: "Fisika",
  materi: "Listrik dinamis",
  subMateri: "Energi listrik dan biaya pemakaian",
  kompetensi:
    "Siswa mampu menghitung energi listrik yang dipakai sebuah alat selama periode tertentu dalam satuan kWh, lalu mengubahnya menjadi biaya rekening.",
  levelKognitif: "C3",
  kesulitan: "mudah",
  tipeStimulus: "kasus",
  prasyarat: ["Hubungan daya, waktu, dan energi", "Konversi watt ke kilowatt"],

  sample(rng) {
    const alat = rng.pick([
      ["setrika listrik", 300],
      ["pompa air", 250],
      ["rice cooker", 400],
      ["kipas angin", 75],
      ["televisi", 120],
      ["mesin cuci", 350],
      ["penanak nasi", 450],
      ["pemanas air", 500],
      ["oven listrik", 600],
      ["penyedot debu", 800],
    ]);
    const daya = alat[1] * rng.pick([1, 2, 3]);
    const jam = rng.pick([2, 3, 4, 5, 6, 8]);
    const hari = rng.pick([28, 30, 31]);
    const tarif = rng.pick([1352, 1444, 1699, 1035, 1600]);

    const kwh = (daya * jam * hari) / 1000;
    // Biaya harus jatuh tepat di rupiah bulat. Kalau dibulatkan, jawaban yang
    // tercetak tidak sama persis dengan hasil hitungan siswa, dan soal jadi
    // punya dua kebenaran yang berbeda tipis.
    if (!Number.isInteger(kwh * tarif)) return null;
    const benar = kwh * tarif;
    const nama = rng.pick(NAMA);

    const lupaKilo = daya * jam * hari * tarif;
    const lupaHari = Math.round((daya * jam / 1000) * tarif);
    const lupaJam = Math.round((daya * hari / 1000) * tarif);
    const bagiSeribuDuaKali = Math.round(kwh / 1000 * tarif);

    return {
      soal:
        `Keluarga ${nama} memakai sebuah ${alat[0]} berdaya $${daya}\\text{ W}$ selama $${jam}$ jam ` +
        `setiap hari. Dalam satu bulan dihitung $${hari}$ hari pemakaian. Bila tarif listrik yang ` +
        `berlaku ${rupiah(tarif)} per kWh, biaya listrik untuk ${alat[0]} tersebut selama satu bulan adalah ....`,
      jawaban: { teks: rupiah(benar) },
      distraktor: [
        {
          teks: rupiah(lupaKilo),
          alasan: `Muncul kalau daya tetap dalam watt saat dikalikan tarif. Tarifnya per kilowatt-jam, jadi daya harus dibagi $1000$ lebih dulu.`,
        },
        {
          teks: rupiah(lupaHari),
          alasan: `Muncul kalau yang dihitung hanya pemakaian satu hari. Pertanyaannya biaya selama satu bulan, jadi masih harus dikalikan $${hari}$.`,
        },
        {
          teks: rupiah(lupaJam),
          alasan: `Muncul kalau lama pemakaian harian terlewat, seolah alat itu menyala $1$ jam saja tiap hari.`,
        },
        {
          teks: rupiah(bagiSeribuDuaKali),
          alasan: `Muncul kalau pembagian $1000$ dilakukan dua kali, yaitu saat mengubah watt ke kilowatt dan sekali lagi pada hasil akhirnya.`,
        },
      ],
      pembahasan: {
        konsep:
          "Tagihan listrik dihitung dari energi yang dipakai, bukan dari dayanya saja. Energi listrik $W = P \\times t$, dan satuan yang dipakai perusahaan listrik adalah kilowatt-jam (kWh), yaitu daya dalam kilowatt dikali waktu dalam jam.",
        langkah: [
          `Ubah daya ke kilowatt: $${daya}\\text{ W} = \\dfrac{${daya}}{1000} = ${desimal(daya / 1000, 3)}\\text{ kW}$.`,
          `Hitung total jam pemakaian sebulan: $${jam} \\times ${hari} = ${jam * hari}$ jam.`,
          `Hitung energinya: $W = ${desimal(daya / 1000, 3)} \\times ${jam * hari} = ${desimal(kwh)}\\text{ kWh}$.`,
          `Kalikan dengan tarif: $${desimal(kwh)} \\times ${ribuan(tarif)} = ${ribuan(benar)}$.`,
        ],
        kesimpulan: `${alat[0]} itu menghabiskan $${desimal(kwh)}\\text{ kWh}$ sebulan, sehingga biayanya ${rupiah(benar)}.`,
      },
      konteks: `biaya listrik ${alat[0]} ${daya} W ${jam} jam`,
      verifikasi: `Diperiksa balik: $\\dfrac{${ribuan(benar)}}{${ribuan(tarif)}} = ${desimal(benar / tarif)}\\text{ kWh}$, sesuai dengan energi yang dihitung.`,
    };
  },
};

export const FISIKA = [glbbPengereman, hidrolik, dayaListrik];
