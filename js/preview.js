/* Kodeku: pratinjau HTML, konsol, dan menjalankan Python (Pyodide). */
/* ---------- pratinjau, konsol, menjalankan kode ---------- */
var pv=$('#pv'),frame=$('#frame'),cons=$('#cons'),consLog=$('#consLog'),badge=$('#pvBadge'),pvNote=$('#pvNote');
var PV=null,consMode='js',errCount=0;
var CAP="(function(){var P=function(t,a){try{parent.postMessage({kodeku:1,t:t,a:a},'*')}catch(e){}};function f(v){if(typeof v==='string')return v;if(v instanceof Error)return v.stack||String(v);try{var s=new WeakSet();return JSON.stringify(v,function(k,x){if(typeof x==='object'&&x!==null){if(s.has(x))return '[Circular]';s.add(x)}if(typeof x==='function')return '[fn]';if(x===undefined)return 'undefined';return x},2)}catch(e){return String(v)}}['log','info','warn','error','debug'].forEach(function(m){var o=console[m];console[m]=function(){P(m==='debug'?'log':m,[].map.call(arguments,f).join(' '));try{o.apply(console,arguments)}catch(e){}}});addEventListener('error',function(e){P('error',(e.message||'Error')+(e.lineno?' (baris '+e.lineno+')':''))});addEventListener('unhandledrejection',function(e){P('error','Promise ditolak: '+f(e.reason))});addEventListener('message',function(e){var d=e.data;if(d&&d.kodeku==='eval'){try{P('res',f((0,eval)(d.code)))}catch(x){P('error',String(x))}}})})();";
function logLine(t,txt){
  var d=document.createElement('div');
  d.className='ln'+({info:' l-info',warn:' l-warn',error:' l-error',res:' l-res','in':' l-in'}[t]||'');
  d.textContent=(t==='res'?'← ':t==='in'?'› ':'')+txt;
  consLog.appendChild(d);consLog.scrollTop=consLog.scrollHeight;
  if(cons.hidden&&t==='error'){errCount++;badge.textContent=errCount}
}
function consOpen(o){cons.hidden=!o;if(o){errCount=0;badge.textContent=''}}
window.addEventListener('message',function(e){
  if(e.source!==frame.contentWindow)return;
  var d=e.data;if(!d||d.kodeku!==1)return;
  logLine(d.t,String(d.a));
});
$('#pvCons').onclick=function(){consOpen(cons.hidden)};
$('#consClear').onclick=function(){consLog.innerHTML='';errCount=0;badge.textContent=''};
$('#consForm').addEventListener('submit',async function(e){
  e.preventDefault();var inp=$('#consIn'),code=inp.value.trim();if(!code)return;
  inp.value='';logLine('in',code);
  if(consMode==='py'){
    try{var py=await getPy();var r=await py.runPythonAsync(code);if(r!==undefined)logLine('res',String(r))}catch(x){logLine('error',pyErr(x))}
  }else if(frame.contentWindow&&!frame.hidden){frame.contentWindow.postMessage({kodeku:'eval',code:code},'*')}
  else logLine('warn','Belum ada halaman yang berjalan.');
});
function resolvePath(b,href){
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href))return null;
  href=href.split('#')[0].split('?')[0];
  var parts=href.charAt(0)==='/'?[]:b.split('/').filter(Boolean);
  href.split('/').forEach(function(s){if(s==='..')parts.pop();else if(s&&s!=='.')parts.push(s)});
  return parts.join('/');
}
function buildHtml(path){
  var src=S.files[path].c,b=path.indexOf('/')>=0?path.slice(0,path.lastIndexOf('/')):'';
  src=src.replace(/<link\b[^>]*>/gi,function(tag){
    if(!/rel\s*=\s*["']?stylesheet/i.test(tag))return tag;
    var m=/href\s*=\s*["']([^"']+)["']/i.exec(tag);if(!m)return tag;
    var p=resolvePath(b,m[1]),f=p&&S.files[p];
    return f&&!f.b?'<style>'+f.c.replace(/<\/style/gi,'<\\/style')+'</style>':tag;
  });
  src=src.replace(/<script\b([^>]*?)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi,function(all,a,s,c){
    var p=resolvePath(b,s),f=p&&S.files[p];if(!f||f.b)return all;
    return '<script'+a+c+'>'+f.c.replace(/<\/script/gi,'<\\/script')+SC_C;
  });
  src=src.replace(/(<(?:img|source|video|audio)\b[^>]*?\bsrc\s*=\s*["'])([^"']+)(["'])/gi,function(all,a,s,c){
    var p=resolvePath(b,s),f=p&&S.files[p];return f&&f.b?a+f.c+c:all;
  });
  var inj=SC_O+CAP+SC_C;
  if(/<head[^>]*>/i.test(src))src=src.replace(/<head[^>]*>/i,function(m){return m+inj});
  else if(/<html[^>]*>/i.test(src))src=src.replace(/<html[^>]*>/i,function(m){return m+inj});
  else src=inj+src;
  return src;
}
function mdHtml(src){
  var lines=src.replace(/\r/g,'').split('\n'),out='',i=0,list=null,m;
  function inl(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')}
  function cl(){if(list){out+='</'+list+'>';list=null}}
  while(i<lines.length){
    var l=lines[i];
    if(/^```/.test(l)){cl();var b=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))b.push(lines[i++]);i++;out+='<pre><code>'+esc(b.join('\n'))+'</code></pre>';continue}
    if((m=/^(#{1,6})\s+(.*)/.exec(l))){cl();out+='<h'+m[1].length+'>'+inl(m[2])+'</h'+m[1].length+'>'}
    else if((m=/^\s*[-*+]\s+(.*)/.exec(l))){if(list!=='ul'){cl();out+='<ul>';list='ul'}out+='<li>'+inl(m[1])+'</li>'}
    else if((m=/^\s*\d+\.\s+(.*)/.exec(l))){if(list!=='ol'){cl();out+='<ol>';list='ol'}out+='<li>'+inl(m[1])+'</li>'}
    else if(/^>\s?/.test(l)){cl();out+='<blockquote>'+inl(l.replace(/^>\s?/,''))+'</blockquote>'}
    else if(/^---+\s*$/.test(l)){cl();out+='<hr>'}
    else if(!l.trim())cl();
    else{cl();out+='<p>'+inl(l)+'</p>'}
    i++;
  }
  cl();
  return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{font:15px/1.6 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:20px 16px;color:#1c2a31;background:#fff}code{background:#eef2f4;padding:1px 5px;border-radius:4px;font-family:ui-monospace,monospace;font-size:.9em}pre{background:#eef2f4;padding:12px;border-radius:8px;overflow:auto}pre code{background:none;padding:0}blockquote{margin:0;padding-left:12px;border-left:3px solid #2dd4bf;color:#60727c}a{color:#0b8a7b}</style>'+out;
}
function showPv(title){pv.hidden=false;$('#pvTitle').textContent=title}
function refreshPreview(soft){
  if(!PV)return;
  var f=S.files[PV.path];if(!f)return;
  if(!soft){consLog.innerHTML='';errCount=0;badge.textContent=''}
  consMode='js';pvNote.hidden=true;frame.hidden=false;
  var html;
  if(PV.kind==='html')html=buildHtml(PV.path);
  else if(PV.kind==='md')html=mdHtml(f.c);
  else if(PV.kind==='svg')html='<!doctype html><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fff">'+f.c;
  else html='<!doctype html><meta charset=utf-8><body>'+SC_O+CAP+SC_C+SC_O+f.c.replace(/<\/script/gi,'<\\/script')+SC_C;
  frame.srcdoc=html;
}
async function run(){
  if(!cur)return toast('Buka file dulu.');
  var f=S.files[cur];if(f.b)return toast('File gambar tidak bisa dijalankan.');
  var lang=langOf(cur),kind=null,path=cur;
  if(lang==='py')return runPy();
  if(/\.svg$/i.test(cur))kind='svg';
  else if(lang==='html')kind='html';
  else if(lang==='md')kind='md';
  else if(lang==='js'&&!/\.(ts|tsx|jsx)$/i.test(cur)){
    kind='js';
    var host=Object.keys(S.files).filter(function(k){
      if(langOf(k)!=='html'||S.files[k].b)return false;
      var b2=k.indexOf('/')>=0?k.slice(0,k.lastIndexOf('/')):'',re=/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi,m;
      while((m=re.exec(S.files[k].c))){if(resolvePath(b2,m[1])===cur)return true}
      return false;
    })[0];
    if(host){kind='html';path=host}
  }
  else{
    var idx=S.files['index.html']?'index.html':Object.keys(S.files).filter(function(k){return langOf(k)==='html'})[0];
    if(!idx)return toast('Belum ada file HTML untuk ditampilkan.');
    kind='html';path=idx;
  }
  if(/\.(ts|tsx|jsx)$/i.test(cur))return toast('TypeScript dan JSX belum bisa dijalankan langsung. Pakai JavaScript biasa.');
  PV={kind:kind,path:path};
  showPv('Pratinjau · '+base(path));consOpen(kind==='js');
  refreshPreview();
}
$('#btnRun').onclick=run;
$('#pvRefresh').onclick=function(){if(consMode==='py')runPy();else refreshPreview()};
$('#pvClose').onclick=$('#pvBack').onclick=function(){pv.hidden=true;frame.srcdoc='about:blank';PV=null};

/* Python lewat Pyodide */
var PY=CDN+'pyodide@0.26.4/',pyP=null;
function pyErr(x){var m=String(x&&x.message||x).trim().split('\n');return m.slice(-4).join('\n')}
function getPy(){
  if(pyP)return pyP;
  pyP=(async function(){
    await loadScript(PY+'pyodide.js');
    var to=new Promise(function(_,no){setTimeout(function(){no(new Error('Waktu habis saat memuat Python.'))},40000)});
    var py=await Promise.race([loadPyodide({indexURL:PY}),to]);
    py.setStdout({batched:function(s){logLine('log',s)}});
    py.setStderr({batched:function(s){logLine('error',s)}});
    return py;
  })();
  pyP.catch(function(){pyP=null});
  return pyP;
}
async function runPy(){
  var code=S.files[cur].c;
  PV={kind:'py',path:cur};consMode='py';
  showPv('Python · '+base(cur));consOpen(true);consLog.innerHTML='';
  frame.hidden=true;frame.srcdoc='about:blank';pvNote.hidden=false;
  pvNote.innerHTML='<b>Python berjalan di browser.</b><br>Keluaran dan galat tampil di konsol di bawah. Ketik ekspresi Python di kolom konsol untuk mencobanya langsung.';
  logLine('info','Memuat Python…');
  var py;
  try{py=await getPy()}catch(e){
    logLine('error','Python tidak bisa dimuat: '+(e.message||e));
    return;
  }
  try{
    var root='/home/pyodide/proj';
    try{py.FS.mkdirTree(root)}catch(e){}
    Object.keys(S.files).forEach(function(p){
      var fl=S.files[p];if(fl.b)return;
      var dir=root+(p.indexOf('/')>=0?'/'+p.slice(0,p.lastIndexOf('/')):'');
      try{py.FS.mkdirTree(dir)}catch(e){}
      py.FS.writeFile(root+'/'+p,fl.c);
    });
    py.runPython('import os,sys\nos.chdir("'+root+'")\nif "'+root+'" not in sys.path: sys.path.insert(0,"'+root+'")');
    consLog.lastChild&&consLog.lastChild.remove();
    await py.loadPackagesFromImports(code);
    var r=await py.runPythonAsync(code);
    if(r!==undefined&&r!==null)logLine('res',String(r));
    logLine('info','Selesai.');
  }catch(e){logLine('error',pyErr(e))}
}
