/* Kodeku: cari dan ganti. */
/* ---------- cari dan ganti ---------- */
var F={open:false,q:'',cs:false,rx:false,m:[],i:-1};
var fq=$('#fq'),frp=$('#fr'),fcnt=$('#fcnt');
function setCnt(t,bad){fcnt.textContent=t;fcnt.classList.toggle('bad',!!bad)}
function buildRe(){
  if(!F.q)return null;
  try{return new RegExp(F.rx?F.q:F.q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'+(F.cs?'':'i')+'m')}catch(e){return false}
}
function findAll(keep){
  var re=buildRe();F.m=[];
  if(re===null)setCnt('');
  else if(re===false)setCnt('regex salah',true);
  else if(cur&&!ta.hidden){
    var t=ta.value,m,n=0;
    while((m=re.exec(t))&&n<5000){if(m[0]===''){re.lastIndex++;continue}F.m.push([m.index,m.index+m[0].length]);n++}
    setCnt(F.m.length?'':'0',!F.m.length&&!!F.q);
  }
  if(!keep){
    var p=ta.selectionStart,idx=F.m.findIndex(function(x){return x[0]>=p});
    F.i=F.m.length?(idx<0?0:idx):-1;
    if(F.i>=0)goMatch(F.i,true);
  }else{F.i=Math.min(F.i,F.m.length-1)}
  paintFind();
}
function paintFind(){
  if(!F.open||!cur||ta.hidden){fpre.innerHTML='';return}
  var t=ta.value,out='',last=0;
  F.m.forEach(function(x,k){out+=esc(t.slice(last,x[0]))+'<mark'+(k===F.i?' class="cur"':'')+'>'+esc(t.slice(x[0],x[1]))+'</mark>';last=x[1]});
  fpre.innerHTML=out+esc(t.slice(last))+'\n';
  if(F.m.length)setCnt((F.i+1)+'/'+F.m.length);
}
function goMatch(i,quiet){
  if(!F.m.length)return;
  F.i=((i%F.m.length)+F.m.length)%F.m.length;
  var x=F.m[F.i];
  try{ta.setSelectionRange(x[0],x[1])}catch(e){}
  reveal(x[0]);syncScroll();updateCursor();paintFind();
}
function toggleFind(open){
  F.open=open===undefined?!F.open:open;
  $('#findbar').hidden=!F.open;
  if(F.open){
    var s=ta.value.slice(ta.selectionStart,ta.selectionEnd);
    if(s&&s.indexOf('\n')<0){fq.value=s;F.q=s}
    fq.focus();fq.select();findAll();
  }else{fpre.innerHTML='';if(cur&&!ta.hidden)ta.focus({preventScroll:true})}
}
fq.addEventListener('input',function(){F.q=fq.value;findAll()});
fq.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();goMatch(F.i+(e.shiftKey?-1:1))}});
$('#fnext').onclick=function(){goMatch(F.i+1)};
$('#fprev').onclick=function(){goMatch(F.i-1)};
$('#fclose').onclick=function(){toggleFind(false)};
function toggleBtn(id,key){var b=$(id);b.onclick=function(){F[key]=!F[key];b.setAttribute('aria-pressed',String(F[key]));findAll()}}
toggleBtn('#fcs','cs');toggleBtn('#frx','rx');
$('#frep').onclick=function(){
  if(!F.m.length||F.i<0){findAll();return}
  var x=F.m[F.i],t=ta.value.slice(x[0],x[1]),r=frp.value;
  if(F.rx){var re=buildRe();if(re)r=t.replace(new RegExp(re.source,re.flags.replace('g','')),r)}
  rep(x[0],x[1],r);
  findAll(true);
  var pos=x[0]+r.length,idx=F.m.findIndex(function(y){return y[0]>=pos});
  if(F.m.length)goMatch(idx<0?0:idx);
};
$('#fall').onclick=function(){
  var re=buildRe();if(!re||!F.m.length)return;
  var t=ta.value,n=F.m.length,r=frp.value;
  var nt=t.replace(re,function(){return F.rx?arguments[0].replace(new RegExp(re.source,re.flags.replace('g','')),r):r});
  rep(0,t.length,nt,0,0);findAll();toast(n+' bagian diganti.');
};
