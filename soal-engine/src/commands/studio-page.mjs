import { sumberRenderSvg } from "../lib/svg.mjs";

/**
 * Halaman studio.
 *
 * Tata letak, warna, dan gaya kartunya mengikuti generator diagrammatical
 * supaya kedua alat terasa satu keluarga: header tipis di atas, panel parameter
 * yang menempel di kiri, dan hasil sebagai kartu di kanan.
 *
 * Yang berbeda hanya isinya. Soal di sini punya tiga tipe — pilihan ganda,
 * jawaban majemuk, dan Benar/Salah — dan sebagiannya memuat tabel. Ketiganya
 * ditandai jelas di kepala kartu, karena tipe soal menentukan cara membacanya.
 */
const KERANGKA = String.raw`<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Studio Soal TKA SMA</title>
<style>
:root{
  --bg:#f6f7f9; --panel:#fff; --garis:#dfe3e8; --teks:#16181d; --redup:#666e7a;
  --aksen:#1f5fd0; --aksen-lembut:#e8f0fe; --hijau:#157a4a; --merah:#b3261e;
  --kuning:#8a6100; --radius:10px;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#14161a; --panel:#1c1f25; --garis:#30353d; --teks:#e8eaed; --redup:#9aa2ad;
  --aksen:#7aa7ff; --aksen-lembut:#23304a; --hijau:#58c896; --merah:#ff8a80; --kuning:#e0b355;
}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--teks);
  font:14px/1.55 -apple-system,"Segoe UI",Roboto,Arial,sans-serif}
header{padding:18px 24px;border-bottom:1px solid var(--garis);background:var(--panel);
  display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
header h1{font-size:17px;margin:0;letter-spacing:-.01em}
header .sub{color:var(--redup);font-size:13px}
.layout{display:flex;align-items:flex-start;gap:20px;padding:20px}
aside{width:300px;flex:0 0 300px;position:sticky;top:20px;background:var(--panel);
  border:1px solid var(--garis);border-radius:var(--radius);padding:16px;
  max-height:calc(100vh - 40px);overflow-y:auto}
main{flex:1;min-width:0}

fieldset{border:0;padding:0;margin:0 0 18px}
legend,.judul-blok{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;
  color:var(--redup);margin-bottom:8px;padding:0}
label.baris{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
label.baris span{font-size:13px}
input[type=text],input[type=number],select{background:var(--bg);color:var(--teks);
  border:1px solid var(--garis);border-radius:7px;padding:6px 8px;font:inherit;font-size:13px;width:100%}
input[type=number]{width:74px;text-align:right}
.seed-baris{display:flex;gap:6px}
.cek{display:flex;align-items:flex-start;gap:8px;margin-bottom:6px;font-size:13px}
.cek input{margin-top:3px;flex:0 0 auto}

/* Famili aturan dikelompokkan per mapel dan dilipat, karena daftar datarnya
   sepanjang tujuh puluh baris dan mendorong seluruh panel jauh ke bawah. */
.ringkas-famili{font-size:12px;color:var(--redup);margin-bottom:8px}
.ringkas-famili b{color:var(--teks);font-variant-numeric:tabular-nums}
details.grup{border:1px solid var(--garis);border-radius:7px;margin-bottom:5px;background:var(--bg)}
details.grup>summary{padding:6px 9px;cursor:pointer;font-size:12.5px;font-weight:600;
  display:flex;align-items:center;gap:7px;list-style:none;user-select:none}
details.grup>summary::-webkit-details-marker{display:none}
details.grup>summary::after{content:'\25B8';font-size:10px;color:var(--redup);
  transition:transform .12s;order:-1;width:9px;text-align:center}
details.grup[open]>summary::after{transform:rotate(90deg)}
details.grup>summary .n{margin-left:auto;font-size:11px;font-weight:600;color:var(--redup);
  font-variant-numeric:tabular-nums;flex:none}
details.grup.sebagian>summary .n{color:var(--aksen)}
details.grup.kosong>summary{color:var(--redup)}
details.grup>summary input{margin:0;flex:none}
.isi-grup{padding:6px 9px 4px;border-top:1px solid var(--garis)}

button{font:inherit;font-size:13px;font-weight:600;border-radius:7px;border:1px solid var(--garis);
  background:var(--panel);color:var(--teks);padding:8px 12px;cursor:pointer}
button:hover:not(:disabled){border-color:var(--aksen);color:var(--aksen)}
button:disabled{opacity:.5;cursor:default}
button.utama{background:var(--aksen);border-color:var(--aksen);color:#fff;width:100%;padding:10px}
button.utama:hover:not(:disabled){filter:brightness(1.08);color:#fff}
button.kecil{padding:4px 9px;font-size:12px;font-weight:500}
.tombol-baris{display:flex;gap:8px;margin-bottom:8px}
.tombol-baris button{flex:1}

.status{font-size:12px;color:var(--redup);min-height:18px;margin-top:8px}
.status.error{color:var(--merah)} .status.ok{color:var(--hijau)}
.petunjuk{font-size:12px;color:var(--redup);line-height:1.5;margin:6px 0 10px}

.ringkas{display:flex;gap:10px;flex-wrap:wrap;align-items:center;background:var(--panel);
  border:1px solid var(--garis);border-radius:var(--radius);padding:12px 16px;
  margin-bottom:16px;font-size:13px}
.ringkas b{font-variant-numeric:tabular-nums}
.pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;
  background:var(--aksen-lembut);color:var(--aksen)}
.pill.pg{background:#e9eefb;color:var(--aksen)}
.pill.majemuk{background:#fbf0e0;color:var(--kuning)}
.pill.bs{background:#e6f2ea;color:var(--hijau)}
.pill.tabel{background:#f0e9fb;color:#6b3fa0}
.pill.kunci{background:rgba(21,122,74,.13);color:var(--hijau)}
@media (prefers-color-scheme:dark){
  .pill.pg{background:#22304d} .pill.majemuk{background:#3d3220}
  .pill.bs{background:#1d3a2c} .pill.tabel{background:#2e2540;color:#c9aef0}
}
.tapis{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}

.catatan{background:var(--panel);border:1px solid var(--garis);border-left:3px solid var(--kuning);
  border-radius:var(--radius);padding:10px 14px;font-size:12px;color:var(--redup);margin-bottom:16px}
.catatan b{color:var(--teks)}

.kartu{background:var(--panel);border:1px solid var(--garis);border-radius:var(--radius);
  overflow:hidden;margin-bottom:12px}
.kartu-atas{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--garis);
  font-size:12px;color:var(--redup);flex-wrap:wrap}
.kartu-atas .no{font-weight:700;color:var(--teks);font-size:13px}
.kartu-atas .mapel{font-weight:600;color:var(--teks)}
.kartu-atas .materi{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kartu .badan{padding:12px}
.soal{white-space:pre-wrap;margin:0 0 8px}
svg.diagram{display:block;width:100%;max-width:440px;height:auto;margin:10px 0;
  background:#fff;border:1px solid var(--garis);border-radius:8px;padding:6px;color:var(--teks)}
.pemb svg.diagram{border-color:rgba(21,122,74,.35);background:#fbfffc}
.media-gambar{display:block;max-width:100%;max-height:420px;object-fit:contain;margin:10px auto;border-radius:8px}
.pill.gambar{background:#e6f0ff;color:#1f5fd0}
@media (prefers-color-scheme:dark){.pill.gambar{background:#22304d;color:#7aa7ff}}
table.data{border-collapse:collapse;margin:8px 0;font-size:13px}
table.data th,table.data td{border:1px solid var(--garis);padding:4px 10px;text-align:center}
table.data th{background:var(--aksen-lembut);font-weight:600}
ol.opsi{margin:8px 0 0;padding-left:22px}
ol.opsi li{margin:3px 0;padding:1px 5px;border-radius:4px}
ol.opsi li.benar{background:rgba(21,122,74,.13);color:var(--hijau);font-weight:600}
ol.opsi.pernyataan{list-style:decimal}
ol.opsi.pernyataan li{display:flex;gap:10px;align-items:baseline}
ol.opsi.pernyataan b{margin-left:auto;flex:none;font-size:11.5px;padding:1px 8px;border-radius:999px}
ol.opsi.pernyataan b.ya{background:rgba(21,122,74,.13);color:var(--hijau)}
ol.opsi.pernyataan b.tidak{background:rgba(179,38,30,.12);color:var(--merah)}
.kartu details{border-top:1px solid var(--garis)}
.kartu summary{padding:8px 12px;cursor:pointer;font-size:12px;font-weight:600;color:var(--redup);user-select:none}
.kartu .isi{padding:0 12px 12px;font-size:13px}
.kartu .isi p{margin:6px 0}
.pemb em{font-style:normal;font-weight:600;color:var(--redup)}
.pemb ol{padding-left:20px}.pemb ul{padding-left:18px;color:var(--redup)}
.kosong{color:var(--redup);text-align:center;padding:60px 20px}
progress{width:100%;height:6px;margin-top:8px}
</style></head><body>

<header>
  <h1>Studio Soal TKA SMA</h1>
  <span class="sub">Mesin aturan &mdash; tanpa API, tanpa biaya, kunci terbukti benar</span>
</header>

<div class="layout">
<aside>
  <fieldset>
    <legend>Paket</legend>
    <label class="baris" for="seed"><span>Seed</span></label>
    <div class="seed-baris">
      <input type="text" id="seed" value="tka-2026">
      <button class="kecil" id="acakSeed" title="Acak seed">&#8635;</button>
    </div>
    <label class="baris" style="margin-top:10px"><span>Jumlah paket</span>
      <input type="number" id="jumlahPaket" value="3" min="1" max="20"></label>
    <label class="baris" id="barisPerPaket"><span>Soal per paket</span>
      <input type="number" id="perPaket" value="16" min="1" max="80"></label>
    <div class="cek">
      <input type="checkbox" id="ikutCetakBiru" checked>
      <label for="ikutCetakBiru">Ikuti cetak biru tryout asli &mdash; 300 soal, 11 mapel, campuran tipe sama persis</label>
    </div>
    <div class="petunjuk" id="petunjukCetakBiru"></div>
  </fieldset>

  <fieldset id="kotakFamili">
    <legend>Famili aturan</legend>
    <div class="tombol-baris">
      <button class="kecil" id="pilihSemua">Pilih semua</button>
      <button class="kecil" id="kosongkan">Kosongkan</button>
    </div>
    <div class="ringkas-famili" id="ringkasFamili"></div>
    <div id="daftarFamili"></div>
  </fieldset>

  <fieldset>
    <legend>Ekspor PDF</legend>
    <label class="baris" for="isi"><span>Isi berkas</span></label>
    <select id="isi">
      <option value="keduanya" selected>Naskah siswa + berkas lengkap (2 berkas)</option>
      <option value="naskah">Naskah soal saja &mdash; tanpa kunci</option>
      <option value="lengkap">Lengkap &mdash; soal, kunci, dan pembahasan</option>
    </select>
    <label class="baris" for="pisah" style="margin-top:10px"><span>Cakupan</span></label>
    <select id="pisah"></select>
    <label class="baris" for="saring" style="margin-top:10px"><span>Batasi pada</span></label>
    <select id="saring"><option value="">Semua &mdash; tanpa dibatasi</option></select>
    <div class="petunjuk" id="infoEkspor"></div>
    <button id="ekspor" disabled>Unduh</button>
  </fieldset>

  <button class="utama" id="generate">Generate</button>
  <progress id="progres" value="0" max="100" hidden></progress>
  <div class="status" id="status"></div>
</aside>

<main>
  <div id="ringkas"></div>
  <div id="hasil" class="kosong">Atur parameter di panel kiri, lalu tekan <b>Generate</b>.</div>
</main>
</div>

<script>
const $=(id)=>document.getElementById(id);
const esc=(s)=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let famili=[], hasil=[], paketAktif=0, caraPisah=[];

/* ---------- tipe soal ---------- */
/* Tiga tipe, tiga bentuk kunci: pilihan ganda memakai satu huruf, jawaban
   majemuk memakai daftar huruf, dan Benar/Salah memakai satu label per
   pernyataan. Menyamaratakan ketiganya membuat kunci selain pilihan ganda
   tidak pernah tertandai di layar. */
const TIPE={
  MULTIPLE_CHOICE:{label:'Pilihan ganda',kelas:'pg'},
  MULTIPLE_ANSWER:{label:'Jawaban majemuk',kelas:'majemuk'},
  SUB_QUESTIONS:{label:'Benar/Salah',kelas:'bs'},
};
const infoTipe=(s)=>TIPE[s.type]??{label:s.type||'Lainnya',kelas:'pg'};

function kunciLabel(s){
  if(s.type==='SUB_QUESTIONS') return (s.kunci||[]).map((k,i)=>(i+1)+') '+k).join('  ');
  return 'kunci '+(Array.isArray(s.kunci)?s.kunci.join(', '):s.kunci);
}

function opsiHtml(s){
  const label=s.labelOpsi||s.optionLabels||[];
  if(s.type==='SUB_QUESTIONS'){
    return '<ol class="opsi pernyataan">'+s.opsi.map((o,j)=>
      '<li><span>'+esc(o)+'</span><b class="'+((s.kunci||[])[j]===label[0]?'ya':'tidak')+'">'
      +esc((s.kunci||[])[j]||'')+'</b></li>').join('')+'</ol>';
  }
  const dipilih=new Set(Array.isArray(s.kunci)?s.kunci:[s.kunci]);
  return '<ol class="opsi" type="A">'+s.opsi.map((o,j)=>
    '<li class="'+(dipilih.has('ABCDE'[j])?'benar':'')+'">'+esc(o)+'</li>').join('')+'</ol>';
}

/* ---------- diagram ---------- */
/* Perendernya TIDAK ditulis ulang di sini. Kode fungsi gambarKeSvg dari
   src/lib/svg.mjs disisipkan apa adanya saat halaman disusun, sehingga
   peramban menjalankan fungsi yang sama persis dengan yang dipakai galeri —
   bukan salinannya yang lambat laun akan berbeda. */
__RENDER_SVG__

function tabelHtml(tabel){
  if(!tabel||!tabel.length) return '';
  return tabel.map(t=>'<table class="data">'
    +(t.kepala?'<tr>'+t.kepala.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>':'')
    +t.baris.map(b=>'<tr>'+b.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')
    +'</table>').join('');
}

function pembHtml(p){
  if(!p) return '';
  let h='<div class="pemb">';
  if(p.konsep) h+='<p><em>Konsep:</em> '+esc(p.konsep)+'</p>';
  if(p.langkah&&p.langkah.length) h+='<ol>'+p.langkah.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ol>';
  if(p.kesimpulan) h+='<p><em>Kesimpulan:</em> '+esc(p.kesimpulan)+'</p>';
  h+=gambarKeSvg(p.gambar);
  if(p.media&&p.media.length) h+=p.media.map(u=>'<img class="media-gambar" src="'+esc(u)+'" alt="Gambar pembahasan" loading="lazy">').join('');
  if(p.distraktor&&p.distraktor.length)
    h+='<ul>'+p.distraktor.map(d=>'<li><b>'+esc(d.opsi)+'</b> &mdash; '+esc(d.alasan)+'</li>').join('')+'</ul>';
  return h+'</div>';
}

/* ---------- muat data awal ---------- */
async function muat(){
  const [rf,rp]=await Promise.all([fetch('/api/famili'),fetch('/api/pisah')]);
  famili=await rf.json();
  caraPisah=await rp.json();
  gambarDaftarFamili();
  $('pisah').innerHTML=caraPisah.map(c=>
    '<option value="'+esc(c.nilai)+'">'+esc(c.label)+'</option>').join('');
  segarkanModeCetakBiru();
}

/* ---------- daftar famili berkelompok ---------- */
/* Famili dikelompokkan per mapel lalu dilipat. Daftar datarnya panjangnya
   tujuh puluh baris; dilipat begini seluruh panel muat dalam satu layar dan
   mapel yang sedang digarap saja yang perlu dibuka. */
function gambarDaftarFamili(){
  const grup=[];
  for(const f of famili){
    let g=grup.find(x=>x.mapel===f.subject);
    if(!g) grup.push(g={mapel:f.subject,isi:[]});
    g.isi.push(f);
  }
  $('daftarFamili').innerHTML=grup.map((g,i)=>
    '<details class="grup" data-mapel="'+esc(g.mapel)+'">'
    +'<summary><input type="checkbox" class="grup-cek" checked title="Pilih seluruh '+esc(g.mapel)+'">'
    +esc(g.mapel)+'<span class="n"></span></summary>'
    +'<div class="isi-grup">'+g.isi.map(f=>
        '<label class="cek"><input type="checkbox" class="fam" value="'+esc(f.id)+'" checked>'
        +'<span>'+esc(f.subMateri)+'<br><small style="color:var(--redup)">'
        +esc(f.levelKognitif)+' &middot; '+esc(f.kesulitan)+'</small></span></label>'
      ).join('')
    +'</div></details>'
  ).join('');

  /* Mencentang kepala kelompok memilih seluruh isinya; mencentang satu isi
     memperbarui kepalanya. Keduanya lewat satu jalur agar tidak bisa beda. */
  for(const d of document.querySelectorAll('#daftarFamili details.grup')){
    const kepala=d.querySelector('.grup-cek');
    kepala.onclick=(e)=>e.stopPropagation();   // jangan ikut melipat kotaknya
    kepala.onchange=()=>{
      d.querySelectorAll('input.fam').forEach(c=>c.checked=kepala.checked);
      segarkanHitungFamili();
    };
    d.querySelectorAll('input.fam').forEach(c=>c.addEventListener('change',segarkanHitungFamili));
  }
  segarkanHitungFamili();
}

function segarkanHitungFamili(){
  let pilih=0,total=0;
  for(const d of document.querySelectorAll('#daftarFamili details.grup')){
    const isi=[...d.querySelectorAll('input.fam')];
    const n=isi.filter(c=>c.checked).length;
    pilih+=n; total+=isi.length;
    d.querySelector('.n').textContent=n+'/'+isi.length;
    d.classList.toggle('sebagian',n>0&&n<isi.length);
    d.classList.toggle('kosong',n===0);
    const kepala=d.querySelector('.grup-cek');
    kepala.checked=n===isi.length;
    kepala.indeterminate=n>0&&n<isi.length;
  }
  $('ringkasFamili').innerHTML='<b>'+pilih+'</b> dari <b>'+total+'</b> famili dipilih';
}

const terpilih=()=>[...document.querySelectorAll('#daftarFamili input.fam:checked')].map(c=>c.value);

/* ---------- ringkasan & kartu ---------- */
function render(){
  const paket=[...new Set(hasil.map(h=>h.paket))].sort((a,b)=>a-b);
  const aktif=paketAktif||paket[0];
  const isi=hasil.filter(h=>h.paket===aktif);

  const hitungTipe={};
  for(const s of isi) hitungTipe[s.type]=(hitungTipe[s.type]||0)+1;
  const nTabel=isi.filter(s=>s.tabel&&s.tabel.length).length;
  const nGambar=isi.filter(s=>s.gambar&&s.gambar.unsur&&s.gambar.unsur.length).length;
  const nVisualPembahasan=isi.filter(s=>s.pembahasan&&s.pembahasan.gambar&&s.pembahasan.gambar.unsur&&s.pembahasan.gambar.unsur.length).length;

  $('ringkas').className='ringkas';
  $('ringkas').innerHTML=
    '<span><b>'+hasil.length+'</b> soal</span>'
    +'<span><b>'+paket.length+'</b> paket</span>'
    +'<span><b>'+new Set(isi.map(h=>h.subject)).size+'</b> mapel</span>'
    +Object.entries(hitungTipe).map(([t,n])=>
      '<span class="pill '+(TIPE[t]?TIPE[t].kelas:'pg')+'">'+n+' '+esc(TIPE[t]?TIPE[t].label:t)+'</span>').join('')
    +(nTabel?'<span class="pill tabel">'+nTabel+' bertabel</span>':'')
    +(nGambar?'<span class="pill gambar">'+nGambar+' gambar soal</span>':'')
    +(nVisualPembahasan?'<span class="pill gambar">'+nVisualPembahasan+' visual pembahasan</span>':'')
    +'<span class="pill">US$0,00</span>'
    +'<span class="tapis">Paket: '+paket.map(p=>
      '<button class="kecil" data-paket="'+p+'"'
      +(p===aktif?' style="background:var(--aksen);color:#fff;border-color:var(--aksen)"':'')
      +'>'+p+'</button>').join(' ')+'</span>';

  $('hasil').className='';
  $('hasil').innerHTML=isi.map((s,i)=>{
    const t=infoTipe(s);
    const punyaTabel=s.tabel&&s.tabel.length;
    return '<section class="kartu">'
      +'<div class="kartu-atas">'
      +  '<span class="no">'+(i+1)+'</span>'
      +  '<span class="mapel">'+esc(s.subject)+'</span>'
      +  '<span class="pill '+t.kelas+'">'+esc(t.label)+'</span>'
      +  (punyaTabel?'<span class="pill tabel">Bertabel</span>':'')
      +  (s.gambar&&s.gambar.unsur&&s.gambar.unsur.length?'<span class="pill gambar">Bergambar</span>':'')
      +  '<span class="materi">'+esc(s.blueprint?s.blueprint.subMateri:'')+'</span>'
      +  '<span class="pill kunci">'+esc(kunciLabel(s))+'</span>'
      +'</div>'
      +'<div class="badan">'
      +  '<p class="soal">'+esc(s.soal)+'</p>'
      +  gambarKeSvg(s.gambar)
      +  tabelHtml(s.tabel)
      +  opsiHtml(s)
      +'</div>'
      +'<details><summary>Pembahasan &amp; verifikasi</summary><div class="isi">'
      +  pembHtml(s.pembahasan)
      +  (s.verifikasi?'<p style="font-size:12px;color:var(--redup)"><em>Verifikasi:</em> '+esc(s.verifikasi)+'</p>':'')
      +'</div></details></section>';
  }).join('');

  document.querySelectorAll('[data-paket]').forEach(b=>{
    b.onclick=()=>{paketAktif=Number(b.dataset.paket);render();};
  });
  segarkanSaring();
}

/* ---------- penyaring ekspor ---------- */
/* Isi daftar "Batasi pada" mengikuti cakupan yang dipilih, dan hanya memuat
   nilai yang benar-benar ada pada hasil — supaya tidak ada pilihan yang
   menghasilkan berkas kosong. */
function segarkanSaring(){
  const pisah=$('pisah').value;
  const sel=$('saring');
  const ambil=(f)=>[...new Set(hasil.map(f))].filter(v=>v!==undefined&&v!==null);
  let opsi=[];
  if(pisah==='paket'||pisah==='paket-mapel') opsi=ambil(s=>s.paket).sort((a,b)=>a-b).map(v=>['paket:'+v,'Paket '+v]);
  else if(pisah==='mapel') opsi=ambil(s=>s.subject).map(v=>['mapel:'+v,v]);
  else if(pisah==='sesi') opsi=ambil(s=>s.kategori||'Pilihan').map(v=>['sesi:'+v,'Sesi '+v]);
  else if(pisah==='tipe') opsi=ambil(s=>s.type).map(v=>['tipe:'+v,TIPE[v]?TIPE[v].label:v]);
  else opsi=ambil(s=>s.paket).sort((a,b)=>a-b).map(v=>['paket:'+v,'Paket '+v]);

  const sebelum=sel.value;
  sel.innerHTML='<option value="">Semua &mdash; tanpa dibatasi</option>'
    +opsi.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('');
  if([...sel.options].some(o=>o.value===sebelum)) sel.value=sebelum;
  segarkanInfoEkspor();
}

function segarkanInfoEkspor(){
  if(!hasil.length){$('infoEkspor').textContent='';return;}
  const pisah=$('pisah').value;
  const saring=uraikanSaring();
  const cocok=hasil.filter(s=>
    (!saring.paket||Number(s.paket)===Number(saring.paket))
    &&(!saring.mapel||s.subject===saring.mapel)
    &&(!saring.sesi||(s.kategori||'Pilihan')===saring.sesi)
    &&(!saring.tipe||s.type===saring.tipe));
  const kunci=(s)=>({
    paket:'Paket '+s.paket, sesi:'Sesi '+(s.kategori||'Pilihan'), mapel:s.subject,
    'paket-mapel':'Paket '+s.paket+' '+s.subject, tipe:s.type,
  }[pisah]??'semua');
  const kelompok=new Set(cocok.map(kunci)).size;
  const perKelompok=$('isi').value==='keduanya'?2:1;
  const berkas=kelompok*perKelompok;
  /* Pemisahan per paket dan mapel menaruh berkasnya dalam folder per paket,
     jadi susunan itu disebut lebih dahulu — supaya jelas apa yang akan
     ditemukan sesudah arsipnya dibuka. */
  const berfolder=pisah==='paket-mapel';
  const jumlahPaket=new Set(cocok.map(s=>s.paket)).size;
  $('infoEkspor').innerHTML=cocok.length
    ? '<b>'+cocok.length+'</b> soal &rarr; <b>'+berkas+'</b> berkas PDF'
      +(berkas>1?', dibungkus jadi satu ZIP':'')
      +(berfolder&&berkas>1
        ? ' berisi <b>'+jumlahPaket+'</b> folder paket, masing-masing berisi mapelnya.'
        : '.')
    : 'Tidak ada soal yang cocok dengan pilihan ini.';
  $('ekspor').disabled=!cocok.length;
}

function uraikanSaring(){
  const v=$('saring').value;
  if(!v) return {};
  const pisahAt=v.indexOf(':');
  const jenis=v.slice(0,pisahAt), nilai=v.slice(pisahAt+1);
  return {[jenis]:nilai};
}

/* ---------- generate ---------- */
function segarkanModeCetakBiru(){
  const aktif=$('ikutCetakBiru').checked;
  $('barisPerPaket').style.display=aktif?'none':'';
  $('kotakFamili').style.opacity=aktif?'.5':'';
  document.querySelectorAll('#daftarFamili input,#pilihSemua,#kosongkan').forEach(c=>c.disabled=aktif);
  $('petunjukCetakBiru').innerHTML=aktif
    ? 'Jumlah soal per mata pelajaran dan campuran tipenya mengikuti tryout asli. '
      +'Famili dipilih otomatis, dan bagian yang belum tercakup dilaporkan apa adanya.'
    : 'Pilih sendiri famili aturannya. Jumlah soal dibagi rata ke famili yang dicentang.';
}

async function generate(){
  const st=$('status'), tombol=$('generate'), bar=$('progres');
  const fam=terpilih();
  const cetakBiru=$('ikutCetakBiru').checked;
  if(!cetakBiru&&!fam.length){st.className='status error';st.textContent='Pilih minimal satu famili aturan.';return;}

  tombol.disabled=true; bar.hidden=false; bar.removeAttribute('value');
  st.className='status'; st.textContent='Menyusun soal…';
  const t0=performance.now();
  try{
    const r=await fetch('/api/buat',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({
        seed:$('seed').value,
        paket:Number($('jumlahPaket').value),
        perPaket:Number($('perPaket').value),
        ikutCetakBiru:cetakBiru,
        famili:fam})});
    const data=await r.json();
    if(!data.ok){st.className='status error';st.textContent=data.error;return;}

    hasil=data.soal; paketAktif=0; render();
    st.className='status ok';
    st.textContent=data.soal.length+' soal dalam '+Math.round(performance.now()-t0)+' ms.';

    /* Kekurangan ditulis apa adanya. Menyembunyikannya membuat paket 190 soal
       terlihat seolah sudah paket utuh 300 soal. */
    const lama=$('catatanCakupan'); if(lama) lama.remove();
    if(data.laporan){
      const kurang=data.laporan.kekurangan.filter(k=>k.butuh>k.dapat);
      const div=document.createElement('div');
      div.id='catatanCakupan'; div.className='catatan';
      div.innerHTML='<b>'+data.laporan.dibuat+' dari '+data.laporan.diminta+' soal</b> sesuai cetak biru ('
        +Math.round(data.laporan.dibuat/data.laporan.diminta*100)+'%). '
        +(kurang.length
          ? 'Belum tercakup mesin aturan: '
            +[...new Set(kurang.map(k=>k.subject))].join(', ')
            +'. Mapel itu berupa bacaan panjang atau berbasis pengetahuan dunia nyata, '
            +'sehingga perlu jalur model.'
          : 'Seluruh cetak biru terpenuhi.');
      $('hasil').before(div);
    }
  }catch(e){ st.className='status error'; st.textContent='Gagal: '+e.message; }
  finally{ tombol.disabled=false; bar.hidden=true; }
}

/* ---------- ekspor ---------- */
async function ekspor(){
  if(!hasil.length) return;
  const st=$('status'), tombol=$('ekspor'), bar=$('progres');
  tombol.disabled=true; bar.hidden=false; bar.removeAttribute('value');
  st.className='status'; st.textContent='Menyusun PDF…';
  try{
    const r=await fetch('/api/pdf',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({
        soal:hasil, isi:$('isi').value, pisah:$('pisah').value,
        saring:uraikanSaring(), seed:$('seed').value})});
    if(!r.ok){
      let pesan='Gagal membuat berkas.';
      try{ const j=await r.json(); if(j&&j.error) pesan=j.error; }catch(e){}
      st.className='status error'; st.textContent=pesan; return;
    }
    const blob=await r.blob();
    const cd=r.headers.get('content-disposition')||'';
    const cocok=cd.match(/filename="([^"]+)"/);
    const nama=cocok?cocok[1]:'soal.pdf';
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=nama; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    const jumlah=r.headers.get('x-jumlah-berkas');
    st.className='status ok';
    st.textContent=nama+' diunduh ('+Math.round(blob.size/1024)+' KB'
      +(jumlah?', '+jumlah+' berkas di dalamnya':'')+').';
  }catch(e){ st.className='status error'; st.textContent='Gagal: '+e.message; }
  finally{ tombol.disabled=false; bar.hidden=true; }
}

$('generate').onclick=generate;
$('ekspor').onclick=ekspor;
$('pisah').onchange=segarkanSaring;
$('saring').onchange=segarkanInfoEkspor;
$('isi').onchange=segarkanInfoEkspor;
$('ikutCetakBiru').onchange=segarkanModeCetakBiru;
$('acakSeed').onclick=()=>{ $('seed').value='tka-'+Math.random().toString(36).slice(2,8); };
$('pilihSemua').onclick=()=>{document.querySelectorAll('#daftarFamili input.fam').forEach(c=>c.checked=true);segarkanHitungFamili();};
$('kosongkan').onclick=()=>{document.querySelectorAll('#daftarFamili input.fam').forEach(c=>c.checked=false);segarkanHitungFamili();};

muat();
</script></body></html>`;

/* Sisipkan perender SVG bersama ke dalam halaman. */
export const STUDIO_HTML = KERANGKA.replace("__RENDER_SVG__", sumberRenderSvg());
