import http from "node:http";
import { dengarkan } from "../lib/serve.mjs";
import { config, ensureDirs } from "../config.mjs";
import { loadSource } from "../lib/source.mjs";
import { JsonlStore } from "../lib/store.mjs";
import { Corpus, buildProfile } from "../lib/similarity.mjs";
import { FAMILI, familiById, generateDariFamili } from "../template/engine.mjs";
import { cetakBiruPaket } from "../lib/cetakbiru.mjs";
import { buatZip, namaBerkasAman } from "../lib/zip.mjs";
import { rencanaUnduhan, CARA_PISAH } from "../lib/unduhan.mjs";
import { susunIsiPaket } from "./paket.mjs";
import { buatDokumenPdf } from "./pdf.mjs";
import { GENERATED_PATH } from "./generate.mjs";
import { STUDIO_HTML } from "./studio-page.mjs";

/**
 * Studio lokal: atur parameter di kiri, lihat hasilnya di kanan, unduh PDF.
 *
 * Hanya berjalan di mesin sendiri — mengikat ke 127.0.0.1 dan tidak dirancang
 * untuk dideploy. Pembuatan soal berjalan di sisi Node, bukan di peramban,
 * karena penyusunan PDF perlu zlib dan pengambilan gambar.
 */

function json(res, kode, data) {
  const body = JSON.stringify(data);
  res.writeHead(kode, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  res.end(body);
}

/**
 * Baca badan permintaan JSON.
 *
 * Tiga hal yang dahulu keliru di sini, dan ketiganya baru terasa pada
 * permintaan besar:
 *
 *  1. Batasnya 20 MB, sedangkan sepuluh paket berisi 3.000 soal beserta
 *     spesifikasi gambarnya berukuran 22,5 MB. Unduhan sepuluh paket —
 *     tepat jumlah yang dituju cetak biru — selalu ditolak.
 *
 *  2. Potongan digabung sebagai UNTAIAN: `raw += c`. Tiap potongan diubah ke
 *     teks sendiri-sendiri, sehingga aksara berbilang bita yang terbelah di
 *     batas potongan menjadi rusak. Pada naskah berisi ₂, ⁻, °, dan – itu
 *     bukan kemungkinan melainkan kepastian, hanya soal ukuran. Potongannya
 *     kini dikumpulkan sebagai bita dan baru disatukan di akhir.
 *
 *  3. Ketika batasnya terlampaui, sambungannya langsung diputus. Peramban
 *     hanya melihat "fetch failed" tanpa sebab. Kini alasannya dikirim lebih
 *     dahulu sebagai jawaban 413 yang terbaca.
 */
function bacaBody(req, res, batas = 64e6) {
  return new Promise((resolve, reject) => {
    const potongan = [];
    let panjang = 0;
    req.on("data", (c) => {
      panjang += c.length;
      if (panjang > batas) {
        const pesan = `Permintaan terlalu besar (lebih dari ${Math.round(batas / 1e6)} MB). Kurangi jumlah paket atau batasi cakupannya.`;
        if (res && !res.headersSent) {
          res.writeHead(413, { "content-type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: false, error: pesan }));
        }
        req.destroy();
        reject(new Error(pesan));
        return;
      }
      potongan.push(c);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(potongan).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

/**
 * Korpus pembanding untuk studio.
 *
 * `sertakanTersimpan` menentukan apakah soal yang pernah dihasilkan perintah
 * CLI ikut dijadikan pembanding.
 *
 * Pada mode cetak biru jawabannya TIDAK. Studio tidak menyimpan hasilnya ke
 * berkas, sehingga membandingkannya dengan simpanan lama hanya menghabiskan
 * persediaan famili tanpa manfaat: pengguna yang pernah menjalankan `paket`
 * akan mendapati studio hanya sanggup menyusun sebagian paket, tanpa sebab yang
 * terlihat di layar. Perbandingan terhadap bank soal asli tetap berjalan penuh,
 * jadi jaminan tidak menjiplak sumber tidak berkurang sedikit pun.
 */
function korpusDasar({ sertakanTersimpan = true } = {}) {
  const korpus = new Corpus();
  try {
    for (const q of loadSource().questions) {
      korpus.add(
        buildProfile({ id: `asli:${q.id}`, slot: q.id, subject: q.subject, text: q.text, choices: q.choices, tables: q.tabel }),
      );
    }
  } catch {
    // Tanpa berkas sumber, studio tetap jalan — hanya pembandingnya lebih sempit.
  }
  if (sertakanTersimpan) {
    for (const g of new JsonlStore(GENERATED_PATH()).readAll()) {
      korpus.add(buildProfile({ id: g.id, slot: g.slot, subject: g.subject, text: g.soal, choices: g.opsi, tables: g.tabel, konteks: g.konteks }));
    }
  }
  return korpus;
}

export async function studio({ port = 5174 } = {}) {
  ensureDirs();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);

    if (url.pathname === "/api/pisah") {
      return json(res, 200, CARA_PISAH);
    }

    if (url.pathname === "/api/famili") {
      return json(
        res,
        200,
        FAMILI.map((f) => ({
          id: f.id,
          subject: f.subject,
          materi: f.materi,
          subMateri: f.subMateri,
          levelKognitif: f.levelKognitif,
          kesulitan: f.kesulitan,
          tipeStimulus: f.tipeStimulus,
        })),
      );
    }

    if (url.pathname === "/api/buat" && req.method === "POST") {
      try {
        const {
          seed = "tka",
          paket = 1,
          perPaket = 12,
          famili = [],
          ikutCetakBiru = false,
        } = await bacaBody(req, res);

        // Mode cetak biru memakai penyusun yang sama dengan perintah `paket`,
        // jadi hasil di layar dan hasil di terminal tidak bisa berbeda.
        if (ikutCetakBiru) {
          const cb = cetakBiruPaket(loadSource());
          const korpus = korpusDasar({ sertakanTersimpan: false });
          const soal = [];
          const kekurangan = [];
          for (let p = 1; p <= Math.min(20, paket); p++) {
            const hasil = susunIsiPaket(cb, { nomorPaket: p, seed, korpus });
            soal.push(...hasil.soal);
            kekurangan.push(...hasil.kekurangan);
          }
          return json(res, 200, {
            ok: true,
            soal,
            kurang: 0,
            laporan: {
              dibuat: soal.length,
              diminta: cb.totalSoal * Math.min(20, paket),
              kekurangan,
            },
          });
        }

        const dipakai = famili.map(familiById).filter(Boolean);
        if (!dipakai.length) return json(res, 200, { ok: false, error: "Tidak ada famili aturan yang dipilih." });

        const korpus = korpusDasar();
        const perFamili = Math.max(1, Math.ceil(perPaket / dipakai.length));
        const soal = [];
        let kurang = 0;

        for (let p = 1; p <= Math.min(20, paket); p++) {
          for (const f of dipakai) {
            const { hasil, cukup } = generateDariFamili(f, perFamili, {
              seed: `${seed}:p${p}`,
              korpus,
              thresholds: config.thresholds,
            });
            if (!cukup) kurang++;
            hasil.forEach((h, i) =>
              soal.push({ ...h, paket: p, nomor: soal.filter((s) => s.paket === p).length + 1 }),
            );
          }
        }
        return json(res, 200, { ok: true, soal, kurang });
      } catch (err) {
        return json(res, 200, { ok: false, error: err.message });
      }
    }

    if (url.pathname === "/api/pdf" && req.method === "POST") {
      try {
        const {
          soal = [],
          isi = "keduanya",
          pisah = "gabung",
          saring = {},
          seed = "",
        } = await bacaBody(req, res);
        if (!soal.length) return json(res, 400, { ok: false, error: "Tidak ada soal." });

        const kelompok = rencanaUnduhan(soal, { pisah, saring });
        if (!kelompok.length) {
          return json(res, 400, {
            ok: false,
            error: "Tidak ada soal yang cocok dengan penyaring yang dipilih.",
          });
        }

        /* Naskah dan berkas lengkap selalu ditulis dari daftar soal yang sama
           dan bernomor sama, supaya guru bisa mencocokkannya halaman per
           halaman. Nilai "kunci" masih diterima demi tautan lama; keduanya
           berarti hal yang sama, yaitu berkas lengkap. */
        const varian = isi === "keduanya" ? [false, true] : [isi === "lengkap" || isi === "kunci"];
        const berkas = [];
        const dasar = `soal${seed ? `-${namaBerkasAman(seed)}` : ""}`;

        for (const k of kelompok) {
          for (const denganKunci of varian) {
            const daftarPaket = [...new Set(k.soal.map((s) => s.paket))];
            const { buf } = await buatDokumenPdf(k.soal, {
              judul: `Paket Soal TKA SMA — ${k.judul}`,
              subjudul: denganKunci
                ? "Soal, kunci jawaban, dan pembahasan"
                : "Naskah soal — tanpa kunci jawaban",
              denganKunci,
              keterangan: [
                `${k.soal.length} soal${daftarPaket.length > 1 ? ` dari ${daftarPaket.length} paket` : ""}.`,
                `Disusun mesin aturan tanpa panggilan API.`,
                seed ? `Seed: ${seed} — paket yang sama dapat dibuat ulang persis.` : null,
                `Dibuat ${new Date().toLocaleString("id-ID")}.`,
              ].filter(Boolean),
              kelompokPerPaket: daftarPaket.length > 1,
            });
            /* Folder di depan nama berkas menjadi folder sungguhan di dalam
               arsip — ZIP memang memakai garis miring sebagai pemisah jenjang,
               tanpa perlu entri direktori tersendiri. */
            const awalan = k.folder ? `${k.folder}/` : `${dasar}-`;
            berkas.push({
              nama: `${awalan}${k.slug}-${denganKunci ? "lengkap" : "naskah"}.pdf`,
              data: buf,
            });
          }
        }

        // Satu berkas dikirim apa adanya; lebih dari satu dibungkus jadi ZIP.
        if (berkas.length === 1) {
          res.writeHead(200, {
            "content-type": "application/pdf",
            "content-length": berkas[0].data.length,
            "content-disposition": `attachment; filename="${berkas[0].nama}"`,
          });
          return res.end(berkas[0].data);
        }

        const zip = buatZip(berkas);
        res.writeHead(200, {
          "content-type": "application/zip",
          "content-length": zip.length,
          "content-disposition": `attachment; filename="${dasar}-${pisah}.zip"`,
          "x-jumlah-berkas": String(berkas.length),
        });
        return res.end(zip);
      } catch (err) {
        return json(res, 500, { ok: false, error: err.message });
      }
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(STUDIO_HTML);
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Tidak ditemukan");
  });

  const alamat = await dengarkan(server, { port });
  if (alamat.bergeser) {
    console.log(`\nPort ${alamat.asal} sedang dipakai proses lain, jadi memakai ${alamat.port}.`);
  }

  console.log(`\nStudio berjalan di  http://localhost:${alamat.port}\n`);
  console.log(`  ${FAMILI.length} famili aturan siap dipakai, tanpa API dan tanpa biaya.`);
  console.log(`  Atur seed dan jumlah paket di panel kiri, tekan Generate, lalu unduh PDF-nya.`);
  console.log(`  Seed yang sama selalu menghasilkan paket yang sama persis.`);
  console.log(`\n  Hanya mendengarkan di 127.0.0.1 — tidak dapat diakses dari luar mesin ini.`);
  console.log(`\nTekan Ctrl+C untuk berhenti.`);

  await new Promise(() => {});
}
