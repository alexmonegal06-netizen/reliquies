import {fit,view} from './core/view.js';
import {Game} from './game/game.js';
import {Save} from './core/save.js';
import {Audio as Snd} from './core/audio.js';
import {Input,Nav} from './core/input.js';
import {UI} from './ui/ui.js';
import {start,TOUCH} from './gfx/forge.js';
import {CFG} from './gfx/body.js';
import {MISSIONS} from './data/missions.js';
export function boot(){start(document.currentScript?.textContent||'');
const save=new Save(),snd=new Snd(save.d.opt),inp=new Input(),cv=document.getElementById('c');
let G;
const msg=(t,d)=>{const e=document.createElement('div');e.className='box';e.innerHTML=`<div><h2>${t}</h2><p class="p">${d}</p><button class="go">Torna a carregar</button></div>`;e.querySelector('button').onclick=()=>location.reload();document.getElementById('ui').appendChild(e);};
try{G=new Game(cv,save,snd,inp);}catch(e){console.error(e);msg('No s’ha pogut obrir el motor 3D','Cal un navegador amb WebGL 2 (Safari 15 o posterior).');}
if(G){
  const ui=new UI(G,document.getElementById('ui'));window.G=G;if(DEV)window.view=view;
  const mal=e=>{console.error(e);msg('No s’ha pogut carregar el joc','Torna-ho a provar. La partida està desada.');};
  const nou=!Object.keys(save.d.done).length&&!save.d.opn&&!save.d.mon.seen&&!save.d.free;
  // qui no ha jugat mai entra directe a la primera missió; el menú ve després
  if(nou&&!DEV||location.hash==='#nou'){if(TOUCH){CFG.face=560;CFG.near=6;}try{G.audio.prep();}catch(e){G.audio.c=null;}ui.play(MISSIONS[0],MISSIONS[0].fix,{noPre:true}).then(()=>Portal.carregat()).catch(mal);}
  else ui.load({title:'Relíquies',camp:0},async()=>{G.toMenu();ui.title();if(TOUCH){CFG.face=560;CFG.near=6;}try{G.audio.prep();}catch(e){G.audio.c=null;}await Promise.race([G.menuReady(),new Promise(r=>setTimeout(r,9000))]);Portal.carregat();if(view.rot)setTimeout(()=>ui.toast('Gira el dispositiu: es juga en horitzontal'),500);}).catch(mal);
  G.eng.auto=()=>{const o=save.d.opt;if(!o.gfxA||o.gfx==='rendiment'||G.state!=='play')return false;o.gfx=o.gfx==='qualitat'?'equilibrat':'rendiment';G.eng.setProfile(o.gfx);save.store();return true;};
  Portal.enSilenciar(()=>snd.vol());
  // el portal sap quan es juga de debò: des del primer toc, i mai en pausa, al menú o a la pantalla final
  let tocat=false;for(const e of['pointerdown','keydown'])addEventListener(e,()=>{tocat=true;},{passive:true,capture:true});
  setInterval(()=>{if(tocat&&G.state==='play'&&!G.hold&&!G.mission?.over&&!document.hidden)Portal.comenca();else Portal.atura();},100);
  G.eng.onLost=()=>msg('El navegador ha aturat els gràfics','El dispositiu s’ha quedat sense memòria gràfica. El progrés està desat. Prova el perfil Rendiment.');
  for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>snd.unlock(),{passive:true});
  document.addEventListener('touchstart',()=>{},{passive:true});
  const nav=new Nav(()=>inp.on?null:!ui.X.hidden?ui.X:!ui.M.hidden&&ui.L.hidden?ui.M:null,()=>ui.enrere());
  let last=0,errs=0;const loop=t=>{requestAnimationFrame(loop);if(document.hidden)return;const ms=t-last;last=t;if(ms<=0)return;if(G.manual)return;try{if(!inp.on)nav.poll(ms/1000);G.frame(Math.min(ms/1000,.1));if(G.state!=='pause')G.eng.adapt(ms);}catch(e){if(errs++<5)console.error(e);}};requestAnimationFrame(loop);
  const rs=()=>{fit();G.eng.resize();ui.size();};addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.state==='play'&&!G.auto&&!G.test)ui.pause();snd.pause(true);save.store();}else if(G.state!=='pause')snd.pause(false);});
  setInterval(()=>{if(!document.hidden&&G.state!=='pause')snd.tick?.();},200);
  if(DEV)import('../tools/bot.js');
  try{if('serviceWorker'in navigator&&location.protocol==='https:'&&window.top===window&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});}catch{}
}
}
