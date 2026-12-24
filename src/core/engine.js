import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {view,fit} from './view.js';
import {nivell} from './util.js';
import {LightPass} from '../gfx/post.js';
import {SUN,ALT} from '../gfx/atmos.js';
export const PROFILES={
  rendiment:{name:'Rendiment',dpr:1.1,min:.6,shadow:0,bloom:false,part:700,lights:0,env:64,detail:0,fps:60,msaa:0},
  equilibrat:{name:'Equilibrat',dpr:1.75,min:1.1,shadow:1024,bloom:true,part:1400,lights:1,env:128,detail:1,fps:60,msaa:2,ao:8},
  qualitat:{name:'Qualitat',dpr:2,min:1,shadow:2048,bloom:true,part:2600,lights:2,env:256,detail:1,self:1,fps:60,msaa:4,ao:14},
};
// [escala, ombres de contacte, resplendor, vores per maquinari]; sense aquestes últimes, les suavitza el filtre final, que costa molt menys
const STEP=[[1,1,1,1],[1,1,1,0],[.86,1,1,0],[.74,0,1,0],[.62,0,0,0]];
if(typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||location.hash==='#mobil'))Object.assign(PROFILES.equilibrat,{dpr:1.5,min:.85,ao:6,part:1100,gr:5200});
export class Engine{
  constructor(canvas,profile){
    this.q=PROFILES[profile]||PROFILES.equilibrat;this.qn=profile;
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
    r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=this.q.shadow>0;r.shadowMap.type=THREE.PCFShadowMap;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(60,1,.12,900);
    this.fill=new THREE.DirectionalLight(0xdfe8ff,.7);this.scene.add(this.fill,this.fill.target);this.scale=1;this.acc=0;this.n=0;this.L=0;this.good=0;this.lost=false;
    {const g=r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');this.L0=nivell(String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)))<2?1:0;}
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onLost&&this.onLost();});
    // les ombres es fan amb els models lleugers: la silueta és la mateixa i costa una quarta part
    {const sm=r.shadowMap,f=sm.render;sm.render=(a,b,c)=>{const L=[];if(sm.autoUpdate||sm.needsUpdate)for(const x of this.casters?.()||[]){const m=x.rig?.mesh,g=x.rig?.ombra();if(g&&m.geometry!==g){L.push(m,m.geometry);m.geometry=g;}}f.call(sm,a,b,c);for(let i=0;i<L.length;i+=2)L[i].geometry=L[i+1];};}
    this.mkComp();
    this.lvl(this.L0);addEventListener('resize',()=>this.resize());addEventListener('orientationchange',()=>setTimeout(()=>this.resize(),250));
  }
  setProfile(n,L=this.L0){if(!PROFILES[n]||n===this.qn)return;this.q=PROFILES[n];this.qn=n;this.cap=this.lock=0;this.r.shadowMap.enabled=this.q.shadow>0;this.comp?.dispose();this.lp?.dispose();this.lp=null;this.comp=null;this.mkComp();this.ombres(this.q.shadow>0);this.lvl(L);}
  // sense ombres, els llums tampoc no n'han de fer: si no, a terra hi queda congelada l'última que es va dibuixar
  ombres(on){this.scene.traverse(l=>{if(l.isDirectionalLight&&(l.castShadow||l.userData.om)){l.userData.om=1;l.castShadow=on;}});}
  // baixada automàtica: prepara els programes del perfil nou mentre es continua jugant i només llavors fa el canvi
  async baixa(n){if(this.baixant)return;this.baixant=1;try{if(!PROFILES[n].shadow&&this.q.shadow){this.ombres(false);this.encarrega();this.ombres(true);await this.punt(6000);}this.setProfile(n,3);}finally{this.baixant=0;}}
  mkComp(){const r=this.r,ple=this.q.bloom;r.toneMappingExposure=ple?1.05:1.25;this.bloom=null;{const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:this.q.msaa,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});const c=this.comp=new EffectComposer(r,rt);c.addPass(new RenderPass(this.scene,this.cam));let tL;if(ple){const lp=this.lp=new LightPass(this.cam,this.q.ao);c.addPass(lp);tL=lp.rt.texture;this.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.26,.45,1.05);c.addPass(this.bloom);}else{tL=this.clar||(this.clar=new THREE.DataTexture(new Uint8Array([255,0,0,255]),1,1));tL.needsUpdate=true;}const op=new OutputPass();this.fxu={uSh:{value:new THREE.Vector4(.5,.5,0,0)},uAs:{value:1.7},uFx:{value:0},tL:{value:tL},uPx:{value:new THREE.Vector2()},uSun:{value:SUN.c}};Object.assign(op.uniforms,this.fxu);const fs=op.material.fragmentShader.replace('void main()',`uniform vec4 uSh;uniform float uAs;uniform sampler2D tL;uniform vec2 uPx;uniform vec3 uSun;uniform float uFx;
vec3 cp(vec2 u){vec3 c=texture2D(tDiffuse,u).rgb;/* un valor impossible en un sol píxel d'un efecte no ha de sortir blanc */c=vec3(c.r>=0.?min(c.r,60.):0.,c.g>=0.?min(c.g,60.):0.,c.b>=0.?min(c.b,60.):0.);return c/(1.+max(c.r,max(c.g,c.b)));}
vec3 lit(vec2 u){vec3 c=cp(u),a=cp(u+vec2(uPx.x,0.)),b=cp(u-vec2(uPx.x,0.)),d=cp(u+vec2(0.,uPx.y)),e=cp(u-vec2(0.,uPx.y));vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));
 if(uFx>.5){const vec3 L=vec3(.299,.587,.114);float la=dot(a,L),lb=dot(b,L),ld=dot(d,L),le=dot(e,L),lc=dot(c,L),l0=min(lc,min(min(la,lb),min(ld,le))),l1=max(lc,max(max(la,lb),max(ld,le)));
  if(l1-l0>max(.025,l1*.1)){vec2 g=vec2(le-ld,la-lb);g=clamp(g/(min(abs(g.x),abs(g.y))+max((la+lb+ld+le)*.03,.008)),-6.,6.)*uPx;vec3 A=.5*(cp(u-g*.1667)+cp(u+g*.1667)),B=A*.5+.25*(cp(u-g*.5)+cp(u+g*.5));float q=dot(B,L);c=q<l0||q>l1?A:B;}}
 c=clamp(c+(c*4.-a-b-d-e)*mix(.2,.04,uFx),mix(c,mn,.5),mix(c,mx,.5));c/=max(.02,1.-max(c.r,max(c.g,c.b)));
 vec2 h=uPx;vec2 l=(texture2D(tL,u+h).rg+texture2D(tL,u-h).rg+texture2D(tL,u+vec2(h.x,-h.y)).rg+texture2D(tL,u+vec2(-h.x,h.y)).rg+texture2D(tL,u+vec2(h.x*3.,h.y)).rg+texture2D(tL,u-vec2(h.x*3.,h.y)).rg+texture2D(tL,u+vec2(-h.x,h.y*3.)).rg+texture2D(tL,u+vec2(h.x,-h.y*3.)).rg)*.125;
 float br=smoothstep(.7,2.2,max(c.r,max(c.g,c.b)));vec3 ao=mix(vec3(.10,.09,.16),vec3(1.),l.x);c*=mix(ao,vec3(1.),br);return c+uSun*l.y*.5/(1.+1.6*dot(c,vec3(.333)));}
void main()`).replace('gl_FragColor = texture2D( tDiffuse, vUv );','vec2 sv=(vUv-uSh.xy)*vec2(uAs,1.);float sl=length(sv)+1e-4;float sb=exp(-pow((sl-uSh.z)*7.,2.))*uSh.w;vec2 sd=sv/sl/vec2(uAs,1.)*sb*.055;gl_FragColor=sb>.004?vec4(texture2D(tDiffuse,vUv-sd*1.35).r,texture2D(tDiffuse,vUv-sd).g,texture2D(tDiffuse,vUv-sd*.65).b,1.):vec4(lit(vUv),1.);'),k=fs.lastIndexOf('}');op.material.fragmentShader=fs.slice(0,k)+`vec3 g=clamp(gl_FragColor.rgb,0.,1.);float l=dot(g,vec3(.299,.587,.114));g=mix(vec3(l),g,1.14);g=mix(g,g*g*(3.-2.*g),.32);g+=vec3(-.012,.0,.022)*(1.-l)*(1.-l)+vec3(.02,.008,-.012)*l;vec2 q=vUv-.5;g*=1.-dot(q,q)*.42;g+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor.rgb=g;}`;c.addPass(op);}}
  // el món obert és molt més gran: vores ×2 i ombres un fotograma sí i un no (no es nota i va molt més fi)
  big(on){this.half=!!on;const n=!STEP[this.L][3]?0:on?Math.min(2,this.q.msaa):this.q.msaa;if(this.fxu)this.fxu.uFx.value=n?0:1;for(const t of this.comp?[this.comp.renderTarget1,this.comp.renderTarget2]:[])if(t.samples!==n){t.samples=n;t.dispose();}}
  resize(){fit();const w=view.w,h=view.h;this.w=w;this.h=h;const p=Math.min(devicePixelRatio||1,this.q.dpr)*this.scale;this.r.setPixelRatio(p);this.r.setSize(w,h,false);
    if(this.comp){this.comp.setPixelRatio(p);this.comp.setSize(w,h);this.bloom?.setSize(w*p*.5,h*p*.5);}
    ALT.value=h*p;this.cam.aspect=w/h;if(this.fxu){this.fxu.uAs.value=w/h;this.fxu.uPx.value.set(1/(w*p),1/(h*p));}this.cam.updateProjectionMatrix();}
  // qualitat dinàmica: esglaons cada cop més lleugers fins que va fi. Si es queda clavat a 30 fps tant a dalt com a baix (mode estalvi), torna a la nitidesa i no insisteix.
  lvl(n){this.L=n;const[s,l,b]=STEP[n],D=Math.min(devicePixelRatio||1,this.q.dpr);
    // el mínim de nitidesa no pot passar mai del que té la pantalla: en una d'1× faria pujar la resolució en lloc de baixar-la
    this.scale=Math.max(s,Math.min(this.q.min,D*.72)/D);this.big(this.half);if(this.lp)this.lp.on=!!l;if(this.bloom)this.bloom.enabled=!!b;this.resize();this.wait=1;this.acc=this.n=0;}
  adapt(ms){if(ms>200)return;this.acc+=ms;if(++this.n<40)return;const a=this.acc/this.n;this.acc=this.n=0;this.fps=1000/a;if(this.wait>0){this.wait--;return;}if(this.lock>0){this.lock--;return;}
    if(a>20.5){this.good=0;if(this.L===this.L0)this.a0=a;if(this.up){this.cap=this.L+1;this.up=0;}if(this.L<STEP.length-1)this.lvl(Math.min(STEP.length-1,Math.max(this.q.msaa?0:2,this.L+(a>45?3:a>30?2:1))));else if(a>30&&this.auto?.()){this.wait=3;}else if(this.a0&&a>31&&a<35.5&&Math.abs(a-this.a0)<1.6){this.lock=90;this.a0=0;this.lvl(this.L0);}}
    else{this.up=0;if(a<17.4&&this.L>(this.cap||0)&&++this.good>12){this.good=0;this.up=1;this.lvl(this.L===2&&!this.q.msaa?0:this.L-1);}}}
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
