import {view} from '../core/view.js';
import * as THREE from 'three';
import {V,clamp,lerp,damp,dampAng,angDiff,rand,pick,fwd,yawTo,dist2,TAU,smooth} from '../core/util.js';
import {Engine} from '../core/engine.js';
import {FX} from '../gfx/fx.js';
import {prep,ready,trim,TOUCH} from '../gfx/forge.js';
import {RelicScene} from './relic.js';
import {firma} from './firma.js';
import {U,makeRig,clearRigCache,retire,charMaterial,inkMat} from '../gfx/body.js';
import {World,encarregaCel} from '../world/world.js';
import {Actor,Struct} from './actor.js';
import {Hero,newCtl} from './hero.js';
import {Enemy,Boss} from './enemy.js';
import {Mission} from './mission.js';
import {Open} from './open.js';
import {Horda} from './horda.js';
import {goal} from './goals.js';
import {Cine} from './cine.js';
import {Style} from './style.js';
import {HEROES,HERO_IDS,PAIRS} from '../data/heroes.js';
import {HERO_LOOKS,ENEMY_LOOKS,BOSS_LOOKS} from '../data/looks.js';
import {BOSSES} from '../data/enemies.js';
const _v=V(),_w=V();
// portada: [x,z,gir,alçada,postura]. El primer lloc és per al darrer heroi despertat
const POST=[['vertex',.15,3.1,-.12,0,'reach'],['solara',-1.5,.9,.25,.75,'hover'],['noxar',-1.02,2.5,.3,0,'crouch'],['voltar',1.62,1.5,-.28,0,null],['ragnor',.95,-1.5,-.1,0,'tall'],['nexar',2.85,.2,-.35,.7,'hover'],['aegis',-2.5,-.5,.35,0,'guard']];
const ROCK=new THREE.DodecahedronGeometry(1,0);
export class Game{
  constructor(canvas,save,audio,input){
    this.save=save;this.audio=audio;this.input=input;this.eng=new Engine(canvas,save.d.opt.gfx);this.eng.casters=()=>this.state==='menu'?this.menuActs||[]:[...this.team,...this.enemies];this.scene=this.eng.scene;this.fx=new FX(this.eng,this.scene);this.fx.focus=()=>this.hero&&!this.hero.dead?this.hero.c:null;this.time=0;this.state='menu';
    this.reset();this.camYaw=0;this.camPitch=.22;this.camD=5;this.camP=V(0,5,-8);this.camF=V();this.fov=60;this.lookT=9;this.ts=1;this.slowT=0;this.stopT=0;this.auto=false;this.freeze=false;this.rockM=new THREE.MeshStandardMaterial({color:'#7a6a60',roughness:.9,emissive:'#ff5a1a',emissiveIntensity:.18});
  }
  reset(){this.free=false;this.style?this.style.reset():this.style=new Style(this);for(const a of[...(this.team||[]),...(this.enemies||[]),...(this.structs||[]),...(this.decoys||[])])a.remove();for(const p of this.projs||[])this.killProj(p);for(const p of this.pick||[])this.fx.kill(p.e);this.team=[];this.enemies=[];this.structs=[];this.decoys=[];this.projs=[];this.fields=[];this.timers=[];this.pick=[];this.threats=[];this.hero=null;this.link=0;this.comboN=0;this.comboT=0;this.usedInstant=false;this.lvK={hp:1,dmg:1,bhp:1};this.fx?.clear();this.boss=null;this.stage=null;}
  level(id,variant){if(this.world&&this.world.id===id&&this.world.variant===(variant||'')&&!this.worldDirty)return;this.world?.dispose();this.world=new World(this.eng,this.fx,id,variant||'');this.eng.big(this.world.open);this.fx.gy=p=>this.world.ground(p.x,p.z,p.y+.5);this.worldDirty=false;this.eng.encarrega();}
  // primera càrrega: els materials dels personatges són els que més triguen. S'encarreguen ja, amb els mateixos llums que tindrà el món, mentre es construeix
  avanca(){if(this.world||this.avT)return;const S=this.scene,E=this.eng,sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),en=new THREE.CubeTexture(),g=new THREE.BoxGeometry(.01,.01,.01),n=g.attributes.position.count;en.isPMREMTexture=true;for(let i=256;i>=8;i/=2)en.mipmaps.push({width:i,height:i});sun.castShadow=E.q.shadow>0;
    for(const[k,z]of[['color',3],['aM',4],['aO',1],['skinIndex',4],['skinWeight',4]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*z),z));const sk=new THREE.Skeleton([new THREE.Bone()]),L=this.avT=[];this.avC=encarregaCel(E.r);
    const posa=(m,pell)=>{const o=pell?new THREE.SkinnedMesh(g,m):new THREE.Mesh(g,m);if(pell)o.bind(sk,new THREE.Matrix4());L.push(o);S.add(o);};posa(charMaterial(),1);posa(charMaterial(true),1);posa(charMaterial(true));posa(charMaterial(false,null,new THREE.Texture()));const ink=inkMat(L[0].material.u);posa(ink,1);posa(ink);this.avD=[...L];
    S.add(sun,hemi);const e0=S.environment,f0=S.fog;S.environment=en;S.fog=new THREE.Fog(0,1,2);E.encarrega();S.remove(...L);S.environment=null;S.fog=null;
    // i les seves ombres: cada mena de malla (amb ossos, sense, repetida, amb dibuix) en vol un programa
    if(E.q.shadow){const k=L.length,D=(side,map=null)=>new THREE.MeshDepthMaterial({side,map}),B=THREE.BackSide,Z=THREE.DoubleSide,t=new THREE.Texture();for(const s of[B,Z]){posa(D(s),1);posa(D(s));posa(D(s,t));}const im=new THREE.InstancedMesh(g,D(B),1);L.push(im);S.add(im);E.encarrega();S.remove(...L.slice(k));}
    S.remove(sun,hemi);S.environment=e0;S.fog=f0;E.encarregaFiltres();}
  relic(id){const d=this.curDef;return!!d&&d.camp!==1&&this.save.d.relics.includes(id);}
  sfx(n,p){let v=1,pan=0;if(p&&this.state==='play'){const c=this.eng.cam,d=c.position.distanceTo(p);v=clamp(1.15-d/55)**1.5;_v.copy(p).sub(c.position).applyQuaternion(_q.copy(c.quaternion).invert());pan=clamp(_v.x/(d+4))*.7+Math.min(0,_v.x/(d+4))*.7;}if(!this.fast)this.audio.play(n,v,pan);}
  say(t,a,c){if(!this.fast)this.ui?.float(t,a.c.add(V(0,a.h*.55,0)),c,1);}
  number(a,d,o){if(d<1||this.fast||a.team==='hero')return;this.ui?.float(Math.round(d),(o.at||a.c).clone().add(V(rand(-.4,.4),a.h*.35,rand(-.4,.4))),o.heavy?'#ffd86b':'#fff',o.heavy?.9:.62);}
  flash(c,t){this.ui?.flash(c,t);}
  after(t,fn){this.timers.push({t,fn});}
  field(f){f.t0=f.t;this.fields.push(f);return f;}
  slowmo(k,t){if(this.auto)return;this.ts=Math.min(this.ts,k);this.slowT=Math.max(this.slowT,t);}
  hitstop(t){if(!this.auto)this.stopT=Math.max(this.stopT,t);}
  foes(a){const r=[];if(a.team==='hero'){for(const e of this.enemies)if(!e.dead&&!e.gone)r.push(e);for(const s of this.structs)if(s.team==='enemy'&&!s.dead&&!s.lock)r.push(s);}else{for(const h of this.team)if(!h.dead)r.push(h);for(const h of this.decoys)if(!h.dead)r.push(h);for(const s of this.structs)if(s.team==='hero'&&!s.dead)r.push(s);}return r;}
  near(a,R){let b=null,m=R;for(const f of this.foes(a)){const d=f.pos.distanceTo(a.pos);if(d<m){m=d;b=f;}}return b;}
  token(e){if(this.tok?.has(e))return true;this.tok||=new Set();for(const t of this.tok)if(t.dead||t.gone||t.stunT>0)this.tok.delete(t);if(this.tok.size<(this.save.d.opt.diff>1?5:3)){this.tok.add(e);this.after(4,()=>this.tok.delete(e));return true;}return false;}
  // ------- impactes -------
  cone(s,range,arc,d,o={}){const hits=[],f=fwd(s.yaw);for(const e of this.foes(s)){const dx=e.pos.x-s.pos.x,dz=e.pos.z-s.pos.z,L=Math.hypot(dx,dz),dy=e.pos.y-s.pos.y;if(L-e.r>range||dy>s.h*.9+1.4||dy<-(e.h+1))continue;if(L>1.2+e.r*.5&&Math.acos(clamp((dx*f.x+dz*f.z)/L,-1,1))>arc/2+Math.min(.5,e.r/L))continue;const at=V(lerp(s.pos.x,e.pos.x,.75),clamp(s.pos.y+s.h*.62,e.pos.y+.3,e.pos.y+e.h),lerp(s.pos.z,e.pos.z,.75));if(e.hurt(d,s,{...o,at})>0)hits.push(e);}
    if(s.team==='hero')this.breakProps(s.pos.clone().addScaledVector(f,range*.5),range*.6,s);return hits;}
  area(p,r,d,s,o={}){let n=0;for(const e of this.foes(s)){const L=Math.hypot(e.pos.x-p.x,e.pos.z-p.z)-e.r;if(L>r)continue;const dy=e.pos.y-p.y;if(o.ground?dy>1.5:o.tall?dy>o.tall:Math.abs(dy)>r+e.h*.6)continue;const k=o.fall?1-.6*clamp(L/r):1;if(e.hurt(d*k,s,o)>0)n++;}if(s.team==='hero')this.breakProps(p,r,s);return n;}
  line(s,a,b,w,d,o){for(const e of this.foes(s))if(this.segD(a,b,e)<w+e.r)e.hurt(d,s,o);}
  segD(a,b,e){_v.copy(b).sub(a);const L=_v.lengthSq()||1,c=_w.set(e.pos.x,clamp(a.y,e.pos.y,e.pos.y+e.h),e.pos.z);const t=clamp(c.sub(a).dot(_v)/L);const y=a.y+_v.y*t,x=a.x+_v.x*t,z=a.z+_v.z*t;const dy=y<e.pos.y?e.pos.y-y:y>e.pos.y+e.h?y-e.pos.y-e.h:0;return Math.hypot(e.pos.x-x,dy,e.pos.z-z);}
  beamHit(s,a,dir,L,w,d,o={}){const b=a.clone().addScaledVector(dir,L);if(s.team==='enemy')b.copy(a).addScaledVector(dir,L*this.world.ray(a,b,22));for(const e of this.foes(s))if(this.segD(a,b,e)<w+e.r)e.hurt(d,s,{...o,at:e.c});if(s.team==='hero')for(const p of this.world.props)if(p.alive&&this.segD(a,b,{pos:p.pos,h:1,r:0})<w+.8)this.breakProp(p,s);}
  shockwave(p,c,d,s){const o=p.clone(),hit=new Set();this.fx.ring(o,c,30,1.5,.4);this.fx.shakeAt(o,.4);this.sfx('quake',o);let r=1;const t0=this.time;this.field({t:1.5,up:()=>{const a=(this.time-t0)/1.5;r=30*(1-(1-a)**3);for(const h of this.foes(s)){if(hit.has(h))continue;const L=Math.hypot(h.pos.x-o.x,h.pos.z-o.z);if(Math.abs(L-r)<1.5+h.r){hit.add(h);if(h.swim||h.pos.y-this.world.ground(h.pos.x,h.pos.z,h.pos.y)<.7)h.hurt(d,s,{heavy:1,launch:7,ub:1});}}}});}
  threat(h,t,s,ub){this.threats.push({h,t,s,ub});if(h===this.hero&&!this.auto){if(h.id==='vertex'&&!(this.senseT>this.time)&&s.pos.distanceTo(h.pos)<9){this.senseT=this.time+5;this.sfx('sense',h.pos);this.fx.ringV(h.c.add(V(0,.8,0)),V(0,1,0),'#fff6c0',1.6,.5);this.after(Math.max(0,t-.32),()=>this.slowmo(.4,.4));}}}
  threatOn(h){for(const t of this.threats)if(t.h===h&&t.t<.3&&t.s.pos.distanceTo(h.pos)<9+t.s.r)return t;return null;}
  telegraphTime(){this.flash('#e8f6ff',.25);}
  breakProps(p,r,s){for(const q of this.world.props)if(q.alive&&q.pos.distanceTo(p)<r+.9)this.breakProp(q,s);}
  breakProp(q,s){this.world.breakProp(q);const p=q.pos.clone().add(V(0,.6,0));if(q.type==='barrel'){this.after(.06,()=>{this.fx.explode(p,'#ff8a3a',5);this.sfx('boom',p);this.area(p,5,45*this.lvK.hp**.6,this.hero||s,{heavy:1,launch:8,knock:9,src2:1});});}
    else if(q.type==='crate'){this.fx.burst(p,'#7fdcff',10,5);this.sfx('hit',p);this.spawnPickup(Math.random()<.6?'hp':'en',p);if(Math.random()<.5)this.spawnPickup('frag',p);}else{this.fx.blast(p,'#ffe27a',2.5);this.sfx('sol',p);for(let i=0;i<3;i++)this.spawnPickup('en',p);}}
  // ------- projectils -------
  proj(o){const p={t:0,pierceN:0,hit:new Set(),speed:20,life:2,size:.2,dmg:1,...o};if(p.vel){p.speed=p.vel.length();p.dir=p.vel.clone().normalize();}else p.vel=p.dir.clone().multiplyScalar(p.speed);
    if(p.wpn){p.m=new THREE.Mesh(p.wpn.geometry,p.wpn.material);p.m.scale.setScalar(p.src.H*1.1);this.scene.add(p.m);}else if(p.rock){p.m=new THREE.Mesh(ROCK,this.rockM);p.m.scale.setScalar(p.size);p.m.castShadow=true;this.scene.add(p.m);}else{p.e=this.fx.orb(p.pos,p.color,p.size);if(p.streak)p.e.m.scale.set(p.size*.45,p.size*.45,p.size*4*p.streak);if(this.projs.length<45){p.tl=this.fx.tail(p.pos,p.color,Math.min(.9,p.size*2.1+.06),clamp(p.speed*.05,.7,2.6)+p.size*2);p.tl.m.lookAt(_v.copy(p.pos).add(p.vel));}if(!p.quietMz)this.fx.muzzle(p.pos,p.dir,p.color,p.size);}
    if(this.projs.length>130)this.killProj(this.projs.shift());this.projs.push(p);return p;}
  killProj(p){p.dead=true;if(p.m){this.scene.remove(p.m);p.m=null;}if(p.e){this.fx.kill(p.e);p.e.t=1e9;p.e.life=0;p.e=null;}if(p.tl){this.fx.kill(p.tl);p.tl.t=1e9;p.tl.life=0;p.tl=null;}}
  endProj(p){if(p.aoe&&!p.exploded){p.exploded=1;const q=p.pos.clone();if(p.boom||p.rock){this.fx.explode(q,p.rock&&p.src.team==='hero'?'#ff8a4a':p.color,p.aoe);this.sfx('boom',q);}else{this.fx.blast(q,p.color,p.aoe,.3);this.fx.burst(q,p.color,8,6);}this.area(q,p.aoe,p.dmg,p.src,p.o||{});}p.onEnd&&p.onEnd(p.pos.clone());this.killProj(p);}
  updProj(dt){for(let i=this.projs.length-1;i>=0;i--){const p=this.projs[i];if(p.dead){this.killProj(p);this.projs.splice(i,1);continue;}
      p.t+=dt;let k=dt;for(const f of this.fields)if(f.slow&&f.team===p.src.team&&f.p.distanceTo(p.pos)<f.R)k*=f.slow;
      if(p.grav)p.vel.y-=p.grav*k;const back=p.ret&&p.t>p.ret||p.back;
      if(back){const q=p.src.c.sub(p.pos),L=q.length();if(L<1.6||p.src.gone){this.endProj(p);this.projs.splice(i,1);continue;}if(!p.rh){p.rh=1;p.hit.clear();}p.vel.copy(q.divideScalar(L)).multiplyScalar(p.speed*1.2);p.life=9;}
      else if(p.homing&&p.target&&!p.target.dead&&!p.target.gone){_v.copy(p.target.c).sub(p.pos).normalize();p.dir.copy(p.vel).normalize().lerp(_v,Math.min(1,p.homing*k)).normalize();p.vel.copy(p.dir).multiplyScalar(p.speed);}
      const n=Math.max(1,Math.ceil(p.vel.length()*k/.8));let gone=false;
      for(let j=0;j<n&&!gone;j++){p.pos.addScaledVector(p.vel,k/n);
        if(!p.thru)for(const e of this.foes(p.src)){if(p.hit.has(e)||p.dead)continue;const y=clamp(p.pos.y,e.pos.y+.2,e.pos.y+e.h),d=Math.hypot(p.pos.x-e.pos.x,p.pos.y-y,p.pos.z-e.pos.z);if(d>e.r+p.size+.22)continue;p.hit.add(e);
          if(p.src.team==='enemy'&&e.id==='aegis'&&e.blocking&&!p.aoe){this.sfx('clank',e.pos);this.fx.hit(p.pos,e.color);const t=this.near(e,40);p.vel.copy(t?t.c.sub(p.pos).normalize():p.vel.clone().normalize().negate()).multiplyScalar(p.speed*1.5);p.src=e;p.dmg*=2.4;p.hit.clear();p.t=0;break;}
          if(!p.aoe){const r=e.hurt(p.dmg,p.src,{at:p.pos.clone(),knock:1.5,...(p.o||{})});if(r===0&&e.team==='hero')this.fx.burst(p.pos,p.color,5,4);}
          p.onHit&&p.onHit(e,p.pos.clone());
          if(p.bounce>0){p.bounce--;const nx=this.foes(p.src).filter(f=>!p.hit.has(f)&&f.pos.distanceTo(p.pos)<16).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0];if(nx&&p.bounce>0){p.target=nx;p.homing=30;p.vel.copy(nx.c.sub(p.pos).normalize()).multiplyScalar(p.speed);}else p.back=1;break;}
          if((p.pierce||0)>p.pierceN++)continue;this.endProj(p);gone=true;break;}
        if(gone)break;
        if(p.src.team==='hero')for(const q of this.world.props)if(q.alive&&q.pos.distanceTo(p.pos)<1.3)this.breakProp(q,p.src);
        if(this.world.solid(p.pos.x,p.pos.y,p.pos.z)&&!back&&p.t>.04){if(p.ret||p.bounce){p.back=1;if(p.ret)p.ret=0.001;p.sp=1;break;}p.onHit&&p.onHit(null,p.pos.clone());if(!p.aoe){this.fx.burst(p.pos,p.color,7,6,.3,.13,-9);this.fx.star(p.pos,p.color,.7,.1);this.fx.smoke(p.pos,'#8a8288',1,.7,.5,.5);}this.endProj(p);gone=true;}}
      if(!gone&&p.t>p.life){if(p.src.team==='enemy'&&!p.aoe||!p.aoe&&!p.onEnd){this.killProj(p);}else this.endProj(p);gone=true;}
      if(gone||p.dead){this.killProj(p);this.projs.splice(i,1);continue;}
      if(p.m){p.m.position.copy(p.pos);if(p.wpn){p.m.rotation.set(p.src.id==='aegis'?0:0,p.t*22,p.src.id==='aegis'?Math.PI/2:p.t*16);}else p.m.rotation.set(p.t*5,p.t*3,0);}if(p.tl){p.tl.m.position.copy(p.pos);p.tl.m.lookAt(_v.copy(p.pos).add(p.vel));}if(p.e){p.e.m.position.copy(p.pos);if(p.streak)p.e.m.lookAt(_v.copy(p.pos).add(p.vel));}
      if(p.trail||p.streak)this.fx.spark(p.pos,p.color,V(),.28,p.size*1.8);if(p.smoke)this.fx.smoke(p.pos,'#6a6470',1,.4,.7,p.size*2);}}
  // ------- entitats -------
  spawn(type,pos,aggro){const p=pos.clone();p.y=Math.max(p.y,this.world.ground(p.x,p.z,pos.y+3));this.world.collide(p,.6,2);const e=new Enemy(this,type,p);if(e.fly)e.pos.y+=6;e.yaw=this.hero?yawTo(p,this.hero.pos):0;e.aggro=!!aggro;this.enemies.push(e);if(e.D.tip&&!this.fast&&!(this.save.d.vist||={})[type]){this.save.d.vist[type]=1;this.after(3.5,()=>this.ui?.radio(e.name,e.D.tip,e.color));}this.fx.pillar(p,'#ff3a5a',1*e.H,7,.7);this.fx.burst(e.c,'#ff3a5a',8,4);this.sfx('warp',p);return e;}
  // meteorit: cau des de l'esquerda del cel, esclata i (si cal) en surt algú. Només espectacle, no fa mal
  meteor(p,r=3,fn,T=.85,c='#ff6a3a'){const F=this.fx,q=V(p.x,this.world.ground(p.x,p.z,Math.max(80,p.y)),p.z),a=q.clone().add(V(rand(-16,16),64,rand(18,44))),d=q.clone().sub(a).normalize(),m=F.orb(a,'#ffd9a0',.24*r),tl=F.tail(a,c,.34*r,5*r);tl.m.lookAt(_v.copy(a).add(d));let k=0,sm=0;
    const fi=()=>{if(k)return;k=1;for(const e of[m,tl]){e.t=1e9;e.life=0;}F.explode(q,c,r*1.5);F.wall(q,c,r*2.2,1.6,.5);F.crack(q,c,Math.min(5,r));F.shakeAt(q,r*.09);this.sfx('boom',q);this.breakProps(q,r,this.hero);fn&&fn(q);};
    this.field({t:T,up:(dt,f)=>{const u=clamp(1-f.t/T);m.m.position.lerpVectors(a,q,u);tl.m.position.copy(m.m.position);if((sm-=dt)<0){sm=.05;F.burst(m.m.position,c,2,2,.5,.3,0);}if(f.t<=0)fi();},end:fi});}
  spawnBoss(id,pos){const p=pos.clone();p.y=this.world.ground(p.x,p.z,40);const b=new Boss(this,id,p);b.yaw=yawTo(p,this.hero.pos);this.enemies.push(b);this.boss=b;return b;}
  bossLine(b,t){this.ui?.radio(b.name,t,b.color);}
  spawnPickup(k,p){if(this.pick.length>24)return;const c={hp:'#6aff9a',en:'#7fd8ff',frag:'#ffd56a'}[k];this.pick.push({k,p:p.clone(),v:V(rand(-3,3),rand(4,7),rand(-3,3)),t:0,e:this.fx.orb(p,c,k==='frag'?.16:.24)});}
  // aigua: esquitxada en caure-hi i ones en moure-s'hi
  splash(a,vy){a.jumps=0;const y=this.world.liqY,p=V(a.pos.x,y+.05,a.pos.z),k=clamp(-vy/22,.15,1);if(this.eng.cam.position.distanceTo(p)>60)return;this.fx.burst(p,'#a8d4e4',6+16*k,2.5+4*k,.55,.16,-14,V(0,1,0));this.fx.ona(p,(1.4+2*k)*a.H,.9);if(k>.5)this.fx.ona(p,1.3*a.H,1.3);if(vy<-5)this.sfx('splash',p);}
  wake(a){const v=Math.hypot(a.vel.x,a.vel.z),p=V(a.pos.x,this.world.liqY+.04,a.pos.z),m=v>1.5;a.wkT=m?.24:1.2;if(this.eng.cam.position.distanceTo(p)>40)return;this.fx.ona(p,(m?1.1:.9)*a.H,m?.9:1.6);if(m&&v>5)this.fx.burst(p,'#a8d4e4',3,1.8,.4,.11,-12,V(0,.8,0));}
  updPick(dt){for(let i=this.pick.length-1;i>=0;i--){const q=this.pick[i],h=this.hero;q.t+=dt;q.v.y-=16*dt;q.p.addScaledVector(q.v,dt);const g=Math.max(this.world.ground(q.p.x,q.p.z,q.p.y+1),this.world.liqY??-99)+.5;if(q.p.y<g){q.p.y=g;q.v.set(q.v.x*.6,Math.abs(q.v.y)*.35,q.v.z*.6);}const d=h.c.distanceTo(q.p);if(d<7&&q.t>.4&&!h.dead)q.p.lerp(h.c,Math.min(1,dt*7));q.e.m.position.copy(q.p);
      if(d<1.3+h.r&&!h.dead){if(q.k==='hp')for(const a of this.team)a.heal(a.maxHp*(a===h?.16:.08));else if(q.k==='en'){h.ultC=Math.min(100,h.ultC+9);for(let j=0;j<3;j++)h.cds[j]=Math.max(0,h.cds[j]-1.2);}else{this.save.d.frag+=2;this.mission&&(this.mission.frag+=2);}this.sfx('pick',q.p);this.fx.burst(q.p,q.k==='hp'?'#6aff9a':q.k==='en'?'#7fd8ff':'#ffd56a',6,3);q.t=99;}
      if(q.t>25){this.fx.kill(q.e);q.e.t=1e9;q.e.life=0;this.pick.splice(i,1);}}}
  decoy(h,p,T){const L=h.look,a=new Actor(this,{id:'ill',team:'hero',look:L,mats:{...L.mats,...h.suit},key:h.id+'_'+h.sk,style:h.id,pos:p,hp:60,color:h.color});a.decoy=true;a.ghost=.35;a.yaw=h.yaw;a.life=T;a.pos.y=this.world.ground(p.x,p.z,p.y+2);this.decoys.push(a);}
  goal(k,n,max){goal(this,k,n,max);}
  onDeath(a,src,o){if(src?.fir&&a.team!=='hero'&&!o?.quiet)firma(src,'kill',a.pos);if(a.team!=='hero'&&a.rig){this.goal('kill');if(a.stagMax>300)this.goal('boss');}
    if(a.team==='hero'){if(a.stat){this.mission?.onStruct(a);return;}if(a.decoy)return;a.reviveT=14;a.fly=false;a.endSwing?.();this.sfx('lose',a.pos);this.say(a.name+' ha caigut',a,'#ff8a7a');if(a===this.hero){this.kos=(this.kos||0)+1;this.mission&&this.mission.kos++;if(this.team.some(h=>!h.dead))this.after(.7,()=>{const n=this.team.find(h=>!h.dead);if(this.hero.dead&&n)this.setHero(n,true);});}if(this.team.every(h=>h.dead))this.mission?.fail('Tot l’equip ha caigut');return;}
    if(a.stat){this.mission?.onStruct(a);return;}
    this.mission?.mort?.(a,o);this.sfx('boom',a.pos);const xp=a.xp||10;this.mission&&(this.mission.xp+=xp);this.fx.burst(a.c,a.color,14,7,.7,.28);if(Math.random()<.2)this.spawnPickup('hp',a.c);if(Math.random()<.25)this.spawnPickup('en',a.c);if(Math.random()<.35)this.spawnPickup('frag',a.c);
    if(this.cry&&a.type!=='boss'){const p=a.c;this.fx.warn(a.pos,2.6,.7,'#7fe6ff');this.after(.7,()=>{this.fx.blast(p,'#9aeaff',3);this.sfx('slash',p);for(const h of this.foes({team:'enemy'}))if(h.pos.distanceTo(p)<3.2)h.hurt(6*this.lvK.dmg,null,{knock:5});});}
    if(a!==this.boss&&!this.boss&&this.state==='play'&&this.team.some(h=>h===src)&&(this.xpN=(this.xpN||0)+1)>2&&!this.mission?.q?.length&&!this.enemies.some(e=>e!==a&&!e.dead&&e.aggro)){this.xpN=0;this.slowmo(.28,.5);this.fx.ring(a.pos,a.color,7,.5);this.fx.shake=Math.max(this.fx.shake,.35);}
    if(a===this.boss){this.boss=null;this.slowmo(.18,1.6);this.fx.explode(a.c,a.color,10);this.sfx('nova',a.pos);this.flash('#fff',.4);this.projs.forEach(p=>{if(p.src.team==='enemy')p.dead=true;});for(const e of this.enemies)if(e!==a&&!e.dead)e.hurt(9999,null,{quiet:1});}}
  // ------- herois -------
  addHero(id,pos){const h=new Hero(this,id,pos,this.save.d.heroes[id]);this.team.push(h);h.pos.y=this.world.ground(pos.x,pos.z,pos.y+3);h.sync(0);return h;}
  setHero(h,force){if(!h||h===this.hero&&!force||h.dead)return;const o=this.hero;if(o){o.ctl=newCtl();o.endSwing?.();o.climb=false;o.noGrav=false;}this.hero=h;h.ctl=newCtl();h.aiB=0;h.ait=null;if(o&&o!==h){this.fx.ring(h.pos,h.color,4,.5);this.fx.pillar(h.pos,h.color,.9,6,.5);this.sfx('rally',h.pos);h.invT=Math.max(h.invT,.6);h.ctr=1.2;}this.audio.hero(h.d.theme);this.ui?.setHero(h);}
  swap(d=1){const L=this.team.filter(h=>!h.dead);if(L.length<2)return;if(this.hero.act?.hold)return;const i=L.indexOf(this.hero);this.setHero(L[(i+d+L.length)%L.length]);}
  teamAtk(){ // atac combinat
    if(this.link<100||this.hero.dead||this.freeze)return;const h=this.hero,a=this.team.filter(x=>x!==h&&!x.dead).sort((x,y)=>x.pos.distanceTo(h.pos)-y.pos.distanceTo(h.pos))[0];if(!a)return;this.link=0;this.goal('link');const nm=PAIRS[[h.id,a.id].sort().join('+')]||h.name+' × '+a.name;this.ui?.banner(nm,'Atac combinat',h.color,a.color);const t=h.target(34),p=t?t.pos.clone():h.pos.clone().addScaledVector(fwd(h.yaw),9);
    const s=V(Math.cos(h.yaw),0,-Math.sin(h.yaw));a.pos.copy(h.pos).addScaledVector(s,1.8);this.world.collide(a.pos,a.r,a.h);for(const x of[h,a]){x.cancel();x.stunT=0;x.invT=2.4;x.face(p);x.sync(0);x.start({clip:x.id==='hawker'?'bow':x.id==='ragnor'||x.id==='voltar'?'slam':'cast2',dur:1.1,sup:1,cancel:2});this.fx.pillar(x.pos,x.color,1.2,9,.6);}
    this.slowmo(.4,.5);this.sfx('charge',h.pos);const M=(h.D(1)+a.base)*1.0;this.after(.5,()=>{this.fx.beam(h.hand(0,.8,.7),p.clone().add(V(0,1,0)),h.color,.7,.5);this.fx.beam(a.hand(0,.8,.7),p.clone().add(V(0,1,0)),a.color,.7,.5);this.sfx('beam',p);});
    for(let i=0;i<6;i++)this.after(.6+i*.11,()=>{const q=p.clone().add(V(rand(-4,4),rand(0,2),rand(-4,4)));const c=i%2?h.color:a.color;if(h.id==='voltar'||a.id==='voltar')this.fx.thunder(q,'#9fe8ff');this.fx.explode(q,c,4);this.area(p,9,M*1.1,h,{heavy:1,stun:1});this.sfx('zapH',q);});
    this.after(1.35,()=>{this.fx.blast(p,h.color,13,.6);this.fx.blast(p,a.color,9,.5);this.fx.ring(p,'#fff',17,.8);this.area(p,13,M*5,h,{heavy:1,launch:11,knock:12});this.sfx('nova',p);this.fx.shake=1;});}
  ultShot(h){this.ui?.banner(h.d.ult[0],h.name,h.color,h.color);this.slowmo(.25,.75);this.ultCam=1;this.ultSd=Math.random()<.5?-1:1;this.sfx('charge',h.pos);}
  // ------- bucle -------
  frame(rdt){
    if(this.hold)return;U.time.value+=rdt;if(this.state==='menu'){this.menuFrame(rdt);return;}
    if(this.state==='pause'){this.eng.render();return;}
    let dt=Math.min(rdt,.05);if(this.stopT>0){this.stopT-=dt;dt*=.06;}else if(this.slowT>0){this.slowT-=dt;dt*=this.ts;if(this.slowT<=0)this.ts=1;}
    const inp=this.input.poll(rdt);if(this.cine){this.cine.update(rdt,inp);}else this.control(inp,rdt);
    if(this.state==='menu')return;this.step(dt);if(this.state!=='play')return;if(!this.cine)this.camera(rdt,inp);this.ui?.hud(rdt);this.eng.render();}
  control(i,dt){const h=this.hero,c=h?.ctl;if(!c)return;if(i.pr.pause){this.ui.pause();return;}if(this.auto)return;
    const cam=this.camYaw,s=Math.sin(cam),o=Math.cos(cam);c.mag=Math.hypot(i.x,i.y);c.mv.set(s*i.y-o*i.x,0,o*i.y+s*i.x);if(c.mag<.01)c.mv.set(0,0,0);
    c.atk=!!i.pr.atk;c.atkHeld=!!i.held.atk;for(let k=0;k<3;k++)c.s[k]=!!i.pr['s'+k];c.ult=!!i.pr.ult;c.dodge=!!i.pr.dodge;c.jump=!!i.pr.jump;c.jumpHeld=!!i.held.jump;c.block=!!i.held.block;
    const pt=this.camPitch-.2;c.vy=h.fly?(i.held.jump?1:0)+(i.y>.3?-Math.sin(pt)*1.5*i.y:0):0;c.vy=clamp(c.vy,-1,1);
    if(i.pr.swap)this.sq=2.5;if(this.sq>0){this.sq-=dt;if(!this.hero.act?.hold){this.sq=0;this.swap();}}if(i.pr.combo)this.teamAtk();
    const S=this.save.d.opt.sens*.0052*(this.input.touch?1.15:.8);if(i.lx||i.ly){this.camYaw-=i.lx*S;this.camPitch=clamp(this.camPitch+(this.save.d.opt.inv?-1:1)*i.ly*S*.8,-.75,1.25);this.lookT=0;}}
  step(dt){
    this.time+=dt;const T=this.timers;for(let i=0;i<T.length;i++)T[i].t-=dt;for(let i=0;i<T.length;i++)if(T[i].t<=0){const t=T.splice(i--,1)[0];t.fn();}
    for(let i=this.fields.length-1;i>=0;i--){const f=this.fields[i];if(f.own&&f.own.dead)f.t=0;f.t-=dt;if(f.t>0)f.up&&f.up(dt,f);if(f.t<=0){this.fields.splice(i,1);f.end&&f.end(f);}}
    for(let i=this.threats.length-1;i>=0;i--)if((this.threats[i].t-=dt)<=0||this.threats[i].s.stunT>0||this.threats[i].s.dead)this.threats.splice(i,1);
    if(this.comboT>0){if(this.comboN>=20&&this.comboN!==this.cbL){this.cbL=this.comboN;this.goal('combo',this.comboN,1);}this.comboT-=dt;if(this.comboT<=0)this.comboN=0;}this.style.up(dt);
    const cin=!!this.cine;this.freeze=cin;const goal=this.auto&&this.mission?this.mission.goal():null;
    const td=a=>{let k=1;for(const f of this.fields)if(f.slow&&f.team===a.team&&f.p.distanceTo(a.pos)<f.R)k=Math.min(k,a.stagMax>300?.5+f.slow*.5:f.slow);return dt*k;};
    for(const h of[...this.team]){const d=td(h);if(cin){h.want.set(0,0,0);h.vel.x*=.8;h.vel.z*=.8;h.baseUpdate(d);}else{if(h!==this.hero||this.auto)h.think(d,h===this.hero?goal:null);h.update(d);}h.sync(d,cin?null:h.st);}
    for(let i=this.enemies.length-1;i>=0;i--){const e=this.enemies[i];if(e.gone){this.enemies.splice(i,1);continue;}const d=td(e);if(!cin)e.update(d);if(e.rig)e.sync(cin?dt:d);}
    for(let i=this.structs.length-1;i>=0;i--){const s=this.structs[i];if(s.gone)this.structs.splice(i,1);else s.update(dt);}
    for(let i=this.decoys.length-1;i>=0;i--){const a=this.decoys[i];a.life-=dt;a.baseUpdate(dt);a.sync(dt);if(a.life<=0||a.dead){this.fx.burst(a.c,a.color,14,4);a.remove();this.decoys.splice(i,1);}}
    if(!cin){this.updProj(dt);this.updPick(dt);const h=this.hero;for(const p of this.world.pads)for(const a of this.team)if(a.ground&&!a.dead&&Math.hypot(a.pos.x-p.x,a.pos.z-p.z)<1.8&&Math.abs(a.pos.y-p.y)<1){a.vel.y=p.p;a.ground=false;a.vel.x+=a.want.x*.8;a.vel.z+=a.want.z*.8;a.an.play('flip',.7);this.fx.ring(a.pos,'#4affd0',5);this.sfx('fly',a.pos);a.jumps=1;}
      if(this.world.liqK==='lava')for(const a of this.team)if(!a.dead&&a.ground&&a.pos.y<this.world.liqY+.1){a.vel.y=13;a.ground=false;a.hurt(a.maxHp*.06,null,{quiet:1});this.fx.burst(a.pos,'#ff7a2a',12,6);}
      this.mission?.update(dt);const fight=this.enemies.some(e=>!e.dead&&e.aggro);if(this.mission&&!this.mission.over){this.fightT=fight?3:(this.fightT||0)-dt;this.audio.music(this.boss?'boss':this.fightT>0?'combat':'explore');}}
    if(!this.fast)this.fx.blobs([...this.team,...this.enemies,...this.decoys],this.fx.gy);this.fx.update(dt);if(this.hero)this.world.update(dt,cin?this.cine.focus||this.hero.pos:this.hero.pos);}
  camera(dt,i){
    const h=this.hero,c=this.eng.cam;if(!h)return;this.lookT+=dt;const sp=Math.hypot(h.vel.x,h.vel.z);
    if(this.save.d.opt.auto&&this.lookT>1.1&&!h.climb){const t=h.tg&&!h.tg.dead&&!h.tg.gone&&h.tg.pos.distanceTo(h.pos)<18&&(h.busy||h.comboT>0||h.blocking)?h.tg:null;if(t){const d=angDiff(this.camYaw,yawTo(h.pos,t.pos));if(Math.abs(d)>.55)this.camYaw+=(d-Math.sign(d)*.55)*Math.min(1,dt*2.4);}else if(sp>4&&h.ctl.mag>.4){const d=angDiff(this.camYaw,Math.atan2(h.vel.x,h.vel.z));if(Math.abs(d)<2.4)this.camYaw+=d*Math.min(1,dt*(h.sw?1.6:.85));}
      if(sp>4)this.camPitch=damp(this.camPitch,h.fly?.16:.2,.7,dt);}
    this.ultCam=Math.max(0,(this.ultCam||0)-dt);const big=Math.max(1,h.H*.92),boss=this.boss&&this.boss.pos.distanceTo(h.pos)<30?.8+Math.max(0,this.boss.H-1)*1.7:0;const D=(this.ultCam>0?2.7+2.2*(1-Math.min(1,this.ultCam*2)):4.9)*big+boss+clamp((sp-9)/20)*2.3;this.camD=damp(this.camD,D,4,dt);
    _v.copy(h.pos);_v.y+=h.h*.78+.15;if(this.camF.distanceTo(_v)>14)this.camF.lerp(_v,1-Math.exp(-9*dt));else{this.camF.x=damp(this.camF.x,_v.x,22,dt);this.camF.z=damp(this.camF.z,_v.z,22,dt);this.camF.y=damp(this.camF.y,_v.y,13,dt);}
    const uq=smooth(clamp(this.ultCam/.75)),p=this.camPitch*(1-uq*.8),yw=this.camYaw+uq*2.55*(this.ultSd||1),dir=V(-Math.sin(yw)*Math.cos(p),Math.sin(p),-Math.cos(yw)*Math.cos(p));const want=this.camF.clone().addScaledVector(dir,this.camD);const k=this.world.ray(this.camF,want,14);this.camK=k<(this.camK??1)?damp(this.camK??1,k,24,dt):damp(this.camK??1,k,4,dt);const L=Math.max(1.1,this.camD*this.camK-.15);c.position.copy(this.camF).addScaledVector(dir,L);c.position.y=Math.max(c.position.y,this.world.height(c.position.x,c.position.z)+.3,(this.world.liqY??-99)+.35);
    const s=this.fx.shake*this.save.d.opt.shake;if(s>0){const t=this.time*47;c.position.x+=Math.sin(t)*s*.16;c.position.y+=Math.sin(t*1.3+1)*s*.16;}c.lookAt(this.camF.x,this.camF.y+.12,this.camF.z);{let r=0;if(h.sw){const x=h.sw.a.x-h.pos.x,z=h.sw.a.z-h.pos.z;r=clamp((x*Math.cos(yw)-z*Math.sin(yw))/14,-1,1)*.13;}this.camR=damp(this.camR||0,r,4,dt);if(Math.abs(this.camR)>.001)c.rotateZ(this.camR);if(sp+Math.abs(h.vel.y)*.6>17&&!h.ground)this.fx.wind(c,h.vel,dt);}if(s>0)c.rotateZ(Math.sin(this.time*39)*s*.02);
    for(const a of this.team)if(a!==h&&!a.dead&&!(a.camo>0)){const n=c.position.distanceTo(a.c)<2.3+a.H;if(n)a.ghost=.5;else if(a.nr)a.ghost=0;a.nr=n;}
    const ar=view.w/view.h,bf=ar<1?74:58;const f=bf+clamp((Math.hypot(sp,h.vel.y*.7)-10)/18)*(h.id==='vertex'?18:14)-(this.ultCam>0?8:0);this.fov=damp(this.fov,f,5,dt);if(Math.abs(c.fov-this.fov)>.05){c.fov=this.fov;c.updateProjectionMatrix();}
    if(h.camo<=0&&!h.act?.hold)h.ghost=L<1.7*big?.6:0;}
  // ------- menú 3D -------
  poster(){const D=this.save.d,L=POST.map(p=>[...p]),nw=D.unlocked.filter(h=>HEROES[h].rar).slice(-2).reverse();if(nw[0])L[3][0]=nw[0];if(nw[1])L[6][0]=nw[1];return L.map(p=>(p[5]===null&&(p[5]=undefined),p));}
  relOut(){if(this.rel){this.rel.exit();this.rel=null;for(const a of this.menuActs||[])a.rig.grp.visible=true;}}
  // la cambra de relíquies es construeix un sol cop i es queda a punt
  relIn(){if(!this.rel){for(const a of this.menuActs||[])a.rig.grp.visible=false;const r=this.rel0||(this.rel0=new RelicScene(this));r.enter();this.rel=r;}else if(this.rel.ph!=='idle')this.rel.reset();return this.rel;}
  // porta els personatges de la portada i deixa els programes gràfics compilats abans de treure la pantalla de càrrega
  async menuReady(){this.hold=1;await prep(this.mq.map(s=>['h',s.id,s.sk]),this.eng.q.detail,{lite:TOUCH});while(this.mq.length){this.menuAdd();await new Promise(r=>setTimeout(r));}if(!this.menuActs)return;this.relWarm();this.hold=0;this.menuFrame(.016);}
  relWarm(){if(this.rel0||this.state!=='menu')return;this.relIn().update(.016);this.relOut();}
  // canvi de pantalla: es reaprofiten els personatges que ja hi són i els nous entren d'un en un quan la forja els té a punt
  menuScene(ids,mode){this.relOut();const D=this.save.d,L=view.w>view.h,PS=mode==='title'&&L?this.poster():null,lite=TOUCH&&mode!=='hero';if(PS)ids=PS.map(p=>p[0]);else if(mode==='title')ids=['vertex','voltar','solara'];
    const sig=ids.map(i=>i+D.heroes[i].suit).join()+mode;if(this.menuActs&&this.menuIds===sig)return;if(this.menuMode!==mode||mode==='hero')this.menuT=0;this.menuMode=mode;this.menuIds=sig;const n=ids.length,had=new Map((this.menuActs||[]).map(a=>[a.mk,a]));this.menuActs=[];this.mq=[];this.menuH=HERO_LOOKS[ids[0]]?.H||1;
    ids.forEach((id,i)=>{const sk=D.heroes[id].suit,x=(i-(n-1)/2)*(mode==='hero'?1:1.28),Q=mode!=='hero'&&n>5&&L?[[0,1.5],[-1.2,.85],[1.1,.8],[-2.35,.1],[2.35,.75],[-.62,-.35],[.7,-.6],[-1.75,-.95],[1.85,-.25],[0,-1.7]][id==='ragnor'?6:i<ids.indexOf('ragnor')||!ids.includes('ragnor')?(i>5?i+1:i):(i-1>5?i:i-1)]:null,P=PS?.[i];
      const s={id,sk,i,lite,mk:id+'_'+sk+(lite?'~':''),p:P?V(P[1],0,P[2]):Q?V(Q[0]*1.02,0,Q[1]):V(-x,0,Math.abs(i-(n-1)/2)*.3-(n>1&&id==='ragnor'?.8:0)),yaw:P?P[3]:mode==='hero'?0:Q?-Q[0]*.09-.1:x*.05,up:P?P[4]:0,po:P?P[5]:undefined},a=had.get(s.mk);if(a){had.delete(s.mk);this.menuPut(a,s);}else this.mq.push(s);});
    for(const a of had.values())a.remove();this.menuGo=this.mq.length&&mode!=='title'?1:0;prep(this.mq.map(s=>['h',s.id,s.sk]),this.eng.q.detail,{lite,now:true});if(TOUCH)trim(new Set([...this.menuActs,...this.mq].map(a=>a.mk.replace('~',''))),8);}
  menuPut(a,s){a.mk=s.mk;a.mi=s.i;a.pos.copy(s.p);a.yaw=s.yaw;a.rig.grp.rotation.y=s.yaw;a.rig.grp.visible=true;a.pos.y=this.world.ground(a.pos.x,a.pos.z,5)+s.up;a.an.po=s.po;this.menuActs.push(a);this.menuActs.sort((a,b)=>a.mi-b.mi);}
  menuAdd(){const i=this.mq.findIndex(s=>ready(['h',s.id,s.sk],s.lite));if(i<0){if(this.menuGo&&Math.random()<.4){const s=this.mq[0];this.fx.embers(s.p,HEROES[s.id].color,1,1,2.6,1.4);}return;}const s=this.mq.splice(i,1)[0],L=HERO_LOOKS[s.id],a=new Actor(this,{id:s.id,team:'hero',look:L,mats:{...L.mats,...(L.suits[s.sk]?.m||{})},key:s.id+'_'+s.sk,style:s.id,lite:s.lite,pos:s.p,hp:1,color:HEROES[s.id].color});this.menuPut(a,s);if(this.menuGo)this.fx.burst(a.c,a.color,14,3.5,.6,.16,-1);}
  menuFrame(dt){if(!this.world)return;this.ui?.por?.tick();if(this.mq?.length&&!this.rel)this.menuAdd();if(this.rel){this.rel.update(dt);return;}this.menuT=(this.menuT||0)+dt;const c=this.eng.cam,t=this.menuT;for(const a of this.menuActs||[]){a.sync(Math.min(dt,.05),'pose');if(this.menuMode==='hero'){a.yaw=Math.sin(t*.5)*.6+(this.menuYaw||0);}}
    const ar=view.w/view.h;if(this.menuMode==='hero'){const H=this.menuH;c.fov=ar<1?52:34;const off=ar<1?0:-1.15*H,dd=(ar<1?5.4:4.6)*Math.max(1,H*.95);c.position.set(off+.2,1.25*H,dd);c.lookAt(off,(ar<1?.55:.98)*H,0);}else if(ar>=1&&this.menuMode==='title'){const q=Math.sin(t*.16),k=Math.exp(-t*1.1);c.fov=38;c.position.set(-.75+q*.28,.5+.05*Math.sin(t*.3)+k*.5,7.3+k*2.2);c.lookAt(-1.05+q*.08,1.62,0);if(Math.random()<.35){const a=this.menuActs[Math.random()*this.menuActs.length|0];a&&this.fx.embers(a.pos,a.color,1.1,1,2.6,1.7);}}else if(ar>=1&&(this.menuActs||[]).length>5){c.fov=30;const q=Math.sin(t*.12);c.position.set(-1.55+q*.7,1.05+.1*Math.sin(t*.2),10.4-1.1*(1-Math.exp(-t*.7)));c.lookAt(-1.75,1.3,0);}else{c.fov=ar<1?70:42;const q=Math.sin(t*.12);c.position.set(q*1.6+(ar<1?0:.4),1.25+.15*Math.sin(t*.2),(ar<1?11:9.6)-Math.min(1,t*.2));c.lookAt(ar<1?0:-.9,ar<1?-1.9:1.5,0);}
    c.updateProjectionMatrix();this.fx.blobs(this.menuActs||[],this.fx.gy);this.world.update(dt,V(0,0,0));this.fx.shake=0;this.fx.update(dt);this.eng.render();}
  menuExit(){this.relOut();for(const a of this.menuActs||[])a.remove();this.menuActs=null;this.menuIds='';this.mq=[];}
  toMenu(){this.avanca();this.cine?.abort();this.cine=null;this.reset();this.mission=null;this.curDef=null;this.cry=false;this.state='menu';this.level('ciutat','');this.audio.music('menu',45);this.input.on=false;this.input.clear();}
  async startMission(def,ids,opt={}){
    const F=this.foesOf(def),dq=this.eng.q.detail,aviat=def.ob&&opt.noPre&&!opt.re;this.hold=1;this.avanca();const P=prep([...ids.flatMap(h=>h==='ragnor'?[['h','ragnor_h',0],['h',h,this.save.d.heroes[h].suit]]:[['h',h,this.save.d.heroes[h].suit]]),...(aviat?[]:F)],dq);
    // qui juga per primer cop només espera el seu heroi: els enemics que faltin s'acaben d'esculpir mentre cau
    const P2=aviat&&prep(F,dq);
    this.menuExit();this.reset();this.curDef=def;this.freeze=false;this.cry=def.v==='vidre'||!!def.cry;this.level(def.lvl,def.v);if(this.world.props.some(p=>!p.alive)){this.worldDirty=true;this.level(def.lvl,def.v);}
    // el món i els models es fan alhora, i els programes gràfics del món ja s'encarreguen mentre s'esculpeixen els models
    await P;
    const o=this.save.d.opt.diff,i=def.lv||1,avg=ids.reduce((a,x)=>a+this.save.d.heroes[x].lv,0)/ids.length;const L=Math.max(i,def.k==='side'?avg*.8:i);this.lvK={hp:(1+.075*(L-1))*[.75,1,1.25][o],dmg:(.72+.062*(L-1))*[.6,1,1.5][o],bhp:(1+.075*(L-1))*[.75,1,1.2][o]};
    {const n=Math.max(ids.length,(def.fix||[]).length),k=[.62,.62,.84,1,1.12][n]||1;this.lvK.bhp*=k*(def.ez||1);this.lvK.dmg*=(n<2?.72:1)*(def.ez||1);}
    clearRigCache(k=>k.startsWith('e_')||F.some(f=>f[0]==='b'&&k.startsWith('b_'+f[1]))||ids.some(x=>k.startsWith(x)));
    this.kos=0;const s=this.world.start||this.world.pts[0];ids.forEach((id,k)=>this.addHero(id,V(s.x+(k?(k%2?2.4:-2.4):0),s.y,s.z-(k?1.8:0))));this.hero=null;this.setHero(this.team[0]);const p1=this.world.start?this.world.pts[0]:this.world.pts[4];const y=yawTo(s,p1);for(const h of this.team)h.yaw=y;this.camYaw=y;this.camPitch=.2;this.camF.copy(this.hero.c);this.audio.root=[45,43,48,41,46,44,40,42,45][Object.keys({ciutat:0,base:0,regne:0,desert:0,alien:0,estacio:0,devastat:0,fortalesa:0,batalla:0}).indexOf(def.lvl)]||45;
    const ja=aviat?F.filter(f=>ready(f)):F,falten=F.filter(f=>!ja.includes(f));await this.warm(ja);this.hold=0;this.ui?.reset();this.state='play';this.input.on=true;this.input.clear();this.mission=new(def.k==='open'?Open:def.k==='horda'?Horda:Mission)(this,def,opt);this.mission.begin();if(P2){const m=this.mission;P2.then(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));for(const f of falten){if(this.mission!==m||!this.hero)return;const treu=this.mostra([f]);await W(70);treu();await W(120);}});}}
  // construeix ara els models i shaders de la missió perquè no hi hagi estrebades a mig combat
  foesOf(def){const T=new Map([['e_grunt',['e','grunt']]]);for(const s of def.wm||def.st){for(const w of s.w||[])for(const k in w)if(ENEMY_LOOKS[k])T.set('e_'+k,['e',k]);if(s.id&&BOSSES[s.id]){const l=BOSSES[s.id].look;T.set('b_'+l,['b',l]);for(const k of BOSSES[s.id].crida||[])T.set('e_'+k,['e',k]);}}return[...T.values()];}
  // un personatge que encara no ha sortit: munta'l, puja'l a la gràfica i deixa'l a punt mentre el joc és aturat
  escalfa(L){const treu=this.mostra(L);this.eng.encarrega();this.eng.render();treu();}
  mostra(L){const R=this.eng.r,rs=L.map(([k,id])=>{const l=(k==='e'?ENEMY_LOOKS:BOSS_LOOKS)[id],r=makeRig(l,l.mats,k+'_'+id,this.eng.q.detail);r.aura('#fff',.03);r.grp.position.copy(this.hero.c);r.grp.position.y-=60;r.grp.traverse(o=>{o.frustumCulled=false;const t=o.material?.map;if(t)R.initTexture(t);});this.scene.add(r.grp);return r;});return()=>{for(const r of rs){this.scene.remove(r.grp);retire(r.mat);r.mesh.skeleton.dispose();}};}
  async warm(L){const net=this.fx.warm(this.hero.c,this.hero);this.camera(.1,{});const treu=this.mostra(L);
    // la gràfica acaba de preparar cada material el primer cop que el dibuixa: que sigui ara, sota terra, i no a mig salt
    const D=this.avD||[];this.avD=null;for(const o of D){o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.position.copy(this.hero.c);o.position.y-=60;this.scene.add(o);}
    this.eng.encarrega();await this.eng.punt();this.eng.render();this.scene.remove(...D);treu();net();}
  playCine(lines,done,o){this.input.clear();this.cine=new Cine(this,lines,()=>{this.cine=null;this.ui?.cineOff();this.freeze=false;this.input.clear();if(this.hero){this.camYaw=this.hero.yaw;this.camF.copy(this.hero.c);this.lookT=0;}done&&done();},o);}
  // prova sense renderitzar: avança t segons a pas fix
  sim(t,dt=1/30){this.fast=true;let n=t/dt|0;while(n-->0&&this.state==='play'){U.time.value+=dt;if(this.cine){this.cine.abort(true);}this.step(dt);if(this.mission?.over)break;}this.fast=false;}
}
const _q=new THREE.Quaternion();
