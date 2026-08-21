# soal-engine

Mesin untuk mengisi kunci jawaban dan pembahasan pada 300 soal hasil scrape
**Tryout TKA SMA PREMIS 2026 #01**, lalu menyusun ulang sampai 10 paket soal baru
yang setara tetapi tidak menjiplak bank soal aslinya.

Dibangun untuk tiga pertanyaan yang berbeda:

1. Kunci jawaban dan pembahasannya belum ada — buatkan.
2. Apakah pembahasan buatan AI benar-benar lebih baik daripada buatan tim akademik — ukur.
3. Bisakah 300 soal ini menjadi 10 paket tanpa jatuh jadi duplikat — buktikan.

---

## Mulai cepat

```bash
cd soal-engine
npm install
cp .env.example .env      # isi ANTHROPIC_API_KEY bila ada; tanpa itu jalur manual dipakai
node src/cli.mjs status
```

Cek dulu perkiraan biayanya sebelum jalan penuh:

```bash
node src/cli.mjs biaya
```

### Dengan API key (otomatis)

```bash
node src/cli.mjs solve                       # 300 soal → kunci + pembahasan + kisi-kisi
node src/cli.mjs generate --packages 10      # 300 kisi-kisi × 10 → 3.000 soal baru
node src/cli.mjs verify                      # pemeriksaan duplikasi & mutu menyeluruh
node src/cli.mjs export                      # xlsx / csv / json / html siap pakai
node src/cli.mjs review                      # peninjau web di http://localhost:5173
```

Coba skala kecil dulu untuk mengukur mutu dan biaya nyata:

```bash
node src/cli.mjs solve --limit 10
node src/cli.mjs generate --slots 5 --packages 2
```

### Tanpa API key (jalur manual)

Jalur manual memakai **prompt yang sama persis** dengan jalur API, jadi hasilnya
setara — yang berbeda hanya cara menjalankannya.

```bash
node src/cli.mjs solve --manual      # menulis berkas prompt ke data/manual/solve/
```

1. Buka satu berkas `.md`, salin seluruh isinya.
2. Tempel ke Claude.ai (pilih model Opus), kirim.
   Bila berkas memuat daftar tautan gambar di bagian bawah, unduh gambarnya dan
   lampirkan ke percakapan sebelum mengirim.
3. Salin balasan Claude ke berkas baru mana pun di `data/manual/inbox/`.
   Menyalin seluruh balasan apa adanya sudah cukup — blok JSON-nya dicari sendiri.
4. `node src/cli.mjs import`

Nama berkas di inbox bebas: pencocokan memakai field `id` (tahap solve) atau
`slot` + `paket` (tahap generate), bukan nama berkas.

**Soal skala.** Tahap solve = 60 kali salin-tempel; itu wajar dikerjakan beberapa
sesi. Tahap generate 10 paket penuh = sekitar 600 kali salin-tempel, yang tidak
realistis dikerjakan tangan. Untuk jalur manual, kerjakan solve lebih dulu
(hasilnya sudah bernilai sendiri), lalu 1–2 paket sebagai pilot.

---

## Perintah

| Perintah | Kegunaan |
|---|---|
| `status` | Ringkasan data sumber dan kemajuan pekerjaan |
| `biaya` | Perkiraan biaya sebelum menjalankan pekerjaan penuh |
| `solve` | Kunci jawaban + pembahasan + kisi-kisi untuk soal asli |
| `generate` | Susun paket soal baru dari kisi-kisi hasil solve |
| `paket` | Susun paket utuh 300 soal / 11 mapel sesuai cetak biru tryout asli |
| `import` | Masukkan hasil jalur manual dari `data/manual/inbox/` |
| `verify` | Duplikasi menyeluruh, validasi butir, mutu tiap paket |
| `export` | Tulis `.xlsx`, `.csv`, `.json`, `.html` ke `out/` |
| `review` | Peninjau web lokal untuk mengadu pembahasan |

Opsi yang sering dipakai: `--manual`, `--subject Fisika`, `--limit 10`,
`--slots 25`, `--packages 2`, `--force`. Lihat `node src/cli.mjs help`.

Semua perintah **bisa disambung**. Kalau proses putus di tengah, jalankan lagi
perintah yang sama — yang sudah selesai otomatis dilewati.

---

## Dua mesin generate

Tidak semua soal butuh model bahasa. Bank soal ini terbelah cukup tajam:

| Kelompok | Ciri | Mesin |
|---|---|---|
| Matematika (25), Matematika Tingkat Lanjut (25), Fisika (25), Kimia (25), Biologi (30), Ekonomi (30), Geografi (30) | soalnya bisa dirumuskan: hitungan, genetika kuantitatif, skala peta | **aturan** — tanpa API |
| Bahasa Indonesia (25), Bahasa Inggris (25) | stimulus bacaan 270 kata | model bahasa |
| Sejarah (30), Sosiologi (30) | berbasis pengetahuan dunia nyata | model bahasa |

Biologi dan Geografi masuk kelompok pertama karena bagian yang diujikan memang
berangka — persilangan Mendel, Hardy-Weinberg, skala peta, kemiringan lereng,
kepadatan penduduk. Bagian yang menuntut hafalan struktur organ atau persebaran
wilayah nyata tidak dibuat mesin aturan.

```bash
node src/cli.mjs famili                                   # daftar famili aturan
node src/cli.mjs generate --mesin template --packages 10  # tanpa API, tanpa biaya
```

30 famili aturan menghasilkan **190 soal per paket** — 950 soal untuk 5 paket
dalam 1 detik seharga US$0,00.

**Kenapa ini bukan sekadar versi murah.** Aturan yang menyusun soal juga yang
menghitung jawabannya, jadi kuncinya benar menurut konstruksi — tidak perlu
diverifikasi. Distraktornya pun ditulis sebagai salah hitung tertentu, sehingga
pembahasannya bisa menyebut kekeliruannya dengan tepat, bukan menulis "kurang
tepat". Seluruh paket juga dapat dibuat ulang persis sama dari seed-nya bila
suatu saat perlu diaudit.

Klaim itu bisa diperiksa sendiri:

```bash
node tools/uji-famili.mjs
```

Penguji ini membaca angka dari teks soal yang jadi — persis yang dilihat siswa —
lalu menurunkan jawabannya sendiri dengan rumus yang ditulis di berkas terpisah
(`tools/pemeriksa-mapel.mjs`). Hasil terakhir:

```
2422/2422  kunci TERBUKTI benar lewat perhitungan ulang yang berdiri sendiri
 796/796   kunci TERTELUSUR ke data kurasi dan ke bacaannya
  13       jangkar fakta cocok dengan data kurasi
```

Sebagian kunci dibuktikan bukan dari parameter famili, melainkan dari GAMBARNYA:
tinggi batang, arah panah, dan label yang tertulis pada diagram dibaca ulang
lalu dihitung kembali — jalur yang sama dengan yang ditempuh siswa.

### Mutu gambar

Gambar punya pengujinya sendiri, sebab bentuk yang salah tetap menghasilkan
gambar — hanya gambar yang jelek:

Gambar tidak berhenti pada batang soal. Setiap butir baru juga mendapat
**visual pembahasan otomatis**:

- bila soal sudah memakai diagram, diagram itu disalin ke pembahasan lalu
  diberi panel jawaban dan kesimpulan;
- bila soal tidak memakai gambar, tiga langkah utamanya disusun menjadi bagan
  alur dengan kotak hasil akhir;
- famili yang memerlukan anotasi khusus dapat mengisi `gambarPembahasan`
  sendiri; isian ini otomatis menggantikan visual generik.

Spesifikasinya tetap vektor. Studio menampilkannya sebagai SVG, sedangkan PDF
menggambarnya langsung dengan operator vektor, sehingga gambar tetap tajam dan
tidak memerlukan layanan gambar eksternal. Kolom JSON diagram ikut tersedia di
CSV/XLSX agar pipeline lain dapat merendernya kembali.

```bash
node tools/uji-gambar.mjs
```

Diperiksa dua lapis. Lapis pertama: satu gambar per diagram, dari parameter
contohnya. Lapis kedua — yang penting — puluhan gambar per famili dengan angka
yang berbeda-beda, karena cacat gambar sering hanya muncul pada sebagian nilai.
Waktu penguji ini pertama kali dijalankan, contoh galerinya bersih seluruhnya
tetapi diagram sungguhannya memuat 44 label terpotong; satu famili bahkan
rusak pada SEMUA gambarnya dan lolos hanya karena label contohnya kebetulan
pendek.

Sembilan hal dinilai, dikelompokkan menurut apa yang dijaganya:

| | Yang diperiksa |
|---|---|
| **Rapi** | unsur keluar kanvas, label bertindih, tulisan tertimpa garis tanpa alas, tulisan meluber dari kotaknya |
| **Terbaca** | huruf terlalu kecil sesudah diskala ke ukuran cetak, arsiran terlalu rapat sehingga menyatu jadi blok kelabu |
| **Utuh** | bentuk berukuran nol, panah lebih pendek daripada kepalanya sendiri, unsur kembar bertumpuk |

Pemeriksaan "tulisan tertimpa garis" sendiri menemukan 133 cacat pada saat
ditambahkan — seluruhnya nyata, dan seluruhnya tak terlihat pada contoh
galeri. Hasil terakhir: 1.605 gambar, 0 galat, 0 peringatan.

### Melihat bentuknya

Pemeriksa di atas menilai ANGKA. Ia tidak dapat menyimpulkan apakah bentuknya
masuk akal — sebuah bagan bisa lolos seluruh pemeriksaan sambil menggambar
ketupat yang tidak dimaksudkan siapa pun, atau mata panah yang melayang lepas
dari jalurnya. Untuk itu diagramnya dirasterkan menjadi PNG:

```bash
node tools/pratinjau-gambar.mjs
```

Hasilnya masuk ke `out/pratinjau/`, satu berkas per diagram beserta lembar
contoh berisi enam diagram sekaligus. Tulisan digambar sebagai batang selebar
tulisan sebenarnya — yang diperiksa mata adalah bentuk dan tata letaknya,
sedangkan isi tulisannya sudah diperiksa sebagai teks.

Peninjauan pertama dengan alat ini menemukan tujuh cacat bentuk yang lolos
seluruh pemeriksaan angka, termasuk bidang koordinat bersumbu empat, tali
katrol yang menggantung tanpa menyentuh sistemnya, dan jaring makanan yang
menempatkan pemangsa sejajar dengan mangsanya.

Selain itu galeri SVG tetap tersedia lewat `node src/cli.mjs galeri`.

### Pangkat dan indeks pada naskah cetak

Rumus ditulis famili sebagai LaTeX (`$10^{-3}$`, `H₂O₂`), lalu diterjemahkan
untuk PDF. Penyusun PDF **menyusun** pangkat dan indeksnya — hurufnya
diperkecil menjadi 0,68 kali lalu digeser dari garis alas memakai operator
`Ts` — bukan menukarnya dengan glif yang kebetulan ada di font.

Perbedaannya nyata. WinAnsiEncoding memuat `²` dan `³` tetapi tidak memuat
`⁻` maupun satu pun angka indeks, sehingga cara lama menghasilkan campuran
yang paling buruk: `10⁻³` tercetak `10^-³` karena minusnya diganti sedangkan
angka tiganya tidak, dan `H₂O₂` tercetak `H_2O_2`. Rumus kimia dan pangkat
negatif — dua hal yang paling sering muncul — justru yang paling rusak.

Perintah `verify` sekarang memeriksa bentuk tulisan yang akan benar-benar
tercetak: notasi setengah jadi yang lolos ke naskah, aksara tanpa padanan
cetak, dan bilangan berekor pecahan biner seperti `0,6000000000000001`.

Kedua angka itu **tidak dijumlahkan**. Menggabungkannya akan melebih-lebihkan apa
yang sudah dibuktikan: yang satu hasil hitung ulang, yang lain hasil penelusuran.

Penguji ini sudah diuji dengan merusak kunci dengan sengaja: satu pernyataan yang
nilainya dibalik langsung dilaporkan gagal beserta nomor pernyataannya. Famili
yang gagal merakit soal sama sekali juga dihitung gagal, bukan "0/0 lolos".

Ia juga sudah menangkap kesalahan sungguhan selama pembangunan: distraktor yang
ternyata bernilai sama dengan kunci, percepatan yang tercetak `4.5` alih-alih
`4,5`, dan pemeriksa yang membuang tanda minus sehingga kunci $-110$ terbaca
$110$.

**Batasnya, dan ini penting.** Soal dari satu famili berbagi kerangka kalimat dan
hanya berbeda angka, konteks, serta nama — seperti soal paralel pada bank soal
sungguhan. Mesin memastikan tidak ada dua soal berangka identik, tetapi perintah
`verify` tetap melaporkannya terpisah sebagai "varian satu famili aturan" supaya
Anda yang memutuskan apakah dua paket boleh memuat soal berkerangka sama. Untuk
menambah keragaman, tambahkan famili baru di `src/template/families/` — satu
berkas berisi satu objek, tidak ada bagian lain yang perlu disentuh.

---

## Paket utuh 300 soal

Satu paket tryout bukan sekadar 300 soal. Susunannya tertentu: 11 mata pelajaran
dalam dua sesi, dengan jumlah soal dan campuran tipe yang berbeda-beda tiap mapel.

Penyimpanan paket bersifat atomik. Mesin mengaudit total, jumlah per mapel, dan
campuran tipe sebelum menulis hasil. Bila satu kuota saja kurang, paket itu
dibatalkan dan bank lama tetap utuh—tidak ada paket 299 soal yang terlihat
seolah-olah selesai. Paket lengkap yang sudah ada dilewati saat perintah
dijalankan ulang; pakai `--force` untuk menggantinya. Rentang lain tetap aman:
`paket --paket 1 --force` hanya mengganti paket 1, bukan menghapus paket 2 dan
seterusnya.

```bash
node src/cli.mjs paket --cetak-biru      # lihat susunan + cakupan, tanpa membuat
node src/cli.mjs paket --paket 1 --force # susun satu paket penuh
```

Kontrak 300 nomor, distribusi, validator, visual pembahasan, HTML, dan PDF dapat
diuji tanpa menyentuh bank soal yang tersimpan:

```bash
npm test
```

Cetak birunya **diturunkan dari data sumber**, tidak ditulis tetap di dalam kode.
Kalau suatu saat Anda men-scrape tryout dengan susunan lain, cetak birunya ikut
berubah sendiri.

| Sesi | Mata pelajaran | Soal | PG | Majemuk | B/S | Menit |
|---|---|---:|---:|---:|---:|---:|
| Wajib | Bahasa Indonesia | 25 | 16 | 4 | 5 | 45 |
| Wajib | Matematika | 25 | 10 | 6 | 9 | 75 |
| Wajib | Bahasa Inggris | 25 | 17 | 5 | 3 | 45 |
| Pilihan | Matematika Tingkat Lanjut | 25 | 18 | 4 | 3 | 60 |
| Pilihan | Fisika | 25 | 15 | 5 | 5 | 60 |
| Pilihan | Kimia | 25 | 15 | 5 | 5 | 60 |
| Pilihan | Biologi | 30 | 12 | 11 | 7 | 60 |
| Pilihan | Ekonomi | 30 | 18 | 7 | 5 | 60 |
| Pilihan | Geografi | 30 | 13 | 6 | 11 | 60 |
| Pilihan | Sosiologi | 30 | 20 | 6 | 4 | 60 |
| Pilihan | Sejarah | 30 | 15 | 9 | 6 | 60 |
| | **Total** | **300** | **169** | **68** | **63** | **645** |

Peserta mengerjakan 3 mapel wajib dan memilih 2 dari 8 mapel pilihan.

### Berapa yang sudah tercakup

Perintah `paket` melaporkan cakupannya apa adanya, per mata pelajaran dan per
tipe soal:

Kesebelas mata pelajaran terisi penuh **beserta campuran tipenya** — misalnya
Biologi 30 soal tepat dengan 12 pilihan ganda, 11 jawaban majemuk, dan 7
Benar/Salah, sama persis seperti tryout aslinya.

```bash
node src/cli.mjs paket --paket 5 --force
```

Hasilnya 1.500 soal dalam 5 paket, tanpa satu pun panggilan API. Diuji: ke-55
modul (5 paket × 11 mapel) cocok sampai ke campuran tipenya, nol butir kembar,
dan nol soal yang menjiplak bank soal asli.

### Tiga sifat famili, dan jangan disamakan

Tidak semua mata pelajaran dapat dijamin dengan cara yang sama. Perbedaannya
nyata dan dilaporkan terpisah oleh penguji.

| Sifat | Mata pelajaran | Jaminan kuncinya |
|---|---|---|
| **Hitungan** | Matematika, MTK Lanjut, Fisika, Kimia, Ekonomi, Geografi, Biologi | **Terbukti** — dihitung ulang dari nol oleh rumus yang ditulis di luar famili |
| **Kurasi** | Sosiologi, Sejarah | **Tertelusur** — ditelusuri ke 141 entri konsep terkurasi |
| **Bacaan** | Bahasa Indonesia, Bahasa Inggris | **Tertelusur** — soal detail diperiksa terhadap bacaannya, gagasan ditelusuri ke templatnya |

Untuk mapel kurasi, kuncinya **tidak dapat dibuktikan** seperti soal hitungan.
Yang dipastikan mesin: tiap opsi berasal dari data, seluruh opsi sebanding, dan
kunci menunjuk entri yang disebut soal. Kebenaran isi datanya sendiri tetap perlu
ditelaah manusia — karena itu ditambahkan **13 jangkar fakta** yang ditulis
terpisah lalu diadu dengan datanya, untuk memagari fakta yang paling pokok.

### Batas keragamannya

Famili hitungan dibatasi lebarnya rentang angka; famili kurasi dan bacaan
dibatasi besarnya data yang ditulis. Menambah paket untuk Sosiologi berarti
menambah konsep di `sosiologi.mjs`, bukan melonggarkan parameter. Seluruh
kombinasi mapel × tipe kini mencukupi untuk **5 paket penuh**.

Bacaan Bahasa Indonesia dan Inggris disusun dari templat berparameter: panjangnya
214–298 kata (tryout aslinya 143–375 kata), dengan seluruh angka yang ditanyakan
berasal dari parameter. Konsekuensinya harus disebut apa adanya — bacaan dari
satu templat berkerangka kalimat sama dan hanya berbeda angka serta latarnya.
Pada soal hitungan hal itu lumrah; pada teks bacaan ia lebih kentara. Menambah
keragaman berarti menambah templat di `bacaan-id.mjs` dan `bacaan-en.mjs`.

---

## Cara kerjanya

### Tahap solve

Satu panggilan menghasilkan tiga hal sekaligus untuk tiap soal:

- **Kunci jawaban**, beserta tingkat keyakinan. Bila model ragu, keraguan itu
  dicatat apa adanya, bukan disembunyikan di balik jawaban yang terdengar yakin.
  Perintah `solve` menutup dengan daftar soal yang sebaiknya dicek guru mapel.
- **Pembahasan** bergaya guru menjelaskan ke satu murid: langkah berpikirnya
  ditunjukkan, bukan cuma hasilnya, dan tiap opsi salah dijelaskan kesalahan
  berpikir spesifiknya. Panduan gayanya ada di `src/prompts/style.mjs` — satu
  berkas yang bisa direvisi tim akademik tanpa menyentuh kode lain.
- **Kisi-kisi**: materi, sub-materi, kompetensi (kalimat operasional), level
  kognitif, kesulitan, tipe stimulus, dan konteks.

41 soal bergambar ikut dipecahkan otomatis: gambarnya dikirim ke model sebagai
lampiran, bukan ditandai "perlu cek manual".

### Tahap generate

Kisi-kisi tahap solve menjadi spesifikasi soal baru. Soal aslinya ikut dikirim,
tetapi **hanya sebagai acuan format** — dengan larangan tegas menirukan isinya.
Satu panggilan menulis beberapa varian paket sekaligus agar model melihat varian
saudaranya dan tidak mengulang konteks yang sama. Konteks yang sudah terpakai di
paket sebelumnya dikirim sebagai daftar larangan.

### Mesin anti-duplikasi

Satu ukuran kemiripan mudah dikelabui: parafrase lolos dari pencocokan kata,
sedangkan soal matematika yang cuma berganti nama tokoh lolos dari pencocokan
makna. Karena itu tiap soal dinilai lewat lima sudut sekaligus, dan **cukup satu
sudut melewati ambang untuk menolak soal**:

| Sudut | Menangkap |
|---|---|
| Jaccard 3-gram kata | penyalinan kalimat |
| TF-IDF cosine | kesamaan topik meski kata-katanya diganti |
| Shingle karakter (MinHash + LSH) | parafrase ringan |
| Irisan opsi jawaban | distraktor yang didaur ulang |
| Sidik jari numerik + entitas | soal hitungan yang cuma berganti nama orang |

Pembandingnya adalah 300 soal asli **dan** seluruh soal yang sudah dihasilkan,
jadi soal paket ke-8 tetap diadu dengan paket 1–7. Soal yang ditolak dibuat ulang
dengan alasan penolakan dikirim balik ke model, sampai `SOAL_MAX_REGEN` kali.

Ini bukan klaim di atas kertas. Uji nyata di repo ini: sebuah parafrase halus dari
soal Bahasa Indonesia asli ditolak dengan alasan *"kemiripan topik 90%; kemiripan
huruf 57%; memakai nama/tempat yang sama (67%)"*, sementara soal baru bertopik
abrasi pesisir Demak untuk kompetensi yang sama diterima.

Ambangnya bisa disetel lewat `.env` bila terlalu ketat atau terlalu longgar.

### Validator

Tiga lapis, dengan dua tingkat keparahan — **galat** (soal dibuang dan dibuat
ulang) dan **catatan** (perlu ditengok manusia, tetapi soal tetap dipakai):

- **Struktural** — bentuk kunci cocok dengan tipe soal, tidak ada opsi kembar,
  MULTIPLE_ANSWER tidak menjadikan semua opsi benar.
- **Pedagogis** — opsi kunci yang jauh lebih panjang daripada distraktornya
  (membocorkan jawaban), pola "semua benar", soal yang merujuk gambar yang tidak
  disertakan, semua sub-pernyataan berkunci sama.
- **Keterbacaan** — panjang pembahasan, panjang kalimat rata-rata, frasa yang
  meremehkan pembaca ("sudah jelas", "tinggal", "mudah saja"), bahasa meta
  ("sebagai AI", "semoga membantu"), dan apakah tiap distraktor benar-benar
  dijelaskan.

Tingkat paket diperiksa terpisah: sebaran kunci A–E dan pengulangan konteks.

---

## Peninjau web

```bash
node src/cli.mjs review
```

- **Bandingkan** — tempel pembahasan versi tim di samping pembahasan AI pada soal
  yang sama, lalu tandai mana yang lebih baik. Inilah yang mengubah "katanya AI
  lebih bagus" menjadi angka yang bisa dilaporkan.
- **Paket** — telusuri soal hasil regenerate berdampingan dengan soal acuannya,
  lengkap dengan skor kemiripan tertingginya.
- **Ringkasan** — rekap hasil adu, kondisi per mata pelajaran, dan laporan
  verifikasi terakhir. Rekapnya bisa diunduh sebagai CSV.

### Mode buta

Kalau pembahasan versi tim sudah ada dalam bentuk berkas, muat sekalian supaya
kedua pembahasan tampil berdampingan tanpa label:

```bash
node src/cli.mjs review --pembahasan-tim pembahasan-tim.csv
```

Berkasnya cukup punya kolom `id` dan `pembahasan` (JSON juga bisa: array objek
atau peta `{"<id>": "<pembahasan>"}`). Setelah dimuat, muncul centang **Mode
buta**: panel kiri-kanan diacak per soal dan hanya diberi label "Versi A" dan
"Versi B", jadi penilai tidak tahu mana yang buatan AI sampai ia memilih. Urutan
acaknya tetap sama setiap halaman dibuka, tetapi tidak bisa ditebak.

Ini yang membuat hasil adu layak dibawa ke rapat: tanpa mode buta, penilai tahu
mana yang buatan AI, dan penilaiannya sulit dipertahankan kalau dipertanyakan.

---

## Studio lokal

```bash
node src/cli.mjs studio        # http://localhost:5174
```

Panel kiri untuk parameter — seed, jumlah paket, dan pilihan famili aturan. Tekan
**Generate**, hasilnya muncul di kanan sebagai kartu.

Tiap kartu menandai **tipe soalnya** dengan warna berbeda — pilihan ganda,
jawaban majemuk, Benar/Salah — beserta tanda **Bertabel** bila soal itu memuat
tabel. Kunci jawabannya ikut ditandai sesuai tipe: satu huruf untuk pilihan
ganda, beberapa huruf untuk jawaban majemuk, dan satu nilai per pernyataan untuk
Benar/Salah. Pembahasan bertahap dan catatan verifikasinya tersembunyi di
`Pembahasan & verifikasi` supaya daftar soalnya tetap mudah dipindai.

Centang **Ikuti cetak biru tryout asli** untuk menyusun paket dengan jumlah soal
per mata pelajaran dan campuran tipe yang sama seperti tryout sumber. Famili
dipilih otomatis, dan bagian yang belum tercakup mesin aturan ditulis di atas
daftar soal — bukan disembunyikan. Mode ini memakai penyusun yang sama persis
dengan perintah `paket`, jadi hasil di layar dan di terminal tidak bisa berbeda.

Seed yang sama selalu menghasilkan paket yang sama persis, jadi paket yang sudah
dipakai bisa dibuat ulang kapan saja hanya dengan mencatat seed-nya.

Studio hanya mendengarkan di `127.0.0.1`, tidak dapat diakses dari luar mesin.

### Unduhan PDF yang bisa dipotong

Guru jarang membutuhkan seluruh 950 soal dalam satu berkas. Blok **Ekspor PDF**
punya tiga pilihan yang bisa dikombinasikan:

| Pilihan | Isi |
|---|---|
| **Isi berkas** | Naskah siswa + berkas lengkap (2 berkas) · naskah saja · lengkap saja |
| **Cakupan** | Semua jadi satu · per paket · per sesi · per mata pelajaran · per paket dan mapel · per tipe soal |
| **Batasi pada** | Satu paket, satu mapel, satu sesi, atau satu tipe saja |

Berkas **lengkap** memuat semuanya dalam satu dokumen: batang soal, seluruh
opsi, kunci jawaban, pembahasan bertahap, dan alasan tiap distraktor. Ia bukan
lembar kunci terpisah — soalnya ikut tercetak, sehingga guru tidak perlu
membuka dua berkas berdampingan.

Bila hasilnya satu berkas, ia langsung terunduh sebagai PDF. Bila lebih dari
satu, seluruhnya dibungkus jadi satu ZIP. Sebelum menekan **Unduh**, studio
menuliskan berapa soal dan berapa berkas yang akan dihasilkan, sehingga tidak
ada unduhan yang ternyata kosong.

Khusus cakupan **per paket dan mata pelajaran**, arsipnya berfolder per paket:

```
paket-01/
  bahasa-indonesia-naskah.pdf
  bahasa-indonesia-lengkap.pdf
  matematika-naskah.pdf
  ...
paket-02/
  ...
```

Lima paket sebelas mapel menghasilkan 110 berkas; berjajar rata dalam satu
arsip, susunan itu tidak terpakai. Berfolder begini, guru membuka arsipnya lalu
langsung menemukan susunan yang sama dengan cara ia membagikannya — satu folder
untuk satu paket, isinya mata pelajaran. Perintah `pdf --pisah paket-mapel` di
terminal menghasilkan susunan folder yang sama persis.

Semua itu juga tersedia di terminal, dengan aturan pengelompokan yang sama:

```bash
node src/cli.mjs pdf --pisah mapel                 # satu PDF per mata pelajaran
node src/cli.mjs pdf --pisah tipe --tanpa-kunci    # dipisah menurut tipe soal
node src/cli.mjs pdf --pisah mapel --mapel Kimia   # satu mapel saja
node src/cli.mjs pdf --pisah gabung                # semua paket jadi satu berkas
```

## PDF

```bash
node src/cli.mjs pdf                 # satu berkas per paket
node src/cli.mjs pdf --paket 1       # satu paket saja
node src/cli.mjs pdf --asli          # bank soal asli 300 soal
node src/cli.mjs pdf --tanpa-kunci   # hanya naskah siswa
node src/cli.mjs pdf --pisah mapel   # dipotong per mata pelajaran
```

Tiap sumber menghasilkan dua berkas bernomor sama, supaya guru bisa mencocokkan
halaman per halaman saat membahas di kelas:

| Berkas | Isi |
|---|---|
| `*-naskah.pdf` | Soal dan opsi saja — untuk siswa |
| `*-lengkap.pdf` | Sama persis, ditambah kunci, pembahasan bertahap, dan alasan tiap distraktor |

PDF disusun dari nol tanpa pustaka apa pun, mengikuti pendekatan proyek
`diagrammatical`: objek, xref, dan trailer ditulis langsung, dengan Helvetica
bawaan pembaca PDF sehingga tidak ada font yang perlu disematkan. Lebar tiap
huruf diambil dari tabel metrik resmi Helvetica, bukan ditaksir, supaya
pemenggalan baris dan kolom tabel jatuh tepat.

Yang ikut ke dalam PDF:

- **Gambar** — 49 gambar dari bank soal diunduh sekali lalu disimpan di
  `data/media/`. PNG di-decode (penyaring per-baris dibatalkan, alfa disusun di
  atas putih) lalu dipadatkan ulang sebagai FlateDecode; JPEG disematkan apa
  adanya sebagai DCTDecode.
- **Tabel** — digambar sebagai tabel bergaris sungguhan dengan lebar kolom
  mengikuti isinya, bukan diratakan jadi paragraf.
- **Notasi matematika** — LaTeX `$...$` diterjemahkan ke teks terbaca: pecahan
  jadi `a/b`, pangkat jadi superscript, `\text{}` dibuka.

## Deploy ke Vercel (opsional)

Alat ini dirancang untuk dipakai lokal. Bagian berikut hanya diperlukan bila
suatu saat hasilnya perlu dibagikan ke tim lewat tautan.

| Bagian | Vercel? | Alasan |
|---|---|---|
| Peninjau (Bandingkan / Paket / Ringkasan) | Ya | Halaman statis |
| **Buat Soal** — generate 1–3 soal sekali klik | Ya | Satu permintaan, satu jawaban; pas untuk fungsi serverless |
| `generate` borongan 3.000 soal | Tidak | Butuh berjam-jam dan hasil antaranya harus tersimpan. Fungsi serverless dibatasi waktu dan tidak menyimpan apa pun antarpermintaan — justru `.jsonl` yang bisa disambung itu yang hilang |
| `solve`, `import`, `verify`, `export` | Tidak perlu | Kerja lokal atas berkas di mesin Anda |

Jadi: **produksi massal di mesin sendiri, peninjauan dan generate satuan di web.**

### Tab "Buat Soal"

Pilih satu soal acuan, tekan tombol, dan `/api/generate` menulis soal baru dari
kisi-kisinya. Hasilnya langsung diadu dengan seluruh soal yang ada di halaman
itu — memakai berkas `similarity.mjs` yang sama persis dengan versi lokal,
disalin ke halaman saat `snapshot`, bukan versi tiruan yang bisa menyimpang.
Soal yang lolos bisa disalin sebagai JSON, ditaruh di `data/manual/inbox/`,
lalu masuk ke bank soal lewat `node src/cli.mjs import`.

Agar tab ini berfungsi, tambahkan di Vercel → Settings → Environment Variables:

```
ANTHROPIC_API_KEY = sk-ant-...
```

Tanpa itu halaman tetap jalan; tombolnya menolak dengan pesan yang menjelaskan
apa yang kurang. Opsional: `SOAL_MODEL` (bawaan `claude-opus-5`) dan
`SOAL_EFFORT` (bawaan `high` — turunkan ke `medium` bila fungsinya kehabisan waktu).

### 1. Bekukan jadi berkas mandiri

```bash
node src/cli.mjs snapshot --pembahasan-tim pembahasan-tim.csv
```

Menulis `web/index.html` — **satu berkas yang sudah memuat datanya di dalam**,
plus `vercel.json` dan `robots.txt`. Halamannya berkas yang sama persis dengan
yang dipakai server lokal; modenya terdeteksi saat dimuat, sehingga versi web
tidak mungkin berbeda isinya dari versi lokal.

Datanya ditanam, bukan dipisah, karena berkas terpisah menimbulkan dua kegagalan
yang sama-sama tampil sebagai halaman kosong: Root Directory salah setel di
Vercel, dan `data/snapshot.json` yang tertahan `.gitignore` sehingga tak ikut
ter-push. Satu berkas menghapus keduanya, dan bisa dibuka langsung lewat
`file://` tanpa server — praktis untuk dikirim ke satu-dua penilai.

Untuk data yang sangat besar, `--split` mengembalikan bentuk terpisah
(`index.html` + `data/snapshot.json`).

Penilaian tersimpan di peramban tiap penilai lalu diunduh sebagai CSV. Ini bukan
kekurangan: penilaian yang saling independen justru lebih layak dipakai sebagai
bukti dalam adu pembahasan. CSV dari beberapa penilai tinggal digabung.

### Jebakan Vercel yang wajib diketahui

`web/package.json` diperlukan agar Vercel memasang SDK untuk fungsi generate.
Tetapi keberadaan `package.json` membuat Vercel **masuk ke mode build**, lalu
mencari hasil build di folder `public/` yang tidak pernah ada di sini. Akibatnya
`index.html` tidak ikut dipublikasikan dan seluruh situs menjawab **404**.

Karena itu `web/vercel.json` wajib memuat tiga baris ini — dan `snapshot` selalu
menuliskannya:

```json
{ "framework": null, "buildCommand": "", "outputDirectory": "." }
```

Ketiganya mematikan deteksi framework, menyatakan tidak ada langkah build, dan
menunjuk folder itu sendiri sebagai hasil yang disajikan.

Ada juga `vercel.json` di **akar repo** sebagai jaring pengaman, isinya
`outputDirectory: "soal-engine/web"`. Gunanya:

| Setelan Root Directory di dasbor | Yang terjadi |
|---|---|
| Dibiarkan kosong | `vercel.json` akar dipakai → situs tetap tampil, tab Buat Soal jalan dengan mesin aturan; fungsi `/api/generate` tidak aktif |
| Disetel ke `soal-engine/web` | `web/vercel.json` dipakai → situs tampil **dan** fungsi `/api/generate` aktif |

Vercel hanya membaca `vercel.json` di dalam Root Directory yang aktif, jadi
kedua berkas itu tidak pernah saling bertabrakan.

### 2. Deploy — dari folder web/, bukan dari GitHub

```bash
npm i -g vercel
cd web
vercel deploy --prod
```

Saat Vercel bertanya proyek mana, **buat proyek baru** — jangan pilih proyek
yang sudah ada milik repo lain.

Ini cara yang paling sedikit bisa salah: folder `web/` sudah menjadi akar
proyeknya, jadi tidak ada Root Directory yang perlu disetel, tidak ada
`.gitignore` yang ikut campur, dan naskah soal tidak pernah menyentuh GitHub.

Lalu tambahkan `ANTHROPIC_API_KEY` di Settings → Environment Variables, dan
deploy ulang agar tab "Buat Soal" hidup.

**Nyalakan Deployment Protection** (Settings → Deployment Protection) sebelum
membagikan tautannya. Tanpa itu, siapa pun yang menebak URL-nya bisa membaca
seluruh bank soal beserta kuncinya. `robots.txt` dan header `X-Robots-Tag:
noindex` sudah disertakan, tetapi itu hanya menahan mesin pencari — bukan
pengaman akses.

### 3. GitHub: repo isinya kode saja

`.gitignore` di akar repo menahan yang tidak boleh ikut: profil Chrome 260 MB
berisi cookie dan status login (`session/`), berkas `.env`, seluruh bank soal
(`working/`, `output/`, `outputs/`, `tmp/`, `soal-engine/data/`,
`soal-engine/out/`), **dan `soal-engine/web/index.html`** — berkas terakhir itu
memuat naskah soal, kunci, dan pembahasan di dalamnya sejak `snapshot` menanam
datanya.

Artinya repo aman dipublikkan, tetapi **auto-deploy dari GitHub tidak akan
berfungsi** karena `index.html` tidak ada di sana. Deploy tetap lewat cara
nomor 2.

Kalau Anda memang ingin naskah soal ikut ke repo — dan repo-nya privat —
hapus baris `soal-engine/web/index.html` dari `.gitignore`, lalu:

```bash
git add -f soal-engine/web/index.html
```

Baru setelah itu auto-deploy dari GitHub bisa dipakai, dengan **Root Directory
disetel ke `soal-engine/web`**. Tanpa setelan itu Vercel melayani akar repo yang
tidak punya `index.html`, dan hasilnya 404.

Sebelum push apa pun:

```bash
git remote -v        # pastikan menunjuk repo yang benar, bukan proyek lain
git status --short   # pastikan tak ada session/, .env, atau berkas soal
```

### 4. Memperbarui

Setiap kali ada hasil solve atau generate baru:

```bash
node src/cli.mjs snapshot --pembahasan-tim pembahasan-tim.csv
cd web && vercel deploy --prod
```

---

## Keluaran

Semuanya ditulis ke `out/`:

| Berkas | Isi |
|---|---|
| `kunci-pembahasan-soal-asli.{xlsx,csv,json,html}` | 300 soal asli + kunci + pembahasan + kisi-kisi |
| `paket-01.{xlsx,csv,json,html}` … `paket-10.*` | Paket hasil regenerate |
| `laporan-verifikasi.json` | Hasil `verify` selengkapnya |

`.xlsx` dipecah satu sheet per mata pelajaran. `.html` siap dibaca dan dicetak
untuk guru yang tidak ingin membuka Excel. `.csv` selalu ditulis, sehingga
`export` tetap berguna walau `exceljs` belum terpasang.

---

## Susunan berkas

```
src/
  cli.mjs                 titik masuk semua perintah
  config.mjs              konfigurasi + pembacaan .env
  lib/
    source.mjs            pembacaan & normalisasi 3 tipe soal
    similarity.mjs        mesin anti-duplikasi (MinHash, LSH, TF-IDF)
    validator.mjs         validasi struktural, pedagogis, keterbacaan
    llm.mjs               klien Claude: streaming, retry, cache, hitung biaya
    json.mjs              ekstraksi JSON tahan banting dari balasan model
    store.mjs             penyimpanan JSONL yang bisa disambung
  prompts/
    style.mjs             panduan gaya pembahasan & aturan orisinalitas
    solve.mjs             prompt tahap solve
    generate.mjs          prompt tahap generate
  commands/               solve, generate, import, verify, export, review
data/                     hasil kerja (jsonl, bisa disambung)
out/                      berkas siap pakai
```

---

## Catatan penting

- **Kunci jawaban tetap perlu ditinjau guru mapel.** Model menandai sendiri soal
  yang membuatnya ragu, dan `solve` menampilkan daftarnya. Tinjau yang itu lebih
  dulu; ini bank soal untuk siswa, bukan data internal.
- **Soal bergambar tidak diregenerate menjadi soal bergambar.** Model diminta
  menuliskan datanya sebagai teks atau tabel teks, karena ia tidak bisa membuat
  gambar baru. Soal yang tetap merujuk gambar yang tidak ada akan ditolak validator.
- **Penolakan itu pertanda baik.** Angka "ditolak duplikat" yang tinggi berarti
  penyaringnya bekerja. Yang perlu dikhawatirkan justru kalau angkanya nol.
- Prompt sistem di-cache, sehingga biaya nyata biasanya lebih rendah daripada
  perkiraan `biaya`.
