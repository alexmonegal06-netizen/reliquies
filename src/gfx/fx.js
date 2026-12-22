// Efectes: partícules a la GPU (anell circular) + primitives d'energia reutilitzades (pool).
import * as THREE from 'three';
import {V,rand,clamp,TAU,smooth} from '../core/util.js';
const C=c=>c instanceof THREE.Color?c:new THREE.Color(c);
const cc=new Map();export const col=c=>{let r=cc.get(c);if(!r){r=new THREE.Color(c);cc.set(c,r);}return r;};
class Parts{
  constructor(scene,n,add){this.n=n;this.i=0;const g=this.g=new THREE.BufferGeometry();this.a={};
    for(const[k,s]of[['position',3],['aV',3],['aC',3],['aD',4]]){const b=new THREE.BufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);this.a[k]=b;}
    for(let i=0;i<n;i++)this.a.aD.array[i*4]=-99;
    this.u={t:{value:0},h:{value:500}};
    this.m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:`attribute vec3 aV,aC;attribute vec4 aD;uniform float t,h;varying vec4 c;void main(){float a=(t-aD.x)/aD.y;if(a<0.||a>1.){gl_Position=vec4(0,0,-9,1);gl_PointSize=0.;return;}float s=t-aD.x;float dr=(1.-exp(-2.2*s))/2.2;vec3 p=position+aV*dr;p.y+=aD.w*s*s*.5;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float z=${add?'aD.z*(1.-a*.75)':'aD.z*(.5+a*1.3)'};gl_PointSize=clamp(z*h/-m.z,0.,${add?'90.':'160.'});c=vec4(aC*${add?'(1.8-a)':'1.'},${add?'1.-a*a':'(1.-a)*.55'});}`,
      fragmentShader:`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=${add?'pow(1.-d,1.6)*1.4':'smoothstep(1.,.2,d)'};gl_FragColor=vec4(c.rgb,c.a*a);}`}));
    this.m.frustumCulled=false;this.m.renderOrder=5;scene.add(this.m);this.lo=n;this.hi=-1;}
  add(p,v,c,life,size,g){const i=this.i;this.i=(i+1)%this.n;const A=this.a;A.position.array.set([p.x,p.y,p.z],i*3);A.aV.array.set([v.x,v.y,v.z],i*3);A.aC.array.set([c.r,c.g,c.b],i*3);A.aD.array.set([this.u.t.value,life,size,g],i*4);this.lo=Math.min(this.lo,i);this.hi=Math.max(this.hi,i);}
  flush(){if(this.hi<0)return;for(const k in this.a){const b=this.a[k];b.clearUpdateRanges();b.addUpdateRange(this.lo*b.itemSize,(this.hi-this.lo+1)*b.itemSize);b.needsUpdate=true;}this.lo=this.n;this.hi=-1;}
}
const SH={ // fragments d'energia; vUv, vN, vVw, a=edat 0..1, k=color
 ring:`float d=length(vUv-.5)*2.;float e=smoothstep(.55,.93,d)*smoothstep(1.,.95,d);o=vec4(k*(1.4+e),e*(1.-a));`,
 disc:`float d=length(vUv-.5)*2.;if(d>1.)discard;float e=smoothstep(.9,1.,d)+.25+.35*step(d,p1);o=vec4(k*1.3,e*.6*min(1.,(1.-a)*6.));`,
 bub:`float f=pow(1.-abs(dot(normalize(vN),normalize(vVw))),2.);float hx=.5+.5*sin(vP.y*14.+t*3.)*sin(atan(vP.x,vP.z)*9.);o=vec4(k*(1.+f),(f*.95+.08+hx*.1*f)*min(1.,(1.-a)*4.));`,
 blast:`float f=1.-abs(dot(normalize(vN),normalize(vVw)));o=vec4(mix(vec3(1.),k,clamp(a*2.+f,0.,1.))*2.,(1.-a)*(1.-a)*(.35+f));`,
 beam:`float f=abs(dot(normalize(vN),normalize(vVw)));float n=.8+.2*sin(vP.y*30.*p1-t*50.);o=vec4(mix(k,vec3(1.),pow(f,3.))*2.2,pow(f,1.4)*n*min(1.,(1.-a)*3.));`,
 pill:`float f=abs(dot(normalize(vN),normalize(vVw)));o=vec4(k*1.4,f*(1.-vUv.y)*(1.-a)*.8);`,
 mark:`float f=abs(dot(normalize(vN),normalize(vVw)));o=vec4(k*1.3,f*pow(1.-vUv.y,1.5)*(.35+.1*sin(t*3.+vUv.y*20.)));`,
 slash:`float s=smoothstep(0.,.35,vUv.x)*smoothstep(1.,.96,vUv.x);float w=smoothstep(a*1.3-.35,a*1.3+.1,vUv.x);float e=pow(vUv.y,2.2);o=vec4(mix(k,vec3(1.),e*e)*1.9,s*w*e*(1.-a*a));`,
 portal:`vec2 q=(vUv-.5)*2.;float d=length(q);if(d>1.)discard;float an=atan(q.y,q.x);float w=sin(an*5.+d*14.-t*9.)*.5+.5;float e=smoothstep(.72,.95,d)*smoothstep(1.,.96,d);vec3 inn=mix(vec3(.02,.0,.06),k*.7,w*(1.-d)*.9+pow(d,5.));o=vec4(mix(inn,k*2.6,e),max(e,.93*step(d,.95))*min(1.,(1.-a)*5.));`,
 bolt:`o=vec4(mix(k,vec3(1.),.55)*2.6*(.7+.3*sin(t*90.)),1.-a);`,
 cone:`float e=pow(1.-vUv.y,.8);float n=.6+.4*sin(vP.y*22.+t*26.);o=vec4(k*1.7,e*n*(1.-a)*.55);`,
 orb:`float f=abs(dot(normalize(vN),normalize(vVw)));o=vec4(mix(k*1.3,vec3(1.6),pow(f,2.5)),pow(f,.8));`,
};
const VS=`varying vec2 vUv;varying vec3 vN,vVw,vP;void main(){vUv=uv;vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vVw=-m.xyz;gl_Position=projectionMatrix*m;}`;
function slashGeo(){const n=20,p=[],u=[],ix=[],nn=[];for(let i=0;i<=n;i++){const t=(i/n-.5)*2.7;for(const[r,v]of[[.35,0],[1,1]]){p.push(-Math.sin(t)*r,0,Math.cos(t)*r);u.push(i/n,v);nn.push(0,1,0);}if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setIndex(ix);return g;}
export class FX{
  constructor(eng,scene){this.eng=eng;this.s=scene;const n=eng.q.part;this.add=new Parts(scene,n,true);this.smk=new Parts(scene,n>>1,false);this.t=0;this.live=[];this.pool={};this.shake=0;this.flash=0;
    const fl=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),cy=new THREE.CylinderGeometry(1,1,1,14,1,true).translate(0,.5,0),sp=new THREE.SphereGeometry(1,20,14),pl=new THREE.PlaneGeometry(2,2);
    this.G={ring:fl,disc:fl,bub:sp,blast:sp,orb:new THREE.SphereGeometry(1,10,8),beam:new THREE.CylinderGeometry(1,1,1,10,1,true).translate(0,.5,0).rotateX(Math.PI/2),pill:cy,mark:cy,slash:slashGeo(),portal:pl,cone:new THREE.ConeGeometry(1,1,16,1,true).translate(0,-.5,0).rotateX(-Math.PI/2)};
    this.lights=[];for(let i=0;i<eng.q.lights;i++){const l=new THREE.PointLight(0xffffff,0,22,1.6);scene.add(l);this.lights.push({l,t:0,d:1,i:0});}
    this.mult=n>2000?1.3:n>1000?1:.55;}
  bolts(){}
  // crea un exemplar de cada efecte perquè els shaders quedin compilats abans de jugar
  warm(p){for(const t in SH)this.mesh(t,p,'#fff',.05);}
  mesh(type,pos,color,life,opt={}){
    let m=(this.pool[type]||=[]).pop();
    if(!m){const mat=new THREE.ShaderMaterial({uniforms:{a:{value:0},t:{value:0},k:{value:new THREE.Color()},p1:{value:0}},vertexShader:VS,fragmentShader:`uniform float a,t,p1;uniform vec3 k;varying vec2 vUv;varying vec3 vN,vVw,vP;void main(){vec4 o;${SH[type]}gl_FragColor=o;}`,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:type==='portal'?THREE.NormalBlending:THREE.AdditiveBlending});
      m=new THREE.Mesh(type==='bolt'?new THREE.BufferGeometry():this.G[type],mat);m.renderOrder=4;}
    m.visible=true;m.position.copy(pos);m.rotation.set(0,0,0);m.quaternion.identity();m.scale.setScalar(1);m.material.uniforms.k.value.copy(C(color));m.material.uniforms.a.value=0;m.material.uniforms.p1.value=opt.p1||0;m.frustumCulled=type!=='bolt';
    this.s.add(m);const e={m,type,t:0,life,up:opt.up,alive:true};this.live.push(e);return e;}
  kill(e){if(e&&e.alive)e.t=Math.max(e.t,e.life-.12);}
  // --- primitives d'alt nivell
  ring(p,c,r=6,life=.5,y=.12){return this.mesh('ring',V(p.x,p.y+y,p.z),c,life,{up:(e,a)=>e.m.scale.setScalar(.2+r*(1-(1-a)**3))});}
  ringV(p,dir,c,r=2,life=.35){const e=this.mesh('ring',p,c,life,{up:(e,a)=>e.m.scale.setScalar(.1+r*(1-(1-a)**2))});e.m.quaternion.setFromUnitVectors(V(0,1,0),dir);return e;}
  warn(p,r,life,c='#ff3b30'){const e=this.mesh('disc',V(p.x,p.y+.15,p.z),c,life,{up:(e,a)=>{e.m.material.uniforms.p1.value=a;}});e.m.scale.setScalar(r);return e;}
  blast(p,c,r=4,life=.4){const e=this.mesh('blast',p,c,life,{up:(e,a)=>e.m.scale.setScalar(.1+r*(1-(1-a)**3))});this.light(p,c,r*14,life*1.6);return e;}
  explode(p,c='#ff9a3a',r=4){this.blast(p,c,r*.8);this.ring(p,c,r*1.35,.5,.2);this.burst(p,c,18+r*3,r*4.5,.55,.35);this.smoke(p,'#3a3438',7,r*1.2,1.1,r*.5);this.shakeAt(p,r*.07);}
  bubble(p,c,r,life){const e=this.mesh('bub',p,c,life);e.m.scale.setScalar(r);return e;}
  beam(a,b,c,w=.3,life=.25){const e=this.mesh('beam',a,c,life,{up:(e,x)=>{const k=w*(1-x*.6);e.m.scale.x=k;e.m.scale.y=k;}});this.setBeam(e,a,b,w);return e;}
  setBeam(e,a,b,w){e.m.position.copy(a);e.m.lookAt(b);const d=a.distanceTo(b);e.m.scale.set(w,w,d);e.m.material.uniforms.p1.value=d*.2;}
  pillar(p,c,r=1,h=14,life=.6){const e=this.mesh('pill',p,c,life,{up:(e,a)=>e.m.scale.set(r*(1-a*.5),h,r*(1-a*.5))});e.m.scale.set(r,h,r);return e;}
  marker(p,c,r=1.6,h=60){const e=this.mesh('mark',p,c,1e9);e.m.scale.set(r,h,r);return e;}
  slash(p,yaw,c,r=2.2,tilt=0,life=.24,pitch=0){const e=this.mesh('slash',p,c,life,{up:(e,a)=>e.m.scale.setScalar(r*(.85+.25*a))});e.m.rotation.set(pitch,yaw,tilt,'YXZ');e.m.scale.setScalar(r);return e;}
  portal(p,dir,c,r=1.6,life=2){const e=this.mesh('portal',p,c,life,{up:(e,a)=>{const s=smooth(Math.min(a*life*4,1))*smooth(Math.min((1-a)*life*4,1));e.m.scale.setScalar(Math.max(.01,r*s));}});e.m.lookAt(p.clone().add(dir));return e;}
  cone(p,dir,c,L=8,w=4,life=.35){const e=this.mesh('cone',p,c,life,{up:(e,a)=>e.m.scale.set(w*(.4+.6*a),w*(.4+.6*a),L*(.5+.5*Math.min(1,a*3)))});e.m.lookAt(p.clone().add(dir));return e;}
  orb(p,c,r){const e=this.mesh('orb',p,c,1e9);e.m.scale.setScalar(r);return e;}
  bolt(a,b,c='#9fe8ff',w=.12,life=.18,jag=.12){const e=this.mesh('bolt',V(),c,life),g=e.m.geometry,d=b.clone().sub(a),L=d.length(),n=clamp(Math.ceil(L/1.2),4,18);d.normalize();const s=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),X=s.cross(d).normalize(),Y=d.clone().cross(X);
    const pts=[];for(let i=0;i<=n;i++){const q=i===0||i===n?0:L*jag*.5;pts.push(a.clone().addScaledVector(d,L*i/n).addScaledVector(X,rand(-q,q)).addScaledVector(Y,rand(-q,q)));}
    const p=[],ix=[];const strip=(P,ax,W)=>{const o=p.length/3;P.forEach((q,i)=>{const k=W*(1-.5*i/P.length);p.push(q.x+ax.x*k,q.y+ax.y*k,q.z+ax.z*k,q.x-ax.x*k,q.y-ax.y*k,q.z-ax.z*k);if(i<P.length-1){const j=o+i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}});};
    strip(pts,X,w);strip(pts,Y,w);if(L>5){const j=n/2|0,br=[pts[j]];for(let i=1;i<4;i++)br.push(br[i-1].clone().add(V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(L*.09)).addScaledVector(d,L*.06));strip(br,X,w*.6);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const z=new Float32Array(p.length);g.setAttribute('normal',new THREE.BufferAttribute(z,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);return e;}
  thunder(p,c='#9fe8ff',h=32){this.bolt(V(p.x+rand(-4,4),p.y+h,p.z+rand(-4,4)),p,c,.34,.24,.13);this.bolt(V(p.x+rand(-3,3),p.y+h,p.z+rand(-3,3)),p,'#ffffff',.14,.16,.1);this.ring(p,c,4,.4);this.burst(p,c,12,9,.4,.25);this.light(V(p.x,p.y+2,p.z),c,70,.25);}
  burst(p,c,n=10,sp=6,life=.5,size=.22,g=-6,dir){c=col(c);n=Math.ceil(n*this.mult);const v=V();for(let i=0;i<n;i++){const t=rand(TAU),z=rand(-1,1),r=Math.sqrt(1-z*z),s=sp*rand(.35,1);v.set(Math.cos(t)*r*s,z*s,Math.sin(t)*r*s);if(dir)v.addScaledVector(dir,sp*1.1);this.add.add(p,v,c,life*rand(.6,1.2),size*rand(.6,1.4),g);}}
  spark(p,c,v,life=.4,size=.2,g=0){this.add.add(p,v,col(c),life,size,g);}
  smoke(p,c='#55505a',n=5,sp=2,life=1,size=1){c=col(c);n=Math.ceil(n*this.mult);const v=V();for(let i=0;i<n;i++){v.set(rand(-1,1)*sp,rand(.2,1)*sp,rand(-1,1)*sp);this.smk.add(p,v,c,life*rand(.7,1.3),size*rand(.7,1.3),.5);}}
  hit(p,c,big){this.burst(p,c,big?18:8,big?11:7,.32,big?.32:.2,-4);const e=this.mesh('blast',p,c,big?.2:.13,{up:(e,a)=>e.m.scale.setScalar((big?1.1:.5)*(.4+a))});}
  light(p,c,i,d=.3){let b=null;for(const L of this.lights)if(!b||L.t<b.t)b=L;if(!b)return;b.l.position.copy(p);b.l.color.copy(C(c));b.i=i;b.t=b.d=d;}
  shakeAt(p,a){const d=this.eng.cam.position.distanceTo(p);this.shake=Math.min(1.1,this.shake+a*clamp(1.4-d/40));}
  update(dt){this.t+=dt;this.add.u.t.value=this.smk.u.t.value=this.t;this.add.u.h.value=this.smk.u.h.value=this.eng.r.domElement.height*.9;
    for(let i=this.live.length-1;i>=0;i--){const e=this.live[i];e.t+=dt;if(e.t>=e.life){e.alive=false;this.s.remove(e.m);(this.pool[e.type]||=[]).push(e.m);this.live[i]=this.live[this.live.length-1];this.live.pop();continue;}
      const a=e.life>1e8?0:e.t/e.life;e.m.material.uniforms.a.value=a;e.m.material.uniforms.t.value=this.t;e.up&&e.up(e,a,dt);}
    for(const L of this.lights){L.t=Math.max(0,L.t-dt);L.l.intensity=L.i*(L.t/L.d)**2;}
    this.shake=Math.max(0,this.shake-dt*1.9);this.add.flush();this.smk.flush();}
  clear(){for(const e of this.live){e.alive=false;this.s.remove(e.m);(this.pool[e.type]||=[]).push(e.m);}this.live.length=0;}
}
