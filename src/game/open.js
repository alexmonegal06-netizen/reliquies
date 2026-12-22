// Món obert: exploració lliure, activitats, alertes, espurnes, cofres i regions. Aprofita el motor d'etapes de Mission.
import * as THREE from 'three';
import {V,rand,pick,dist2,TAU,clamp,damp,yawTo} from '../core/util.js';
import {Mission} from './mission.js';
import {WORLD,ACTS,KIND,EV,PER} from '../data/open.js';
import {REG,regionAt,LAVA} from '../world/open.js';
import {Zones} from './zone.js';
import {today,errant,streakK} from './daily.js';
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_c=new THREE.Color(),UP=V(0,1,0);
export const mon=D=>D.mon;
export const actOpen=(D,a)=>{const M=D.mon;if(a.kind==='cap'){const L=ACTS.filter(x=>x.r===a.r&&x.kind!=='cap'&&x.kind!=='final');return L.filter(x=>M.a[x.id]).length>=3;}if(a.kind==='final')return ACTS.filter(x=>x.kind==='cap').every(x=>M.a[x.id]);return true;};
export const regPct=(D,i)=>{const M=D.mon,L=ACTS.filter(a=>a.r===i&&a.kind!=='final');let n=0,t=0;for(const a of L){const w=KIND[a.kind].pt;t+=w;if(M.a[a.id])n+=w;}for(let k=0;k<8;k++){t++;if(M.s[i*8+k])n++;}for(let k=0;k<3;k++){t+=2;if(M.c[i*3+k])n+=2;}return Math.floor(n/t*100);};
export class Open extends Mission{
  constructor(G,def,opt){super(G,def,opt);this.base=def;this.A=null;this.evT=rand(35,55);this.paT=6;this.reg=-1;this.stand=0;this.cur=null;this.track=null;this.got=0;}
  pt(i){return this.A?.P?this.A.P[i]:this.G.world.pts[i];}
  get M(){return this.G.save.d.mon;}
  begin(){const G=this.G,W=G.world,M=this.M;const mk=(geo,mat,L,done)=>{const m=new THREE.InstancedMesh(geo,mat,L.length);m.frustumCulled=false;W.g.add(m);W.disp.push(geo);L.forEach((p,i)=>{m.setMatrixAt(i,_m.compose(p,_q.identity(),V(1,1,1).multiplyScalar(done[i]?0:1)));});return m;};
    this.sm=mk(new THREE.OctahedronGeometry(.34).scale(1,1.5,1),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd86a').multiplyScalar(1.9)}),W.sparks,M.s);
    const cg=new THREE.BoxGeometry(1.5,.95,1).translate(0,.48,0),cm=new THREE.MeshStandardMaterial({color:'#d9a548',metalness:.9,roughness:.3,emissive:'#7a3aff',emissiveIntensity:.35});this.cm=mk(cg,cm,W.chests,M.c);this.lm=mk(new THREE.CylinderGeometry(.55,.55,1.56,14,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateY(0).translate(0,.95,0),new THREE.MeshStandardMaterial({color:'#3a2f5a',metalness:.6,roughness:.35,emissive:'#c98aff',emissiveIntensity:.5}),W.chests,M.c);this.cm.castShadow=true;
    this.flags=[];this.refresh();const fin=()=>{this.region(true);G.ui?.objective('Explora la Confluència');if(!M.seen){M.seen=1;G.save.store();G.ui?.radio('Aegis','Un pas cada cop. Aquella llum vermella al nord és una torre: enderroca-la i veurem on som.','#5affa0');}};
    if(this.base.pre&&!this.opt.noCine&&!M.seen)G.playCine(this.base.pre,fin);else fin();}
  chron(){}
  // balises de les activitats
  refresh(){const G=this.G,W=G.world;for(const f of this.flags)for(const e of[f.m])if(e){G.fx.kill(e);e.t=1e9;e.life=0;}const dy=today();if(this.M.ed!==dy){this.M.ed=dy;delete this.M.a.errant;}if(!this.er||this.erD!==dy){this.er=errant(dy);this.erD=dy;}this.flags=[...ACTS,this.er].map(a=>{const p=W.pts[a.p],o=actOpen(G.save.d,a),d=!!this.M.a[a.id],k=KIND[a.kind];return{a,p,o,d,m:o&&this.A?.def!==a?G.fx.marker(V(p.x,p.y-.4,p.z),d?'#6a7a9a':k.c,d?.5:1.3,d?6:a.kind==='cap'||a.kind==='final'||a.kind==='errant'?90:46):null};});this.next();}
  next(){const h=this.G.hero,M=this.M;if(this.track&&this.track.a&&!M.a[this.track.a.id]&&actOpen(this.G.save.d,this.track.a))return;const at=h?h.pos:this.G.world.start;this.track=this.flags.filter(f=>f.o&&!f.d&&f.a.kind!=='errant').sort((x,y)=>x.p.distanceTo(at)-y.p.distanceTo(at)-(x.a.kind==='torre'?0:0))[0]||null;}
  goal(){if(this.A)return super.goal();if(this.ev&&this.ev.P)return this.ev.P[0];return this.track?.p||null;}
  // punts d'exploració → relíquies adormides
  points(n,why){const G=this.G,M=this.M;const a=Math.floor(M.p/PER);M.p+=n;const b=Math.floor(M.p/PER);G.ui?.explore?.(n,why);if(b>a){G.save.d.rq+=b-a;G.after(.9,()=>{G.ui?.banner('Relíquia adormida!','T’espera al menú per obrir-la','#ffc040','#ffc040');G.sfx('gold2');G.fx.pillar(G.hero.pos,'#ffc040',2.4,16,1.2);});}
    M.mil||={};for(let i=0;i<6;i++){const q=regPct(G.save.d,i);for(const k of[50,100])if(q>=k&&!M.mil[i+'.'+k]){M.mil[i+'.'+k]=1;this.gift(`${REG[i].name} al ${k} %`);}}G.save.store();}
  gift(why){const G=this.G;G.save.d.rq++;G.save.store();G.after(2.6,()=>{G.ui?.banner('Relíquia adormida!',why,'#ffc040','#ffc040');G.sfx('gold2');G.fx.pillar(G.hero.pos,'#ffc040',2.4,16,1.2);});}
  region(first){const G=this.G,h=G.hero,i=regionAt(h.pos.x,h.pos.z);if(i===this.reg&&!first)return;this.reg=i;const R=REG[i],M=this.M;G.audio.root=R.root;this.level(i);G.ui?.region?.(R,regPct(G.save.d,i),!M.r[i]);if(!M.r[i]){M.r[i]=1;this.points(1,'Regió descoberta');}
    this.air=[null,'#dfeefa','#ffe9c0','#ffb878','#4ab8a8','#a04030'][i];this.airK=[0,.45,.12,.42,.5,.6][i];G.world.amb=[null,{n:26,c:'#ffffff',vy:-1.8,s:.13,wx:2.5},{n:9,c:'#ffe9a0',vy:.4,s:.11},{n:20,c:'#ffd8a0',vy:.1,s:.1,wx:6,y1:6},{n:22,c:'#7affd8',vy:.5,s:.16,y1:9},{n:24,c:'#ff8a3a',vy:1.5,s:.13}][i]||{n:0,c:'#fff',vy:0,s:.1};}
  level(i,k=1){const G=this.G,o=G.save.d.opt.diff,T=G.team,avg=T.reduce((a,h)=>a+h.lv,0)/(T.length||1),L=Math.max(1,avg*[.8,.86,.9,.94,.98,1.04][i]);const n=[.62,.62,.84,1,1.12][T.length]||1;G.lvK={hp:(1+.075*(L-1))*[.75,1,1.25][o]*1.4,dmg:(.72+.062*(L-1))*[.6,1,1.5][o]*(T.length<2?.72:1),bhp:(1+.075*(L-1))*[.75,1,1.2][o]*n*1.35*k};}
  startAct(a){const G=this.G;this.clearFoes();this.A={def:a,P:a.P};this.def=a;this.i=-1;this.kos=0;this.xp=0;this.t=0;this.maxCombo=0;this.stand=0;const c=this.pt(a.P?0:0),p=a.P?a.P[0]:G.world.pts[a.p];this.cx=p.x;this.cz=p.z;this.wAt=p;this.level(a.r);for(const f of this.flags)if(f.m){G.fx.kill(f.m);f.m.t=1e9;f.m.life=0;f.m=null;}
    G.ui?.banner(a.title,KIND[a.kind].n,KIND[a.kind].c,KIND[a.kind].c);G.sfx('rally');this.nextStage();}
  endAct(){this.clear();for(const n of this.nodes||[])for(const e of[n.e,n.m])if(e){e.t=1e9;e.life=0;}for(const s of this.G.structs)s.remove?.();this.G.structs=[];this.A=null;this.ev=null;this.def=this.base;this.s=null;this.nodes=null;this.core=null;this.b=null;this.wait=0;this.started=false;this.prog='';this.q=[];this.G.stage=null;this.G.ui?.boss(null);this.G.ui?.objective('Explora la Confluència');this.level(this.reg);}
  win(){const G=this.G,S=G.save,a=this.A.def,K=KIND[a.kind],M=this.M,first=!a.P&&!M.a[a.id];const stars=1+(this.kos===0?1:0)+(this.maxCombo>=25?1:0),t=this.t,avg=G.team.reduce((x,h)=>x+h.lv,0)/G.team.length;
    const xp=Math.round((130+avg*36+this.xp)*K.xp*(first||a.P?1:.5)*streakK(M.st||0)),fr=Math.round((a.P?35:first?70:25)*K.xp*streakK(M.st||0));M.st=(M.st||0)+1;S.d.frag+=fr;const ups=[];for(const id of S.d.unlocked){const inT=G.team.some(h=>h.id===id),u=S.addXp(id,xp*(inT?1:.6));if(u&&inT)ups.push(id);}
    if(!a.P)M.a[a.id]=Math.max(M.a[a.id]||0,stars);if(a.P)M.ev++;G.goal('act');if(a.kind==='cursa')G.goal('race');const c=G.hero.pos.clone();G.fx.pillar(c,K.c,2.4,18,1.2);G.fx.ring(c,K.c,14,1);G.sfx('win');this.endAct();
    G.ui?.done?.({title:a.title,kind:K,stars:a.P?0:stars,xp,fr,ups,t,st:M.st,next:Math.round((streakK(M.st)-1)*100)});if(first&&a.kind==='errant')this.gift('Botí del cap errant');if(first||a.P)this.points(a.P?1:K.pt,K.n);for(const h of G.team)if(!h.dead)h.heal(h.maxHp*.5);
    if(ups.length)for(const h of G.team)if(ups.includes(h.id)){h.lv=S.d.heroes[h.id].lv;G.say('Puja de nivell!',h,'#ffe27a');G.fx.pillar(h.pos,'#ffe27a',1.3,10,1);}
    if(first&&a.kind==='torre')G.after(1.6,()=>G.ui?.radio('Mapa','Regió revelada. Ara pots viatjar fins aquí des del mapa.',REG[a.r].c));
    if(first&&a.kind==='cap')G.after(1.6,()=>{G.ui?.banner(REG[a.r].name+' és lliure','Regió recuperada',REG[a.r].c,'#fff');G.sfx('nova');G.fx.col(c,REG[a.r].c,4,60,2.5);});
    if(first&&a.kind==='final')G.after(1.6,()=>{G.ui?.banner('La Confluència respira','Sis mons, un sol cel','#fff','#ffd86a');G.ui?.radio('Solara','Ho sentiu? Tornen a bategar. Tots sis. Alhora.','#ffb040',7);});
    this.evT=rand(45,80);this.paT=9;this.refresh();S.store();}
  fail(why){const G=this.G;if(this.dn)return;if(!why.startsWith('Tot')){const a=this.A?.def;this.clearFoes();this.endAct();this.refresh();G.ui?.banner(why,a?a.title+' · Torna-hi quan vulguis':'','#ff8a7a','#ff8a7a');G.sfx('lose');return;}
    this.dn=1;const had=this.M.st||0;this.M.st=0;G.save.store();G.audio.music('sad');G.after(1.5,()=>{const L=this.towers(),p=L.sort((x,y)=>x.distanceTo(G.hero.pos)-y.distanceTo(G.hero.pos))[0];const a=this.A?.def;this.clearFoes();if(this.A)this.endAct();this.refresh();this.travel(p);for(const h of G.team){h.dead=true;h.revive(1);h.hp=h.maxHp;h.invT=3;}this.dn=0;G.ui?.banner('L’equip es recupera',had>1?`Ratxa de ${had} acabada`:a?a.title+' t’espera':'Torre més propera','#ffe27a','#ffe27a');});}
  towers(){const W=this.G.world;return[W.start.clone().setY(W.ground(W.start.x,W.start.z,9)),...ACTS.filter(a=>a.kind==='torre'&&this.M.a[a.id]).map(a=>W.pts[a.p])];}
  travel(p){const G=this.G;G.team.forEach((h,i)=>{h.endSwing?.();h.climb=false;h.fly=false;h.cancel();h.vel.set(0,0,0);h.pos.set(p.x+(i?(i%2?2.4:-2.4):0),0,p.z-(i?2:0));h.pos.y=G.world.ground(h.pos.x,h.pos.z,p.y+6);h.sync(0);G.fx.pillar(h.pos,h.color,1.2,9,.8);});G.camF.copy(G.hero.c);G.sfx('warp',p);G.flash('#cfe8ff',.5);this.clearFoes();this.paT=5;if(this.ev)this.dropEv();}
  retry(){const G=this.G;const a=this.A?.def;if(this.A){this.clearFoes();this.endAct();}this.refresh();const p=a?(a.P?a.P[0]:G.world.pts[a.p]):this.towers()[0];this.travel(p);G.state='play';G.input.on=true;}
  clearFoes(){const G=this.G;for(const e of G.enemies)e.remove();G.enemies=[];G.boss=null;}
  // ---- exploració ----
  spot(r0,r1){const G=this.G,W=G.world,h=G.hero;for(let t=0;t<30;t++){const a=G.camYaw+rand(-1.5,1.5),r=rand(r0,r1),x=h.pos.x+Math.sin(a)*r,z=h.pos.z+Math.cos(a)*r,y=W.height(x,z);if(Math.hypot(x,z)>W.R-24||y<-.4||W.ground(x,z,90)>y+1.2||LAVA.some(p=>Math.hypot(x-p[0],z-p[1])<p[2]+8)||this.flags.some(f=>dist2(f.p,{x,z})<24))continue;return V(x,y,z);}return null;}
  patrol(){const G=this.G,p=this.spot(38,58);if(!p)return;const w=pick(REG[this.reg].foe);for(const[k,n]of Object.entries(w))for(let i=0;i<n;i++)G.spawn(k,p.clone().add(V(rand(-5,5),2,rand(-5,5))),false);}
  alert(){const G=this.G,p=this.spot(48,75);if(!p)return;const e=pick(EV.filter(x=>x!==this.le));this.le=e;const a={id:'ev',k:'open',kind:'alerta',r:this.reg,title:e.t,sum:e.s,st:e.st,P:[p]};this.ev={P:[p],a,t:80,m:G.fx.marker(V(p.x,p.y-.4,p.z),'#ff7ad8',2,80)};G.fx.col(p,'#ff7ad8',2,40,1.6);G.fx.explode(p.clone().add(V(0,1,0)),'#ff7ad8',6);G.sfx('nova',p);G.ui?.radio(e.t,e.s,'#ff7ad8');}
  dropEv(){const e=this.ev;if(e?.m){this.G.fx.kill(e.m);e.m.t=1e9;e.m.life=0;}this.ev=null;this.evT=rand(60,100);}
  spin(dt){const G=this.G,W=G.world,h=G.hero,M=this.M;this.sp=(this.sp||0)+dt;_q.setFromAxisAngle(UP,this.sp*1.8);let ch=0;for(let i=0;i<W.sparks.length;i++){if(M.s[i])continue;const p=W.sparks[i],d=p.distanceTo(h.c);if(d>70)continue;if(d<2.3&&!h.dead){M.s[i]=1;this.sm.setMatrixAt(i,_m.makeScale(0,0,0));ch=1;G.sfx('gold',p);G.fx.burst(p,'#ffd86a',26,7);G.fx.ringV(p,V(0,0,1),'#ffd86a',3,.5);G.save.d.frag+=12;const n=W.sparks.filter((_,k)=>M.s[k]).length;G.goal('spark');this.points(1,`Espurna ${n}/${W.sparks.length}`);continue;}this.sm.setMatrixAt(i,_m.compose(V(p.x,p.y+Math.sin(this.sp*2+i)*.2,p.z),_q,V(1,1,1)));ch=1;}if(ch)this.sm.instanceMatrix.needsUpdate=true;
    for(let i=0;i<W.chests.length;i++){if(M.c[i])continue;const p=W.chests[i],d=p.distanceTo(h.pos);if(d<60&&Math.random()<dt*3)G.fx.embers(p,'#c98aff',1,1,2.6,1.8);if(d<2.8&&!h.dead){M.c[i]=1;for(const m of[this.cm,this.lm]){m.setMatrixAt(i,_m.makeScale(0,0,0));m.instanceMatrix.needsUpdate=true;}G.sfx('gold2',p);G.fx.explode(p.clone().add(V(0,1,0)),'#c98aff',4);G.fx.rays?.(p.clone().add(V(0,1,0)),'#ffd86a',4,1);for(let k=0;k<6;k++)G.spawnPickup(k<4?'frag':k<5?'hp':'en',p.clone().add(V(0,1,0)));const f=60+10*(Math.random()*7|0);G.save.d.frag+=f;G.goal('chest');this.points(2,`Cofre · +${f} ◆`);}}}
  update(dt){const G=this.G,W=G.world,h=G.hero;G.free=!this.A&&!G.enemies.some(e=>!e.dead&&e.aggro);this.spin(dt);this.rT=(this.rT||0)-dt;if(this.rT<=0){this.rT=.5;this.region();}this.zn||=new Zones(this);if(!G.cine)this.zn.up(dt);
    // aire de cada regió: la boira i la llum canvien a poc a poc
    const F=G.scene.fog;this.fog0||=F.color.clone();_c.copy(this.fog0);if(this.air)_c.lerp(new THREE.Color(this.air),Math.min(1,this.airK+(this.zn.st.k||0)*.5));F.color.lerp(_c,Math.min(1,dt*.8));
    for(const a of G.team)if(!a.dead&&a.ground&&a.pos.y<-.6)for(const p of LAVA)if(Math.hypot(a.pos.x-p[0],a.pos.z-p[1])<p[2]*1.2){a.vel.y=14;a.ground=false;a.hurt(a.maxHp*.06,null,{quiet:1});G.fx.burst(a.pos,'#ff7a2a',12,6);}
    // els companys no es perden
    if(!G.cine)for(const a of G.team)if(a!==h&&!a.dead&&a.pos.distanceTo(h.pos)>46){const y=G.camYaw,q=V(h.pos.x-Math.sin(y)*4+rand(-2,2),h.pos.y,h.pos.z-Math.cos(y)*4+rand(-2,2));a.pos.copy(q);a.pos.y=Math.max(W.ground(q.x,q.z,h.pos.y+1),h.fly&&a.d.fly?h.pos.y:-99);a.vel.set(0,0,0);a.sync(0);G.fx.ring(a.pos,a.color,3,.4);}
    if(this.A){const s=this.s;if(s&&!this.ending&&!['race','col'].includes(s.k)){const g=this.goal();if(g&&dist2(g,h.pos)>150){G.ui?.banner('Activitat abandonada',this.A.def.title,'#9aa3bd','#9aa3bd');this.clearFoes();this.endAct();this.refresh();return;}}super.update(dt);return;}
    for(let i=G.enemies.length-1;i>=0;i--){const e=G.enemies[i];if(!e.dead&&e.pos.distanceTo(h.pos)>105){e.remove();G.enemies.splice(i,1);}}
    if(this.dn||h.dead)return;const alive=G.enemies.filter(e=>!e.dead),fight=alive.some(e=>e.aggro);
    if(!fight){if((this.paT-=dt)<0&&alive.length<5){this.paT=rand(9,16);this.patrol();}if(!this.ev&&(this.evT-=dt)<0)this.alert();}
    if(this.ev){this.ev.t-=dt;if(dist2(this.ev.P[0],h.pos)<26){const a=this.ev.a;this.dropEv();this.startAct(a);return;}if(this.ev.t<0)this.dropEv();}
    // quedar-se dins la balisa per començar
    let n=null;for(const f of this.flags)if(f.o&&dist2(f.p,h.pos)<3.4&&Math.abs(f.p.y-h.pos.y)<8){n=f;break;}
    if(n!==this.cur){this.cur=n;this.stand=0;}
    if(n&&!fight){if(!this.lock||this.lock!==n){this.stand+=dt/1.5;if(Math.random()<.5)G.fx.spark(n.p.clone().add(V(rand(-2,2),0,rand(-2,2))),KIND[n.a.kind].c,V(0,5,0),.7,.25);if(this.stand>=1){this.lock=n;this.startAct(n.a);return;}}}else if(!n)this.lock=null;
    if((this.nT=(this.nT||0)-dt)<0){this.nT=3;if(!this.track||this.M.a[this.track.a.id])this.next();}
    const M=this.M,T=this.track;this.prog=n?(fight?'Primer, treu-te els enemics de sobre':this.lock===n?'Surt i torna a entrar per repetir-la':`${n.a.title} · queda-t’hi per començar`):this.ev?`${this.ev.a.title} · ${Math.ceil(this.ev.t)} s`:T?`${KIND[T.a.kind].n}: ${T.a.title}`:'Tot fet. Volta tranquil·lament';}
}
