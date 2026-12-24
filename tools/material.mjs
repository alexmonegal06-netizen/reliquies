// node tools/material.mjs portades|captures|ample|alt|prova — material dels portals a ../portals/material/reliquies/, fet amb el joc de debò (cal haver fet tools/portals.mjs)
import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';import {pathToFileURL} from 'node:url';
const P0=path.resolve(process.env.PORTALS||'../portals'),{obre,serveix}=await import(pathToFileURL(P0+'/eines/nav.mjs')),D=P0+'/material/reliquies',que=process.argv[2];fs.mkdirSync(D,{recursive:true});
const sv=await serveix(P0+'/sortida/reliquies/web/itch'),nav=await obre(),tots=['vertex','aegis','nexar','ragnor','solara','hawker','voltar','noxar','arcan'];
const desat=JSON.stringify({done:{c1m1:3},unlocked:tots,mon:{seen:1},opt:{gfx:'qualitat',gfxA:false,lang:'en'}});
const obreJoc=async(ample,alt)=>{const p=await nav.pagina({ample,alt,abans:`localStorage.setItem('reliquies.save.v1',${JSON.stringify(desat)})`});await p.ves(sv.url+'index.html');await p.fins("window.G&&G.state==='menu'&&!!document.querySelector('.logo')&&document.getElementById('load').hidden",40000);return p;};
const logo=(css,mida)=>`(()=>{document.getElementById('tit')?.remove();for(const c of document.getElementById('ui').children)c.style.display='none';const e=document.createElement('div');e.id='tit';e.style.cssText='position:absolute;z-index:50;${css}';e.innerHTML='<h1 class="logo" style="line-height:.88"><b>Relics</b><small style="transform:translateY(-${Math.round(mida*.42)}px)">Cosmic War</small></h1>';document.getElementById('ui').append(e);e.querySelector('h1').style.setProperty('font-size','${mida}px','important');})()`;
// nom, mida, lloc i mida del títol, amplada real i retall, càmera, alçada de Zarvak als formats estrets. L'escena és a tools/portada.js
if(que==='portades'){const T=process.argv[3]||D,p=await obreJoc(1920,1080);await p.js(fs.readFileSync('tools/portada.js','utf8')+';1');await p.js("E.nivell('c2m10',['vertex','voltar','solara','nexar'])");
  for(const[n,w,h,css,m,W,x,cam,zy]of[['portada-1920x1080',1920,1080,'left:70px;top:70px',215,1920,0,[-.2,.6,8.3,1.6,3,0,50]],['portada-800x1200',800,1200,'left:717px;top:44px',190,2133,667,[.9,.7,9.6,1.1,3.9,0,56],-8.5],['portada-800x800',800,800,'left:339px;top:20px',124,1422,311,[.9,.65,8.9,1.1,3.45,0,53],-9],['itch-630x500',630,500,'left:148px;top:12px',84,889,130,[.9,.65,8.5,1.2,3.2,0,50],-9.4]]){
    await p.S('Emulation.setDeviceMetricsOverride',{width:W,height:h,deviceScaleFactor:1,mobile:false});await p.dorm(500);await p.js(`G.eng.lvl(0);E.portada(${zy||0},${JSON.stringify(cam)});1`);await p.js(logo(css,m));await p.dorm(200);const r=await p.S('Page.captureScreenshot',{format:'png',clip:{x,y:0,width:w,height:h,scale:1}});fs.writeFileSync(`${T}/${n}.png`,Buffer.from(r.data,'base64'));}
  console.log('portades',p.errors);
}
// escenes jugades pel bot del joc: [missió, herois, segons que avança abans de gravar, segons gravats]
// 0 = avança fins que surt el cap)
const ESC=[['c1m1',['vertex'],1.2,3.4],['c2m3',null,0,3.4],['c2m2',null,0,3],['c2m8',null,0,3.6],['c2m10',null,0,4]];
// captures: les missions amb caps i enemics nous (es poden triar: captures <carpeta> c2m1,c2m4)
const CAP=[['c1m1',['vertex'],1.2],['c2m1',null,0],['c2m2',null,0],['c2m3',null,0],['c2m4',null,0],['c2m6',null,0],['c2m8',null,0],['c2m9',null,0],['c2m10',null,0]];
const entra=(id,ids,t)=>`(async()=>{G.manual=true;G.auto=true;G.ui.mission('${id}');const d=G.ui.cm,ids=${JSON.stringify(ids)}||d.fix||d.def;await G.ui.play(d,ids,{noCine:true});G.ui.L.hidden=true;for(const h of G.team)h.maxHp=h.hp=9e4;G.sim(${t});for(let i=0;i<8;i++)G.frame(1/30);})()`;
const escena=async(p,id,ids,t)=>{await p.js(entra(id,ids,t||1));if(!t)await p.js("(()=>{const t0=Date.now();while(!G.boss&&Date.now()-t0<25000)G.sim(1);G.sim(9);for(let i=0;i<8;i++)G.frame(1/30);})()");};
if(que==='ample'||que==='alt'){
  const W=que==='ample'?1920:1080,H=que==='ample'?1080:1620,p=await obreJoc(W,H),port=`data:image/png;base64,${fs.readFileSync(D+(que==='ample'?'/portada-1920x1080.png':'/portada-800x1200.png')).toString('base64')}`;let q=0;
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-an','-c:v','libx264','-preset','fast','-crf','26','-pix_fmt','yuv420p','-movflags','+faststart',`${D}/video-${W}x${H}.mp4`],{stdio:['pipe','inherit','inherit']}),esc=b=>new Promise(r=>{q++;ff.stdin.write(b,r);});
  await p.js(`(async()=>{globalThis.K=document.createElement('canvas');K.width=${W};K.height=${H};globalThis.kx=K.getContext('2d',{willReadFrequently:true});globalThis.PO=new Image();PO.src=${JSON.stringify(port)};await PO.decode();globalThis.surt=()=>K.toDataURL('image/jpeg',.92).split(',')[1];kx.drawImage(PO,0,0,${W},${H});})()`);
  const por=Buffer.from(await p.js('surt()'),'base64');for(let i=0;i<20;i++)await esc(por);
  for(const[id,ids,t,s]of ESC){const t0=Date.now();await escena(p,id,ids,t);console.log(' ',id,'entra',Date.now()-t0);for(let a=0;a<s*30;a+=3){const l=await p.js(`(()=>{const l=[];for(let i=0;i<3;i++){G.frame(1/30);kx.drawImage(G.eng.r.domElement,0,0,${W},${H});l.push(surt());}return l;})()`);for(const x of l)await esc(Buffer.from(x,'base64'));}}
  ff.stdin.end();await new Promise(r=>ff.on('exit',r));console.log(que,(q/30).toFixed(1)+' s',p.errors.slice(0,2));
}
if(que==='captures'){const T=process.argv[3],p=await obreJoc(1920,1080);const V=process.argv[4]?.split(',');for(const[id,ids,t]of CAP){if(V&&!V.includes(id))continue;await escena(p,id,ids,t);for(let i=0;i<4;i++){await p.js('for(let i=0;i<30;i++)G.frame(1/30);1');await p.dorm(120);await p.foto(`${T}/cap-${id}-${i}.png`);}}console.log('captures',p.errors);}
await nav.tanca();sv.tanca();process.exit(0);
