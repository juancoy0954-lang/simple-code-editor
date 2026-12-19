/* Kodeku: penjelajah file, tab, dan editor (kursor, kurung otomatis, indentasi, bilah simbol). */
/* ---------- elemen utama ---------- */
S=load();
var work=$('#work'),tree=$('#tree'),tabsEl=$('#tabs'),editor=$('#editor'),gin=$('#gin'),gnum=$('#gnum'),gcur=$('#gcur'),inner=$('#inner'),curline=$('#curline'),fpre=$('#fpre'),cpre=$('#cpre'),emptyEl=$('#empty'),imgv=$('#imgv');
var ta=document.createElement('textarea');
ta.className='ta';ta.id='ta';ta.setAttribute('wrap','off');ta.setAttribute('aria-label','Editor kode');
ta.spellcheck=false;ta.setAttribute('autocapitalize','off');ta.setAttribute('autocomplete','off');ta.setAttribute('autocorrect','off');
editor.insertBefore(ta,emptyEl);
var meas=document.createElement('span');
meas.setAttribute('aria-hidden','true');meas.style.cssText='position:absolute;visibility:hidden;white-space:pre;font:inherit;left:0;top:0';meas.textContent='MMMMMMMMMM';
editor.appendChild(meas);
var cur=null,view={},lineCount=0,busy=false,LH=22,charW=8.4;

/* ikon statis */
var IC={btnMenu:'menu',btnFind:'search',tNewFile:'filePlus',tNewFolder:'folderPlus',tUpload:'upload',btnMore:'dots',fprev:'chevUp',fnext:'chevDown',fclose:'x',pvBack:'back',pvRefresh:'refresh',pvClose:'x'};
Object.keys(IC).forEach(function(k){$('#'+k).innerHTML=ic(IC[k])});
$('#btnRun').innerHTML=ic('play')+'<span>Jalankan</span>';

/* ---------- tema dan ukuran huruf ---------- */
function applyTheme(){var r=document.documentElement;if(S.theme)r.setAttribute('data-theme',S.theme);else r.removeAttribute('data-theme')}
function measure(){charW=meas.getBoundingClientRect().width/10||8.4;updateGW()}
function applyFs(){
  var fs=Math.max(11,Math.min(22,S.fs||14));S.fs=fs;LH=Math.round(fs*1.6);
  var r=document.documentElement.style;r.setProperty('--fs',fs+'px');r.setProperty('--lh',LH+'px');
  measure();updateCursor();
}
function updateGW(){editor.style.setProperty('--gw',Math.ceil(Math.max(2,String(lineCount||1).length)*charW+26)+'px')}

/* ---------- jalur dan file ---------- */
function normPath(p){
  p=String(p||'').replace(/\\/g,'/').replace(/[\u0000-\u001f]/g,'').trim().replace(/^\/+/,'').replace(/\/+/g,'/').replace(/\/$/,'');
  if(!p)return null;
  var a=p.split('/');if(a.some(function(s){return s==='..'||s==='.'||!s.trim()}))return null;
  return a.map(function(s){return s.trim()}).join('/');
}
function isDir(p){return (S.dirs||[]).indexOf(p)>=0||Object.keys(S.files).some(function(k){return k.indexOf(p+'/')===0})}
function exists(p){return !!S.files[p]||isDir(p)}
function uniq(p){
  if(!exists(p))return p;
  var i=p.lastIndexOf('/'),d=i<0?'':p.slice(0,i+1),n=p.slice(i+1),e=/\.[^.]+$/.exec(n),b=e?n.slice(0,-e[0].length):n,x=e?e[0]:'',k=2;
  while(exists(d+b+'-'+k+x))k++;return d+b+'-'+k+x;
}
function base(p){return p.slice(p.lastIndexOf('/')+1)}

/* ---------- penjelajah file ---------- */
function entries(){
  var dirs={};(S.dirs||[]).forEach(function(d){dirs[d]=1});
  Object.keys(S.files).forEach(function(p){var a=p.split('/');for(var i=1;i<a.length;i++)dirs[a.slice(0,i).join('/')]=1});
  var all=Object.keys(dirs).map(function(d){return {p:d,dir:true}}).concat(Object.keys(S.files).map(function(p){return {p:p,dir:false}}));
  var kids={};
  all.forEach(function(e){var i=e.p.lastIndexOf('/'),par=i<0?'':e.p.slice(0,i);(kids[par]=kids[par]||[]).push(e)});
  var out=[];
  (function walk(par,depth){
    (kids[par]||[]).sort(function(a,b){return a.dir!==b.dir?(a.dir?-1:1):base(a.p).localeCompare(base(b.p),undefined,{numeric:true})}).forEach(function(e){
      out.push({p:e.p,dir:e.dir,depth:depth});
      if(e.dir&&S.closed.indexOf(e.p)<0)walk(e.p,depth+1);
    });
  })('',0);
  return out;
}
function renderTree(){
  var en=entries();
  if(!en.length){tree.innerHTML='<div class="treehint">Proyek kosong. Pakai tombol di atas untuk membuat atau mengimpor file.</div>';return}
  tree.innerHTML=en.map(function(e){
    var closed=e.dir&&S.closed.indexOf(e.p)>=0,nm=base(e.p),pad=12+e.depth*14;
    return '<div class="row'+(e.dir?' dir':'')+(closed?' closed':'')+(!e.dir&&e.p===cur?' on':'')+' lang-'+(e.dir?'':langOf(e.p))+'" role="treeitem" tabindex="0" data-p="'+escA(e.p)+'" data-dir="'+(e.dir?1:0)+'" style="padding-left:'+pad+'px">'+
      (e.dir?ic('chevDown','chev')+ic('folder'):'<span style="width:14px;flex:none"></span>'+ic('file','f'))+
      '<span class="nm">'+esc(nm)+'</span><button class="more" data-more aria-label="Aksi untuk '+escA(nm)+'">'+ic('dots')+'</button></div>';
  }).join('');
}
tree.addEventListener('click',function(e){
  var row=e.target.closest('.row');if(!row)return;
  var p=row.dataset.p,dir=row.dataset.dir==='1';
  if(e.target.closest('[data-more]')){entryMenu(p,dir);return}
  if(dir){var i=S.closed.indexOf(p);if(i<0)S.closed.push(p);else S.closed.splice(i,1);renderTree();persist()}
  else{openFile(p);work.classList.remove('drawer')}
});
tree.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('row')){e.preventDefault();e.target.click()}});

function entryMenu(p,dir){
  var items=[];
  if(dir){items.push({icon:'filePlus',label:'File baru di sini',fn:function(){newFile(p)}},{icon:'folderPlus',label:'Folder baru di sini',fn:function(){newFolder(p)}},{icon:'upload',label:'Impor file ke sini',fn:function(){pickFiles(p)}},'-');}
  else{items.push({icon:'download',label:'Simpan ke perangkat',fn:function(){downloadOne(p)}},{icon:'copy',label:'Duplikat',fn:function(){dupFile(p)}});}
  items.push({icon:'edit',label:'Ubah nama atau pindahkan',fn:function(){renameEntry(p,dir)}},{icon:'trash',label:'Hapus',danger:true,fn:function(){deleteEntry(p,dir)}});
  sheet(base(p),items);
}
async function newFile(dir){
  var v=await dialog({title:'File baru',text:'Boleh pakai folder, misalnya src/app.js.',fields:[{id:'n',label:'Nama file',value:dir?dir+'/':'',ph:'index.js'}],ok:'Buat'});
  if(!v)return;var p=normPath(v.n);
  if(!p)return toast('Nama tidak valid.');
  if(exists(p))return toast('Sudah ada: '+p);
  S.files[p]={c:''};S.closed=S.closed.filter(function(d){return p.indexOf(d+'/')!==0});
  openFile(p);work.classList.remove('drawer');
}
async function newFolder(dir){
  var v=await dialog({title:'Folder baru',fields:[{id:'n',label:'Nama folder',value:dir?dir+'/':'',ph:'src'}],ok:'Buat'});
  if(!v)return;var p=normPath(v.n);
  if(!p)return toast('Nama tidak valid.');
  if(exists(p))return toast('Sudah ada: '+p);
  S.dirs.push(p);renderTree();persist();
}
function dupFile(p){var n=uniq(p);S.files[n]={c:S.files[p].c,b:S.files[p].b};openFile(n)}
async function renameEntry(p,dir){
  var v=await dialog({title:'Ubah nama atau pindahkan',fields:[{id:'n',label:'Jalur baru',value:p}],ok:'Simpan'});
  if(!v)return;var n=normPath(v.n);
  if(!n)return toast('Nama tidak valid.');
  if(n===p)return;
  if(exists(n))return toast('Sudah ada: '+n);
  if(dir&&(n+'/').indexOf(p+'/')===0)return toast('Folder tidak bisa dipindah ke dalam dirinya sendiri.');
  function map(x){return x===p?n:(x.indexOf(p+'/')===0?n+x.slice(p.length):x)}
  if(dir){
    var nf={};Object.keys(S.files).forEach(function(k){nf[map(k)]=S.files[k]});S.files=nf;
    S.dirs=S.dirs.map(map);S.closed=S.closed.map(map);
  }else{S.files[n]=S.files[p];delete S.files[p]}
  S.open=S.open.map(map);
  var nv={};Object.keys(view).forEach(function(k){nv[map(k)]=view[k]});view=nv;
  var was=cur;cur=null;
  if(was)S.active=map(was);
  showFile(S.active&&S.files[S.active]?S.active:(S.open[0]||null),true);renderTabs();renderTree();persist();
}
async function deleteEntry(p,dir){
  var cnt=dir?Object.keys(S.files).filter(function(k){return k.indexOf(p+'/')===0}).length:1;
  var v=await dialog({title:'Hapus '+base(p)+'?',text:dir?('Folder ini berisi '+cnt+' file. Tindakan ini tidak bisa dibatalkan.'):'Tindakan ini tidak bisa dibatalkan.',ok:'Hapus',danger:true});
  if(!v)return;
  function gone(k){return k===p||(dir&&k.indexOf(p+'/')===0)}
  Object.keys(S.files).forEach(function(k){if(gone(k)){delete S.files[k];delete view[k]}});
  S.dirs=S.dirs.filter(function(d){return !gone(d)});
  S.open=S.open.filter(function(k){return !gone(k)});
  if(cur&&gone(cur)){cur=null;showFile(S.open[0]||null,true)}
  renderTabs();renderTree();persist();
}
function downloadOne(p){
  var f=S.files[p];if(!f)return;
  saveFile(base(p),f.b?d2b(f.c):f.c);
}

/* ---------- tab ---------- */
function renderTabs(){
  tabsEl.innerHTML=S.open.map(function(p){
    return '<div class="tab'+(p===cur?' on':'')+'" role="tab" tabindex="0" aria-selected="'+(p===cur)+'" data-p="'+escA(p)+'" title="'+escA(p)+'"><span class="tn">'+esc(base(p))+'</span><button class="tx" data-close aria-label="Tutup '+escA(base(p))+'">'+ic('x')+'</button></div>';
  }).join('');
  var on=$('.tab.on',tabsEl);if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'nearest'});
}
tabsEl.addEventListener('click',function(e){
  var t=e.target.closest('.tab');if(!t)return;
  if(e.target.closest('[data-close]'))closeTab(t.dataset.p);else openFile(t.dataset.p);
});
tabsEl.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('tab')){e.preventDefault();openFile(e.target.dataset.p)}});
function closeTab(p){
  var i=S.open.indexOf(p);if(i<0)return;
  S.open.splice(i,1);
  if(cur===p){showFile(S.open[i]||S.open[i-1]||null)}
  renderTabs();renderTree();persist();
}
function openFile(p){
  if(!S.files[p])return;
  if(S.open.indexOf(p)<0)S.open.push(p);
  showFile(p);renderTabs();renderTree();persist();
}

/* ---------- editor ---------- */
function saveView(){
  if(cur&&S.files[cur]&&!S.files[cur].b&&!ta.hidden)view[cur]={st:ta.scrollTop,sl:ta.scrollLeft,ss:ta.selectionStart,se:ta.selectionEnd};
}
function showFile(p,force){
  if(!force)saveView();
  cur=p;S.active=p;
  var f=p&&S.files[p];
  emptyEl.hidden=!!f;imgv.hidden=true;
  $('#stLang').textContent=f?(f.b?'Gambar':LNAME[langOf(p)]):'';
  if(!f){ta.hidden=true;editor.classList.add('noed');cur=null;S.active=null;$('#stPos').textContent='';return}
  if(f.b){ta.hidden=true;editor.classList.add('noed');imgv.hidden=false;$('#imgEl').src=f.c;$('#imgName').textContent=p;$('#stPos').textContent='';return}
  editor.classList.remove('noed');ta.hidden=false;
  ta.value=f.c;lineCount=0;
  render();
  var v=view[p];
  if(v){ta.setSelectionRange(v.ss,v.se);ta.scrollTop=v.st;ta.scrollLeft=v.sl}else{ta.setSelectionRange(0,0);ta.scrollTop=0;ta.scrollLeft=0}
  syncScroll();updateCursor();
  if(window.matchMedia('(pointer:fine)').matches)ta.focus({preventScroll:true});
  if(F.open)findAll();
}
function render(){
  if(!cur)return;
  var text=ta.value;
  cpre.innerHTML=(text.length>400000?esc(text):highlight(text,langOf(cur)))+'\n';
  var n=1,i=-1;while((i=text.indexOf('\n',i+1))!==-1)n++;
  if(n!==lineCount){lineCount=n;var a=new Array(n);for(var k=0;k<n;k++)a[k]=k+1;gnum.textContent=a.join('\n');updateGW()}
  if(F.open)paintFind();else if(fpre.firstChild)fpre.innerHTML='';
}
function syncScroll(){
  inner.style.transform='translate('+(-ta.scrollLeft)+'px,'+(-ta.scrollTop)+'px)';
  gin.style.transform='translateY('+(-ta.scrollTop)+'px)';
}
ta.addEventListener('scroll',syncScroll);
var curRaf=0;
function updateCursor(){
  if(!cur||ta.hidden)return;
  var p=ta.selectionStart,t=ta.value,line=0,last=-1,i;
  for(i=t.indexOf('\n');i!==-1&&i<p;i=t.indexOf('\n',i+1)){line++;last=i}
  var col=p-last-1,y='translateY('+(line*LH)+'px)';
  curline.style.transform=y;gcur.style.transform=y;
  var sel=ta.selectionEnd-p;
  $('#stPos').textContent='Ln '+(line+1)+', Kol '+(col+1)+(sel?' ('+sel+' dipilih)':'');
}
document.addEventListener('selectionchange',function(){
  if(document.activeElement===ta){cancelAnimationFrame(curRaf);curRaf=requestAnimationFrame(updateCursor)}
});
function reveal(pos){
  var t=ta.value,line=0,i;
  for(i=t.indexOf('\n');i!==-1&&i<pos;i=t.indexOf('\n',i+1))line++;
  var top=12+line*LH,ch=ta.clientHeight;
  if(top<ta.scrollTop||top>ta.scrollTop+ch-LH*2)ta.scrollTop=Math.max(0,top-ch/3);
  var ls=t.lastIndexOf('\n',pos-1)+1,x=(pos-ls)*charW;
  if(x<ta.scrollLeft||x>ta.scrollLeft+ta.clientWidth-40)ta.scrollLeft=Math.max(0,x-ta.clientWidth/2);
}
function rep(a,b,text,sa,sb){
  busy=true;
  ta.focus({preventScroll:true});ta.setSelectionRange(a,b);
  var ok=false;try{ok=document.execCommand('insertText',false,text)}catch(e){}
  if(!ok){ta.setRangeText(text,a,b,'end');ta.dispatchEvent(new Event('input',{bubbles:true}))}
  busy=false;
  if(sa!==undefined)ta.setSelectionRange(sa,sb===undefined?sa:sb);
  updateCursor();
}
var PAIRS={'(':')','[':']','{':'}','"':'"',"'":"'",'`':'`'};
function handleChar(c){
  var v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,lang=langOf(cur),quoteOk=lang!=='plain'&&lang!=='md';
  var isQ=c==='"'||c==="'"||c==='`';
  if(isQ&&!quoteOk)return false;
  if(s!==e&&PAIRS[c]){rep(s,e,c+v.slice(s,e)+PAIRS[c],s+1,e+1);return true}
  if(s!==e)return false;
  var nx=v.charAt(s),pv=v.charAt(s-1);
  if((c===')'||c===']'||c==='}'||isQ)&&nx===c){ta.setSelectionRange(s+1,s+1);updateCursor();return true}
  if(PAIRS[c]){
    if(isQ){if(/\w/.test(pv)||/\w/.test(nx))return false}
    else if(nx&&/[\w$]/.test(nx))return false;
    rep(s,s,c+PAIRS[c],s+1,s+1);return true;
  }
  return false;
}
function handleEnter(){
  var v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,lang=langOf(cur);
  var ls=v.lastIndexOf('\n',s-1)+1,line=v.slice(ls,s),ind=/^[ \t]*/.exec(line)[0],extra='';
  var pv=v.charAt(s-1),nx=v.charAt(e);
  if(/[{[(]\s*$/.test(line)||(lang==='py'&&/:\s*$/.test(line)))extra='  ';
  if((pv==='{'&&nx==='}')||(pv==='['&&nx===']')||(pv==='('&&nx===')')){
    var mid='\n'+ind+extra;rep(s,e,mid+'\n'+ind,s+mid.length);return;
  }
  var t='\n'+ind+extra;rep(s,e,t,s+t.length);
}
function indentLines(out){
  var v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;
  var ls=v.lastIndexOf('\n',s-1)+1,le=v.indexOf('\n',(e>s&&v.charAt(e-1)==='\n')?e-1:e);if(le<0)le=v.length;
  var lines=v.slice(ls,le).split('\n'),first=0,tot=0;
  var nl=lines.map(function(l,i){
    if(out){var m=/^( {1,2}|\t)/.exec(l),r=m?m[0].length:0;if(i===0)first=r;tot+=r;return l.slice(r)}
    if(i===0)first=2;tot+=2;return '  '+l;
  });
  var sg=out?-1:1;
  rep(ls,le,nl.join('\n'),Math.max(ls,s+sg*first),Math.max(ls,e+sg*tot));
}
function toggleComment(){
  var lang=langOf(cur),pre={js:'// ',py:'# ',sh:'# '}[lang];
  if(!pre)return toast('Komentar baris belum tersedia untuk jenis file ini.');
  var v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;
  var ls=v.lastIndexOf('\n',s-1)+1,le=v.indexOf('\n',(e>s&&v.charAt(e-1)==='\n')?e-1:e);if(le<0)le=v.length;
  var lines=v.slice(ls,le).split('\n'),tag=pre.trim();
  var all=lines.every(function(l){return !l.trim()||l.trim().indexOf(tag)===0});
  var nl=lines.map(function(l){
    if(!l.trim())return l;
    if(all)return l.replace(new RegExp('^(\\s*)'+tag.replace(/[/#]/g,'\\$&')+' ?'),'$1');
    return l.replace(/^(\s*)/,'$1'+pre);
  });
  rep(ls,le,nl.join('\n'),ls,ls+nl.join('\n').length);
}
function moveCaret(dx,dy){
  var v=ta.value,p=ta.selectionStart;
  if(dy){
    var ls=v.lastIndexOf('\n',p-1)+1,col=p-ls;
    if(dy<0){if(ls===0)return;var ps=v.lastIndexOf('\n',ls-2)+1;p=Math.min(ps+col,ls-1)}
    else{var nl=v.indexOf('\n',p);if(nl<0)return;var ne=v.indexOf('\n',nl+1);if(ne<0)ne=v.length;p=Math.min(nl+1+col,ne)}
  }else p=Math.max(0,Math.min(v.length,p+dx));
  ta.focus({preventScroll:true});ta.setSelectionRange(p,p);reveal(p);updateCursor();
}
var prevT;
ta.addEventListener('beforeinput',function(e){
  if(busy||!cur)return;
  if(e.inputType==='insertText'&&e.data&&e.data.length===1){if(handleChar(e.data))e.preventDefault()}
  else if(e.inputType==='insertLineBreak'||e.inputType==='insertParagraph'){e.preventDefault();handleEnter()}
});
ta.addEventListener('input',function(){
  if(!cur||!S.files[cur])return;
  S.files[cur].c=ta.value;render();updateCursor();persist();
  if(F.open)findAll(true);
  if(PV&&!$('#pv').hidden&&(PV.kind==='html'||PV.kind==='md'||PV.kind==='svg')){clearTimeout(prevT);prevT=setTimeout(function(){refreshPreview(true)},800)}
});
ta.addEventListener('keydown',function(e){
  var mod=e.ctrlKey||e.metaKey;
  if(e.key==='Tab'&&!mod&&!e.altKey){
    e.preventDefault();
    var s=ta.selectionStart,en=ta.selectionEnd;
    if(e.shiftKey||ta.value.slice(s,en).indexOf('\n')>=0)indentLines(e.shiftKey);else rep(s,en,'  ',s+2);
  }else if(mod&&e.key==='/'){e.preventDefault();toggleComment()}
  else if(mod&&(e.key==='s'||e.key==='S')){e.preventDefault();toast('Semua perubahan tersimpan otomatis.')}
  else if(mod&&(e.key==='f'||e.key==='F')){e.preventDefault();toggleFind(true)}
  else if(mod&&e.key==='Enter'){e.preventDefault();run()}
  else if(e.altKey&&e.shiftKey&&(e.key==='F'||e.key==='f')){e.preventDefault();formatCode()}
});

/* ---------- bilah simbol (HP) ---------- */
var KEYS=['Tab','{','}','(',')','[',']','<','>','"',"'",';',':','=','/','\\','_','-','+','*','&','|','!','?','#','$','%','`','←','→','↑','↓','Undo','Redo'];
$('#keys').innerHTML=KEYS.map(function(k){return '<button class="k'+(k.length>1&&k!=='Tab'&&k.charAt(0)!=='←'?' fn':'')+'" data-k="'+escA(k)+'" aria-label="'+escA(k)+'">'+esc(k)+'</button>'}).join('');
$('#keys').addEventListener('mousedown',function(e){e.preventDefault()});
$('#keys').addEventListener('click',function(e){
  var b=e.target.closest('[data-k]');if(!b||!cur||ta.hidden)return;
  var k=b.dataset.k;ta.focus({preventScroll:true});
  if(k==='Tab'){var s=ta.selectionStart,en=ta.selectionEnd;if(ta.value.slice(s,en).indexOf('\n')>=0)indentLines(false);else rep(s,en,'  ',s+2)}
  else if(k==='←')moveCaret(-1,0);else if(k==='→')moveCaret(1,0);else if(k==='↑')moveCaret(0,-1);else if(k==='↓')moveCaret(0,1);
  else if(k==='Undo'){try{document.execCommand('undo')}catch(x){}}
  else if(k==='Redo'){try{document.execCommand('redo')}catch(x){}}
  else if(!handleChar(k)){var s2=ta.selectionStart;rep(s2,ta.selectionEnd,k,s2+k.length)}
});
