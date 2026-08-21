import {
  batangBanding, piktogramBaris, lingkaranBagian, angkaInggris,
} from "../../gambar/infografik.mjs";

/**
 * Reading passage templates in English.
 *
 * Same design as `bacaan-id.mjs`: each template produces a passage of roughly
 * 250 words, matching the source tryout whose English passages run 143 to 375
 * words. Every figure the questions ask about comes from a parameter, so
 * explicit-detail keys can be proven by reading the passage again.
 *
 * Numbers are written with English conventions here — a comma for thousands and
 * a period for decimals — because the passage itself is in English. Mixing
 * Indonesian number formatting into an English passage would look like a
 * typesetting error to any student who reads carefully.
 */

/** 1234567 → "1,234,567" */
function angkaEn(n) {
  return Number(n).toLocaleString("en-US");
}

/* Grafik penyertanya memakai pemformat Inggris pula, supaya satu halaman tidak
   memuat "36,000" pada bacaannya dan "36.000" pada gambarnya. */

/**
 * Build a passage from a template and its parameters.
 *
 * `ragamGambar` picks which chart accompanies the passage. Each template offers
 * two, so passages built from the same template do not always carry the same
 * figure — a small gain in variety on the most repetitive part of the engine.
 */
export function buildPassage(t, p, ragamGambar = 0) {
  return {
    judul: t.judul(p),
    teks: t.paragraf(p).join("\n\n"),
    idePokok: t.idePokok,
    simpulan: t.simpulan,
    kata: t.kata,
    fakta: t.fakta(p),
    /* The figure carries the SAME numbers the passage states. A chart quoting
       different numbers would make two answers defensible at once. */
    gambar: t.infografik ? t.infografik(p, ragamGambar) : null,
    bacaGambar: t.bacaGambar ? t.bacaGambar(p) : null,
  };
}

const KOTA = [
  "Semarang", "Makassar", "Balikpapan", "Pontianak", "Manado",
  "Padang", "Kupang", "Ambon", "Palu", "Jayapura", "Mataram", "Bengkulu",
];

/* ── Template 1: a city rethinks its transport ───────────────────────────── */
const TEMPLATE_TRANSPORT = {
  id: "transport",
  judul: (p) => `How ${p.kota} Rebuilt Its Bus Network`,
  idePokok:
    "A public transport system attracts riders when its services are frequent and reliable, not merely when more vehicles are added to the fleet.",
  simpulan:
    "Ridership grew mainly because waiting times fell, which mattered more to passengers than the size of the fleet.",
  kata: [
    {
      kata: "reliable",
      /* Panjang kunci dan distraktor dijaga setara. Kunci yang jauh lebih
         panjang membocorkan jawaban tanpa siswa perlu memahami katanya. */
      makna: "able to be trusted to behave as expected",
      salah: [
        "able to travel at a very high speed",
        "available at a price lower than its rivals",
        "designed to look modern and attractive",
        "operated by a company owned by the state",
      ],
    },
    {
      kata: "frequency",
      makna: "how often something happens within a given period of time",
      salah: [
        "how far a vehicle can travel on one tank of fuel",
        "how many passengers a vehicle can carry at once",
        "how much a passenger has to pay for one journey",
        "how long a vehicle lasts before it must be replaced",
      ],
    },
  ],
  paragraf: (p) => [
    `For years, the buses of ${p.kota} carried far fewer passengers than the city had hoped. ` +
      `In ${p.tahunAwal}, the network operated ${angkaEn(p.busAwal)} buses across ${p.rute} routes, ` +
      `yet only ${angkaEn(p.penumpangAwal)} passengers used them on an average weekday. ` +
      `Officials at first blamed the size of the fleet and asked for money to buy more vehicles. ` +
      `A survey of ${angkaEn(p.responden)} residents, however, pointed somewhere else entirely. ` +
      `The complaint people raised most often was not crowding. It was waiting.`,

    `The survey found that a passenger waited ${p.tungguAwal} minutes on average, and that the wait was unpredictable. ` +
      `A bus might come after five minutes or after forty, and nobody could tell which. ` +
      `Faced with that uncertainty, most residents simply used a motorcycle instead. ` +
      `Rather than expanding the fleet, the transport agency changed how the existing buses were used. ` +
      `Vehicles were moved from quiet routes to busy ones, schedules were published at every stop, ` +
      `and ${p.jalurKhusus} kilometres of bus lane were marked so that buses no longer sat in the same traffic as cars.`,

    `By ${p.tahunAkhir}, the average wait had fallen to ${p.tungguAkhir} minutes. ` +
      `Daily ridership rose to ${angkaEn(p.penumpangAkhir)} passengers, more than ${p.kaliLipat} times the earlier figure. ` +
      `The fleet itself had grown only slightly, to ${angkaEn(p.busAkhir)} buses. ` +
      `In other words, the city carried far more people using very nearly the same vehicles it had owned all along. ` +
      `The lesson drawn by the agency was blunt: passengers do not count buses, they count minutes. ` +
      `A service that arrives when it promises will be used, even if the fleet behind it is modest.`,
  ],
  fakta: (p) => [
    {
      tanya: `According to the passage, how many buses did the network operate in ${p.tahunAwal}?`,
      jawab: `${angkaEn(p.busAwal)} buses`,
      salah: [
        `${angkaEn(p.busAkhir)} buses`,
        `${angkaEn(p.rute)} buses`,
        `${angkaEn(p.busAwal * 2)} buses`,
        `${angkaEn(p.responden)} buses`,
      ],
    },
    {
      tanya: `How long did a passenger wait on average in ${p.tahunAwal}?`,
      jawab: `${p.tungguAwal} minutes`,
      salah: [
        `${p.tungguAkhir} minutes`,
        `${p.tungguAwal + 10} minutes`,
        `${p.jalurKhusus} minutes`,
        `${p.rute} minutes`,
      ],
    },
    {
      tanya: `How many kilometres of bus lane were marked?`,
      jawab: `${p.jalurKhusus} kilometres`,
      salah: [
        `${p.jalurKhusus * 2} kilometres`,
        `${p.rute} kilometres`,
        `${p.tungguAwal} kilometres`,
        `${p.jalurKhusus + 15} kilometres`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `In ${p.tahunAwal}, an average of ${angkaEn(p.penumpangAwal)} passengers used the buses on a weekday.`,
      `The survey covered ${angkaEn(p.responden)} residents of ${p.kota}.`,
      `The average wait fell from ${p.tungguAwal} minutes to ${p.tungguAkhir} minutes.`,
      `By ${p.tahunAkhir}, the fleet had grown to ${angkaEn(p.busAkhir)} buses.`,
    ],
    salah: [
      `In ${p.tahunAwal}, an average of ${angkaEn(p.penumpangAkhir)} passengers used the buses on a weekday.`,
      `Ridership rose mainly because the city bought a much larger fleet.`,
      `The survey found that crowding was the complaint people raised most often.`,
      `The transport agency decided to close its quiet routes entirely.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? batangBanding({
          judul: `Average waiting time on ${p.kota} bus routes`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [{ nama: "Waiting time", nilai: [p.tungguAwal, p.tungguAkhir] }],
          labelY: "minutes",
          formatAngka: angkaInggris,
        })
      : batangBanding({
          judul: `Buses and weekday passengers in ${p.kota}`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [
            { nama: "Buses in service", nilai: [p.busAwal, p.busAkhir] },
            { nama: "Weekday passengers", nilai: [p.penumpangAwal, p.penumpangAkhir] },
          ],
          labelY: "count",
          formatAngka: angkaInggris,
        }),

  bacaGambar: (p) => ({
    tanya: `According to the chart, how many times greater was the weekday ridership in ${p.tahunAkhir} than in ${p.tahunAwal}?`,
    jawab: `${p.kaliLipat} times greater`,
    salah: [
      { teks: `${p.kaliLipat + 1} times greater`, alasan: "Incorrect. The difference has been counted as one extra multiple. A multiple comes from dividing, not from dividing and then adding one." },
      { teks: `${angkaEn(p.penumpangAkhir - p.penumpangAwal)} times greater`, alasan: "Incorrect. That figure is the DIFFERENCE in passengers, not how many times greater the later figure is." },
      { teks: `2 times greater`, alasan: "Incorrect. That is roughly the growth of the bus fleet — the shorter pair of bars — not the growth of ridership." },
      { teks: `${p.kaliLipat * 2} times greater`, alasan: "Incorrect. The ratio has been doubled. Read the two passenger bars and divide the later one by the earlier one exactly once." },
    ],
    jalan: [
      `Read the passenger bar for ${p.tahunAwal}: ${angkaEn(p.penumpangAwal)}.`,
      `Read the passenger bar for ${p.tahunAkhir}: ${angkaEn(p.penumpangAkhir)}.`,
      `Divide: $${angkaEn(p.penumpangAkhir)} : ${angkaEn(p.penumpangAwal)} = ${p.kaliLipat}$.`,
    ],
  }),
};

/* ── Template 2: a school library changes its habits ─────────────────────── */
const TEMPLATE_SCHOOL = {
  id: "school",
  judul: (p) => `Twenty Minutes That Changed a School in ${p.kota}`,
  idePokok:
    "A short reading session held every day can build a lasting habit more effectively than occasional events that demand much more effort.",
  simpulan:
    "Borrowing rose because reading became part of the daily timetable, not because the school spent more on books.",
  kata: [
    {
      kata: "consistent",
      makna: "happening in the same way each time, without unexplained gaps",
      salah: [
        "happening only when there is enough money available",
        "carried out by a large number of people at once",
        "arranged in order from the easiest to the most difficult",
        "planned carefully long before it is put into practice",
      ],
    },
    {
      kata: "voluntary",
      makna: "done by choice rather than because someone requires it",
      salah: [
        "done quickly and without much thought",
        "done in return for a payment or a prize",
        "done under the supervision of a teacher",
        "done together with a partner rather than alone",
      ],
    },
  ],
  paragraf: (p) => [
    `A secondary school in ${p.kota} spent several years trying to persuade its students to read more. ` +
      `Its library held ${angkaEn(p.bukuAwal)} titles in ${p.tahunAwal}, a respectable collection for a school of ${angkaEn(p.siswa)} students. ` +
      `Even so, only ${angkaEn(p.pinjamAwal)} books were borrowed in the whole of that year. ` +
      `The school had organised book fairs, reading competitions, and visits from writers. ` +
      `Each event drew a crowd, and each was followed by weeks in which the library stood almost empty again.`,

    `In ${p.tahunProgram} the school tried something far less ambitious. ` +
      `Every school day would begin with ${p.menit} minutes of silent reading, for every class, without exception. ` +
      `Students could read whatever they liked; no report was required and no marks were given. ` +
      `Teachers read as well, at their own desks, in full view of the class. ` +
      `The only rule was that the ${p.menit} minutes were never to be used for anything else, ` +
      `not even for finishing homework or making announcements. ` +
      `Books were moved out of the library and onto shelves in each of the ${p.kelas} classrooms so that nobody had to walk anywhere to find one.`,

    `The change was gradual and then unmistakable. By ${p.tahunAkhir}, students borrowed ${angkaEn(p.pinjamAkhir)} books in a year. ` +
      `The collection itself had grown only to ${angkaEn(p.bukuAkhir)} titles, a far smaller increase than the rise in borrowing. ` +
      `Teachers noticed something they had not expected: the students who read most were often those who had ignored every earlier event. ` +
      `Reading had stopped being an occasion and had become an ordinary part of the day. ` +
      `As one teacher put it, the school had finally stopped asking students to be enthusiastic and had simply given them the time.`,
  ],
  fakta: (p) => [
    {
      tanya: `How many books were borrowed in ${p.tahunAwal}?`,
      jawab: `${angkaEn(p.pinjamAwal)} books`,
      salah: [
        `${angkaEn(p.pinjamAkhir)} books`,
        `${angkaEn(p.bukuAwal)} books`,
        `${angkaEn(p.siswa)} books`,
        `${angkaEn(p.pinjamAwal * 2)} books`,
      ],
    },
    {
      tanya: `How many minutes of silent reading began each school day?`,
      jawab: `${p.menit} minutes`,
      salah: [
        `${p.menit + 15} minutes`,
        `${p.kelas} minutes`,
        `${p.menit * 2} minutes`,
        `${p.tahunAkhir - p.tahunAwal} minutes`,
      ],
    },
    {
      tanya: `How many classrooms received their own shelves of books?`,
      jawab: `${p.kelas} classrooms`,
      salah: [
        `${p.kelas * 2} classrooms`,
        `${p.menit} classrooms`,
        `${angkaEn(p.siswa)} classrooms`,
        `${p.kelas + 8} classrooms`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `The library held ${angkaEn(p.bukuAwal)} titles in ${p.tahunAwal}.`,
      `The silent reading session lasted ${p.menit} minutes every school day.`,
      `Books were placed on shelves in each of the ${p.kelas} classrooms.`,
      `By ${p.tahunAkhir}, students borrowed ${angkaEn(p.pinjamAkhir)} books in a year.`,
    ],
    salah: [
      `The library held ${angkaEn(p.bukuAkhir)} titles in ${p.tahunAwal}.`,
      `Students were required to write a report on every book they read.`,
      `Borrowing rose because the school bought many times more books.`,
      `The reading session was held only once a week.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? piktogramBaris({
          judul: `Books borrowed from the ${p.kota} school library`,
          baris: [
            { label: String(p.tahunAwal), nilai: p.pinjamAwal },
            { label: String(p.tahunAkhir), nilai: p.pinjamAkhir },
          ],
          perLambang: Math.max(50, Math.round(p.pinjamAkhir / 8 / 50) * 50),
          jenis: "buku",
          keterangan: `One symbol represents ${angkaEn(Math.max(50, Math.round(p.pinjamAkhir / 8 / 50) * 50))} loans`,
          formatAngka: angkaInggris,
        })
      : batangBanding({
          judul: `Titles held and books borrowed, ${p.kota} school library`,
          kategori: [String(p.tahunAwal), String(p.tahunAkhir)],
          seri: [
            { nama: "Titles held", nilai: [p.bukuAwal, p.bukuAkhir] },
            { nama: "Books borrowed", nilai: [p.pinjamAwal, p.pinjamAkhir] },
          ],
          labelY: "count",
          formatAngka: angkaInggris,
        }),

  bacaGambar: (p) => ({
    tanya: `According to the chart, how many more books were borrowed in ${p.tahunAkhir} than in ${p.tahunAwal}?`,
    jawab: `${angkaEn(p.pinjamAkhir - p.pinjamAwal)} books`,
    salah: [
      { teks: `${angkaEn(p.pinjamAkhir)} books`, alasan: "Incorrect. That is the height of the later borrowing bar, not the difference between the two." },
      { teks: `${angkaEn(p.bukuAkhir - p.bukuAwal)} books`, alasan: "Incorrect. That is the growth in TITLES HELD — the other pair of bars. The passage turns on how differently those two grew." },
      { teks: `${angkaEn(p.pinjamAwal)} books`, alasan: "Incorrect. That is the height of the earlier borrowing bar, which is the starting point rather than the increase." },
      { teks: `${angkaEn(p.pinjamAkhir + p.pinjamAwal)} books`, alasan: "Incorrect. The two bars have been added together. Adding two years of borrowing answers a different question entirely." },
    ],
    jalan: [
      `Read the borrowing bar for ${p.tahunAwal}: ${angkaEn(p.pinjamAwal)}.`,
      `Read the borrowing bar for ${p.tahunAkhir}: ${angkaEn(p.pinjamAkhir)}.`,
      `Subtract: $${angkaEn(p.pinjamAkhir)} - ${angkaEn(p.pinjamAwal)} = ${angkaEn(p.pinjamAkhir - p.pinjamAwal)}$.`,
    ],
  }),
};

/* ── Template 3: a market moves online ───────────────────────────────────── */
const TEMPLATE_MARKET = {
  id: "market",
  judul: (p) => `Small Sellers of ${p.kota} Find New Buyers`,
  idePokok:
    "Small traders benefit from online selling only when they are also taught to handle packing, pricing, and delivery, not when they are merely registered on a platform.",
  simpulan:
    "Sales grew for those who completed the training, while sellers who were only registered saw little change.",
  kata: [
    {
      kata: "registered",
      makna: "recorded on an official list in order to take part",
      salah: [
        "given money in order to start a new business",
        "given permission to travel to another region",
        "trained until able to work without any help",
        "chosen from a group after a difficult test",
      ],
    },
    {
      kata: "substantial",
      makna: "large enough to be important or worth noticing",
      salah: [
        "existing only for a short period of time",
        "shared equally among several different people",
        "difficult to measure with any accuracy",
        "produced without using any modern machinery",
      ],
    },
  ],
  paragraf: (p) => [
    `When a regional programme began signing up small traders in ${p.kota} to sell online, the early numbers looked encouraging. ` +
      `Within the first year, ${angkaEn(p.terdaftar)} sellers had been registered, far beyond the target of ${angkaEn(p.target)}. ` +
      `Officials announced the figure with some pride. ` +
      /* "…only 1,200 sellers had ever made a sale", bukan "only 1,200 of those
         sellers". Kunci soal detailnya berbunyi "1,200 sellers", dan dengan
         sisipan "of those" di tengahnya kunci itu tidak dapat ditelusuri ke
         kalimat mana pun di dalam bacaan. */
      `A follow-up study carried out in ${p.tahunStudi}, however, found that only ${angkaEn(p.aktif)} sellers had ever made a sale. ` +
      `The rest had accounts that sat untouched.`,

    `Researchers who visited the traders found the reasons to be practical rather than technical. ` +
      `Sellers knew how to upload a photograph, but not how to price a parcel once postage was added. ` +
      `Goods arrived damaged because they had been wrapped as they would be for a customer standing at the stall. ` +
      `Buyers who asked a question in the evening received no answer until the following afternoon, and by then had bought elsewhere. ` +
      `None of these were problems of technology, and none were addressed by registration alone.`,

    /* Ditulis "lasting N weeks", bukan "an N-week course", agar teks jawabannya
       tertulis apa adanya di dalam bacaan. Bentuk bertanda hubung memaksa siswa
       mencocokkan "12-week" dengan pilihan "12 weeks" — perbedaan yang tidak
       ada kaitannya dengan kemampuan membaca yang sedang diuji. */
    `The programme was redesigned around a course lasting ${p.minggu} weeks, covering packing, pricing, and replying to buyers. ` +
      `Of the sellers who completed it, ${angkaEn(p.lulus)} were still trading a year later, ` +
      `and their average monthly sales reached ${angkaEn(p.penjualan)} thousand rupiah. ` +
      `Sellers who had only been registered, without the course, showed almost no change at all. ` +
      `The study concluded with a warning that has since been quoted often: counting registrations measures effort, not results. ` +
      `What changed the traders' incomes was not the account, but what they learned to do with it.`,
  ],
  fakta: (p) => [
    {
      tanya: `How many sellers were registered in the first year?`,
      jawab: `${angkaEn(p.terdaftar)} sellers`,
      salah: [
        `${angkaEn(p.target)} sellers`,
        `${angkaEn(p.aktif)} sellers`,
        `${angkaEn(p.lulus)} sellers`,
        `${angkaEn(p.terdaftar * 2)} sellers`,
      ],
    },
    {
      tanya: `How many of the registered sellers had made a sale by ${p.tahunStudi}?`,
      jawab: `${angkaEn(p.aktif)} sellers`,
      salah: [
        `${angkaEn(p.terdaftar)} sellers`,
        `${angkaEn(p.target)} sellers`,
        `${angkaEn(p.lulus)} sellers`,
        `${angkaEn(p.aktif * 3)} sellers`,
      ],
    },
    {
      tanya: `How long was the redesigned course?`,
      jawab: `${p.minggu} weeks`,
      salah: [
        `${p.minggu + 6} weeks`,
        `${p.minggu * 2} weeks`,
        `${p.tahunStudi - p.tahunAwal} weeks`,
        `${p.minggu + 2} weeks`,
      ],
    },
  ],
  pernyataan: (p) => ({
    benar: [
      `The programme registered ${angkaEn(p.terdaftar)} sellers in its first year.`,
      `The original target was ${angkaEn(p.target)} sellers.`,
      `The redesigned course lasted ${p.minggu} weeks.`,
      `Sellers who completed the course reached average monthly sales of ${angkaEn(p.penjualan)} thousand rupiah.`,
    ],
    salah: [
      `Every registered seller had made at least one sale by ${p.tahunStudi}.`,
      `The main difficulty the sellers faced was a lack of internet access.`,
      `Sellers who were only registered saw the same growth as those who were trained.`,
      `The programme registered ${angkaEn(p.aktif)} sellers in its first year.`,
    ],
  }),

  infografik: (p, ragam) =>
    ragam === 1
      ? lingkaranBagian({
          judul: `Registered sellers in ${p.kota}, ${p.tahunStudi}`,
          bagian: [
            { nama: "Made at least one sale", nilai: p.aktif },
            { nama: "Never made a sale", nilai: p.terdaftar - p.aktif },
          ],
        })
      : batangBanding({
          judul: `Sellers registered and sellers actually selling in ${p.kota}`,
          kategori: ["Registered", "Selling"],
          seri: [{ nama: "Sellers", nilai: [p.terdaftar, p.aktif] }],
          labelY: "sellers",
          formatAngka: angkaInggris,
        }),

  bacaGambar: (p) => ({
    tanya: `According to the chart, how many registered sellers had never made a single sale?`,
    jawab: `${angkaEn(p.terdaftar - p.aktif)} sellers`,
    salah: [
      { teks: `${angkaEn(p.aktif)} sellers`, alasan: "Incorrect. That is the shorter bar — the sellers who DID sell. The question asks for the rest." },
      { teks: `${angkaEn(p.terdaftar)} sellers`, alasan: "Incorrect. That is every registered seller, including those who did sell." },
      { teks: `${angkaEn(p.terdaftar + p.aktif)} sellers`, alasan: "Incorrect. The two bars have been added, but the selling group is part of the registered group, not separate from it." },
      { teks: `${angkaEn(p.target)} sellers`, alasan: "Incorrect. That is the programme's target, which does not appear on this chart at all." },
    ],
    jalan: [
      `Read the "Registered" bar: ${angkaEn(p.terdaftar)} sellers.`,
      `Read the "Selling" bar: ${angkaEn(p.aktif)} sellers.`,
      `Subtract: $${angkaEn(p.terdaftar)} - ${angkaEn(p.aktif)} = ${angkaEn(p.terdaftar - p.aktif)}$.`,
    ],
  }),
};

export const TEMPLAT_BACAAN_EN = [TEMPLATE_TRANSPORT, TEMPLATE_SCHOOL, TEMPLATE_MARKET];

/** Draw parameters for an English passage template. */
export function parameterPassage(rng, templat) {
  const tahunAwal = rng.int(2012, 2019);
  const tahunAkhir = tahunAwal + rng.int(3, 6);
  const kota = rng.pick(KOTA);
  const dasar = { tahunAwal, tahunAkhir, kota };

  if (templat.id === "transport") {
    const penumpangAwal = rng.kelipatan(8_000, 60_000, 1_000);
    const kaliLipat = rng.pick([2, 3, 4, 5]);
    const busAwal = rng.kelipatan(60, 400, 10);
    const tungguAwal = rng.pick([18, 22, 25, 28, 32, 35]);
    return {
      ...dasar,
      busAwal,
      busAkhir: busAwal + rng.kelipatan(10, 60, 10),
      rute: rng.int(8, 40),
      penumpangAwal,
      penumpangAkhir: penumpangAwal * kaliLipat,
      kaliLipat,
      responden: rng.kelipatan(600, 5_000, 100),
      tungguAwal,
      tungguAkhir: rng.pick([5, 6, 7, 8, 9, 10]),
      jalurKhusus: rng.int(6, 45),
    };
  }

  if (templat.id === "school") {
    const pinjamAwal = rng.kelipatan(300, 3_000, 50);
    return {
      ...dasar,
      tahunProgram: tahunAwal + rng.int(1, 2),
      bukuAwal: rng.kelipatan(3_000, 15_000, 500),
      bukuAkhir: 0, // diisi di bawah
      siswa: rng.kelipatan(400, 1_400, 50),
      pinjamAwal,
      pinjamAkhir: pinjamAwal * rng.pick([4, 5, 6, 8, 10]),
      menit: rng.pick([10, 15, 20, 25, 30]),
      kelas: rng.int(12, 42),
    };
  }

  if (templat.id === "market") {
    const terdaftar = rng.kelipatan(3_000, 25_000, 500);
    const aktif = Math.round(terdaftar * rng.pick([0.1, 0.15, 0.2, 0.25]));
    return {
      ...dasar,
      terdaftar,
      target: rng.kelipatan(1_000, 8_000, 500),
      aktif,
      tahunStudi: tahunAwal + rng.int(1, 3),
      minggu: rng.pick([4, 6, 8, 10, 12]),
      lulus: rng.kelipatan(400, 4_000, 100),
      penjualan: rng.kelipatan(900, 9_000, 100),
    };
  }
  return null;
}

/* Kolom `bukuAkhir` bergantung pada `bukuAwal`, jadi diisi setelah keduanya
   diketahui — menuliskannya di dalam objek yang sama akan membacanya sebelum
   ada nilainya. */
export function lengkapiParameter(templat, p) {
  if (!p) return null;
  if (templat.id === "school") {
    return { ...p, bukuAkhir: p.bukuAwal + Math.round(p.bukuAwal * 0.15) };
  }
  return p;
}
