/**
 * Validator soal dan pembahasan.
 *
 * Terbagi tiga lapis:
 *  - struktural : bentuk kunci cocok dengan tipe soal (kalau ini salah, soalnya tak terpakai)
 *  - pedagogis  : cacat penulisan yang membocorkan jawaban atau membingungkan siswa
 *  - keterbacaan: apakah pembahasannya benar-benar ditujukan untuk siswa SMA
 *
 * Temuan bertingkat "error" (soal harus dibuang/diulang) dan "warning" (perlu ditengok manusia).
 */

import { LETTERS, TYPES } from "./source.mjs";
import { periksaGambar } from "../gambar/periksa.mjs";

const KATA_MEREMEHKAN = [
  "sudah jelas",
  "jelas sekali",
  "tinggal masukkan",
  "tinggal hitung",
  "mudah saja",
  "gampang saja",
  "cukup jelas",
  "sederhana saja",
  "tentu saja",
  "sangat mudah",
];

const BAHASA_META = [
  "sebagai ai",
  "sebagai model bahasa",
  "sebagai asisten",
  "saya tidak dapat",
  "berikut adalah pembahasan",
  "baik, mari kita",
  "mari kita bahas",
  "semoga membantu",
  "soal ini menarik",
];

const OPSI_TERLARANG = [
  "semua benar",
  "semua salah",
  "semua jawaban benar",
  "semua jawaban di atas benar",
  "tidak ada yang benar",
  "tidak ada jawaban yang benar",
  "a dan b benar",
  "jawaban a dan b",
];

const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean);
const lower = (s) => String(s || "").toLowerCase();

function median(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Ubah kunci ke daftar indeks opsi, apa pun bentuk masukannya. */
export function keyToIndices(kunci, item) {
  const type = item.type;
  if (type === TYPES.SUB) {
    const labels = (item.labelOpsi ?? item.optionLabels ?? ["Benar", "Salah"]).map((l) =>
      lower(l).trim(),
    );
    const arr = Array.isArray(kunci) ? kunci : [kunci];
    return arr.map((k) => labels.indexOf(lower(k).trim()));
  }
  const arr = Array.isArray(kunci) ? kunci : [kunci];
  return arr.map((k) => {
    const s = String(k).trim().toUpperCase();
    const byLetter = LETTERS.indexOf(s);
    if (byLetter >= 0) return byLetter;
    const n = Number(s);
    return Number.isInteger(n) ? n : -1;
  });
}

function validateStructure(item, add) {
  const opsi = item.opsi ?? item.choices ?? [];
  const type = item.type;

  if (!opsi.length) {
    add("error", "struktur", "Soal tidak memiliki opsi jawaban.");
    return;
  }
  if (opsi.some((o) => !String(o).trim())) {
    add("error", "struktur", "Ada opsi jawaban yang kosong.");
  }

  const normalized = opsi.map((o) => lower(o).replace(/\s+/g, " ").trim());
  if (new Set(normalized).size !== normalized.length) {
    add("error", "struktur", "Ada opsi jawaban yang isinya persis sama.");
  }

  const idx = keyToIndices(item.kunci, item);

  if (type === TYPES.MC) {
    if (idx.length !== 1) {
      add("error", "struktur", `MULTIPLE_CHOICE harus punya tepat 1 kunci, ditemukan ${idx.length}.`);
    }
    if (idx.some((i) => i < 0 || i >= opsi.length)) {
      add("error", "struktur", `Kunci "${JSON.stringify(item.kunci)}" tidak menunjuk opsi yang ada.`);
    }
  } else if (type === TYPES.MA) {
    if (idx.length < 2) {
      add("error", "struktur", "MULTIPLE_ANSWER harus punya minimal 2 kunci.");
    }
    if (idx.length >= opsi.length) {
      add("error", "struktur", "MULTIPLE_ANSWER tidak boleh menjadikan semua opsi benar.");
    }
    if (idx.some((i) => i < 0 || i >= opsi.length)) {
      add("error", "struktur", `Ada kunci yang tidak menunjuk opsi yang ada: ${JSON.stringify(item.kunci)}.`);
    }
    if (new Set(idx).size !== idx.length) {
      add("error", "struktur", "Ada kunci yang tercantum lebih dari sekali.");
    }
  } else if (type === TYPES.SUB) {
    const labels = item.labelOpsi ?? item.optionLabels ?? [];
    const arr = Array.isArray(item.kunci) ? item.kunci : [item.kunci];
    if (arr.length !== opsi.length) {
      add(
        "error",
        "struktur",
        `Jumlah kunci (${arr.length}) tidak sama dengan jumlah pernyataan (${opsi.length}).`,
      );
    }
    if (idx.some((i) => i < 0)) {
      add(
        "error",
        "struktur",
        `Ada kunci di luar label yang tersedia ${JSON.stringify(labels)}: ${JSON.stringify(item.kunci)}.`,
      );
    }
    if (arr.length > 1 && new Set(arr.map((a) => lower(a))).size === 1) {
      add(
        "warning",
        "pedagogis",
        "Semua pernyataan berkunci sama; pola begini mudah ditebak siswa tanpa memahami materi.",
      );
    }
  }
}

function validatePedagogy(item, add) {
  const opsi = item.opsi ?? item.choices ?? [];
  const type = item.type;

  for (const [i, o] of opsi.entries()) {
    const t = lower(o);
    if (OPSI_TERLARANG.some((p) => t.includes(p))) {
      add("warning", "pedagogis", `Opsi ${LETTERS[i]} memakai pola "semua/tidak ada yang benar".`);
    }
  }

  // Opsi benar yang jauh lebih panjang membocorkan jawaban.
  if (type !== TYPES.SUB) {
    const idx = new Set(keyToIndices(item.kunci, item));
    const lens = opsi.map((o) => words(o).length);
    const salahLens = lens.filter((_, i) => !idx.has(i));
    const benarLens = lens.filter((_, i) => idx.has(i));
    const medSalah = median(salahLens);
    if (medSalah >= 3) {
      for (const bl of benarLens) {
        if (bl > medSalah * 1.8) {
          add(
            "warning",
            "pedagogis",
            `Opsi kunci jauh lebih panjang (${bl} kata) dibanding rata-rata distraktor (${medSalah} kata); ini membocorkan jawaban.`,
          );
          break;
        }
      }
    }
  }

  const teks = item.soal ?? item.text ?? "";
  if (words(teks).length < 8) {
    add("warning", "pedagogis", "Teks soal sangat pendek; periksa apakah stimulusnya terpotong.");
  }
  // Soal yang menyebut "tabel berikut" atau "gambar di atas" hanya sah bila
  // rujukannya benar-benar ada: tabel terstruktur, gambar terlampir, atau
  // tabel yang ditulis langsung di dalam teks.
  if (/\b(gambar|grafik|tabel|diagram|peta) (di ?)?(atas|berikut|tersebut|samping)\b/i.test(teks)) {
    const punyaTabelTerstruktur = Array.isArray(item.tabel) && item.tabel.length > 0;
    const punyaTabelTeks = /\|/.test(teks) || /\n\s*-\s/.test(teks);
    /* Sebagian soal menyebut "peta tersebut" padahal seluruh datanya — skala,
       jarak, beda kontur — sudah tertulis sebagai angka di dalam teks, sehingga
       tidak ada gambar yang perlu dilampirkan. Famili yang begitu menyatakannya
       secara terbuka lewat `stimulusMandiri`, bukan dengan memilih kata lain
       agar lolos pemeriksaan. Dengan begitu klaimnya tetap bisa ditinjau. */
    // Diagram vektor buatan mesin juga sah sebagai rujukan gambar.
    const punyaDiagram = Boolean(item.gambar?.unsur?.length);
    if (
      !item.stimulusMandiri &&
      !punyaDiagram &&
      !punyaTabelTerstruktur &&
      !punyaTabelTeks &&
      !item.media?.length
    ) {
      add(
        "error",
        "pedagogis",
        "Soal merujuk gambar/tabel yang tidak disertakan; siswa tidak akan bisa menjawabnya.",
      );
    }
  }
}

function validatePembahasan(item, add) {
  const p = item.pembahasan;
  if (!p || typeof p !== "object") {
    add("error", "pembahasan", "Pembahasan tidak ada.");
    return;
  }
  const { konsep, langkah, kesimpulan, distraktor } = p;

  if (!String(konsep || "").trim()) add("error", "pembahasan", "Bagian 'konsep' kosong.");
  if (!Array.isArray(langkah) || langkah.length === 0) {
    add("error", "pembahasan", "Bagian 'langkah' kosong; pembahasan tanpa langkah tidak mengajarkan cara berpikir.");
  }
  if (!String(kesimpulan || "").trim()) add("error", "pembahasan", "Bagian 'kesimpulan' kosong.");
  if ((item.sumber === "template" || String(item.id ?? "").startsWith("tpl:")) && !p.gambar?.unsur?.length) {
    add("error", "gambar", "Soal dari mesin aturan belum memiliki visual pembahasan otomatis.");
  }

  const full = [konsep, ...(langkah ?? []), kesimpulan, ...(distraktor ?? []).map((d) => d?.alasan)]
    .filter(Boolean)
    .join(" ");
  const wc = words(full).length;

  if (wc < 60) {
    add("warning", "keterbacaan", `Pembahasan terlalu ringkas (${wc} kata); target 120-350 kata.`);
  } else if (wc > 600) {
    add("warning", "keterbacaan", `Pembahasan sangat panjang (${wc} kata); siswa cenderung tidak membacanya sampai habis.`);
  }

  const low = lower(full);
  for (const kata of KATA_MEREMEHKAN) {
    if (low.includes(kata)) {
      add("warning", "keterbacaan", `Memakai frasa yang meremehkan pembaca: "${kata}".`);
    }
  }
  for (const kata of BAHASA_META) {
    if (low.includes(kata)) {
      add("warning", "keterbacaan", `Ada bahasa meta/basa-basi: "${kata}".`);
    }
  }

  // Kalimat sangat panjang menyulitkan pembaca SMA.
  const kalimat = full.split(/[.!?]+\s/).filter((s) => words(s).length > 0);
  const avg = kalimat.length ? words(full).length / kalimat.length : 0;
  if (avg > 28) {
    add(
      "warning",
      "keterbacaan",
      `Rata-rata ${avg.toFixed(0)} kata per kalimat; pecah kalimat panjang agar mudah diikuti siswa.`,
    );
  }

  // Distraktor harus dijelaskan.
  const opsi = item.opsi ?? item.choices ?? [];
  if (item.type !== TYPES.SUB) {
    const kunciIdx = new Set(keyToIndices(item.kunci, item));
    const perluDijelaskan = opsi.length - kunciIdx.size;
    const dijelaskan = Array.isArray(distraktor) ? distraktor.length : 0;
    if (dijelaskan < perluDijelaskan) {
      add(
        "warning",
        "pembahasan",
        `Baru ${dijelaskan} dari ${perluDijelaskan} opsi salah yang dijelaskan alasannya.`,
      );
    }
    for (const d of distraktor ?? []) {
      if (words(d?.alasan).length < 5) {
        add("warning", "pembahasan", `Alasan distraktor ${d?.opsi ?? "?"} terlalu pendek untuk menjelaskan apa pun.`);
      }
    }
  }
}

/** Periksa gambar soal dan gambar pembahasan dengan aturan geometri yang sama. */
function validateGambar(item, add) {
  const daftar = [
    ["gambar soal", item.gambar],
    ["gambar pembahasan", item.pembahasan?.gambar ?? item.gambarPembahasan],
  ];
  for (const [nama, spek] of daftar) {
    if (!spek) continue;
    if (!Number.isFinite(spek.lebar) || !Number.isFinite(spek.tinggi) || !Array.isArray(spek.unsur)) {
      add("error", "gambar", `${nama} tidak memakai spesifikasi vektor yang sah.`);
      continue;
    }
    for (const temuan of periksaGambar(spek, { nama })) {
      add(temuan.berat === "galat" ? "error" : "warning", "gambar", temuan.pesan);
    }
  }
}

/** Validasi satu soal (asli maupun hasil generate). */
/**
 * Periksa bentuk tulisan yang akan BENAR-BENAR TERCETAK.
 *
 * Ditambahkan setelah satu naskah tercetak berbunyi "kadar SO_2Cl_2" dan
 * "16 × 10^-³". Sumbernya sudah benar — famili menulisnya sebagai LaTeX yang
 * sah — tetapi rusak di tahap terakhir, ketika aksara indeks diganti bentuk
 * teksnya. Cacat semacam itu tidak terlihat pada data, hanya pada kertas,
 * sehingga harus diperiksa pada hasil akhirnya.
 *
 * Tiga hal yang dijaga:
 *  - notasi setengah jadi: "H_2O" atau "10^-3" yang lolos ke naskah
 *  - aksara yang tak punya padanan cetak, muncul sebagai tanda tanya
 *  - bilangan berekor pecahan biner, seperti "0,6000000000000001"
 */
function validateCetak(item, add) {
  const potong = [
    ["batang soal", item.soal],
    ...(item.opsi ?? []).map((o, i) => [`opsi ${LETTERS[i] ?? i + 1}`, o]),
    ["konsep pembahasan", item.pembahasan?.konsep],
    ...(item.pembahasan?.langkah ?? []).map((l, i) => [`langkah pembahasan ${i + 1}`, l]),
    ["kesimpulan pembahasan", item.pembahasan?.kesimpulan],
    ...(item.gambar?.unsur ?? [])
      .filter((u) => u.jenis === "teks")
      .map((u) => [`label gambar "${u.isi}"`, String(u.isi)]),
    ...(item.pembahasan?.gambar?.unsur ?? [])
      .filter((u) => u.jenis === "teks")
      .map((u) => [`label gambar pembahasan "${u.isi}"`, String(u.isi)]),
  ];

  for (const [dari, teks] of potong) {
    const s = String(teks ?? "");

    /* Notasi setengah jadi hanya dinilai di LUAR bagian LaTeX — di dalam
       $...$, "10^{-3}" dan "U_n" memang bentuk yang benar.
       Rumus sebaris DAN rumus semati $$...$$ sama-sama dikeluarkan; menyaring
       yang sebaris saja akan menyisakan isi rumus semati dalam keadaan
       telanjang, lalu melaporkan famili integral dan limit sebagai rusak
       padahal keduanya sudah benar. */
    const luarLatex = s.replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/\$[^$]*\$/g, " ");
    if (/[A-Za-z0-9]_\d|\^-?\d/.test(luarLatex)) {
      add("error", "notasi", `${dari} memuat notasi setengah jadi yang akan tercetak apa adanya`);
    }
    if (/\d,\d{6,}/.test(s)) {
      add("error", "angka", `${dari} memuat bilangan berekor pecahan biner, bukan angka yang dimaksud`);
    }
    if (s.includes("�")) {
      add("error", "aksara", `${dari} memuat aksara rusak`);
    }
  }
}

export function validateItem(item) {
  const findings = [];
  const add = (level, kategori, pesan) => findings.push({ level, kategori, pesan });

  validateStructure(item, add);
  validatePedagogy(item, add);
  validatePembahasan(item, add);
  validateGambar(item, add);
  validateCetak(item, add);

  return {
    id: item.id,
    ok: !findings.some((f) => f.level === "error"),
    errors: findings.filter((f) => f.level === "error"),
    warnings: findings.filter((f) => f.level === "warning"),
  };
}

/** Validasi tingkat paket: sebaran kunci dan keragaman konteks. */
export function validatePackage(items) {
  const findings = [];
  const mc = items.filter((i) => i.type === TYPES.MC);

  if (mc.length >= 10) {
    const count = {};
    for (const i of mc) {
      const [k] = keyToIndices(i.kunci, i);
      if (k >= 0) count[LETTERS[k]] = (count[LETTERS[k]] || 0) + 1;
    }
    const expected = mc.length / 5;
    for (const [letter, n] of Object.entries(count)) {
      if (n > expected * 2) {
        findings.push({
          level: "warning",
          kategori: "sebaran",
          pesan: `Kunci "${letter}" muncul ${n} kali dari ${mc.length} soal pilihan ganda (harapan ~${expected.toFixed(0)}); acak ulang urutan opsi.`,
        });
      }
    }
    for (const letter of LETTERS.slice(0, 5)) {
      if (!count[letter]) {
        findings.push({
          level: "warning",
          kategori: "sebaran",
          pesan: `Tidak ada satu pun soal berkunci "${letter}".`,
        });
      }
    }
  }

  const konteks = items.map((i) => lower(i.konteks || "")).filter(Boolean);
  const dupKonteks = konteks.filter((k, i) => konteks.indexOf(k) !== i);
  if (dupKonteks.length) {
    findings.push({
      level: "warning",
      kategori: "keragaman",
      pesan: `Ada ${new Set(dupKonteks).size} konteks yang terpakai lebih dari sekali dalam satu paket.`,
    });
  }

  return findings;
}
