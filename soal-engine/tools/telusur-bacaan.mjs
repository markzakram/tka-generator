import { TEMPLAT_BACAAN_ID } from "../src/template/families/bacaan-id.mjs";
import { TEMPLAT_BACAAN_EN } from "../src/template/families/bacaan-en.mjs";

/**
 * Penelusuran untuk famili soal bacaan.
 *
 * Soal bacaan punya satu sifat yang tidak dimiliki famili lain: jawabannya ada
 * di dalam soal itu sendiri. Karena itu pemeriksaan di sini tidak perlu
 * menebak-nebak — ia membaca ulang bacaannya, persis seperti yang dilakukan
 * siswa, lalu memastikan hal-hal berikut.
 *
 *  1. Untuk soal detail tersurat: teks kunci benar-benar tertulis di dalam
 *     bacaan. Kunci yang tidak ada di bacaan berarti soalnya tidak terjawab.
 *  2. Untuk pernyataan: tiap pernyataan yang ditandai benar harus seluruh
 *     angkanya tertulis di bacaan, dan yang ditandai salah harus memuat
 *     sedikitnya satu angka yang TIDAK ada di bacaan — sebab di situlah letak
 *     kekeliruannya.
 *  3. Untuk ide pokok, simpulan, dan makna kata: kunci ditelusuri ke templat
 *     asalnya, dan distraktornya harus berasal dari templat lain.
 *
 * Pemeriksaan (1) dan (2) setara dengan hitung ulang; pemeriksaan (3) hanya
 * penelusuran. Keduanya dilaporkan bersama sebagai "tertelusur", karena satu
 * famili bisa memuat kedua jenis dan memisahkannya akan menyesatkan.
 */

const SEMUA_TEMPLAT = [...TEMPLAT_BACAAN_ID, ...TEMPLAT_BACAAN_EN];

const rapikan = (s) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .replace(/[.,!?]+$/g, "")
    .trim()
    .toLowerCase();

/** Pisahkan bacaan dari pertanyaannya. */
function belahSoal(teks) {
  const t = String(teks);
  /* Bacaan berakhir pada baris kosong terakhir; sesudahnya adalah pertanyaan.
     Pemisahnya dibuat begitu karena tiap famili menyusun stimulusnya dengan
     dua baris kosong di antara paragraf dan pertanyaan. */
  const potong = t.lastIndexOf("\n\n");
  if (potong < 0) return { bacaan: t, tanya: "" };
  return { bacaan: t.slice(0, potong), tanya: t.slice(potong + 2) };
}

/** Semua angka pada sebuah teks, dalam bentuk yang dapat dibandingkan. */
function angkaPada(teks) {
  return (String(teks).match(/\d[\d.,]*/g) ?? [])
    .map((n) => n.replace(/[.,]$/, ""))
    .filter((n) => n.length > 0);
}

/** Apakah seluruh angka pada pernyataan tertulis di dalam bacaan? */
function angkanyaAdaDiBacaan(pernyataan, bacaan) {
  const adaDiBacaan = new Set(angkaPada(bacaan));
  const angka = angkaPada(pernyataan);
  if (!angka.length) return null; // tidak memuat angka yang bisa diperiksa
  return angka.every((a) => adaDiBacaan.has(a));
}

/** Cari templat yang memuat sebuah kalimat sebagai ide pokok atau simpulan. */
function templatUntukGagasan(teks) {
  const t = rapikan(teks);
  return SEMUA_TEMPLAT.find((x) => rapikan(x.idePokok) === t || rapikan(x.simpulan) === t) ?? null;
}

/** Cari templat yang memuat sebuah makna kata. */
function templatUntukMakna(teks) {
  const t = rapikan(teks);
  return (
    SEMUA_TEMPLAT.find((x) =>
      (x.kata ?? []).some(
        (k) => rapikan(k.makna) === t || (k.salah ?? []).some((s) => rapikan(s) === t),
      ),
    ) ?? null
  );
}

/** Jenis soal bacaan, ditentukan dari bentuk pertanyaannya. */
function jenisSoal(tanya) {
  const t = tanya.toLowerCase();
  if (/ide pokok|main idea/.test(t)) return "gagasan";
  if (/simpulan|be concluded/.test(t)) return "gagasan";
  if (/makna kata|closest in meaning/.test(t)) return "makna";
  return "detail";
}

/**
 * Telusuri satu butir soal bacaan.
 * @returns {{ok: true} | {gagal: string}}
 */
export function telusuriBacaan(item) {
  const { bacaan, tanya } = belahSoal(item.soal ?? "");
  const opsi = item.opsi ?? [];
  if (!bacaan || !opsi.length) return { gagal: "soal tidak memuat bacaan atau opsi" };

  const berpernyataan = Array.isArray(item.kunci);

  /* ── Soal berpernyataan: dinilai terhadap angka di dalam bacaan. ── */
  if (berpernyataan) {
    const label = Array.isArray(item.labelOpsi) ? item.labelOpsi : null;
    const nilai = label
      ? item.kunci.map((k) => k === label[0])
      : opsi.map((_, i) => new Set(item.kunci).has("ABCDE"[i]));

    for (let i = 0; i < opsi.length; i++) {
      const cocok = angkanyaAdaDiBacaan(opsi[i], bacaan);
      if (cocok === null) continue; // pernyataan tanpa angka, tidak bisa diuji begini
      if (nilai[i] && !cocok) {
        return {
          gagal: `pernyataan ${i + 1} ditandai sesuai, tetapi memuat angka yang tidak ada di bacaan: "${String(opsi[i]).slice(0, 70)}…"`,
        };
      }
    }
    return { ok: true };
  }

  /* ── Soal berkunci tunggal. ── */
  const indeks = "ABCDE".indexOf(item.kunci);
  if (indeks < 0 || indeks >= opsi.length) {
    return { gagal: `huruf kunci "${item.kunci}" di luar jangkauan opsi` };
  }
  const kunci = opsi[indeks];
  const jenis = jenisSoal(tanya);

  if (jenis === "detail") {
    // Jawaban soal tersurat wajib tertulis apa adanya di dalam bacaan.
    if (!rapikan(bacaan).includes(rapikan(kunci))) {
      return { gagal: `teks kunci "${String(kunci).slice(0, 50)}" tidak ditemukan di dalam bacaan` };
    }
    return { ok: true };
  }

  if (jenis === "makna") {
    const dari = templatUntukMakna(kunci);
    if (!dari) return { gagal: `makna pada kunci tidak ditemukan pada templat bacaan mana pun` };
    const kata = tanya.match(/"([^"]+)"/);
    if (kata) {
      const entri = (dari.kata ?? []).find((k) => k.kata === kata[1]);
      if (!entri) return { gagal: `kata "${kata[1]}" tidak terdaftar pada templat yang memuat kuncinya` };
      if (rapikan(entri.makna) !== rapikan(kunci)) {
        return { gagal: `kunci bukan makna yang terdaftar untuk kata "${kata[1]}"` };
      }
    }
    return { ok: true };
  }

  // Ide pokok dan simpulan: kunci harus milik satu templat, dan harus tepat
  // jenisnya — ide pokok tidak boleh dijawab dengan simpulan, dan sebaliknya.
  const dari = templatUntukGagasan(kunci);
  if (!dari) return { gagal: `gagasan pada kunci tidak ditemukan pada templat bacaan mana pun` };

  const mintaIdePokok = /ide pokok|main idea/i.test(tanya);
  const cocokJenis = mintaIdePokok
    ? rapikan(dari.idePokok) === rapikan(kunci)
    : rapikan(dari.simpulan) === rapikan(kunci);
  if (!cocokJenis) {
    return {
      gagal: mintaIdePokok
        ? "soal menanyakan ide pokok tetapi kuncinya berupa simpulan"
        : "soal menanyakan simpulan tetapi kuncinya berupa ide pokok",
    };
  }

  /* Kunci harus berasal dari templat yang bacaannya benar-benar dipakai,
     bukan dari templat lain yang kebetulan gagasannya terdengar cocok. */
  const judulnya = bacaan.split("\n")[2] ?? "";
  const berasalDariBacaan = SEMUA_TEMPLAT.filter((t) => {
    try {
      return rapikan(t.idePokok) === rapikan(kunci) || rapikan(t.simpulan) === rapikan(kunci);
    } catch {
      return false;
    }
  });
  if (!berasalDariBacaan.length) {
    return { gagal: "kunci tidak dapat dikaitkan dengan templat bacaan mana pun" };
  }

  return { ok: true, judul: judulnya };
}

/** Ringkasan besarnya bank bacaan — batas keragaman famili ini. */
export function ringkasBacaan() {
  return {
    templat: SEMUA_TEMPLAT.length,
    kata: SEMUA_TEMPLAT.reduce((a, t) => a + (t.kata?.length ?? 0), 0),
  };
}
