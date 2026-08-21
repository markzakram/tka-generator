import zlib from "node:zlib";
import { bacaPng, ukuranJpeg } from "./png.mjs";

/**
 * Penyusun PDF tanpa pustaka luar.
 *
 * Memakai Helvetica bawaan pembaca PDF sehingga tidak ada font yang perlu
 * disematkan — berkasnya kecil dan pasti terbuka di mana saja. Lebar tiap huruf
 * diambil dari tabel metrik resmi Helvetica, bukan ditaksir, supaya pemenggalan
 * baris dan penempatan kolom tabel jatuh tepat.
 *
 * Menangani tiga hal yang memang ada di bank soal ini: teks mengalir dengan
 * pemenggalan, tabel bergaris, dan gambar (PNG di-decode lalu dipadatkan ulang,
 * JPEG disematkan apa adanya).
 */

/* ── Metrik Helvetica (unit 1/1000 em), karakter 32-126 ────────────────────── */
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

/**
 * Peta Unicode → WinAnsiEncoding. Karakter yang tidak punya padanan diganti
 * bentuk teksnya, bukan dibuang: lebih baik pembaca melihat "<=" daripada
 * melihat rumus yang diam-diam kehilangan tandanya.
 */
const KE_WINANSI = new Map(Object.entries({
  "…": "\x85", "–": "\x96", "—": "\x97", "‘": "\x91", "’": "\x92",
  "“": "\x93", "”": "\x94", "•": "\x95", "×": "\xD7", "÷": "\xF7",
  "±": "\xB1", "°": "\xB0", "¹": "\xB9", "²": "\xB2", "³": "\xB3",
  "·": "\xB7", "µ": "\xB5", "¼": "\xBC", "½": "\xBD", "¾": "\xBE",
  "≤": "<=", "≥": ">=", "≠": "!=", "≈": "~", "∞": "tak hingga",
  "√": "akar ", "∛": "akar-3 ", "∜": "akar-4 ",
  "α": "alfa", "β": "beta", "θ": "theta", "π": "pi", "Δ": "delta",
}));

/**
 * Pangkat dan indeks: DISUSUN, bukan diterjemahkan.
 *
 * WinAnsiEncoding memuat ¹ ² ³ tetapi tidak memuat ⁻ maupun satu pun angka
 * indeks. Dahulu yang tidak ada diganti bentuk teksnya, dan hasilnya justru
 * campuran yang paling buruk: "10⁻³" tercetak "10^-³" karena tanda minusnya
 * diganti sedangkan angka tiganya tidak, dan "H₂O₂" tercetak "H_2O_2". Rumus
 * kimia dan pangkat negatif — dua hal yang paling sering muncul pada naskah —
 * justru yang paling rusak.
 *
 * Karena itu keduanya kini disusun sendiri: hurufnya diperkecil lalu digeser
 * naik atau turun dari garis alas memakai operator `Ts` milik PDF. Cara ini
 * berlaku untuk SELURUH angka dan tanda, tidak bergantung pada glif apa yang
 * kebetulan disediakan fontnya, dan "10²" dengan "10⁻³" tampil seragam.
 */
const KE_NAIK = new Map(Object.entries({
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6",
  "⁷": "7", "⁸": "8", "⁹": "9", "⁺": "+", "⁻": "-", "⁼": "=", "⁽": "(",
  "⁾": ")", "ⁿ": "n", "ⁱ": "i",
}));
const KE_TURUN = new Map(Object.entries({
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6",
  "₇": "7", "₈": "8", "₉": "9", "₊": "+", "₋": "-", "₌": "=", "₍": "(",
  "₎": ")", "ₙ": "n", "ₜ": "t", "ₐ": "a",
}));

/** Ukuran huruf pangkat dan indeks terhadap ukuran pokoknya. */
const NISBAH_KECIL = 0.68;
/** Pergeseran garis alas, sebagai nisbah ukuran pokok. */
const NAIK_ALAS = 0.34;
const TURUN_ALAS = -0.14;

/**
 * Pecah tulisan menjadi ruas biasa, ruas naik, dan ruas turun.
 * Aksara pangkat dan indeks dikembalikan sebagai angka biasa, sebab yang
 * membuatnya naik atau turun adalah penempatannya, bukan bentuk aksaranya.
 */
export function pecahNaikTurun(s) {
  const ruas = [];
  let kini = null;
  for (const c of String(s ?? "")) {
    const jenis = KE_NAIK.has(c) ? "naik" : KE_TURUN.has(c) ? "turun" : "biasa";
    const isi = jenis === "naik" ? KE_NAIK.get(c) : jenis === "turun" ? KE_TURUN.get(c) : c;
    if (kini && kini.jenis === jenis) kini.teks += isi;
    else ruas.push((kini = { jenis, teks: isi }));
  }
  return ruas;
}

export function keWinAnsi(s) {
  let out = "";
  for (const c of String(s ?? "")) {
    const kode = c.codePointAt(0);
    if (kode >= 32 && kode <= 126) out += c;
    else if (KE_WINANSI.has(c)) out += KE_WINANSI.get(c);
    /* Aksara pangkat dan indeks DILEWATKAN apa adanya, bukan diganti. Ia baru
       diurus pada tahap penyusunan, yang memperkecil dan menggeser hurufnya.
       Menggantinya di sini akan mendahului penyusun itu dan mengembalikan
       "H_2O_2" yang justru hendak dihapus. */
    else if (KE_NAIK.has(c) || KE_TURUN.has(c)) out += c;
    else if (kode >= 160 && kode <= 255) out += c;
    else if (c === "\t") out += "    ";
    else if (c === "\n") out += "\n";
    else out += "?";
  }
  return out;
}

function lebarKarakter(kode, tebal) {
  if (kode >= 32 && kode <= 126) return (tebal ? W_BOLD : W_REG)[kode - 32];
  if (kode === 160) return 278;
  return tebal ? 611 : 556; // taksiran wajar untuk Latin-1 atas
}

/** Lebar teks dalam poin. Masukan harus sudah lewat keWinAnsi. */
export function lebarTeks(teks, ukuran, tebal = false) {
  let total = 0;
  // Ruas naik dan turun berhuruf lebih kecil, jadi lebarnya pun lebih kecil.
  for (const r of pecahNaikTurun(teks)) {
    const uk = r.jenis === "biasa" ? ukuran : ukuran * NISBAH_KECIL;
    let lebar = 0;
    for (let i = 0; i < r.teks.length; i++) lebar += lebarKarakter(r.teks.charCodeAt(i), tebal);
    total += (lebar * uk) / 1000;
  }
  return total;
}

/**
 * Rangkai perintah PDF untuk satu potong tulisan, lengkap dengan pangkat dan
 * indeksnya. `matriks` adalah enam bilangan operator `Tm`, sehingga pemanggil
 * yang perlu memutar tulisannya cukup menyusun matriksnya sendiri.
 */
function perintahTeks(isi, { ukuran, tebal, warna, matriks }) {
  const font = tebal ? "/F2" : "/F1";
  const n = (v) => v.toFixed(2);
  const bagian = [];
  for (const r of pecahNaikTurun(isi)) {
    if (!r.teks) continue;
    if (r.jenis === "biasa") {
      bagian.push(`${font} ${n(ukuran)} Tf 0 Ts (${escPdf(r.teks)}) Tj`);
    } else {
      const alas = ukuran * (r.jenis === "naik" ? NAIK_ALAS : TURUN_ALAS);
      bagian.push(`${font} ${n(ukuran * NISBAH_KECIL)} Tf ${n(alas)} Ts (${escPdf(r.teks)}) Tj`);
    }
  }
  if (!bagian.length) return "";
  return (
    `BT ${warna.map((c) => c.toFixed(3)).join(" ")} rg ` +
    `${matriks} Tm ${bagian.join(" ")} ET`
  );
}

/** Penggal teks menjadi baris yang muat pada lebar tertentu. */
export function penggal(teks, lebarMaks, ukuran, tebal = false) {
  const hasil = [];
  for (const paragraf of keWinAnsi(teks).split("\n")) {
    if (!paragraf.trim()) {
      hasil.push("");
      continue;
    }
    let baris = "";
    for (const kata of paragraf.split(/\s+/)) {
      const calon = baris ? `${baris} ${kata}` : kata;
      if (lebarTeks(calon, ukuran, tebal) <= lebarMaks || !baris) {
        baris = calon;
      } else {
        hasil.push(baris);
        baris = kata;
      }
    }
    if (baris) hasil.push(baris);
  }
  return hasil;
}

function escPdf(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/* ── Dokumen ──────────────────────────────────────────────────────────────── */

export class Pdf {
  /** Bawaan A4 tegak dalam poin (595 × 842). */
  constructor({ lebar = 595.28, tinggi = 841.89, margin = 54, judulDok = "Naskah Soal" } = {}) {
    this.L = lebar;
    this.T = tinggi;
    this.M = margin;
    this.judulDok = judulDok;
    this.halaman = [];
    this.gambar = new Map(); // kunci → { nomorObjek, lebar, tinggi }
    this.objek = [];
    this._mulaiHalaman();
  }

  get lebarIsi() {
    return this.L - this.M * 2;
  }

  _mulaiHalaman() {
    this.isi = [];
    this.y = this.T - this.M;
    this.gambarDipakai = new Set();
    this.halaman.push({ isi: this.isi, gambar: this.gambarDipakai });
  }

  halamanBaru() {
    this._mulaiHalaman();
  }

  /** Sediakan ruang setinggi `butuh`; pindah halaman bila tidak cukup. */
  pastikanRuang(butuh) {
    if (this.y - butuh < this.M) {
      this.halamanBaru();
      return true;
    }
    return false;
  }

  spasi(h) {
    this.y -= h;
  }

  garis({ tebal = 0.6, warna = [0.85, 0.87, 0.9], atas = 6, bawah = 8 } = {}) {
    this.spasi(atas);
    this.pastikanRuang(2);
    this.isi.push(
      `${warna.join(" ")} RG ${tebal} w ${this.M} ${this.y.toFixed(2)} m ` +
        `${(this.L - this.M).toFixed(2)} ${this.y.toFixed(2)} l S`,
    );
    this.spasi(bawah);
  }

  /**
   * Tulis teks mengalir. Mengembalikan tinggi yang terpakai.
   * `x` dan `lebar` boleh diatur untuk membuat kolom atau indentasi.
   */
  teks(isi, {
    ukuran = 10.5,
    tebal = false,
    warna = [0.11, 0.13, 0.16],
    spasiBaris = null,
    x = this.M,
    lebar = null,
    jarakSesudah = 0,
  } = {}) {
    const lh = spasiBaris ?? ukuran * 1.42;
    const w = lebar ?? this.L - this.M - x;
    const baris = penggal(isi, w, ukuran, tebal);
    const font = tebal ? "/F2" : "/F1";

    for (const b of baris) {
      this.pastikanRuang(lh);
      this.y -= lh;
      if (b) {
        this.isi.push(
          perintahTeks(b, {
            ukuran, tebal, warna,
            matriks: `1 0 0 1 ${x.toFixed(2)} ${this.y.toFixed(2)}`,
          }),
        );
      }
    }
    if (jarakSesudah) this.spasi(jarakSesudah);
    return baris.length * lh;
  }

  /** Kotak berisi teks, dipakai untuk kunci jawaban dan catatan. */
  kotak(isi, { warna = [0.87, 0.96, 0.9], garis = [0.6, 0.8, 0.65], ukuran = 10, tebal = false, ikon = null } = {}) {
    const pad = 7;
    const teksIsi = ikon ? `${ikon}  ${isi}` : isi;
    const baris = penggal(teksIsi, this.lebarIsi - pad * 2, ukuran, tebal);
    const tinggiKotak = baris.length * ukuran * 1.4 + pad * 2;

    this.pastikanRuang(tinggiKotak + 4);
    const atas = this.y;
    this.isi.push(
      `${warna.join(" ")} rg ${garis.join(" ")} RG 0.7 w ` +
        `${this.M} ${(atas - tinggiKotak).toFixed(2)} ${this.lebarIsi.toFixed(2)} ${tinggiKotak.toFixed(2)} re B`,
    );
    this.y = atas - pad;
    this.teks(teksIsi, { ukuran, tebal, x: this.M + pad, lebar: this.lebarIsi - pad * 2, spasiBaris: ukuran * 1.4 });
    this.y = atas - tinggiKotak - 4;
  }

  /**
   * Gambar tabel bergaris.
   * @param {{kepala:string[]|null, baris:string[][]}} tabel
   */
  tabel(tabel, { ukuran = 9.5, padX = 6, padY = 5 } = {}) {
    const kolom = Math.max(tabel.kepala?.length ?? 0, ...tabel.baris.map((b) => b.length));
    if (!kolom) return;

    const semua = [...(tabel.kepala ? [tabel.kepala] : []), ...tabel.baris];

    // Lebar kolom mengikuti isi terpanjang, lalu diskalakan agar muat halaman.
    const lebarAlami = Array.from({ length: kolom }, (_, i) =>
      Math.max(...semua.map((r) => lebarTeks(keWinAnsi(r[i] ?? ""), ukuran, true))) + padX * 2,
    );
    const totalAlami = lebarAlami.reduce((a, b) => a + b, 0);
    const skala = totalAlami > this.lebarIsi ? this.lebarIsi / totalAlami : 1;
    const lebarKolom = lebarAlami.map((w) => w * skala);
    const lebarTabel = lebarKolom.reduce((a, b) => a + b, 0);
    const x0 = this.M + (this.lebarIsi - lebarTabel) / 2;

    const gambarBaris = (sel, tebal) => {
      const dipenggal = sel.map((s, i) => penggal(s ?? "", lebarKolom[i] - padX * 2, ukuran, tebal));
      const jml = Math.max(1, ...dipenggal.map((d) => d.length));
      const tinggiBaris = jml * ukuran * 1.35 + padY * 2;

      this.pastikanRuang(tinggiBaris);
      const atas = this.y;
      let x = x0;

      for (let i = 0; i < kolom; i++) {
        // Latar kepala dibedakan agar tabel terbaca sekilas.
        if (tebal) {
          this.isi.push(
            `0.93 0.95 0.97 rg ${x.toFixed(2)} ${(atas - tinggiBaris).toFixed(2)} ` +
              `${lebarKolom[i].toFixed(2)} ${tinggiBaris.toFixed(2)} re f`,
          );
        }
        this.isi.push(
          `0.25 0.3 0.36 RG 0.7 w ${x.toFixed(2)} ${(atas - tinggiBaris).toFixed(2)} ` +
            `${lebarKolom[i].toFixed(2)} ${tinggiBaris.toFixed(2)} re S`,
        );

        let yTeks = atas - padY - ukuran;
        for (const b of dipenggal[i]) {
          const wTeks = lebarTeks(b, ukuran, tebal);
          const xTeks = x + (lebarKolom[i] - wTeks) / 2; // rata tengah
          // Sel tabel pun memakai penyusun yang sama, agar rumus di dalamnya
          // — misalnya H₂O pada tabel data — tetap tersusun rapi.
          this.isi.push(
            perintahTeks(b, {
              ukuran, tebal, warna: [0.11, 0.13, 0.16],
              matriks: `1 0 0 1 ${xTeks.toFixed(2)} ${yTeks.toFixed(2)}`,
            }),
          );
          yTeks -= ukuran * 1.35;
        }
        x += lebarKolom[i];
      }
      this.y = atas - tinggiBaris;
    };

    this.spasi(4);
    if (tabel.kepala) gambarBaris(tabel.kepala, true);
    for (const b of tabel.baris) gambarBaris(b, false);
    this.spasi(8);
  }

  /**
   * Gambar diagram vektor dari spesifikasi `src/lib/gambar.mjs`.
   *
   * Digambar dengan operator PDF, bukan disisipkan sebagai berkas gambar.
   * Diagram soal berisi garis dan label; sebagai vektor ia tetap tajam pada
   * ukuran cetak berapa pun, dan berkasnya jauh lebih kecil daripada raster.
   *
   * Koordinat spesifikasi memakai titik asal di kiri ATAS seperti di layar,
   * sedangkan PDF memakai kiri BAWAH — pembalikannya dikerjakan di sini agar
   * penulis famili tidak perlu memikirkannya.
   */
  diagram(spek, { lebarMaks = null, jarakAtas = 8, jarakBawah = 10 } = {}) {
    if (!spek?.unsur?.length) return;

    const lebarIsi = lebarMaks ?? this.L - 2 * this.M;
    const skala = Math.min(1, lebarIsi / spek.lebar);
    const w = spek.lebar * skala;
    const h = spek.tinggi * skala;

    this.spasi(jarakAtas);
    this.pastikanRuang(h + 6);
    const atasY = this.y;
    const kiriX = this.M + (lebarIsi - w) / 2;

    // Ubah koordinat lokal menjadi koordinat halaman.
    const X = (x) => kiriX + x * skala;
    const Y = (y) => atasY - y * skala;
    const n = (v) => v.toFixed(2);
    const warnaIsi = (c) => `${c.map((v) => v.toFixed(3)).join(" ")} rg`;
    const warnaGaris = (c) => `${c.map((v) => v.toFixed(3)).join(" ")} RG`;

    this.isi.push("q");
    for (const u of spek.unsur) {
      const tebal = (u.tebal ?? 1) * Math.max(0.6, skala);
      const gRaw = u.garis ?? u.warna ?? [0.15, 0.17, 0.2];

      if (u.jenis === "garis" || u.jenis === "panah") {
        this.isi.push(`${warnaGaris(gRaw)} ${n(tebal)} w`);
        this.isi.push(u.putus ? "[3 2] 0 d" : "[] 0 d");
        this.isi.push(`${n(X(u.x1))} ${n(Y(u.y1))} m ${n(X(u.x2))} ${n(Y(u.y2))} l S`);
        if (u.jenis === "panah") {
          // Kepala panah: segitiga kecil searah garisnya.
          const sudut = Math.atan2(Y(u.y2) - Y(u.y1), X(u.x2) - X(u.x1));
          const p = 6 * Math.max(0.7, skala);
          const kx = X(u.x2);
          const ky = Y(u.y2);
          this.isi.push(
            `${warnaIsi(gRaw)} ${n(kx)} ${n(ky)} m ` +
              `${n(kx - p * Math.cos(sudut - 0.4))} ${n(ky - p * Math.sin(sudut - 0.4))} l ` +
              `${n(kx - p * Math.cos(sudut + 0.4))} ${n(ky - p * Math.sin(sudut + 0.4))} l f`,
          );
        }
        continue;
      }

      if (u.jenis === "kotak") {
        const y0 = Y(u.y + u.t);
        this.isi.push("[] 0 d");
        if (u.isian) this.isi.push(warnaIsi(u.isian));
        this.isi.push(`${warnaGaris(gRaw)} ${n(tebal)} w`);
        this.isi.push(
          `${n(X(u.x))} ${n(y0)} ${n(u.l * skala)} ${n(u.t * skala)} re ${u.isian ? "B" : "S"}`,
        );
        continue;
      }

      if (u.jenis === "lingkaran") {
        // Lingkaran didekati empat kurva Bézier; 0,5523 adalah nisbah bakunya.
        const r = u.r * skala;
        const k = r * 0.5523;
        const cx = X(u.cx);
        const cy = Y(u.cy);
        this.isi.push("[] 0 d");
        if (u.isian) this.isi.push(warnaIsi(u.isian));
        this.isi.push(`${warnaGaris(gRaw)} ${n(tebal)} w`);
        this.isi.push(
          `${n(cx + r)} ${n(cy)} m ` +
            `${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} c ` +
            `${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} c ` +
            `${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} c ` +
            `${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} c ` +
            `${u.isian ? "B" : "S"}`,
        );
        continue;
      }

      if ((u.jenis === "jalur" || u.jenis === "poligon") && u.titik?.length > 1) {
        if (u.isian) this.isi.push(warnaIsi(u.isian));
        this.isi.push(`${warnaGaris(gRaw)} ${n(tebal)} w`);
        this.isi.push(u.putus ? "[3 2] 0 d" : "[] 0 d");
        const [t0, ...sisa] = u.titik;
        /* Poligon ditutup dengan operator `h` lalu diisi; jalur dibiarkan
           terbuka. Keduanya memakai jalur titik yang sama supaya penulis
           diagram tidak perlu memikirkan perbedaannya. */
        const tutup = u.jenis === "poligon";
        this.isi.push(
          `${n(X(t0[0]))} ${n(Y(t0[1]))} m ` +
            sisa.map(([x, y]) => `${n(X(x))} ${n(Y(y))} l`).join(" ") +
            (tutup ? ` h ${u.isian ? "B" : "S"}` : " S"),
        );
        continue;
      }

      if (u.jenis === "teks") {
        const uk = (u.ukuran ?? 9) * Math.max(0.75, skala);
        const w = lebarTeks(keWinAnsi(u.isi), uk, Boolean(u.tebal));
        const geser = u.rata === "tengah" ? -w / 2 : u.rata === "kanan" ? -w : 0;
        /* Sudut `putar` diukur searah jarum jam di ruang layar. Sumbu y PDF
           terbalik arahnya, sehingga tandanya dibalik supaya tulisan yang
           miring di studio miring ke arah yang sama di kertas. Pergeseran
           perataan pun ikut diputar, agar titik jangkarnya tetap di tempat. */
        const sudut = u.putar ? (-u.putar * Math.PI) / 180 : 0;
        const c = Math.cos(sudut);
        const s = Math.sin(sudut);
        const m = (v) => v.toFixed(4);
        this.isi.push(
          perintahTeks(keWinAnsi(u.isi), {
            ukuran: uk,
            tebal: Boolean(u.tebal),
            warna: u.warna ?? [0.11, 0.13, 0.16],
            matriks:
              `${m(c)} ${m(s)} ${m(-s)} ${m(c)} ` +
              `${n(X(u.x) + geser * c)} ${n(Y(u.y) + geser * s)}`,
          }),
        );
      }
    }
    this.isi.push("Q");

    this.y = atasY - h;
    this.spasi(jarakBawah);
  }

  /**
   * Sisipkan gambar. `buf` berisi berkas PNG atau JPEG mentah.
   * Gambar diskalakan agar muat lebar isi dan tidak melebihi `tinggiMaks`.
   */
  sisipkanGambar(buf, kunci, { tinggiMaks = 300 } = {}) {
    let info = this.gambar.get(kunci);

    if (!info) {
      const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
      if (jpeg) {
        const { lebar, tinggi, komponen } = ukuranJpeg(buf);
        info = {
          lebar, tinggi,
          aliran: buf,
          filter: "/DCTDecode",
          ruang: komponen === 1 ? "/DeviceGray" : "/DeviceRGB",
        };
      } else {
        const png = bacaPng(buf);
        info = {
          lebar: png.lebar,
          tinggi: png.tinggi,
          aliran: zlib.deflateSync(png.data, { level: 9 }),
          filter: "/FlateDecode",
          ruang: png.kanal === 1 ? "/DeviceGray" : "/DeviceRGB",
        };
      }
      info.nama = `Im${this.gambar.size}`;
      this.gambar.set(kunci, info);
    }

    const skala = Math.min(this.lebarIsi / info.lebar, tinggiMaks / info.tinggi, 1);
    const w = info.lebar * skala;
    const h = info.tinggi * skala;

    this.pastikanRuang(h + 10);
    this.y -= h;
    const x = this.M + (this.lebarIsi - w) / 2;
    this.isi.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${this.y.toFixed(2)} cm /${info.nama} Do Q`);
    this.gambarDipakai.add(kunci);
    this.spasi(10);
  }

  /** Tulis nomor halaman dan catatan kaki pada tiap halaman. */
  _kakiHalaman(catatan) {
    this.halaman.forEach((hal, i) => {
      const teksKiri = keWinAnsi(catatan ?? "");
      const teksKanan = `Halaman ${i + 1} dari ${this.halaman.length}`;
      const y = this.M / 2 + 4;
      hal.isi.push(
        `0.55 0.58 0.62 RG 0.5 w ${this.M} ${(y + 12).toFixed(2)} m ${(this.L - this.M).toFixed(2)} ${(y + 12).toFixed(2)} l S`,
        `BT 0.45 0.48 0.52 rg /F1 8 Tf 1 0 0 1 ${this.M} ${y} Tm (${escPdf(teksKiri)}) Tj ET`,
        `BT 0.45 0.48 0.52 rg /F1 8 Tf 1 0 0 1 ` +
          `${(this.L - this.M - lebarTeks(teksKanan, 8)).toFixed(2)} ${y} Tm (${escPdf(teksKanan)}) Tj ET`,
      );
    });
  }

  /** Rakit seluruh objek menjadi berkas PDF. */
  selesai({ catatanKaki = null } = {}) {
    this._kakiHalaman(catatanKaki);

    const objek = [];
    const tambah = (isi) => {
      objek.push(isi);
      return objek.length;
    };

    const noKatalog = tambah(null);
    const noPages = tambah(null);
    const noF1 = tambah("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const noF2 = tambah("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

    // Objek gambar didaftarkan sekali, lalu dirujuk oleh halaman yang memakainya.
    for (const [, info] of this.gambar) {
      info.nomor = tambah({
        kamus:
          `<< /Type /XObject /Subtype /Image /Width ${info.lebar} /Height ${info.tinggi} ` +
          `/ColorSpace ${info.ruang} /BitsPerComponent 8 /Filter ${info.filter} ` +
          `/Length ${info.aliran.length} >>`,
        aliran: info.aliran,
      });
    }

    const nomorHalaman = [];
    for (const hal of this.halaman) {
      const teksIsi = Buffer.from(hal.isi.join("\n"), "latin1");
      const padat = zlib.deflateSync(teksIsi, { level: 9 });
      const noIsi = tambah({
        kamus: `<< /Length ${padat.length} /Filter /FlateDecode >>`,
        aliran: padat,
      });

      const xobj = [...hal.gambar]
        .map((k) => {
          const g = this.gambar.get(k);
          return `/${g.nama} ${g.nomor} 0 R`;
        })
        .join(" ");

      nomorHalaman.push(
        tambah(
          `<< /Type /Page /Parent ${noPages} 0 R /MediaBox [0 0 ${this.L.toFixed(2)} ${this.T.toFixed(2)}] ` +
            `/Resources << /Font << /F1 ${noF1} 0 R /F2 ${noF2} 0 R >>` +
            (xobj ? ` /XObject << ${xobj} >>` : "") +
            ` >> /Contents ${noIsi} 0 R >>`,
        ),
      );
    }

    objek[noKatalog - 1] = `<< /Type /Catalog /Pages ${noPages} 0 R >>`;
    objek[noPages - 1] =
      `<< /Type /Pages /Kids [${nomorHalaman.map((n) => `${n} 0 R`).join(" ")}] /Count ${nomorHalaman.length} >>`;

    const potongan = [];
    let panjang = 0;
    const dorong = (b) => {
      const buf = Buffer.isBuffer(b) ? b : Buffer.from(b, "latin1");
      potongan.push(buf);
      panjang += buf.length;
    };

    dorong("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const offset = [];
    objek.forEach((isi, i) => {
      offset.push(panjang);
      dorong(`${i + 1} 0 obj\n`);
      if (isi && typeof isi === "object" && "aliran" in isi) {
        dorong(`${isi.kamus}\nstream\n`);
        dorong(isi.aliran);
        dorong("\nendstream\n");
      } else {
        dorong(`${isi}\n`);
      }
      dorong("endobj\n");
    });

    const awalXref = panjang;
    let xref = `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`;
    for (const o of offset) xref += `${String(o).padStart(10, "0")} 00000 n \n`;
    dorong(xref);
    dorong(
      `trailer\n<< /Size ${objek.length + 1} /Root ${noKatalog} 0 R ` +
        `/Info << /Title (${escPdf(keWinAnsi(this.judulDok))}) /Producer (soal-engine) >> >>\n` +
        `startxref\n${awalXref}\n%%EOF\n`,
    );

    return Buffer.concat(potongan);
  }
}
