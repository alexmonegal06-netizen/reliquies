import * as THREE from 'three';
import {V,clamp,damp,dampAng,rand,fwd,yawTo,angDiff,dist2} from '../core/util.js';
import {makeRig,retire} from '../gfx/body.js';
import {handFx} from '../gfx/energy.js';
import {Animator,LIMB} from '../gfx/anim.js';
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),_i=new THREE.Quaternion(),PV=new THREE.Vector3(0,1,0);
const G0=24;
// intensitat de les línies de llum del vestit
const AUR={vitriol:.3,arcan:.7,helion:.6,sylva:.6,resso:.7,ragnor_h:.7};
const LINE={vertex:0,hawker:0,noxar:.9,aegis:.6,voltar:.7,nexar:0,arcan:.6,solara:.8,nivia:.8,nerea:.8,gravis:.8,sylva:.7,anubar:.8,helion:0,fulmin:.7,astrel:.5,prisma:0,kaede:0};
export class Actor{
  constructor(G,o){this.G=G;this.id=o.id;this.name=o.name||'';this.team=o.team;this.pos=V().copy(o.pos||V());this.vel=V();this.want=V();this.yaw=o.yaw||0;this.maxHp=this.hp=o.hp||100;this.speed=o.speed||6;this.scale=o.scale||1;
    this.H=(o.look?.H||1)*this.scale;this.r=(o.r||.42)*this.H;this.h=1.85*this.H;this.dead=false;this.fly=!!o.fly;this.ground=true;this.poise=o.poise||0;this.dr=1;this.stunT=0;this.rootT=0;this.invT=0;this.slowT=0;this.flashT=0;this.act=null;this.stag=0;this.stagMax=o.stagMax||0;this.color=o.color||'#ff5a4a';this.turn=0;this.ts=1;this.ghost=0;this.airT=0;
    if(o.look){this.style=o.style;this.lite=!!o.lite;this.setRig(o.look,o.mats||o.look.mats,o.key||o.id);}}
  setRig(look,mats,key,style){const old=this.rig;if(old)this.G.scene.remove(old.grp);this.look=look;this.H=(look.H||1)*this.scale;this.h=1.85*this.H;const g=this.rig=makeRig(look,mats,key,this.G.eng.q.detail,!!this.G.eng.q.self,this.lite);g.grp.scale.setScalar(this.H);this.an=new Animator(g,style||this.style||'def');this.G.scene.add(g.grp);this.isH=0;this.hf=undefined;if(old){retire(old.mat);old.mesh.skeleton.dispose();}this.sync(0);}
  get c(){return V(this.pos.x,this.pos.y+this.h*.55,this.pos.z);}
  get busy(){return!!this.act;}
  get canAct(){return!this.dead&&this.stunT<=0&&(!this.act||this.act.u>=(this.act.cancel??1));}
  hand(s=.3,f=.7,y=.7){const a=this.yaw,S=Math.sin(a),C=Math.cos(a),k=this.H;return V(this.pos.x+S*f*k-C*s*k,this.pos.y+this.h*y,this.pos.z+C*f*k+S*s*k);}
  face(t,k=1){if(t){const p=t.pos||t;this.yaw+=angDiff(this.yaw,yawTo(this.pos,p))*k;}}
  start(a){this.act={u:0,t:0,i:0,ev:[],...a};if(a.clip)this.an?.play(a.clip,a.dur,a.hold);return this.act;}
  endAct(){const a=this.act;this.act=null;a?.end&&a.end();}
  cancel(){if(this.act){const a=this.act;this.act=null;a.end&&a.end(true);}}
  heal(n){if(this.dead)return;this.hp=Math.min(this.maxHp,this.hp+n);}
  // o:{knock,launch,stun,heavy,elem,src,ub,quiet}
  hurt(d,src,o={}){
    if(this.dead||this.invT>0||this.G.freeze)return 0;
    d*=this.dr*(this.stunT>0&&this.stagMax?1.35:1);this.hp-=d;this.flashT=.12;this.lastHit=this.G.time;
    const G=this.G,col=o.color||src?.color||'#fff',p=o.at||this.c;
    if(!o.quiet){G.fx.hit(p,col,o.heavy,src&&src.pos?this.pos.clone().sub(src.pos).setY(o.launch?1.5:.25).normalize():null,src?.id);G.sfx(o.heavy?'hitH':'hit',p);}
    G.number(this,d,o);
    if(src&&src.onDeal)src.onDeal(d,this,o);
    if(this.hp<=0){this.die(src,o);return d;}
    if(this.stagMax){this.stag+=(o.st??d*(o.heavy?1.4:1));if(this.stag>=this.stagMax&&this.stunT<=0){this.stag=0;this.fin=0;this.cancel();this.stunT=o.boss||3.6;this.an.play('stun',3.4,true);G.sfx('break',p);G.fx.ring(this.pos,'#ffe27a',7,.6);G.say('Trencat!',this,'#ffe27a');this.onBreak&&this.onBreak();}return d;}
    const lvl=o.heavy||o.launch||(o.stun||0)>.6?2:1;
    if(lvl>this.poise&&!(this.act?.sup)){this.cancel();const dir=src?V(this.pos.x-src.pos.x,0,this.pos.z-src.pos.z).normalize():V();const k=(o.knock??2.5)/Math.sqrt(this.H);this.vel.x=dir.x*k;this.vel.z=dir.z*k;
      if(o.launch){this.vel.y=o.launch/Math.sqrt(this.H);this.ground=false;this.airT=.01;this.stunT=Math.max(this.stunT,1.1);this.an.play('air',1,true);}
      else{this.stunT=Math.max(this.stunT,o.stun||(o.heavy?.6:.32));if((o.stun||0)>.8)this.an.play('stun',o.stun,true);else this.an.play('hit',this.stunT);}}
    return d;}
  die(src,o){this.dead=true;this.hp=0;this.cancel();this.deadT=0;this.stunT=0;this.an?.play('down',.5,true);if(this.fly){this.fly=false;}this.vel.y=Math.max(this.vel.y,3);this.G.onDeath(this,src,o);}
  baseUpdate(dt){
    const G=this.G,W=G.world;this.stunT=Math.max(0,this.stunT-dt);this.rootT=Math.max(0,this.rootT-dt);this.invT=Math.max(0,this.invT-dt);this.slowT=Math.max(0,this.slowT-dt);
    if(this.stagMax&&this.stunT<=0)this.stag=Math.max(0,this.stag-dt*this.stagMax*.035);
    if(this.wasStun&&this.stunT<=0&&!this.dead){if(!this.act)this.an?.stop();}this.wasStun=this.stunT>0;
    const a=this.act;
    if(a){a.t+=dt;a.u=a.t/a.dur;while(a===this.act&&a.i<a.ev.length&&a.u>=a.ev[a.i][0])a.ev[a.i++][1](a);if(a===this.act){a.tick&&a.tick(dt,a);if(a===this.act&&a.u>=1)this.endAct();}}
    // moviment
    const w=this.want;let mv=!this.dead&&this.stunT<=0&&this.rootT<=0;if(this.rootT>0&&!this.dead){w.set(0,0,0);}
    if(!mv)w.set(0,0,0);const drag=this.stunT>0?(this.ground?6:.6):this.ground||this.fly?(this.accel||11):3.2;
    if(!this.act?.free){const wk=this.wet&&!this.fly&&this.el!=='aigua'?1-.42*this.wet:1;this.vel.x=damp(this.vel.x,w.x*wk,drag,dt);this.vel.z=damp(this.vel.z,w.z*wk,drag,dt);if(this.fly&&this.stunT<=0)this.vel.y=damp(this.vel.y,w.y,8,dt);else if(!this.noGrav)this.vel.y=Math.max(-46,this.vel.y-(this.act?.grav??1)*G0*dt);}
    const lq=W.liqY,wa=lq!==undefined&&W.liqK==='water',fl=wa?lq-this.h*(this.dead?.2:.62)+(this.swim?Math.sin(this.G.time*2.2+this.r*9)*.05:0):lq!==undefined?lq-this.h*(this.team==='hero'?.12:.28):-1e9;this.swim=false;const L=Math.hypot(this.vel.x,this.vel.y,this.vel.z)*dt,n=Math.min(6,Math.max(1,Math.ceil(L/.6)));let nr=null;
    for(let i=0;i<n;i++){this.pos.addScaledVector(this.vel,dt/n);if(!this.ghostWalk){const q=W.collide(this.pos,this.r,this.h,this.ground?.75:.35);if(q)nr=q;}
      let g=W.ground(this.pos.x,this.pos.z,this.pos.y+.05);if(g<fl){g=fl;this.swim=wa;}
      if(this.pos.y<=g+.001||(this.ground&&!this.fly&&this.vel.y<=0&&this.pos.y-g<.55)){const vy=this.vel.y;this.pos.y=g;if(vy<0||this.ground){if(!this.ground){if(wa&&g<lq-.12)this.G.splash(this,vy);else this.onLand&&this.onLand(vy);}this.ground=true;this.vel.y=Math.max(0,this.fly?this.vel.y:0);if(this.airT&&this.stunT>0&&!this.dead){this.stunT=Math.min(this.stunT,.45);}this.airT=0;}}
      else if(this.pos.y>g+.05)this.ground=false;}
    this.wet=wa&&this.ground?clamp((lq-this.pos.y)/this.h-.12,0,.5)*2:0;if(wa&&!this.dead&&this.pos.y<lq-.08&&this.pos.y+this.h>lq&&(this.wkT=(this.wkT||0)-dt)<=0)this.G.wake(this);
    this.wall=nr;if(!this.ground)this.airT+=dt;
    if(this.pos.y>75)this.pos.y=75;
    if(this.pos.y<W.killY){this.pos.set(this.pos.x*.7,30,this.pos.z*.7);this.vel.set(0,0,0);}
    if(this.dead)this.deadT+=dt;}
  sync(dt,st){const g=this.rig?.grp;if(!g)return;this.rig.lod?.(this.G.eng.cam.position,this.pos,this.H);g.position.copy(this.pos);const pv=g.rotation.y;g.rotation.y=dampAng(pv,this.yaw,16,dt||1);const tr=dt?angDiff(pv,this.yaw)/dt*.12:0;this.flashT=Math.max(0,this.flashT-dt);const u=this.rig.u,sp=Math.hypot(this.vel.x,this.vel.z);
    if(this.isH||(this.isH=this.team==='hero'&&!!this.look.head?.build&&(u.uAu.value.set(this.color).multiplyScalar(.5*(AUR[this.id]??1)),u.uLn.value.set(this.color).multiplyScalar(2.6*(LINE[this.id]??0)),1))){const m=this.G.state==='menu',T=m?(this.auK??.75):this.dead?0:this.ultC>=100?1:this.buffT>0||this.starT>0||this.ultT>0?.8:this.act?.hold?1:0;this.au=damp(this.au||0,T,5,dt||.03);this.rig.aura(this.color,this.au);if(this.hf===undefined)this.hf=handFx(this.rig,this.look===undefined?'':this.style||this.id,this.color);this.hf&&this.hf(this.dead?0:this.au);}
    const f=this.flashT>.05?.11:0;u.uFlash.value.setRGB(f,f*(this.team==='hero'?.15:.8),f*(this.team==='hero'?.1:.7));u.uGhost.value=damp(u.uGhost.value,this.dead&&this.team!=='hero'?clamp(this.deadT-.6):this.ghost,6,dt||1);u.uWind.value=damp(u.uWind.value,clamp(sp/22),5,dt||1);
    if(dt)this.an.update(dt,{speed:sp,vy:this.vel.y,turn:tr,state:st||(this.fly?'fly':this.ground?'ground':'air'),climb:this.climbV,side:this.swS});
    if(dt)this.tiltTo(dt);if(dt&&!this.G.fast)this.streak();}
  // os en coordenades del món; (x,y,z) és un punt local de l'os
  bone(i,y=0,z=0){const b=this.rig.bones[i];b.updateWorldMatrix(true,false);return V(0,y,z).applyMatrix4(b.matrixWorld);}
  tiltTo(dt){const m=this.rig.mesh,u=this.tiltUp;if(!u&&!this.tl)return;if(u){this.tl=1;const f=V(this.vel.x,this.vel.y,this.vel.z);f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1)f.copy(fwd(this.yaw)).addScaledVector(u,-fwd(this.yaw).dot(u));f.normalize();const x=V().crossVectors(u,f);_m.makeBasis(x,u,f);_q.setFromRotationMatrix(_m);_q2.copy(this.rig.grp.quaternion).invert();_q.premultiply(_q2);}else _q.copy(_i);
    m.quaternion.slerp(_q,1-Math.exp(-(u?8:7)*dt));if(!u&&m.quaternion.angleTo(_i)<.01){m.quaternion.identity();this.tl=0;}m.position.copy(PV).applyQuaternion(m.quaternion).negate().add(PV);}
  streak(){const a=this.act,n=this.an.clip&&this.an.cn,l=n&&LIMB[n],u=this.an.ct,R=this.rb||={};const on=l&&u>.12&&u<.72&&(this.team==='hero'||this.type==='boss');
    for(const s of['L','R','F']){const k=on&&(l===s||l==='LR'&&s!=='F');if(!k){R[s]=null;continue;}const w=s!=='F'&&this.rig.wp[s]?.visible!==false&&this.rig.wp[s],big=this.act?.ev?.length&&0;const p=s==='F'?this.bone(15,-.03,.08):this.bone(s==='L'?6:9,w?-.05:-.08,w&&this.id!=='noxar'?.5:0);if(!R[s])R[s]=this.G.fx.ribbon(this.color,(w?.34:s==='F'?.24:.19)*this.H);R[s].push(p);}}
  remove(){if(this.rig){this.G.scene.remove(this.rig.grp);retire(this.rig.mat);this.rig.mesh.skeleton.dispose();this.rig=null;}this.gone=true;}
}
// Objecte de missió amb vida: generadors, presons de cristall, nuclis a defensar
export class Struct{
  constructor(G,o){Object.assign(this,{G,stat:true,dead:false,stunT:0,vel:V(),r:1.2,h:3,H:1.4,yaw:0,dr:1,invT:0},o);this.pos=V(o.pos.x,G.world.ground(o.pos.x,o.pos.z,(o.pos.y||0)+8),o.pos.z);this.maxHp=this.hp=o.hp;const g=this.grp=new THREE.Group(),C=new THREE.Color(o.color),M=(e=0,op)=>new THREE.MeshStandardMaterial({color:e?C:new THREE.Color('#2a2d36'),emissive:e?C:'#000',emissiveIntensity:e,metalness:.7,roughness:.3,transparent:!!op,opacity:op||1}),add=(ge,m,x=0,y=0,z=0,rx=0)=>{const q=new THREE.Mesh(ge,m);q.position.set(x,y,z);q.rotation.x=rx;q.castShadow=!op0(m);g.add(q);return q;},op0=m=>m.transparent;
    if(o.kind==='gen'){add(new THREE.CylinderGeometry(1.2,1.5,.6,8),M(),0,.3);add(new THREE.CylinderGeometry(.35,.55,2.6,8),M(2.2),0,1.8);for(let i=0;i<4;i++){const a=i*Math.PI/2;add(new THREE.BoxGeometry(.3,2.8,.3),M(),Math.cos(a),1.7,Math.sin(a));}this.spin=add(new THREE.TorusGeometry(.95,.09,6,24),M(2),0,2.1,0,Math.PI/2);}
    else if(o.kind==='pris'){this.h=2.6;add(new THREE.CylinderGeometry(.5,1.1,2.9,6),M(.35,.62),0,1.4);add(new THREE.ConeGeometry(.5,.8,6),M(.35,.62),0,3.25);add(new THREE.CapsuleGeometry(.26,.9,4,8),new THREE.MeshStandardMaterial({color:'#e6c8a0',roughness:.8}),0,1.1);add(new THREE.SphereGeometry(.17,10,8),new THREE.MeshStandardMaterial({color:'#c98f6b'}),0,1.95);}
    else if(o.kind==='core'){this.r=1.8;add(new THREE.CylinderGeometry(1.9,2.3,.8,10),M(),0,.4);add(new THREE.CylinderGeometry(.9,1.1,.5,10),M(1.5),0,1);this.spin=add(new THREE.OctahedronGeometry(1),M(1.8),0,3);add(new THREE.TorusGeometry(1.6,.08,6,30),M(2),0,3,0,Math.PI/2);}
    g.position.copy(this.pos);G.scene.add(g);G.world.col&&(this.cl=G.world.col({x:this.pos.x,z:this.pos.z,r:this.r*.8,y0:this.pos.y-1,y1:this.pos.y+this.h}));}
  get c(){return V(this.pos.x,this.pos.y+this.h*.5,this.pos.z);}
  heal(n){this.hp=Math.min(this.maxHp,this.hp+n);}
  hurt(d,src,o={}){if(this.dead||this.G.freeze||this.lock)return 0;this.hp-=d;const G=this.G;if(!o.quiet){G.fx.hit(o.at||this.c,this.color,o.heavy);G.sfx('clank',this.pos);}G.number(this,d,o);if(src?.onDeal)src.onDeal(d*.5,this,o);if(this.hp<=0){this.dead=true;this.hp=0;G.fx.explode(this.c,this.color,this.team==='hero'?9:5);G.sfx('boom',this.pos);this.remove();G.onDeath(this,src,o);}return d;}
  update(dt){if(this.spin){this.spin.rotation.z+=dt*2;this.spin.rotation.y+=dt;}}
  sync(){}
  remove(){if(this.gone)return;this.gone=true;this.G.scene.remove(this.grp);this.grp.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});if(this.cl)this.cl.y1=this.cl.y0;}
}
