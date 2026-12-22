// Retrats dels herois, renderitzats amb el mateix model del joc i desats perquè només es facin un cop.
import * as THREE from 'three';
import {makeRig} from './body.js';
import {Animator} from './anim.js';
import {HERO_LOOKS} from '../data/looks.js';
import {HEROES} from '../data/heroes.js';
const K='reliquies.por.1',N=224;
export class Portraits{
  constructor(G){this.G=G;this.q=[];this.c={};try{this.c=JSON.parse(localStorage.getItem(K))||{};}catch{}}
  // omple totes les <img data-por="id:vestit"> d'un node
  fill(root){this.q.length=0;for(const i of root.querySelectorAll('img[data-por]')){const k=i.dataset.por,s=this.c[k];if(s)i.src=s;else this.q.push([k,i]);}}
  tick(){const x=this.q.shift();if(!x)return;const[k,i]=x;try{const s=this.c[k]||(this.c[k]=this.shot(...k.split(':')));i.src=s;}catch(e){console.warn(e);}if(!this.q.length)try{localStorage.setItem(K,JSON.stringify(this.c));}catch{}}
  build(){const S=this.S=new THREE.Scene(),l=(c,i,x,y,z)=>{const d=new THREE.DirectionalLight(c,i);d.position.set(x,y,z);S.add(d);return d;};l('#fff1e0',3.1,-1.6,2.2,3);this.r1=l('#fff',5,2.6,1.4,-2);this.r2=l('#fff',3.4,-2.8,.8,-1.6);S.add(new THREE.HemisphereLight('#c8d2ff','#4a3a4a',1.5));
    this.bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{k:{value:new THREE.Color()}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'uniform vec3 k;varying vec2 p;void main(){vec2 q=p-vec2(0.,.12);float r=length(q),a=atan(q.y,q.x);float ray=pow(.5+.5*sin(a*11.+sin(a*5.)*2.),3.);vec3 c=mix(k*.62,k*.05+vec3(.008,.01,.03),smoothstep(.0,1.25,r));c+=k*ray*.16*smoothstep(1.3,.2,r);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));this.bg.frustumCulled=false;this.bg.renderOrder=-9;S.add(this.bg);this.cam=new THREE.PerspectiveCamera(21,1,.1,30);}
  shot(id,sk=0){const G=this.G,r=G.eng.r;if(!this.S)this.build();const L=HERO_LOOKS[id],col=HEROES[id].color,S=this.S;S.environment=G.scene.environment;S.environmentIntensity=.8;
    const rig=makeRig(L,{...L.mats,...(L.suits[sk]?.m||{})},id+'_'+sk,1,false),an=new Animator(rig,id);rig.u.uAu.value.set(col).multiplyScalar(.7);S.add(rig.grp);for(let i=0;i<24;i++)an.update(1/30,{speed:0,vy:0,turn:0,state:'pose'});rig.grp.updateMatrixWorld(true);
    this.bg.material.uniforms.k.value.set(col);this.r1.color.set(col).lerp(new THREE.Color('#fff'),.25);this.r2.color.copy(this.r1.color);
    const p=rig.bones[3].getWorldPosition(new THREE.Vector3()),f=rig.bones[3].getWorldDirection(new THREE.Vector3()),a=Math.atan2(f.x,f.z)+.34,c=this.cam;p.y+=.02;c.position.set(p.x+Math.sin(a)*2.55,p.y-.05,p.z+Math.cos(a)*2.55);c.lookAt(p);
    const el=r.domElement,pr=r.getPixelRatio(),px=Math.min(560,el.width,el.height),v=new THREE.Vector4();r.getViewport(v);const rt=r.getRenderTarget();r.setRenderTarget(null);r.setViewport(0,0,px/pr,px/pr);r.setScissor(0,0,px/pr,px/pr);r.setScissorTest(true);const ac=r.autoClear;r.autoClear=true;r.render(S,c);r.autoClear=ac;
    const k=document.createElement('canvas');k.width=k.height=N;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(el,0,el.height-px,px,px,0,0,N,N);r.setScissorTest(false);r.setViewport(v);r.setRenderTarget(rt);
    S.remove(rig.grp);rig.mat.dispose();rig.mesh.skeleton.dispose();return k.toDataURL('image/jpeg',.86);}
}
