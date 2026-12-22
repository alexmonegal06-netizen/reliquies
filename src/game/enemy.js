import {V,clamp,rand,pick,fwd,yawTo,dist2,angDiff,dampAng,TAU} from '../core/util.js';
import {Actor} from './actor.js';
import {ENEMY_LOOKS,BOSS_LOOKS} from '../data/looks.js';
import {ENEMIES,BOSSES} from '../data/enemies.js';
import {ATK} from './boss.js';
const up=V(0,1,0);
export class Enemy extends Actor{
  constructor(G,type,pos){const D=ENEMIES[type],k=G.lvK;super(G,{id:type,name:D.name,team:'enemy',look:ENEMY_LOOKS[type],key:'e_'+type,style:D.style,pos,hp:D.hp*k.hp,speed:D.speed,poise:D.poise,stagMax:D.stagMax,color:D.color,fly:D.fly,r:type==='giant'?.4:.42});
    this.type=type;this.D=D;this.dmg=D.dmg*k.dmg;this.tt=rand(.4);this.cd=rand(.6,2);this.side=Math.random()<.5?1:-1;this.accel=9;this.aggro=false;this.xp=D.xp;this.alt=rand(4.5,7);if(D.fly)this.poise0=1;if(G.cry)this.rig.u.uCry.value=.55;}
  hurt(d,src,o={}){
    if(!this.dead){this.aggro=true;const front=src&&Math.abs(angDiff(this.yaw,yawTo(this.pos,o.at||src.pos)))<1.1;
      if(this.type==='brute'&&front&&!this.act&&this.stunT<=0&&!o.heavy){d*=.3;o={...o,quiet:1};this.G.sfx('clank',this.pos);this.G.fx.hit(this.hand(.3,.8,.6),'#ffd98a');}
      else if(this.gb>0&&front&&this.stunT<=0){if(o.heavy){this.gb=0;this.stunT=1.2;this.an.play('stun',1.2,true);this.G.say('Guàrdia trencada',this,'#ffe27a');}else{d*=.18;o={...o,quiet:1};this.G.sfx('clank',this.pos);this.G.fx.hit(this.hand(0,.6,.7),'#ffd98a');}}
      else if(this.type==='grunt'&&front&&this.stunT<=0&&!this.act&&Math.random()<.3){this.gb=1.3;this.an.play('block',1.3,true);}
      if(this.aura>0)d*=.55;}
    const r=super.hurt(d,src,o);if(this.D?.fly&&!this.dead&&(o.heavy||o.launch)){this.fly=false;this.rec=1.6;}return r;}
  choose(){const G=this.G;let b=null,bs=1e9;for(const h of G.foes(this)){if(h.camo>0||h.lock)continue;const d=h.pos.distanceTo(this.pos)*(h===G.hero?.8:h.decoy?.55:h.stat?(G.stage?.k==='defend'?.75:2):1);if(d<bs){bs=d;b=h;}}this.t=b;return b;}
  hitT(range,arc,dmg,o={}){return this.G.cone(this,range,arc,dmg,{knock:4,...o});}
  telegraph(t,ub){const h=this.t;if(h){this.G.threat(h,t,this,ub);}}
  atk(clip,dur,at,fn,o={}){this.telegraph(dur*at,o.ub);this.start({clip,dur,ev:[[at,fn]],...o});}
  moveTo(p,sp,keep=0){const q=p.clone().sub(this.pos);q.y=0;const L=q.length();if(L<keep){this.want.set(0,0,0);return L;}q.divideScalar(L||1);if(this.avT>0){q.applyAxisAngle(up,this.avS*1.2);}this.want.copy(q.multiplyScalar(sp));return L;}
  update(dt){
    const G=this.G;if(this.dead){this.want.set(0,0,0);this.baseUpdate(dt);if(this.deadT>1.7)this.remove();return;}
    this.tt-=dt;this.cd-=dt;if(this.avT>0)this.avT-=dt;if(this.gb>0){this.gb-=dt;if(this.gb<=0&&!this.act)this.an.stop();}if(this.aura>0)this.aura-=dt;if(this.rec>0&&this.stunT<=0){this.rec-=dt;if(this.rec<=0)this.fly=true;}
    if(this.tt<=0||!this.t||this.t.dead||this.t.gone){this.tt=rand(.4,.8);this.choose();}
    const t=this.t;if(!t){this.want.set(0,0,0);this.baseUpdate(dt);return;}
    if(!this.aggro){if(this.pos.distanceTo(t.pos)<24){this.aggro=true;for(const e of G.enemies)if(!e.aggro&&e.pos.distanceTo(this.pos)<14)e.aggro=true;}else{this.want.set(0,0,0);this.baseUpdate(dt);return;}}
    if(this.stunT<=0&&!this.act){this.yaw=dampAng(this.yaw,yawTo(this.pos,t.pos),8,dt);this.brain(dt,t);}else if(!this.act?.hold)this.want.set(0,0,0);
    // separació entre companys
    for(const e of G.enemies)if(e!==this&&!e.dead){const dx=this.pos.x-e.pos.x,dz=this.pos.z-e.pos.z,d=Math.hypot(dx,dz),m=this.r+e.r+.5;if(d<m&&d>.01){this.pos.x+=dx/d*(m-d)*.12;this.pos.z+=dz/d*(m-d)*.12;}}
    this.baseUpdate(dt);
    if(this.wall&&this.want.lengthSq()>4&&!(this.avT>0)&&(this.wall.x*this.want.x+this.wall.z*this.want.z)<0){this.avT=rand(.5,1.2);this.avS=this.side*=-1;if(this.ground&&!this.fly&&Math.random()<.45){this.vel.y=13;this.ground=false;}}
    if(this.fly&&this.wall)this.vel.y=8;
  }
  brain(dt,t){
    const G=this.G,d=dist2(this.pos,t.pos)-t.r,dy=t.pos.y-this.pos.y,S=this.speed*(this.slowT>0?.5:1);if(this.gb>0){this.want.set(0,0,0);return;}
    switch(this.type){
     case'grunt':{const tok=G.token(this);if(!tok){const L=this.moveTo(t.pos,S*.7,6);if(L<7.5){const r=t.pos.clone().sub(this.pos).setY(0).normalize();this.want.set(r.z*this.side,0,-r.x*this.side).multiplyScalar(S*.45);if(Math.random()<dt*.3)this.side*=-1;}return;}
      if(d>2.3){this.moveTo(t.pos,S);if(this.cd<=0&&d>5&&d<10&&Math.random()<dt*1.4){const v=t.pos.clone().sub(this.pos).setY(0);this.cd=rand(1.4,2.6);this.vel.set(v.x*1.15,9,v.z*1.15);this.ground=false;this.atk('slam',.85,.6,()=>{this.hitT(3,2.4,this.dmg*1.3,{heavy:1});G.fx.ring(this.pos,this.color,3);},{free:1,sup:1,tick:dt=>this.vel.y-=24*dt});}}
      else if(this.cd<=0&&Math.abs(dy)<2.5){this.cd=rand(1.2,2.3);G.sfx('whoosh',this.pos);if(Math.random()<.5)this.atk('thrust',.75,.5,()=>this.hitT(3.2,.9,this.dmg));else{this.telegraph(.35);this.start({clip:'swingR',dur:1.15,ev:[[.3,()=>this.hitT(2.8,2,this.dmg*.7)],[.42,()=>{this.an.play('swingL',.6);this.telegraph(.25);}],[.68,()=>this.hitT(2.8,2,this.dmg*.8,{knock:6})]]});}}
      else this.want.set(0,0,0);if(dy>3&&d<4&&this.ground&&Math.random()<dt){this.vel.y=14;this.ground=false;}break;}
     case'runner':{if(this.dodgeProj(dt))return;if(this.cd<=0&&d<9.5&&d>2.5){const v=t.pos.clone().sub(this.pos);this.cd=rand(1.6,3);this.vel.set(v.x*1.9,Math.max(5,v.y*2+5),v.z*1.9);this.ground=false;G.sfx('snarl',this.pos);this.atk('claw2',.55,.5,()=>{if(this.hitT(2.7,2.2,this.dmg).length)this.back=.7;},{free:1,tick:dt=>this.vel.y-=22*dt});}
      else if(this.cd<=0&&d<=2.5){this.cd=rand(1.2,2.2);this.telegraph(.2);this.start({clip:'clawR',dur:.6,ev:[[.35,()=>this.hitT(2.6,2,this.dmg*.6)],[.45,()=>this.an.play('clawL',.3)],[.75,()=>{this.hitT(2.6,2,this.dmg*.6);this.back=.6;}]]});}
      else{if(this.back>0){this.back-=dt;const v=this.pos.clone().sub(t.pos).setY(0).normalize();this.want.copy(v.multiplyScalar(S));return;}const a=yawTo(t.pos,this.pos)+this.side*.7,R=this.cd<.4?3:8;this.moveTo(V(t.pos.x+Math.sin(a)*R,0,t.pos.z+Math.cos(a)*R),S,.6);this.yaw=this.want.lengthSq()>4?Math.atan2(this.want.x,this.want.z):this.yaw;}break;}
     case'brute':{if(this.cd<=0&&d<4){this.cd=rand(1.8,3);const p=this.hand(0,1.8,0);p.y=this.pos.y;G.fx.warn(p,4.2,.75);this.atk('slam',1.35,.56,()=>{G.area(p,4.2,this.dmg,this,{heavy:1,launch:7,knock:8,ground:1});G.fx.ring(p,this.color,6);G.fx.smoke(p,'#5a5058',7,4);G.sfx('quake',p);G.fx.shakeAt(p,.4);},{sup:1});}
      else if(this.cd<=0&&d>7&&d<20){this.cd=rand(3,5);const v=t.pos.clone().sub(this.pos).setY(0).normalize(),hit=new Set();G.fx.beam(this.c.setY(this.pos.y+.4),this.pos.clone().addScaledVector(v,18).add(V(0,.4,0)),'#ff3b30',.1,.7);G.sfx('roar',this.pos);this.telegraph(.8,1);this.start({clip:'charge',dur:1.7,sup:1,hold:true,free:1,tick:(dt,a)=>{if(a.u<.42){this.vel.set(0,0,0);return;}this.vel.set(v.x*19,Math.min(0,this.vel.y),v.z*19);G.fx.smoke(this.pos,'#6a6068',1,1,.6,.8);for(const h of G.foes(this))if(!hit.has(h)&&h.pos.distanceTo(this.pos)<2.4+h.r){hit.add(h);h.hurt(this.dmg*1.2,this,{heavy:1,knock:14,launch:6,ub:1});}if(this.wall&&a.u>.5){this.cancel();this.stunT=1.8;this.an.play('stun',1.8,true);G.fx.shakeAt(this.pos,.5);G.sfx('quake',this.pos);}},end:()=>this.an.stop()});}
      else this.moveTo(t.pos,S,2.6);break;}
     case'gunner':{if(this.dodgeProj(dt))return;const L=this.pos.distanceTo(t.pos);if(this.cd<=0&&L<34){if(L<4){this.cd=1.6;this.atk('kickR',.6,.4,()=>this.hitT(2.8,1.6,this.dmg*.8,{knock:11,heavy:1}));}
        else if(Math.random()<.6){this.cd=rand(1.6,2.8);this.start({clip:'gun',dur:1.1,ev:[.3,.45,.6].map(f=>[f,()=>{this.face(t);const p=this.hand(-.2,.9,.72);G.proj({src:this,pos:p,dir:this.lead(t,p,28).add(V(rand(-.03,.03),rand(-.02,.02),rand(-.03,.03))).normalize(),speed:28,dmg:this.dmg*.75,color:this.color,size:.15,life:1.6});G.sfx('zap',p);}])});}
        else{this.cd=rand(3,4.5);const p0=()=>this.hand(-.2,.9,.72);let e=G.fx.beam(p0(),t.c,'#ff2a2a',.03,1.05);e.up=null;let aim=t.c;this.telegraph(1.05,1);this.start({clip:'gun',dur:1.4,hold:true,tick:(dt,a)=>{if(a.u<.6){aim=t.c;this.face(t);}if(a.u<.74)G.fx.setBeam(e,p0(),aim,.03);},ev:[[.75,()=>{const p=p0(),d=aim.clone().sub(p).normalize();G.beamHit(this,p,d,46,.5,this.dmg*2.2,{heavy:1,ub:1});G.fx.beam(p,p.clone().addScaledVector(d,46),this.color,.22,.25);G.sfx('zapH',p);}]],end:()=>this.an.stop()});}}
      else if(L<10){const v=this.pos.clone().sub(t.pos).setY(0).normalize();this.want.set(v.x+v.z*this.side*.6,0,v.z-v.x*this.side*.6).multiplyScalar(S);}else if(L>22)this.moveTo(t.pos,S);else{const v=t.pos.clone().sub(this.pos).setY(0).normalize();this.want.set(v.z*this.side,0,-v.x*this.side).multiplyScalar(S*.5);if(Math.random()<dt*.5)this.side*=-1;}break;}
     case'flyer':{if(!this.fly){this.want.set(0,0,0);return;}const a=(this.oa=(this.oa??rand(TAU))+dt*.7*this.side),R=9,p=V(t.pos.x+Math.cos(a)*R,Math.max(t.pos.y,G.world.ground(this.pos.x,this.pos.z,1e9)*.5)+this.alt+Math.sin(G.time*2+this.alt)*.8,t.pos.z+Math.sin(a)*R),v=p.sub(this.pos);const L=v.length();this.want.copy(v.normalize().multiplyScalar(Math.min(S,L*2)));
      if(this.cd<=0&&this.pos.distanceTo(t.pos)<22){this.cd=rand(2.2,4);if(Math.random()<.5&&G.token(this)){const v=t.c.sub(this.pos).normalize();G.sfx('snarl',this.pos);let hit=0;this.telegraph(.45);this.start({clip:null,dur:1.1,free:1,tick:(dt,a)=>{if(a.u<.35){this.vel.set(0,2.5,0);v.copy(t.c.sub(this.pos)).normalize();}else{this.vel.copy(v).multiplyScalar(a.u<.8?23:8);if(!hit&&this.pos.distanceTo(t.c)<2){hit=1;t.hurt(this.dmg*1.2,this,{knock:6});}}}});}
        else{this.start({clip:null,dur:.7,ev:[.2,.4,.6].map(f=>[f,()=>{const p=this.c;G.proj({src:this,pos:p,dir:this.lead(t,p,20),speed:20,dmg:this.dmg*.8,color:this.color,size:.2,life:2});G.sfx('arc',p);}])});}}break;}
     case'commander':{this.auT=(this.auT||0)-dt;if(this.auT<=0){this.auT=1;for(const e of G.enemies)if(e!==this&&e.pos.distanceTo(this.pos)<12){e.aura=1.3;G.fx.beam(this.c,e.c,this.color,.03,.4);}}
      if(this.hp<this.maxHp*.5&&!this.sum){this.sum=1;this.start({clip:'roar',dur:1.2,sup:1,ev:[[.3,()=>{G.sfx('roar',this.pos);G.say('A mi, legió!',this,this.color);for(let i=0;i<3;i++)G.spawn('grunt',this.pos.clone().add(V(rand(-5,5),0,rand(-5,5))),true);}]]});return;}
      if(this.cd<=0&&d<3.4){this.cd=rand(1.4,2.4);this.telegraph(.35);this.start({clip:'swingR',dur:1.5,sup:1,ev:[[.22,()=>this.hitT(3.6,2,this.dmg*.7)],[.3,()=>this.an.play('swingL',.55)],[.48,()=>this.hitT(3.6,2,this.dmg*.7)],[.56,()=>{this.an.play('slam',.6);this.telegraph(.3,1);}],[.8,()=>{this.hitT(4.2,1.4,this.dmg*1.3,{heavy:1,ub:1,knock:9});G.fx.ring(this.hand(0,1.5,0),this.color,5);G.sfx('quake',this.pos);}]]});}
      else if(this.cd<=0&&d>6&&d<18){this.cd=rand(2,3.4);const v=t.pos.clone().sub(this.pos).setY(0).normalize();let hit=0;this.telegraph(.5);this.start({clip:'charge',dur:.95,free:1,sup:1,tick:(dt,a)=>{if(a.u<.45)this.vel.set(0,this.vel.y,0);else{this.vel.set(v.x*26,0,v.z*26);if(!hit&&this.pos.distanceTo(t.pos)<2.6){hit=1;t.hurt(this.dmg*1.2,this,{heavy:1,knock:9});G.fx.slash(this.c,this.yaw,this.color,3.4);}}}});}
      else this.moveTo(t.pos,S,2.6);break;}
     case'giant':{if(this.cd<=0){if(d<6.5){this.cd=rand(1.6,2.8);ATK[pick(['slam','stomp','sweep'])](this,G,t);}else if(d<32&&Math.random()<.02+dt){this.cd=rand(3,4.5);ATK.rocks(this,G,t);}else this.moveTo(t.pos,S,4);}else this.moveTo(t.pos,S,4.5);break;}
    }}
  lead(t,p,sp){const T=p.distanceTo(t.pos)/sp*.7;return t.c.addScaledVector(t.vel,T).sub(p).normalize();}
  dodgeProj(dt){if(this.ddT>0){this.ddT-=dt;return false;}for(const q of this.G.projs)if(q.src.team==='hero'&&!q.pierce){const v=this.c.sub(q.pos),L=v.length();if(L<7&&v.normalize().dot(q.dir)>.93){this.ddT=2.4;if(Math.random()<.4){const s=this.side;this.start({clip:'dash',dur:.35,free:1,tick:()=>this.vel.set(q.dir.z*s*15,Math.min(0,this.vel.y),-q.dir.x*s*15)});this.invT=.25;return true;}}}return false;}
}
export class Boss extends Enemy{
  constructor(G,id,pos){const D=BOSSES[id];const fake={...ENEMIES.commander};super(G,'commander',pos);this.type='boss';this.bid=id;this.D={...D,xp:350};this.name=D.name;this.title=D.title;this.color=D.color;this.scale=D.scale||1;this.poise=9;this.setRig(BOSS_LOOKS[D.look],BOSS_LOOKS[D.look].mats,'b_'+D.look,D.style);this.r=.45*this.H;const k=G.lvK;this.maxHp=this.hp=D.hp*k.bhp;this.dmg=D.dmg*k.dmg;this.speed=D.speed;this.stagMax=D.stag*k.bhp;this.stag=0;this.xp=350;this.aggro=true;this.ph=0;this.cd=2;this.hover=D.hover;if(G.cry&&id!=='zarvak')this.rig.u.uCry.value=.35;this.last='';}
  hurt(d,src,o={}){if(this.phT>0)return 0;const r=Actor.prototype.hurt.call(this,d,src,o);const n=this.D.ph.length;if(!this.dead&&this.ph<n-1&&this.hp<this.maxHp*(1-(this.ph+1)/n))this.nextPhase();return r;}
  die(src,o){if(this.D.flee){this.hp=1;this.phT=9;this.fled=true;this.G.onDeath(this,src,o);this.dead=true;this.deadT=0;return;}super.die(src,o);}
  nextPhase(){this.ph++;this.cancel();this.stunT=0;this.stag=0;this.phT=2.4;this.rage=1+this.ph*.14;const G=this.G;G.bossLine(this,this.D.lines[this.ph]);G.slowmo(.35,.8);this.start({clip:'roar',dur:2.2,sup:1,hold:false,ev:[[.2,()=>{G.sfx('roar',this.pos);G.area(this.pos,14,this.dmg*.4,this,{heavy:1,knock:16,launch:6});G.fx.blast(this.c,this.color,9,.7);G.fx.ring(this.pos,this.color,18,1);G.fx.shake=.9;for(let i=0;i<3;i++)G.spawnPickup('hp',this.pos.clone().add(V(rand(-9,9),0,rand(-9,9))));}]]});this.rig.u.uGlow.value=1+.5*this.ph;}
  brain(dt,t){const G=this.G,d=dist2(this.pos,t.pos)-t.r-this.r,S=this.speed*(this.rage||1)*(this.slowT>0?.5:1);this.yaw=dampAng(this.yaw,yawTo(this.pos,t.pos),5,dt);
    if(this.cd<=0){const L=this.D.ph[this.ph].filter(a=>a!==this.last&&ATK.ok(a,d,this,t,G));if(L.length){const a=pick(L);this.last=a;this.cd=rand(.7,1.6)/(this.rage||1);ATK[a](this,G,t);return;}}
    if(this.hover){const a=yawTo(t.pos,this.pos)+this.side*.35,R=9;this.moveTo(V(t.pos.x+Math.sin(a)*R,0,t.pos.z+Math.cos(a)*R),S,1);if(Math.random()<dt*.25)this.side*=-1;}
    else{const L=this.moveTo(t.pos,S,this.r+t.r+1.6);if(L>26&&this.ground&&Math.random()<dt)this.cd=0;}}
  update(dt){if(this.phT>0){this.phT-=dt;}super.update(dt);}
}
