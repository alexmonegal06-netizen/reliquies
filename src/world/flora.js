// Herba instanciada que segueix la càmera: alçades i colors del terreny en una textura, tot el moviment a la GPU.
import * as THREE from 'three';
import {clamp} from '../core/util.js';
import {TIME} from '../gfx/atmos.js';
const half=THREE.DataUtils.toHalfFloat;
export function grass(W,colr,o){
  const N=o.N||192,S=W.R+14,D=new Uint16Array(N*N*4),c=new THREE.Color();
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2*S-S,z=(j+.5)/N*2*S-S,y=W.height(x,z),q=(j*N+i)*4;let m=1;
    if(W.ground(x,z,y+40)>y+.12||(W.liqY!==undefined&&y<W.liqY+.35))m=0;const g=Math.hypot(W.height(x+1,z)-y,W.height(x,z+1)-y);if(g>.85)m=0;for(const f of W.floors)if(Math.hypot(x-f[0],z-f[1])<f[2]+.6)m=0;
    let tk=0;if(o.tint){const t=o.tint(x,z);if(t===null)m=0;else tk=t;}else c.set(colr(x,z,y));D[q]=half(y);D[q+1]=half(m);D[q+2]=half(o.tint?tk:0);D[q+3]=half(0);}
  const T=new THREE.DataTexture(D,N,N,THREE.RGBAFormat,THREE.HalfFloatType);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;
  const p=[],h=[],ix=[];const B=o.blades||4;for(let b=0;b<B;b++){const a=b*2.4+.3,ca=Math.cos(a),sa=Math.sin(a),r=b?.16+.09*(b%3):0,ox=Math.cos(a*1.7)*r,oz=Math.sin(a*1.7)*r,l=.7+.3*((b*7)%4)/3,k=p.length/3,lean=.16+.1*(b%3);
    for(const[s,t]of[[-1,0],[1,0],[-.7,.5],[.7,.5],[0,1]]){p.push(ox+ca*s*.032+sa*lean*t*t,t*l,oz-sa*s*.032+ca*lean*t*t);h.push(t);}ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);}
  if(o.flower){p.length=h.length=ix.length=0;for(const[s,t]of[[-1,0],[1,0],[-.7,.5],[.7,.5],[0,1]]){p.push(s*.016,t*.96,.1*t*t);h.push(t);}ix.push(0,1,2,1,3,2,2,3,4);const C=5;p.push(0,1.0,.1);h.push(3);for(let i=0;i<6;i++){const a=i/6*Math.PI*2,c1=Math.cos(a),s1=Math.sin(a),k=p.length/3;for(const[r,w,y]of[[.03,.03,0],[.03,-.03,0],[.15,.062,.05],[.15,-.062,.05],[.2,0,.02]]){p.push((c1*r-s1*w)*.62,1+y,.1+(s1*r+c1*w)*.62);h.push(2);}ix.push(k,k+2,k+1,k+1,k+2,k+3,k+3,k+2,k+4,C,k,k+1);}}
  const n=o.n,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('aH',new THREE.Float32BufferAttribute(h,1));g.setIndex(ix);
  const I=new Float32Array(n*4);for(let i=0;i<n*4;i++)I[i]=Math.random();g.setAttribute('aI',new THREE.InstancedBufferAttribute(I,4));g.instanceCount=n;
  const u={gT:{value:T},gS:{value:S},gL:{value:o.L||46},gC:{value:new THREE.Vector3()},gH:{value:new THREE.Vector3()},tm:TIME,c1:{value:new THREE.Color(o.c1)},c2:{value:new THREE.Color(o.c2)},gz:{value:o.h||.55},tipE:{value:o.glow||0},c3:{value:new THREE.Color(o.c3||o.c1)},e1:{value:new THREE.Color(o.e1||o.c1)},e2:{value:new THREE.Color(o.e2||o.c2)},sD:{value:W.skyO?new THREE.Vector3(...W.skyO.sun).normalize():new THREE.Vector3(0,1,0)},sC:{value:new THREE.Color(W.skyO?.sunl||W.skyO?.sunc||'#fff')}};
  const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aH;attribute vec4 aI;uniform sampler2D gT;uniform float gS,gL,tm,gz;uniform vec3 gC,gH;varying vec3 vG,vWp;varying float vF;')
     .replace('#include <begin_vertex>',`vec2 b=aI.xy*gL;vec2 w=gC.xz-gL*.5+mod(b-gC.xz+gL*.5,gL);vec4 q=texture2D(gT,(w+gS)/(2.*gS));float ed=1.-smoothstep(gL*.36,gL*.5,length(w-gC.xz));
      float sc=gz*(.55+.9*aI.z)*ed*step(.93,q.y)*step(max(abs(w.x),abs(w.y)),gS-2.);float a=aI.w*6.283,ca=cos(a),sa=sin(a);vec3 pp=position*vec3(gz*1.9,1.,gz*1.9);pp.xz=vec2(ca*pp.x+sa*pp.z,ca*pp.z-sa*pp.x);
      vec3 transformed=pp*sc/gz*vec3(1.,gz,1.);transformed.y-=.04;float hC=min(aH,1.);float k=hC*hC*sc;transformed.xz+=k*.32*vec2(sin(tm*1.9+w.x*.35+w.y*.2)+.4*sin(tm*4.7+w.x),cos(tm*1.6+w.y*.4));
      vec2 dh=w-gH.xz;float hd=length(dh);transformed.xz+=dh/max(hd,.05)*k*1.1*smoothstep(1.5,.2,hd);transformed.y*=mix(.45,1.,smoothstep(.2,1.4,hd));
      transformed+=vec3(w.x,q.x,w.y);vG=vec3(aH,aI.z,q.z);vF=sc;vWp=transformed;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 c1,c2,c3,e1,e2,sD,sC;uniform float tipE;varying vec3 vG,vWp;varying float vF;')
     .replace('#include <color_fragment>','if(vF<.02)discard;diffuseColor.rgb=mix(mix(c1,e1,vG.z),mix(c2,e2,vG.z),clamp(vG.y*.8+vG.x*.35,0.,1.))*(.34+1.*min(vG.x,1.));vec3 toC=normalize(vWp-cameraPosition);float bk=pow(max(0.,dot(toC,sD)),3.);')
     .replace('#include <emissivemap_fragment>','float tH=min(vG.x,1.);totalEmissiveRadiance+=diffuseColor.rgb*sC*(bk*1.1+.10)*tH;totalEmissiveRadiance+=c2*tipE*pow(tH,3.)*step(.55,vG.y)+diffuseColor.rgb*fSc0*.0;'.replace('+diffuseColor.rgb*fSc0*.0',''));
  };if(o.flower){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('vec3 toC=','if(vG.x>1.02)diffuseColor.rgb=vG.x>2.35?vec3(1.,.62,.08):(vG.y<.34?c1:vG.y<.67?c2:c3)*(.75+.3*(vG.x-1.));else diffuseColor.rgb=vec3(.12,.25,.06);vec3 toC=');};}m.customProgramCacheKey=()=>o.flower?'flor':'grass';
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;W.g.add(M);
  return{up(cam,foc){const e=cam.matrixWorld.elements;u.gC.value.set(cam.position.x-e[8]*u.gL.value*.36,0,cam.position.z-e[10]*u.gL.value*.36);u.gH.value.copy(foc);},free(){g.dispose();m.dispose();T.dispose();}};}
