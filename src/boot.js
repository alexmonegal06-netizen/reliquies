import {fit,view} from './core/view.js';
import {Game} from './game/game.js';
import {Save} from './core/save.js';
import {Audio as Snd} from './core/audio.js';
import {Input} from './core/input.js';
import {UI} from './ui/ui.js';
import {start,TOUCH} from './gfx/forge.js';
import {CFG} from './gfx/body.js';
export function boot(){start(document.currentScript?.textContent||'');
const save=new Save(),snd=new Snd(save.d.opt),inp=new Input(),cv=document.getElementById('c');
let G;
const msg=(t,d)=>{const e=document.createElement('div');e.className='box';e.innerHTML=`<div><h2>${t}</h2><p class="p">${d}</p><button class="go">Torna a carregar</button></div>`;e.querySelector('button').onclick=()=>location.reload();document.getElementById('ui').appendChild(e);};
try{G=new Game(cv,save,snd,inp);}catch(e){console.error(e);msg('No s’ha pogut obrir el motor 3D','Cal un navegador amb WebGL 2 (Safari 15 o posterior).');}
if(G){
  const ui=new UI(G,document.getElementById('ui'));window.G=G;if(DEV)window.view=view;
  ui.load({title:'Relíquies',camp:0},async()=>{G.toMenu();ui.title();if(TOUCH){CFG.face=560;CFG.near=6;}try{G.audio.prep();}catch(e){G.audio.c=null;}await Promise.race([G.menuReady(),new Promise(r=>setTimeout(r,9000))]);if(view.rot)setTimeout(()=>ui.toast('Gira el dispositiu: es juga en horitzontal'),500);}).catch(e=>{console.error(e);});
  G.eng.onLost=()=>msg('Safari ha aturat els gràfics','El dispositiu s’ha quedat sense memòria gràfica. El progrés està desat. Prova el perfil Rendiment.');
  for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>snd.unlock(),{passive:true});
  document.addEventListener('touchstart',()=>{},{passive:true});
  let last=0,errs=0;const loop=t=>{requestAnimationFrame(loop);if(document.hidden)return;const ms=t-last;last=t;if(ms<=0)return;if(G.manual)return;try{G.frame(Math.min(ms/1000,.1));if(G.state!=='pause')G.eng.adapt(ms);}catch(e){if(errs++<5)console.error(e);}};requestAnimationFrame(loop);
  const rs=()=>{fit();G.eng.resize();ui.size();};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.state==='play'&&!G.auto&&!G.test)ui.pause();snd.pause(true);save.store();}else if(G.state!=='pause')snd.pause(false);});
  setInterval(()=>{if(!document.hidden&&G.state!=='pause')snd.tick?.();},200);
  if(DEV)import('../tools/bot.js');
  try{if('serviceWorker'in navigator&&location.protocol==='https:'&&window.top===window&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});}catch{}
}
}
