import { TYPES } from "./source.mjs";
import { namaBerkasAman } from "./zip.mjs";

/**
 * Pengelompokan soal untuk keperluan unduhan.
 *
 * Guru jarang membutuhkan seluruh 950 soal dalam satu berkas. Yang dibutuhkan
 * biasanya satu paket untuk satu kelas, atau satu mata pelajaran untuk satu guru
 * bidang studi. Modul ini menerjemahkan pilihan itu menjadi daftar berkas yang
 * harus disusun — pemisahan berkasnya sendiri diurus pemanggil.
 *
 * Ditulis terpisah dari penyusun PDF supaya perintah CLI dan studio memakai
 * aturan pengelompokan yang sama persis.
 */

export const NAMA_TIPE = {
  [TYPES.MC]: "Pilihan ganda",
  [TYPES.MA]: "Jawaban majemuk",
  [TYPES.SUB]: "Benar/Salah",
};

const SLUG_TIPE = {
  [TYPES.MC]: "pilihan-ganda",
  [TYPES.MA]: "jawaban-majemuk",
  [TYPES.SUB]: "benar-salah",
};

/** Pilihan cara memisah berkas, beserta labelnya untuk antarmuka. */
export const CARA_PISAH = [
  { nilai: "gabung", label: "Semua jadi satu berkas" },
  { nilai: "paket", label: "Pisah per paket" },
  { nilai: "sesi", label: "Pisah per sesi (Wajib / Pilihan)" },
  { nilai: "mapel", label: "Pisah per mata pelajaran" },
  { nilai: "paket-mapel", label: "Pisah per paket dan mata pelajaran (berfolder)" },
  { nilai: "tipe", label: "Pisah per tipe soal" },
];

/** Kunci pengelompokan sebuah butir menurut cara pisah yang dipilih. */
function kunciKelompok(item, pisah) {
  const paket = `Paket ${String(item.paket ?? 1).padStart(2, "0")}`;
  switch (pisah) {
    case "paket":
      return paket;
    case "sesi":
      return `Sesi ${item.kategori ?? "Pilihan"}`;
    case "mapel":
      return item.subject ?? "Tanpa mapel";
    case "paket-mapel":
      return `${paket} — ${item.subject ?? "Tanpa mapel"}`;
    case "tipe":
      return NAMA_TIPE[item.type] ?? "Lainnya";
    default:
      return "Semua paket";
  }
}

const slugPaket = (item) => `paket-${String(item.paket ?? 1).padStart(2, "0")}`;

/** Bagian nama berkas yang mencerminkan kelompoknya. */
function slugKelompok(item, pisah) {
  switch (pisah) {
    case "paket":
      return slugPaket(item);
    case "sesi":
      return `sesi-${namaBerkasAman(item.kategori ?? "pilihan")}`;
    case "mapel":
      return namaBerkasAman(item.subject ?? "mapel");
    /* Pada pemisahan per paket dan mapel, nama paketnya pindah menjadi FOLDER
       (lihat `folderKelompok`), sehingga nama berkasnya cukup mata pelajaran
       saja. Tanpa itu, tiap nama mengulang paketnya dua kali. */
    case "paket-mapel":
      return namaBerkasAman(item.subject ?? "mapel");
    case "tipe":
      return SLUG_TIPE[item.type] ?? "lainnya";
    default:
      return "semua";
  }
}

/**
 * Folder tempat berkas kelompok ini diletakkan di dalam arsip, atau rangkaian
 * kosong bila berkasnya berada di akar arsip.
 *
 * Pemisahan per paket DAN mata pelajaran menghasilkan sebelas berkas per paket;
 * pada lima paket itu berarti lima puluh lima berkas berjajar rata dalam satu
 * arsip. Diberi folder per paket, guru yang membuka arsipnya langsung melihat
 * susunan yang sama dengan cara ia membagikannya: satu folder untuk satu paket,
 * isinya mata pelajaran.
 */
export function folderKelompok(item, pisah) {
  return pisah === "paket-mapel" ? slugPaket(item) : "";
}

/**
 * Saring daftar soal menurut pilihan pengguna.
 * Medan yang kosong berarti "jangan disaring", bukan "tidak ada yang cocok" —
 * penyaring yang salah arah di sini akan menghasilkan berkas kosong tanpa
 * penjelasan apa pun.
 */
export function saringSoal(daftar, saring = {}) {
  return daftar.filter((s) => {
    if (saring.paket && Number(s.paket) !== Number(saring.paket)) return false;
    if (saring.mapel && s.subject !== saring.mapel) return false;
    if (saring.sesi && (s.kategori ?? "Pilihan") !== saring.sesi) return false;
    if (saring.tipe && s.type !== saring.tipe) return false;
    return true;
  });
}

/**
 * Susun rencana unduhan: daftar kelompok, masing-masing dengan judul, nama
 * berkas, dan soal-soalnya. Urutan soal di dalam kelompok dipertahankan.
 */
export function rencanaUnduhan(daftar, { pisah = "gabung", saring = {} } = {}) {
  const terpilih = saringSoal(daftar, saring);
  const peta = new Map();

  for (const item of terpilih) {
    const kunci = kunciKelompok(item, pisah);
    if (!peta.has(kunci)) {
      peta.set(kunci, {
        judul: kunci,
        slug: slugKelompok(item, pisah),
        folder: folderKelompok(item, pisah),
        soal: [],
      });
    }
    peta.get(kunci).soal.push(item);
  }

  /* Urutan kelompok mengikuti kemunculan pertamanya pada daftar soal, yang
     sudah tersusun menurut cetak biru. Mengurutkan ulang menurut abjad justru
     akan memisahkan mata pelajaran wajib dari urutan aslinya. */
  return [...peta.values()];
}

/** Daftar pilihan penyaring yang benar-benar ada pada hasil generate. */
export function pilihanSaring(daftar) {
  const paket = [...new Set(daftar.map((s) => s.paket ?? 1))].sort((a, b) => a - b);
  const mapel = [...new Set(daftar.map((s) => s.subject).filter(Boolean))];
  const sesi = [...new Set(daftar.map((s) => s.kategori ?? "Pilihan"))];
  const tipe = [...new Set(daftar.map((s) => s.type).filter(Boolean))].map((t) => ({
    nilai: t,
    label: NAMA_TIPE[t] ?? t,
  }));
  return { paket, mapel, sesi, tipe };
}
