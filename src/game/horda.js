// La nit sense fi: onades que no s'acaben. Cada cinc, un cap; entre onades, un do a triar. Dura fins que cau tot l'equip.
import {V,rand,pick,clamp} from '../core/util.js';
import {Mission} from './mission.js';
import {HORDA} from '../data/missions.js';
import {BOSSES} from '../data/enemies.js';
import {prep} from '../gfx/forge.js';
export const ARENES=[['ciutat',''],['regne',''],['desert',''],['batalla',''],['alien',''],['estacio','crisi'],['base',''],['fortalesa','']];
export const arena=D=>{const a=ARENES[D.horda.n++%ARENES.length];return{...HORDA,lvl:a[0],v:a[1]};};
// [cost, primera onada on surt, màxim per onada]
const T={grunt:[1,1,14],runner:[1.2,2,12],gunner:[1.5,3,5],flyer:[1.4,4,8],brute:[3,6,4],commander:[5,8,2],giant:[7,12,2],espurna:[1.4,7,6],morter:[2.4,9,3],reflex:[2.8,11,3],teixidora:[3,13,2]};
const ESP=[['Estampida','runner'],['Foc creuat','gunner','grunt'],['Cel negre','flyer'],['Murs vivents','brute','grunt'],['Vidre viu','espurna','reflex'],['Pluja de ferro','morter','teixidora','grunt']];
const CAPS=['skarn','goliath','morvenna','azhkar','queen','custodi','silenci','zarvakJove','skarn2','goliath2','queen2','azhkar2','custodi2','morvenna2'];
export const cap=n=>n%5?null:n%50===0?'zarvakF':CAPS[(n/5-1)%CAPS.length];
export function onada(n,m=1,rnd=Math.random){const c=cap(n),e=!c&&n%5===3?ESP[(n-3)/5%ESP.length|0]:null,w={};let b=(c?Math.min(14,n*.4):Math.min(30,3+n*1.45))*m;const tria=L=>L[rnd()*L.length|0];
  let K=e?e.slice(1):Object.keys(T).filter(k=>T[k][1]<=n);if(!e&&K.length>3){const nou=K.filter(k=>T[k][1]>=n-1);while(K.length>3){const k=tria(K);if(!nou.includes(k)||nou.length>3)K.splice(K.indexOf(k),1);}}
  for(let i=0;i<80&&b>.9;i++){const k=tria(K);if(T[k][0]>Math.max(b,1.5)||(w[k]||0)>=(e&&T[k][0]<2?14:e?T[k][2]*2:T[k][2]))continue;w[k]=(w[k]||0)+1;b-=T[k][0];}if(!c&&!Object.keys(w).length)w[K[0]]=1;return{w,cap:c,nom:e?.[0]};}
export const DONS={
 forca:{n:'Força',t:'+15 % de dany per a tot l’equip',i:'fist',c:'#ff8a4a',max:6,f:h=>{h.base*=1.15;}},
 vida:{n:'Vitalitat',t:'+20 % de vida, i us cureu ara mateix',i:'shield',c:'#6aff9a',max:6,f:h=>{h.maxHp*=1.2;h.hp=h.maxHp;}},
 pressa:{n:'Pressa',t:'Les habilitats es recarreguen un 12 % més ràpid',i:'pulse',c:'#7fd8ff',max:5,f:h=>{h.cdm*=.88;}},
 sang:{n:'Set de vida',t:'Cada enemic vençut us cura una mica',i:'disc',c:'#ff5a7a',max:4},
 brasa:{n:'Brasa',t:'Els enemics vençuts poden esclatar i ferir els altres',i:'star',c:'#ff7a2a',max:4},
 llamp:{n:'Tempesta',t:'Cada 12 cops seguits, cau un llamp a l’enemic més proper',i:'star',c:'#9fe8ff',max:4},
 escut:{n:'Escut d’alba',t:'Comences cada onada amb un escut del 25 % de la vida',i:'shield',c:'#cfefff',max:3},
 vincle:{n:'Vincle',t:'Cada onada et carrega un 35 % la definitiva i l’atac combinat',i:'combo',c:'#c98aff',max:3},
 germans:{n:'Germanor',t:'Els companys fan un 40 % més de dany',i:'people',c:'#5affc8',max:4,equip:1},
 fenix:{n:'Fènix',t:'Recuperes el segon alè si ja l’has gastat',i:'flag',c:'#ffe27a',max:2,ok:m=>m.wind,f1:m=>{m.wind=0;}},
};
export class Horda extends Mission{
  constructor(G,def,opt){super(G,def,opt);this.n=0;this.punts=0;this.dons={};this.pausa=0;this.rq=0;this.xp0=0;this.cb=0;this.st0=0;this.rec=G.save.d.horda.w;this.s={k:'horda',t:''};}
  get D(){return this.G.save.d.horda;}
  don(k){return this.dons[k]||0;}
  begin(){const G=this.G,p=this.at=this.pt(4).clone();G.stage=this.s;G.team.forEach((h,i)=>{h.pos.set(p.x+(i?(i%2?2.4:-2.4):0),0,p.z-(i?2:0));h.pos.y=G.world.ground(h.pos.x,h.pos.z,p.y+6);h.sync(0);});G.camF.copy(G.hero.c);G.ui?.objective(this.def.title);this.pausa=2.2;}
  chron(){}
  nivell(){const G=this.G,o=G.save.d.opt.diff,t=G.team.length,avg=G.team.reduce((a,h)=>a+h.lv,0)/t,n=this.n,L=Math.max(1,avg*.9)+(n-1)*1.15,x=1.06**Math.max(0,n-12),xd=1.1**Math.max(0,n-12)*1.08**Math.max(0,n-24),c=cap(n);
    G.lvK={hp:(1+.075*(L-1))*[.75,1,1.25][o]*x,dmg:(.72+.062*(L-1))*[.6,1,1.5][o]*(t<2?.72:1)*xd,bhp:(1+.075*(L-1))*[.75,1,1.2][o]*[.62,.62,.84,1][t]*(.5+Math.min(.5,n*.015))};if(c)G.lvK.dmg*=.9;}
  ronda(){const G=this.G;this.n++;this.i=this.n-1;this.st0=0;this.nivell();const o=this.o=onada(this.n,[.6,.6,.8,1][G.team.length]||1),h=G.hero;this.wAt=h.pos.distanceTo(this.at)>40?h.pos.clone():this.at;this.waves([o.w],this.wAt);this.b=null;this.capT=o.cap?1.4:0;
    // el cap de l'onada següent es prepara abans perquè no hi hagi estrebada
    const c=cap(this.n+1)||cap(this.n+2);if(c&&this.prox!==c){this.prox=c;prep(G.foesOf({st:[{id:c}]}),G.eng.q.detail);}
    G.ui?.banner(o.nom||`Onada ${this.n}`,o.nom?`Onada ${this.n}`:o.cap?'Ve algú gros':this.n===this.rec+1&&this.rec?'Mai havies arribat tan lluny':'',o.cap?'#ff3a4a':o.nom?'#ffb03a':'#8fd8ff');G.sfx(o.cap?'roar':'rally');
    for(const a of G.team){if(this.don('escut')){a.shield=a.maxHp*.25*this.don('escut');a.shT=40;}if(this.don('vincle'))a.ultC=Math.min(100,a.ultC+35*this.don('vincle'));}if(this.don('vincle'))G.link=Math.min(100,G.link+35*this.don('vincle'));}
  goal(){return this.over||this.b||this.pausa>0||this.q.length?null:this.last(4);}
  last(n){const G=this.G,p=G.hero.pos,L=G.enemies.filter(e=>!e.dead);return!L.length||L.length>n?null:L.reduce((a,b)=>a.pos.distanceTo(p)<=b.pos.distanceTo(p)?a:b).pos;}
  // G.onDeath avisa de cada enemic vençut
  mort(e,o){const G=this.G,s=this.don('sang'),b=this.don('brasa');if(s)for(const h of G.team)if(!h.dead)h.heal(h.maxHp*(.012+.008*s));
    if(b&&!(o?.brasa)&&Math.random()<.2+.15*b){const p=e.c.clone();G.after(.12,()=>{G.fx.explode(p,'#ff8a3a',3.4);G.sfx('boom',p);G.area(p,3.6+b*.5,G.hero.base*(1+.5*b),G.hero,{heavy:1,knock:5,src2:1,brasa:1});});}}
  update(dt){if(this.over)return;const G=this.G,h=G.hero;this.t+=dt;this.st0+=dt;this.maxCombo=Math.max(this.maxCombo,G.comboN);
    if(this.xp>this.xp0){this.punts+=Math.round((this.xp-this.xp0)*G.style.k*(1+this.n*.05));this.xp0=this.xp;}
    const ll=this.don('llamp');if(ll){if(G.comboN<this.cb)this.cb=0;if(G.comboN>=this.cb+12){this.cb=G.comboN;const p=h.pos,e=G.enemies.filter(e=>!e.dead&&e.pos.distanceTo(p)<24).sort((a,b)=>a.pos.distanceTo(p)-b.pos.distanceTo(p))[0];if(e){G.fx.thunder(e.pos,'#9fe8ff');G.sfx('thunder',e.pos);G.area(e.pos.clone(),4,h.base*2.2*ll,h,{heavy:1,stun:.8,src2:1});}}}
    if(this.pausa>0){this.pausa-=dt;this.prog=this.n?`${this.punts} punts · preparats`:'Preparats';if(this.pausa<=0)this.ronda();return;}
    if(this.capT>0&&(this.capT-=dt)<=0){const p=this.wAt.clone().add(V(rand(-4,4),0,7)),b=this.b=G.spawnBoss(this.o.cap,p);b.invT=1;G.ui?.boss(b);G.ui?.bossCard(b.name,b.title,b.color);G.sfx('roar',b.pos);G.fx.ring(b.pos,b.color,12,.8);G.bossLine(b,b.D.lines[0]);}
    const net=this.waveTick(dt),viu=G.enemies.filter(e=>!e.dead).length+this.q.length;this.prog=`Onada ${this.n} · ${this.punts} punts`+(this.b?'':` · queden ${viu}`);
    // ningú s'ha de passejar buscant l'últim: els que es perden tornen al combat
    if(this.st0>30&&(this.far=(this.far||0)-dt)<0){this.far=6;for(const e of G.enemies)if(!e.dead&&e!==this.b&&e.pos.distanceTo(h.pos)>34){const a=rand(6.28),p=V(h.pos.x+Math.cos(a)*11,h.pos.y+2,h.pos.z+Math.sin(a)*11);p.y=G.world.ground(p.x,p.z,h.pos.y+4);G.world.collide(p,.6,2);e.pos.copy(p);e.vel.set(0,0,0);e.sync(0);e.aggro=true;G.fx.pillar(p,'#ff3a5a',1,6,.5);}}
    if(net&&!(this.capT>0)&&(!this.b||this.b.dead||this.b.gone))this.feta();}
  feta(){const G=this.G,D=this.D,n=this.n;this.punts+=n*50;this.pausa=3;if(this.b){this.b=null;G.after(1.4,()=>G.ui?.boss(null));}
    for(const h of G.team){if(h.dead)h.revive(.5);else h.heal(h.maxHp*.2);}if(n>D.w)D.w=n;
    // una relíquia per cada cinc onades, només el primer cop que hi arribes
    if(n%5===0&&n>D.m){D.m=n;G.save.d.rq++;this.rq++;G.after(1,()=>{G.ui?.banner('Relíquia adormida!',`Onada ${n} superada`,'#ffc040','#ffc040');G.sfx('gold2');G.fx.pillar(G.hero.pos,'#ffc040',2.4,16,1.2);});}else{G.sfx('win');G.ui?.banner('Onada superada',`+${n*50} punts`,'#5affc8','#5affc8');}G.save.store();
    if([0,2,4].includes(n%5))G.after(n%5?1.5:2.6,()=>{if(!this.over)this.oferta();});}
  oferta(){const G=this.G,L=Object.keys(DONS).filter(k=>{const d=DONS[k];return this.don(k)<d.max&&(!d.equip||G.team.length>1)&&(!d.ok||d.ok(this));}),R=[];while(R.length<3&&L.length)R.push(L.splice(Math.random()*L.length|0,1)[0]);if(!R.length)return;if(G.auto||G.fast||!G.ui)this.pren(pick(R));else G.ui.triaDo(this,R);
    // mentre tries, el cap que ve s'acaba de preparar
    const c=cap(this.n+1);if(c&&!G.fast&&this.calent!==c){this.calent=c;setTimeout(()=>{if(G.mission===this&&!this.over)G.escalfa([['b',BOSSES[c].look]]);},350);}}
  pren(k){const G=this.G,d=DONS[k];this.dons[k]=this.don(k)+1;for(const h of G.team)d.f?.(h);d.f1?.(this);G.sfx('relic');G.fx.pillar(G.hero.pos,d.c,2,12,.9);G.ui?.banner(d.n,'','#fff',d.c);this.pausa=Math.max(this.pausa,1.6);}
  fail(why){if(this.over)return;if(!this.wind){super.fail(why);return;}this.lost=true;this.G.audio.music('sad');this.fi();}
  // recompte: les onades superades valen encara que pleguis des de la pausa
  fi(ara){if(this.over)return;this.over=true;const G=this.G,S=G.save,D=this.D,c=Math.max(0,this.pausa>0?this.n:this.n-1),rec=this.punts>D.p&&this.punts>0,ant=this.rec;if(rec)D.p=this.punts;
    const xp=Math.round(this.xp*.45+c*20),fr=c*8+(c?G.style.best*6:0);S.d.frag+=fr;const ups=[];for(const id of S.d.unlocked){const u=S.addXp(id,xp*(G.team.some(h=>h.id===id)?1:.6));if(u)ups.push([id,u]);}S.store();
    this.res={c,punts:this.punts,rec,ant,xp,fr:fr+this.frag,rq:this.rq,ups,t:this.t,combo:this.maxCombo,style:G.style.best,un:[]};if(ara)G.ui?.hordaFi(this);else G.after(1.4,()=>G.ui?.hordaFi(this));}
  retry(){const G=this.G;G.worldDirty=true;const d=arena(G.save.d);G.save.store();return G.startMission(d,this.opt.ids,{...this.opt});}
}
