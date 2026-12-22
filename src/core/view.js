// Pantalla lògica del joc. En tàctil sempre és horitzontal: si el dispositiu està dret (o té el gir bloquejat) es gira tot el joc 90°.
export const view={w:0,h:0,rot:false,force:false,x:e=>view.rot?e.clientY:e.clientX,y:e=>view.rot?view.h-e.clientX:e.clientY,
  toScreen:(x,y)=>view.rot?[view.h-y,x]:[x,y]};
const app=navigator.standalone===true;
// En iOS, una app de la pantalla d'inici dona una alçada sense la barra d'estat: s'agafa la pantalla sencera
const dims=()=>{let W=innerWidth,H=innerHeight;if(app){const a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);if(H>W&&W===a)H=b;else if(W>H&&W===b)H=a;}return[W,H];};
export function fit(){
  const[W,H]=dims(),A=document.activeElement;if(view.w&&A?.matches?.('textarea,input:not([type=range])'))return; // teclat obert: no recol·loquis
  view.rot=H>W&&(view.force||matchMedia('(pointer:coarse)').matches);view.w=view.rot?H:W;view.h=view.rot?W:H;
  const r=document.documentElement,c=r.classList;c.toggle('rot',view.rot);c.toggle('pt',!view.rot&&view.h>view.w&&view.w<=900);c.toggle('low',view.h<=430);c.toggle('wide',view.w>=1100);
  r.style.height=document.body&&(document.body.style.height=H+'px')||H+'px';r.style.setProperty('--vw',view.w/100+'px');r.style.setProperty('--vh',view.h/100+'px');}
if(typeof document!=="undefined"){fit();addEventListener('pageshow',fit);addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,240));}
try{screen.orientation?.lock?.('landscape').catch(()=>{});}catch{}
// Amb el joc girat, els menús es desplacen a mà (els navegadors no es posen d'acord amb els elements rotats)
let s=null,raf=0;const sc=e=>e.target.closest?.('.pg,.box>div,.box');
const glide=()=>{if(!s||Math.abs(s.v)<.3){s=null;return;}s.el.scrollTop-=s.v;s.v*=.94;raf=requestAnimationFrame(glide);};
addEventListener('touchstart',e=>{cancelAnimationFrame(raf);s=null;if(!view.rot||e.target.matches?.('input,textarea'))return;const el=sc(e);if(el&&el.scrollHeight>el.clientHeight)s={el,y:view.y(e.touches[0]),v:0};},{passive:true});
addEventListener('touchmove',e=>{if(!s||!view.rot)return;const y=view.y(e.touches[0]),d=y-s.y;s.el.scrollTop-=d;s.v=s.v*.5+d*.5;s.y=y;e.cancelable&&e.preventDefault();},{passive:false});
addEventListener('touchend',()=>{if(s)raf=requestAnimationFrame(glide);},{passive:true});
