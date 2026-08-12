/**
 * Halaman peninjau — satu berkas, tanpa dependensi eksternal.
 *
 * Berjalan di tiga tempat dengan berkas yang sama persis:
 *  - server lokal (`review`)     → data dari /api/data, penilaian disimpan ke disk
 *  - berkas mandiri (`snapshot`) → data ditanam di dalam berkas ini juga
 *  - statis terpisah (`--split`) → data dari ./data/snapshot.json
 *
 * Modenya dideteksi saat memuat, bukan disetel saat membangun, supaya tidak
 * pernah ada dua versi halaman yang isinya bisa berbeda.
 *
 * Data tertanam diperiksa lebih dulu supaya berkas mandiri tetap bekerja
 * di mana pun ia dibuka — termasuk lewat file:// tanpa server sama sekali.
 */
export const REVIEW_HTML = String.raw`<!doctype html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Peninjau Soal &amp; Pembahasan</title>
<style>
:root{
  --bg:#f7f8fa; --card:#fff; --ink:#1f2937; --muted:#64748b; --line:#e2e8f0;
  --navy:#1d3962; --blue:#5b95e8; --ok:#166534; --okbg:#ddf4e4;
  --warn:#7a4d00; --warnbg:#fff3cd; --bad:#991b1b; --badbg:#fee2e2;
}
@media (prefers-color-scheme:dark){:root{
  --bg:#0f172a; --card:#1e293b; --ink:#e2e8f0; --muted:#94a3b8; --line:#334155;
  --navy:#93b4e8; --okbg:#14532d; --ok:#bbf7d0; --warnbg:#422006; --warn:#fde68a;
  --badbg:#450a0a; --bad:#fecaca;
}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 system-ui,-apple-system,Segoe UI,sans-serif}
header{position:sticky;top:0;z-index:10;background:var(--navy);color:#fff;padding:.85rem 1.25rem;
  display:flex;flex-wrap:wrap;gap:1rem;align-items:center;box-shadow:0 1px 6px rgba(0,0,0,.15)}
header h1{margin:0;font-size:1.05rem;font-weight:700}
header .stat{font-size:.82rem;opacity:.9}
nav{display:flex;gap:.35rem;margin-left:auto}
nav button{background:rgba(255,255,255,.12);color:#fff;border:0;padding:.45rem .9rem;border-radius:6px;
  cursor:pointer;font:600 .85rem system-ui}
nav button.on{background:#fff;color:var(--navy)}
main{max-width:1180px;margin:0 auto;padding:1.25rem}
.banner{background:var(--warnbg);color:var(--warn);border:1px solid rgba(0,0,0,.08);border-radius:8px;
  padding:.7rem .9rem;margin-bottom:1rem;font-size:.86rem}
.filters{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-bottom:1rem;
  background:var(--card);border:1px solid var(--line);border-radius:8px;padding:.7rem .9rem}
.filters label{font-size:.82rem;color:var(--muted);display:flex;gap:.35rem;align-items:center}
select,input[type=search]{background:var(--card);color:var(--ink);border:1px solid var(--line);
  border-radius:6px;padding:.35rem .5rem;font:inherit;font-size:.85rem}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:1rem 1.15rem;margin-bottom:1rem}
.card h3{margin:0 0 .6rem;font-size:.95rem;color:var(--navy);display:flex;flex-wrap:wrap;gap:.6rem;align-items:baseline}
.tag{font:600 .7rem/1.5 system-ui;padding:.1rem .5rem;border-radius:999px;background:var(--line);color:var(--muted)}
.tag.ok{background:var(--okbg);color:var(--ok)} .tag.warn{background:var(--warnbg);color:var(--warn)}
.tag.bad{background:var(--badbg);color:var(--bad)}
.soal{white-space:pre-wrap;margin:.5rem 0;font-size:.95rem}
ol.opsi{margin:.5rem 0;padding-left:1.4rem}
ol.opsi li{margin:.2rem 0;padding:.1rem .35rem;border-radius:4px}
ol.opsi li.benar{background:var(--okbg);color:var(--ok);font-weight:600}
.sub li{list-style:none;margin-left:-1rem}
.kunci{font-weight:700;color:var(--ok);margin:.5rem 0}
.split{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:.8rem}
@media (max-width:820px){.split{grid-template-columns:1fr}}
.pane{border:1px solid var(--line);border-radius:8px;padding:.8rem}
.pane h4{margin:0 0 .5rem;font-size:.82rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
.pane.ai{border-color:var(--blue)}
.pane.buta{border-color:var(--muted)}
textarea{width:100%;min-height:190px;background:var(--bg);color:var(--ink);border:1px solid var(--line);
  border-radius:6px;padding:.6rem;font:inherit;font-size:.88rem;resize:vertical}
.pemb p{margin:.4rem 0}.pemb em{color:var(--muted);font-style:normal;font-weight:600}
.pemb ol{padding-left:1.3rem;margin:.4rem 0}.pemb ul{padding-left:1.1rem;margin:.4rem 0;color:var(--muted)}
.pemb.teks{white-space:pre-wrap}
.score{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin-top:.8rem;padding-top:.7rem;border-top:1px dashed var(--line)}
.score button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;
  padding:.35rem .75rem;cursor:pointer;font:600 .82rem system-ui}
.score button.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.score input[type=text]{flex:1;min-width:180px;background:var(--bg);color:var(--ink);
  border:1px solid var(--line);border-radius:6px;padding:.35rem .5rem;font:inherit;font-size:.85rem}
.saved{font-size:.78rem;color:var(--ok);opacity:0;transition:opacity .2s}.saved.on{opacity:1}
.reveal{font:600 .78rem system-ui;color:var(--blue);background:none;border:0;cursor:pointer;padding:0;text-decoration:underline}
.notes{margin:.6rem 0 0;padding-left:1.1rem;font-size:.83rem;color:var(--muted)}
.empty{text-align:center;padding:3rem 1rem;color:var(--muted)}
.metric{font:600 .75rem system-ui;color:var(--muted)}
.bar{height:5px;border-radius:3px;background:var(--line);overflow:hidden;margin:.2rem 0 .5rem;max-width:220px}
.bar>i{display:block;height:100%;background:var(--blue)}
table{width:100%;border-collapse:collapse;font-size:.88rem}
th,td{text-align:left;padding:.45rem .6rem;border-bottom:1px solid var(--line)}
th{color:var(--muted);font-size:.78rem;text-transform:uppercase;letter-spacing:.04em}
a{color:var(--blue)}
.tools{display:flex;gap:.5rem;align-items:center;margin-left:auto}
.tools button{background:var(--card);border:1px solid var(--line);color:var(--ink);border-radius:6px;
  padding:.3rem .7rem;cursor:pointer;font:600 .8rem system-ui}
.primary{background:var(--navy);color:#fff;border:0;border-radius:6px;padding:.5rem 1.1rem;
  cursor:pointer;font:600 .88rem system-ui}
.primary:disabled{opacity:.55;cursor:progress}
.form{display:flex;flex-wrap:wrap;gap:.75rem;align-items:end}
.form label{display:flex;flex-direction:column;gap:.25rem;font-size:.8rem;color:var(--muted)}
.form select,.form input{min-width:150px}
.status{margin:.8rem 0 0;font-size:.86rem}
.status.err{color:var(--bad)} .status.ok{color:var(--ok)}
.spin{display:inline-block;width:.8em;height:.8em;border:2px solid var(--line);
  border-top-color:var(--navy);border-radius:50%;animation:sp .7s linear infinite;vertical-align:-1px}
@keyframes sp{to{transform:rotate(360deg)}}
</style></head><body>
<header>
  <h1 id="judul">Peninjau Soal &amp; Pembahasan</h1>
  <span class="stat" id="stat"></span>
  <nav>
    <button data-tab="bandingkan" class="on">Bandingkan</button>
    <button data-tab="paket">Paket</button>
    <button data-tab="buat">Buat Soal</button>
    <button data-tab="ringkasan">Ringkasan</button>
  </nav>
</header>
<main>
  <div id="banner"></div>
  <div class="filters" id="filters"></div>
  <div id="isi"><div class="empty">Memuat…</div></div>
</main>
<script id="snapshot-data" type="application/json">__SNAPSHOT_DATA__</script>
<script>/*__SIMILARITY__*/</script>
<script>/*__TEMPLATE__*/</script>
<script>
const S = { tab:'bandingkan', data:null, mode:'server', buta:false, mesin:'template',
            f:{ subject:'', paket:'', cari:'', hanya:'' }, lokal:{} };
const LS_KEY = 'penilaian-pembahasan-v1';
const esc = (s) => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* Urutan panel pada mode buta harus tetap sama setiap kali halaman dibuka,
   tetapi tidak bisa ditebak penilai. Diturunkan dari id soal. */
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const timDiKiri = (id) => (hash(String(id)) & 1) === 0;

function muatLokal(){ try{ S.lokal = JSON.parse(localStorage.getItem(LS_KEY)||'{}'); }catch{ S.lokal={}; } }
function simpanLokal(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(S.lokal)); }catch{} }
const penilaianOf = (it) => (S.mode==='static' ? S.lokal[it.id] : it.penilaian) || null;

async function load(){
  /* 1. Data tertanam di berkas ini, hasil perintah snapshot. Dicek lebih dulu
        supaya berkas mandiri jalan di mana saja, termasuk dibuka lewat file://. */
  const embed = document.getElementById('snapshot-data');
  const tertanam = embed ? embed.textContent.trim() : '';
  if(tertanam && tertanam.charAt(0) === '{'){
    S.mode='static'; S.data = JSON.parse(tertanam); muatLokal();
    document.getElementById('judul').textContent = S.data.event;
    return render();
  }

  /* 2. Server peninjau lokal. */
  let r = null;
  try { r = await fetch('/api/data'); if(!r.ok) r = null; } catch { r = null; }
  if(r){ S.mode='server'; S.data = await r.json(); }
  else {
    /* 3. Snapshot terpisah di sebelah berkas ini, hasil snapshot --split. */
    S.mode='static';
    let r2 = null;
    try { r2 = await fetch('./data/snapshot.json'); } catch {}
    if(!r2 || !r2.ok){
      throw new Error(
        'data tidak ditemukan. Berkas ini butuh data/snapshot.json di sebelahnya, ' +
        'atau jalankan: node src/cli.mjs snapshot — untuk membuat berkas mandiri yang datanya sudah di dalam.');
    }
    S.data = await r2.json();
    muatLokal();
  }
  document.getElementById('judul').textContent = S.data.event;
  render();
}

function updateStat(){
  const s=S.data.ringkasan;
  const dinilai = S.mode==='static'
    ? Object.values(S.lokal).filter(n=>n&&n.pemenang).length
    : S.data.bandingkan.filter(x=>x.penilaian&&x.penilaian.pemenang).length;
  document.getElementById('stat').textContent =
    s.terpecahkan+'/'+s.soalAsli+' soal dibahas · '+s.hasilRegenerate+' soal regenerate · '+dinilai+' sudah dinilai';
}

function renderBanner(){
  const b=document.getElementById('banner');
  if(S.mode!=='static'){ b.innerHTML=''; return; }
  const d = S.data.dibuatPada ? new Date(S.data.dibuatPada).toLocaleString('id-ID') : 'tidak diketahui';
  b.innerHTML='<div class="banner">Versi web statis. Data dibekukan pada '+esc(d)+
    ', dan penilaian Anda tersimpan di peramban ini saja — unduh rekap CSV sebelum membersihkan data peramban. '+
    'Setiap penilai menilai secara terpisah, lalu CSV-nya digabung.</div>';
}

function opsiHtml(item){
  if(!item.opsi || !item.opsi.length) return '';
  const isSub = item.type === 'SUB_QUESTIONS';
  const kunciArr = String(item.kunci||'').split(/[,\s]+/).filter(Boolean);
  const li = item.opsi.map((o,j)=>{
    if(isSub){
      const m = String(item.kunci||'').match(new RegExp('(?:^|\\s)'+(j+1)+'\\)\\s*([^\\s]+)'));
      return '<li><b>'+esc(m?m[1]:'?')+'</b> — '+esc(o)+'</li>';
    }
    const huruf='ABCDE'[j];
    return '<li class="'+(kunciArr.includes(huruf)?'benar':'')+'">'+esc(o)+'</li>';
  }).join('');
  return '<ol class="opsi '+(isSub?'sub':'')+'" '+(isSub?'':'type="A"')+'>'+li+'</ol>';
}

function pembHtml(p){
  if(!p) return '<p class="metric">Belum ada pembahasan.</p>';
  if(typeof p === 'string') return '<div class="pemb teks">'+esc(p)+'</div>';
  let h='<div class="pemb">';
  if(p.konsep) h+='<p><em>Konsep:</em> '+esc(p.konsep)+'</p>';
  if(p.langkah&&p.langkah.length) h+='<ol>'+p.langkah.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ol>';
  if(p.kesimpulan) h+='<p><em>Kesimpulan:</em> '+esc(p.kesimpulan)+'</p>';
  if(p.distraktor&&p.distraktor.length)
    h+='<ul>'+p.distraktor.map(d=>'<li><b>'+esc(d.opsi)+'</b> — '+esc(d.alasan)+'</li>').join('')+'</ul>';
  return h+'</div>';
}

function badges(it){
  let h='';
  if(it.galat&&it.galat.length) h+='<span class="tag bad">'+it.galat.length+' galat</span>';
  if(it.peringatan&&it.peringatan.length) h+='<span class="tag warn">'+it.peringatan.length+' catatan</span>';
  if(it.keyakinan&&it.keyakinan!=='tinggi') h+='<span class="tag warn">kunci: '+esc(it.keyakinan)+'</span>';
  if(!h) h='<span class="tag ok">bersih</span>';
  return h;
}

function catatanHtml(it){
  const all=[...(it.galat||[]),...(it.peringatan||[])];
  if(it.catatanKeraguan) all.unshift('Kunci diragukan: '+it.catatanKeraguan);
  if(!all.length) return '';
  return '<ul class="notes">'+all.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
}

/* Mode buta hanya masuk akal bila kedua pembahasan sudah ada berdampingan. */
const bisaButa = (it) => Boolean(it.pembahasanTim);

function panelBandingkan(it){
  const aiHtml = pembHtml(it.pembahasan);
  const timHtml = it.pembahasanTim
    ? pembHtml(it.pembahasanTim)
    : '<textarea data-tim="'+esc(it.id)+'" placeholder="Tempel pembahasan versi tim di sini untuk dibandingkan berdampingan.">'
      + esc((penilaianOf(it)||{}).pembahasanTim||'') + '</textarea>';

  if(S.buta && bisaButa(it)){
    const kiriTim = timDiKiri(it.id);
    const kiri = kiriTim ? timHtml : aiHtml;
    const kanan = kiriTim ? aiHtml : timHtml;
    return '<div class="split">'
      + '<div class="pane buta"><h4>Versi A</h4>'+kiri+'</div>'
      + '<div class="pane buta"><h4>Versi B</h4>'+kanan+'</div></div>';
  }
  return '<div class="split">'
    + '<div class="pane"><h4>Pembahasan tim akademik</h4>'+timHtml+'</div>'
    + '<div class="pane ai"><h4>Pembahasan AI</h4>'+aiHtml+'</div></div>';
}

function scoreBar(it){
  const p=penilaianOf(it)||{};
  const buta = S.buta && bisaButa(it);
  const kiriTim = timDiKiri(it.id);
  /* Di mode buta tombolnya menyebut A/B, tetapi yang disimpan tetap pemenang
     sebenarnya (ai/tim), supaya rekapnya bisa langsung dijumlah. */
  const opsi = buta
    ? [[kiriTim?'tim':'ai','Versi A lebih baik'],[kiriTim?'ai':'tim','Versi B lebih baik'],['seri','Setara']]
    : [['ai','Pembahasan AI lebih baik'],['tim','Pembahasan tim lebih baik'],['seri','Setara']];
  const reveal = buta && p.pemenang
    ? ' <button class="reveal" data-reveal="'+esc(it.id)+'">Versi A = '+(kiriTim?'tim':'AI')+'</button>' : '';
  return '<div class="score" data-id="'+esc(it.id)+'">'
    + opsi.map(([v,l])=>'<button data-skor="'+v+'" class="'+(p.pemenang===v?'on':'')+'">'+l+'</button>').join('')
    + '<input type="text" placeholder="Catatan peninjau (opsional)" value="'+esc(p.catatan||'')+'">'
    + '<span class="saved">tersimpan</span>'+reveal+'</div>';
}

function renderBandingkan(){
  let list = S.data.bandingkan;
  if(S.f.subject) list=list.filter(x=>x.subject===S.f.subject);
  if(S.f.cari){const q=S.f.cari.toLowerCase();list=list.filter(x=>(x.soal||'').toLowerCase().includes(q));}
  if(S.f.hanya==='ragu') list=list.filter(x=>x.keyakinan&&x.keyakinan!=='tinggi');
  if(S.f.hanya==='catatan') list=list.filter(x=>(x.peringatan&&x.peringatan.length)||(x.galat&&x.galat.length));
  if(S.f.hanya==='belum') list=list.filter(x=>{const p=penilaianOf(x);return !p||!p.pemenang;});

  if(!list.length) return '<div class="empty">Tidak ada soal yang cocok dengan saringan ini.</div>';

  return list.map(it=>{
    const bp=it.blueprint||{};
    return '<section class="card">'
      + '<h3>'+esc(it.subject)+' · soal '+it.nomor+' '+badges(it)
      + '<span class="tag">'+esc(bp.levelKognitif||'')+' '+esc(bp.kesulitan||'')+'</span></h3>'
      + '<div class="soal">'+esc(it.soal)+'</div>'
      + (it.media&&it.media.length?'<p class="metric">'+it.media.length+' gambar: '+it.media.map(u=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">lihat</a>').join(' · ')+'</p>':'')
      + opsiHtml(it)
      + '<div class="kunci">Kunci: '+esc(it.kunci)+'</div>'
      + catatanHtml(it)
      + panelBandingkan(it)
      + scoreBar(it)
      + '</section>';
  }).join('');
}

function renderPaket(){
  let list=S.data.paket;
  if(S.f.paket) list=list.filter(x=>String(x.paket)===S.f.paket);
  if(S.f.subject) list=list.filter(x=>x.subject===S.f.subject);
  if(S.f.cari){const q=S.f.cari.toLowerCase();list=list.filter(x=>(x.soal||'').toLowerCase().includes(q));}
  if(S.f.hanya==='catatan') list=list.filter(x=>(x.peringatan&&x.peringatan.length)||(x.galat&&x.galat.length));

  if(!list.length) return '<div class="empty">Belum ada soal hasil regenerate.</div>';

  return list.slice(0,300).map(it=>{
    const k=it.kemiripan, pct=k?Math.round(k.cosine*100):0;
    return '<section class="card">'
      + '<h3>Paket '+it.paket+' · '+esc(it.subject)+' · slot soal '+it.nomor+' '+badges(it)
      + (it.konteks?'<span class="tag">'+esc(it.konteks)+'</span>':'')+'</h3>'
      + (k?'<div class="metric">Kemiripan tertinggi terhadap soal lain: '+pct+'%'
          + '<div class="bar"><i style="width:'+Math.min(100,pct)+'%"></i></div></div>':'')
      + '<div class="split">'
      +   '<div class="pane"><h4>Soal asli (acuan)</h4><div class="soal">'
      +     esc(it.asal?it.asal.soal:'(tidak ditemukan)')+'</div>'
      +     (it.asal?opsiHtml({opsi:it.asal.opsi,type:it.type,kunci:''}):'')+'</div>'
      +   '<div class="pane ai"><h4>Soal baru</h4><div class="soal">'+esc(it.soal)+'</div>'
      +     opsiHtml(it)+'<div class="kunci">Kunci: '+esc(it.kunci)+'</div></div>'
      + '</div>'
      + catatanHtml(it)
      + '<details style="margin-top:.7rem"><summary class="metric" style="cursor:pointer">Pembahasan &amp; verifikasi</summary>'
      +   pembHtml(it.pembahasan)
      +   (it.verifikasi?'<p class="metric">Verifikasi penulis: '+esc(it.verifikasi)+'</p>':'')
      + '</details></section>';
  }).join('') + (list.length>300?'<div class="empty">Menampilkan 300 dari '+list.length+' soal. Persempit saringan untuk melihat sisanya.</div>':'');
}

/* ── Tab Buat Soal ─────────────────────────────────────────────────────────
   Generator per permintaan. Batasnya disengaja: satu sampai tiga soal sekali
   klik. Pekerjaan borongan 3.000 soal tetap dijalankan dari mesin sendiri,
   karena butuh berjam-jam dan hasil antaranya harus tersimpan.
   Soal yang dihasilkan langsung diadu dengan seluruh korpus yang ada di
   halaman ini, memakai mesin anti-duplikasi yang sama dengan versi lokal. */

let korpus = null;
function korpusHalaman(){
  if(korpus || !window.SIM) return korpus;
  korpus = new window.SIM.Corpus();
  S.data.bandingkan.forEach(q=>korpus.add(window.SIM.buildProfile(
    {id:'asli:'+q.id, slot:q.id, subject:q.subject, text:q.soal, choices:q.opsi})));
  S.data.paket.forEach(g=>korpus.add(window.SIM.buildProfile(
    {id:g.id, slot:g.slot, subject:g.subject, text:g.soal, choices:g.opsi})));
  return korpus;
}

function renderBuat(){
  const list=S.data.bandingkan;
  const adaTpl=Boolean(window.TPL && window.TPL.FAMILI && window.TPL.FAMILI.length);

  const pilihMesin='<label>Mesin<select id="bMesin">'
    + (adaTpl?'<option value="template"'+(S.mesin!=='llm'?' selected':'')+'>Aturan — tanpa API, seketika</option>':'')
    + '<option value="llm"'+(S.mesin==='llm'||!adaTpl?' selected':'')+'>Model bahasa — butuh API key</option>'
    + '</select></label>';

  if(adaTpl && S.mesin!=='llm'){
    const opsiFam=window.TPL.FAMILI.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.subject)+' — '+esc(f.subMateri)+'</option>').join('');
    return '<section class="card"><h3>Buat soal dari famili aturan</h3>'
      + '<p class="metric">Soal disusun oleh aturan, bukan oleh model bahasa. Karena aturannya '
      + 'yang menyusun soal sekaligus menghitung jawabannya, kuncinya benar menurut konstruksi — '
      + 'tidak perlu diverifikasi ulang. Tidak ada panggilan API, tidak ada biaya, dan hasilnya '
      + 'muncul seketika. Batasnya: hanya untuk soal yang bisa dirumuskan.</p>'
      + '<div class="form" style="margin-top:.8rem">'
      +   pilihMesin
      +   '<label>Famili aturan<select id="bFamili">'+opsiFam+'</label>'
      +   '<label>Jumlah<select id="bJumlah"><option>1</option><option>2</option><option>3</option><option>5</option></select></label>'
      +   '<button class="primary" id="bGo">Buat soal</button>'
      + '</div>'
      + '<div class="status" id="bStatus"></div>'
      + '</section><div id="bHasil"></div>';
  }

  if(!list.length) return '<div class="empty">Belum ada soal yang punya kisi-kisi. Jalankan tahap solve dulu.</div>';

  const opsiSlot=list.map(q=>'<option value="'+esc(q.id)+'">'+esc(q.subject)+' · soal '+q.nomor+
    ' — '+esc((q.blueprint&&q.blueprint.subMateri)||'')+'</option>').join('');

  return '<section class="card"><h3>Buat soal baru dari kisi-kisi</h3>'
    + '<p class="metric">Pilih satu soal acuan. Soal baru akan mengukur kompetensi yang sama '
    + 'dengan konteks, angka, dan opsi yang seluruhnya berbeda, lalu langsung diperiksa '
    + 'terhadap '+(list.length+S.data.paket.length)+' soal yang sudah ada di halaman ini. '
    + 'Jalur ini memanggil model bahasa, jadi butuh ANTHROPIC_API_KEY di Vercel dan makan waktu satu sampai tiga menit.</p>'
    + '<div class="form" style="margin-top:.8rem">'
    +   pilihMesin
    +   '<label>Soal acuan<select id="bSlot">'+opsiSlot+'</select></label>'
    +   '<label>Jumlah<select id="bJumlah"><option>1</option><option>2</option><option>3</option></select></label>'
    +   '<button class="primary" id="bGo">Buat soal</button>'
    + '</div>'
    + '<div class="status" id="bStatus"></div>'
    + '</section><div id="bHasil"></div>';
}

/* Mesin aturan berjalan penuh di peramban: tidak ada permintaan jaringan sama sekali. */
function jalankanBuatTemplate(){
  const famId=document.getElementById('bFamili').value;
  const jumlah=Number(document.getElementById('bJumlah').value)||1;
  const st=document.getElementById('bStatus');
  const fam=window.TPL.FAMILI.find(f=>f.id===famId);
  if(!fam) return;

  const t0=performance.now();
  const korpus=korpusHalaman();
  const {hasil, ditolak}=window.TPL.generateDariFamili(fam, jumlah, {
    seed:'web-'+Date.now(), korpus, thresholds:window.SIM.DEFAULT_THRESHOLDS });
  const ms=Math.round(performance.now()-t0);

  hasilTerakhir=hasil.map(h=>({soal:h.soal, opsi:h.opsi, kunci:h.kunci, konteks:h.konteks,
    pembahasan:h.pembahasan, verifikasi:h.verifikasi}));

  document.getElementById('bHasil').innerHTML = hasil.map((h,i)=>
    kartuHasil(hasilTerakhir[i], {ok:true, reasons:[], worst:h.kemiripanTertinggi?
      {against:h.kemiripanTertinggi.terhadap, metrics:{tfidfCosine:h.kemiripanTertinggi.cosine}}:null}, i)
  ).join('');

  st.className='status ok';
  st.textContent=hasil.length+' soal dibuat dalam '+ms+' ms tanpa panggilan API. '
    +(ditolak.length?ditolak.length+' percobaan ditolak penyaring duplikasi. ':'')
    +'Kunci jawaban dihitung oleh aturan yang menyusun soalnya.';

  pasangTombolSalin(famId);
}

function pasangTombolSalin(slotId){
  document.querySelectorAll('[data-salin]').forEach(b=>{
    b.onclick=()=>{
      const v=hasilTerakhir[Number(b.dataset.salin)];
      navigator.clipboard.writeText(JSON.stringify({varian:[{...v,slot:slotId,paket:1}]},null,2))
        .then(()=>{b.textContent='tersalin';setTimeout(()=>b.textContent='Salin JSON',1200);});
    };
  });
}

function kartuHasil(v, cek, idx){
  const opsi=(v.opsi||[]).map((o,j)=>{
    const isSub=Array.isArray(v.kunci);
    if(isSub && v.labelOpsi) return '<li><b>'+esc(v.kunci[j]||'?')+'</b> — '+esc(o)+'</li>';
    const huruf='ABCDE'[j];
    return '<li class="'+(String(v.kunci).toUpperCase().includes(huruf)?'benar':'')+'">'+esc(o)+'</li>';
  }).join('');

  const lolos=cek.ok;
  const pct=cek.worst?Math.round(cek.worst.metrics.tfidfCosine*100):0;

  return '<section class="card">'
    + '<h3>Soal baru '+(idx+1)+' '
    + (lolos?'<span class="tag ok">lolos penyaring</span>'
            :'<span class="tag bad">ditolak — terlalu mirip</span>')
    + (v.konteks?'<span class="tag">'+esc(v.konteks)+'</span>':'')+'</h3>'
    + (!lolos?'<p class="status err">'+esc(cek.reasons.join('; '))+' (mirip dengan '+esc(cek.worst?cek.worst.against:'?')+')</p>':'')
    + '<div class="metric">Kemiripan tertinggi: '+pct+'%<div class="bar"><i style="width:'+Math.min(100,pct)+'%"></i></div></div>'
    + '<div class="soal">'+esc(v.soal)+'</div>'
    + '<ol class="opsi" type="A">'+opsi+'</ol>'
    + '<div class="kunci">Kunci: '+esc(Array.isArray(v.kunci)?v.kunci.join(', '):v.kunci)+'</div>'
    + pembHtml(v.pembahasan)
    + (v.verifikasi?'<p class="metric">Verifikasi penulis: '+esc(v.verifikasi)+'</p>':'')
    + '<div class="score"><button class="tools" data-salin="'+idx+'">Salin JSON</button>'
    +   '<span class="metric">Simpan ke bank soal lewat data/manual/inbox lalu jalankan: node src/cli.mjs import</span></div>'
    + '</section>';
}

let hasilTerakhir=[];

async function jalankanBuat(){
  const slotId=document.getElementById('bSlot').value;
  const jumlah=Number(document.getElementById('bJumlah').value)||1;
  const st=document.getElementById('bStatus');
  const go=document.getElementById('bGo');
  const q=S.data.bandingkan.find(x=>x.id===slotId);
  if(!q) return;

  go.disabled=true;
  st.className='status';
  st.innerHTML='<span class="spin"></span> Menyusun '+jumlah+' soal baru. Ini bisa satu sampai tiga menit — jangan tutup halaman.';
  document.getElementById('bHasil').innerHTML='';

  const hindari=S.data.paket.filter(g=>g.slot===slotId).map(g=>g.konteks).filter(Boolean);
  if(q.blueprint&&q.blueprint.konteks) hindari.push(q.blueprint.konteks);

  try{
    const r=await fetch('/api/generate',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({slot:q.id,subject:q.subject,type:q.type,soalAcuan:q.soal,
        opsiAcuan:q.opsi,labelOpsi:q.labelOpsi,blueprint:q.blueprint,
        hindariKonteks:hindari,jumlah})});

    if(r.status===404){
      st.className='status err';
      st.textContent='Fungsi /api/generate tidak ada. Ini versi statis tanpa backend — '
        +'deploy folder web/ ke Vercel agar tab ini berfungsi.';
      return;
    }
    const data=await r.json();
    if(!data.ok){ st.className='status err'; st.textContent=data.error||'Gagal.'; return; }

    hasilTerakhir=data.varian||[];
    const c=korpusHalaman();
    const kartu=hasilTerakhir.map((v,i)=>{
      let cek={ok:true,reasons:[],worst:null};
      if(c){
        cek=c.score(window.SIM.buildProfile(
          {id:'baru:'+i,slot:slotId,subject:q.subject,text:v.soal,choices:v.opsi}),
          {thresholds:window.SIM.DEFAULT_THRESHOLDS});
      }
      return kartuHasil(v,cek,i);
    }).join('');

    const lolos=hasilTerakhir.length;
    st.className='status ok';
    st.textContent=lolos+' soal dihasilkan memakai '+(data.model||'model')+'. '
      +'Token keluar '+(data.pemakaian?data.pemakaian.keluar.toLocaleString('id-ID'):'?')+'.';
    document.getElementById('bHasil').innerHTML=kartu;

    pasangTombolSalin(slotId);
  }catch(e){
    st.className='status err';
    st.textContent='Gagal menghubungi /api/generate: '+e.message;
  }finally{ go.disabled=false; }
}

function rekapPenilaian(){
  return S.data.bandingkan.map(x=>({it:x,p:penilaianOf(x)})).filter(r=>r.p&&r.p.pemenang);
}

function renderRingkasan(){
  const d=S.data, s=d.ringkasan;
  const nilai=rekapPenilaian();
  const tally={ai:0,tim:0,seri:0};
  nilai.forEach(r=>tally[r.p.pemenang]++);
  const total=nilai.length||1;

  const perMapel={};
  d.bandingkan.forEach(x=>{
    const m=perMapel[x.subject]=perMapel[x.subject]||{total:0,ragu:0,catatan:0};
    m.total++;
    if(x.keyakinan&&x.keyakinan!=='tinggi') m.ragu++;
    if((x.peringatan||[]).length) m.catatan++;
  });

  let h='<section class="card"><h3>Hasil adu pembahasan'
    +'<span class="tools"><button id="unduhCsv">Unduh rekap CSV</button></span></h3>';
  if(!nilai.length){
    h+='<p class="metric">Belum ada soal yang dinilai. Buka tab Bandingkan, lalu pilih pemenangnya.</p>';
  }else{
    h+='<table><tr><th>Penilaian</th><th>Jumlah</th><th>Porsi</th></tr>'
      +'<tr><td>Pembahasan AI lebih baik</td><td>'+tally.ai+'</td><td>'+Math.round(tally.ai/total*100)+'%</td></tr>'
      +'<tr><td>Pembahasan tim lebih baik</td><td>'+tally.tim+'</td><td>'+Math.round(tally.tim/total*100)+'%</td></tr>'
      +'<tr><td>Setara</td><td>'+tally.seri+'</td><td>'+Math.round(tally.seri/total*100)+'%</td></tr></table>'
      +'<p class="metric" style="margin-top:.7rem">Dinilai '+nilai.length+' dari '+s.terpecahkan+' soal.'
      +(s.punyaPembahasanTim?' Pembahasan tim tersedia untuk '+s.punyaPembahasanTim+' soal.':'')+'</p>';
  }
  h+='</section>';

  h+='<section class="card"><h3>Kondisi per mata pelajaran</h3><table>'
    +'<tr><th>Mata pelajaran</th><th>Soal dibahas</th><th>Kunci perlu dicek</th><th>Ada catatan</th></tr>'
    + Object.entries(perMapel).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+v.total+'</td><td>'+v.ragu+'</td><td>'+v.catatan+'</td></tr>').join('')
    +'</table></section>';

  if(d.laporanVerifikasi){
    const lv=d.laporanVerifikasi, temuan=(lv.duplikasi&&lv.duplikasi.temuan)||[];
    h+='<section class="card"><h3>Laporan verifikasi terakhir</h3>'
      +'<p class="metric">Diperiksa '+(lv.duplikasi?lv.duplikasi.diperiksa:0)+' soal · '
      +temuan.length+' pasangan melewati ambang kemiripan · '
      +((lv.validasi&&lv.validasi.bergalat)||[]).length+' butir bergalat.</p>';
    if(temuan.length) h+='<table><tr><th>Soal</th><th>Mirip dengan</th><th>Alasan</th></tr>'
      +temuan.slice(0,25).map(t=>'<tr><td>'+esc(t.id)+'</td><td>'+esc(t.duplikatDengan)+'</td><td>'+esc((t.alasan||[]).join('; '))+'</td></tr>').join('')+'</table>';
    h+='</section>';
  }
  return h;
}

function unduhCsv(){
  const rows=rekapPenilaian();
  const headers=['id','mapel','nomor','pemenang','catatan','mode'];
  const cell=(v)=>{const s=String(v??'');return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  const csv=[headers.join(',')].concat(rows.map(r=>[
    r.it.id,r.it.subject,r.it.nomor,r.p.pemenang,r.p.catatan||'',r.p.mode||'terbuka'
  ].map(cell).join(','))).join('\n');
  const blob=new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='penilaian-pembahasan.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

function renderFilters(){
  const subjects=[...new Set(S.data.bandingkan.map(x=>x.subject))].sort();
  const paket=S.data.ringkasan.paketTersedia||[];
  let h='';
  if(S.tab!=='ringkasan'){
    h+='<label>Mata pelajaran <select id="fSubject"><option value="">semua</option>'
      + subjects.map(s=>'<option'+(S.f.subject===s?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
    if(S.tab==='paket'&&paket.length)
      h+='<label>Paket <select id="fPaket"><option value="">semua</option>'
        + paket.map(p=>'<option value="'+p+'"'+(S.f.paket==String(p)?' selected':'')+'>Paket '+p+'</option>').join('')+'</select></label>';
    h+='<label>Tampilkan <select id="fHanya"><option value="">semua</option>'
      + (S.tab==='bandingkan'?'<option value="ragu"'+(S.f.hanya==='ragu'?' selected':'')+'>kunci perlu dicek</option>'
        +'<option value="belum"'+(S.f.hanya==='belum'?' selected':'')+'>belum dinilai</option>':'')
      + '<option value="catatan"'+(S.f.hanya==='catatan'?' selected':'')+'>ada catatan/galat</option></select></label>';
    h+='<label>Cari <input type="search" id="fCari" placeholder="kata dalam soal" value="'+esc(S.f.cari)+'"></label>';
    if(S.tab==='bandingkan'&&S.data.ringkasan.punyaPembahasanTim)
      h+='<label style="margin-left:auto"><input type="checkbox" id="fButa"'+(S.buta?' checked':'')+'> Mode buta '
        +'<span class="metric">(sembunyikan mana AI, mana tim)</span></label>';
  }
  return h;
}

function render(){
  updateStat();
  renderBanner();
  const f=document.getElementById('filters');
  f.innerHTML=renderFilters();
  f.style.display=(S.tab==='ringkasan'||S.tab==='buat')?'none':'flex';
  document.getElementById('isi').innerHTML =
    S.tab==='bandingkan'?renderBandingkan()
    :S.tab==='paket'?renderPaket()
    :S.tab==='buat'?renderBuat()
    :renderRingkasan();
  wire();
}

let timer=null;
function simpan(id,node){
  const card=node.closest('.card');
  const ta=card.querySelector('textarea[data-tim]');
  const inp=card.querySelector('.score input[type=text]');
  const on=card.querySelector('.score button.on');
  const item=S.data.bandingkan.find(x=>x.id===id);
  const body={ id,
    pembahasanTim: ta?ta.value:(item&&item.pembahasanTim)||'',
    catatan: inp?inp.value:'',
    pemenang: on?on.dataset.skor:null,
    mode: (S.buta&&item&&bisaButa(item))?'buta':'terbuka' };
  body.skor = body.pemenang ? 1 : 0;

  const tandai=()=>{const s=card.querySelector('.saved'); if(s){s.classList.add('on'); setTimeout(()=>s.classList.remove('on'),1200);} updateStat();};

  if(S.mode==='static'){ S.lokal[id]={...body,savedAt:new Date().toISOString()}; simpanLokal(); tandai(); }
  else fetch('/api/penilaian',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(tandai);
}

function wire(){
  const bind=(id,key)=>{const e=document.getElementById(id); if(e) e.onchange=()=>{S.f[key]=e.value;render();};};
  bind('fSubject','subject'); bind('fPaket','paket'); bind('fHanya','hanya');
  const cari=document.getElementById('fCari');
  if(cari) cari.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{S.f.cari=cari.value;render();},250);};
  const buta=document.getElementById('fButa');
  if(buta) buta.onchange=()=>{S.buta=buta.checked;render();};

  document.querySelectorAll('.score button[data-skor]').forEach(b=>{
    b.onclick=()=>{
      const bar=b.closest('.score'), aktif=b.classList.contains('on');
      bar.querySelectorAll('button[data-skor]').forEach(x=>x.classList.remove('on'));
      if(!aktif) b.classList.add('on');
      simpan(bar.dataset.id,b);
      if(S.buta) render();
    };
  });
  document.querySelectorAll('.score input[type=text]').forEach(i=>{
    i.onchange=()=>simpan(i.closest('.score').dataset.id,i);
  });
  document.querySelectorAll('textarea[data-tim]').forEach(t=>{
    t.onchange=()=>simpan(t.dataset.tim,t);
  });
  const unduh=document.getElementById('unduhCsv');
  if(unduh) unduh.onclick=unduhCsv;
  const mesin=document.getElementById('bMesin');
  if(mesin) mesin.onchange=()=>{S.mesin=mesin.value;render();};
  const go=document.getElementById('bGo');
  if(go) go.onclick=()=>{
    const pakaiTpl = S.mesin!=='llm' && window.TPL && window.TPL.FAMILI && window.TPL.FAMILI.length;
    return pakaiTpl ? jalankanBuatTemplate() : jalankanBuat();
  };
}

document.querySelectorAll('nav button').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('nav button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); S.tab=b.dataset.tab; render();
  };
});

load().catch(e=>{document.getElementById('isi').innerHTML='<div class="empty">Gagal memuat data: '+esc(e.message)+'</div>';});
</script></body></html>`;
