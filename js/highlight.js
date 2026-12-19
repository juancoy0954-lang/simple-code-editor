/* Kodeku: penyorot sintaks untuk JS, JSON, HTML, CSS, Python, Markdown, dan shell. */
/* ---------- bahasa dan penyorot sintaks ---------- */
var EXT={js:'js',mjs:'js',cjs:'js',jsx:'js',ts:'js',tsx:'js',json:'json',html:'html',htm:'html',xml:'html',svg:'html',css:'css',scss:'css',py:'py',md:'md',markdown:'md',sh:'sh',bash:'sh',zsh:'sh',txt:'plain'};
var LNAME={js:'JavaScript',json:'JSON',html:'HTML',css:'CSS',py:'Python',md:'Markdown',sh:'Shell',plain:'Teks'};
var IMGEXT=/\.(png|jpe?g|gif|webp|ico|bmp)$/i;
function langOf(p){var m=/\.([\w]+)$/.exec(p||'');return (m&&EXT[m[1].toLowerCase()])||'plain'}
function lex(code,rules){
  var re=new RegExp(rules.map(function(r){return '('+r[1]+')'}).join('|'),'gm'),out='',last=0,m,k;
  while((m=re.exec(code))){
    if(m[0]===''){re.lastIndex++;continue}
    if(m.index>last)out+=esc(code.slice(last,m.index));
    k=1;while(m[k]===undefined)k++;
    var c=rules[k-1][0];
    out+=c?'<span class="t-'+c+'">'+esc(m[0])+'</span>':esc(m[0]);
    last=re.lastIndex;
  }
  return out+esc(code.slice(last));
}
var END='(?![\\s\\S])';
var STR2=/"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/.source;
var R={
js:[['com',/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/.source],['str',STR2+'|'+/`(?:[^`\\]|\\[\s\S])*`?/.source],
 ['num',/\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/.source],
 ['kw',/\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|super|null|undefined|true|false|void|delete|yield|static|interface|type|enum|implements)\b/.source],
 ['fn',/\b[A-Za-z_$][\w$]*(?=\s*\()/.source],['cls',/\b[A-Z][\w$]*/.source]],
json:[['prop',/"(?:[^"\\\n]|\\.)*"(?=\s*:)/.source],['str',STR2],['num',/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.source],['kw',/\b(?:true|false|null)\b/.source]],
css:[['com',/\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/.source],['str',STR2],['kw',/@[\w-]+/.source],['cls',/[^{}@\/;]+?(?=\s*\{)/.source],
 ['prop',/[\w-]+(?=\s*:)/.source],['num',/#[\da-fA-F]{3,8}\b|-?(?:\d*\.)?\d+(?:px|r?em|%|vh|vw|vmin|vmax|ms|s|deg|fr|ch)?/.source],['fn',/[\w-]+(?=\()/.source]],
py:[['com',/#[^\n]*/.source],['str',/(?:[rRbBfFuU]{0,2})(?:"""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)/.source],
 ['var',/^[ \t]*@[\w.]+/.source],
 ['kw',/\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|None|True|False|self)\b/.source],
 ['num',/\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/.source],['fn',/\b[A-Za-z_]\w*(?=\s*\()/.source],['cls',/\b[A-Z]\w*/.source]],
md:[['str',/^```[\s\S]*?(?:^```|(?![\s\S]))/.source],['head',/^#{1,6}[^\n]*/.source],['com',/^>[^\n]*/.source],['str',/`[^`\n]+`/.source],
 ['bold',/\*\*[^*\n]+\*\*|__[^_\n]+__/.source],['fn',/\[[^\]\n]*\]\([^)\n]*\)/.source],['kw',/^[ \t]*(?:[-*+]|\d+\.)(?=\s)/.source]],
sh:[['com',/#[^\n]*/.source],['str',STR2],['var',/\$(?:\{[^}\n]*\}|[\w@*?!$-]+)/.source],
 ['kw',/\b(?:if|then|else|elif|fi|for|while|do|done|case|esac|function|in|export|local|return|exit|echo|cd|source|alias|unset|set|pkg|apt|git|python|node|npm|pip)\b/.source],
 ['prop',/(?:^|\s)--?[A-Za-z][\w-]*/.source],['num',/\b\d+\b/.source]]
};
function hlTag(t){
  if(t.indexOf('<!')===0)return '<span class="t-var">'+esc(t)+'</span>';
  var m=/^(<\/?)([A-Za-z][\w:-]*)([\s\S]*?)(\/?>?)$/.exec(t);
  if(!m)return esc(t);
  return '<span class="t-tag">'+esc(m[1]+m[2])+'</span>'+lex(m[3],[['str',/"[^"]*"?|'[^']*'?/.source],['attr',/[\w:@.-]+/.source]])+'<span class="t-tag">'+esc(m[4])+'</span>';
}
function hlHtml(code){
  var re=/<\!--[\s\S]*?(?:-->|(?![\s\S]))|<![A-Za-z][^>]*>?|<\/?[A-Za-z][^>]*>?/g,out='',last=0,m;
  while((m=re.exec(code))){
    out+=esc(code.slice(last,m.index));
    var t=m[0];last=re.lastIndex;
    if(t.indexOf('<\x21--')===0){out+='<span class="t-com">'+esc(t)+'</span>';continue}
    out+=hlTag(t);
    var nm=/^<(script|style)\b/i.exec(t);
    if(nm&&t.charAt(t.length-1)==='>'&&!/\/>$/.test(t)){
      var tag=nm[1].toLowerCase(),end=code.toLowerCase().indexOf('</'+tag,last),stop=end<0?code.length:end;
      out+=lex(code.slice(last,stop),tag==='script'?R.js:R.css);
      last=stop;re.lastIndex=stop;
    }
  }
  return out+esc(code.slice(last));
}
function highlight(code,lang){
  if(lang==='html')return hlHtml(code);
  if(R[lang])return lex(code,R[lang]);
  return esc(code);
}
