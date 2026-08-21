import { loadSource, TYPES } from "./source.mjs";

/**
 * Cetak biru paket: susunan satu paket tryout yang utuh.
 *
 * Diturunkan dari data sumber, bukan ditulis tetap di dalam kode. Kalau suatu
 * saat Anda men-scrape tryout lain dengan susunan berbeda, cetak birunya ikut
 * berubah sendiri dan tidak ada angka yang perlu disunting di sini.
 *
 * Yang ditiru bukan cuma jumlah soal per mata pelajaran, tetapi juga campuran
 * tipe soalnya. Paket berisi 25 soal Matematika yang seluruhnya pilihan ganda
 * bukan paket setara, karena tryout aslinya memuat 9 soal Benar/Salah dan
 * 6 soal berjawaban majemuk di mata pelajaran itu.
 */

export function cetakBiruPaket(src = loadSource()) {
  const modul = src.modules.map((m) => {
    const soal = src.questions.filter((q) => q.moduleId === m.id);
    const tipe = { [TYPES.MC]: 0, [TYPES.MA]: 0, [TYPES.SUB]: 0 };
    for (const q of soal) tipe[q.type] = (tipe[q.type] ?? 0) + 1;

    return {
      subject: m.subject,
      kategori: m.kategori,
      jumlah: soal.length,
      durasiMenit: m.durasiMenit,
      tipe,
      /** Label opsi biner yang dipakai mapel ini, untuk soal SUB_QUESTIONS. */
      labelSub: [
        ...new Set(
          soal
            .filter((q) => q.type === TYPES.SUB && q.optionLabels?.length)
            .map((q) => JSON.stringify(q.optionLabels)),
        ),
      ].map((s) => JSON.parse(s)),
    };
  });

  const sesi = (src.event?.sessions ?? []).map((s) => ({
    nama: s.SessionName,
    jumlahModul: Number(s.SessionModuleCount),
    wajibDikerjakan: Number(s.SessionModuleMandatory),
  }));

  return {
    nama: src.event?.eventName ?? "Paket Tryout",
    sesi,
    modul,
    totalSoal: modul.reduce((a, m) => a + m.jumlah, 0),
    totalMenit: modul.reduce((a, m) => a + m.durasiMenit, 0),
  };
}

/** Ringkasan cetak biru untuk ditampilkan di terminal. */
export function tampilkanCetakBiru(cb) {
  const baris = [];
  baris.push(`\n── Cetak biru satu paket: ${cb.nama} ──\n`);
  for (const s of cb.sesi) {
    baris.push(`  ${s.nama} — ${s.jumlahModul} modul, peserta mengerjakan ${s.wajibDikerjakan}`);
  }
  baris.push("");
  baris.push(
    `  ${"Kategori".padEnd(9)}${"Mata pelajaran".padEnd(27)}${"Soal".padStart(5)}` +
      `${"PG".padStart(5)}${"Majemuk".padStart(9)}${"B/S".padStart(6)}${"Menit".padStart(7)}`,
  );
  baris.push(`  ${"-".repeat(68)}`);
  for (const m of cb.modul) {
    baris.push(
      `  ${m.kategori.padEnd(9)}${m.subject.padEnd(27)}${String(m.jumlah).padStart(5)}` +
        `${String(m.tipe[TYPES.MC]).padStart(5)}${String(m.tipe[TYPES.MA]).padStart(9)}` +
        `${String(m.tipe[TYPES.SUB]).padStart(6)}${String(m.durasiMenit).padStart(7)}`,
    );
  }
  baris.push(`  ${"-".repeat(68)}`);
  const t = cb.modul.reduce(
    (a, m) => ({
      mc: a.mc + m.tipe[TYPES.MC],
      ma: a.ma + m.tipe[TYPES.MA],
      sub: a.sub + m.tipe[TYPES.SUB],
    }),
    { mc: 0, ma: 0, sub: 0 },
  );
  baris.push(
    `  ${"TOTAL".padEnd(36)}${String(cb.totalSoal).padStart(5)}` +
      `${String(t.mc).padStart(5)}${String(t.ma).padStart(9)}${String(t.sub).padStart(6)}` +
      `${String(cb.totalMenit).padStart(7)}`,
  );
  return baris.join("\n");
}

/**
 * Cocokkan cetak biru dengan kemampuan mesin aturan.
 * Mengembalikan, per mata pelajaran dan per tipe, berapa yang bisa diisi mesin
 * aturan dan berapa yang masih perlu jalur model.
 */
export function cakupanMesinAturan(cb, famili) {
  const perMapel = new Map();
  for (const f of famili) {
    const tipe = f.tipeSoal ?? TYPES.MC;
    if (!perMapel.has(f.subject)) perMapel.set(f.subject, new Map());
    const t = perMapel.get(f.subject);
    t.set(tipe, (t.get(tipe) ?? 0) + 1);
  }

  const rinci = cb.modul.map((m) => {
    const punya = perMapel.get(m.subject) ?? new Map();
    const per = {};
    let terisi = 0;
    for (const tipe of [TYPES.MC, TYPES.MA, TYPES.SUB]) {
      const butuh = m.tipe[tipe] ?? 0;
      const adaFamili = (punya.get(tipe) ?? 0) > 0;
      const bisa = adaFamili ? butuh : 0;
      per[tipe] = { butuh, bisa, familiTersedia: punya.get(tipe) ?? 0 };
      terisi += bisa;
    }
    return { ...m, per, terisi, kurang: m.jumlah - terisi };
  });

  return {
    rinci,
    totalTerisi: rinci.reduce((a, r) => a + r.terisi, 0),
    totalKurang: rinci.reduce((a, r) => a + r.kurang, 0),
    totalSoal: cb.totalSoal,
  };
}
