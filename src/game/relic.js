// Cambra de relíquies: sorteig (transparent i desat abans de l'animació) i escena d'obertura.
import * as THREE from 'three';
import {V,rand,clamp,smooth,damp,TAU,pick} from '../core/util.js';
import {view} from '../core/view.js';
import {HEROES} from '../data/heroes.js';
import {NEW_IDS} from '../data/heroes2.js';
import {HERO_LOOKS} from '../data/looks.js';
import {Actor} from './actor.js';
import {prep,ready} from '../gfx/forge.js';
const ringGeo=[];
export const FORGE=350,SURE=4; // cost de forjar-ne una i cada quantes hi ha heroi segur
// ---------- sorteig ----------
const sleeping=D=>NEW_IDS.filter(h=>!D.unlocked.includes(h));
const suitsLeft=D=>D.unlocked.flatMap(h=>HERO_LOOKS[h].suits.map((s,i)=>[h,i]).filter(([,i])=>i&&!D.heroes[h].suits.includes(i)));
export function odds(D){const L=sleeping(D),sure=L.length>0&&(D.opn===0||D.pit>=SURE-1),e=L.filter(h=>HEROES[h].rar==='epic').length,l=L.length-e;let he=e?.22:0,hl=l?.11:0;if(sure){const t=he+hl;he/=t;hl/=t;}const r=1-he-hl,su=sure||!suitsLeft(D).length?0:r*.42;return{epic:he,lleg:hl,suit:su,frag:r-su,sure};}
export const toSure=D=>sleeping(D).length?D.opn===0?1:SURE-D.pit:0;
export function draw(S){const D=S.d;if(D.rq<1)return null;const o=odds(D);let x=Math.random(),r;D.rq--;D.opn++;
  if((x-=o.epic+o.lleg)<0){const k=Math.random()*(o.epic+o.lleg)<o.lleg?'lleg':'epic',id=pick(sleeping(D).filter(h=>HEROES[h].rar===k)),a=Math.max(...D.unlocked.map(h=>D.heroes[h].lv)),h=D.heroes[id];D.pit=0;S.unlock(id);h.lv=Math.max(h.lv,a-1,1);h.pts=Math.max(h.pts,h.lv-1);r={k:'hero',id,tier:k==='lleg'?2:1};}
  else{D.pit=sleeping(D).length?D.pit+1:0;if((x-=o.suit)<0){const[id,i]=pick(suitsLeft(D));D.heroes[id].suits.push(i);r={k:'suit',id,i,tier:1};}else{const big=Math.random()<.18,n=big?500:140+10*(Math.random()*13|0);D.frag+=n;r={k:'frag',n,tier:big?1:0};}}
  S.store();return r;}
// ---------- escena ----------
const Y=420,TIER=['#6fc4ff','#b86aff','#ffc040'];
const plateGeo=(()=>{let g=null;return()=>{if(g)return g;const I=new THREE.IcosahedronGeometry(1,0).attributes.position,L=[];for(let f=0;f<20;f++){const v=[0,1,2].map(i=>new THREE.Vector3().fromBufferAttribute(I,f*3+i)),c=v[0].clone().add(v[1]).add(v[2]).divideScalar(3),n=c.clone().normalize();
  const tri=(k,r)=>v.map(p=>c.clone().lerp(p,k).add(n.clone().multiplyScalar(r))),mk=(k0,r0,k1,r1,k2,r2)=>{const A=tri(k0,r0),B=tri(k1,r1),C=tri(k2,r2),P=[],q=(...t)=>{for(const p of t)P.push(p.x-c.x,p.y-c.y,p.z-c.z);};q(...B);for(let i=0;i<3;i++){const j=(i+1)%3;q(A[i],A[j],B[j]);q(A[i],B[j],B[i]);q(C[j],C[i],A[i]);q(C[j],A[i],A[j]);}q(C[0],C[2],C[1]);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.computeVertexNormals();return G;};
  L.push({c,n,stone:mk(.965,-.01,.88,.03,.8,-.16),gold:mk(.62,.028,.56,.05,.5,.0),rune:mk(.3,.03,.24,.075,.2,.0)});}return g=L;};})();
const SKY=`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,SKF=`uniform float t,e;uniform vec3 k;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 d=normalize(p);float a=n(d*3.+vec3(0.,t*.03,0.))*.55+n(d*7.-t*.04)*.3+n(d*15.)*.15;float b=smoothstep(.42,.8,a);vec3 c=mix(vec3(.006,.007,.02),vec3(.03,.025,.075),smoothstep(-.6,.7,d.y+a*.5));c+=k*b*(.09+.3*e);vec3 s=floor(d*90.);float st=step(.9965,h(s))*(.5+.5*sin(t*2.+h(s+1.)*40.));c+=st*vec3(.8,.85,1.);gl_FragColor=vec4(c,1.);}`;
export class RelicScene{
  constructor(G){this.G=G;const g=this.g=new THREE.Group();g.position.y=Y;this.t=0;this.k=0;this.ph='idle';this.pt=0;this.col=new THREE.Color(TIER[0]);this.c0=TIER[0];this.e=0;this.kick=0;this.sh=0;this.off=1;this.cam={d:6.2,h:1.7,y:1.55,a:0};
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(80,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:0},e:{value:0},k:{value:this.col}},vertexShader:SKY,fragmentShader:SKF,fog:false}));g.add(this.sky);
    const st=this.st=new THREE.MeshStandardMaterial({color:'#262a3e',roughness:.55,metalness:.35,flatShading:true}),go=this.go=new THREE.MeshStandardMaterial({color:'#d9a548',roughness:.24,metalness:1}),gl=this.gl=new THREE.MeshStandardMaterial({color:'#101020',emissive:this.col,emissiveIntensity:1.4});
    const add=(geo,m,y,p=g)=>{const x=new THREE.Mesh(geo,m);x.position.y=y;p.add(x);return x;};add(new THREE.CylinderGeometry(2.5,2.9,.3,48),st,-.15);add(new THREE.CylinderGeometry(1.7,1.9,.18,48),st,.06);add(new THREE.TorusGeometry(2.42,.045,8,72).rotateX(Math.PI/2),go,.01);add(new THREE.TorusGeometry(1.66,.03,8,64).rotateX(Math.PI/2),gl,.16);
    for(let i=0;i<8;i++){const a=i/8*TAU,x=add(new THREE.CylinderGeometry(.07,.16,1.1+.5*(i%2),4),st,.3);x.position.x=Math.sin(a)*3.4;x.position.z=Math.cos(a)*3.4;x.position.y=-.1+.2*(i%2);const q=add(new THREE.OctahedronGeometry(.11),gl,1.05);q.position.x=x.position.x;q.position.z=x.position.z;q.position.y=.85+.45*(i%2);}
    this.rocks=[];for(let i=0;i<16;i++){const a=rand(TAU),r=rand(5,11),m=add(new THREE.DodecahedronGeometry(rand(.15,.6)),st,rand(-2,4));m.position.x=Math.sin(a)*r;m.position.z=Math.cos(a)*r-2;m.rotation.set(rand(3),rand(3),0);this.rocks.push(m);}
    this.build();}
  enter(){this.gy0=this.G.fx.gy;this.G.fx.gy=()=>Y;this.off=1;this.cam={d:6.2,h:1.7,y:1.55,a:0};this.G.scene.add(this.g);}
  build(){const r=this.r=new THREE.Group();this.r.position.y=1.55;this.P=plateGeo().map(o=>{const q=new THREE.Group();q.add(new THREE.Mesh(o.stone,this.st),new THREE.Mesh(o.gold,this.go),new THREE.Mesh(o.rune,this.gl));q.position.copy(o.c);r.add(q);return{q,c:o.c,n:o.n,o:0,to:0,v:null,s:rand(9)};});r.scale.setScalar(.72);
    this.rg=[1.42,1.62,1.82].map((R,i)=>{const m=new THREE.Mesh(ringGeo[i]||=new THREE.TorusGeometry(R,.022+.006*i,6,80),i===1?this.gl:this.go);r.add(m);return m;});
    this.core||=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,2),new THREE.MeshBasicMaterial({color:this.col}));this.core.visible=true;r.add(this.core);this.g.add(r);}
  world(y=0,z=0){return V(0,Y+y,z);}
  tint(i){this.c0=TIER[i];}
  begin(res){this.res=res;this.pr=res.k==='frag'?null:['h',res.id,res.k==='suit'?res.i:0];if(this.pr)prep([this.pr],this.G.eng.q.detail,{now:true});this.k=0;this.pt=0;this.ph='tap';this.tint(0);this.off=0;const t=res.tier;this.show=[0,0,Math.min(t,1),t===2&&Math.random()<.55?1:t,t];} // a vegades l'or no es descobreix fins al final
  tap(){if(this.ph!=='tap'||this.pt<.12)return;const G=this.G,F=G.fx,p=this.world(1.55);this.k++;this.pt=0;const up=this.show[this.k]>this.show[this.k-1];this.tint(this.show[this.k]);const c=this.c0;G.audio.rk=this.k-1+(up?1:0);G.audio.play('rtap');if(up)G.audio.play('gold');
    this.kick=1;this.sh=.25+.13*this.k;try{navigator.vibrate?.(12+this.k*10);}catch{}const S=[...this.P].sort((a,b)=>a.to-b.to||a.s-b.s);S.slice(0,6).forEach(o=>o.to+=.08+.045*this.k);
    F.star(p,c,2.2+this.k*.8,.2);F.ringV(p,G.eng.cam.position.clone().sub(p).normalize(),c,2.2+this.k*.6,.45);F.burst(p,c,10+this.k*8,4+this.k*2,.7,.16,-3);F.burst(p,'#ffffff',6,8,.35,.1,-2);if(up){F.rays(p,c,5,.9);F.shock(p,.6);F.wall(this.world(.1),c,3.6,1.6,.7);}
    if(this.k>=4){this.ph='charge';G.audio.play('riser');G.audio.duck(.12);}return this.k;}
  burst(){const G=this.G,F=G.fx,p=this.world(1.55),t=this.res.tier;this.tint(t);this.col.set(this.c0);const c=this.c0;this.ph='burst';this.pt=0;this.core.visible=false;for(const o of this.P)o.v=o.n.clone().multiplyScalar(rand(5,10)).add(V(rand(-1,1),rand(0,3),rand(-1,1)));G.audio.play('nova');G.audio.play(t===2?'gold2':t?'gold':'relic');G.flash('#ffffff',t===2?.55:.3);this.sh=.8+.4*t;
    F.blast(p,c,5+t,.7);F.shock(p,1.1,.8);F.rays(p,c,9+3*t,1.4);F.col(this.world(),c,1.6+.5*t,16,1.5);F.wall(this.world(.1),c,5+2*t,3,1);F.burst(p,c,50+40*t,11,1.3,.24,-5);F.burst(p,'#fff6d8',26,14,.8,.13,-3);F.sigil(this.world(),c,4.4,this.res.k==='frag'?3:9,t===2?8:6);try{navigator.vibrate?.([40,30,90]);}catch{}
    const R=this.res;if(R.k!=='frag'){const L=HERO_LOOKS[R.id],sk=R.k==='suit'?R.i:0;this.a=new Actor(G,{id:R.id,team:'hero',look:L,mats:{...L.mats,...(L.suits[sk]?.m||{})},key:R.id+'_'+sk,style:R.id,pos:this.world(.15),hp:1,color:HEROES[R.id].color});this.a.pos.set(0,Y+.15,0);this.a.yaw=0;this.a.rig.grp.visible=false;this.a.sync(1/30);}
    else this.cr=Array.from({length:9},(_,i)=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.16+.05*(i%3)),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.8,roughness:.1,metalness:.2}));m.scale.y=1.6;m.position.y=1.5;this.g.add(m);return m;});}
  wake(){const G=this.G,F=G.fx,a=this.a,d=HEROES[a.id],c=d.color;this.ph='pose';this.pt=0;a.rig.grp.visible=true;a.an.play('heroic',1.1);G.audio.play('rally');G.audio.duck(1);G.audio.hero(d.theme);for(let i=0;i<3;i++)F.ring(this.world(.16),i%2?'#fff':c,3+i*1.6,.6+.2*i);F.col(this.world(.1),c,1.2,10,1);F.embers(this.world(.1),c,3,40,5,2.2);F.ghost(a,c,.7,1);}
  sign(){const a=this.a,F=this.G.fx,c=HEROES[a.id].color,K=HEROES[a.id].combo,m=K[K.length-1];a.an.play(m[0],.75);this.G.audio.play('swingHit');setTimeout(()=>{if(!this.a||!this.g.parent)return;const p=this.world(1.2,.6);F.slash(p,0,c,3,.25,.35);F.burst(p,c,26,8,.7,.18,-3);F.ring(this.world(.16),c,5,.6);F.shock(p,.5);this.G.audio.play('boom');this.sh=.45;},330);}
  reset(){this.a?.remove();this.a=null;for(const m of this.cr||[])this.g.remove(m);this.cr=null;this.g.remove(this.r);this.build();this.ph='idle';this.pt=0;this.k=0;this.e=0;this.tint(0);this.off=1;this.G.audio.duck(1);}
  exit(){this.reset();this.G.scene.remove(this.g);this.G.fx.gy=this.gy0;}
  update(dt){dt=Math.min(dt,.05);const G=this.G,F=G.fx;this.t+=dt;this.pt+=dt;const t=this.t,ph=this.ph,ch=ph==='charge'?clamp(this.pt/1.5):0;this.col.lerp(_c.set(this.c0),1-Math.exp(-9*dt));this.sky.material.uniforms.t.value=t;this.e=damp(this.e,ph==='idle'?.12:ph==='tap'?.15+.17*this.k:ph==='charge'?.8+ch:ph==='burst'?1.6:.7,6,dt);this.sky.material.uniforms.e.value=this.e;this.gl.emissiveIntensity=1.1+2.4*this.e+.25*Math.sin(t*2.4);this.kick=damp(this.kick,0,7,dt);this.sh=damp(this.sh,ch*.35,5,dt);
    for(const m of this.rocks){m.rotation.y+=dt*.15;m.position.y+=Math.sin(t*.6+m.position.x)*dt*.12;}
    const r=this.r;if(this.P){const hush=ph==='charge'&&this.pt>1.32;r.position.y=1.55+Math.sin(t*1.3)*.07;r.rotation.y+=dt*(.35+.5*this.k+ch*9);r.rotation.x=Math.sin(t*.5)*.18;r.scale.setScalar((.72+.02*this.k)*(1+this.kick*.13)*(ph==='charge'?1-.32*ch*ch:1)*(1+.015*Math.sin(t*2.6)));
      this.core.material.color.copy(this.col).multiplyScalar(1+1.1*this.e+this.kick*3);this.core.scale.setScalar(1+.06*this.k+this.kick*.12);this.rg.forEach((m,i)=>{m.rotation.x+=dt*(.5+i*.23)*(1+this.k+ch*8);m.rotation.y+=dt*(.33-i*.27)*(1+this.k+ch*8);m.visible=!this.P[0].v;});
      for(const o of this.P){if(o.v){o.v.y-=9*dt;o.q.position.addScaledVector(o.v,dt);o.q.rotation.x+=dt*7;o.q.rotation.z+=dt*5;const k=Math.max(.001,1-this.pt*1.1);o.q.scale.setScalar(k);o.q.visible=k>.01;}else{o.o=damp(o.o,o.to*(1-ch*.5),16,dt);const j=ch*.05+this.kick*.03;o.q.position.copy(o.c).addScaledVector(o.n,o.o+rand(-j,j)+.012*Math.sin(t*2+o.s));}}
      if(ph==='charge'){if(!hush){F.swirl(this.world(.3),this.c0,4.5,5,-1,.6,3);if(Math.random()<.35)F.bolt(this.world(1.55),V(rand(-2.6,2.6),Y+rand(0,3.2),rand(-2,1.4)),this.c0,.05,.14,.3);}if(this.pt>1.5&&(!this.pr||ready(this.pr)||this.pt>6))this.burst();}
      else if(ph!=='burst'&&ph!=='pose'&&ph!=='done'&&Math.random()<.12+.1*this.k)F.embers(this.world(.1),this.c0,2.4,1,2.4,1.8);}
    if(ph==='burst'&&this.pt>(this.a?.72:.55)){if(this.a)this.wake();else{this.ph='done';this.pt=0;this.G.audio.duck(1);this.onDone?.(this.res);}}
    if(ph==='pose'){if(this.pt>1.25&&!this.sg){this.sg=1;this.sign();}if(this.pt>.5&&!this.tl){this.tl=1;this.onDone?.(this.res);}if(this.pt>3.2){this.ph='done';this.sg=this.tl=0;}}else if(ph!=='done')this.sg=this.tl=0;
    if(this.a){this.a.auK=this.ph==='pose'?1.3:.9;this.a.sync(dt,'pose');if(this.ph==='done')this.a.yaw=Math.sin(t*.5)*.5+(G.menuYaw||0);if(Math.random()<.25)F.embers(this.world(.1),HEROES[this.a.id].color,2,1,3,1.6);}
    if(this.cr)this.cr.forEach((m,i)=>{const a=i/9*TAU+t*1.1,R=1.15*smooth(clamp(this.pt*2.2));m.position.set(Math.sin(a)*R,1.55+.28*Math.sin(t*2+i*1.7),Math.cos(a)*R);m.rotation.y+=dt*2;});
    F.light(this.world(1.5,1.2),this.col,8+16*this.e,.2);F.light(this.world(3,-2.5),this.col,7+10*this.e,.2);this.view(dt,ch);F.shake=0;F.update(dt);G.eng.render();}
  view(dt,ch){const c=this.G.eng.cam,ar=view.w/view.h,ph=this.ph,C=this.cam,H=this.a?.H||1;let d=6.6,h=2,y=1.5,a=Math.sin(this.t*.15)*.25,f=ar<1?60:40;
    if(ph==='tap')d=5.4-.32*this.k;else if(ph==='charge')d=4.1-1.15*ch;else if(ph==='burst')d=7.6;else if(this.a){const p=this.pt;if(ph==='pose'&&p<.75){d=1.9*H;h=1.5*H;y=1.62*H;a=.55-.5*p;}else{d=(ar<1?5.6:4.7)*Math.max(1,H*.98);h=1.05*H;y=1.02*H+.1;a=ph==='pose'?.35-.1*p:0;}}
    if(ph==='pose'&&this.lp!=='pose'){C.d=d;C.h=h;C.y=y;C.a=a;}this.lp=ph;const k=ph==='burst'?9:4.5;C.d=damp(C.d,d,k,dt);C.h=damp(C.h,h,k,dt);C.y=damp(C.y,y,k,dt);C.a=damp(C.a,a,k,dt);const o=this.off||(ph==='done'||ph==='pose'&&this.pt>.75?.8:0);this.ox=damp(this.ox??o,o,4,dt);const s=this.sh*this.G.save.d.opt.shake,T=this.t*46;const D=C.d-this.kick*.35,ox=ar<1?0:-1.25*this.ox*D/5,oy=ar<1?-1.15*this.ox*D/5:0;
    c.fov=f;c.position.set(Math.sin(C.a)*D+ox+Math.sin(T)*s*.09,Y+C.h+oy+Math.sin(T*1.3)*s*.09,Math.cos(C.a)*D);c.lookAt(ox,Y+C.y+oy,0);if(s>.01)c.rotateZ(Math.sin(T*.9)*s*.015);c.updateProjectionMatrix();}
}
const _c=new THREE.Color();
