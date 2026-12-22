import * as THREE from 'three';
import {V,clamp,lerp,rng,TAU,fbm,dist2,rand} from '../core/util.js';
import {texSet,freeTex} from './tex.js';
import {LEVELS} from './levels.js';
const M4=THREE.Matrix4,_m=new M4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
const GEO={box:new THREE.BoxGeometry(1,1,1).translate(0,.5,0),ico:new THREE.IcosahedronGeometry(1,2),ico1:new THREE.IcosahedronGeometry(1,1),
 cry:(()=>{const a=new THREE.CylinderGeometry(.62,1,.72,6,1,true).translate(0,.36,0),b=new THREE.ConeGeometry(.62,.28,6,1,true).translate(0,.86,0);return[a.toNonIndexed(),b.toNonIndexed()].map(g=>{g.computeVertexNormals();return g;});})(),
 cap:new THREE.SphereGeometry(1,18,8,0,TAU,0,Math.PI/2)};
const SKY=`varying vec3 d;uniform vec3 top,mid,hor,low,sunc,neb1,neb2;uniform vec3 sund;uniform float stars,neb,cloud,sunS;uniform vec4 pl[3];uniform vec3 pc[3],pc2[3];uniform float ringp;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.03+1.7;a*=.5;}return r;}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=y>0.?mix(hor,mix(mid,top,smoothstep(.15,.8,y)),smoothstep(0.,.28,y)):mix(hor,low,smoothstep(0.,-.2,y));
 float st=h(floor(v*170.));float sp=step(.9965,st)*smoothstep(.0,.3,y+.15);c+=sp*stars*vec3(.8,.9,1.2)*(.4+2.*fract(st*917.));
 float nb=fb(v*2.3+3.);float nb2=fb(v*5.+nb*2.);c+=neb*(neb1*smoothstep(.45,.85,nb)+neb2*smoothstep(.5,.9,nb2))*smoothstep(-.1,.3,y);
 float sd=max(0.,dot(v,normalize(sund)));c+=sunc*(pow(sd,900.)*sunS*8.+pow(sd,24.)*.35+pow(sd,5.)*.12);
 for(int i=0;i<3;i++){if(pl[i].w<=0.)continue;vec3 pd=normalize(pl[i].xyz);float R=pl[i].w;float cs=dot(v,pd);if(cs>0.){vec3 r=normalize(cross(vec3(0,1,0),pd)),u=cross(pd,r);vec2 q=vec2(dot(v,r),dot(v,u))/R;float l=length(q);
   if(l<1.){vec3 nn=vec3(q,sqrt(1.-l*l));vec3 wn=nn.x*r+nn.y*u-nn.z*pd;float li=clamp(dot(wn,normalize(sund))*1.2+.12,0.02,1.);float b=fb(vec3(q*vec2(1.2,5.),float(i)*7.)+fb(vec3(q*3.,2.)));vec3 s=mix(pc[i],pc2[i],smoothstep(.3,.7,b));c=mix(c,s*li*1.3,smoothstep(1.,.985,l));}
   c+=pc[i]*.35*smoothstep(1.22,1.,l)*step(1.,l);
   if(i==0&&ringp>0.){vec2 q2=vec2(q.x*.94+q.y*.34,(-q.x*.34+q.y*.94)*4.2);float a=length(q2);float rr=smoothstep(1.35,1.4,a)*smoothstep(2.3,2.2,a)*(.5+.5*sin(a*26.));if(l>1.||q2.y<0.)c=mix(c,pc2[0]*1.1,rr*.75);}}}
 if(cloud>0.&&y>0.){vec2 cp=v.xz/(y+.12);float cl=smoothstep(.5,.8,fb(vec3(cp*.9,1.)));c=mix(c,mix(hor,vec3(1.),.35)*(.7+.5*sd),cl*cloud*smoothstep(.02,.25,y));}
 gl_FragColor=vec4(c,1.);}`;
export class World{
  constructor(eng,fx,id,variant='',seed=7){
    this.eng=eng;this.fx=fx;this.id=id;this.variant=variant;this.g=new THREE.Group();this.cols=[];this.hash=new Map();this.b=new Map();this.mats={};this.r=rng(seed+id.length*31);this.props=[];this.pads=[];this.R=112;this.killY=-30;this.height=()=>0;this.anim=[];this.texUsed=new Set();this.pts=[];this.tall=false;this.disp=[];
    this.cfg=null;const L=LEVELS[id];L.build(this,this.r,variant);this.finish();eng.scene.add(this.g);
  }
  get ts(){return this.eng.q.part>1000?512:256;}
  // -- materials
  mat(k){if(this.mats[k])return this.mats[k];let m;const E=(kind,o)=>{this.texUsed.add(kind+this.ts);const t=texSet(kind,this.ts);const p={vertexColors:true,map:t.map,normalMap:t.normalMap,...o};if(t.emissiveMap){p.emissiveMap=t.emissiveMap;p.emissive=new THREE.Color(1,1,1);p.emissiveIntensity=this.night??1.6;}return new THREE.MeshStandardMaterial(p);};
    if(k==='glow')m=new THREE.MeshBasicMaterial({vertexColors:true});
    else if(k==='gold')m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:.28});
    else if(k==='smooth')m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.1,roughness:.55});
    else if(k==='glass')m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.08});
    else if(k==='crystal')m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.08,emissive:new THREE.Color(this.cryE||'#1c6f8c'),emissiveIntensity:.55,flatShading:false});
    else if(k==='lava'||k==='water'){m=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0},c1:{value:new THREE.Color(k==='lava'?'#ff5a12':this.wat?.[0]||'#1a6f8a')},c2:{value:new THREE.Color(k==='lava'?'#2a0703':this.wat?.[1]||'#0a2f45')}}]),
      vertexShader:`varying vec3 w;varying vec3 vv;\n#include <fog_pars_vertex>\nvoid main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vv=cameraPosition-q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader:`uniform float t;uniform vec3 c1,c2;varying vec3 w,vv;\n#include <fog_pars_fragment>\nfloat h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 p=w.xz*.22+w.y*.3;float a=n(p+vec2(t*.12,t*.07))+.5*n(p*2.3-vec2(t*.16,-t*.1))+.25*n(p*5.+t*.2);a/=1.75;float f=pow(1.-abs(normalize(vv).y),3.);${k==='lava'?'vec3 c=mix(c1*2.6,c2,smoothstep(.32,.6,a));':'vec3 c=mix(c2,c1,smoothstep(.3,.75,a))+smoothstep(.68,.74,a)*.5+f*.35*c1;'}gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}`});this.anim.push(d=>m.uniforms.t.value+=d);}
    else{const o={rock:{roughness:.95},sand:{roughness:.95},grass:{roughness:1},panel:{roughness:.42,metalness:.65},plate:{roughness:.4,metalness:.7},brick:{roughness:.9},bark:{roughness:.95},asphalt:{roughness:.8},facade:{roughness:.35,metalness:.35}}[k]||{};m=E(k,o);}
    return this.mats[k]=m;}
  push(geo,mx,mat,color,uvs=0){const cs=70,e=mx.elements,key=mat+'|'+Math.floor(e[12]/cs)+'|'+Math.floor(e[14]/cs);let b=this.b.get(key);if(!b)this.b.set(key,b={mat,p:[],n:[],u:[],c:[]});
    const g=geo.index?(geo._ni||=geo.toNonIndexed()):geo,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,nm=new THREE.Matrix3().getNormalMatrix(mx),v=V(),w=V(),c=color instanceof THREE.Color?color:new THREE.Color(color);const hdr=mat==='glow'?2.2:1;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mx);w.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.p.push(v.x,v.y,v.z);b.n.push(w.x,w.y,w.z);b.c.push(c.r*hdr,c.g*hdr,c.b*hdr);
      if(uvs){const ax=Math.abs(w.x),ay=Math.abs(w.y),az=Math.abs(w.z);if(ay>ax&&ay>az)b.u.push(v.x/uvs,v.z/uvs);else if(ax>az)b.u.push(v.z/uvs,v.y/uvs);else b.u.push(v.x/uvs,v.y/uvs);}else b.u.push(U?U.getX(i):0,U?U.getY(i):0);}}
  T(x,y,z,sx=1,sy=1,sz=1,ry=0,rx=0,rz=0){return new M4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));}
  col(c){this.cols.push(c);const s=8,x0=c.x0??c.x-c.r,x1=c.x1??c.x+c.r,z0=c.z0??c.z-c.r,z1=c.z1??c.z+c.r;for(let i=Math.floor(x0/s);i<=Math.floor(x1/s);i++)for(let j=Math.floor(z0/s);j<=Math.floor(z1/s);j++){const k=i*4096+j;let a=this.hash.get(k);if(!a)this.hash.set(k,a=[]);a.push(c);}return c;}
  near(x,z){return this.hash.get(Math.floor(x/8)*4096+Math.floor(z/8))||[];}
  box(x,y,z,sx,sy,sz,mat,color,o={}){this.push(GEO.box,this.T(x,y,z,sx,sy,sz,o.ry||0,o.rx||0,o.rz||0),mat,color,o.uv||({facade:12.8,panel:5,brick:5,rock:6,bark:3,asphalt:8,sand:8,grass:5}[mat]||0));
    if(o.solid!==false){const r=o.ry||0,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));if(c>.98||s>.98){const w=c>.5?sx:sz,d=c>.5?sz:sx;this.col({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+sy});}
      else{const n=Math.max(1,Math.round(Math.max(sx,sz)/Math.min(sx,sz))),L=Math.max(sx,sz),W=Math.min(sx,sz),ax=sx>=sz;for(let i=0;i<n;i++){const t=(i+.5)/n*L-L/2,lx=ax?t:0,lz=ax?0:t;this.col({x:x+lx*Math.cos(r)+lz*Math.sin(r),z:z-lx*Math.sin(r)+lz*Math.cos(r),r:W*.56,y0:y,y1:y+sy});}}}}
  cyl(x,y,z,rt,rb,h,mat,color,o={}){const g=new THREE.CylinderGeometry(rt,rb,h,o.seg||14,1,!!o.open).translate(0,h/2,0);this.push(g,this.T(x,y,z,1,1,1,o.ry||0,o.rx||0,o.rz||0),mat,color,mat==='facade'?12.8:mat==='glow'||mat==='gold'||mat==='smooth'?0:5);if(o.solid!==false)this.col({x,z,r:Math.max(rb,rt)*.95,y0:y,y1:y+h});}
  geo(g,mx,mat,color,uv=0){this.push(g,mx,mat,color,uv);}
  rock(x,z,s,color,o={}){const y=(o.y??this.height(x,z))-s*.25,g=GEO.ico.clone(),P=g.attributes.position,k=this.r()*99;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i),c=P.getZ(i),n=.72+.6*fbm(a*1.6+k+c,b*1.6+k,3,3);P.setXYZ(i,a*n,b*n,c*n);}g.computeVertexNormals();const sy=s*(o.sy||.85);
    this.push(g,this.T(x,y,z,s,sy,s*(.8+this.r()*.4),this.r()*6,o.rx||0,o.rz||0),o.mat||'rock',color,6);if(o.solid!==false)this.col({x,z,r:s*.8,y0:y-sy,y1:y+sy*.72});}
  crystal(x,y,z,r,h,color,o={}){const n=o.n||3;for(let i=0;i<n;i++){const a=this.r()*TAU,t=i?.35+.35*this.r():.08,k=i?.45+.3*this.r():1,m=this.T(x+Math.cos(a)*r*(i?.6:0),y-.3,z+Math.sin(a)*r*(i?.6:0),r*k*.7,h*k,r*k*.7,a,t,0);for(const g of GEO.cry)this.push(g,m,'crystal',color);}if(o.solid!==false)this.col({x,z,r:r*.8,y0:y-1,y1:y+h*.7});}
  tree(x,z,s,leaf,bark='#5a3d28'){const y=this.height(x,z);this.cyl(x,y-.4,z,.22*s,.5*s,4.4*s,'bark',bark,{seg:8});for(let i=0;i<4;i++){const a=i*2.1+this.r(),q=i?1.5*s:0;const g=GEO.ico1.clone(),P=g.attributes.position;for(let j=0;j<P.count;j++){const n=.8+.4*fbm(P.getX(j)*2+i,P.getY(j)*2+P.getZ(j),4,2);P.setXYZ(j,P.getX(j)*n,P.getY(j)*n,P.getZ(j)*n);}g.computeVertexNormals();const c=new THREE.Color(leaf).offsetHSL((this.r()-.5)*.04,0,(this.r()-.5)*.08);this.push(g,this.T(x+Math.cos(a)*q,y+(4.4+(i?-.2+this.r():1.2))*s,z+Math.sin(a)*q,1.9*s,1.5*s,1.9*s,a),'grass',c,4);}}
  mushroom(x,z,h,c1,c2){const y=this.height(x,z);this.cyl(x,y-.3,z,h*.07,h*.13,h,'bark','#c9b8d8',{seg:9});const r=h*.48;this.push(GEO.cap,this.T(x,y+h*.93,z,r,h*.3,r),'smooth',c1);const g=new THREE.RingGeometry(h*.08,r*.98,18).rotateX(Math.PI/2);this.push(g,this.T(x,y+h*.94,z),'glow',new THREE.Color(c2).multiplyScalar(.35));for(let i=0;i<7;i++){const a=i*2.4,q=r*(.35+.09*i);this.push(GEO.ico1,this.T(x+Math.cos(a)*q,y+h*.93+h*.3*Math.sqrt(Math.max(0,1-(q/r)**2)),z+Math.sin(a)*q,h*.035,h*.015,h*.035),'glow',c2);}this.col({x,z,r:r*.92,y0:y+h*.9,y1:y+h*1.2});}
  arch(x,z,R,r,mat,color,ry=0,y0){const y=y0??this.height(x,z);this.push(new THREE.TorusGeometry(R,r,8,18,Math.PI),this.T(x,y-.5,z,1,1,1,ry),mat,color,6);for(const s of[1,-1])this.col({x:x+Math.cos(ry)*R*s,z:z-Math.sin(ry)*R*s,r:r*1.05,y0:y-1,y1:y+R*.5});}
  far(x,z,rad){for(const p of this.pts)if(Math.hypot(p.x-x,p.z-z)<rad)return false;return true;}
  scatter(n,rad,fn,rmin=0,rmax=this.R-4){let k=0;for(let t=0;t<n*12&&k<n;t++){const a=this.r()*TAU,q=rmin+(rmax-rmin)*Math.sqrt(this.r()),x=Math.cos(a)*q,z=Math.sin(a)*q;if(!this.far(x,z,rad))continue;fn(x,z,this.r,k);k++;}}
  points(a){this.pts=a.map(([x,z])=>V(x,0,z));}
  terrain(h,colr,mat,o={}){this.height=h;const S=(this.R+(o.ext??70))*2,n=this.eng.q.detail?150:96,g=new THREE.PlaneGeometry(S,S,n,n).rotateX(-Math.PI/2),P=g.attributes.position,c=new Float32Array(P.count*3),t=new THREE.Color();const uv=o.uv||7;
    for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=h(x,z);P.setY(i,y);t.set(colr(x,z,y));const k=.86+.28*fbm(x*.09,z*.09,5,3);c[i*3]=t.r*k;c[i*3+1]=t.g*k;c[i*3+2]=t.b*k;g.attributes.uv.setXY(i,x/uv,z/uv);}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,this.mat(mat));m.receiveShadow=true;this.g.add(m);this.disp.push(g);}
  liquid(y,kind='water',S=(this.R+120)*2){const g=new THREE.PlaneGeometry(S,S).rotateX(-Math.PI/2),m=new THREE.Mesh(g,this.mat(kind));m.position.y=y;this.g.add(m);this.disp.push(g);this.liqY=y;this.liqK=kind;}
  prop(type,x,z,y){this.props.push({type,pos:V(x,y??this.height(x,z),z),hp:type==='barrel'?14:type==='node'?20:10,alive:true,r:.8});}
  sky(o){this.skyO=o;}
  finish(){
    const o=this.skyO,S=this.eng.scene,q=this.eng.q,C=c=>new THREE.Color(c||'#000');
    for(const[,b]of this.b){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,this.mat(b.mat));m.receiveShadow=b.mat!=='glow';m.castShadow=b.mat!=='glow'&&b.mat!=='lava';m.matrixAutoUpdate=false;this.g.add(m);this.disp.push(g);}
    this.b=null;
    for(const p of this.pts)p.y=this.ground(p.x,p.z,40);
    // objectes trencables instanciats
    const defs={barrel:[new THREE.CylinderGeometry(.42,.42,1.15,10).translate(0,.58,0),'#e2502a'],crate:[new THREE.BoxGeometry(1,1,1).translate(0,.5,0),'#3aa8c9'],node:[new THREE.OctahedronGeometry(.6).translate(0,1.1,0),'#ffe27a']};
    this.inst={};for(const t in defs){const L=this.props.filter(p=>p.type===t);if(!L.length)continue;const m=new THREE.InstancedMesh(defs[t][0],t==='node'?new THREE.MeshStandardMaterial({color:defs[t][1],emissive:defs[t][1],emissiveIntensity:1.8,roughness:.2}):new THREE.MeshStandardMaterial({color:defs[t][1],roughness:.4,metalness:.4,emissive:defs[t][1],emissiveIntensity:.25,map:texSet('panel',this.ts).map}),L.length);this.texUsed.add('panel'+this.ts);L.forEach((p,i)=>{p.i=i;m.setMatrixAt(i,this.T(p.pos.x,p.pos.y,p.pos.z));});m.castShadow=true;m.frustumCulled=false;this.g.add(m);this.inst[t]=m;this.disp.push(defs[t][0]);}
    if(this.pads.length){const g=new THREE.CylinderGeometry(1.5,1.7,.18,20),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color('#4affd0').multiplyScalar(1.6)}),this.pads.length);this.pads.forEach((p,i)=>{p.y=this.ground(p.x,p.z,40);m.setMatrixAt(i,this.T(p.x,p.y+.06,p.z));});m.frustumCulled=false;this.g.add(m);this.disp.push(g);}
    // cel enfornat a cubemap + entorn per a reflexos
    const u={};for(const k of['top','mid','hor','low','sunc','neb1','neb2'])u[k]={value:C(o[k]||(k==='low'?o.hor:'#000'))};u.sund={value:V(...o.sun)};for(const k of['stars','neb','cloud'])u[k]={value:o[k]||0};u.sunS={value:o.sunS??1};u.ringp={value:o.ring?1:0};
    const pl=o.pl||[];u.pl={value:[0,1,2].map(i=>pl[i]?new THREE.Vector4(...pl[i][0]):new THREE.Vector4())};u.pc={value:[0,1,2].map(i=>C(pl[i]?.[1]))};u.pc2={value:[0,1,2].map(i=>C(pl[i]?.[2]))};
    const sm=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY})),ss=new THREE.Scene();ss.add(sm);
    const rt=this.rt=new THREE.WebGLCubeRenderTarget(q.detail?(q.part>2000?1024:768):512,{type:THREE.HalfFloatType,generateMipmaps:false}),cc=new THREE.CubeCamera(.1,50,rt),tm=this.eng.r.toneMapping;this.eng.r.toneMapping=THREE.NoToneMapping;cc.update(this.eng.r,ss);
    const pm=new THREE.PMREMGenerator(this.eng.r);this.env=pm.fromScene(ss,.02,.1,50);pm.dispose();this.eng.r.toneMapping=tm;sm.geometry.dispose();sm.material.dispose();
    S.background=rt.texture;S.environment=this.env.texture;S.environmentIntensity=o.env??.7;S.fog=new THREE.Fog(new THREE.Color(o.fog||o.hor),o.fn??40,o.ff??260);
    const sun=this.sun=new THREE.DirectionalLight(o.sunl||o.sunc||'#fff',o.si??2.6);this.sd=V(...o.sun).normalize();if(this.sd.y<.35){this.sd.y=.35;this.sd.normalize();}sun.castShadow=q.shadow>0;if(q.shadow){sun.shadow.mapSize.setScalar(q.shadow);const c=sun.shadow.camera,d=26;c.left=-d;c.right=d;c.top=d;c.bottom=-d;c.near=1;c.far=140;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;}
    this.g.add(sun,sun.target);this.g.add(this.hemi=new THREE.HemisphereLight(o.hs||o.mid,o.hg||'#3a3030',o.hi??1.0));this.amb=o.amb;
    freeTex(this.texUsed);
  }
  ground(x,z,y=1e9){let h=this.height(x,z);for(const c of this.near(x,z)){if(c.y1>y+.7||c.y1<=h)continue;if(c.r===undefined?(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1):((x-c.x)**2+(z-c.z)**2<c.r*c.r))h=c.y1;}return h;}
  // empeny fora de parets; retorna la normal de contacte
  collide(p,r,h,step=.65){let nrm=null;for(const c of this.near(p.x,p.z)){if(p.y+step>=c.y1||p.y+h<=c.y0)continue;
      if(c.r===undefined){const cx=clamp(p.x,c.x0,c.x1),cz=clamp(p.z,c.z0,c.z1);let dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d>1e-5){p.x=cx+dx/d*r;p.z=cz+dz/d*r;nrm=nrm||V();nrm.set(dx/d,0,dz/d);}
        else{const a=p.x-c.x0,b=c.x1-p.x,e=p.z-c.z0,f=c.z1-p.z,m=Math.min(a,b,e,f);nrm=nrm||V();if(m===a){p.x=c.x0-r;nrm.set(-1,0,0);}else if(m===b){p.x=c.x1+r;nrm.set(1,0,0);}else if(m===e){p.z=c.z0-r;nrm.set(0,0,-1);}else{p.z=c.z1+r;nrm.set(0,0,1);}}nrm.top=c.y1;}
      else{const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||.001,R=c.r+r;if(d<R){p.x=c.x+dx/d*R;p.z=c.z+dz/d*R;nrm=nrm||V();nrm.set(dx/d,0,dz/d);nrm.top=c.y1;}}}
    const d=Math.hypot(p.x,p.z);if(d>this.R){p.x*=this.R/d;p.z*=this.R/d;this.edge=1;}return nrm;}
  solid(x,y,z){if(y<this.height(x,z))return true;for(const c of this.near(x,z)){if(y>=c.y1||y<=c.y0)continue;if(c.r===undefined?(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1):((x-c.x)**2+(z-c.z)**2<c.r*c.r))return true;}return false;}
  ray(a,b,n=10){for(let i=1;i<=n;i++){const t=i/n;if(this.solid(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t)))return(i-1)/n;}return 1;}
  breakProp(p){p.alive=false;const m=this.inst[p.type];m.setMatrixAt(p.i,new M4().makeScale(0,0,0));m.instanceMatrix.needsUpdate=true;}
  update(dt,foc){for(const f of this.anim)f(dt);if(foc&&this.sun){const s=52/(this.eng.q.shadow||1024),x=Math.round(foc.x/s/8)*s*8,z=Math.round(foc.z/s/8)*s*8;this.sun.target.position.set(x,foc.y,z);this.sun.position.set(x,foc.y,z).addScaledVector(this.sd,70);}
    if(this.amb&&foc){this.at=(this.at||0)+dt*this.amb.n*this.fx.mult;while(this.at>1){this.at--;const a=this.amb;this.fx.spark(V(foc.x+rand(-22,22),foc.y+rand(a.y0??0,a.y1??12),foc.z+rand(-22,22)),a.c,V(rand(-1,1)+(a.wx||0),a.vy+rand(-.5,.5),rand(-1,1)),rand(2.5,4.5),a.s*rand(.6,1.4),0);}}}
  dispose(){this.eng.scene.remove(this.g);for(const g of this.disp)g.dispose();for(const k in this.mats)this.mats[k].dispose();for(const k in this.inst){this.inst[k].material.dispose();this.inst[k].dispose();}this.sun.dispose();this.rt.dispose();this.env.dispose();}
}
