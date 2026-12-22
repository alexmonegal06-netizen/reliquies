// Textures generades: albedo + normal + emissió
import * as THREE from 'three';
import {vnoise,fbm,clamp,smooth,rng} from '../core/util.js';
const cache=new Map();
const edge=(x,w)=>clamp(Math.min(x,1-x)/w);
const KIND={
 rock:{n:1.6,f:(u,v)=>{const a=fbm(u*8,v*8,3,5,8),b=Math.abs(fbm(u*6,v*6,9,4,6)-.47)*5;return clamp(a*.8+clamp(b)*.35);},c:h=>[.55+h*.6,.55+h*.6,.55+h*.6]},
 sand:{n:.9,f:(u,v)=>{const w=fbm(u*4,v*4,5,3,4);return .5+.3*Math.sin((v*14+w*2.2)*6.283)*(.4+w)+.25*(vnoise(u*96,v*96,2,96)-.5);},c:h=>[.82+h*.25,.82+h*.25,.8+h*.25]},
 grass:{n:1.3,f:(u,v)=>fbm(u*10,v*10,4,3,10)*.6+vnoise(u*64,v*28,8,64)*.5,c:h=>[.5+h*.65,.55+h*.7,.45+h*.5]},
 panel:{n:2,f:(u,v)=>{const g=4,x=u*g,y=v*g,i=x|0,j=y|0,s=vnoise(i,j,7,4);let a=x%1,b=y%1;if(s>.55){a=(a*2)%1;}if(s<.3)b=(b*2)%1;const e=Math.min(edge(a,.05),edge(b,.05));return e*.8+.12*s+.08*vnoise(u*64,v*64,1,64);},c:(h,u,v)=>{const s=vnoise(u*4|0,v*4|0,7,4);const k=(.45+.5*clamp(h*1.4))*(.82+.3*s);return[k,k,k*1.02];}},
 brick:{n:2.2,f:(u,v)=>{const y=v*8,j=y|0,x=u*4+(j%2)*.5;return Math.min(edge(x%1,.022),edge(y%1,.042))*.7+.42*fbm(u*24,v*24,3,4,24)-.25*Math.max(0,vnoise(u*48,v*48,8,48)-.72);},c:(h,u,v)=>{const j=v*8|0,i=(u*4+(j%2)*.5)%4|0,s=vnoise(i,j,11,8);const k=(.36+.55*h)*(.72+.5*s),w=.03*(s-.5);return[k*(1+w),k,k*(1-w)];}},
 bark:{n:2.2,f:(u,v)=>fbm(u*18,v*4,6,4,0)*.8+.2*vnoise(u*40,v*8,2,40),c:h=>[.4+h*.8,.4+h*.8,.4+h*.8]},
 asphalt:{n:.8,f:(u,v)=>.5+.35*(vnoise(u*128,v*128,1,128)-.5)+.3*(fbm(u*4,v*4,6,3,4)-.5),c:h=>[.65+h*.4,.65+h*.4,.68+h*.4]},
 facade:{n:2.2,f:(u,v)=>{const U=u*8,Z=v*8,a=U%1,b=Z%1,pil=Math.abs(U%2-1)>.86?1:0;const win=a>.13&&a<.87&&b>.16&&b<.8;if(pil)return 1;if(!win)return b>.9||b<.05?.88:.74;if(Math.abs(a-.5)<.022||Math.abs(b-.62)<.018)return .42;if(a<.17||a>.83||b<.2||b>.76)return .5;return .08;},r:h=>h>.6?[.82,0]:h>.3?[.35,.7]:[.07,.55],c:(h,u,v)=>{const Z=v*8;if(h>.6){const k=(.6+.16*h+.2*vnoise(u*32,v*32,3,32)-.12*fbm(u*24,v*3,5,3,0))*(h>.95?1:.92);return[k,k*.99,k*.97];}if(h>.3)return[.2,.21,.23];const b=Z%1,g=.10+.16*b,s=vnoise(u*8|0,Z|0,33,8);if(s>.6&&b>.8-(s-.6)*1.6)return[.42,.40,.36];return[g*.8,g*1.02,g*1.25];},e:(h,u,v)=>{if(h>.3)return 0;const i=u*8|0,j=v*8|0,s=vnoise(i,j,21,8),q=vnoise(i,j,57,8),b=(v*8)%1,a=(u*8)%1;if(s<.52)return 0;const f=vnoise(u*64,v*64,12,64),k=(s>.58?.55+.45*b:.14)*(.72+.4*f)*(q>.66&&b<.42&&a>.3&&a<.7?.35:1);return q<.3?[k*.62,k*.82,k]:q<.72?[k,k*.76,k*.46]:[k,k*.9,k*.72];}},
};
export function texSet(kind,size){const key=kind+size;if(cache.has(key))return cache.get(key);const K=KIND[kind],N=size,H=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=K.f(i/N,j/N);
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');return[c,x,x.createImageData(N,N)];};
  const[A,ax,ad]=mk(),[B,bx,bd]=mk();let E,ex,ed,Q,qx,qd;if(K.r)[Q,qx,qd]=mk();if(K.e)[E,ex,ed]=mk();const s=K.n*N/256*2;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=(j*N+i)*4,h=H[j*N+i],c=K.c(h,i/N,j/N);for(let k=0;k<3;k++)ad.data[o+k]=clamp(c[k])*255;ad.data[o+3]=255;
    const dx=(H[j*N+(i+N-1)%N]-H[j*N+(i+1)%N])*s,dy=(H[((j+1)%N)*N+i]-H[((j+N-1)%N)*N+i])*s,l=Math.hypot(dx,dy,1);bd.data[o]=(dx/l*.5+.5)*255;bd.data[o+1]=(dy/l*.5+.5)*255;bd.data[o+2]=(1/l*.5+.5)*255;bd.data[o+3]=255;
    if(E){const e=K.e(h,i/N,j/N)||[0,0,0];for(let k=0;k<3;k++)ed.data[o+k]=clamp(e[k])*255;ed.data[o+3]=255;}if(Q){const r=K.r(h);qd.data[o+1]=r[0]*255;qd.data[o+2]=r[1]*255;qd.data[o+3]=255;}}
  ax.putImageData(ad,0,0);bx.putImageData(bd,0,0);if(E)ex.putImageData(ed,0,0);if(Q)qx.putImageData(qd,0,0);
  const T=(c,srgb)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=12;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const r={map:T(A,true),normalMap:T(B),emissiveMap:E?T(E,true):null,rm:Q?T(Q):null};cache.set(key,r);return r;}
let leafT;export function leafTex(){if(leafT)return leafT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(5);x.translate(128,128);
  for(let i=0;i<150;i++){const a=r()*6.283,q=Math.sqrt(r())*100,s=11+r()*11,l=95+r()*130*(.55+.45*(1-Math.sin(a)*q/100)/2)|0;x.save();x.translate(Math.cos(a)*q,Math.sin(a)*q);x.rotate(r()*6.283);const g=x.createLinearGradient(-s,0,s,0);g.addColorStop(0,`rgb(${l*.7|0},${l*.7|0},${l*.6|0})`);g.addColorStop(1,`rgb(${l},${l},${l*.86|0})`);x.fillStyle=g;x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.62,s,0);x.quadraticCurveTo(0,s*.62,-s,0);x.fill();x.strokeStyle='rgba(30,30,20,.35)';x.lineWidth=1.2;x.beginPath();x.moveTo(-s,0);x.lineTo(s*.8,0);x.stroke();x.restore();}
  // farciment del color sota la transparència perquè les vores no quedin negres
  const d=x.getImageData(0,0,256,256),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<8){p[i]=p[i+1]=p[i+2]=120;}x.putImageData(d,0,0);const t=leafT=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function freeTex(keep){for(const[k,t]of cache)if(!keep.has(k)){t.map.dispose();t.normalMap.dispose();t.emissiveMap?.dispose();t.rm?.dispose();cache.delete(k);}}
