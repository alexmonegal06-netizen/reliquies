import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {view,fit} from './view.js';
import {LightPass} from '../gfx/post.js';
import {SUN} from '../gfx/atmos.js';
export const PROFILES={
  rendiment:{name:'Rendiment',dpr:1.1,min:.75,shadow:0,bloom:false,part:700,lights:0,env:64,detail:0,fps:60,msaa:0},
  equilibrat:{name:'Equilibrat',dpr:1.75,min:1.1,shadow:1024,bloom:true,part:1400,lights:1,env:128,detail:1,fps:60,msaa:2,ao:8},
  qualitat:{name:'Qualitat',dpr:2,min:1,shadow:2048,bloom:true,part:2600,lights:2,env:256,detail:1,self:1,fps:60,msaa:4,ao:14},
};
// [escala, ombres de contacte, resplendor]
const STEP=[[1,1,1],[.86,1,1],[.74,1,1],[.74,0,1],[.62,0,0]];
if(typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||location.hash==='#mobil'))Object.assign(PROFILES.equilibrat,{dpr:1.5,min:.85,ao:6,part:1100,gr:5200});
export class Engine{
  constructor(canvas,profile){
    this.q=PROFILES[profile]||PROFILES.equilibrat;this.qn=profile;
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:!this.q.bloom,powerPreference:'high-performance',stencil:false});
    r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=this.q.shadow>0;r.shadowMap.type=THREE.PCFShadowMap;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(60,1,.12,900);
    this.fill=new THREE.DirectionalLight(0xdfe8ff,.7);this.scene.add(this.fill,this.fill.target);this.scale=1;this.acc=0;this.n=0;this.L=0;this.good=0;this.lost=false;
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onLost&&this.onLost();});
    this.mkComp();
    this.resize();addEventListener('resize',()=>this.resize());addEventListener('orientationchange',()=>setTimeout(()=>this.resize(),250));
  }
  setProfile(n){if(!PROFILES[n]||n===this.qn)return;this.q=PROFILES[n];this.qn=n;this.scale=1;this.L=this.cap=this.lock=0;this.r.shadowMap.enabled=this.q.shadow>0;this.comp?.dispose();this.lp?.dispose();this.lp=null;this.comp=null;this.mkComp();this.big(this.half);this.resize();}
  mkComp(){const r=this.r;if(this.q.bloom){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:this.q.msaa,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});const c=this.comp=new EffectComposer(r,rt);c.addPass(new RenderPass(this.scene,this.cam));const lp=this.lp=new LightPass(this.cam,this.q.ao);c.addPass(lp);this.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.26,.45,1.05);c.addPass(this.bloom);const op=new OutputPass();this.fxu={uSh:{value:new THREE.Vector4(.5,.5,0,0)},uAs:{value:1.7},tL:{value:lp.rt.texture},uPx:{value:new THREE.Vector2()},uSun:{value:SUN.c}};Object.assign(op.uniforms,this.fxu);const fs=op.material.fragmentShader.replace('void main()',`uniform vec4 uSh;uniform float uAs;uniform sampler2D tL;uniform vec2 uPx;uniform vec3 uSun;
vec3 cp(vec2 u){vec3 c=min(texture2D(tDiffuse,u).rgb,vec3(60.));return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 lit(vec2 u){vec3 c=cp(u),a=cp(u+vec2(uPx.x,0.)),b=cp(u-vec2(uPx.x,0.)),d=cp(u+vec2(0.,uPx.y)),e=cp(u-vec2(0.,uPx.y));vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*.2,mix(c,mn,.5),mix(c,mx,.5));c/=max(.02,1.-max(c.r,max(c.g,c.b)));
 vec2 h=uPx;vec2 l=(texture2D(tL,u+h).rg+texture2D(tL,u-h).rg+texture2D(tL,u+vec2(h.x,-h.y)).rg+texture2D(tL,u+vec2(-h.x,h.y)).rg+texture2D(tL,u+vec2(h.x*3.,h.y)).rg+texture2D(tL,u-vec2(h.x*3.,h.y)).rg+texture2D(tL,u+vec2(-h.x,h.y*3.)).rg+texture2D(tL,u+vec2(h.x,-h.y*3.)).rg)*.125;
 float br=smoothstep(.7,2.2,max(c.r,max(c.g,c.b)));vec3 ao=mix(vec3(.10,.09,.16),vec3(1.),l.x);c*=mix(ao,vec3(1.),br);return c+uSun*l.y*.5/(1.+1.6*dot(c,vec3(.333)));}
void main()`).replace('gl_FragColor = texture2D( tDiffuse, vUv );','vec2 sv=(vUv-uSh.xy)*vec2(uAs,1.);float sl=length(sv)+1e-4;float sb=exp(-pow((sl-uSh.z)*7.,2.))*uSh.w;vec2 sd=sv/sl/vec2(uAs,1.)*sb*.055;gl_FragColor=sb>.004?vec4(texture2D(tDiffuse,vUv-sd*1.35).r,texture2D(tDiffuse,vUv-sd).g,texture2D(tDiffuse,vUv-sd*.65).b,1.):vec4(lit(vUv),1.);'),k=fs.lastIndexOf('}');op.material.fragmentShader=fs.slice(0,k)+`vec3 g=clamp(gl_FragColor.rgb,0.,1.);float l=dot(g,vec3(.299,.587,.114));g=mix(vec3(l),g,1.14);g=mix(g,g*g*(3.-2.*g),.32);g+=vec3(-.012,.0,.022)*(1.-l)*(1.-l)+vec3(.02,.008,-.012)*l;vec2 q=vUv-.5;g*=1.-dot(q,q)*.42;g+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor.rgb=g;}`;c.addPass(op);}}
  // el món obert és molt més gran: vores ×2 i ombres un fotograma sí i un no (no es nota i va molt més fi)
  big(on){this.half=!!on;const n=on?Math.min(2,this.q.msaa):this.q.msaa;for(const t of this.comp?[this.comp.renderTarget1,this.comp.renderTarget2]:[])if(t.samples!==n){t.samples=n;t.dispose();}}
  resize(){fit();const w=view.w,h=view.h;this.w=w;this.h=h;const p=Math.min(devicePixelRatio||1,this.q.dpr)*this.scale;this.r.setPixelRatio(p);this.r.setSize(w,h,false);
    if(this.comp){this.comp.setPixelRatio(p);this.comp.setSize(w,h);this.bloom.setSize(w*p*.5,h*p*.5);}
    this.cam.aspect=w/h;if(this.fxu){this.fxu.uAs.value=w/h;this.fxu.uPx.value.set(1/(w*p),1/(h*p));}this.cam.updateProjectionMatrix();}
  // qualitat dinàmica: esglaons cada cop més lleugers fins que va fi. Si cap no guanya temps (mode estalvi a 30 fps), torna a la nitidesa i no insisteix.
  lvl(n){this.L=n;const[s,l,b]=STEP[n];this.scale=Math.max(s,this.q.min/Math.min(devicePixelRatio||1,this.q.dpr));if(this.lp)this.lp.on=!!l;if(this.bloom)this.bloom.enabled=!!b;this.resize();this.wait=1;this.acc=this.n=0;}
  adapt(ms){if(ms>200)return;this.acc+=ms;if(++this.n<40)return;const a=this.acc/this.n;this.acc=this.n=0;this.fps=1000/a;if(this.wait>0){this.wait--;return;}if(this.lock>0){this.lock--;return;}
    if(a>20.5){this.good=0;if(!this.L)this.a0=a;if(this.up){this.cap=this.L+1;this.up=0;}if(this.L<STEP.length-1)this.lvl(this.L+1);else if(a>30&&this.auto?.()){this.wait=3;}else if(this.a0&&a>this.a0*.93){this.lock=90;this.a0=0;this.lvl(0);}}
    else{this.up=0;if(a<17.4&&this.L>(this.cap||0)&&++this.good>12){this.good=0;this.up=1;this.lvl(this.L-1);}}}
  // encarrega tots els programes de l'escena per al mateix llenç on es dibuixarà (si no, en surten uns altres i no serveixen)
  encarrega(){const r=this.r,t=r.getRenderTarget();if(this.comp)r.setRenderTarget(this.comp.renderTarget1);r.compile(this.scene,this.cam);r.setRenderTarget(t);}
  // els filtres de pantalla (resplendor, ombres de contacte…) també es poden encarregar abans d'hora
  encarregaFiltres(){if(!this.comp)return;const r=this.r,t=r.getRenderTarget(),S=new THREE.Scene(),g=new THREE.PlaneGeometry(2,2).deleteAttribute('normal'),M=new Set(),cull=o=>{for(const v of Object.values(o||{}))for(const x of[].concat(v))if(x?.isMaterial)M.add(x);};for(const p of this.comp.passes){cull(p);cull(p.fsQuad?.material&&{m:p.fsQuad.material});}const fi=this.comp.passes.at(-1).material;for(const m of M)if(m!==fi)S.add(new THREE.Mesh(g,m));r.setRenderTarget(this.comp.renderTarget1);r.compile(S,this.cam);r.setRenderTarget(t);g.dispose();}
  // espera que la gràfica els tingui, sense aturar la pàgina: així els fa tots alhora
  async punt(max=20000){const t=performance.now();while(!this.lost&&performance.now()-t<max&&!this.r.info.programs.every(p=>p.isReady()))await new Promise(r=>setTimeout(r,12));
    // «llest» no ho és del tot fins que s'hi consulta per primer cop: es fa ara i no a mig joc
    for(const p of this.r.info.programs)if(!this.lost&&p.isReady())p.getUniforms();}
  render(){if(this.lost)return;const sm=this.r.shadowMap;if(this.q.shadow&&(this.half||this.q.shadow<2000)){sm.autoUpdate=false;this.fr=(this.fr||0)+1;if(this.fr%2)sm.needsUpdate=true;}else sm.autoUpdate=true;this.fill.position.copy(this.cam.position);this.cam.getWorldDirection(this.fill.target.position).add(this.cam.position);if(this.comp)this.comp.render();else this.r.render(this.scene,this.cam);}
}
