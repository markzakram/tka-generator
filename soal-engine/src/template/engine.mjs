import { makeRng, hashString } from "./rng.mjs";
import { HURUF } from "./format.mjs";
import { FAMILI, familiById, familiUntukSubjek } from "./families/index.mjs";
import { validateItem } from "../lib/validator.mjs";
import { TYPES } from "../lib/source.mjs";
import { buildProfile, numericFingerprint, DEFAULT_THRESHOLDS } from "../lib/similarity.mjs";
import { visualPembahasanOtomatis } from "../gambar/pembahasan.mjs";

/**
 * Mesin generate berbasis aturan — tanpa panggilan API sama sekali.
 *
 * Bedanya dengan jalur model bukan cuma soal biaya. Di sini kunci jawaban
 * dihitung oleh generator yang menyusun soalnya, jadi kuncinya benar menurut
 * konstruksi, bukan menurut tebakan yang perlu diverifikasi. Distraktornya pun
 * lahir dari salah hitung yang memang sering dilakukan siswa, karena tiap
 * famili menuliskan salah hitung itu secara eksplisit.
 *
 * Batasnya juga jelas dan harus disebut apa adanya: mesin ini hanya bisa
 * membuat soal yang bisa dirumuskan. Soal bacaan 270 kata dan soal berbasis
 * pengetahuan dunia nyata tidak bisa dibuat di sini.
 *
 * Keluarannya memakai skema yang sama persis dengan jalur model, sehingga
 * validator, penyaring duplikasi, export, dan UI peninjau tidak perlu tahu
 * soal itu lahir dari mana.
 */

export { FAMILI, familiById, familiUntukSubjek };

/**
 * Rakit satu soal dari sebuah famili.
 * Famili cukup mengembalikan jawaban benar dan daftar distraktor beserta
 * alasannya; pengacakan opsi dan penentuan huruf kunci diurus di sini.
 */
export function buatSoal(famili, rng, { nomor = 1, paket = 1 } = {}) {
  const s = famili.sample(rng);
  if (!s) return null;

  const tipe = famili.tipeSoal ?? TYPES.MC;
  let bagian = null;

  if (tipe === TYPES.MC) bagian = rakitPilihanGanda(s, rng);
  else if (tipe === TYPES.MA) bagian = rakitJawabanMajemuk(s, rng);
  else if (tipe === TYPES.SUB) bagian = rakitBenarSalah(s, rng);
  if (!bagian) return null;

  const pembahasan = {
    konsep: s.pembahasan.konsep,
    langkah: s.pembahasan.langkah,
    kesimpulan: s.pembahasan.kesimpulan,
    distraktor: bagian.penjelasan,
  };
  const jawabanVisual =
    tipe === TYPES.SUB
      ? bagian.kunci.map((k, i) => `${i + 1}) ${k}`).join("; ")
      : Array.isArray(bagian.kunci)
        ? bagian.kunci.join(", ")
        : s.jawaban?.teks ?? bagian.kunci;
  pembahasan.gambar =
    s.gambarPembahasan ??
    visualPembahasanOtomatis({
      gambarSoal: s.gambar,
      pembahasan,
      jawaban: jawabanVisual,
    });
  pembahasan.media = s.mediaPembahasan ?? [];

  return {
    soal: s.soal,
    /* Tabel ikut diteruskan supaya penyusun PDF bisa menggambarnya sebagai
       tabel bergaris, bukan meratakannya jadi paragraf. */
    tabel: s.tabel ?? [],
    /* Diagram vektor, bila famili menyediakannya. Diteruskan apa adanya agar
       penyusun PDF dan studio menggambarnya dari spesifikasi yang sama. */
    gambar: s.gambar ?? null,
    /* Pernyataan famili bahwa seluruh data soalnya sudah tertulis sebagai angka
       di dalam teks, sehingga penyebutan "peta tersebut" atau sejenisnya tidak
       menuntut lampiran gambar. */
    stimulusMandiri: famili.stimulusMandiri ?? false,
    ...bagian,
    konteks: s.konteks,
    pembahasan,
    verifikasi: s.verifikasi ?? null,
    blueprint: {
      materi: famili.materi,
      subMateri: famili.subMateri,
      kompetensi: famili.kompetensi,
      levelKognitif: famili.levelKognitif,
      kesulitan: s.kesulitan ?? famili.kesulitan,
      tipeStimulus: famili.tipeStimulus ?? "kasus",
      konteks: s.konteks,
      prasyarat: famili.prasyarat ?? [],
    },
    type: tipe,
    subject: famili.subject,
    famili: famili.id,
    nomor,
    paket,
  };
}

/** Satu jawaban benar di antara empat distraktor. */
function rakitPilihanGanda(s, rng) {
  const distraktor = (s.distraktor ?? []).slice(0, 4);
  if (distraktor.length < 4) return null;

  // Distraktor yang kebetulan sama nilainya dengan kunci membuat soal cacat.
  const terpakai = new Set([String(s.jawaban.teks)]);
  for (const d of distraktor) {
    if (terpakai.has(String(d.teks))) return null;
    terpakai.add(String(d.teks));
  }

  const kandidat = rng.shuffle([
    { teks: s.jawaban.teks, benar: true, alasan: null },
    ...distraktor.map((d) => ({ teks: d.teks, benar: false, alasan: d.alasan })),
  ]);

  return {
    opsi: kandidat.map((k) => k.teks),
    kunci: HURUF[kandidat.findIndex((k) => k.benar)],
    penjelasan: kandidat
      .map((k, i) => (k.benar ? null : { opsi: HURUF[i], alasan: k.alasan }))
      .filter(Boolean),
  };
}

/**
 * Lima pernyataan, sebagian benar. Jumlah yang benar dijaga antara 2 dan 4:
 * satu saja membuatnya jadi pilihan ganda biasa, kelimanya membuat soal
 * kehilangan daya beda.
 */
function rakitJawabanMajemuk(s, rng) {
  const p = s.pernyataan ?? [];
  if (p.length !== 5) return null;
  const benar = p.filter((x) => x.benar).length;
  if (benar < 2 || benar > 4) return null;

  const acak = rng.shuffle(p);
  return {
    opsi: acak.map((x) => x.teks),
    kunci: acak.map((x, i) => (x.benar ? HURUF[i] : null)).filter(Boolean),
    penjelasan: acak
      .map((x, i) => (x.benar ? null : { opsi: HURUF[i], alasan: x.alasan }))
      .filter(Boolean),
  };
}

/**
 * Tiga pernyataan yang masing-masing dinilai Benar atau Salah.
 * Nilainya tidak boleh seragam — kalau ketiganya Benar, siswa bisa menebak
 * seluruhnya tanpa memahami materi.
 */
function rakitBenarSalah(s, rng) {
  const p = s.pernyataan ?? [];
  if (p.length !== 3) return null;
  const label = s.labelOpsi ?? ["Benar", "Salah"];
  const nilai = p.map((x) => (x.benar ? label[0] : label[1]));
  if (new Set(nilai).size === 1) return null;

  const acak = rng.shuffle(p);
  return {
    opsi: acak.map((x) => x.teks),
    labelOpsi: label,
    optionLabels: label,
    kunci: acak.map((x) => (x.benar ? label[0] : label[1])),
    penjelasan: acak.map((x, i) => ({
      opsi: `Pernyataan ${i + 1}`,
      alasan: x.alasan,
    })),
  };
}

/**
 * Sidik angka satu butir, dihitung dari seluruh yang dibaca siswa:
 * batang soal, isi tabel, dan semua opsinya.
 *
 * Opsi harus ikut dihitung. Pada soal Benar/Salah dan jawaban majemuk, batang
 * soalnya sering hanya memuat satu besaran sedangkan angka pembedanya ada di
 * pernyataan — kalau opsinya diabaikan, dua soal yang sebenarnya berbeda
 * terbaca kembar dan famili itu tampak jauh lebih miskin daripada aslinya.
 *
 * Tabel juga wajib ikut. Pada soal statistika, seluruh datanya justru hidup di
 * tabel sementara batang soalnya hampir tidak memuat angka — mengabaikan tabel
 * berarti membandingkan dua soal berdasarkan bagian yang paling sedikit
 * membedakannya.
 *
 * Untuk pilihan ganda ini aman: sidiknya diurutkan, jadi pengacakan letak opsi
 * tidak mengubah hasilnya.
 */
function sidikButir(soal) {
  const selTabel = (soal.tabel ?? []).flatMap((t) => [...(t.kepala ?? []), ...t.baris.flat()]);
  return numericFingerprint([soal.soal, ...selTabel, ...(soal.opsi ?? [])].join(" "));
}

/** Sidik angka soal yang sudah ada di korpus untuk famili tertentu. */
function sidikAngkaKorpus(korpus, familiId) {
  if (!korpus) return [];
  return korpus.profiles.filter((p) => p.slot === familiId).map((p) => p.numeric);
}

/** Konteks soal yang sudah ada di korpus untuk famili tertentu. */
function konteksKorpus(korpus, familiId) {
  if (!korpus) return [];
  return korpus.profiles
    .filter((p) => p.slot === familiId && p.konteks)
    .map((p) => p.konteks);
}

/**
 * Hasilkan sejumlah soal dari satu famili, dengan penyaringan duplikasi
 * terhadap korpus yang diberikan (soal asli + yang sudah dibuat sebelumnya).
 */
export function generateDariFamili(
  famili,
  jumlah,
  { seed = "soal", korpus = null, thresholds = DEFAULT_THRESHOLDS, maksPercobaan = 40 } = {},
) {
  const rng = makeRng(`${seed}:${famili.id}`);
  const hasil = [];
  const ditolak = [];
  /* Konteks yang sudah terpakai dibaca dari korpus, bukan dimulai kosong.
     Tiap paket memanggil fungsi ini dari awal, sehingga tanpa pembacaan itu
     paket kedua akan mengulang konsep yang sama persis dengan paket pertama. */
  const konteksTerpakai = new Set(konteksKorpus(korpus, famili.id));

  /* Famili yang berbagi bank stimulus dengan famili lain — misalnya seluruh
     famili Bahasa Indonesia memakai bank bacaan yang sama. Soal-soalnya wajar
     bermiripan tinggi karena bacaannya memang satu, jadi mereka tidak saling
     dinilai sebagai jiplakan. */
  const serumpun = famili.kelompokStimulus
    ? FAMILI.filter((f) => f.kelompokStimulus === famili.kelompokStimulus).map((f) => f.id)
    : [];
  // Dalam satu famili, keunikan diukur dari angka dan konteksnya — bukan dari
  // kalimatnya, karena kerangka kalimat memang sengaja seragam.
  const angkaTerpakai = new Set(sidikAngkaKorpus(korpus, famili.id));

  for (let percobaan = 0; percobaan < jumlah * maksPercobaan && hasil.length < jumlah; percobaan++) {
    const soal = buatSoal(famili, rng, { nomor: hasil.length + 1 });
    if (!soal) continue;

    // Konteks yang sama dua kali membuat satu paket terasa berulang.
    if (soal.konteks && konteksTerpakai.has(soal.konteks)) continue;

    /* Angka yang persis sama berarti soalnya benar-benar sama, sekalipun nama
       orang dan latarnya berbeda. Inilah ukuran duplikasi yang tepat untuk
       soal hitungan.

       Tetapi ia SALAH untuk famili berbasis kurasi. Di sana angka hanyalah
       keterangan — tahun berdirinya sebuah organisasi, misalnya — sedangkan
       yang membedakan dua soal adalah konsep atau peristiwa yang diujikan.
       Budi Utomo dan Muhammadiyah sama-sama bertahun 1912, dan sidik angka
       menganggap keduanya soal yang sama. Untuk famili itu keunikan diukur dari
       konteksnya, yang memang menandai konsepnya. */
    const sidik = famili.berbasisKurasi ? "" : sidikButir(soal);
    if (sidik !== "" && angkaTerpakai.has(sidik)) {
      ditolak.push({ sebab: "duplikat", detail: "seluruh angka pada soal identik dengan soal lain di famili yang sama" });
      continue;
    }

    /* Id dibentuk dari SELURUH isi butir, bukan dari batang soalnya saja.
       Pada famili berpernyataan, batang soalnya hanya berisi kalimat perintah
       yang sama untuk semua varian — mengambil hash darinya membuat seluruh
       varian ber-id sama. Akibatnya `Corpus.add` menolaknya sebagai id kembar,
       konteksnya tidak pernah tercatat, dan soal yang sama muncul lagi pada
       paket berikutnya. */
    const sidikIsi = hashString(
      [soal.soal, ...(soal.opsi ?? []), soal.konteks ?? ""].join(""),
    ).toString(36);

    const rec = {
      ...soal,
      id: `tpl:${famili.id}:${sidikIsi}`,
      slot: famili.id,
    };

    const v = validateItem(rec);
    if (!v.ok) {
      ditolak.push({ sebab: "validasi", detail: v.errors.map((e) => e.pesan).join("; ") });
      continue;
    }

    if (korpus) {
      const profil = buildProfile({
        id: rec.id,
        slot: rec.slot,
        subject: rec.subject,
        tables: rec.tabel,
        konteks: rec.konteks,
        text: rec.soal,
        choices: rec.opsi,
      });
      const skor = korpus.score(profil, {
        thresholds,
        slotSebagaiPembanding: false,
        slotSerumpun: serumpun,
      });
      if (!skor.ok) {
        ditolak.push({ sebab: "duplikat", detail: skor.reasons.join("; ") });
        continue;
      }
      korpus.add(profil);
      rec.kemiripanTertinggi = skor.worst
        ? {
            terhadap: skor.worst.against,
            cosine: Number(skor.worst.metrics.tfidfCosine.toFixed(3)),
            jaccard: Number(skor.worst.metrics.wordJaccard.toFixed(3)),
          }
        : null;
    }

    rec.validasi = { ok: true, errors: [], warnings: v.warnings };
    if (soal.konteks) konteksTerpakai.add(soal.konteks);
    angkaTerpakai.add(sidik);
    hasil.push(rec);
  }

  return { hasil, ditolak, cukup: hasil.length === jumlah };
}

/** Berapa banyak soal yang bisa dibuat mesin ini, dikelompokkan per mapel. */
export function kapasitas() {
  const per = {};
  for (const f of FAMILI) {
    per[f.subject] = per[f.subject] ?? { famili: 0, daftar: [] };
    per[f.subject].famili++;
    per[f.subject].daftar.push(f.id);
  }
  return per;
}
