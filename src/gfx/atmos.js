// Atmosfera compartida: boira amb resplendor del sol i materials d'escenari amb variació, molsa/neu i bassals.
import * as THREE from 'three';
// alçada del dibuix en píxels, per als efectes que no poden ser més prims que un píxel
export const ALT={value:768};
export const SUN={d:{x:0,y:1,z:0},c:{r:0,g:0,b:0}}; // objectes plans: tots els materials en comparteixen la referència
export const TIME={value:0};
const C=THREE.ShaderChunk,add={fSd:{value:SUN.d},fSc:{value:SUN.c}};
C.fog_pars_vertex=`#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif`;C.fog_vertex=`#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif`;
C.fog_pars_fragment=`#ifdef USE_FOG\nuniform vec3 fogColor,fSd,fSc;varying vec3 vFogV;uniform float fogNear,fogFar;\n#endif`;
C.fog_fragment=`#ifdef USE_FOG\n{float fd=length(vFogV);vec3 fw=(vec4(vFogV,0.)*viewMatrix).xyz;float fy=max(0.,fw.y+cameraPosition.y);float ff=smoothstep(fogNear,fogFar,fd);ff=max(ff,.24*smoothstep(20.,140.,fd)*exp(-fy*.055));float fs=max(0.,dot(fw/max(fd,.001),fSd));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+fSc*(pow(fs,8.)*.22+pow(fs,2.)*.05),ff);}\n#endif`;
Object.assign(THREE.UniformsLib.fog,add);for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u?.fogColor)Object.assign(u,add);}
export const NOISE2=`float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}`;
// o:{top:[color,quantitat],wet:0..1}
export function enhance(m,o={}){const u={uTop:{value:new THREE.Color(o.top?.[0]||'#000')},uTopA:{value:o.top?.[1]||0},uWet:{value:o.wet||0},uVar:{value:o.vary??0},uSl:{value:o.slope?1:0},uTri:{value:o.tri?1:0},uSc:{value:new THREE.Color(o.slope||'#000')}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vWN;uniform vec3 uTop;uniform vec3 uSc;uniform float uTopA,uWet,uVar,uSl,uTri;'+NOISE2)
     .replace('#include <map_fragment>',`#ifdef USE_MAP
      vec4 mA=texture2D(map,vMapUv),mB=texture2D(map,vMapUv*.29+.37);
      // terreny costerut (uv = món/7): textura projectada de costat perquè no quedi estirada
      if(uTri>0.){vec3 an=abs(normalize(vWN));float st=smoothstep(.93,.74,an.y)*step(distance(vMapUv*7.,vWP.xz),.05);vec4 sx=texture2D(map,vWP.zy/7.),sz=texture2D(map,vWP.xy/7.);mA=mix(mA,mix(sz,sx,smoothstep(.35,.65,an.x/(an.x+an.z+1e-4))),st);}
      float mk=dot(mB.rgb,vec3(.333))/.62;mA.rgb*=mix(1.,clamp(mk,.55,1.5),uVar);diffuseColor*=mA;
      #endif`).replace('#include <color_fragment>',`#include <color_fragment>
      float nr=smoothstep(26.,3.,length(vViewPosition));
      float up=normalize(vWN).y;vec2 mp=up>.6?vWP.xz:vec2(vWP.x+vWP.z,vWP.y);float n1=wn(mp*.11),n2=wn(mp*.9+7.),lum=dot(diffuseColor.rgb,vec3(.33));
      diffuseColor.rgb*=.72+.36*n1+.2*n2;float n3=wn(mp*7.3+3.),n4=wn(mp*21.);diffuseColor.rgb*=1.+nr*uVar*((n3-.5)*.34+(n4-.5)*.3);float sl=uSl*smoothstep(.86,.66,up+(n2-.5)*.16);diffuseColor.rgb=mix(diffuseColor.rgb,uSc*(.55+.7*n1)*(.75+.5*n3),sl);float tp=uTopA*smoothstep(.5,.85,up+(n2-.5)*.5+(n1-.5)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,uTop*(.75+.5*n2),tp);
      float pud=uWet*smoothstep(.8,.98,up)*smoothstep(.5,.66,wn(vWP.xz*.16+3.)*.75+n2*.25);diffuseColor.rgb*=1.-.55*pud-.18*uWet;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.82+.36*n2),.05,1.);roughnessFactor=mix(roughnessFactor*(1.-.3*uWet),.05,pud);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal),pud*.94));if(uVar>0.&&nr>0.){float hb=(n3*.022+n4*.012)*nr*uVar*(1.-pud);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hb)*r1+dFdy(hb)*r2));}')
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.35,pud);');};
  m.customProgramCacheKey=()=>'enh';return m;}
