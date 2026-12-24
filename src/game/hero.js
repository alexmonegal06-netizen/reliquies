import {firma,nucli} from './firma.js';
import {V,clamp,rand,fwd,yawTo,dist2,angDiff,dampAng,damp,TAU} from '../core/util.js';
import {Actor} from './actor.js';
import {HERO_LOOKS} from '../data/looks.js';
import {HEROES} from '../data/heroes.js';
import {SK,ULT,HEAVY,CONF,shoot} from './skills.js';
import {SKX,ULTX} from './spectacle.js';
import './skills2.js';
import {canFinish,finisher} from './style.js';
export const newCtl=()=>({mv:V(),mag:0,vy:0,atk:false,atkHeld:false,s:[false,false,false],ult:false,dodge:false,jump:false,jumpHeld:false,block:false});
export class Hero extends Actor{
  constructor(G,id,pos,sv){
    const D=HEROES[id],L=HERO_LOOKS[id==='ragnor'?'ragnor_h':id],up=sv.up||{},suit=HERO_LOOKS[id].suits[sv.suit||0]?.m||{};
    const lv=sv.lv||1,hp=D.hp*(1+.07*(lv-1))*(1+.08*(up.vit||0))*(G.relic('llavor')?1.15:1);
    super(G,{id,name:D.name,team:'hero',look:L,mats:{...L.mats,...suit},key:id+(id==='ragnor'?'_h':'')+'_'+(sv.suit||0),style:id==='ragnor'?'ragnor_h':id,pos,hp,speed:D.speed,poise:0,color:D.color,r:.4});
    this.d=D;this.lv=lv;this.uv=up;this.up=[up.s1||0,up.s2||0,up.s3||0];this.suit=suit;this.sk=sv.suit||0;this.base=D.base*(1+.06*(lv-1))*(1+.08*(up.str||0))*(G.relic('impuls')?1.1:1);
    this.cdm=(1-.06*(up.ene||0))*(G.relic('llindar')?.85:1);this.cds=[0,0,0];this.cdMax=D.s.map(s=>s[2]);this.ultC=0;this.dodges=2;this.dodgeT=0;this.combo=0;this.comboT=0;this.guard=0;this.blocking=false;this.charge=0;this.kin=0;this.conf=0;this.ammo=0;this.camo=0;this.absorb=0;this.starT=0;this.buffT=0;this.shield=0;this.beast=false;this.mag=0;this.runT=0;this.holdT=0;this.regenT=0;this.jumps=0;this.ctl=newCtl();this.accel=12;this.tapT=9;this.aiT=0;this.strafe=1;this.ctr=0;
    nucli(this,sv);if(id==='ragnor')this.setBeast(true,true);
  }
  setBeast(b,quiet){if(this.id!=='ragnor'||this.beast===b)return;this.beast=b;const L=HERO_LOOKS[b?'ragnor':'ragnor_h'];this.setRig(L,{...L.mats,...(b?this.suit:{})},b?'ragnor_'+this.sk:'ragnor_h_0',b?'ragnor':'ragnor_h');this.r=b?.75:.42;this.speed=b?7.4:8;
    if(!quiet){this.start({clip:b?'roar':'heroic',dur:b?.8:.4,sup:1,cancel:.7});this.G.fx.blast(this.c,this.color,b?5:2.5);this.G.fx.smoke(this.pos,'#5a4a44',10,4);this.G.sfx(b?'roar':'morph',this.pos);if(b)this.G.area(this.pos,5,this.D(1),this,{heavy:1,knock:9});}}
  D(m){let k=1;if(this.fcr){this.fcr=0;k*=3;}if(this.conf===0&&this.id==='nexar')k*=1.2;if(this.buffT>0)k*=1.3;if(this.starT>0)k*=1.5;if(this.ultT>0)k*=1.6;if(this.id==='ragnor'&&!this.beast)k*=.55;if(this!==this.G.hero)k*=.5*(1+.4*(this.G.mission?.dons?.germans||0));if(this.ctr>0)k*=1.6;return this.base*m*k*rand(.93,1.07);}
  S(i){return 1+.18*this.up[i];}
  crit(){if(this.camo>0){this.camo=0;this.ghost=0;this.G.say('Crític!',this,this.color);return 3;}return 1;}
  aimVec(){const G=this.G;if(this===G.hero&&!G.auto){const d=V();G.eng.cam.getWorldDirection(d);if(!this.fly){d.y=Math.max(d.y,-.12);}return d.normalize();}return fwd(this.yaw);}
  moveDir(){return this.mag>.2?this.ctl.mv.clone().setY(0).normalize():fwd(this.yaw);}
  hideW(s,t){const w=this.rig.wp[s];if(w){w.visible=false;this.wT=t;this.wS=s;}}
  showW(s){const w=this.rig?.wp[s];if(w)w.visible=true;}
  trail(){const G=this.G;if((this.trT=(this.trT||0)+1)%2)return;for(let i=0;i<2;i++)G.fx.spark(this.pos.clone().add(V(rand(-.2,.2),rand(.3,this.h*.9),rand(-.2,.2))),this.color,V(),.35,.3);}
  target(range=30){const G=this.G;let b=null,bs=1e9;const face=this.mag>.25?this.moveDir():this===G.hero&&!G.auto?this.aimVec().setY(0).normalize():fwd(this.yaw);
    for(const f of G.foes(this)){if(f.lock)continue;const q=f.pos.clone().sub(this.pos),d=Math.max(0,q.length()-f.r);if(d>range)continue;q.y=0;q.normalize();const a=q.dot(face);const s=d*(1.65-a)+(f.stat?3:0)-(f===this.tg?2.5:0);if(s<bs&&(a>-.2||d<6)){bs=s;b=f;}}return b;}
  lunge(t,max=6){if(!t){const d=this.moveDir();this.yaw=Math.atan2(d.x,d.z);this.vel.x+=d.x*7;this.vel.z+=d.z*7;return;}this.face(t);const q=t.pos.clone().sub(this.pos),dy=q.y+(t.fly?-.4:0);q.y=0;const g=q.length()-this.r-t.r-.7;if(g<max&&g>0){q.normalize();const v=Math.min(44,g*11);this.vel.x=q.x*v;this.vel.z=q.z*v;}else if(g<=0){this.vel.x*=.3;this.vel.z*=.3;}
    if(Math.abs(dy)>1&&Math.abs(dy)<7&&g<max){if(this.fly)this.vel.y=dy*6;else if(dy>0){this.vel.y=Math.min(15,Math.sqrt(2*24*(dy+.6)));this.ground=false;}}}
  light(){
    const G=this.G,D=this.d,t=this.tg=this.target(D.ranged||7);if(this===G.hero&&canFinish(this,t)){this.combo=0;finisher(this,t);return;}const near=t&&this.pos.distanceTo(t.pos)-t.r<3.6;
    let C=this.id==='ragnor'&&!this.beast?D.humanCombo:D.meleeCombo&&near?D.meleeCombo:D.combo;const n=Math.min(C.length,3+(this.uv.combo||0));if(this.comboT<=0||this.combo>=n)this.combo=0;const i=this.combo++,[clip,dur,at,dm,range,arc,o={}]=C[i],fast=this.conf===2&&this.id==='nexar'?.8:1;
    if(o.shot)this.face(t);else this.lunge(t,this.id==='vertex'||this.id==='noxar'?8:5.5);if(!t&&o.shot){const a=this.aimVec();this.yaw=Math.atan2(a.x,a.z);}
    const ctr=this.ctr>0;this.start({clip,dur:dur*fast,cancel:.72,mv:o.shot?.6:.15,sup:this.id==='ragnor'&&this.beast,grav:.25,ev:[[at,()=>{
      if(o.shot){shoot(this,G,o.shot,t,dm*(ctr?1.5:1));return;}
      if(!this.ground&&!this.fly)this.vel.y=Math.max(this.vel.y,o.rise||2.5);else if(o.rise&&t){this.vel.y=o.rise;this.ground=false;}
      const k=this.crit(),big=o.heavy||k>1||ctr;const r=G.cone(this,range*(this.H>1.3?1.15:1),arc,this.D(dm)*k,{...o,heavy:big?1:0,knock:o.knock||2.2,launch:(o.launch||0)*(1),st:ctr?60:undefined});
      if(/swing|claw|spin|slam/.test(clip))G.fx.slash(this.c.add(V(0,this.h*.1,0)),this.yaw,this.color,range*.8,clip==='slam'||clip==='upswing'?1.45:clip==='spinKick'?.15:clip.endsWith('L')?.45:-.45,.2);else if(r.length)G.fx.jab(clip==='kickR'?this.bone(15,-.05,.1):this.bone(clip.endsWith('L')?6:9,-.1),clip==='uppercut'?V(0,1,0).addScaledVector(fwd(this.yaw),.4).normalize():fwd(this.yaw),this.color,big?1.5:1);
      G.sfx(r.length?'swingHit':'whoosh',this.pos);if(o.ring||(this.ultT>0)){const p=this.hand(0,1.2,0);p.y=this.pos.y;G.fx.ring(p,this.color,range*1.3,.45);if(this.ground)G.fx.crack(p,this.color,range*.75);G.fx.shakeAt(p,.35);if(this.ultT>0)G.area(p,8,this.D(1.2),this,{heavy:1,launch:6,knock:9});if(this.id==='voltar')G.fx.thunder(p,this.color,18);}
      if(r.length){G.hitstop(big?.07:.035);if(r.some(f=>!f.stat))this.tg=r[0];}if(ctr){this.ctr=0;G.say('Contraatac!',this,'#fff2a8');}}]]});this.comboT=dur+.55;}
  skill(i){if(this.cds[i]>0||this.dead||this.stunT>0)return false;const t=this.tg=this.target(this.d.ranged?36:26);if(t&&i<2)this.face(t);this.cds[i]=this.cdMax[i]*(i===2&&this.cdMax[i]<4?1:this.cdm);if(!this.G.fast)SKX[this.id]?.[i]?.(this,this.G,t);SK[this.id][i](this,this.G,t);if(this.fir)this.G.after(.35,()=>{if(!this.dead&&!this.gone)firma(this,i,t&&!t.gone?t.pos:null);});return true;}
  ult(){if(this.ultC<100||this.dead)return false;this.ultC=0;const G=this.G;if(this===G.hero){G.goal('ult');if(!G.auto)G.ultShot(this);}const k=1+.15*(this.uv.ult||0);this.base*=k;const ut=this.target(40);if(!G.fast)ULTX[this.id]?.(this,G,ut);ULT[this.id](this,G,ut);if(this.fir)G.after(1.2,()=>{if(!this.gone)firma(this,'ult',ut&&!ut.gone?ut.pos:null);});G.after(6,()=>this.base/=k);return true;}
  dodge(){if(this.dodges<=0||this.stunT>0&&this.stunT>.5||this.dead||this.dodgeA>0)return;if(this.act?.free)return;this.cancel();this.stunT=0;if(this.fir)firma(this,'dodge');this.dodges--;if(this.dodgeT<=0)this.dodgeT=1.1;const d=this.moveDir(),v=this.fly?34:22;this.dodgeA=.24;this.invT=Math.max(this.invT,.3);const G=this.G,y=this.fly?this.ctl.vy*.6:0;this.yaw=Math.atan2(d.x,d.z);this.start({clip:this.id==='vertex'?'flip':'dash',dur:.3,cancel:.8,free:1,tick:()=>{this.vel.set(d.x*v,this.fly?y:Math.min(0,this.vel.y),d.z*v);this.trail();},end:()=>this.vel.multiplyScalar(.4)});G.sfx('dash',this.pos);}
  jump(){
    if(this.stunT>0||this.dead)return;const G=this.G,dbl=this.tapT<.3;this.tapT=0;
    if(this.fly){if(dbl){this.fly=false;}return;}
    if(this.climb){this.climb=false;const n=this.wallN;this.vel.set(n.x*9,11,n.z*9);this.climbCD=.4;G.sfx('jump',this.pos);return;}
    if(this.ground){this.vel.y=this.beast?15:this.id==='vertex'?13:11.5;this.ground=false;this.jumps=1;G.sfx('jump',this.pos);if(this.act&&!this.act.sup)this.cancel();return;}
    if(this.d.fly){this.fly=true;this.vel.y=6;G.sfx('fly',this.pos);G.fx.ring(this.pos,this.color,3,.4);return;}
    if(this.id==='vertex'&&this.trySwing())return;
    if(this.jumps<2){this.jumps=2;this.vel.y=11;this.an.play('flip',.45);G.sfx('jump',this.pos);G.fx.ring(this.pos,this.color,2,.3);}}
  trySwing(){const G=this.G,W=G.world,d=this.mag>.2?this.moveDir():this.aimVec().setY(0).normalize();let b=null,bs=1e9;const want=this.pos.clone().addScaledVector(d,15).add(V(0,15,0));
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const c of W.near(want.x+i*8,want.z+j*8)){if(c.y1<this.pos.y+7)continue;const x=clamp(this.pos.x+d.x*12,c.x0??c.x-c.r,c.x1??c.x+c.r),z=clamp(this.pos.z+d.z*12,c.z0??c.z-c.r,c.z1??c.z+c.r),y=Math.min(c.y1,this.pos.y+19);const s=want.distanceTo(V(x,y,z));if(s<bs){bs=s;b=V(x,y,z);}}
    if((!b||bs>26)&&W.open&&this.pos.y-W.height(this.pos.x,this.pos.z)<20)b=want.clone().add(V(0,3,0));else if(!b||bs>26)return false;this.sw={a:b,L:Math.max(7,b.distanceTo(this.c)*.92)};this.swS=this.swS?0:1;this.swE=G.fx.web(this.c,b);G.sfx('web',this.pos);this.jumps=1;this.cancel();return true;}
  endSwing(boost){if(!this.sw)return;this.sw=null;this.tiltUp=null;this.swE.off();if(boost){const v=Math.hypot(this.vel.x,this.vel.z);this.vel.y=Math.max(this.vel.y,4)+5;if(v<24){this.vel.x*=1.15;this.vel.z*=1.15;}this.trk=((this.trk||0)+1)%3;this.an.play(['twist','flip','layout'][this.trk],[.8,.6,.75][this.trk]);this.swCD=.12;}}
  onDeal(d,f,o){const G=this.G,own=this===G.hero;if(this.fir&&!o.src2&&!o.quiet&&++this.fN>=12){this.fN=0;firma(this,'hit',f?.pos);}if(!(this.act?.hold))this.ultC=Math.min(100,this.ultC+d/this.base*(own?.95:.45)*(G.relic('eco')?1.25:1)*(own?G.style.k:1)*(o.src2?.5:1));if(own){G.style.hit(this,o);G.link=Math.min(100,G.link+d/this.base*.6);G.comboN++;G.comboT=2.6;}if(this.id==='solara')this.charge=clamp(this.charge+.012);}
  hurt(d,src,o={}){const G=this.G;if(this.dead||G.freeze)return 0;
    if(this.dodgeA>.04&&this.invT>0&&src){if(!this.pd){this.pd=1;G.slowmo(.35,.7);G.say('Esquiva perfecta',this,'#bff7ff');if(this===G.hero){G.style.add(16);G.goal('dodge');}this.ultC=Math.min(100,this.ultC+7);this.ctr=1.4;G.sfx('time',this.pos);}return 0;}
    if(this.stance>0&&src){this.stance=0;this.cancel();this.invT=1;this.face(src);G.slowmo(.3,.5);G.say('Contratall!',this,this.color);G.sfx('parry',this.pos);if(this===G.hero)G.style.add(22);const d=fwd(this.yaw);this.start({clip:'swingR',dur:.4,cancel:.8,sup:1});G.fx.slash(this.c,this.yaw,'#fff',5,.1,.35);G.fx.slash(this.c,this.yaw,this.color,6,-.1,.4);G.cone(this,7,2.4,this.D(4*this.S(1)),{heavy:1,knock:9,stun:1});if(src.pos.distanceTo(this.pos)>7&&src.hurt)src.hurt(this.D(3*this.S(1)),this,{heavy:1,stun:1});return 0;}
    if(this.invT>0)return 0;
    if(this.blocking&&src&&!o.ub){const a=Math.abs(angDiff(this.yaw,yawTo(this.pos,o.at||src.pos)));if(a<1.5||this.id==='aegis'){if(this.guard<.24&&this.guard>=0){this.guard=-1;if(this===G.hero)G.goal('parry');G.sfx('parry',this.pos);G.fx.ringV(this.hand(0,.7,.7),fwd(this.yaw),'#fff6c0',2.4);G.slowmo(.3,.45);this.ctr=1.6;this.ultC=Math.min(100,this.ultC+9);G.say('Desviament!',this,'#fff2a8');if(this===G.hero)G.style.add(18);if(src.pos.distanceTo(this.pos)<6){if(src.stagMax)src.stag+=src.stagMax*.16;else{src.cancel();src.stunT=1.6;src.an?.play('stun',1.6,true);}}return 0;}
      d*=this.id==='aegis'?.06:.28;G.sfx('clank',this.pos);G.fx.hit(this.hand(0,.6,.65),this.color);o={...o,heavy:0,launch:0,stun:0,quiet:1};this.vel.x*=.5;if(d<1)return 0;}}
    if(this.absorb>0){this.charge=clamp(this.charge+d/60);G.fx.burst(this.c,this.color,8,3);this.ultC=Math.min(100,this.ultC+3);return 0;}
    if(this.shield>0){const a=Math.min(this.shield,d);this.shield-=a;d-=a;G.sfx('shield',this.pos);if(this.shield<=0)G.say('Escut trencat',this,'#ff8a7a');if(d<=0)return 0;}
    if(this.id==='noxar')this.kin=clamp(this.kin+d/70);if(this.id==='nexar'&&this.conf===1)d*=.6;if(this.id==='ragnor'&&this.beast)d*=.72;if(G.relic('vel'))d*=.88;d*=this===G.hero?1:.4;
    if(this.beast&&!o.launch&&(o.stun||0)<.8)o={...o,heavy:0};this.poise=this.beast?1:0;if(this.climb)this.climb=false;this.endSwing();this.regenT=5.5;
    if(d>=this.hp&&G.relic('instant')&&!G.usedInstant&&this===G.hero){G.usedInstant=true;this.hp=this.maxHp*.5;this.invT=3;G.say('L’Instant et torna',this,'#e8f6ff');G.fx.bubble(this.c,'#e8f6ff',3,1.5);G.slowmo(.2,1);G.sfx('time',this.pos);return 0;}
    const r=super.hurt(d,src,o);if(this===G.hero&&r>0){G.fx.shake=Math.max(G.fx.shake,Math.min(.6,d/60));G.ui?.hurt(d/this.maxHp);G.comboN=0;G.style.hurt();}return r;}
  update(dt){
    const G=this.G,c=this.ctl;this.mag=c.mag;
    if(this.dead){this.reviveT-=dt;this.want.set(0,0,0);this.baseUpdate(dt);if(this.reviveT<=0)this.revive(.4);return;}
    if(this.fT>0)this.fT-=dt;for(let i=0;i<3;i++)this.cds[i]=Math.max(0,this.cds[i]-dt);for(const k of['camo','absorb','starT','buffT','comboT','climbCD','dodgeA','ctr','swCD'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);
    if(!(this.dodgeA>0))this.pd=0;if(this.dodges<2){this.dodgeT-=dt;if(this.dodgeT<=0){this.dodges++;this.dodgeT=1.1;}}
    if(this.camo<=0&&this.ghost>.5)this.ghost=0;if(this.wT>0){this.wT-=dt;if(this.wT<=0)this.showW(this.wS);}
    if(this.shT>0){this.shT-=dt;if(this.shT<=0)this.shield=0;}
    if(this.ultT>0){this.ultT-=dt;G.fx.spark(this.c.add(V(rand(-1,1),rand(-1,1),rand(-1,1))),this.color,V(0,3,0),.6,.4);if(this.ultT<=0){this.scale=1;this.H=this.look.H;this.h=1.85*this.H;this.rig.grp.scale.setScalar(this.H);this.rig.u.uGlow.value=1;}}
    this.regenT-=dt;if(this.regenT<0)this.heal(this.maxHp*dt*(this.id==='ragnor'&&!this.beast?.09:.035));
    this.tapT+=dt;const can=this.canAct;
    // bloqueig
    const bl=c.block&&this.stunT<=0&&(!this.act||(this.act.cancel??1)<=this.act.u)&&!this.sw&&!this.climb;if(bl){if(!this.blocking){this.blocking=true;this.guard=0;this.cancel();this.an.play('block',1,true);this.tg=this.target(18);}else if(this.guard>=0)this.guard+=dt;if(this.tg&&!this.tg.dead)this.face(this.tg,.3);else if(this===G.hero&&!G.auto){const a=this.aimVec();this.yaw=dampAng(this.yaw,Math.atan2(a.x,a.z),10,dt);}}else if(this.blocking){this.blocking=false;if(!this.act)this.an.stop();}
    if(c.dodge)this.dodge();if(c.jump)this.jump();
    if(c.ult&&this.stunT<=0)this.ult();
    for(let i=0;i<3;i++)if(c.s[i]){if(can)this.skill(i);else this.buf=['s',i,.35];}
    if(c.atk){this.holdT=0;this.armed=true;if(can)this.light();else this.buf=['a',0,.3];}
    if(c.atkHeld&&this.armed){this.holdT+=dt;if(this.holdT>.36&&(can||this.act?.u>.55)&&this.stunT<=0){this.armed=false;this.cancel();this.tg=this.target(this.d.ranged?36:14);if(this.tg)this.face(this.tg);HEAVY[this.id](this,G,this.tg);this.comboT=0;}}else if(!c.atkHeld)this.armed=false;
    if(this.buf){this.buf[2]-=this.stunT>0?dt*.35:dt;if(this.buf[2]<0)this.buf=null;else if(this.canAct){const b=this.buf;this.buf=null;b[0]==='a'?this.light():this.skill(b[1]);}}
    // moviment
    this.runT=c.mag>.85&&!this.act?this.runT+=dt:0;let sp=this.speed*(this.runT>1?G.free?1.75:1.32:1)*(this.conf===2&&this.id==='nexar'?1.35:1)*(this.camo>0?1.2:1)*(this.slowT>0?.45:1)*(this.blocking?.35:1);
    if(this.fly)sp=(this.d.fly||14)*(this.runT>.8?1.45:.8)*(this.blocking?.5:1)*(this.slowT>0?.5:1);if(this.act&&!this.act.free)sp*=this.act.mv??.2;
    if(!this.act?.hold){this.want.copy(c.mv).multiplyScalar(sp);if(this.fly)this.want.y=c.vy*sp*.75;else this.want.y=0;}
    if(c.mag>.15&&!this.act&&!this.blocking&&this.stunT<=0)this.yaw=dampAng(this.yaw,Math.atan2(c.mv.x,c.mv.z),this.fly?7:14,dt);
    // paret i fil
    this.climbV=0;let st=null;
    if(this.id==='vertex'){
      if(this.climb){const n=this.wallN;this.noGrav=true;const into=-(c.mv.x*n.x+c.mv.z*n.z);this.climbV=into*7.5;this.vel.set(-n.x*3+c.mv.x*3,into*7.5,-n.z*3+c.mv.z*3);this.want.set(this.vel.x,0,this.vel.z);this.yaw=Math.atan2(-n.x,-n.z);st='climb';if(!this.wall||this.pos.y>=n.top-.3){this.climb=false;if(this.pos.y>=n.top-1){this.vel.set(-n.x*7,8,-n.z*7);this.climbCD=.3;}}if(this.ground&&into<0)this.climb=false;}
      else{this.noGrav=false;if(this.wall&&this.wall.top>this.pos.y+1.6&&c.mag>.5&&!(this.climbCD>0)&&!this.act&&!this.sw&&-(c.mv.x*this.wall.x+c.mv.z*this.wall.z)>.55*c.mag){this.climb=true;this.wallN=this.wall;this.ground=false;}}
      if(!this.ground&&!this.climb&&!this.sw&&c.jumpHeld&&this.vel.y<3&&!(this.swCD>0)&&!this.act&&this.airT>.25)this.trySwing();
      if(this.sw){if(!c.jumpHeld||this.ground||this.stunT>0){this.endSwing(!this.ground);}else{const a=this.sw.a;this.vel.y-=6*dt;const d=this.moveDir();this.vel.x+=d.x*20*dt;this.vel.z+=d.z*20*dt;const q=this.c.sub(a),L=q.length();q.divideScalar(L);if(L>this.sw.L){const vr=this.vel.dot(q);if(vr>0)this.vel.addScaledVector(q,-vr);this.pos.addScaledVector(q,-(L-this.sw.L)*Math.min(1,dt*10));}const v=this.vel.length();if(v>31)this.vel.multiplyScalar(31/v);this.want.set(this.vel.x,0,this.vel.z);this.yaw=Math.atan2(this.vel.x,this.vel.z);{const u=V().copy(a).sub(this.c).normalize();u.y=Math.max(u.y,.15);this.tiltUp=u.lerp(V(0,1,0),.18).normalize();this.swE.set(this.bone(this.swS?6:9,-.08),a);}st='swing';if(q.y>-.12&&(this.vel.x*q.x+this.vel.z*q.z)>0)this.endSwing(true);}}
    }
    const gy=this.fly;this.baseUpdate(dt);
    if(gy&&this.ground&&(c.vy<-.05||this.vel.y<=0)&&!this.act?.hold){this.fly=false;this.ground=true;}
    if(this.fly&&c.mag>.5&&Math.random()<.5)G.fx.spark(this.pos.clone().add(V(rand(-.2,.2),rand(0,.5),rand(-.2,.2))),this.color,V(),.45,.22);
    this.st=st;
  }
  get el(){return this.d.elem;}
  onLand(vy){this.jumps=0;if(vy<-19&&!this.dead){this.G.fx.ring(this.pos,this.color,3+this.H,.4);this.G.fx.smoke(this.pos,'#6a6470',6,3);this.G.sfx('land',this.pos);if(this.beast){this.G.fx.shakeAt(this.pos,.3);this.G.area(this.pos,4.5,this.D(.8),this,{heavy:1,knock:6});}if(!this.act)this.an.play('land',.35);}}
  revive(k){this.dead=false;this.hp=this.maxHp*k;this.an.stop();this.invT=2;this.stunT=0;this.G.fx.pillar(this.pos,this.color,1.2,7,.8);this.G.sfx('rally',this.pos);}
  // ---- IA d'aliat (i del mode automàtic de proves): omple els mateixos controls que el jugador ----
  think(dt,goal){
    const G=this.G,c=this.ctl;c.atk=c.dodge=c.jump=c.ult=false;c.s[0]=c.s[1]=c.s[2]=false;c.mag=0;c.mv.set(0,0,0);c.vy=0;c.jumpHeld=false;c.atkHeld=false;if(this.dead){return;}this.aiT-=dt;this.aiB=(this.aiB||0)-dt;if(this.aiB<=0)c.block=false;
    const lead=G.hero,own=this===lead,D=this.d;let t=this.ait;if(!t||t.dead||t.gone||t.lock||this.pos.distanceTo(t.pos)>46){t=null;let b=1e9;for(const f of G.foes(this)){if(f.lock||(f.stat&&!own&&Math.random()<.6))continue;const d=f.pos.distanceTo(this.pos)+(own?0:f.pos.distanceTo(lead.pos)*.6)+(f.stat?6:0);if(d<b&&d<(own?60:48)){b=d;t=f;}}this.ait=t;}
    if(goal&&t&&this.pos.distanceTo(t.pos)>26&&!t.stagMax)t=null;
    if(!own&&this.pos.distanceTo(lead.pos)>55){const a=rand(TAU);this.pos.copy(lead.pos).add(V(Math.cos(a)*4,1,Math.sin(a)*4));this.vel.set(0,0,0);G.fx.burst(this.c,this.color,12,5);this.ait=null;return;}
    let dest,stop=1.8;if(t){const rg=D.ranged&&this.hp>0,d=this.pos.distanceTo(t.pos)-t.r;stop=rg?rg*.42:this.r+1.2;dest=t.pos.clone();if(rg&&d<5&&!own)dest=this.pos.clone().multiplyScalar(2).sub(t.pos);
        if(this.aiT<=0&&!this.busy&&this.stunT<=0){this.aiT=rand(.12,.35)*(own?1:1.7);const S=this.cds;const many=G.foes(this).filter(f=>f.pos.distanceTo(this.pos)<11).length;
          if(this.ultC>=100&&(many>3||t.stagMax)&&(own||Math.random()<.2))c.ult=true;
          else if(this.id==='ragnor'&&!this.beast&&S[2]<=0)c.s[2]=true;
          else if(S[0]<=0&&d<22&&Math.random()<.5)c.s[0]=true;else if(S[1]<=0&&d<16&&Math.random()<.35)c.s[1]=true;
          else if(S[2]<=0&&this.id!=='ragnor'&&d<14&&Math.random()<.25&&(this.id!=='noxar'||this.kin>.35))c.s[2]=true;
          else if(d<(rg||3.8))c.atk=true;}
        if(G.threatOn(this)&&!this.thr){this.thr=1;G.after(.5,()=>this.thr=0);if(Math.random()<(own?.55:.4)){if(this.id==='aegis'){c.block=true;this.aiB=.6;}else c.dodge=true;}}}
    else if(goal){dest=goal;stop=1;}else if(!own){const i=G.team.indexOf(this),a=lead.yaw+Math.PI+(i%2?.7:-.7);dest=lead.pos.clone().add(V(Math.sin(a)*4,0,Math.cos(a)*4));stop=1.6;}
    if(dest){const q=dest.clone().sub(this.pos),dy=q.y;q.y=0;const L=q.length();if(L>stop){q.normalize();if(this.avT>0){this.avT-=dt;q.applyAxisAngle(V(0,1,0),this.avS*1.25);}else if(this.wall&&L>3&&(this.wall.x*q.x+this.wall.z*q.z)<-.3){this.avT=rand(.5,1.1);this.avS=Math.random()<.5?1:-1;if(this.ground&&Math.random()<.6)c.jump=true;}
          c.mv.copy(q);c.mag=clamp(L/3,.4,1);c.mv.multiplyScalar(c.mag);}
      else if(t&&D.ranged){c.mv.set(q.z,0,-q.x).normalize().multiplyScalar(this.strafe*.6);c.mag=.6;if(Math.random()<dt*.5)this.strafe*=-1;}
      if(D.fly){const hi=t?t.pos.y+(t.fly?0:.0)-this.pos.y:dy;if(!this.fly&&!this.act&&(hi>3.5||(L>22&&!t)||(this.avT>0&&L>12))){if(this.ground)c.jump=true;else if(this.vel.y<4)c.jump=true;}
        if(this.fly){c.vy=this.avT>0?.9:clamp((hi+(L>14&&!t?6:0))/4,-1,1);if(L<10&&hi<1&&this.pos.y-G.world.ground(this.pos.x,this.pos.z,this.pos.y)<2.5)c.vy=-1;}}
      else if(this.ground&&dy>2.5&&L<(this.id==='vertex'&&own?40:8)&&Math.random()<dt*3)c.jump=true;if(this.id==='vertex'&&own&&!t&&!this.ground){c.jumpHeld=dy>-2&&L>20;if(!this.sw&&this.jumps<2&&this.airT>.3)c.jump=true;}
      // desencallar
      this.stk=(this.stk||0)+dt;if(this.stk>2.5){if(this.lp&&L>5&&this.lp.distanceTo(this.pos)<2.2&&!this.act){this.vel.y=15;this.ground=false;this.avT=1;this.avS=Math.random()<.5?1:-1;}this.lp=this.pos.clone();this.stk=0;}}
  }
}
