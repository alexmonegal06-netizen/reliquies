import * as THREE from 'three';
export const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export const TAU=Math.PI*2;
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const fwd=(yaw,out=V())=>out.set(Math.sin(yaw),0,Math.cos(yaw));
export function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// soroll de valor 2D, periòdic si es passa p
const H=(x,y,s)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
export function vnoise(x,y,s=0,p=0){let xi=Math.floor(x),yi=Math.floor(y);const fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const m=a=>p?((a%p)+p)%p:a;const x0=m(xi),x1=m(xi+1),y0=m(yi),y1=m(yi+1);
 return lerp(lerp(H(x0,y0,s),H(x1,y0,s),u),lerp(H(x0,y1,s),H(x1,y1,s),u),v);}
export function fbm(x,y,s=0,o=4,p=0){let a=.5,r=0;for(let i=0;i<o;i++){r+=a*vnoise(x,y,s+i*17,p);x*=2;y*=2;p*=2;a*=.5;}return r;}
export const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// força de la gràfica pel nom: 0 molt justa · 1 integrada · 2 dedicada o desconeguda
export const nivell=s=>/SwiftShader|llvmpipe|Basic Render/i.test(s)||/Intel/i.test(s)&&!/Arc|Iris/i.test(s)?0:/Intel/i.test(s)&&!/Arc.*\b[AB]\d{3}/i.test(s)||/Radeon(\(TM\))?( RX)?( Vega)?( \d+M?)? Graphics|Vega (\d|1[01])\b/i.test(s)?1:2;
