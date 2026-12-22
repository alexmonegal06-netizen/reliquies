// Constructor procedural de personatges: una sola SkinnedMesh per personatge (1 draw call).
import * as THREE from 'three';
import {clamp,smooth,TAU} from '../core/util.js';
export const BN=['hips','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'];
export const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
const PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14];
const spow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const _c=new THREE.Color();
export class GB{
  constructor(mats){this.mats=mats;this.p=[];this.n=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.ix=[];this.k={};}
  mat(k){let m=this.k[k];if(!m){const s=this.mats[k]||this.mats.main;_c.set(s[0]);m=this.k[k]=[_c.r,_c.g,_c.b,s[1]??.6,s[2]??0,s[3]??0];}return m;}
  // fn(u,v)->[x,y,z]; u gira (x=cos,z=sin), v baixa. zone(u,v)->material|null
  grid(nu,nv,fn,zone,wt,{wrap=true,flut=null}={}){
    const W=wrap?nu:nu+1,N=W*(nv+1),P=new Float32Array(N*3),Nn=new Float32Array(N*3);
    for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const q=fn(i/nu,j/nv),o=(j*W+i)*3;P[o]=q[0];P[o+1]=q[1];P[o+2]=q[2];}
    const quads=[];
    const tri=(a,b,c)=>{a*=3;b*=3;c*=3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of[a,b,c]){Nn[o]+=x;Nn[o+1]+=y;Nn[o+2]+=z;}};
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const i2=wrap?(i+1)%nu:i+1,a=j*W+i,b=j*W+i2,c=(j+1)*W+i2,d=(j+1)*W+i;
      tri(a,b,c);tri(a,c,d);const z=typeof zone==='string'?zone:zone((i+.5)/nu,(j+.5)/nv);if(z)quads.push([a,b,c,d,z]);}
    const map=new Map();
    const vert=(i,z)=>{const key=z+i;let r=map.get(key);if(r!==undefined)return r;r=this.p.length/3;map.set(key,r);const o=i*3;
      this.p.push(P[o],P[o+1],P[o+2]);const l=Math.hypot(Nn[o],Nn[o+1],Nn[o+2])||1;this.n.push(Nn[o]/l,Nn[o+1]/l,Nn[o+2]/l);
      const m=this.mat(z);this.c.push(m[0],m[1],m[2]);const u=(i%W)/nu,v=((i/W)|0)/nv;this.m.push(m[3],m[4],m[5],flut?flut(u,v):0);
      const w=typeof wt==='function'?wt(P[o],P[o+1],P[o+2]):[wt,1,0];this.si.push(w[0],w[2]||0,0,0);this.sw.push(w[1],1-w[1],0,0);return r;};
    for(const[a,b,c,d,z]of quads){const A=vert(a,z),B_=vert(b,z),C=vert(c,z),D=vert(d,z);this.ix.push(A,B_,C,A,C,D);}
    return this;
  }
  xf(rot,c){const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(rot||[0,0,0])));const m=e.elements;
    return(x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+c[0],m[1]*x+m[5]*y+m[9]*z+c[1],m[2]*x+m[6]*y+m[10]*z+c[2]];}
  box(b,c,h,mat,rot,e=.35,nu=12,nv=6){const T=this.xf(rot,c);
    return this.grid(nu,nv,(u,v)=>{const t=(u+.5/nu)*TAU,f=Math.PI/2-v*Math.PI,cf=spow(Math.cos(f),e);return T(h[0]*cf*spow(Math.cos(t),e),h[1]*spow(Math.sin(f),e),h[2]*cf*spow(Math.sin(t),e));},mat,b);}
  ball(b,c,h,mat,rot,nu=12,nv=8){return this.box(b,c,typeof h==='number'?[h,h,h]:h,mat,rot,1,nu,nv);}
  cyl(b,c,r1,r2,h,mat,rot,nu=10){const T=this.xf(rot,c),R=[0,r1,r1,r2,r2,0],Y=[.5,.5,.5,-.5,-.5,-.5]; // r1 dalt, r2 baix
    return this.grid(nu,5,(u,v)=>{const i=Math.round(v*5),t=u*TAU;return T(R[i]*Math.cos(t),Y[i]*h,R[i]*Math.sin(t));},mat,b);}
  spike(b,c,r,h,mat,rot,nu=6){return this.cyl(b,c,.001,r,h,mat,rot,nu);}
  torus(b,c,R,r,mat,rot,nu=20,nv=6,arc=1){const T=this.xf(rot,c);
    return this.grid(nu,nv,(u,v)=>{const t=u*TAU*arc,f=-v*TAU,q=R+r*Math.cos(f);return T(q*Math.cos(t),r*Math.sin(f),q*Math.sin(t));},mat,b,{wrap:arc===1});}
  // bola solta de cable/banya: punts [x,y,z,r]
  path(b,pts,mat,nu=7,sub=4,flut){const n=pts.length-1,nv=n*sub,at=v=>{const f=v*n,i=Math.min(n-1,f|0),t=f-i,g=k=>pts[clamp(k,0,n)],a=g(i-1),q=g(i),c=g(i+1),d=g(i+2);
      return[0,1,2,3].map(k=>.5*(2*q[k]+(c[k]-a[k])*t+(2*a[k]-5*q[k]+4*c[k]-d[k])*t*t+(3*q[k]-a[k]-3*c[k]+d[k])*t*t*t));};
    return this.grid(nu,nv,(u,v)=>{const p=at(v),q=at(Math.min(1,v+.01)),o=v>.98?at(v-.02):p,e=v>.98?p:q;const d=new THREE.Vector3(e[0]-o[0],e[1]-o[1],e[2]-o[2]).normalize();
      const s=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);const X=s.clone().cross(d).normalize(),Y=d.clone().cross(X);const t=-u*TAU,r=Math.max(.0005,p[3]),C=Math.cos(t)*r,S=Math.sin(t)*r;
      return[p[0]+X.x*C+Y.x*S,p[1]+X.y*C+Y.y*S,p[2]+X.z*C+Y.z*S];},mat,b,{flut:flut?(u,v)=>v*flut:null});}
  geo(skin=true){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array)=>g.setAttribute(n,new THREE.BufferAttribute(new T(a),s));
    A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('aM',this.m,4);if(skin){A('skinIndex',this.si,4,Uint8Array);A('skinWeight',this.sw,4);}
    g.setIndex(this.ix);g.computeBoundingSphere();return g;}
}
const interp=(rows,v)=>{const n=rows.length-1,f=v*n,i=Math.min(n-1,f|0),t=f-i,g=k=>rows[clamp(k,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));};
const bl=(y,a,b)=>clamp((y-a)/(b-a));
const gs=(x,s)=>Math.exp(-x*x/(2*s*s));
export const DP={sw:.215,hw:.098,arm:1,fore:1,leg:1,chest:1,waist:1,hip:1,neck:1,head:1,hand:1,fem:0,belly:0};
export function joints(P){const s=P.sw,h=P.hw;return[[0,.98,0],[0,1.12,0],[0,1.3,0],[0,1.56,0],[s,1.46,0],[s,1.16,0],[s,.9,0],[-s,1.46,0],[-s,1.16,0],[-s,.9,0],[h,.94,0],[h,.51,0],[h,.09,0],[-h,.94,0],[-h,.51,0],[-h,.09,0]];}
const HC=[0,1.725,.008];
export function headPt(P,dx,dy,dz,k=1,face=1){let x=dx*.088,y=dy*.122,z=dz*.104;if(dy<0){const t=-dy;x*=1-.34*t*t;z=z*(1-.18*t)+.014*t;}
  if(dz>0&&face){z+=.024*gs(dx,.1)*gs(dy+.12,.15)*face;z-=.013*gs(Math.abs(dx)-.36,.13)*gs(dy-.06,.1)*face;z+=.006*gs(dy-.24,.08)*face;z+=.005*gs(dx,.2)*gs(dy+.5,.06)*face;}
  const s=P.head*k;return[HC[0]+x*s,HC[1]+y*s+(P.head-1)*.09,HC[2]+z*s];}
export function buildBody(look,mats,q=1){
  const P={...DP,...look.P},G=new GB(mats),S=q?1:.6;G.P=P;
  const zt=look.zt||(()=>'main'),za=look.za||(()=>'main'),zl=look.zl||(()=>'main');
  if(!look.noBody){
  const c=P.chest,w=P.waist,h=P.hip,F=P.fem;
  const T=[[.86,.03,.03],[.885,.1*h,.085*h],[.94,.158*h,.108*h],[1.0,.162*h,.11*h],[1.08,.14*w,.096*w],[1.15,.13*w,.09*w],[1.25,.15*(c+w)/2,.1*(c+w)/2],[1.35,.18*c,.118*c],[1.43,.188*c,.118*c],[1.49,.155*c,.092*c],[1.535,.085*(P.neck+c)/2,.07*P.neck],[1.57,.056*P.neck,.056*P.neck],[1.66,.053*P.neck,.055*P.neck]];
  const nu=Math.round(30*S/2)*2,nv=Math.round(46*S);
  G.grid(nu,nv,(u,v)=>{const[y,rx,rz]=interp(T,v),t=u*TAU,s=Math.sin(t);let a=Math.PI/2-t;while(a<-Math.PI)a+=TAU;const aa=Math.abs(a);let k=1;
    if(F){k+=.3*gs(aa-.52,.3)*gs(y-1.36,.045);}else{k+=.13*gs(aa-.42,.3)*gs(y-1.395,.045)-.05*gs(aa,.09)*gs(y-1.38,.06);}
    if(aa<.8&&y>1.02&&y<1.3&&!F)k+=.022*Math.sin((y-1.02)*70)*(1-aa/.8)-.03*gs(aa,.06);
    k+=.05*gs(Math.PI-aa-.5,.3)*gs(y-1.36,.1);k-=.07*gs(Math.PI-aa,.12)*gs(y-1.3,.16);k+=P.belly*gs(aa,.8)*gs(y-1.12,.1);
    return[rx*k*Math.cos(t),y,rz*k*s-.012*gs(y-1.15,.1)];},
   (u,v)=>{let a=Math.PI/2-u*TAU;while(a<-Math.PI)a+=TAU;return zt(interp(T,v)[0],a);},
   (x,y)=>y<1?[0,1,0]:y<1.16?[1,bl(y,1,1.16),0]:y<1.32?[2,bl(y,1.16,1.32),1]:y<1.54?[2,1,0]:[3,bl(y,1.54,1.63),2]);
  const ar=P.arm,fo=P.fore*ar,A=[[1.535,.012,0],[1.52,.048*ar,0],[1.47,.074*ar,0],[1.4,.07*ar,0],[1.33,.057*ar,0],[1.26,.06*ar,.004],[1.2,.05*ar,0],[1.16,.047*ar,-.004],[1.1,.055*fo,0],[1.03,.049*fo,0],[.95,.037*fo,0],[.885,.032*fo,0]];
  const L=[[.99,.07*P.leg,.09*P.leg],[.92,.1*P.leg,0],[.82,.1*P.leg,.005],[.7,.084*P.leg,.008],[.59,.066*P.leg,.004],[.51,.059*P.leg,.004],[.44,.061*P.leg,-.006],[.36,.066*P.leg,-.014],[.25,.05*P.leg,-.008],[.14,.038*P.leg,0],[.06,.042*P.leg,0]];L[0][2]=0;
  const na=Math.round(12*S)+2,nva=Math.round(30*S);
  for(const s of[1,-1]){const ua=s>0?4:7,th=s>0?10:13,x0=s*P.sw,xh=s*P.hw;
    G.grid(na,nva,(u,v)=>{const[y,r,z]=interp(A,v),t=u*TAU,o=y>1.45?-s*.02*(y-1.45)/.08:0;return[x0+o+r*.92*Math.cos(t),y,z+r*Math.sin(t)];},(u,v)=>za(interp(A,v)[0],s,u),
     (x,y)=>y>1.44?[ua,1-.55*bl(y,1.44,1.53),2]:y>1.205?[ua,1,0]:y>1.115?[ua+1,1-bl(y,1.115,1.205),ua]:[ua+1,1,0]);
    if(!look.noHands){const hk=P.hand*fo,hz=za(.88,s,0);G.box(ua+2,[x0,.845,.004],[.033*hk,.047*hk,.043*hk],hz,null,.7,10,6);G.box(ua+2,[x0-s*.03*hk,.858,.03*hk],[.013*hk,.028*hk,.014*hk],hz,[.5,0,0],.8,6,4);}
    G.grid(na,nva,(u,v)=>{const[y,r,z]=interp(L,v),t=u*TAU;return[xh+r*.95*Math.cos(t),y,z+r*Math.sin(t)];},(u,v)=>zl(interp(L,v)[0],s,u),
     (x,y)=>y>.9?[th,1-.5*bl(y,.9,.99),0]:y>.56?[th,1,0]:y>.46?[th+1,1-bl(y,.46,.56),th]:y>.11?[th+1,1,0]:[th+2,1-bl(y,.05,.11),th+1]);
    const fz=zl(.05,s,0),f=P.leg;G.box(th+2,[xh,.042,.045],[.048*f,.044,.125*Math.sqrt(f)],fz,null,.6,12,6);G.box(th+2,[xh,.012,.045],[.053*f,.014,.133*Math.sqrt(f)],'sole',null,.4,10,4);
  }}
  // cap
  const hd=look.head;
  if(hd){const zh=hd.zone||(()=>hd.type==='face'?'skin':'mask');const n1=Math.round(24*S),n2=Math.round(18*S),fc=hd.type==='face'?1:.55;
    const dir=(u,v)=>{const t=u*TAU,f=Math.PI/2-v*Math.PI,cf=Math.cos(f);return[cf*Math.cos(t),Math.sin(f),cf*Math.sin(t)];};
    G.grid(n1,n2,(u,v)=>headPt(P,...dir(u,v),1,fc),(u,v)=>zh(...dir(u,v)),3);
    const hs=P.head,E=(x,y,z,r,m,rot)=>G.ball(3,[x*hs,HC[1]+y*hs+(P.head-1)*.09,HC[2]+z*hs],r.map(a=>a*hs),m,rot,8,6);
    if(hd.type==='face'){for(const s of[1,-1]){G.box(3,[s*.088*hs,HC[1]+(P.head-1)*.09,.0],[.01*hs,.026*hs,.016*hs],'skin',[0,s*.3,0],.8,8,5);
        E(s*.032,.008,.087,[.0155,.0095,.009],'eye');E(s*.032,.008,.0945,[.0066,.0074,.0036],'iris');G.box(3,[s*.033*hs,HC[1]+.03*hs+(P.head-1)*.09,HC[2]+.094*hs],[.02*hs,.0042*hs,.006*hs],'hair',[0,s*.25,-s*.12],.6,8,4);}
      E(0,-.057,.0925,[.021,.0048,.006],'lip');}
    if(hd.shell){const k=hd.shell.k||1.1,z=hd.shell.zone;G.grid(n1,n2,(u,v)=>{const d=dir(u,v),e=hd.shell.off?hd.shell.off(...d):0;return headPt(P,...d,k+e,0);},(u,v)=>z(...dir(u,v)),3);}
  }
  look.extra&&look.extra(G,P);
  if(look.cape){const c=look.cape,wd=c.w||.24,ln=c.l||1.05,top=c.y||1.47,zz=-(c.z||.12)*P.chest;
    G.grid(14,14,(u,v)=>{const x=(u-.5)*2,sp=wd*(1+(c.flare??.55)*v),tat=c.tatter?.1*Math.abs(Math.sin(u*TAU*c.tatter)):0;return[-x*sp,top-ln*v*(1-tat*v),zz-.05*v-.045*Math.cos(x*8)*(.25+v)*.6+.07*x*x*(1-v)];},
     (u,v)=>c.edge&&(v>.93||u<.07||u>.93)?c.edge:c.mat||'cape',(x,y)=>[2,1,0],{wrap:false,flut:(u,v)=>v*v*(c.f||1)});}
  return G;
}
export const U={time:{value:0}};
export function charMaterial(two=false,u0=null){
  const u=u0||{uFlash:{value:new THREE.Color(0,0,0)},uCry:{value:0},uGhost:{value:0},uGlow:{value:1},uWind:{value:0},uRim:{value:new THREE.Color(.3,.38,.5)},uCrk:{value:new THREE.Color(1,.35,.1)},uTime:U.time};
  const m=new THREE.MeshStandardMaterial({vertexColors:true,side:two?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:1.15});m.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;varying vec4 vM;varying vec3 vR;uniform float uTime,uWind;')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
     vM=aM;vR=position;if(aM.w>0.001){float f=aM.w;transformed.z-=f*(.06+uWind*.75)+f*.07*sin(uTime*(4.+uWind*6.)+position.y*5.+position.x*3.);transformed.y+=f*uWind*.42;transformed.x+=f*.05*sin(uTime*3.1+position.y*4.);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;varying vec3 vR;uniform vec3 uFlash,uRim,uCrk;float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}uniform float uCry,uGhost,uGlow,uTime;')
     .replace('#include <color_fragment>',`#include <color_fragment>
     if(uGhost>0.){vec2 gp=floor(mod(gl_FragCoord.xy,4.));float th=mod(gp.x*5.+gp.y*7.+gp.x*gp.y*3.,16.)/16.;if(th<uGhost)discard;}
     vec3 pr=vR*vec3(130.,130.,130.);float wv=sin(pr.x+pr.y)*sin(pr.y-pr.x+pr.z);
     float pl=smoothstep(.0,.03,abs(fract(vR.y*9.)-.5))*.5+.5;
     diffuseColor.rgb*=mix(1.+.09*wv*step(.45,vM.x),mix(.72,1.,pl),step(.5,vM.y));
     float cn=step(.5,fract(sin(dot(floor(vR*22.),vec3(12.9,78.2,37.7)))*4375.5));
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.4,.55),vec3(.55,.9,1.),cn),uCry);`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(vM.x+.06*wv,.05,1.),.12,uCry);')
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vM.y,.35,uCry);')
     .replace('#include <emissivemap_fragment>',`if(vM.z<0.){float q=abs(vn(vR*9.)-.5)+.5*abs(vn(vR*21.+4.)-.5);float ck=smoothstep(.075,.02,q);totalEmissiveRadiance+=uCrk*(ck*2.6+smoothstep(.2,.0,q)*.25)*uGlow*(1.-uCry)*(.8+.2*sin(uTime*2.+vR.y*7.));diffuseColor.rgb*=1.-ck*.5;}
     totalEmissiveRadiance+=vColor.rgb*max(vM.z,0.)*uGlow*(1.-uCry)*(.88+.12*sin(uTime*5.+vR.y*9.));
     float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=uRim*fr*.75+uFlash+vec3(.1,.5,.7)*fr*uCry*1.5+vec3(.4,.8,1.)*fr*uGhost*1.5;`);};
  m.customProgramCacheKey=()=>'char'+two;return m;
}
const cache=new Map();
export function makeRig(look,mats,key,q=1){
  let g=cache.get(key);if(!g){g=buildBody(look,mats,q).geo();cache.set(key,g);}
  const P={...DP,...look.P},J=joints(P),bones=BN.map(n=>{const b=new THREE.Bone();b.name=n;return b;});
  PAR.forEach((p,i)=>{const o=p<0?[0,0,0]:J[p];bones[i].position.set(J[i][0]-o[0],J[i][1]-o[1],J[i][2]-o[2]);if(p>=0)bones[p].add(bones[i]);});
  const mat=charMaterial(!!look.cape||!!look.two),mesh=new THREE.SkinnedMesh(g,mat);mesh.add(bones[0]);bones[0].updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones),new THREE.Matrix4());mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.1,0),look.bs||2.4);if(mats.crk)mat.u.uCrk.value.set(mats.crk[0]);mesh.castShadow=true;mesh.receiveShadow=false;
  const wmat=(look.weapon||look.back)?charMaterial(true,mat.u):null;const grp=new THREE.Group();grp.add(mesh);const wp={};
  for(const s of['R','L'])if(look.weapon?.[s]){const k=key+'_w'+s;let wg=cache.get(k);if(!wg){const G=new GB(mats);look.weapon[s](G);wg=G.geo(false);cache.set(k,wg);}
    const wm=new THREE.Mesh(wg,wmat);wm.castShadow=true;bones[s==='R'?9:6].add(wm);wp[s]=wm;}
  if(look.back){const G=new GB(mats);look.back(G);const bm=new THREE.Mesh(G.geo(false),wmat);bones[2].add(bm);wp.back=bm;}
  return{grp,mesh,bones,mat,u:mat.u,wp,hipY:J[0][1],look};
}
export function clearRigCache(keep){for(const[k,g]of cache)if(!keep(k)){g.dispose();cache.delete(k);}}
