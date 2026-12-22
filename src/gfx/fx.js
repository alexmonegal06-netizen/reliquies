// Efectes: partícules a la GPU (anell circular) + primitives d'energia reutilitzades (pool).
import * as THREE from 'three';
import {V,rand,clamp,TAU,smooth} from '../core/util.js';
const C=c=>c instanceof THREE.Color?c:new THREE.Color(c);
const cc=new Map();export const col=c=>{let r=cc.get(c);if(!r){r=new THREE.Color(c);cc.set(c,r);}return r;};
const NZ=`float hz(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const PRE={blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,premultipliedAlpha:true};
class Parts{
  constructor(scene,n,add){this.n=n;this.i=0;const g=this.g=new THREE.InstancedBufferGeometry();g.instanceCount=n;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);this.a={};
    for(const[k,s]of[['aP',3],['aV',3],['aC',3],['aD',4]]){const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b);this.a[k]=b;}
    for(let i=0;i<n;i++)this.a.aD.array[i*4]=-99;this.u={t:{value:0},h:{value:500}};
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,...(add?PRE:{blending:THREE.NormalBlending}),
      vertexShader:`attribute vec3 aP,aV,aC;attribute vec4 aD;uniform float t;varying vec4 c;varying vec3 q;void main(){float a=(t-aD.x)/aD.y;if(a<0.||a>1.){gl_Position=vec4(0,0,-9,1);return;}float s=t-aD.x,e=exp(-2.2*s);vec3 p=aP+aV*(1.-e)/2.2;p.y+=aD.w*s*s*.5;vec4 m=viewMatrix*vec4(p,1.);
      ${add?`vec3 v=mat3(viewMatrix)*(aV*e+vec3(0.,aD.w*s,0.));float L=length(v.xy);vec2 d=L>.4?v.xy/L:vec2(0.,1.);float r=max(aD.z*.42*(1.-a*.7),-m.z*.0011);float k=1.+min(L*.16,5.)*step(.4,L);m.xy+=d*position.y*r*k+vec2(d.y,-d.x)*position.x*r/sqrt(k);q=vec3(position.xy,k);c=vec4(aC*(1.9-a),1.-a*a);`
      :`float g=fract(aD.x*37.7+aP.x*3.1+aP.z*7.7)*6.28,w=g+s*(fract(g)-.5)*1.6,r=aD.z*(.32+a*.95);vec2 o=vec2(cos(w)*position.x-sin(w)*position.y,sin(w)*position.x+cos(w)*position.y);m.xy+=o*r;m.z+=r*.3;q=vec3(position.xy,g);c=vec4(aC*(1.+.28*o.y),(1.-a)*smoothstep(0.,.08,a)*.72);`}gl_Position=projectionMatrix*m;}`,
      fragmentShader:add?`varying vec4 c;varying vec3 q;void main(){float d=length(q.xy);if(d>1.)discard;float g=pow(1.-d,2.);float k=clamp(c.a*g*1.5,0.,1.);gl_FragColor=vec4(mix(c.rgb,vec3(1.6),smoothstep(.45,1.,g)*.6)*k,k*.5);}`
       :`varying vec4 c;varying vec3 q;uniform float t;${NZ}void main(){float d=length(q.xy);if(d>1.)discard;float n=nz(vec3(q.xy*2.1+q.z*3.,q.z))*.65+nz(vec3(q.xy*5.+q.z,q.z+t*.3))*.35;float a=smoothstep(1.,.25,d+n*.75-.15);gl_FragColor=vec4(c.rgb*(.62+.75*n),c.a*a);}`}));
    this.m.frustumCulled=false;this.m.renderOrder=add?5:3;scene.add(this.m);this.lo=n;this.hi=-1;}
  add(p,v,c,life,size,g){const i=this.i;this.i=(i+1)%this.n;const A=this.a;A.aP.array.set([p.x,p.y,p.z],i*3);A.aV.array.set([v.x,v.y,v.z],i*3);A.aC.array.set([c.r,c.g,c.b],i*3);A.aD.array.set([this.u.t.value,life,size,g],i*4);this.lo=Math.min(this.lo,i);this.hi=Math.max(this.hi,i);}
  flush(){if(this.hi<0)return;for(const k in this.a){const b=this.a[k];b.clearUpdateRanges();b.addUpdateRange(this.lo*b.itemSize,(this.hi-this.lo+1)*b.itemSize);b.needsUpdate=true;}this.lo=this.n;this.hi=-1;}
}
const SH={ // fragments d'energia; vUv, vN, vVw, a=edat 0..1, k=color
 ring:`vec2 q=(vUv-.5)*2.;float d=length(q),an=atan(q.y,q.x);float n=nz(vec3(cos(an)*4.,sin(an)*4.,t*3.));float e=smoothstep(.62,.95,d)*smoothstep(1.,.965,d);float w=smoothstep(.2,.93,d)*step(d,.95)*(.25+.5*n);o=vec4(mix(k,vec3(1.),e*.45)*(1.3+1.3*e),(e*(.6+.6*n)+w*.4)*(1.-a)*(1.-a*.4));`,
 disc:`float d=length(vUv-.5)*2.;if(d>1.)discard;float e=smoothstep(.9,1.,d)+.25+.35*step(d,p1);o=vec4(k*1.3,e*.6*min(1.,(1.-a)*6.));`,
 bub:`float f=pow(1.-abs(dot(normalize(vN),normalize(vVw))),2.);float hx=.5+.5*sin(vP.y*14.+t*3.)*sin(atan(vP.x,vP.z)*9.);o=vec4(k*(1.+f),(f*.95+.08+hx*.1*f)*min(1.,(1.-a)*4.));`,
 blast:`float f=1.-abs(dot(normalize(vN),normalize(vVw)));float n=nz(normalize(vP)*3.2+vec3(0.,-t*1.6,t))*.6+nz(normalize(vP)*8.-t)*.4;float er=smoothstep(a*1.15-.12,a*1.15+.16,n+.12);float ht=clamp(1.25-a*1.5-f*.55+n*.35,0.,1.);o=vec4(mix(k*.55,mix(k*1.7,k*1.1+vec3(.55,.42,.25),ht*ht),ht),er*(1.-a)*(.45+.65*f));`,
 beam:`float f=abs(dot(normalize(vN),normalize(vVw)));float n=nz(vec3(vP.xy*5.,vP.z*p1*9.-t*34.));float n2=nz(vec3(vP.yx*11.+3.,vP.z*p1*20.-t*52.));float cr=smoothstep(.72+.12*n,.95,f);o=vec4(mix(k*(1.1+.9*n),(k*.95+.62),cr),(cr+pow(f,1.8)*(.25+.75*n2))*min(1.,(1.-a)*3.));`,
 pill:`float f=abs(dot(normalize(vN),normalize(vVw)));o=vec4(k*1.4,f*(1.-vUv.y)*(1.-a)*.8);`,
 mark:`float f=abs(dot(normalize(vN),normalize(vVw)));o=vec4(k*1.3,f*pow(1.-vUv.y,1.5)*(.35+.1*sin(t*3.+vUv.y*20.)));`,
 slash:`float s=smoothstep(0.,.35,vUv.x)*smoothstep(1.,.97,vUv.x);float w=smoothstep(a*1.3-.4,a*1.3+.1,vUv.x);float st=.45+.75*nz(vec3(vUv.y*26.,vUv.x*2.5-t*3.,1.));float e=pow(vUv.y,1.7);float ed=smoothstep(.86,.97,vUv.y)*smoothstep(1.,.985,vUv.y);o=vec4(mix(k*1.4,(k*.95+.62),ed),s*w*(e*st*.8+ed)*(1.-a*a));`,
 portal:`vec2 q=(vUv-.5)*2.;float d=length(q);if(d>1.)discard;float an=atan(q.y,q.x);float w=sin(an*5.+d*14.-t*9.)*.5+.5;float e=smoothstep(.72,.95,d)*smoothstep(1.,.96,d);vec3 inn=mix(vec3(.02,.0,.06),k*.7,w*(1.-d)*.9+pow(d,5.));o=vec4(mix(inn,k*2.6,e),max(e,.93*step(d,.95))*min(1.,(1.-a)*5.));`,
 bolt:`float x=abs(vUv.x*2.-1.);float cr=(1.-smoothstep(.08,.24,x));o=vec4(mix(k*1.5,(k*.95+.7),cr),(cr+pow(max(0.,1.-x),2.5)*.55)*(1.-a)*(.75+.25*sin(t*90.)));`,
 cone:`float n=nz(vec3(vP.xy*7.,vP.z*6.+t*22.));float e=pow(1.-vUv.y,.7);o=vec4(mix(k,vec3(1.6),n*n*.7)*1.6,e*(.2+1.1*n*n)*(1.-a)*.75);`,
 tail:`float x=abs(vUv.x*2.-1.),y=vUv.y;float n=nz(vec3(vUv.x*5.,y*7.-t*16.,p1));float w=mix(.75,.1,pow(max(y,0.),.6));float g=1.-smoothstep(0.,w,x);float cr=(1.-smoothstep(0.,w*.38,x))*max(0.,1.-y*1.25);float hd=exp(-dot(vec2(x*1.1,(y-.1)*3.6),vec2(x*1.1,(y-.1)*3.6))*4.);o=vec4(mix(k*1.5,(k*.95+.62),clamp(cr+hd*.5,0.,1.)),(g*g*max(0.,1.-y)*(.35+.9*n)+max(cr,0.)+hd*.7)*min(1.,(1.-a)*6.));`,
 star:`vec2 q=(vUv-.5)*2.;float ca=cos(p1),sa=sin(p1);vec2 r=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);float d=length(q);if(d>1.)discard;float s=exp(-abs(r.x)*30.)*exp(-abs(r.y)*3.2)+exp(-abs(r.y)*30.)*exp(-abs(r.x)*3.2);vec2 z=vec2(r.x+r.y,r.x-r.y)*.707;s+=.45*(exp(-abs(z.x)*38.)*exp(-abs(z.y)*5.)+exp(-abs(z.y)*38.)*exp(-abs(z.x)*5.));float g=exp(-d*7.);o=vec4(mix(k*1.7,(k*.95+.7),clamp(s*.6+g,0.,1.)),(s+g*1.3)*(1.-d)*(1.-a));`,
 scorch:`vec2 q=(vUv-.5)*2.;float d=length(q);if(d>1.)discard;float n=nz(vec3(q*4.,p1))*.6+nz(vec3(q*11.,p1))*.4;float m=smoothstep(1.,.35,d+n*.55-.1);float em=smoothstep(.5,.62,n)*m*pow(max(0.,1.-a*2.2),2.);o=vec4(mix(vec3(.018,.014,.016),k*2.4,em),m*.8*min(1.,(1.-a)*3.));`,
 orb:`float f=abs(dot(normalize(vN),normalize(vVw)));float n=nz(vP*5.+vec3(t*6.));o=vec4(mix(k*1.5,(k*.95+.7),smoothstep(.35,.85,f+n*.25)),pow(f,.7));`,
};
const VS=`varying vec2 vUv;varying vec3 vN,vVw,vP;void main(){vUv=uv;vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vVw=-m.xyz;gl_Position=projectionMatrix*m;}`;
function slashGeo(){const n=20,p=[],u=[],ix=[],nn=[];for(let i=0;i<=n;i++){const t=(i/n-.5)*2.7;for(const[r,v]of[[.35,0],[1,1]]){p.push(-Math.sin(t)*r,0,Math.cos(t)*r);u.push(i/n,v);nn.push(0,1,0);}if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setIndex(ix);return g;}
function tailGeo(){const p=[],u=[],n=[],ix=[];for(const k of[0,1]){const o=p.length/3;for(const[x,z]of[[-1,.12],[1,.12],[1,-1],[-1,-1]]){p.push(k?0:x,k?x:0,z);n.push(k?1:0,k?0:1,0);u.push(x*.5+.5,(.12-z)/1.12);}ix.push(o,o+1,o+2,o,o+2,o+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g;}
export class FX{
  constructor(eng,scene){this.eng=eng;this.s=scene;const n=eng.q.part;this.add=new Parts(scene,n,true);this.smk=new Parts(scene,n>>1,false);this.t=0;this.live=[];this.pool={};this.shake=0;this.flash=0;
    const fl=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),cy=new THREE.CylinderGeometry(1,1,1,14,1,true).translate(0,.5,0),sp=new THREE.SphereGeometry(1,20,14),pl=new THREE.PlaneGeometry(2,2);
    this.G={ring:fl,disc:fl,bub:sp,blast:sp,orb:new THREE.SphereGeometry(1,10,8),beam:new THREE.CylinderGeometry(1,1,1,10,1,true).translate(0,.5,0).rotateX(Math.PI/2),pill:cy,mark:cy,slash:slashGeo(),portal:pl,star:pl,scorch:fl,tail:tailGeo(),cone:new THREE.ConeGeometry(1,1,16,1,true).translate(0,-.5,0).rotateX(-Math.PI/2)};
    this.lights=[];for(let i=0;i<eng.q.lights;i++){const l=new THREE.PointLight(0xffffff,0,22,1.6);scene.add(l);this.lights.push({l,t:0,d:1,i:0});}
    this.mult=n>2000?1.3:n>1000?1:.55;}
  // ombra tova sota cada personatge (també sense ombres dinàmiques)
  blobs(L,gy){if(!this.bm){this.bm=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{o:{value:this.eng.q.shadow?.38:.62}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float d=length(u);gl_FragColor=vec4(0.,0.,.02,o*pow(max(0.,1.-d),1.4));}'}),48);this.bm.frustumCulled=false;this.bm.renderOrder=1;this.s.add(this.bm);this.bM=new THREE.Matrix4();}this.bm.material.uniforms.o.value=this.eng.q.shadow?.38:.62;let n=0;for(const a of L){if(n>=48)break;if(!a.rig||a.gone)continue;const y=gy(a.pos),h=a.pos.y-y;if(h>7)continue;const r=a.r*(1.9+h*.12)*(1-h/9);this.bM.makeScale(r,1,r).setPosition(a.pos.x,y+.05,a.pos.z);this.bm.setMatrixAt(n++,this.bM);}this.bm.count=n;this.bm.instanceMatrix.needsUpdate=true;}
  // crea un exemplar de cada efecte perquè els shaders quedin compilats abans de jugar
  warm(p){for(const t in SH)this.mesh(t,p,'#fff',.05);}
  mesh(type,pos,color,life,opt={}){
    let m=(this.pool[type]||=[]).pop();
    if(!m){const mat=new THREE.ShaderMaterial({uniforms:{a:{value:0},t:{value:0},k:{value:new THREE.Color()},p1:{value:0}},vertexShader:VS,fragmentShader:`uniform float a,t,p1;uniform vec3 k;varying vec2 vUv;varying vec3 vN,vVw,vP;${NZ}void main(){vec4 o;${SH[type]}${type==='portal'||type==='scorch'?'gl_FragColor=o;':'float oa=clamp(o.a,0.,1.);gl_FragColor=vec4(min(o.rgb,vec3(1.65))*oa,oa*.55);'}}`,transparent:true,depthWrite:false,side:THREE.DoubleSide,...(type==='portal'||type==='scorch'?{blending:THREE.NormalBlending}:PRE)});
      m=new THREE.Mesh(type==='bolt'?new THREE.BufferGeometry():this.G[type],mat);m.renderOrder=type==='scorch'?2:4;}
    m.visible=true;m.position.copy(pos);m.rotation.set(0,0,0);m.quaternion.identity();m.scale.setScalar(1);m.material.uniforms.k.value.copy(C(color));m.material.uniforms.a.value=0;m.material.uniforms.p1.value=opt.p1||0;m.frustumCulled=type!=='bolt';
    this.s.add(m);const e={m,type,t:0,life,up:opt.up,alive:true};this.live.push(e);return e;}
  kill(e){if(e&&e.alive)e.t=Math.max(e.t,e.life-.12);}
  // --- primitives d'alt nivell
  ring(p,c,r=6,life=.5,y=.12){return this.mesh('ring',V(p.x,p.y+y,p.z),c,life,{up:(e,a)=>e.m.scale.setScalar(.2+r*(1-(1-a)**3))});}
  ringV(p,dir,c,r=2,life=.35){const e=this.mesh('ring',p,c,life,{up:(e,a)=>e.m.scale.setScalar(.1+r*(1-(1-a)**2))});e.m.quaternion.setFromUnitVectors(V(0,1,0),dir);return e;}
  warn(p,r,life,c='#ff3b30'){const e=this.mesh('disc',V(p.x,p.y+.15,p.z),c,life,{up:(e,a)=>{e.m.material.uniforms.p1.value=a;}});e.m.scale.setScalar(r);return e;}
  blast(p,c,r=4,life=.4){const e=this.mesh('blast',p,c,life,{up:(e,a)=>e.m.scale.setScalar(.1+r*(1-(1-a)**3))});this.light(p,c,r*7,life*1.6);return e;}
  explode(p,c='#ff9a3a',r=4){this.blast(p,c,r*.7,.5);this.ring(p,c,r*1.35,.5,.2);this.star(p,c,r*1.5,.2);this.blast(p,'#ffb45a',r*.5,.55);this.burst(p,c,16+r*3,r*5,.7,.24,-9);this.burst(p,'#fff0c0',8,r*7,.35,.16,-4);this.smoke(p,'#4a4046',8,r*1.1,1.7,r*.55);this.smoke(p,c,3,r*.6,.5,r*.4);if(this.gy)this.scorch(V(p.x,this.gy(p),p.z),c,r*.75);this.shakeAt(p,r*.07);}
  bubble(p,c,r,life){const e=this.mesh('bub',p,c,life);e.m.scale.setScalar(r);return e;}
  beam(a,b,c,w=.3,life=.25){const e=this.mesh('beam',a,c,life,{up:(e,x)=>{const k=w*(1-x*.6);e.m.scale.x=k;e.m.scale.y=k;}});this.setBeam(e,a,b,w);return e;}
  setBeam(e,a,b,w){e.m.position.copy(a);e.m.lookAt(b);const d=a.distanceTo(b);e.m.scale.set(w,w,d);e.m.material.uniforms.p1.value=d*.2;}
  pillar(p,c,r=1,h=14,life=.6){const e=this.mesh('pill',p,c,life,{up:(e,a)=>e.m.scale.set(r*(1-a*.5),h,r*(1-a*.5))});e.m.scale.set(r,h,r);return e;}
  marker(p,c,r=1.6,h=60){const e=this.mesh('mark',p,c,1e9);e.m.scale.set(r,h,r);return e;}
  slash(p,yaw,c,r=2.2,tilt=0,life=.24,pitch=0){const e=this.mesh('slash',p,c,life,{up:(e,a)=>e.m.scale.setScalar(r*(.85+.25*a))});e.m.rotation.set(pitch,yaw,tilt,'YXZ');e.m.scale.setScalar(r);return e;}
  star(p,c,r=1,life=.14,spin){const e=this.mesh('star',p,c,life,{p1:spin??rand(1.5),up:(e,a)=>{e.m.quaternion.copy(this.eng.cam.quaternion);e.m.scale.setScalar(r*(.55+.6*Math.sqrt(a)));}});e.m.quaternion.copy(this.eng.cam.quaternion);e.m.scale.setScalar(r*.55);return e;}
  scorch(p,c,r=2,life=7){if(this.nSc>14)return;this.nSc=(this.nSc||0)+1;const e=this.mesh('scorch',V(p.x,p.y+.07,p.z),c,life,{p1:rand(50)});e.sc=1;e.m.scale.setScalar(r);return e;}
  muzzle(p,dir,c,s=.2){if(this.mz>this.t)return;this.mz=this.t+.03;this.star(p,c,.45+s*2.4,.09);const L=.7+s*3;const e=this.mesh('cone',p,c,.09,{up:(e,a)=>e.m.scale.set(L*.3,L*.3,L*(.6+.5*a))});e.m.lookAt(V().copy(p).add(dir));this.burst(p,c,4,4+s*6,.18,.12,0,dir);this.light(p,c,6+s*16,.1);}
  tail(p,c,w,L){const e=this.mesh('tail',p,c,1e9,{p1:rand(20)});e.m.scale.set(w,w,L);return e;}
  portal(p,dir,c,r=1.6,life=2){const e=this.mesh('portal',p,c,life,{up:(e,a)=>{const s=smooth(Math.min(a*life*4,1))*smooth(Math.min((1-a)*life*4,1));e.m.scale.setScalar(Math.max(.01,r*s));}});e.m.lookAt(p.clone().add(dir));return e;}
  cone(p,dir,c,L=8,w=4,life=.35){const e=this.mesh('cone',p,c,life,{up:(e,a)=>e.m.scale.set(w*(.4+.6*a),w*(.4+.6*a),L*(.5+.5*Math.min(1,a*3)))});e.m.lookAt(p.clone().add(dir));return e;}
  orb(p,c,r){const e=this.mesh('orb',p,c,1e9);e.m.scale.setScalar(r);return e;}
  bolt(a,b,c='#9fe8ff',w=.12,life=.18,jag=.12){const e=this.mesh('bolt',V(),c,life),g=e.m.geometry,d=b.clone().sub(a),L=d.length(),n=clamp(Math.ceil(L/.55),6,44);d.normalize();const s=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),X=s.cross(d).normalize(),Y=d.clone().cross(X);
    const pts=[],K=Math.max(2,Math.round(n/5)),A=L*jag*.42,c1=[],c2=[];for(let i=0;i<=K;i++){const e=i===0||i===K?0:A;c1.push(rand(-e,e));c2.push(rand(-e,e));}for(let i=0;i<=n;i++){const u=i/n*K,k=Math.min(K-1,u|0),z=u-k,j=i===0||i===n?0:Math.min(.32,A*.35);pts.push(a.clone().addScaledVector(d,L*i/n).addScaledVector(X,c1[k]*(1-z)+c1[k+1]*z+rand(-j,j)).addScaledVector(Y,c2[k]*(1-z)+c2[k+1]*z+rand(-j,j)));}
    const p=[],ix=[],uu=[];const strip=(P,ax,W)=>{const o=p.length/3;P.forEach((q,i)=>{const k=W*2.6*(1-.5*i/P.length);uu.push(0,0,1,0);p.push(q.x+ax.x*k,q.y+ax.y*k,q.z+ax.z*k,q.x-ax.x*k,q.y-ax.y*k,q.z-ax.z*k);if(i<P.length-1){const j=o+i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}});};
    strip(pts,X,w);strip(pts,Y,w);if(L>5){const j=n/2|0,br=[pts[j]];const bd=V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(L*.03);for(let i=1;i<8;i++)br.push(br[i-1].clone().add(bd).add(V(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(Math.min(.3,L*.03))).addScaledVector(d,L*.03));strip(br,X,w*.6);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const z=new Float32Array(p.length);g.setAttribute('normal',new THREE.BufferAttribute(z,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));g.setIndex(ix);this.star(b,c,w*9,life);return e;}
  thunder(p,c='#9fe8ff',h=32){this.bolt(V(p.x+rand(-4,4),p.y+h,p.z+rand(-4,4)),p,c,.34,.24,.13);this.bolt(V(p.x+rand(-3,3),p.y+h,p.z+rand(-3,3)),p,'#ffffff',.14,.16,.1);this.ring(p,c,4,.4);this.burst(p,c,12,9,.4,.25);this.light(V(p.x,p.y+2,p.z),c,70,.25);}
  burst(p,c,n=10,sp=6,life=.5,size=.22,g=-6,dir){c=col(c);n=Math.ceil(n*this.mult);const v=V();for(let i=0;i<n;i++){const t=rand(TAU),z=rand(-1,1),r=Math.sqrt(1-z*z),s=sp*rand(.35,1);v.set(Math.cos(t)*r*s,z*s,Math.sin(t)*r*s);if(dir)v.addScaledVector(dir,sp*1.1);this.add.add(p,v,c,life*rand(.6,1.2),size*rand(.6,1.4),g);}}
  spark(p,c,v,life=.4,size=.2,g=0){this.add.add(p,v,col(c),life,size,g);}
  smoke(p,c='#55505a',n=5,sp=2,life=1,size=1){c=col(c);n=Math.ceil(n*this.mult);const v=V();for(let i=0;i<n;i++){v.set(rand(-1,1)*sp,rand(.2,1)*sp,rand(-1,1)*sp);this.smk.add(p,v,c,life*rand(.7,1.3),size*rand(.7,1.3),.5);}}
  hit(p,c,big){this.burst(p,c,big?16:7,big?13:8,.34,big?.2:.13,-9);this.star(p,c,big?1.7:.8,big?.17:.11);if(big){const d=V().copy(this.eng.cam.position).sub(p).normalize();this.ringV(p,d,c,1.9,.24);this.smoke(p,'#8a8088',2,1.2,.45,.6);}const e=this.mesh('blast',p,c,big?.2:.13,{up:(e,a)=>e.m.scale.setScalar((big?1.1:.5)*(.4+a))});}
  light(p,c,i,d=.3){let b=null;for(const L of this.lights)if(!b||L.t<b.t)b=L;if(!b)return;b.l.position.copy(p);b.l.color.copy(C(c));b.i=i;b.t=b.d=d;}
  shakeAt(p,a){const d=this.eng.cam.position.distanceTo(p);this.shake=Math.min(1.1,this.shake+a*clamp(1.4-d/40));}
  update(dt){this.t+=dt;this.add.u.t.value=this.smk.u.t.value=this.t;this.add.u.h.value=this.smk.u.h.value=this.eng.r.domElement.height*.9;
    for(let i=this.live.length-1;i>=0;i--){const e=this.live[i];e.t+=dt;if(e.t>=e.life){e.alive=false;this.s.remove(e.m);if(e.sc)this.nSc--;(this.pool[e.type]||=[]).push(e.m);this.live[i]=this.live[this.live.length-1];this.live.pop();continue;}
      const a=e.life>1e8?0:e.t/e.life;e.m.material.uniforms.a.value=a;e.m.material.uniforms.t.value=this.t;e.up&&e.up(e,a,dt);}
    for(const L of this.lights){L.t=Math.max(0,L.t-dt);L.l.intensity=L.i*(L.t/L.d)**2;}
    this.shake=Math.max(0,this.shake-dt*1.9);this.add.flush();this.smk.flush();}
  clear(){this.nSc=0;for(const e of this.live){e.alive=false;this.s.remove(e.m);(this.pool[e.type]||=[]).push(e.m);}this.live.length=0;}
}
