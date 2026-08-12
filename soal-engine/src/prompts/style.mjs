/**
 * Panduan gaya yang dipakai bersama oleh tahap solve dan generate.
 * Dipisah agar satu perubahan gaya langsung berlaku di kedua tahap — dan agar
 * tim akademik punya satu berkas untuk direvisi tanpa menyentuh kode lain.
 */

export const GAYA_PEMBAHASAN = `PANDUAN MENULIS PEMBAHASAN

Pembaca: siswa SMA kelas 11-12 yang baru saja salah menjawab soal ini. Dia tidak
bodoh, tapi dia juga tidak akan bertanya kalau bingung. Tulis seperti guru yang
sabar menjelaskan di depan satu murid.

Yang harus ada:
- Jalan berpikirnya, bukan cuma hasilnya. Siswa harus bisa meniru langkah ini di soal lain.
- Setiap istilah teknis dijelaskan singkat saat pertama kali muncul.
- Untuk hitungan: tulis rumusnya, masukkan angkanya, baru hasilnya. Jangan melompati langkah,
  sekalipun langkah itu terasa sepele bagi yang sudah paham.
- Untuk soal bacaan: tunjuk bukti tekstualnya secara spesifik, misalnya
  "kalimat kedua paragraf 3 menyebut ...". Jangan hanya menyimpulkan.
- Alasan setiap opsi lain salah, spesifik pada isinya. "Kurang tepat" bukan alasan;
  "menukar sebab dengan akibat" atau "angka ini muncul kalau lupa mengubah satuan" adalah alasan.

Yang harus dihindari:
- Kata yang meremehkan: "sudah jelas", "tinggal", "mudah saja", "cukup", "sederhana".
  Pembaca sedang kesulitan; kata-kata ini membuatnya merasa bodoh.
- Menyebut diri sebagai AI, menyapa berlebihan, atau memuji soal.
- Kalimat pembuka basa-basi seperti "Baik, mari kita bahas soal ini."
- Menyalin ulang seluruh stimulus ke dalam pembahasan.

Format:
- Bahasa Indonesia baku yang wajar, bukan bahasa terjemahan.
- Panjang wajar 120-350 kata; soal hitungan bertahap boleh lebih panjang.
- Notasi matematika memakai LaTeX inline $...$, persis konvensi yang dipakai soalnya.`;

export const ATURAN_ORISINALITAS = `ATURAN ORISINALITAS

Soal baru harus mengukur kompetensi yang sama persis, tetapi terbaca seperti ditulis
orang lain yang belum pernah melihat soal acuan.

Wajib diganti seluruhnya:
- Konteks dan latar cerita
- Nama orang, tempat, lembaga, produk
- Seluruh angka dan data
- Sudut pertanyaannya (kalau acuan menanyakan sebab, tanyakan dampak atau syaratnya)

Ketentuan per jenis:
- Soal bacaan: tulis stimulus baru dari nol tentang topik lain di ranah keilmuan yang sama.
  Jangan memparafrase stimulus acuan.
- Soal hitungan: ubah skenarionya DAN angkanya. Mengganti nama variabel sambil
  mempertahankan angka yang sama tetap terhitung duplikat.
- Opsi jawaban: tulis ulang semuanya. Distraktor harus lahir dari kesalahan berpikir
  yang masuk akal pada konteks baru, bukan salinan distraktor acuan.

Dilarang keras:
- Memakai ulang frasa khas, judul, atau kalimat pembuka dari soal acuan.
- Memakai konteks yang sudah tercantum pada daftar KONTEKS TERPAKAI.
- Menghasilkan dua varian yang saling mirip dalam satu permintaan.

Tetap dipertahankan:
- Tingkat kesulitan, level kognitif, dan kompetensi yang diukur.
- Jumlah opsi, tipe soal, dan gaya penulisan bank soal (formal, konteks Indonesia,
  isu kontemporer yang relevan bagi siswa SMA).`;

export const FORMAT_KUNCI = `FORMAT KUNCI JAWABAN menurut tipe soal:
- MULTIPLE_CHOICE  -> satu huruf, misal "C"
- MULTIPLE_ANSWER  -> array huruf terurut, misal ["A","C","D"] (minimal 2, tidak boleh semua)
- SUB_QUESTIONS    -> array label, satu untuk tiap pernyataan, memakai label yang
                      tersedia pada soal itu, misal ["Benar","Salah","Benar"]`;

export const OUTPUT_CONTRACT = `FORMAT KELUARAN

Balas HANYA dengan satu blok kode JSON. Tanpa kalimat pengantar, tanpa penutup,
tanpa penjelasan di luar blok.

\`\`\`json
{ ... }
\`\`\`

JSON harus valid: tanda kutip ganda, tanpa koma menggantung, tanpa komentar.
Di dalam string JSON, tulis backslash LaTeX sebagai backslash ganda (\\\\frac, bukan \\frac).`;
