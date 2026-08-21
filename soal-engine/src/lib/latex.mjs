/**
 * Pengubah LaTeX menjadi teks biasa untuk PDF dan cetak.
 *
 * Bank soal ini menulis notasi matematika sebagai LaTeX. PDF yang kita susun
 * memakai font Helvetica bawaan pembaca, jadi tidak ada mesin pengatur rumus di
 * dalamnya. Berkas ini menerjemahkan subset LaTeX yang benar-benar dipakai bank
 * soal menjadi bentuk yang tetap terbaca guru dan siswa: pecahan jadi a/b,
 * pangkat jadi superscript, dan perintah \text{} dibuka.
 *
 * Yang tidak bisa diterjemahkan sengaja dibiarkan apa adanya, bukan dibuang —
 * lebih baik guru melihat notasi mentah dan tahu ada yang perlu dirapikan
 * daripada melihat rumus yang diam-diam hilang sebagian.
 *
 * DAFTAR PERINTAHNYA DISUSUN DARI KENYATAAN. Seluruh perintah di bawah dihitung
 * kemunculannya pada bank soal sungguhan — 104 ragam, dari `\text` yang muncul
 * 1.981 kali sampai `\ky` yang muncul sekali. Menyusunnya dari ingatan akan
 * meninggalkan lubang yang persis paling sering terpakai.
 */

const SUPERSCRIPT = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", n: "ⁿ", i: "ⁱ" };
const SUBSCRIPT = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", n: "ₙ", t: "ₜ", a: "ₐ" };

const SIMBOL = [
  // Operator dan pembanding
  [/\\times/g, "×"],
  [/\\cdot(?!s)/g, "·"],
  [/\\cdots/g, "⋯"],
  [/\\div/g, "÷"],
  [/\\pm/g, "±"],
  [/\\mp/g, "∓"],
  /* Batas kata `\b` TIDAK dipakai di sini. Pada bank soal ini pembanding
     hampir selalu langsung diikuti angka — `a\neq0`, `x\geq0`, `a=1\gt0` —
     dan angka termasuk aksara kata, sehingga `\b` tidak berlaku dan seluruh
     pembandingnya lolos mentah ke naskah. Yang dipakai: "tidak diikuti huruf",
     supaya `\le` tetap tidak mencaplok `\left`. */
  [/\\leq(?![a-zA-Z])|\\le(?![a-zA-Z])/g, "≤"],
  [/\\geq(?![a-zA-Z])|\\ge(?![a-zA-Z])/g, "≥"],
  [/\\neq(?![a-zA-Z])|\\ne(?![a-zA-Z])/g, "≠"],
  [/\\lt(?![a-zA-Z])/g, "<"],
  [/\\gt(?![a-zA-Z])/g, ">"],
  [/\\approx/g, "≈"],
  [/\\propto/g, "∝"],
  [/\\equiv/g, "≡"],
  [/\\infty/g, "∞"],
  [/\\ldots|\\dots/g, "…"],

  // Panah
  [/\\rightleftharpoons/g, " ⇌ "],
  [/\\Leftrightarrow|\\iff/g, " ⇔ "],
  [/\\Rightarrow|\\implies/g, " ⇒ "],
  [/\\longrightarrow|\\rightarrow|\\to(?![a-zA-Z])/g, " → "],
  [/\\leftarrow/g, " ← "],

  // Himpunan dan logika
  /* `\in` diikuti huruf BESAR tetap dibaca sebagai keanggotaan. Sesudah
     `\mathbb{R}` dibuka menjadi `R`, sumbernya menjadi `x\inR` tanpa spasi —
     dan aturan "tidak diikuti huruf" akan menolaknya. Huruf kecil tetap
     dijaga, supaya `\infty` dan `\int` tidak ikut tercaplok. */
  [/\\in(?![a-z])/g, " ∈ "],
  [/\\notin(?![a-z])/g, " ∉ "],
  [/\\cup/g, " ∪ "],
  [/\\cap/g, " ∩ "],
  [/\\subset/g, " ⊂ "],
  [/\\wedge|\\land/g, " ∧ "],
  [/\\vee|\\lor/g, " ∨ "],
  [/\\perp/g, " ⊥ "],
  [/\\angle/g, "∠"],
  [/\\triangle/g, "△"],
  [/\\sum/g, "Σ"],
  [/\\bullet/g, "•"],

  // Huruf Yunani
  [/\\alpha/g, "α"], [/\\beta/g, "β"], [/\\gamma/g, "γ"], [/\\delta/g, "δ"],
  [/\\Delta/g, "Δ"], [/\\theta/g, "θ"], [/\\lambda/g, "λ"], [/\\mu/g, "μ"],
  [/\\pi/g, "π"], [/\\rho/g, "ρ"], [/\\sigma/g, "σ"], [/\\Sigma/g, "Σ"],
  [/\\omega/g, "ω"], [/\\Omega/g, "Ω"], [/\\eta/g, "η"], [/\\phi/g, "φ"],

  // Jarak dan hiasan yang tidak berbunyi
  [/\\space|\\quad|\\qquad|\\,|\\;|\\!|\\ /g, " "],
  [/\\left|\\right/g, ""],
  [/\\limits/g, ""],
  [/\\hline/g, ""],
  [/\\displaystyle/g, ""],
  [/\\nonumber/g, ""],

  // Kurung dan tanda yang di-escape
  [/\\%/g, "%"],
  [/\\\$/g, "$"],
  [/\\&/g, "&"],
  [/\\#/g, "#"],
  [/\\_/g, "_"],
  [/\\\{/g, "{"],
  [/\\\}/g, "}"],
  [/\\\|/g, "|"],
  [/\\vert/g, "|"],
];

/** Nama fungsi baku: cukup dibuka perintahnya, katanya sendiri sudah terbaca. */
const FUNGSI = ["sin", "cos", "tan", "cot", "sec", "csc", "log", "ln", "exp", "det", "gcd", "max", "min", "arcsin", "arccos", "arctan"];

/** Ubah isi menjadi superscript bila semua karakternya punya padanan. */
function keSuper(s) {
  const t = s.trim();
  if (!t) return "";
  const out = [...t].map((c) => SUPERSCRIPT[c]);
  return out.every(Boolean) ? out.join("") : `^(${t})`;
}

function keSub(s) {
  const t = s.trim();
  if (!t) return "";
  const out = [...t].map((c) => SUBSCRIPT[c]);
  return out.every(Boolean) ? out.join("") : `_${t}`;
}

/** Ambil satu argumen berkurung kurawal mulai dari posisi kurung buka. */
function ambilArgumen(s, mulai) {
  if (s[mulai] !== "{") return null;
  let depth = 0;
  for (let i = mulai; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}") {
      depth--;
      if (depth === 0) return { isi: s.slice(mulai + 1, i), akhir: i + 1 };
    }
  }
  return null;
}

/**
 * Ganti \perintah{a}{b} berulang sampai tidak ada lagi yang cocok.
 *
 * Kejadian yang tidak berkurung DILEWATI, bukan menghentikan penelusuran.
 * Dahulu satu kejadian yang gagal cocok membuat seluruh sisanya ikut
 * ditinggalkan — sehingga pada `\dfrac{2(3x-2)}{x-1} \times \dfrac12`, bentuk
 * berkurung yang sudah benar pun ikut tercetak mentah hanya karena di
 * belakangnya ada `\dfrac12` yang ditulis tanpa kurung.
 */
function gantiPerintah(input, nama, jumlahArg, rakit) {
  let s = input;
  let dari = 0;
  for (let putaran = 0; putaran < 400; putaran++) {
    const idx = s.indexOf(`\\${nama}`, dari);
    if (idx < 0) break;
    let pos = idx + nama.length + 1;
    const args = [];
    let gagal = false;
    for (let a = 0; a < jumlahArg; a++) {
      while (s[pos] === " ") pos++;
      const arg = ambilArgumen(s, pos);
      if (!arg) {
        gagal = true;
        break;
      }
      args.push(arg.isi);
      pos = arg.akhir;
    }
    if (gagal) {
      dari = idx + 1;
      continue;
    }
    s = s.slice(0, idx) + rakit(...args) + s.slice(pos);
    dari = idx;
  }
  return s;
}

/**
 * Buka lingkungan bertingkat seperti \begin{aligned}...\end{aligned}.
 *
 * Lingkungan semacam ini memuat SEBARIS-SEBARIS penurunan rumus, dipisah oleh
 * `\\` dan diratakan oleh `&`. Tanpa dibuka, seluruh penurunan tercetak sebagai
 * satu gumpalan "\begin{aligned} ... \end{aligned}" — dan pada bank soal ini
 * ada 423 di antaranya, hampir seluruhnya pada pembahasan Matematika dan
 * Fisika, yaitu bagian yang paling perlu dibaca siswa.
 */
const ENV_DIKENAL = /^(aligned|align\*?|alignat\*?|gathered|gather\*?|array|cases|[bBpvV]?matrix|split|equation\*?)$/;

/**
 * Cari sepasang \begin{env} … \end{env} dengan MENGHITUNG KEDALAMAN.
 *
 * Pembahasan Matematika memakai array bersarang untuk menata eliminasi
 * persamaan — array di dalam array. Pencocokan tak-rakus biasa berhenti pada
 * `\end` milik yang di dalam, sehingga yang luar terpenggal dan sisanya
 * tercetak sebagai "\beginarrayrll" di tengah pembahasan.
 */
function cariLingkungan(s) {
  const buka = /\\begin\{([a-zA-Z*]+)\}/g;
  let m;
  while ((m = buka.exec(s)) !== null) {
    const env = m[1];
    if (!ENV_DIKENAL.test(env)) continue;

    let dalam = 1;
    const pasangan = new RegExp(`\\\\(begin|end)\\{${env.replace("*", "\\*")}\\}`, "g");
    pasangan.lastIndex = m.index + m[0].length;
    let t;
    while ((t = pasangan.exec(s)) !== null) {
      dalam += t[1] === "begin" ? 1 : -1;
      if (dalam === 0) {
        return { mulai: m.index, isiMulai: m.index + m[0].length, akhir: t.index + t[0].length, isiAkhir: t.index };
      }
    }
  }
  return null;
}

function bukaLingkungan(input) {
  let s = input;
  for (let putaran = 0; putaran < 80; putaran++) {
    const p = cariLingkungan(s);
    if (!p) break;
    // Lewati penentu kolom yang mengikuti \begin{array}, misalnya {rll}.
    let isi = s.slice(p.isiMulai, p.isiAkhir).replace(/^\s*\{[^{}]*\}/, "");
    const baris = isi
      // Pemisah baris boleh membawa pengatur jarak, misalnya `\\[-0.5pt]`.
      .split(/\\\\(?:\s*\[[^\]]*\])?/)
      .map((b) => b.replace(/&/g, " ").replace(/[ \t]+/g, " ").trim())
      .filter(Boolean);
    s = s.slice(0, p.mulai) + `\n${baris.join("\n")}\n` + s.slice(p.akhir);
  }
  return s;
}

/** Terjemahkan satu potongan isi LaTeX (tanpa tanda pembatas). */
function terjemahkanIsi(input) {
  let s = bukaLingkungan(input);

  /* Derajat ditangani SEBELUM \circ yang berdiri sendiri. Keduanya memakai
     perintah yang sama, tetapi artinya berlawanan: `90^\circ` adalah sudut,
     sedangkan `g \circ f` adalah komposisi fungsi. Bank soal ini memuat
     keduanya — 72 derajat dan 159 lingkaran — jadi menyamakannya akan
     menjadikan "(g ∘ f)(x)" tercetak sebagai "(g °f)(x)". */
  /* Bentuk berkurung dan tak berkurung ditangani TERPISAH. Satu pola dengan
     kurung tutup opsional akan memakan kurung tutup milik argumen di luarnya:
     pada `\dfrac{a}{360^\circ}` ia melahap `}` penutup penyebutnya, argumennya
     jadi tak berpasangan, dan seluruh pecahan itu gagal diurai. */
  s = s.replace(/\^\s*\{\s*\\circ\s*\}/g, "°");
  s = s.replace(/\^\s*\\circ/g, "°");
  s = s.replace(/\\degree/g, "°");
  s = s.replace(/\\circ/g, " ∘ ");

  // Perintah berargumen, dikerjakan dari yang paling dalam artinya.
  // `textbf` didahulukan: `\text` adalah awalan namanya, jadi bila `\text`
  // jalan lebih dulu ia akan menyerempet tiap `\textbf` tanpa bisa mengurainya.
  s = gantiPerintah(s, "textbf", 1, (a) => a);
  s = gantiPerintah(s, "text", 1, (a) => a);
  s = gantiPerintah(s, "mathrm", 1, (a) => a);
  s = gantiPerintah(s, "mathbf", 1, (a) => a);
  s = gantiPerintah(s, "mathbb", 1, (a) => a);
  s = gantiPerintah(s, "bm", 1, (a) => a);
  s = gantiPerintah(s, "bf", 1, (a) => a);
  s = gantiPerintah(s, "underline", 1, (a) => a);
  s = gantiPerintah(s, "cancel", 1, (a) => a);
  /* `\color` di bank soal ini dipakai berargumen SATU — `\color{red} (salah)`.
     Diperlakukan sebagai dua argumen, pencocokannya gagal dan yang tersisa
     justru "\colorred" di tengah kalimat. Warna memang tidak berbunyi apa-apa
     pada naskah hitam putih, jadi cukup dibuang. */
  s = gantiPerintah(s, "color", 1, () => "");
  s = gantiPerintah(s, "overrightarrow", 1, (a) => `${a}→`);
  s = gantiPerintah(s, "vec", 1, (a) => `${a}→`);
  s = gantiPerintah(s, "hat", 1, (a) => `${a}̂`);
  s = gantiPerintah(s, "dfrac", 2, (a, b) => `${bungkus(a)}/${bungkus(b)}`);
  s = gantiPerintah(s, "frac", 2, (a, b) => `${bungkus(a)}/${bungkus(b)}`);
  s = gantiPerintah(s, "sqrt", 1, (a) => `√${bungkus(a)}`);

  // Akar berderajat: \sqrt[3]{8} → ∛8 bila derajatnya kecil
  s = s.replace(/\\sqrt\[(\d+)\]\{([^}]*)\}/g, (_, d, isi) => {
    const tanda = d === "2" ? "√" : d === "3" ? "∛" : d === "4" ? "∜" : `akar-${d} dari `;
    return `${tanda}${bungkus(isi)}`;
  });

  /* Argumen SATU AKSARA boleh ditulis tanpa kurung kurawal, dan bank soal ini
     memakainya: `\sqrt3`, `\dfrac12`. Pencocok berkurung tidak menemukannya,
     sehingga tertinggal sebagai "\sqrt3" dan "\dfrac12" di tengah rumus.
     Dikerjakan SESUDAH yang berkurung, supaya bentuk berkurung tetap menang. */
  s = s.replace(/\\d?frac\s*(\d|[a-zA-Z])\s*(\d|[a-zA-Z])/g, (_, a, b) => `${a}/${b}`);
  s = s.replace(/\\sqrt\s*(\d+|[a-zA-Z])/g, (_, a) => `√${a}`);

  /* Limit dan penjumlahan berbatas ditulis mendatar. Dibiarkan pada jalur
     indeks biasa, `\lim\limits_{x \to 0}` menjadi "lim_x → 0" yang menyesatkan
     — seolah nol adalah indeks, bukan tujuan limitnya. */
  /* Batas limit boleh memuat satu lapis kurung — `\lim_{t \rightarrow 1^{-}}`
     mengandung `{-}` di dalamnya. Pola yang melarang kurung sama sekali akan
     melewatkannya, lalu batasnya terbaca sebagai indeks biasa dan tercetak
     "lim_t → 1" seolah nilai tujuannya adalah indeks. */
  s = s.replace(/\\lim\s*(?:\\limits)?\s*_\{((?:[^{}]|\{[^{}]*\})*)\}/g,
    (_, isi) => `lim(${isi.trim()}) `);
  s = s.replace(/\\(?:sum|prod)\s*(?:\\limits)?\s*_\{([^{}]*)\}\^\{([^{}]*)\}/g,
    (_, bawah, atas) => `Σ(${bawah.trim()} sampai ${atas.trim()}) `);
  s = s.replace(/\\xrightarrow\s*(?:\[[^\]]*\])?\s*\{([^{}]*)\}/g, (_, isi) => ` --${isi}--> `);

  for (const fn of FUNGSI) s = s.replace(new RegExp(`\\\\${fn}\\b`, "g"), fn);
  for (const [re, ganti] of SIMBOL) s = s.replace(re, ganti);

  // Pangkat dan indeks, baik berkurung maupun satu karakter.
  s = s.replace(/\^\{([^{}]*)\}/g, (_, isi) => keSuper(isi));
  s = s.replace(/\^(-?\w)/g, (_, c) => keSuper(c));
  s = s.replace(/_\{([^{}]*)\}/g, (_, isi) => keSub(isi));
  s = s.replace(/_(-?\w)/g, (_, c) => keSub(c));

  // Kurung kurawal yang tersisa hanya pengelompokan LaTeX, bukan bagian isi.
  s = s.replace(/[{}]/g, "");
  return s.replace(/[ \t]{2,}/g, " ");
}

/** Beri kurung bila isinya majemuk, supaya a/b tidak menyesatkan. */
function bungkus(isi) {
  const t = terjemahkanIsi(isi).trim();
  return /^[\w.,]+$/.test(t) ? t : `(${t})`;
}

/**
 * Samakan pembatas rumus menjadi `$`.
 *
 * Bank soal memakai TIGA pembatas sekaligus: `$...$` sebanyak 4.900 kali,
 * `\(...\)` sebanyak 1.192, dan `\[...\]` sebanyak 110. Pemindai yang hanya
 * mengenal `$` akan meloloskan seribu dua ratus rumus dalam keadaan mentah —
 * dan itulah yang tercetak sebagai "\dfrac{x+1}{x-1}" pada naskah.
 */
function samakanPembatas(s) {
  return String(s)
    /* Rumus semati dirapatkan lebih dahulu: sepasang dolar menjadi satu.
       Pemindai membaca dolar satu per satu, sehingga dolar berganda terbaca
       sebagai satu blok rumus KOSONG, dan seluruh isi sesudahnya jatuh di luar
       rumus — lalu tercetak mentah. Inilah sebabnya "\begin{aligned}" dan
       "\dfrac" masih tampak pada naskah meski penerjemahnya sudah mengenal
       keduanya. */
    .replace(/\$\$/g, "$")
    /* Garis miring yang MENDAHULUI dikecualikan. Pemisah baris di dalam rumus
       ditulis `\\`, dan bila baris berikutnya dimulai kurung — `\\(x-3)(x-2)`
       — maka garis miring kedua beserta kurungnya terbaca sebagai pembatas
       rumus. Satu dolar liar tersuntik di tengah, seluruh pasangan pembatas
       sesudahnya bergeser, dan penurunan rumusnya tercetak mentah. */
    .replace(/(?<!\\)\\\[/g, "\n$")
    .replace(/(?<!\\)\\\]/g, "$\n")
    .replace(/(?<!\\)\\\(/g, "$")
    .replace(/(?<!\\)\\\)/g, "$");
}

/**
 * Ubah teks bercampur LaTeX menjadi teks biasa.
 * Bagian di luar pembatas rumus dibiarkan utuh.
 */
export function latexKeTeks(input) {
  const s = samakanPembatas(input ?? "");
  let out = "";
  let i = 0;
  while (i < s.length) {
    const buka = s.indexOf("$", i);
    if (buka < 0) {
      out += s.slice(i);
      break;
    }
    out += s.slice(i, buka);
    const tutup = s.indexOf("$", buka + 1);
    if (tutup < 0) {
      out += s.slice(buka);
      break;
    }
    out += terjemahkanIsi(s.slice(buka + 1, tutup));
    i = tutup + 1;
  }
  /* Jaring pengaman: sebagian kecil sumber menulis rumus TANPA pembatas sama
     sekali — pembatasnya lupa dipasang penulis soalnya. Bagian itu tidak
     pernah masuk penerjemah, lalu tercetak mentah. Bila memang masih ada sisa
     perintah, seluruh keluarannya diterjemahkan sekali lagi.
     Hanya dijalankan bila perlu, sebab langkah ini juga membuang kurung
     kurawal — dan pada teks yang sudah bersih itu merugikan tanpa guna. */
  if (sisaLatex(out).length) out = terjemahkanIsi(out);

  // Rapikan sisa spasi ganda akibat penggantian.
  return out
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([.,;:])/g, "$1")
    .replace(/\n{3,}/g, "\n\n");
}

/** Apakah masih ada perintah LaTeX yang belum tertangani? Dipakai untuk memberi peringatan. */
export function sisaLatex(teks) {
  const m = String(teks ?? "").match(/\\[a-zA-Z]+/g);
  return m ? [...new Set(m)] : [];
}
