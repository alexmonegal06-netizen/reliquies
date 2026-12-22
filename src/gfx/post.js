// Passada a mitja resolució: ombres de contacte (R) i raigs de sol (G) a partir de la profunditat.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {SUN} from './atmos.js';
const _v=new THREE.Vector3(),VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class LightPass{
  constructor(cam,n=10){this.cam=cam;this.enabled=true;this.on=true;this.needsSwap=false;this.clear=false;this.renderToScreen=false;
    this.rt=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,type:THREE.UnsignedByteType});this.rt.texture.generateMipmaps=false;
    this.u={tD:{value:null},px:{value:new THREE.Vector2()},pi:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()},sun:{value:new THREE.Vector3()},R:{value:.6}};
    this.m=new THREE.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`precision highp float;varying vec2 vUv;uniform highp sampler2D tD;uniform vec2 px,nf;uniform vec4 pi;uniform vec3 sun;uniform float R;
float lz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 P(vec2 u){float z=lz(texture2D(tD,u).x);return vec3((u*2.-1.)*pi.xy*z,-z);}
void main(){float d0=texture2D(tD,vUv).x;vec2 fc=floor(gl_FragCoord.xy);float ig=fract((mod(fc.x,4.)*4.+mod(fc.y,4.)*7.+mod(fc.x*fc.y,4.)*3.)/16.+.03);float ao=1.;
 if(d0<.99999){vec3 p=P(vUv);float z=-p.z;if(z<70.){vec3 r=P(vUv+vec2(px.x,0.))-p,l=p-P(vUv-vec2(px.x,0.)),t=P(vUv+vec2(0.,px.y))-p,b=p-P(vUv-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
   float s=0.,sr=min(R*pi.w/z,.16);for(int i=0;i<${n};i++){float a=(float(i)+ig)/${n}.;float t2=a*6.2832*3.+ig*6.2832;vec2 o=vec2(cos(t2)*pi.z,sin(t2))*sr*a;vec3 v=P(vUv+o)-p;float vv=dot(v,v),vn=dot(v,n)-.012-z*.0016;float f=max(0.,1.-vv/(R*R));s+=f*f*max(0.,vn)/sqrt(vv+1e-4);}
   ao=clamp(1.-s*${(2.9/n).toFixed(4)},0.,1.);ao=mix(ao,1.,smoothstep(40.,70.,z));}}
 float g=0.;if(sun.z>0.){vec2 dl=(sun.xy-vUv);float L=length(dl*vec2(1./pi.z,1.));dl*=min(1.,.75/max(L,.01))/14.;vec2 q=vUv+dl*ig;for(int i=0;i<14;i++){vec2 e=step(vec2(0.),q)*step(q,vec2(1.));g+=step(.99999,texture2D(tD,q).x)*e.x*e.y*(1.-float(i)*.035);q+=dl;}g=g/14.*exp(-L*2.1)*sun.z;}
 gl_FragColor=vec4(ao,g,0.,1.);}`});this.fs=new FullScreenQuad(this.m);}
  setSize(w,h){this.cl=0;const a=Math.max(2,w>>1),b=Math.max(2,h>>1);this.rt.setSize(a,b);this.u.px.value.set(1/a,1/b);}
  render(r,wb,rb){if(!this.on){if(!this.cl){this.cl=1;const o=r.getRenderTarget(),c=r.getClearColor(new THREE.Color()),a=r.getClearAlpha();r.setRenderTarget(this.rt);r.setClearColor(0xff0000,1);r.clear();r.setClearColor(c,a);r.setRenderTarget(o);}return;}this.cl=0;const c=this.cam,u=this.u,e=c.projectionMatrixInverse.elements;u.tD.value=rb.depthTexture;u.pi.value.set(e[0],e[5],1/c.aspect,.5/e[5]);u.nf.value.set(c.near,c.far);
    _v.set(SUN.d.x,SUN.d.y,SUN.d.z).transformDirection(c.matrixWorldInverse);const f=-_v.z;_v.set(SUN.d.x,SUN.d.y,SUN.d.z).multiplyScalar(500).add(c.position).project(c);u.sun.value.set(_v.x*.5+.5,_v.y*.5+.5,Math.min(1,Math.max(0,(f-.12)*3)));
    const o=r.getRenderTarget();r.setRenderTarget(this.rt);this.fs.render(r);r.setRenderTarget(o);}
  dispose(){this.rt.dispose();this.m.dispose();this.fs.dispose();}
}
