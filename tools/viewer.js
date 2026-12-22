// Visor de desenvolupament: personatges i nivells
import * as THREE from 'three';import {Engine} from '../src/core/engine.js';import {FX} from '../src/gfx/fx.js';import {World} from '../src/world/world.js';import {makeRig,U} from '../src/gfx/body.js';import {Animator} from '../src/gfx/anim.js';import {HERO_LOOKS,ENEMY_LOOKS,BOSS_LOOKS} from '../src/data/looks.js';
document.body.style.margin=0;const c=document.getElementById('c');c.style.cssText='width:100vw;height:100vh;display:block';
const e=new Engine(c,'qualitat'),fx=new FX(e,e.scene);let w,rigs=[];
window.V={e,fx,THREE,level(id,v){w&&w.dispose();const t=performance.now();w=new World(e,fx,id,v);V.w=w;return Math.round(performance.now()-t);},
 line(set,ids,o={}){rigs.forEach(r=>e.scene.remove(r.grp));rigs=[];const L={h:HERO_LOOKS,e:ENEMY_LOOKS,b:BOSS_LOOKS}[set];ids=ids||Object.keys(L);let x=0;const gap=o.gap||1.5;ids.forEach((id,i)=>{const l=L[id],r=makeRig(l,l.mats,id);r.id=id;r.grp.scale.setScalar(l.H);r.grp.position.set((i-(ids.length-1)/2)*gap,w.ground((i-(ids.length-1)/2)*gap,0,40),0);r.grp.rotation.y=o.yaw||0;r.an=new Animator(r,o.st||id);if(o.clip)r.an.play(o.clip,1,true);e.scene.add(r.grp);rigs.push(r);});V.rigs=rigs;return ids;},
 cam(x,y,z,a,b,d,f=40){e.cam.fov=f;e.cam.updateProjectionMatrix();e.cam.position.set(x,y,z);e.cam.lookAt(a,b,d);},
 step(t,s={},at){for(let i=0;i<t*60;i++){U.time.value+=1/60;for(const r of rigs){if(at!==undefined&&r.an.clip)r.an.ct=at-1/60;r.an.update(1/60,s);}fx.update(1/60);}w.update(1/60,new THREE.Vector3());e.render();return e.r.info.render.triangles;}};
V.level('ciutat');V.line('h');V.cam(0,1.6,9,0,1.1,0);V.step(1);window.ready=1;
