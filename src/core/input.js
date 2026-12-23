// Entrada unificada: tàctil (joystick flotant, botons, arrossegar per a la càmera), teclat, ratolí i comandament.
import {clamp} from './util.js';
import {view} from './view.js';
export class Input{
  constructor(){this.mx=this.my=0;this.lx=this.ly=0;this.held={};this.pr={};this.on=false;this.k={};this.ptr=new Map();this.padB={};this.touch=matchMedia('(pointer:coarse)').matches;this.mv='WASD';
    // les tecles van per posició: en un teclat francès, el text ha de dir ZQSD
    try{navigator.keyboard?.getLayoutMap?.().then(m=>{const s=['KeyW','KeyA','KeyS','KeyD'].map(k=>(m.get(k)||'').toUpperCase()).join('');if(/^[A-Z]{4}$/.test(s))this.mv=s;}).catch(()=>{});}catch{}
    addEventListener('gamepaddisconnected',()=>{this.held={};this.padB={};if(this.on)this.onAway?.();});
    addEventListener('keydown',e=>{if(!this.on||e.target.matches?.('input,textarea'))return;const a=KEYS[e.code];if(a){e.preventDefault();if(!e.repeat){if(!this.held[a])this.pr[a]=true;this.held[a]=true;}}this.k[e.code]=1;});
    addEventListener('keyup',e=>{const a=KEYS[e.code];if(a)this.held[a]=false;this.k[e.code]=0;});addEventListener('blur',()=>{const o=this.on;this.clear();if(o)this.onAway?.();});
    for(const n of['gesturestart','gesturechange','contextmenu','dblclick'])addEventListener(n,e=>e.preventDefault(),{passive:false});
    addEventListener('touchmove',e=>{if(this.on)e.preventDefault();},{passive:false});}
  bind(root,stick,knob){this.root=root;this.stick=stick;this.knob=knob;
    root.addEventListener('pointerdown',e=>{if(!this.on)return;const b=e.target.closest('[data-a]');const p={x:view.x(e),y:view.y(e)};if(b){const a=b.dataset.a;p.a=a;p.el=b;b.classList.add('on');if(!this.held[a])this.pr[a]=true;this.held[a]=true;}else if(e.target.closest('button,[data-ui]'))return;else if(e.pointerType==='mouse'){p.cam=1;this.mouseBt(e.button,true);this.lock();}else if(p.x<view.w*.42&&![...this.ptr.values()].some(q=>q.joy)){p.joy=1;p.ox=p.x;p.oy=p.y;this.showStick(p.x,p.y,0,0);}else p.cam=1;this.ptr.set(e.pointerId,p);try{root.setPointerCapture(e.pointerId);}catch{}e.preventDefault();});
    const mv=e=>{const p=this.ptr.get(e.pointerId);if(!p||this.locked)return;const ex=view.x(e),ey=view.y(e),dx=ex-p.x,dy=ey-p.y;p.x=ex;p.y=ey;if(p.joy){const R=Math.min(62,view.h*.15);let x=p.x-p.ox,y=p.y-p.oy;const L=Math.hypot(x,y);if(L>R*1.25){p.ox+=x*(1-R*1.25/L);p.oy+=y*(1-R*1.25/L);x=p.x-p.ox;y=p.y-p.oy;}const m=clamp(Math.hypot(x,y)/R),l=Math.hypot(x,y)||1;const dz=m<.14?0:m;this.mx=x/l*dz;this.my=-y/l*dz;this.showStick(p.ox,p.oy,x/l*m*R,y/l*m*R);}else{this.lx+=dx;this.ly+=dy;}};
    root.addEventListener('pointermove',mv);
    // ordinador: ratolí capturat (mirar), esquerre = atac, dret = bloqueig, central = definitiva, roda = canvi d'heroi
    addEventListener('mousemove',e=>{if(this.locked&&this.on){this.lx+=clamp(e.movementX,-160,160);this.ly+=clamp(e.movementY,-160,160);}});
    addEventListener('mousedown',e=>{if(this.on&&(this.locked||this.ptr.size&&e.buttons!==1&&e.buttons!==2&&e.buttons!==4))this.mouseBt(e.button,true);});
    addEventListener('mouseup',e=>this.mouseBt(e.button,false));
    addEventListener('wheel',e=>{if(!this.on||this.touch)return;const t=performance.now();if(t-(this.wh||0)>260){this.wh=t;this.pr.swap=true;}},{passive:true});
    document.addEventListener('pointerlockchange',()=>{const was=this.locked;this.locked=!!document.pointerLockElement;if(this.locked)this.ever=true;root.classList.toggle('lk',this.locked);if(was&&!this.locked){const mine=this.rel;this.rel=false;if(!mine&&this.on)this.onUnlock?.();}});const up=e=>{const p=this.ptr.get(e.pointerId);if(!p)return;this.ptr.delete(e.pointerId);if(p.joy){this.mx=this.my=0;this.stick.classList.remove('on');}if(p.a){this.held[p.a]=false;p.el?.classList.remove('on');}};
    root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);root.addEventListener('lostpointercapture',up);}
  // després d'Esc, Chrome refusa la captura durant un segon llarg: només es dona per impossible si mai no ha funcionat
  lock(){if(this.locked||this.noLock||this.touch)return;const no=()=>{if(!this.ever)this.noLock=true;};try{const r=this.root.requestPointerLock?.();r?.catch?.(no);}catch{no();}}
  showStick(x,y,dx,dy){this.stick.classList.add('on');this.stick.style.transform=`translate(${x}px,${y}px)`;this.knob.style.transform=`translate(${dx}px,${dy}px)`;}
  mouseBt(b,d){const a=['atk','ult','block'][b];if(!a)return;if(d&&!this.held[a])this.pr[a]=true;this.held[a]=d;}
  clear(){if(document.pointerLockElement){this.rel=true;document.exitPointerLock();}this.held={};this.pr={};this.k={};this.mx=this.my=this.lx=this.ly=0;for(const p of this.ptr.values())p.el?.classList.remove('on');this.ptr.clear();this.stick?.classList.remove('on');}
  poll(dt=1/60){let x=this.mx,y=this.my;const k=this.k;if(this.on){if(k.KeyW||k.ArrowUp)y=1;if(k.KeyS||k.ArrowDown)y=-1;if(k.KeyA||k.ArrowLeft)x=-1;if(k.KeyD||k.ArrowRight)x=1;}
    const g=navigator.getGamepads?.()?.[0];if(g&&this.on){const d=v=>Math.abs(v)<.18?0:v;const a=d(g.axes[0]||0),b=d(g.axes[1]||0);if(a||b){x=a;y=-b;}this.lx+=d(g.axes[2]||0)*540*dt;this.ly+=d(g.axes[3]||0)*420*dt;PAD.forEach((n,i)=>{const p=g.buttons[i]?.pressed;if(n&&p!==!!this.padB[i]){this.padB[i]=p;this.held[n]=p;if(p)this.pr[n]=true;}});}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}const r={x,y,lx:this.lx,ly:this.ly,pr:this.pr,held:this.held};this.lx=this.ly=0;this.pr={};return r;}
}
// menús amb comandament o fletxes: el focus salta al botó més proper en aquella direcció
export class Nav{
  constructor(box,back){this.box=box;this.back=back;this.b={};this.t=0;addEventListener('keydown',e=>{const c=this.box();if(!c||e.target.matches?.('input,textarea'))return;const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(d){e.preventDefault();this.go(c,...d);}else if(e.code==='Escape'&&!e.repeat){e.preventDefault();this.back();}});}
  go(c,dx,dy){const L=[...c.querySelectorAll('button:not([disabled])')].filter(e=>e.offsetParent!==null),A=document.activeElement;if(!L.length)return;if(!L.includes(A)){(c.querySelector('.go:not([disabled]),.main,.nx')||L.find(e=>!e.closest('.hd'))||L[0]).focus();return;}
    if(view.rot)[dx,dy]=[-dy,dx];const m=e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];},[x,y]=m(A);let b=null,s=1e9;for(const e of L){if(e===A)continue;const[u,v]=m(e),p=(u-x)*dx+(v-y)*dy,q=Math.abs((u-x)*dy)+Math.abs((v-y)*dx);if(p<4)continue;const k=p+q*2.2;if(k<s){s=k;b=e;}}if(b){b.focus();b.scrollIntoView({block:'nearest'});}}
  poll(dt){const g=navigator.getGamepads?.()?.[0],c=this.box();if(!g)return;const P=i=>!!g.buttons[i]?.pressed,E=i=>{const p=P(i),r=p&&!this.b[i];this.b[i]=p;return r&&!!c;};if(E(0)){const A=document.activeElement;if(c.contains(A)&&A.matches('button'))A.click();else this.go(c,0,1);return;}if(E(1)||E(9)){this.back();return;}
    if(!c)return;const x=(P(15)?1:0)-(P(14)?1:0)||(Math.abs(g.axes[0])>.55?Math.sign(g.axes[0]):0),y=(P(13)?1:0)-(P(12)?1:0)||(Math.abs(g.axes[1])>.55?Math.sign(g.axes[1]):0);if(!x&&!y){this.t=0;return;}if((this.t-=dt)>0)return;this.t=.24;if(y)this.go(c,0,y);else this.go(c,x,0);}
}
const KEYS={KeyJ:'atk',Digit1:'s0',Digit2:'s1',Digit3:'s2',KeyU:'s0',KeyI:'s1',KeyO:'s2',KeyR:'ult',ShiftLeft:'dodge',KeyL:'dodge',KeyE:'dodge',Space:'jump',KeyF:'block',KeyK:'block',KeyQ:'swap',KeyC:'combo',Escape:'pause',KeyP:'pause',ArrowUp:'',ArrowDown:'',ArrowLeft:'',ArrowRight:''};
const PAD=['jump','dodge','atk','s0','block','s1','s2','ult','swap','pause',null,'combo'];
