import { keWinAnsi, lebarTeks } from "../lib/pdf.mjs";

/**
 * Pemeriksa mutu gambar.
 *
 * Diagram dibangun dari kode, dan kode yang salah tetap menghasilkan gambar —
 * hanya gambar yang jelek. Galeri memang memperlihatkannya, tetapi memeriksa
 * puluhan diagram dengan mata setiap kali ada perubahan tidak dapat diandalkan:
 * label yang bergeser tiga piksel dan menimpa label lain akan lolos.
 *
 * Yang diperiksa di sini adalah hal-hal yang bisa dinilai tanpa melihat:
 *
 *   RAPI    unsur keluar kanvas, label bertindih, tulisan tertimpa garis,
 *           tulisan meluber dari kotaknya, unsur berdesakan di tepi
 *   TERBACA huruf terlalu kecil setelah diskala ke ukuran cetak, arsiran
 *           terlalu rapat sehingga menjadi blok kelabu
 *   UTUH    bentuk berukuran nol, panah lebih pendek daripada kepalanya,
 *           bentuk terlalu tipis untuk terlihat, unsur kembar
 *
 * Yang TIDAK diperiksa: apakah gambarnya benar secara isi — apakah rangkaian
 * listriknya masuk akal, apakah kurvanya sesuai rumus. Itu urusan pemeriksa
 * famili dan mata manusia lewat perintah `galeri`.
 *
 * Lebar tulisan diukur dengan metrik Helvetica yang sama persis dengan yang
 * dipakai penyusun PDF. Kalau memakai taksiran sendiri, pemeriksa ini akan
 * meloloskan tulisan yang sebenarnya terpotong di kertas.
 */

/** Ambang tindihan: dua label bertabrakan bila lebih dari seperempat luas yang kecil tertimpa. */
const AMBANG_TINDIH = 0.25;

/** Kelonggaran tepi. Garis tebal boleh menyembul sedikit tanpa dianggap salah. */
const KELONGGARAN = 2;

/**
 * Lebar isi halaman A4 bermargin, dalam titik. Penyusun PDF menyusutkan diagram
 * yang lebih lebar daripada ini, dan tulisannya ikut menyusut — itulah sebabnya
 * ukuran huruf harus dinilai SESUDAH penyusutan, bukan sebelumnya.
 */
const LEBAR_CETAK = 495;

/** Huruf di bawah ukuran ini sudah tidak nyaman dibaca pada naskah cetak. */
const HURUF_MINIMUM = 6;

/** Kepala panah kira-kira sepanjang ini; panah yang lebih pendek jadi gumpalan. */
const PANAH_MINIMUM = 9;

const terhingga = (...v) => v.every((x) => typeof x === "number" && Number.isFinite(x));

/** Kotak pembatas sebuah unsur, atau null bila unsurnya cacat. */
function kotakUnsur(u) {
  if (u.jenis === "garis" || u.jenis === "panah") {
    if (!terhingga(u.x1, u.y1, u.x2, u.y2)) return null;
    return [Math.min(u.x1, u.x2), Math.min(u.y1, u.y2), Math.max(u.x1, u.x2), Math.max(u.y1, u.y2)];
  }
  if (u.jenis === "kotak") {
    if (!terhingga(u.x, u.y, u.l, u.t)) return null;
    return [Math.min(u.x, u.x + u.l), Math.min(u.y, u.y + u.t), Math.max(u.x, u.x + u.l), Math.max(u.y, u.y + u.t)];
  }
  if (u.jenis === "lingkaran") {
    if (!terhingga(u.cx, u.cy, u.r)) return null;
    return [u.cx - u.r, u.cy - u.r, u.cx + u.r, u.cy + u.r];
  }
  if (u.jenis === "jalur" || u.jenis === "poligon") {
    if (!u.titik?.length || !u.titik.every((t) => terhingga(t[0], t[1]))) return null;
    const xs = u.titik.map((t) => t[0]);
    const ys = u.titik.map((t) => t[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  if (u.jenis === "teks") return kotakTeks(u);
  return null;
}

/**
 * Kotak pembatas sebuah label.
 *
 * Titik y pada unsur teks adalah GARIS ALAS, bukan tepi atas — tulisan menjulur
 * ke atas sejauh tinggi hurufnya dan sedikit ke bawah untuk huruf berekor.
 * Nisbah 0,74 dan 0,21 diambil dari metrik Helvetica.
 */
function kotakTeks(u) {
  if (!terhingga(u.x, u.y)) return null;
  const uk = u.ukuran ?? 9;
  const w = lebarTeks(keWinAnsi(String(u.isi ?? "")), uk, Boolean(u.tebal));
  const geser = u.rata === "tengah" ? -w / 2 : u.rata === "kanan" ? -w : 0;
  const sudut = ((u.putar ?? 0) * Math.PI) / 180;

  // Empat sudut kotak tulisan, lalu diputar mengelilingi titik jangkarnya.
  const sudutKotak = [
    [geser, -uk * 0.74],
    [geser + w, -uk * 0.74],
    [geser + w, uk * 0.21],
    [geser, uk * 0.21],
  ].map(([dx, dy]) => {
    const c = Math.cos(sudut);
    const s = Math.sin(sudut);
    return [u.x + dx * c - dy * s, u.y + dx * s + dy * c];
  });

  const xs = sudutKotak.map((t) => t[0]);
  const ys = sudutKotak.map((t) => t[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Luas irisan dua kotak pembatas. */
function luasIrisan(a, b) {
  const l = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const t = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return l > 0 && t > 0 ? l * t : 0;
}

const luas = (k) => Math.max(0, k[2] - k[0]) * Math.max(0, k[3] - k[1]);
const memuat = (luar, dalam, longgar = 1) =>
  luar[0] - longgar <= dalam[0] &&
  luar[1] - longgar <= dalam[1] &&
  luar[2] + longgar >= dalam[2] &&
  luar[3] + longgar >= dalam[3];

/** Ruas garis penyusun sebuah unsur, untuk memeriksa tulisan yang tertimpa. */
function ruasGaris(u) {
  if (u.jenis === "garis" || u.jenis === "panah") return [[u.x1, u.y1, u.x2, u.y2]];
  if (u.jenis === "jalur" || u.jenis === "poligon") {
    const t = u.titik ?? [];
    const ruas = [];
    for (let i = 0; i + 1 < t.length; i++) ruas.push([t[i][0], t[i][1], t[i + 1][0], t[i + 1][1]]);
    if (u.jenis === "poligon" && t.length > 2) {
      ruas.push([t[t.length - 1][0], t[t.length - 1][1], t[0][0], t[0][1]]);
    }
    return ruas;
  }
  if (u.jenis === "kotak") {
    const { x, y, l, t } = u;
    return [
      [x, y, x + l, y],
      [x + l, y, x + l, y + t],
      [x + l, y + t, x, y + t],
      [x, y + t, x, y],
    ];
  }
  return [];
}

/** Apakah sebuah ruas garis memotong kotak pembatas? */
function ruasMemotongKotak([x1, y1, x2, y2], [kx1, ky1, kx2, ky2]) {
  // Sepenuhnya di satu sisi kotak: pasti tidak memotong.
  if (Math.max(x1, x2) < kx1 || Math.min(x1, x2) > kx2) return false;
  if (Math.max(y1, y2) < ky1 || Math.min(y1, y2) > ky2) return false;
  // Salah satu ujungnya di dalam kotak: pasti memotong.
  const diDalam = (x, y) => x >= kx1 && x <= kx2 && y >= ky1 && y <= ky2;
  if (diDalam(x1, y1) || diDalam(x2, y2)) return true;

  /* Sisanya diuji dengan tanda hasil kali silang: bila keempat sudut kotak
     berada pada sisi yang sama dari garisnya, garisnya melewati kotak tanpa
     memotongnya. */
  const sisi = (x, y) => Math.sign((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1));
  const s = [sisi(kx1, ky1), sisi(kx2, ky1), sisi(kx2, ky2), sisi(kx1, ky2)];
  return !(s.every((v) => v > 0) || s.every((v) => v < 0));
}

/** Unsur yang ukurannya nol tidak menggambar apa pun — hampir pasti salah hitung. */
function unsurCacat(u) {
  if (u.jenis === "kotak" && (u.l === 0 || u.t === 0)) return "kotak berukuran nol";
  if (u.jenis === "lingkaran" && !(u.r > 0)) return "lingkaran berjari-jari nol";
  if ((u.jenis === "jalur" || u.jenis === "poligon") && (u.titik?.length ?? 0) < 2) {
    return "jalur kurang dari dua titik";
  }
  if (u.jenis === "teks" && String(u.isi ?? "").trim() === "") return "label kosong";
  if ((u.jenis === "garis" || u.jenis === "panah") && u.x1 === u.x2 && u.y1 === u.y2) {
    return "garis berpanjang nol";
  }
  return null;
}

/**
 * Sidik ringkas sebuah unsur, untuk mendeteksi unsur kembar.
 *
 * Warna dan ketebalan ikut disidik, sebab dua garis di tempat yang sama dengan
 * gaya berbeda bukan kekembaran melainkan pelapisan yang disengaja: sumbu nol
 * yang lebih tegas digambar menimpa garis kisi yang samar. Tanpa keduanya ikut
 * disidik, pemeriksa ini mengeluh pada gambar yang justru sudah benar.
 */
function sidikUnsur(u) {
  const n = (v) => (typeof v === "number" ? v.toFixed(2) : String(v ?? ""));
  const warna = (c) => (Array.isArray(c) ? c.map((v) => v.toFixed(2)).join(",") : "");
  return [
    u.jenis, n(u.x), n(u.y), n(u.l), n(u.t), n(u.cx), n(u.cy), n(u.r),
    n(u.x1), n(u.y1), n(u.x2), n(u.y2), String(u.isi ?? ""),
    (u.titik ?? []).map((t) => `${n(t[0])},${n(t[1])}`).join(";"),
    warna(u.warna), warna(u.garis), warna(u.isian), n(u.tebal), u.putus ? "putus" : "",
  ].join("|");
}

/**
 * Periksa satu gambar. Mengembalikan daftar temuan; daftar kosong berarti bersih.
 * Tiap temuan punya `berat`: "galat" harus diperbaiki, "peringatan" perlu dilihat.
 */
export function periksaGambar(g, { nama = "(tanpa nama)" } = {}) {
  const temuan = [];
  const catat = (berat, pesan) => temuan.push({ berat, pesan, nama });

  if (!g || !Array.isArray(g.unsur)) {
    catat("galat", "gambar tidak terbentuk");
    return temuan;
  }
  if (!g.unsur.length) {
    catat("galat", "kanvas kosong, tidak ada unsur sama sekali");
    return temuan;
  }
  if (!terhingga(g.lebar, g.tinggi) || g.lebar <= 0 || g.tinggi <= 0) {
    catat("galat", `ukuran kanvas tidak masuk akal: ${g.lebar} x ${g.tinggi}`);
    return temuan;
  }

  const nisbah = g.lebar / g.tinggi;
  if (nisbah > 6 || nisbah < 0.35) {
    catat("peringatan", `kanvas terlalu ${nisbah > 6 ? "pipih" : "jangkung"} (${g.lebar}x${g.tinggi}), sulit ditata di naskah`);
  }

  /* Penyusun PDF menyusutkan diagram yang lebih lebar daripada bidang cetak,
     dan tulisannya ikut menyusut. Ukuran huruf karena itu dinilai sesudah
     penyusutan — gambar selebar 700 satuan membuat huruf 8 menjadi 5,7. */
  const skalaCetak = Math.min(1, LEBAR_CETAK / g.lebar);
  const skalaHuruf = Math.max(0.75, skalaCetak);

  const label = [];
  const bentuk = [];
  const kembar = new Map();

  for (const [i, u] of g.unsur.entries()) {
    const cacat = unsurCacat(u);
    if (cacat) catat("galat", `unsur ke-${i + 1} (${u.jenis}): ${cacat}`);

    const kotak = kotakUnsur(u);
    if (!kotak) {
      catat("galat", `unsur ke-${i + 1} (${u.jenis}): koordinatnya bukan bilangan`);
      continue;
    }

    // ── keluar kanvas ──
    if (
      kotak[0] < -KELONGGARAN ||
      kotak[1] < -KELONGGARAN ||
      kotak[2] > g.lebar + KELONGGARAN ||
      kotak[3] > g.tinggi + KELONGGARAN
    ) {
      const keterangan = u.jenis === "teks" ? `label "${u.isi}"` : `unsur ke-${i + 1} (${u.jenis})`;
      /* Tulisan yang keluar kanvas benar-benar terpotong di kertas, sedangkan
         garis yang menyembul sedikit hanya terlihat kurang rapi. */
      catat(
        u.jenis === "teks" ? "galat" : "peringatan",
        `${keterangan} keluar kanvas: ` +
          `${kotak.map((v) => Math.round(v)).join(", ")} di luar 0, 0, ${g.lebar}, ${g.tinggi}`,
      );
    }

    // ── unsur kembar ──
    const sidik = sidikUnsur(u);
    kembar.set(sidik, (kembar.get(sidik) ?? 0) + 1);

    // ── panah lebih pendek daripada kepalanya ──
    if (u.jenis === "panah") {
      const panjang = Math.hypot(u.x2 - u.x1, u.y2 - u.y1);
      if (panjang > 0 && panjang < PANAH_MINIMUM) {
        catat("galat", `panah ke-${i + 1} hanya sepanjang ${panjang.toFixed(1)}, lebih pendek daripada kepalanya sendiri`);
      }
    }

    // ── bentuk terlalu tipis untuk terlihat ──
    if (u.jenis === "kotak" && u.isian && (Math.abs(u.l) < 1.2 || Math.abs(u.t) < 1.2)) {
      catat("peringatan", `kotak ke-${i + 1} setipis ${Math.abs(u.l).toFixed(1)}x${Math.abs(u.t).toFixed(1)}, hampir tak terlihat`);
    }

    if (u.jenis === "teks") {
      // ── huruf terlalu kecil sesudah diskala ke ukuran cetak ──
      const efektif = (u.ukuran ?? 9) * skalaHuruf;
      if (efektif < HURUF_MINIMUM) {
        catat("galat", `label "${u.isi}" berukuran ${efektif.toFixed(1)} pt setelah diskala cetak, di bawah ${HURUF_MINIMUM} pt`);
      }
      label.push({ u, kotak, urutan: i });
    } else {
      bentuk.push({ u, kotak, urutan: i });
    }
  }

  for (const [sidik, n] of kembar) {
    if (n > 1) {
      catat("peringatan", `${n} unsur digambar bertumpuk persis di tempat yang sama (${sidik.split("|")[0]})`);
    }
  }

  // ── label bertindih: satu-satunya cacat yang benar-benar sulit dilihat mata ──
  for (let i = 0; i < label.length; i++) {
    for (let j = i + 1; j < label.length; j++) {
      const irisan = luasIrisan(label[i].kotak, label[j].kotak);
      if (irisan <= 0) continue;
      const terkecil = Math.min(luas(label[i].kotak), luas(label[j].kotak));
      if (terkecil > 0 && irisan / terkecil > AMBANG_TINDIH) {
        catat(
          "galat",
          `label "${label[i].u.isi}" dan "${label[j].u.isi}" bertindih ` +
            `${Math.round((irisan / terkecil) * 100)}%`,
        );
      }
    }
  }

  /* ── tulisan tertimpa garis ──
     Garis yang melintas di belakang tulisan membuatnya sulit dibaca, terutama
     pada cetakan hitam putih. Yang dimaafkan: garis yang digambar SESUDAH
     tulisan tidak diperiksa (ia menimpa, bukan ditimpa — dan itu memang
     kadang disengaja), dan tulisan yang beralas bidang berisi warna. */
  const beralas = (kotak, sampai) =>
    bentuk.some(
      (b) =>
        b.urutan < sampai &&
        b.u.isian &&
        (b.u.jenis === "kotak" || b.u.jenis === "lingkaran" || b.u.jenis === "poligon") &&
        memuat(b.kotak, kotak, 0),
    );

  for (const l of label) {
    if (beralas(l.kotak, l.urutan)) continue;
    /* Perpotongannya diuji langsung pada ruas garisnya, TANPA disaring lebih
       dahulu oleh luas irisan kotak pembatas. Garis yang benar-benar tegak
       atau benar-benar mendatar berkotak pembatas seluas nol, sehingga
       saringan luas menyingkirkannya — padahal justru garis semacam itu,
       seperti tali katrol dan garis kisi, yang paling sering menimpa label. */
    const pengganggu = bentuk.filter(
      (b) => b.urutan < l.urutan && ruasGaris(b.u).some((r) => ruasMemotongKotak(r, l.kotak)),
    );
    if (pengganggu.length) {
      catat(
        "galat",
        `label "${l.u.isi}" tertimpa ${pengganggu.length} garis tanpa alas — sulit dibaca pada cetakan`,
      );
    }
  }

  /* ── tulisan meluber dari kotaknya ──
     Label di dalam kotak yang lebih lebar daripada kotaknya terlihat seolah
     bocor ke petak sebelah. Diperiksa hanya untuk kotak yang benar-benar
     memuat titik jangkar tulisannya. */
  for (const l of label) {
    const induk = bentuk.find(
      (b) =>
        b.u.jenis === "kotak" &&
        b.urutan < l.urutan &&
        l.u.x >= b.kotak[0] &&
        l.u.x <= b.kotak[2] &&
        l.u.y >= b.kotak[1] &&
        l.u.y <= b.kotak[3],
    );
    if (induk && !memuat(induk.kotak, l.kotak, 1.5)) {
      catat("peringatan", `label "${l.u.isi}" meluber dari kotak yang memuatnya`);
    }
  }

  /* ── arsiran terlalu rapat ──
     Jarak arsiran di bawah tiga satuan menyatu menjadi blok kelabu ketika
     dicetak, sehingga dua zona berbeda pola menjadi tak terbedakan. */
  const arsir = bentuk.filter((b) => b.u.jenis === "garis" && (b.u.tebal ?? 1) <= 0.6);
  if (arsir.length > 6) {
    const jarak = [];
    for (let i = 1; i < Math.min(arsir.length, 40); i++) {
      const a = arsir[i - 1].u;
      const b = arsir[i].u;
      const d = Math.hypot(b.x1 - a.x1, b.y1 - a.y1);
      if (d > 0.01) jarak.push(d);
    }
    const rapat = jarak.filter((d) => d < 3).length;
    if (jarak.length && rapat / jarak.length > 0.6) {
      catat("peringatan", `arsiran rapat (${Math.min(...jarak).toFixed(1)} satuan), berisiko menyatu jadi blok kelabu saat dicetak`);
    }
  }

  return temuan;
}

/** Periksa banyak gambar sekaligus. `daftar`: `[{ nama, gambar }]`. */
export function periksaSemuaGambar(daftar) {
  const temuan = daftar.flatMap((d) =>
    d.gambar
      ? periksaGambar(d.gambar, { nama: d.nama })
      : [{ berat: "galat", nama: d.nama, pesan: `gagal dibangun: ${d.galat ?? "sebab tidak diketahui"}` }],
  );
  return {
    diperiksa: daftar.length,
    galat: temuan.filter((t) => t.berat === "galat"),
    peringatan: temuan.filter((t) => t.berat === "peringatan"),
  };
}
