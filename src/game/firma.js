// Firmes i nuclis: una millora única per heroi i tres maneres de jugar-lo. Efectes petits que es combinen entre ells.
import {V,rand,clamp,dist2} from '../core/util.js';
import {HEROES} from '../data/heroes.js';
export const F_LV=5,F_COST=300,N_LV=8,N_COST=200;
export const NUCLI={
 vidre:{n:'Nucli de vidre',i:'star',t:'+30 % de dany, −25 % de vida. Per a qui no es deixa tocar.',hp:.75,d:1.3},
 muralla:{n:'Nucli de muralla',i:'shield',t:'+35 % de vida i mai et fan retrocedir, −12 % de dany.',hp:1.35,d:.88,po:3},
 corrent:{n:'Nucli de corrent',i:'pulse',t:'Les habilitats tornen un 28 % més de pressa, −10 % de vida.',hp:.9,d:1,cd:.72}};
// quan: 0-2 habilitat · ult · kill · dodge · hit (cada 12 cops seguits)
export const FIRMA={
 vertex:['Teranyina viva','hit',['bolt','cd'],'Cada 12 cops seguits, un fil elèctric salta a tres enemics i les habilitats avancen 1,5 s.'],
 arcan:['Horitzó plegat',0,['pull','echo'],'atrau tots els enemics propers cap al mateix punt i, un instant després, hi esclata un segon portal.'],
 aegis:['Voluntat d’escut',1,['shield','taunt'],'dona un escut a tot l’equip i obliga els enemics a mirar cap a tu.'],
 voltar:['Tempesta que no marxa','kill',['bolt'],'Cada enemic vençut fa caure un llamp sobre tres enemics més.'],
 nexar:['Doble càrrega',0,['echo','echo2'],'repeteix l’impacte dues vegades més, cada cop més ample.'],
 solara:['Cor de supernova','kill',['heal','ulti'],'Cada enemic vençut cura l’equip i omple la definitiva.'],
 hawker:['Vista de caçador','hit',['crit'],'Cada 12 cops seguits, el tret següent fa el triple de mal.'],
 ragnor:['Fam de bèstia','kill',['heal','fury'],'Cada enemic vençut el cura i el fa entrar en fúria.'],
 noxar:['Deute de sang',1,['drain'],'roba vida a tots els enemics propers.'],
 nivia:['Hivern etern',1,['ice','echo'],'el fred s’escampa el doble i torna a esclatar.'],
 ferrum:['Metall roent',1,['burn','shield'],'crema tothom qui és a prop i reforça l’escut de l’equip.'],
 sylva:['Arrels generoses',1,['heal','root'],'cura l’equip i clava a terra els enemics propers.'],
 kaede:['Fulla de tardor','dodge',['nova','crit'],'Cada esquiva deixa un tall al lloc on eres i carrega el cop següent.'],
 nerea:['Marea alta',0,['pull','heal'],'arrossega els enemics amb la marea i cura l’equip.'],
 gravis:['Pes mort',0,['pull','slow'],'atrau els enemics i els deixa lents una bona estona.'],
 resso:['Bis!',2,['cd2','fury'],'recarrega de cop la meitat de les altres habilitats i t’accelera.'],
 anubar:['Balança justa','kill',['drain'],'Cada enemic vençut fa que els propers paguin amb la seva vida.'],
 helion:['Migdia','ult',['burn','cd2'],'La definitiva deixa tothom cremant i recarrega mitges habilitats.'],
 fulmin:['Llamp en cadena',0,['bolt','cd'],'el llamp salta a tres enemics i retalla la resta de recàrregues.'],
 atles:['Terratrèmol',0,['echo','root'],'la rèplica torna a sacsejar el terra i clava els enemics.'],
 astrel:['Pluja d’estels','hit',['stars'],'Cada 12 cops seguits, cinc estels cauen sobre els enemics.'],
 vitriol:['Reacció en cadena','kill',['nova','burn'],'Cada enemic vençut esclata i enverina els propers.'],
 prisma:['Llum partida',0,['bolt','echo'],'la llum es parteix en tres raigs i torna a esclatar.']};
export const firText=id=>{const f=FIRMA[id];return typeof f[1]==='number'?`Després de «${HEROES[id].s[f[1]][0]}», ${f[3]}`:f[3];};
const col=(L,f)=>{for(const x of L)f(x);};
const FX={
 near(h,r=10,p=h.pos){return h.G.foes(h).filter(e=>!e.stat&&!e.dead&&e.pos.distanceTo(p)<r+(e.r||0));},
 pull(h,p){const G=h.G;G.fx.shock?.(p.clone().add(V(0,1,0)),.5);G.fx.ring(p,h.color,11,.5);col(FX.near(h,13,p),e=>{if(e.stagMax)return;const d=p.clone().sub(e.pos);d.y=0;const L=d.length();if(L>1.5){d.multiplyScalar(Math.min(17,L*2.6)/L);e.vel.x=d.x;e.vel.z=d.z;e.vel.y=4;e.ground=false;e.stunT=Math.max(e.stunT,.7);}});},
 echo(h,p,k=1){const G=h.G;G.after(.75*k,()=>{if(h.gone)return;const r=5+k*1.6;G.fx.blast(p,h.color,r,.45);G.fx.ring(p,h.color,r*1.6,.5);G.sfx('boom',p);G.area(p,r,h.D(1.5),h,{heavy:1,knock:5,src2:1});});},
 echo2(h,p){FX.echo(h,p,2);},
 nova(h,p){const G=h.G;G.fx.blast(p,h.color,5,.35);G.area(p,5,h.D(1.3),h,{knock:5,src2:1});},
 shield(h){for(const a of h.G.team)if(!a.dead){a.shield=Math.max(a.shield||0,a.maxHp*.22);h.G.fx.bubble(a.c,h.color,1.5*a.H,.9);}},
 taunt(h){h.G.fx.ring(h.pos,h.color,13,.6);col(FX.near(h,14),e=>{e.aggro=true;e.slowT=Math.max(e.slowT,1.6);});},
 heal(h){for(const a of h.G.team)if(!a.dead&&a.pos.distanceTo(h.pos)<30)a.heal(a.maxHp*.07);h.G.fx.embers(h.pos,'#7affa8',2,8,3,1.2);},
 drain(h){const L=FX.near(h,9).slice(0,5),G=h.G;col(L,e=>{e.hurt(h.D(.8),h,{src2:1});G.fx.burst(e.c,h.color,8,4);});if(L.length)h.heal(h.maxHp*.035*L.length);},
 ice(h){h.G.fx.ring(h.pos,'#a8ecff',14,.7);col(FX.near(h,13),e=>{e.slowT=Math.max(e.slowT,4);if(!e.stagMax)e.stunT=Math.max(e.stunT,1.1);});},
 slow(h,p){col(FX.near(h,12,p),e=>e.slowT=Math.max(e.slowT,4));},
 root(h){h.G.fx.ring(h.pos,h.color,10,.6);col(FX.near(h,10),e=>{if(!e.stagMax)e.rootT=Math.max(e.rootT,2.2);});},
 burn(h,p){const L=FX.near(h,9,p).slice(0,6),G=h.G;for(let k=1;k<5;k++)G.after(k*.6,()=>col(L,e=>{if(e.dead||e.gone)return;e.hurt(h.D(.35),h,{quiet:1,src2:1});G.fx.burst(e.c,h.color,4,2.5);}));},
 bolt(h,p){const G=h.G,L=FX.near(h,16,p).sort((a,b)=>a.pos.distanceTo(p)-b.pos.distanceTo(p)).slice(0,3);let a=h.c;col(L,e=>{G.fx.bolt(a,e.c,h.color,.09,.22);a=e.c;e.hurt(h.D(1.1),h,{src2:1});e.stunT=Math.max(e.stunT,.25);});if(L.length)G.sfx('zap',p);},
 stars(h,p){const G=h.G,L=FX.near(h,20,p);for(let k=0;k<5;k++)G.after(.12*k,()=>{const e=L[k%Math.max(1,L.length)];if(!e||e.gone)return;const q=e.pos.clone();G.fx.beam(q.clone().add(V(rand(-3,3),18,rand(-3,3))),q,h.color,.14,.22);G.fx.blast(q,h.color,3,.3);G.area(q,3,h.D(.8),h,{src2:1});});},
 crit(h){h.fcr=1;h.G.fx.ring(h.pos,h.color,3,.35);},
 fury(h){h.buffT=Math.max(h.buffT,4);},
 cd(h){for(let i=0;i<3;i++)h.cds[i]=Math.max(0,h.cds[i]-1.5);},
 cd2(h,p,i){for(let k=0;k<3;k++)if(k!==i)h.cds[k]*=.5;},
 ulti(h){h.ultC=Math.min(100,h.ultC+5);}};
export function firma(h,when,p){if(!h.fir||h.fT>0)return;const f=FIRMA[h.id];if(!f||f[1]!==when)return;h.fT=typeof when==='number'?0:when==='kill'?.6:when==='dodge'?1:.2;const i=when,at=(p||h.pos).clone();for(const k of f[2])FX[k](h,at,k.startsWith('echo')?1:typeof i==='number'?i:-1);}
export function nucli(h,sv){const n=NUCLI[sv.nu];h.fir=!!sv.fir;h.fT=0;h.fN=0;if(!n)return;h.nu=n;h.maxHp*=n.hp;h.hp=h.maxHp;h.base*=n.d;if(n.cd)h.cdm*=n.cd;if(n.po)h.poise=n.po;}
