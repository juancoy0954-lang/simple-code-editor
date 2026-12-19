/* Kodeku: menu, pintasan, dan inisialisasi. Dimuat paling akhir. */
/* ---------- menu ---------- */
async function renameProject(){
  var v=await dialog({title:'Nama proyek',fields:[{id:'n',label:'Nama',value:S.name}],ok:'Simpan'});
  if(!v)return;S.name=v.n.trim()||'Proyek saya';$('#projName').textContent=S.name;persist();
}
async function newProject(){
  var v=await dialog({title:'Proyek baru?',text:'Semua file di proyek ini akan dihapus. Ekspor ZIP dulu kalau masih perlu.',fields:[{id:'ex',type:'check',label:'Mulai dengan file contoh',value:true}],ok:'Mulai baru',danger:true});
  if(!v)return;
  var th=S.theme,fs=S.fs;
  S=v.ex?starter():{name:'Proyek saya',files:{},dirs:[],open:[],active:null,closed:[],theme:th,fs:fs};
  S.theme=th;S.fs=fs;view={};cur=null;
  $('#projName').textContent=S.name;
  showFile(S.active,true);renderTabs();renderTree();persist();
}
function moreMenu(){
  var tl={null:'ikuti sistem',light:'terang',dark:'gelap'}[S.theme||null];
  sheet('Menu',[
    {icon:'eye',label:'Pratinjau dan jalankan',fn:run},
    {icon:'braces',label:'Rapikan kode',fn:formatCode},
    {icon:'search',label:'Cari dan ganti',fn:function(){toggleFind(true)}},
    '-',
    {icon:'download',label:'Simpan file ini ke perangkat',fn:function(){if(cur)downloadOne(cur);else toast('Buka file dulu.')}},
    {icon:'archive',label:'Ekspor proyek sebagai ZIP',fn:exportZip},
    {icon:'upload',label:'Impor file atau ZIP',fn:function(){pickFiles('')}},
    '-',
    {icon:'sun',label:'Tema: '+tl+' (ganti)',fn:function(){S.theme=S.theme===null?'light':S.theme==='light'?'dark':null;applyTheme();persist()}},
    {icon:'plus',label:'Perbesar huruf',fn:function(){S.fs++;applyFs();persist()}},
    {icon:'minus',label:'Perkecil huruf',fn:function(){S.fs--;applyFs();persist()}},
    {icon:'edit',label:'Ganti nama proyek',fn:renameProject},
    {icon:'trash',label:'Proyek baru',danger:true,fn:newProject}
  ]);
}
$('#btnMore').onclick=moreMenu;
$('#btnProj').onclick=renameProject;
$('#btnFind').onclick=function(){toggleFind()};
$('#btnMenu').onclick=function(){if(window.matchMedia('(max-width:859px)').matches)work.classList.toggle('drawer');else work.classList.toggle('sidehide')};
$('#scrim').onclick=function(){work.classList.remove('drawer')};
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  if(!$('#dlg').hidden&&dlgCancel){dlgCancel();return}
  if(!$('#sheet').hidden){closeSheet();return}
  if(F.open){toggleFind(false);return}
  if(!pv.hidden&&window.matchMedia('(max-width:859px)').matches){$('#pvClose').click();return}
  work.classList.remove('drawer');
});
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&document.activeElement!==ta){e.preventDefault();run()}
  if((e.ctrlKey||e.metaKey)&&(e.key==='f'||e.key==='F')&&document.activeElement!==ta&&document.activeElement.tagName!=='INPUT'){e.preventDefault();toggleFind(true)}
});
if(window.visualViewport){
  var app=$('#app'),vv=window.visualViewport;
  var fit=function(){var open=vv.height<window.innerHeight-140;app.style.height=open?vv.height+'px':'';if(open)window.scrollTo(0,0)};
  vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);
}
window.addEventListener('beforeunload',function(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}});

/* ---------- mulai ---------- */
S.open=S.open.filter(function(p){return S.files[p]});
S.closed=S.closed||[];S.dirs=S.dirs||[];
if(!S.active||!S.files[S.active])S.active=S.open[0]||null;
if(S.active&&S.open.indexOf(S.active)<0)S.open.push(S.active);
$('#projName').textContent=S.name||'Proyek saya';
applyTheme();applyFs();
showFile(S.active,true);renderTabs();renderTree();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();updateCursor()});
stSave(memOnly?'tidak disimpan':'tersimpan');
