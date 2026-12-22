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
 brick:{n:2.2,f:(u,v)=>{const y=v*8,j=y|0,x=u*4+(j%2)*.5;return Math.min(edge(x%1,.05),edge(y%1,.09))*.75+.35*fbm(u*24,v*24,3,2,24);},c:(h,u,v)=>{const j=v*8|0,i=(u*4+(j%2)*.5)%4|0,s=vnoise(i,j,11,8);const k=(.4+.5*h)*(.8+.4*s);return[k,k,k];}},
 bark:{n:2.2,f:(u,v)=>fbm(u*18,v*4,6,4,0)*.8+.2*vnoise(u*40,v*8,2,40),c:h=>[.4+h*.8,.4+h*.8,.4+h*.8]},
 asphalt:{n:.8,f:(u,v)=>.5+.35*(vnoise(u*128,v*128,1,128)-.5)+.3*(fbm(u*4,v*4,6,3,4)-.5),c:h=>[.65+h*.4,.65+h*.4,.68+h*.4]},
 facade:{n:2.2,f:(u,v)=>{const a=(u*8)%1,b=(v*8)%1;return Math.min(edge(a,.14)>.95?0:1,1)||(edge(b,.2)>.95?0:1)?1:.1;},c:(h,u,v)=>{if(h>.5){const k=.72+.2*vnoise(u*32,v*32,3,32);return[k,k,k];}return[.1,.13,.17];},e:(h,u,v)=>{if(h>.5)return 0;const s=vnoise(u*8|0,v*8|0,21,8);return s>.56?.5+s*.6:s>.5?.12:0;}},
};
export function texSet(kind,size){const key=kind+size;if(cache.has(key))return cache.get(key);const K=KIND[kind],N=size,H=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=K.f(i/N,j/N);
  const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');return[c,x,x.createImageData(N,N)];};
  const[A,ax,ad]=mk(),[B,bx,bd]=mk();let E,ex,ed;if(K.e)[E,ex,ed]=mk();const s=K.n*N/256*2;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const o=(j*N+i)*4,h=H[j*N+i],c=K.c(h,i/N,j/N);for(let k=0;k<3;k++)ad.data[o+k]=clamp(c[k])*255;ad.data[o+3]=255;
    const dx=(H[j*N+(i+N-1)%N]-H[j*N+(i+1)%N])*s,dy=(H[((j+1)%N)*N+i]-H[((j+N-1)%N)*N+i])*s,l=Math.hypot(dx,dy,1);bd.data[o]=(dx/l*.5+.5)*255;bd.data[o+1]=(dy/l*.5+.5)*255;bd.data[o+2]=(1/l*.5+.5)*255;bd.data[o+3]=255;
    if(E){const e=K.e(h,i/N,j/N)*255;ed.data[o]=e;ed.data[o+1]=e*.86;ed.data[o+2]=e*.62;ed.data[o+3]=255;}}
  ax.putImageData(ad,0,0);bx.putImageData(bd,0,0);if(E)ex.putImageData(ed,0,0);
  const T=(c,srgb)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const r={map:T(A,true),normalMap:T(B),emissiveMap:E?T(E,true):null};cache.set(key,r);return r;}
export function freeTex(keep){for(const[k,t]of cache)if(!keep.has(k)){t.map.dispose();t.normalMap.dispose();t.emissiveMap?.dispose();cache.delete(k);}}
