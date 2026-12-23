// Construeix dist/index.html (un sol fitxer) + fitxers PWA. --serve: servidor local amb recompilació a cada càrrega.
import {build,transform} from 'esbuild';import {connector} from './idioma.mjs';import fs from 'fs';import http from 'http';import zlib from 'zlib';import os from 'os';
const png=(N)=>{ // icona generada: anell amb sis relíquies
  const raw=Buffer.alloc((N*4+1)*N),R=['#ff7a2a','#5affa0','#ffe25a','#ff5ad8','#5aa8ff','#e8f6ff'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5)/N*2-1,v=(y+.5)/N*2-1,d=Math.hypot(u,v);let c=[10+22*(1-d),12+16*(1-d),38+40*(1-d)];const ring=Math.max(0,1-Math.abs(d-.58)/.035);c=c.map((q,i)=>q+(([224,176,86])[i]-q)*Math.min(1,ring*1.4));
    R.forEach((k,i)=>{const a=-Math.PI/2+i*Math.PI/3,e=Math.hypot(u-Math.cos(a)*.58,v-Math.sin(a)*.58);const g=Math.min(1,Math.max(0,(.15-e)/.03));c=c.map((q,j)=>q+(k[j]-q)*g+60*Math.max(0,1-e/.3)*(1-g)*k[j]/255);});
    const s=Math.max(Math.abs(u)*3.2,0)+Math.abs(v)*1.15;const st=Math.min(1,Math.max(0,(.42-s)/.05));c=c.map(q=>q+(255-q)*st);const o=y*(N*4+1)+1+x*4;for(let j=0;j<3;j++)raw[o+j]=Math.max(0,Math.min(255,c[j]));raw[o+3]=255;}
  const T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return(~c)>>>0;};
  const ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),e=Buffer.alloc(4);l.writeUInt32BE(d.length);e.writeUInt32BE(crc(b));return Buffer.concat([l,b,e]);};
  const h=Buffer.alloc(13);h.writeUInt32BE(N,0);h.writeUInt32BE(N,4);h[8]=8;h[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',h),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]);};
const llegeix=f=>fs.readFileSync(f,'utf8'),K='reliquies.save.v1',TITOL={ca:'Relíquies: La Guerra Còsmica',en:'Relics: Cosmic War'};
// lang: idioma d'inici (el jugador el pot canviar a Opcions); auto: català si el navegador és en català. portal/anuncis/sdk: només a les versions dels portals. pwa: només a la web pròpia.
export async function make(entry='src/main.js',min=true,{lang='ca',auto=false,portal='cap',anuncis=false,sdk='',pwa=true,dev=!min}={}){
  const falten=new Set();
  const r=await build({entryPoints:[entry],bundle:true,minify:min,define:{DEV:String(dev)},plugins:[connector(falten)],banner:{js:'var $L=(c,e)=>globalThis.IDIOMA==="en"?e:c;'},format:'iife',target:'safari15',write:false,legalComments:'none',logLevel:'error'});
  if(falten.size)throw Error('textos sense traduir ('+falten.size+'): '+[...falten].slice(0,5).join(' | '));
  const arrenca=(await transform(`(()=>{const PORTAL=${JSON.stringify(portal)},ANUNCIS=${anuncis};${llegeix('src/core/portal.js')}
window.Portal=Portal;Portal.init().then(()=>{const d=Portal.llegeix(${JSON.stringify(K)}),l=d&&d.opt&&d.opt.lang||(${auto}&&Portal.idioma==='ca'?'ca':${JSON.stringify(lang)});window.IDIOMA=l;document.documentElement.lang=l;document.title=${JSON.stringify(TITOL)}[l];const j=document.getElementById('joc'),s=document.createElement('script');s.textContent=j.textContent;j.remove();document.body.append(s);});})()`,{minify:true,target:'safari15'})).code.trim();
  const css=fs.existsSync('src/ui/style.css')?fs.readFileSync('src/ui/style.css','utf8'):'';
  return llegeix('src/index.html').replace('/*LANG*/',lang).replace('/*TITOL*/',TITOL[lang]).replace('<!--SDK-->',sdk?`<script src="${sdk}"></script>`:'').replace(/<!--PWA-->([\s\S]*?)<!--\/PWA-->/,pwa?'$1':'').replace('/*PORTAL*/',()=>arrenca).replace('/*CSS*/',()=>css).replace('/*JS*/',()=>r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'));}
const principal=/build\.mjs$/.test(process.argv[1]||'');
if(principal&&process.argv.includes('--serve')){
  const port=+(process.env.PORT||5178);
  http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x').pathname;try{
    if(u==='/'||u==='/viewer'){const h=await make(u==='/'?'src/main.js':'tools/viewer.js',false);s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});s.end(h);}
    else if(/^\/icon-(\d+)\.png$/.test(u)){s.writeHead(200,{'content-type':'image/png'});s.end(png(Math.min(512,+u.match(/\d+/)[0])));}
    else if(u==='/_retrats'&&q.method==='POST'&&/^(::1|::ffff:127\.|127\.)/.test(q.socket.remoteAddress)){const L=[];for await(const c of q)L.push(c);fs.writeFileSync('public/retrats.webp',Buffer.concat(L));s.writeHead(200);s.end('ok');}
    else if(u==='/retrats.webp'){s.writeHead(200,{'content-type':'image/webp'});s.end(fs.readFileSync('public/retrats.webp'));}
    else if(u==='/manifest.webmanifest'){s.writeHead(200,{'content-type':'application/manifest+json'});s.end(fs.readFileSync('public/manifest.webmanifest'));}
    else{s.writeHead(404);s.end();}}catch(e){s.writeHead(500);s.end('<pre>'+e.message);console.error(e.message);}}).listen(port,()=>{console.log('http://localhost:'+port);for(const a of Object.values(os.networkInterfaces()).flat())if(a.family==='IPv4'&&!a.internal)console.log('iPhone/iPad (mateixa Wi-Fi): http://'+a.address+':'+port);});
}else if(principal){fs.mkdirSync('dist',{recursive:true});const h=await make();fs.writeFileSync('dist/index.html',h);for(const n of[180,192,512])fs.writeFileSync(`dist/icon-${n}.png`,png(n));
  const v=Date.now().toString(36);for(const f of['manifest.webmanifest','retrats.webp'])fs.copyFileSync('public/'+f,'dist/'+f);fs.writeFileSync('dist/sw.js',fs.readFileSync('public/sw.js','utf8').replace('__V__',v));console.log('dist/index.html',(h.length/1024).toFixed(0)+' KB');}
