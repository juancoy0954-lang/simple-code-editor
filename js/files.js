/* Kodeku: impor file dan ZIP, ekspor ZIP, dan rapikan kode (Prettier). */
/* ---------- impor dan ekspor ---------- */
var fileIn=$('#fileIn'),uploadDir='';
function pickFiles(dir){uploadDir=dir||'';fileIn.value='';fileIn.click()}
function readText(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsText(f)})}
function readBuf(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsArrayBuffer(f)})}
fileIn.addEventListener('change',async function(){
  var list=Array.prototype.slice.call(fileIn.files||[]),n=0,skip=0,zips=[];
  for(var i=0;i<list.length;i++){
    var f=list[i];
    if(/\.zip$/i.test(f.name)){zips.push(f);continue}
    if(f.size>2*1024*1024){skip++;continue}
    var p=uniq((uploadDir?uploadDir+'/':'')+f.name);
    if(IMGEXT.test(f.name)){S.files[p]={c:b2d(await readBuf(f),f.name),b:true};n++}
    else{
      var t=await readText(f);
      if(t.slice(0,4000).indexOf('\u0000')>=0){skip++;continue}
      S.files[p]={c:t};n++;
    }
  }
  if(n){renderTree();persist()}
  if(n||skip)toast(n+' file diimpor'+(skip?', '+skip+' dilewati (terlalu besar atau bukan teks/gambar)':'')+'.');
  for(var z=0;z<zips.length;z++)await importZip(await readBuf(zips[z]));
});
$('#tUpload').onclick=function(){pickFiles('')};
$('#tNewFile').onclick=function(){newFile('')};
$('#tNewFolder').onclick=function(){newFolder('')};
$('#eNew').onclick=function(){newFile('')};
$('#eImp').onclick=function(){pickFiles('')};

async function importZip(buf,opts){
  var JSZip;
  try{await loadScript(CDN+'jszip@3.10.1/dist/jszip.min.js');JSZip=window.JSZip}catch(e){return toast('Pustaka ZIP gagal dimuat. Cek koneksi.')}
  var zip;try{zip=await JSZip.loadAsync(buf)}catch(e){return toast('File ZIP tidak bisa dibaca.')}
  var names=Object.keys(zip.files).filter(function(n){return !zip.files[n].dir&&!/(^|\/)(__MACOSX|\.git|node_modules)\//.test(n)&&!/\.DS_Store$/.test(n)});
  if(!names.length)return toast('ZIP kosong.');
  var tops={};names.forEach(function(n){tops[n.split('/')[0]]=1});
  var strip=Object.keys(tops).length===1&&names.every(function(n){return n.indexOf('/')>0})?Object.keys(tops)[0]+'/':'';
  var replace=opts&&opts.replace;
  if(!opts){
    var v=await dialog({title:'Impor ZIP',text:names.length+' file ditemukan.',fields:[{id:'rep',type:'check',label:'Kosongkan proyek dulu (ganti seluruh isinya)',value:false}],ok:'Impor'});
    if(!v)return;replace=v.rep;
  }
  if(replace){S.files={};S.dirs=[];S.open=[];S.closed=[];view={};cur=null}
  var n=0,skip=0;
  for(var i=0;i<names.length;i++){
    var name=names[i],p=normPath(name.slice(strip.length));if(!p){skip++;continue}
    var e=zip.files[name];
    if(IMGEXT.test(p)){var ab=await e.async('arraybuffer');if(ab.byteLength>2*1024*1024){skip++;continue}S.files[p]={c:b2d(ab,p),b:true};n++}
    else{var t=await e.async('string');if(t.length>2*1024*1024||t.slice(0,4000).indexOf('\u0000')>=0){skip++;continue}S.files[p]={c:t};n++}
  }
  S.open=S.open.filter(function(p){return S.files[p]});
  var first=S.files['index.html']?'index.html':Object.keys(S.files).filter(function(k){return !S.files[k].b})[0];
  if(first){if(S.open.indexOf(first)<0)S.open.push(first);showFile(first,true)}else showFile(null,true);
  renderTabs();renderTree();persist();
  toast(n+' file diimpor'+(skip?', '+skip+' dilewati':'')+'.');
}
async function exportZip(){
  var JSZip;
  try{await loadScript(CDN+'jszip@3.10.1/dist/jszip.min.js');JSZip=window.JSZip}catch(e){return toast('Pustaka ZIP gagal dimuat. Cek koneksi.')}
  var z=new JSZip();
  Object.keys(S.files).forEach(function(p){var f=S.files[p];if(f.b)z.file(p,f.c.slice(f.c.indexOf(',')+1),{base64:true});else z.file(p,f.c)});
  (S.dirs||[]).forEach(function(d){z.folder(d)});
  var blob=await z.generateAsync({type:'blob',compression:'DEFLATE'});
  var nm=(S.name||'proyek').replace(/[^\w\- ]+/g,'').trim()||'proyek';
  if(await saveFile(nm+'.zip',blob))toast('ZIP siap: '+nm+'.zip');
}

/* ---------- rapikan kode (Prettier) ---------- */
async function formatCode(){
  if(!cur||ta.hidden)return toast('Buka file teks dulu.');
  var lang=langOf(cur),parser=({js:'babel',json:'json',html:'html',css:'css',md:'markdown'})[lang];
  if(/\.(ts|tsx)$/i.test(cur))parser='babel-ts';
  if(!parser)return toast('Rapikan kode belum tersedia untuk jenis file ini.');
  var P=CDN+'prettier@3.3.3/';
  var plug={babel:['babel','estree'],'babel-ts':['babel','estree'],json:['babel','estree'],html:['html','babel','estree','postcss'],css:['postcss'],markdown:['markdown']}[parser];
  toast('Merapikan…',2000);
  try{
    await loadScript(P+'standalone.js');
    for(var i=0;i<plug.length;i++)await loadScript(P+'plugins/'+plug[i]+'.js');
    var src=ta.value,out=await window.prettier.format(src,{parser:parser,plugins:window.prettierPlugins,tabWidth:2,printWidth:90});
    if(out===src)return toast('Kode sudah rapi.');
    var s=ta.selectionStart;rep(0,src.length,out,Math.min(s,out.length));
    toast('Kode dirapikan.');
  }catch(e){
    var m=String(e&&e.message||e).split('\n')[0];
    toast(/Gagal memuat/.test(m)?'Prettier gagal dimuat. Cek koneksi.':'Tidak bisa dirapikan: '+m,5000);
  }
}
