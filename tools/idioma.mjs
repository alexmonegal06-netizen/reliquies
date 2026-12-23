// Idiomes: el codi es queda en català. En compilar, cada text visible es canvia per una consulta a src/i18n/en.json (català → anglès).
// texts(codi) troba els textos; tradueix(codi) retorna el codi amb $L("català","english"). $L tria l'idioma quan arrenca el joc.
import {parse} from 'acorn';import fs from 'node:fs';
const DIC=new URL('../src/i18n/en.json',import.meta.url);
export const dic=()=>fs.existsSync(DIC)?JSON.parse(fs.readFileSync(DIC,'utf8')):{};
const GL=/^M-?[\d.]+[ ,]|smoothstep|clamp\(|gl_|vec[234]|uniform |#include|varying|precision /,CSS=/^(translate|rotate|scale|rgba?|hsl|cubic|opacity|transform|--|\[|\.|#|radial|linear|data-|--c|https?:|\(|image\/|text\/)|px|webgl|blur\(|void main|=>|\.png|\.js|::/;
// parts visibles d'un tros d'HTML o text pla; st.tag diu si venim de dins d'una etiqueta
function runs(s,st){const r=[];let i=0;while(i<s.length){if(st.tag){const re=/aria-label="([^"]*)|>/g;re.lastIndex=i;let m,f=0;while(m=re.exec(s)){if(m[0]==='>'){st.tag=0;i=m.index+1;f=1;break;}if(m[1])r.push([m.index+12,m[1]]);}if(!f)break;}else{const j=s.indexOf('<',i),e=j<0?s.length:j;if(e>i)r.push([i,s.slice(i,e)]);if(j<0)break;st.tag=/^<[a-z\/!]/i.test(s.slice(j))||j===s.length-1;i=j+1;}}return r;}
const net=s=>{const t=s.trim();return[s.indexOf(t),t];};
export function texts(src){const ast=parse(src,{ecmaVersion:2023,sourceType:'module'}),out=[];
  const guion=s=>/^[\wç]+\|\w*\|/.test(s)?[[s.lastIndexOf('|')+1,s.slice(s.lastIndexOf('|')+1)]]:/^!title:/.test(s)?(()=>{let p=7;return s.slice(7).split(':').map(x=>{const q=[p,x];p+=x.length+1;return q;});})():/^[!+\-][a-zA-Z]/.test(s)?[]:null;
  const veu=(n,pare,clau)=>{if(!n||typeof n.type!=='string')return;
    if(n.type==='ImportDeclaration'||n.type==='ExportNamedDeclaration'&&n.source)return;
    if(n.type==='Literal'&&typeof n.value==='string'){if(clau==='key')return;const s=n.value,g=guion(s);if(!g&&(GL.test(s)||CSS.test(s)&&!/<\w/.test(s)||/^[\x00-\x7F]*$/.test(s)&&!/[ ]/.test(s)&&!/^[A-Z][a-z]+(-[a-z]+)*[!?]?$/.test(s)&&!/<\w[^>]*>[^<]*[a-z]{2}/i.test(s)))return;
      for(const[o,t]of g||runs(s,{tag:0})){const[k,x]=net(t);if((x.match(/\p{L}/gu)||[]).length>1)out.push({n,o:o+k,t:x,s});}return;}
    if(n.type==='TemplateLiteral'){const all=n.quasis.map(q=>q.value.cooked).join('§');if(!GL.test(all)){const st={tag:0};n.quasis.forEach(q=>{const s=q.value.cooked;if(!/</.test(all)&&CSS.test(s))return;for(const[o,t]of runs(s,st)){const[k,x]=net(t);if((x.match(/\p{L}/gu)||[]).length>1||/^(a|i|o|s)$/.test(x)||x[0]==='»')out.push({n:q,tpl:1,o:o+k,t:x,s,all});}});}n.expressions.forEach(e=>veu(e,n,'e'));return;}
    for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(x=>veu(x,n,k));else if(v&&typeof v==='object'&&typeof v.type==='string')veu(v,n,k==='key'&&n.computed?'k':k);}};
  veu(ast);return out;}
export function tradueix(src,falten){const D=dic(),L=texts(src);if(!L.length)return src;const per=new Map();for(const x of L){const e=D[x.t];if(e===undefined){falten?.add(x.t);continue;}if(e===null||e===x.t)continue;(per.get(x.n)||per.set(x.n,[]).get(x.n)).push({...x,e});}
  const ed=[];for(const[n,xs]of per){xs.sort((a,b)=>a.o-b.o);const s=xs[0].s;let en='',p=0;for(const x of xs){en+=s.slice(p,x.o)+x.e;p=x.o+x.t.length;}en+=s.slice(p);const c=`$L(${JSON.stringify(s)},${JSON.stringify(en)})`;ed.push([n.start,n.end,xs[0].tpl?'${'+c+'}':src[n.start-1]?.match(/\w/)?' '+c:c]);}
  ed.sort((a,b)=>b[0]-a[0]);for(const[a,b,c]of ed)src=src.slice(0,a)+c+src.slice(b);return src;}
export const connector=falten=>({name:'idioma',setup(b){b.onLoad({filter:/[\\/]src[\\/].*\.js$/},a=>({contents:tradueix(fs.readFileSync(a.path,'utf8'),falten),loader:'js'}));}});
if(process.argv[1]?.endsWith('idioma.mjs')){const D=dic();for(const d of['','core/','data/','game/','gfx/','ui/','world/'])for(const f of fs.readdirSync(new URL('../src/'+d,import.meta.url)).filter(f=>f.endsWith('.js'))){const v=new Set(texts(fs.readFileSync(new URL('../src/'+d+f,import.meta.url),'utf8')).map(x=>x.t).filter(t=>!(t in D)&&!vist(t)));if(v.size)console.log('## '+d+f+'\n'+[...v].join('\n'));}}
function vist(t){vist.S||=new Set();if(vist.S.has(t))return true;vist.S.add(t);return false;}
