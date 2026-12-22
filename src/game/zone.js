// Cada regió es juga diferent: corrents d'aire, gel prim, campanes, tempestes de sorra, bolets que reboten i guèisers.
import * as THREE from 'three';
import {V,rand,pick,TAU,clamp} from '../core/util.js';
const UP=V(0,1,0);
export const TIP=[
 ['Nova Àgora','Dels carrers en surt aire calent. Posa’t damunt d’una reixa i t’enfilarà fins als terrats.'],
 ['Glacera','El gel prim no aguanta gaire. Cau-hi al damunt amb força i s’enfonsarà amb els enemics a sobre.'],
 ['Eldravar','Les campanes dels vells encara obeeixen. Colpeja’n una: cura l’equip i li dona força.'],
 ['Khesh','Quan arriba la tempesta de sorra no es veu res, però el vent destapa tresors. Esquiva els remolins.'],
 ['Thalyx','Els bolets petits reboten. Salta-hi i cau damunt dels enemics.'],
 ['Noctis','El terra es posa vermell abans d’esclatar. Fes-hi anar els enemics.']];
export class Zones{
  constructor(m){this.m=m;const G=this.G=m.G,W=this.W=G.world;this.t=0;this.st={k:0,t:rand(25,40),on:0};this.dev=[];this.gems=[];this.fall=null;
    const add=(g,mt,shadow)=>{const o=new THREE.Mesh(g,mt);o.castShadow=!!shadow;o.receiveShadow=true;W.g.add(o);W.disp.push(g);return o;},M=(c,o={})=>{const x=new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});W.disp.push(x);return x;},B=(c,k=1)=>{const x=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});W.disp.push(x);return x;};
    const gold=M('#c8923a',{metalness:.9,roughness:.32}),cap=M('#d8407a',{roughness:.45}),dot=B('#ffe0a0',1.4),stem=M('#d8c8e0'),hot=B('#ff4a12',1.6);
    for(const z of W.zn){if(z.i===3)continue;const d={...z,p:V(z.x,z.y,z.z),t:rand(0,6),cd:0,k:0};this.dev.push(d);
      if(z.i===1){const n=30,p=[0,0,0],ix=[],r=6;for(let q=1;q<=3;q++)for(let i=0;i<n;i++){const a=i/n*TAU,e=r*q/3*(q===3?.9+.14*Math.sin(i*2.7+z.x):1),x=Math.cos(a)*e,zz=Math.sin(a)*e;p.push(x,W.height(z.x+x,z.z+zz)-z.y+(q===3?.02:.1),zz);}p[1]=.1;for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(0,1+j,1+i);for(let q=0;q<2;q++){const a=1+q*n;ix.push(a+i,a+j,a+n+i,a+j,a+n+j,a+n+i);}}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();d.mt=M('#7fd0f4',{roughness:.06,metalness:.25,transparent:true,opacity:.82,emissive:'#0e4a78'});d.o=add(g,d.mt);d.o.position.copy(d.p);
        const c=[];for(let i=0;i<9;i++){let a=i/9*TAU+z.x,x=0,y=0;for(let s=0;s<5;s++){const u=x+Math.cos(a)*1.2,v=y+Math.sin(a)*1.2;c.push(x,W.height(z.x+x,z.z+y)-z.y+.14,y,u,W.height(z.x+u,z.z+v)-z.y+.14,v);x=u;y=v;a+=Math.sin(i*7+s*5)*.8;}}const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(c,3));d.cm=new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.25});W.disp.push(cg,d.cm);d.cr=new THREE.LineSegments(cg,d.cm);d.o.add(d.cr);}
      if(z.i===2){const pts=[[.1,1.5],[.45,1.45],[.62,1.1],[.7,.6],[.86,.2],[1.05,0],[.95,-.02]].map(([x,y])=>new THREE.Vector2(x,y));d.o=add(new THREE.LatheGeometry(pts,20).translate(0,-1.6,0),gold,1);gold.side=THREE.DoubleSide;d.o.position.set(z.x,z.y+4.2,z.z);d.o.rotation.y=z.ry||0;const c=add(new THREE.SphereGeometry(.2,8,6).translate(0,-1.65,0),gold);d.o.add(c);}
      if(z.i===4){d.o=new THREE.Group();d.o.position.copy(d.p);W.g.add(d.o);const s=add(new THREE.CylinderGeometry(.5,.7,.8,10).translate(0,.3,0),stem,1),c=add(new THREE.SphereGeometry(1.7,20,8,0,TAU,0,Math.PI/2).scale(1,.5,1).translate(0,.6,0),cap,1);d.o.add(s,c);for(let i=0;i<8;i++){const a=i*2.4,q=.4+i*.14,b=add(new THREE.SphereGeometry(.17,8,5).scale(1,.45,1),dot);b.position.set(Math.cos(a)*q,.6+.85*Math.sqrt(1-(q/1.7)**2),Math.sin(a)*q);d.o.add(b);}}
      if(z.i===5){d.o=add(new THREE.CircleGeometry(1.5,18).rotateX(-Math.PI/2),hot);d.o.position.copy(d.p).setY(z.y+.42);}
    }}
  // mal d'entorn: percentatge de vida, i molt menys als caps
  hit(e,k,o){const d=e.maxHp*(e.stagMax>300?k*.16:k);e.hurt(d,this.G.hero,{heavy:1,quiet:0,...o});}
  tip(i){const M=this.m.M,G=this.G;M.z||={};if(M.z[i])return;M.z[i]=1;G.save.store();G.after(4,()=>G.ui?.radio(...TIP[i],'#ffe27a',7));}
  up(dt){const G=this.G,h=G.hero,F=G.fx;this.t+=dt;if(this.tipR!==this.m.reg&&this.m.reg>=0){this.tipR=this.m.reg;this.tip(this.tipR);}
    if(this.fall){const a=this.fall;if(a.dead||a!==h)this.fall=null;else if(a.ground&&this.t-this.fallT>.35){this.fall=null;F.explode(a.pos.clone().add(V(0,.3,0)),'#ff7ad8',4.5);F.ring(a.pos,'#7affd8',9,.6);G.sfx('quake',a.pos);G.area(a.pos,6,a.base*2.4,a,{heavy:1,launch:7});}}
    for(const d of this.dev){const L=Math.hypot(d.x-h.pos.x,d.z-h.pos.z);d.cd-=dt;d.t+=dt;if(L>95){if(d.o&&d.i===5)d.w=0;continue;}this['r'+d.i](d,dt,L);}
    this.storm(dt);}
  near(d,r,y=2){const o=[];for(const e of this.G.enemies)if(!e.dead&&!e.gone&&Math.hypot(e.pos.x-d.x,e.pos.z-d.z)<r+e.r&&Math.abs(e.pos.y-d.y)<y)o.push(e);return o;}
  r0(d,dt,L){const G=this.G,h=G.hero;if(L<70&&Math.random()<dt*16)G.fx.spark(V(d.x+rand(-1.6,1.6),d.y+.2,d.z+rand(-1.6,1.6)),'#bfe9ff',V(0,rand(12,20),0),1.5,.2);
    d.lk=(d.lk||0)-dt;if(L<2.6&&!h.fly&&!h.dead&&!h.climb&&d.lk<0){const y=h.pos.y-d.y;if(y>d.h-5)d.lk=3;if(y>-.5&&y<d.h){if(h.ground){G.sfx('fly',h.pos);G.fx.ring(h.pos,'#bfe9ff',5,.5);h.an.play('flip',.7);}h.ground=false;h.jumps=0;h.vel.y+=(Math.min(19,6+(d.h-y)*1.4)-h.vel.y)*Math.min(1,dt*9);}}
    if(d.cd<0){const E=this.near(d,2.4).filter(e=>!e.fly&&e.stagMax<300);if(E.length){d.cd=6;G.fx.col(d.p,'#bfe9ff',2,14,.8);G.sfx('fly',d.p);for(const e of E)this.hit(e,.06,{launch:13,knock:2});}}}
  r1(d,dt,L){const G=this.G;if(d.off>0){d.off-=dt;if(d.off<=0){d.o.visible=true;d.k=0;}else return;}
    const E=this.near(d,5.6),H=G.team.filter(a=>!a.dead&&a.ground&&Math.hypot(a.pos.x-d.x,a.pos.z-d.z)<5.8&&Math.abs(a.pos.y-d.y)<1.5),h=G.hero,on=H.includes(h);
    if(E.length&&H.length)d.k+=dt*.09*(E.length+H.length);else d.k=Math.max(0,d.k-dt*.08);if(on&&d.air<-10)d.k+=.65;if(on&&h.act&&E.length)d.k+=dt*.22;d.air=h.ground?0:h.vel.y;
    if(d.k>.45&&d.s!==1){d.s=1;G.sfx('clank',d.p);}else if(d.k<.4)d.s=0;const k=clamp(d.k);d.cm.opacity=.2+.8*k;d.mt.emissive.setRGB(.05+.4*k,.3+.45*k,.5+.4*k);
    if(d.k>=1){d.off=16;d.o.visible=false;d.s=0;G.sfx('break',d.p);G.fx.shakeAt(d.p,.4);G.fx.burst(d.p,'#d8f4ff',60,10,.9,.4,-12);G.fx.ring(d.p,'#9fe8ff',11,.7);G.fx.blast(d.p,'#9fe8ff',5,.5);G.fx.smoke(d.p,'#d8f0ff',8,5,1.4,2);
      for(const e of E){this.hit(e,.24,{knock:0,elem:'gel'});if(!e.dead&&e.stagMax<300){e.stunT=Math.max(e.stunT,2.6);e.slowT=5;}}for(const a of H){a.hurt(a.maxHp*.03,null,{quiet:1});a.slowT=.8;}}}
  r2(d,dt,L){const G=this.G,h=G.hero;d.sw=(d.sw||0)*Math.exp(-dt*.7);d.o.rotation.z=Math.sin(d.t*5)*d.sw*.55;if(d.cd>0)return;if(L<50&&Math.random()<dt*4)G.fx.embers(V(d.x,d.y+2.6,d.z),'#ffe27a',1,1,1,1.4);
    if(L<3.6&&Math.abs(h.pos.y-d.y)<4&&(h.act||h.dodgeT>0)){d.cd=38;d.sw=1;d.t=0;G.sfx('rally',d.p);G.sfx('gold2',d.p);const c=V(d.x,d.y+3,d.z);for(let i=0;i<3;i++)G.after(i*.18,()=>G.fx.ring(d.p,'#ffe27a',10+i*5,.9));G.fx.rays?.(c,'#ffe27a',6,1);G.fx.col(d.p,'#ffe27a',2.4,18,1.2);
      for(const a of G.team)if(!a.dead){a.heal(a.maxHp*.22);a.buffT=Math.max(a.buffT,14);G.fx.pillar(a.pos,'#ffe27a',1,6,.8);}for(const e of this.near(d,14,8))this.hit(e,.08,{launch:e.stagMax>300?0:8,knock:8});G.say('Benedicció dels vells',h,'#ffe27a');}}
  r4(d,dt,L){const G=this.G,h=G.hero;d.q=(d.q||0)*Math.exp(-dt*5);const w=d.q*Math.cos(d.t*22);d.o.scale.set(1+w*.35,1-w*.55,1+w*.35);
    const go=(a,p)=>{d.q=1;d.t=0;a.vel.y=p;a.ground=false;a.pos.y+=.1;G.fx.ring(d.p,'#ff7ad8',5,.5);G.fx.burst(V(d.x,d.y+1.4,d.z),'#7affd8',18,6);G.sfx('fly',d.p);};
    if(L<2&&!h.fly&&!h.dead&&h.vel.y<=.5&&h.pos.y-d.y<1.9&&h.pos.y-d.y>-.6&&(h.ground||h.pos.y-d.y<1.5)){go(h,24);h.jumps=0;h.an.play('flip',.7);this.fall=h;this.fallT=this.t;}
    if(d.cd<0){const E=this.near(d,1.9).filter(e=>!e.fly&&e.stagMax<300);if(E.length){d.cd=3;for(const e of E){this.hit(e,.07,{launch:15,knock:3});}go(E[0],Math.max(E[0].vel.y,12));}}}
  r5(d,dt,L){const G=this.G;if(!d.w){if(d.cd<0&&L<70){d.w=1.5;G.fx.warn(V(d.x,d.y+.1,d.z),3.6,1.5,'#ff5a1a');}else if(Math.random()<dt*3)G.fx.embers(V(d.x,d.y+.4,d.z),'#ff8a3a',.8,1,2.4,1.2);return;}
    d.w-=dt;if(Math.random()<dt*20)G.fx.embers(d.p,'#ff8a3a',2.6,1,5,.8);if(d.w>0)return;d.w=0;d.cd=rand(5,9);G.sfx('quake',d.p);G.fx.col(d.p,'#ff6a1a',2.6,20,1);G.fx.blast(V(d.x,d.y+1,d.z),'#ff8a3a',5,.5);G.fx.burst(d.p,'#ffb04a',34,15,1.2,.34,-16,UP);G.fx.smoke(V(d.x,d.y+3,d.z),'#3a2a2a',6,3,1.6,2);
    for(const e of this.near(d,3.6,5))this.hit(e,.22,{launch:e.stagMax>300?0:12,knock:4,elem:'foc'});for(const a of G.team)if(!a.dead&&!a.fly&&Math.hypot(a.pos.x-d.x,a.pos.z-d.z)<3.6&&Math.abs(a.pos.y-d.y)<3){if(a.invT<=0)a.hurt(a.maxHp*.05,null,{quiet:1});a.vel.y=20;a.ground=false;a.jumps=0;}}
  // la tempesta de Khesh: poca vista, remolins que ho aixequen tot i tresors al descobert
  storm(dt){const G=this.G,h=G.hero,S=this.st,F=G.scene.fog,inK=this.m.reg===3;this.f0||=[F.near,F.far];S.t-=dt;const race=this.m.A&&this.m.s?.k==='race';
    if(!S.on&&S.t<0&&inK&&!race&&!G.cine){S.on=1;S.t=22;G.ui?.banner('Tempesta de sorra','El vent destapa tresors','#ffb85a','#ffb85a');G.sfx('thunder',h.pos);G.sfx('charge',h.pos);S.tw=[];for(let i=0;i<3;i++){const a=rand(TAU),r=rand(16,30);S.tw.push({p:V(h.pos.x+Math.cos(a)*r,0,h.pos.z+Math.sin(a)*r),a:rand(TAU),cd:0});}for(let i=0;i<4;i++){const p=this.m.spot(10,34);if(p)this.gems.push({p:p.setY(p.y+.5),t:40,e:G.fx.orb(p,'#ffd86a',.42)});}}
    else if(S.on&&(S.t<0||!inK)){S.on=0;S.t=rand(55,80);}
    S.k+=((S.on?1:0)-S.k)*Math.min(1,dt*.9);F.near=this.f0[0]*(1-S.k)+6*S.k;F.far=this.f0[1]*(1-S.k)+78*S.k;
    if(S.on){for(let i=0;i<3;i++)if(Math.random()<dt*30*G.fx.mult){const p=V(h.pos.x+rand(-18,18),h.pos.y+rand(0,7),h.pos.z+rand(-18,18));G.fx.spark(p,'#ffc88a',V(17,rand(-1,1),6),.8,.16);}
      for(const w of S.tw){w.a+=rand(-1,1)*dt*2;const to=Math.atan2(h.pos.z-w.p.z,h.pos.x-w.p.x);if(w.p.distanceTo(h.pos)>34)w.a=to;w.p.x+=Math.cos(w.a)*6*dt;w.p.z+=Math.sin(w.a)*6*dt;w.p.y=this.W.height(w.p.x,w.p.z);w.cd-=dt;w.s=(w.s||0)+dt*9;for(let k=0;k<2;k++)if(Math.random()<dt*45){const y=rand(0,11),r=.7+y*.26,a=w.s+y;G.fx.spark(V(w.p.x+Math.cos(a)*r,w.p.y+y,w.p.z+Math.sin(a)*r),'#ffc07a',V(-Math.sin(a)*9,2,Math.cos(a)*9),.45,.42);}if(Math.random()<dt*5)G.fx.smoke(V(w.p.x,w.p.y+rand(1,8),w.p.z),'#b98a5a',1,2,.9,2.6);
        if(w.cd<0){let n=0;for(const e of G.enemies)if(!e.dead&&!e.fly&&e.stagMax<300&&Math.hypot(e.pos.x-w.p.x,e.pos.z-w.p.z)<3){n=1;this.hit(e,.12,{launch:15,knock:6});}if(!h.fly&&!h.dead&&Math.hypot(h.pos.x-w.p.x,h.pos.z-w.p.z)<2.6&&h.pos.y-w.p.y<4){n=1;h.vel.y=19;h.ground=false;h.jumps=0;G.sfx('fly',h.pos);}if(n)w.cd=1.6;}}}
    for(let i=this.gems.length-1;i>=0;i--){const g=this.gems[i];g.t-=dt;if(Math.random()<dt*7)G.fx.spark(g.p,'#ffd86a',V(rand(-.4,.4),rand(5,9),rand(-.4,.4)),1.1,.24);const got=!h.dead&&g.p.distanceTo(h.c)<2.5;if(got){const f=25;G.save.d.frag+=f;G.sfx('gold',g.p);G.fx.burst(g.p,'#ffd86a',26,7);G.ui?.explore?.(0,`Tresor de la sorra · +${f} ◆`);}if(got||g.t<0){G.fx.kill(g.e);g.e.t=1e9;g.e.life=0;this.gems.splice(i,1);}}}
}
