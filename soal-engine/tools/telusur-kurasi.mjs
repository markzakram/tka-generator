import { DATA_SOSIOLOGI } from "../src/template/families/sosiologi.mjs";
import { DATA_SEJARAH } from "../src/template/families/sejarah.mjs";

/**
 * Penelusuran kunci untuk famili berbasis kurasi.
 *
 * Famili Sosiologi dan Sejarah tidak menghitung apa pun, sehingga kuncinya
 * TIDAK DAPAT dibuktikan ulang seperti soal Matematika. Yang bisa dipastikan
 * mesin ada empat hal, dan hanya empat:
 *
 *  1. Setiap opsi benar-benar berasal dari data kurasi — tidak ada kalimat yang
 *     dikarang di luar data.
 *  2. Seluruh opsi berasal dari SATU kelompok konsep, sehingga distraktornya
 *     sebanding dan bukan pilihan yang jelas-jelas tak nyambung.
 *  3. Pada soal berkunci tunggal, tiap opsi menunjuk entri yang berbeda dan
 *     entri kuncinya disebut pada batang soal.
 *  4. Pada pernyataan yang MERANGKAI fakta — "X muncul pada tahun Y dan
 *     digerakkan oleh Z" — rangkaian itu diperiksa terhadap datanya, lalu
 *     hasilnya dibandingkan dengan nilai benar-salah yang diberikan famili.
 *     Pemeriksaan keempat ini setara dengan hitung ulang: pernyataan yang
 *     ditandai benar tetapi tahunnya keliru akan ketahuan.
 *
 * Yang TIDAK bisa dipastikan mesin: apakah isi data kurasinya sendiri benar.
 * Itu urusan penelaah manusia. Karena itu penguji melaporkan famili ini
 * terpisah sebagai "kunci tertelusur", bukan digabungkan ke dalam angka
 * "kunci terbukti" — menggabungkannya akan melebih-lebihkan apa yang sudah
 * dibuktikan.
 */

const SEMUA_KELOMPOK = [...DATA_SOSIOLOGI, ...DATA_SEJARAH];

/** Buang tanda baca dan rapikan spasi agar pencocokan tidak gagal karena titik. */
const rapikan = (s) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .replace(/[.,!?]+$/g, "")
    .trim()
    .toLowerCase();

/**
 * Cari entri data yang ditunjuk sebuah opsi.
 * Sebuah opsi menunjuk entri bila teksnya memuat nama entri itu, atau memuat
 * ciri, contoh, maupun perannya secara utuh.
 */
function entriUntukOpsi(kelompok, teks) {
  const t = rapikan(teks);
  let terbaik = null;
  for (const e of kelompok.data) {
    const nama = rapikan(e.nama);
    // Nama terpanjang yang cocok dimenangkan, agar "Perang Padri" tidak kalah
    // oleh entri lain yang namanya kebetulan menjadi bagian darinya.
    if (nama && t.includes(nama) && (!terbaik || nama.length > rapikan(terbaik.nama).length)) {
      terbaik = e;
    }
  }
  if (terbaik) return terbaik;

  /* `tokoh` ikut dicocokkan. Data kurasi memuat medan itu sejak awal, tetapi
     penelusur ini belum mengenalinya — sehingga soal yang opsinya berupa NAMA
     PENGGERAK dilaporkan "tidak ditemukan pada data kurasi" padahal seluruh
     opsinya berasal dari sana. */
  for (const e of kelompok.data) {
    for (const medan of ["ciri", "contoh", "peran", "tokoh"]) {
      const nilai = rapikan(e[medan]);
      if (nilai && t.includes(nilai)) return e;
    }
  }
  return null;
}

/** Kelompok mana yang memuat seluruh opsi soal ini? */
function kelompokUntukSoal(opsi) {
  for (const k of SEMUA_KELOMPOK) {
    const entri = opsi.map((o) => entriUntukOpsi(k, o));
    if (entri.every(Boolean)) return { kelompok: k, entri };
  }
  return null;
}

/**
 * Periksa kesetiaan sebuah pernyataan yang merangkai fakta terhadap datanya.
 *
 * @returns {true|false|null} true bila seluruh fakta yang disebut cocok,
 *   false bila ada yang tidak cocok, dan null bila pernyataan itu tidak
 *   merangkai fakta yang dapat diperiksa.
 */
function setiaPadaData(teks, entri, kelompok) {
  const asli = String(teks);

  /* Nama entri dibuang lebih dulu sebelum tahun dipungut.
     Tanpa ini, entri seperti "Amendemen pertama UUD 1945" menyumbang angka
     1945 dari namanya sendiri, lalu dibandingkan dengan tahun peristiwanya
     (1999) dan dinyatakan tidak cocok — kegagalan palsu yang menutupi
     kegagalan sungguhan. */
  let t = asli;
  for (const e of kelompok.data) {
    if (e.nama) t = t.split(e.nama).join(" ");
  }

  let adaYangDiperiksa = false;

  /* Pernyataan pembanding urutan diuji dengan tahun kedua peristiwanya.
     Ini pemeriksaan yang paling bernilai pada famili kronologi. */
  const banding = asli.match(/^(.+?) terjadi lebih dahulu daripada (.+?)\.?$/i);
  if (banding) {
    const a = entriUntukOpsi(kelompok, banding[1]);
    const b = entriUntukOpsi(kelompok, banding[2]);
    if (a && b && a.tahun !== undefined && b.tahun !== undefined) {
      return a.tahun < b.tahun;
    }
    return null;
  }

  // Tahun: setiap angka empat digit yang tersisa harus sama dengan tahun entri.
  const tahun = t.match(/\b(1[5-9]\d{2}|20\d{2})\b/g);
  if (tahun && entri.tahun !== undefined) {
    adaYangDiperiksa = true;
    if (tahun.some((y) => Number(y) !== entri.tahun)) return false;
  }

  // Tokoh: bila pernyataan menyebut penggeraknya, namanya harus cocok.
  /* Ditangkap sampai akhir kalimat, bukan sampai titik pertama. Nama seperti
     "H.O.S. Tjokroaminoto" memuat titik di tengahnya, dan pola yang berhenti di
     titik pertama hanya menangkap "H" — lalu melaporkan ketidakcocokan pada
     data yang sebenarnya benar. */
  const tokoh = asli.match(/digerakkan oleh (.+)$/i);
  if (tokoh && entri.tokoh) {
    adaYangDiperiksa = true;
    if (rapikan(tokoh[1]) !== rapikan(entri.tokoh)) return false;
  }

  return adaYangDiperiksa ? true : null;
}

/** Nilai benar-salah yang diberikan famili untuk tiap opsi. */
function nilaiKunciPerOpsi(item) {
  if (Array.isArray(item.labelOpsi)) {
    const [ya] = item.labelOpsi;
    return (item.kunci ?? []).map((k) => k === ya);
  }
  if (Array.isArray(item.kunci)) {
    const dipilih = new Set(item.kunci);
    return item.opsi.map((_, i) => dipilih.has("ABCDE"[i]));
  }
  return null; // berkunci tunggal
}

/**
 * Telusuri satu butir ke data kurasinya.
 * @returns {{ok: true, kelompok: string} | {gagal: string}}
 */
export function telusuriButir(item) {
  const opsi = item.opsi ?? [];
  if (!opsi.length) return { gagal: "soal tidak memiliki opsi" };

  const cocok = kelompokUntukSoal(opsi);
  if (!cocok) {
    const nakal = opsi.find((o) => !SEMUA_KELOMPOK.some((k) => entriUntukOpsi(k, o)));
    return {
      gagal: nakal
        ? `opsi tidak ditemukan pada data kurasi mana pun: "${String(nakal).slice(0, 70)}…"`
        : "opsi-opsinya tersebar di lebih dari satu kelompok konsep, sehingga distraktornya tidak sebanding",
    };
  }

  const { kelompok, entri } = cocok;
  const nilaiKunci = nilaiKunciPerOpsi(item);

  if (nilaiKunci === null) {
    /* Soal berkunci tunggal. Dua opsi yang menunjuk entri sama berarti soal
       punya dua jawaban benar. Aturan ini tidak berlaku untuk soal berpernyataan,
       karena di sana beberapa pernyataan memang boleh membahas konsep yang sama. */
    const namaEntri = entri.map((e) => e.nama);
    if (new Set(namaEntri).size !== namaEntri.length) {
      return { gagal: `ada dua opsi yang menunjuk entri yang sama pada kelompok ${kelompok.topik}` };
    }

    const indeks = "ABCDE".indexOf(item.kunci);
    if (indeks < 0 || indeks >= entri.length) {
      return { gagal: `huruf kunci "${item.kunci}" di luar jangkauan opsi` };
    }
    const dituju = entri[indeks];
    const batang = rapikan(item.soal);
    const disebut =
      batang.includes(rapikan(dituju.nama)) ||
      (dituju.contoh && batang.includes(rapikan(dituju.contoh))) ||
      (dituju.peran && batang.includes(rapikan(dituju.peran)));
    if (!disebut) {
      return {
        gagal: `entri kunci "${dituju.nama}" tidak disebut pada batang soal, sehingga kaitan soal dan kuncinya tidak dapat ditelusuri`,
      };
    }
    return { ok: true, kelompok: kelompok.topik };
  }

  /* Soal berpernyataan. Pernyataan yang merangkai fakta diperiksa terhadap
     datanya, lalu dibandingkan dengan nilai yang diberikan famili. */
  for (let i = 0; i < opsi.length; i++) {
    const setia = setiaPadaData(opsi[i], entri[i], kelompok);
    if (setia === null) continue;
    if (setia !== nilaiKunci[i]) {
      return {
        gagal:
          `pernyataan ${i + 1} ditandai ${nilaiKunci[i] ? "benar" : "salah"} oleh famili, ` +
          `tetapi penelusuran ke data menyatakan ${setia ? "benar" : "salah"}: ` +
          `"${String(opsi[i]).slice(0, 70)}…"`,
      };
    }
  }

  return { ok: true, kelompok: kelompok.topik };
}

/**
 * Jangkar fakta: sejumlah kecil kebenaran yang ditulis TERPISAH dari data
 * famili, lalu diadu dengannya.
 *
 * Ini menutup satu celah yang tidak bisa ditutup penelusuran biasa. Penelusuran
 * hanya memeriksa keselarasan antara soal dan datanya; bila datanya sendiri
 * salah, teks soalnya ikut salah dan keduanya tetap cocok. Diuji dengan
 * mengubah tahun Proklamasi menjadi 1949, penelusuran memang tidak
 * menangkapnya — jangkar inilah yang menangkap.
 *
 * Jangkar bukan bukti menyeluruh. Ia hanya memagari fakta yang paling pokok,
 * yang kekeliruannya paling memalukan bila lolos ke naskah ujian.
 */
const JANGKAR = [
  { nama: "Proklamasi Kemerdekaan", tahun: 1945 },
  { nama: "Budi Utomo", tahun: 1908 },
  { nama: "Sumpah Pemuda", tahun: 1928, opsional: true },
  { nama: "Konferensi Meja Bundar", tahun: 1949 },
  { nama: "Perjanjian Linggarjati", tahun: 1946 },
  { nama: "Perjanjian Renville", tahun: 1948 },
  { nama: "Pembentukan VOC", tahun: 1602 },
  { nama: "Sistem Tanam Paksa", tahun: 1830 },
  { nama: "Politik Etis", tahun: 1901 },
  { nama: "Perang Diponegoro", tahun: 1825 },
  { nama: "Pembentukan ASEAN", tahun: 1967 },
  { nama: "Pengunduran diri Presiden Soeharto", tahun: 1998 },
  { nama: "Partai Nasional Indonesia", tahun: 1927 },
  { nama: "Perhimpunan Indonesia", tahun: 1922 },

  /* Jangkar untuk entri yang ditambahkan belakangan. Tahun-tahun ini dipagari
     di sini justru KARENA baru ditulis: kekeliruan pada data yang lama sudah
     lama terpakai lebih mudah tertangkap mata, sedangkan entri baru belum
     pernah dibaca siapa pun. */
  { nama: "Kongres Pemuda II", tahun: 1928 },
  { nama: "Tri Koro Dharmo", tahun: 1915 },
  { nama: "Perjanjian Roem-Royen", tahun: 1949 },
  { nama: "Serangan Umum 1 Maret", tahun: 1949 },
  { nama: "Bandung Lautan Api", tahun: 1946 },
  { nama: "Pertempuran Ambarawa", tahun: 1945 },
  { nama: "Pembubaran VOC", tahun: 1799 },
  { nama: "Penyerangan Sultan Agung ke Batavia", tahun: 1628 },
  { nama: "Perlawanan Sultan Hasanuddin", tahun: 1666 },
  { nama: "Perang Jagaraga", tahun: 1848 },
  { nama: "Indonesia keluar dari PBB", tahun: 1965 },
  { nama: "Pemilihan umum multipartai", tahun: 1999 },
  { nama: "Sanering", tahun: 1959 },
  { nama: "Pinjaman Nasional", tahun: 1946 },
];

/** Periksa data kurasi terhadap jangkar fakta. */
export function periksaJangkar() {
  const semuaEntri = SEMUA_KELOMPOK.flatMap((k) => k.data);
  const salah = [];
  let diperiksa = 0;

  for (const j of JANGKAR) {
    const e = semuaEntri.find((x) => x.nama === j.nama);
    if (!e) {
      // Jangkar opsional menandai fakta yang boleh belum ada di data.
      if (!j.opsional) salah.push(`"${j.nama}" tidak ada pada data kurasi`);
      continue;
    }
    diperiksa++;
    if (e.tahun !== j.tahun) {
      salah.push(`"${j.nama}" tercatat tahun ${e.tahun} pada data, seharusnya ${j.tahun}`);
    }
  }
  /* Tabrakan nama antar-entri sekelompok ikut diperiksa di sini.
     Penelusur memetakan opsi ke entri lewat NAMA. Bila uraian sebuah entri
     kebetulan menyebut nama entri lain di kelompok yang sama, opsinya terbaca
     sebagai entri yang keliru — dan kunci yang sebenarnya benar dilaporkan
     tidak tertelusur. Itu benar-benar terjadi: uraian Perjanjian Roem-Royen
     menyebut "Konferensi Meja Bundar", dan seluruh soal yang memuatnya gagal
     tanpa ada yang salah pada kuncinya. */
  for (const k of SEMUA_KELOMPOK) {
    for (const e of k.data) {
      for (const medan of ["peran", "ciri", "contoh", "tokoh"]) {
        const teks = rapikan(e[medan]);
        if (!teks) continue;
        for (const lain of k.data) {
          if (lain === e) continue;
          const nama = rapikan(lain.nama);
          if (nama && teks.includes(nama)) {
            salah.push(
              `uraian "${e.nama}" (medan ${medan}) menyebut nama entri lain sekelompok: "${lain.nama}"`,
            );
          }
        }
      }
    }
  }

  return { diperiksa, salah };
}

/** Berapa banyak entri kurasi yang tersedia — batas keragaman famili ini. */
export function ringkasKurasi() {
  return {
    kelompok: SEMUA_KELOMPOK.length,
    entri: SEMUA_KELOMPOK.reduce((a, k) => a + k.data.length, 0),
  };
}
