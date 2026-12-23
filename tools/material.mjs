// node tools/material.mjs portades|captures|ample|alt|prova — material dels portals a ../portals/material/reliquies/, fet amb el joc de debò (cal haver fet tools/portals.mjs)
import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';import {pathToFileURL} from 'node:url';
const P0=path.resolve(process.env.PORTALS||'../portals'),{obre,serveix}=await import(pathToFileURL(P0+'/eines/nav.mjs')),D=P0+'/material/reliquies',que=process.argv[2];fs.mkdirSync(D,{recursive:true});
const sv=await serveix(P0+'/sortida/reliquies/web/itch'),nav=await obre(),tots=['vertex','aegis','nexar','ragnor','solara','hawker','voltar','noxar','arcan'];
const desat=JSON.stringify({done:{c1m1:3},unlocked:tots,mon:{seen:1},opt:{gfx:'qualitat',gfxA:false,lang:'en'}});
const obreJoc=async(ample,alt)=>{const p=await nav.pagina({ample,alt,abans:`localStorage.setItem('reliquies.save.v1',${JSON.stringify(desat)})`});await p.ves(sv.url+'index.html');await p.fins("window.G&&G.state==='menu'&&!!document.querySelector('.logo')&&document.getElementById('load').hidden",40000);return p;};
const logo=(css,mida)=>`(()=>{G.ui.M.hidden=true;document.querySelector('#hud').style.display='none';const e=document.createElement('div');e.id='tit';e.style.cssText='position:absolute;z-index:50;${css}';e.innerHTML='<h1 class="logo" style="font-size:${mida}px!important;line-height:.88"><b>Relics</b><small style="margin-top:-.75em!important">Cosmic War</small></h1>';document.getElementById('ui').append(e);e.querySelector('h1').style.setProperty('font-size','${mida}px','important');})()`;
if(que==='portades'){
  for(const[n,w,h,css,m,W,x]of[['portada-1920x1080',1920,1080,'left:90px;top:110px',250],['portada-800x1200',800,1200,'left:50px;top:60px',178,2133,960],['portada-800x800',800,800,'left:40px;top:34px',165,1422,600],['itch-630x500',630,500,'left:28px;top:20px',118,889,270]]){
    const p=await obreJoc(W||w,h);await p.dorm(2500);await p.js(logo(css,m));if(W)await p.js(`document.getElementById('c').style.transform='translateX(-${x}px)'`);await p.dorm(300);const r=await p.S('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:w,height:h,scale:1}});fs.writeFileSync(`${D}/${n}.png`,Buffer.from(r.data,'base64'));await p.S('Page.close').catch(()=>{});}
}
// escenes jugades pel bot del joc: [missió, herois, segons que avança abans de gravar, segons gravats]
const ESC=[['c1m1',['vertex'],1.2,2.8],['c1m10',null,20,3.2],['c1m8',null,17,3],['c2m3',null,16,2.6],['c1m6',null,16,2.8],['c2m10',null,24,3.4]];
const entra=(id,ids,t)=>`(async()=>{G.manual=true;G.auto=true;G.ui.mission('${id}');const d=G.ui.cm,ids=${JSON.stringify(ids)}||d.fix||d.def;await G.ui.play(d,ids,{noCine:true});G.ui.L.hidden=true;for(const h of G.team)h.maxHp=h.hp=9e4;G.sim(${t});for(let i=0;i<8;i++)G.frame(1/30);})()`;
if(que==='ample'||que==='alt'){
  const W=que==='ample'?1920:1080,H=que==='ample'?1080:1620,p=await obreJoc(W,H),port=`data:image/png;base64,${fs.readFileSync(D+(que==='ample'?'/portada-1920x1080.png':'/portada-800x1200.png')).toString('base64')}`;let q=0;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-an','-c:v','libx264','-preset','fast','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart',`${D}/video-${W}x${H}.mp4`],{stdio:['pipe','inherit','inherit']}),esc=b=>new Promise(r=>{q++;ff.stdin.write(b,r);});
  await p.js(`(async()=>{globalThis.K=document.createElement('canvas');K.width=${W};K.height=${H};globalThis.kx=K.getContext('2d',{willReadFrequently:true});globalThis.PO=new Image();PO.src=${JSON.stringify(port)};await PO.decode();globalThis.surt=()=>K.toDataURL('image/jpeg',.92).split(',')[1];kx.drawImage(PO,0,0,${W},${H});})()`);
  const por=Buffer.from(await p.js('surt()'),'base64');for(let i=0;i<20;i++)await esc(por);
  for(const[id,ids,t,s]of ESC){const t0=Date.now();await p.js(entra(id,ids,t));console.log(' ',id,'entra',Date.now()-t0);for(let a=0;a<s*30;a+=3){const l=await p.js(`(()=>{const l=[];for(let i=0;i<3;i++){G.frame(1/30);kx.drawImage(G.eng.r.domElement,0,0,${W},${H});l.push(surt());}return l;})()`);for(const x of l)await esc(Buffer.from(x,'base64'));}}
  ff.stdin.end();await new Promise(r=>ff.on('exit',r));console.log(que,(q/30).toFixed(1)+' s',p.errors.slice(0,2));
}
if(que==='captures'){const T=process.argv[3];const p=await obreJoc(1920,1080);let k=0;for(const[id,ids,t]of ESC){await p.js(entra(id,ids,t));for(let i=0;i<3;i++){await p.js('for(let i=0;i<22;i++)G.frame(1/30);1');await p.dorm(120);await p.foto(`${T}/cap-${k}-${i}.png`);}k++;}}
await nav.tanca();sv.tanca();process.exit(0);
