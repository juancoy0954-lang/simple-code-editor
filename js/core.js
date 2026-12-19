/* Kodeku: dasar. Fungsi bantu, ikon, keadaan proyek, penyimpanan, dialog, menu lembar, dan simpan file. */
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var SC_O='<script>',SC_C='<'+'/script>';
var CDN='https://cdn.jsdelivr.net/npm/';
var KEY='kodeku:v1';

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function escA(s){return esc(s).replace(/"/g,'&quot;')}

/* ---------- ikon ---------- */
var IP={
menu:'M3 6h18M3 12h18M3 18h18',search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
play:'M7 4.5l12 7.5-12 7.5z',dots:'M12 5v.01M12 12v.01M12 19v.01',
filePlus:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9 14h6',
folderPlus:'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 11v5M9.5 13.5h5',
upload:'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
x:'M6 6l12 12M18 6L6 18',chevDown:'M6 9l6 6 6-6',chevUp:'M6 15l6-6 6 6',
file:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5',
folder:'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
back:'M19 12H5M11 6l-6 6 6 6',refresh:'M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4',
trash:'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3',
edit:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',copy:'M9 9h10v11H9zM5 15V4h10',
download:'M12 4v12M7 11l5 5 5-5M4 20h16',
sun:'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
archive:'M3 4h18v4H3zM5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4',
braces:'M8 4C6 4 5 5 5 7v2c0 1.5-1 2.5-2 3 1 .5 2 1.5 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.5 1 2.5 2 3-1 .5-2 1.5-2 3v2c0 2-1 3-3 3',
eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',
save:'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'
};
function ic(n,c){return '<svg class="ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n==='dots'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IP[n]+'"/></svg>'}

/* ---------- keadaan dan penyimpanan ---------- */
var S,memOnly=false;
function starter(){
  return {name:'Proyek saya',files:{
'index.html':{c:'<!doctype html>\n<html lang="id">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Halo Kodeku</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <main>\n    <h1>Halo dari Kodeku</h1>\n    <p>Ubah file ini, lalu tekan Jalankan.</p>\n    <button id="btn">Klik saya</button>\n    <p id="out"></p>\n  </main>\n  <script src="script.js"><\/script>\n</body>\n</html>\n'},
'style.css':{c:':root {\n  --warna: #0b8a7b;\n}\n\nbody {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  background: #f4f7f8;\n  color: #1c2a31;\n}\n\nmain {\n  text-align: center;\n  padding: 24px;\n}\n\nbutton {\n  background: var(--warna);\n  color: white;\n  border: 0;\n  border-radius: 10px;\n  padding: 12px 22px;\n  font-size: 16px;\n}\n'},
'script.js':{c:'const tombol = document.getElementById("btn");\nconst hasil = document.getElementById("out");\nlet hitung = 0;\n\ntombol.addEventListener("click", () => {\n  hitung++;\n  hasil.textContent = "Kamu sudah klik " + hitung + " kali";\n  console.log("klik ke-" + hitung);\n});\n\nconsole.log("Halaman siap");\n'},
'hello.py':{c:'def sapa(nama):\n    return f"Halo, {nama}!"\n\nfor n in ["Budi", "Sari", "Dewi"]:\n    print(sapa(n))\n\nangka = [x * x for x in range(1, 6)]\nprint("Kuadrat:", angka)\nprint("Jumlah:", sum(angka))\n'},
'README.md':{c:'# Proyek saya\n\nIni file contoh. Hapus atau ubah sesukamu.\n\n- **Jalankan** membuka pratinjau HTML, menjalankan JavaScript, atau menjalankan Python\n- Menu titik tiga berisi rapikan kode dan ekspor ZIP\n- Semua file tersimpan otomatis di browser ini\n'}
  },dirs:[],open:['index.html','script.js'],active:'index.html',closed:[],theme:null,fs:14};
}
function load(){
  try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.files){o.dirs=o.dirs||[];o.open=o.open||[];o.closed=o.closed||[];return o}}}catch(e){memOnly=true}
  return starter();
}
var saveT,warned=false;
function stSave(t){var el=$('#stSave');if(el)el.textContent=t}
function persist(){
  clearTimeout(saveT);stSave('menyimpan…');
  saveT=setTimeout(function(){
    try{localStorage.setItem(KEY,JSON.stringify(S));stSave(memOnly?'tidak disimpan':'tersimpan')}
    catch(e){stSave('gagal menyimpan');if(!warned){warned=true;toast('Penyimpanan browser penuh atau diblokir. Ekspor ZIP supaya pekerjaanmu aman.',6000)}}
  },400);
}

/* ---------- utilitas antarmuka ---------- */
var toastT;
function toast(m,ms){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},ms||3200)}
var dlgCancel=null;
function dialog(o){
  return new Promise(function(res){
    var d=$('#dlg'),f=o.fields||[];
    var fh=f.map(function(x){
      if(x.type==='check')return '<label class="chk"><input type="checkbox" name="'+x.id+'"'+(x.value?' checked':'')+'>'+esc(x.label)+'</label>';
      var inp=x.type==='area'?'<textarea class="in" name="'+x.id+'" placeholder="'+escA(x.ph||'')+'">'+esc(x.value||'')+'</textarea>':'<input class="in" name="'+x.id+'" type="'+(x.type||'text')+'" value="'+escA(x.value||'')+'" placeholder="'+escA(x.ph||'')+'" autocomplete="off" autocapitalize="off" spellcheck="false">';
      return '<label class="fl">'+esc(x.label)+inp+'</label>';
    }).join('');
    d.innerHTML='<div class="dlg-bd"></div><form class="dlg-box" role="dialog" aria-modal="true" aria-label="'+escA(o.title)+'"><h2>'+esc(o.title)+'</h2>'+(o.text?'<p>'+esc(o.text)+'</p>':'')+fh+'<div class="dlg-act"><button type="button" class="btn" data-x>Batal</button><button class="btn pri'+(o.danger?' danger':'')+'" type="submit">'+esc(o.ok||'OK')+'</button></div></form>';
    d.hidden=false;
    var form=$('form',d);
    function done(v){d.hidden=true;d.innerHTML='';dlgCancel=null;res(v)}
    dlgCancel=function(){done(null)};
    form.onsubmit=function(e){e.preventDefault();var v={};f.forEach(function(x){var el=form.elements[x.id];v[x.id]=x.type==='check'?el.checked:el.value});done(v)};
    $('[data-x]',d).onclick=function(){done(null)};
    $('.dlg-bd',d).onclick=function(){done(null)};
    var first=form.querySelector('input:not([type=checkbox]),textarea');
    if(first)setTimeout(function(){first.focus();if(first.select&&first.type!=='password')first.select()},40);
  });
}
function closeSheet(){var s=$('#sheet');s.hidden=true;s.innerHTML=''}
function sheet(title,items){
  var s=$('#sheet');
  s.innerHTML='<div class="sh-bd"></div><div class="sh-box" role="menu">'+(title?'<div class="sh-t">'+esc(title)+'</div>':'')+items.map(function(it,i){
    return it==='-'?'<hr>':'<button class="sh-i'+(it.danger?' danger':'')+'" role="menuitem" data-i="'+i+'">'+ic(it.icon||'file')+'<span>'+esc(it.label)+'</span></button>';
  }).join('')+'</div>';
  s.hidden=false;
  s.onclick=function(e){
    if(e.target.classList.contains('sh-bd')){closeSheet();return}
    var b=e.target.closest('[data-i]');
    if(b){var it=items[+b.dataset.i];closeSheet();it.fn()}
  };
}
function loadScript(src){
  loadScript.c=loadScript.c||{};
  if(loadScript.c[src])return loadScript.c[src];
  var p=new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){no(new Error('Gagal memuat '+src))};document.head.appendChild(s)});
  p.catch(function(){delete loadScript.c[src]});
  loadScript.c[src]=p;return p;
}
var ALLOW=new Set('gif png jpg jpeg webp mp4 webm mov txt json md docx pptx epub csv ttf html svg pdf xlsx zip fig ics mp3 m4a tif tiff otf woff2 psd ai sketch step stp stl 3mf'.split(' '));
async function saveFile(name,data){
  var inViewer=!!(window.claude&&window.claude.use);
  if(inViewer){
    var dl=null;try{dl=await window.claude.use('downloads')}catch(e){}
    if(!dl){toast('Unduhan tidak tersedia di tampilan ini.');return false}
    var ext=(/\.([\w]+)$/.exec(name)||[])[1];
    if(!ext||!ALLOW.has(ext.toLowerCase())){name+='.txt';toast('Disimpan sebagai '+name+'. Ganti namanya setelah diunduh.',5000)}
    try{await dl.save({filename:name,data:data});return true}
    catch(e){if(e&&e.code!=='declined')toast('Gagal menyimpan: '+(e.message||e.code));return false}
  }
  var b=data instanceof Blob?data:new Blob([data]),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);return true;
}
function d2b(u){var i=u.indexOf(','),mime=u.slice(5,i).split(';')[0],bin=atob(u.slice(i+1)),a=new Uint8Array(bin.length);for(var k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);return new Blob([a],{type:mime})}
function b2d(buf,name){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));var e=(/\.(\w+)$/.exec(name)||[])[1]||'png';e=e.toLowerCase();var mime={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',ico:'image/x-icon',bmp:'image/bmp'}[e]||'application/octet-stream';return 'data:'+mime+';base64,'+btoa(s)}
