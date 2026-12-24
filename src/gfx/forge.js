// Forja: esculpeix els models en un fil a part (el mateix codi del joc, executat dins d'un Worker) perquè la pantalla no s'aturi mai.
// Si no hi ha Worker, tot continua funcionant: makeRig construeix el model al moment.
import * as THREE from 'three';
import {RC,model,lluny} from './body.js';
import {HERO_LOOKS,ENEMY_LOOKS,BOSS_LOOKS} from '../data/looks.js';
export const TOUCH=typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||location.hash==='#mobil');
// peça: ['h',heroi,vestit] · ['e',enemic] · ['b',aspecte del cap]; el darrer camp demana només la versió lleugera
const job=([k,id,sk=0])=>{if(k==='h'){const L=HERO_LOOKS[id];return{look:L,mats:{...L.mats,...(L.suits?.[sk]?.m||{})},key:id+'_'+sk};}const L=(k==='e'?ENEMY_LOOKS:BOSS_LOOKS)[id];return{look:L,mats:L.mats,key:k+'_'+id};};
const pack=(g,T)=>{const a={};for(const n in g.attributes){const b=g.attributes[n];a[n]=[b.array,b.itemSize,b.normalized];T.push(b.array.buffer);}const x=g.index?.array;if(x)T.push(x.buffer);return{a,x};};
const unpack=o=>{const g=new THREE.BufferGeometry();for(const n in o.a)g.setAttribute(n,new THREE.BufferAttribute(...o.a[n]));if(o.x)g.setIndex(new THREE.BufferAttribute(o.x,1));return g;};
export function work(){self.onmessage=({data:{i,s,q,l}})=>{try{const j=job(s),g=model(j.look,j.mats,q,l),T=[],o=pack(g,T),f=g.userData.face;// una funció (la cicatriu) no pot passar d'un fil a l'altre; per dibuixar la cara només cal saber que hi és
  if(f)o.f={g:pack(f.geo,T),f:Object.fromEntries(Object.entries(f.f).map(([k,v])=>[k,typeof v==='function'?1:v]))};if(l){o.far=lluny(g);for(const x of o.far)T.push(x.buffer);}self.postMessage({i,o},[...new Set(T)]);}catch(e){self.postMessage({i,e:String(e)});}};}
let W=null,Q=[],n=0;const wait=new Map();
export function start(src){try{const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));W=Array.from({length:Math.max(1,Math.min(2,(navigator.hardwareConcurrency||2)-1))},()=>{const w=new Worker(u);w.job=null;w.onmessage=({data})=>{done(w,data.o);};w.onerror=()=>{const L=[...wait.values()];W=null;Q=[];wait.clear();for(const t of L)t.r();};return w;});}catch{W=null;}}
const done=(w,o)=>{const t=w.job;w.job=null;if(t){wait.delete(t.k);if(o&&!RC.has(t.k)){const g=unpack(o);if(o.f)g.userData.face={geo:unpack(o.f.g),f:o.f.f};if(o.far)g.userData.far=o.far;RC.set(t.k,g);}t.r();}pump();};
const pump=()=>{for(const w of W||[])if(!w.job&&Q.length){const t=w.job=Q.shift();w.postMessage({i:++n,s:t.s,q:t.q,l:t.l});}};
const one=(s,q,l,now)=>{const j=job(s);const k=j.key+(l?'~':'');if(RC.has(k)||!W)return null;let t=wait.get(k);if(!t){t={k,s,q,l};t.p=new Promise(r=>t.r=r);wait.set(k,t);now?Q.unshift(t):Q.push(t);}else if(now){const i=Q.indexOf(t);if(i>0)Q.unshift(...Q.splice(i,1));}return t.p;};
// demana peces; la promesa es compleix quan totes són a la memòria
export function prep(L,q,{lite=false,now=false}={}){const P=[];for(const s of L){if(lite&&job(s).look.head?.build)P.push(one(s,q,1,now));else{P.push(one(s,q,0,now));if(job(s).look.head?.build)P.push(one(s,q,1,now));}}
  // la versió lleugera dels enemics es fa al final i no s'espera: mentre no hi és, es dibuixa la sencera
  for(const s of L)if(!job(s).look.head?.build)one(s,q,1);pump();return Promise.all(P);}
export const ready=(s,lite)=>{if(!W)return true;const j=job(s),h=j.look.head?.build;return lite&&h?RC.has(j.key+'~'):RC.has(j.key)&&(!h||RC.has(j.key+'~'));};
// memòria: al mòbil no es guarden més de «max» herois que no es fan servir
export function trim(keep,max){const L=[...new Set([...RC.keys()].filter(k=>!/^[eb]_/.test(k)).map(k=>k.replace(/~$|_w[RL]$|_k$/,'')))].filter(k=>!keep.has(k));for(const b of L.slice(0,Math.max(0,L.length-max)))for(const k of[b,b+'~',b+'_wR',b+'_wL',b+'_k']){const g=RC.get(k);if(g){g.dispose();RC.delete(k);}}}
