import { makeRng, hashString } from "./rng.mjs";
import { HURUF } from "./format.mjs";
import { FAMILI, familiById, familiUntukSubjek } from "./families/index.mjs";
import { validateItem } from "../lib/validator.mjs";
import { buildProfile, numericFingerprint, DEFAULT_THRESHOLDS } from "../lib/similarity.mjs";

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

  const opsi = kandidat.map((k) => k.teks);
  const kunciIdx = kandidat.findIndex((k) => k.benar);

  const penjelasanDistraktor = kandidat
    .map((k, i) => (k.benar ? null : { opsi: HURUF[i], alasan: k.alasan }))
    .filter(Boolean);

  return {
    soal: s.soal,
    opsi,
    kunci: HURUF[kunciIdx],
    konteks: s.konteks,
    pembahasan: {
      konsep: s.pembahasan.konsep,
      langkah: s.pembahasan.langkah,
      kesimpulan: s.pembahasan.kesimpulan,
      distraktor: penjelasanDistraktor,
    },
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
    type: "MULTIPLE_CHOICE",
    subject: famili.subject,
    famili: famili.id,
    nomor,
    paket,
  };
}

/** Sidik angka soal yang sudah ada di korpus untuk famili tertentu. */
function sidikAngkaKorpus(korpus, familiId) {
  if (!korpus) return [];
  return korpus.profiles.filter((p) => p.slot === familiId).map((p) => p.numeric);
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
  const konteksTerpakai = new Set();
  // Dalam satu famili, keunikan diukur dari angka dan konteksnya — bukan dari
  // kalimatnya, karena kerangka kalimat memang sengaja seragam.
  const angkaTerpakai = new Set(sidikAngkaKorpus(korpus, famili.id));

  for (let percobaan = 0; percobaan < jumlah * maksPercobaan && hasil.length < jumlah; percobaan++) {
    const soal = buatSoal(famili, rng, { nomor: hasil.length + 1 });
    if (!soal) continue;

    // Konteks yang sama dua kali membuat satu paket terasa berulang.
    if (soal.konteks && konteksTerpakai.has(soal.konteks)) continue;

    // Angka yang persis sama berarti soalnya benar-benar sama, sekalipun nama
    // orang dan latarnya berbeda. Inilah ukuran duplikasi yang tepat untuk
    // soal hitungan.
    const sidik = numericFingerprint(soal.soal);
    if (angkaTerpakai.has(sidik)) {
      ditolak.push({ sebab: "duplikat", detail: "seluruh angka pada soal identik dengan soal lain di famili yang sama" });
      continue;
    }

    const rec = {
      ...soal,
      id: `tpl:${famili.id}:${hashString(soal.soal).toString(36)}`,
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
        text: rec.soal,
        choices: rec.opsi,
      });
      const skor = korpus.score(profil, { thresholds, slotSebagaiPembanding: false });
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
