// Rang d'estil i rematades: premien variar els cops i aprofitar els enemics trencats.
import {V,fwd,clamp,rand,yawTo} from '../core/util.js';
export const RANKS=[['',0,'#fff'],['D',14,'#9fb4d8'],['C',34,'#6fe0b0'],['B',60,'#5ac8ff'],['A',92,'#ffb84a'],['S',130,'#ff5a8a']];
export class Style{
  constructor(G){this.G=G;this.reset();}
  reset(){this.p=0;this.r=0;this.best=0;this.last=[];this.hold=0;this.cap=0;}
  key(h){const a=h.act;return a?.clip||'x';}
  hit(h,o){if(this.cap>=16)return;const k=this.key(h),n=this.last.indexOf(k),fresh=n<0;if(this.last[0]!==k){this.last.unshift(k);this.last.length=Math.min(5,this.last.length);}
    const v=(fresh?6.5:n===0?1.1:3)*(o.heavy?1.25:1);this.cap+=v;this.add(v);}
  add(v){this.p=clamp(this.p+v,0,155);this.hold=1.7;const r=this.rank();if(r>this.r){this.r=r;this.best=Math.max(this.best,r);if(r>=3&&!this.G.fast)this.G.audio.play('ok',.5);}else this.r=r;}
  rank(){let r=0;for(let i=1;i<RANKS.length;i++)if(this.p>=RANKS[i][1])r=i;return r;}
  hurt(){this.p*=.55;this.r=this.rank();}
  get k(){return 1+.09*this.r;}
  frac(){const a=RANKS[this.r][1],b=RANKS[this.r+1]?.[1]||155;return clamp((this.p-a)/(b-a));}
  up(dt){this.cap=Math.max(0,this.cap-dt*30);if(this.hold>0){this.hold-=dt;return;}this.p=Math.max(0,this.p-dt*(9+this.r*4));this.r=this.rank();}
}
export const canFinish=(h,t)=>!!(t&&t.stagMax&&!t.stat&&!t.dead&&t.stunT>.35&&!t.fin&&h.pos.distanceTo(t.pos)-t.r<5.5);
const MV=[['punchR','punchL','kickR','uppercut'],['swingR','swingL','upswing','slam'],['clawR','clawL','clawR','claw2'],['castR','castL','spinKick','cast2']];
const SET={voltar:1,noxar:2,ragnor:1,arcan:3,nexar:3,solara:0,aegis:0,vertex:0,hawker:0};
export function finisher(h,t){const G=h.G,M=MV[h.fin??SET[h.id]??0],T=1.55;t.fin=1;t.stunT=Math.max(t.stunT,T+.7);h.cancel();h.stunT=0;h.invT=Math.max(h.invT,T+.4);h.fly=h.fly&&t.fly;
  const d=V(h.pos.x-t.pos.x,0,h.pos.z-t.pos.z);if(d.lengthSq()<.01)d.copy(fwd(h.yaw)).negate();d.normalize();const q=t.pos.clone().addScaledVector(d,t.r+h.r+.75);q.y=t.fly?t.pos.y:h.pos.y;G.world.collide(q,h.r,h.h);G.fx.beam(h.c,q.clone().setY(q.y+1),h.color,.3,.2);h.pos.copy(q);h.vel.set(0,0,0);h.face(t);h.sync(0);
  G.say('Rematada!',t,'#ffe27a');if(h===G.hero)G.goal('fin');G.style.add(26);if(h===G.hero&&!G.auto){G.ultCam=1.45;G.ultSd=rand(-1,1)<0?-1:1;G.slowmo(.55,.5);}G.sfx('charge',h.pos);
  const blow=i=>()=>{if(t.dead||t.gone)return;h.face(t);if(i)h.an.play(M[i],i===3?.62:.3);const at=t.c.add(V(rand(-.3,.3),rand(-.4,.5),0)).addScaledVector(d,t.r*.7),go=()=>{if(t.dead||t.gone)return;const L=i===3;t.hurt(h.D(L?6.5:1.5),h,{heavy:1,at,knock:0,st:0});G.fx.slash(t.c,h.yaw,h.color,2.2+t.r,L?1.5:rand(-1,1));if(L){G.fx.explode(at,h.color,4.5);G.fx.ring(t.pos,h.color,11,.6);G.fx.shake=Math.max(G.fx.shake,.8);G.sfx('nova',at);G.hitstop(.11);G.area(t.pos,6,h.D(1.6),h,{heavy:1,knock:11,launch:7});for(let k=0;k<4;k++)G.spawnPickup(k%2?'en':'frag',t.c);}else G.hitstop(.045);};G.after(i===3?.26:.1,go);};
  h.start({clip:M[0],dur:T,cancel:2,sup:1,ev:[[0,blow(0)],[.18,blow(1)],[.36,blow(2)],[.58,blow(3)]]});}
