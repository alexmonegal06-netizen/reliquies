// Reptes: tres objectius curts sempre actius. En completar-ne un, premi immediat i en surt un altre. No caduquen mai.
const L={kill:[[40,'Derrota 40 enemics',90],[90,'Derrota 90 enemics',170]],fin:[[4,'Fes 4 rematades',90],[10,'Fes 10 rematades',180]],dodge:[[5,'Fes 5 esquives perfectes',110]],parry:[[5,'Desvia 5 cops amb l’escut',120]],ult:[[4,'Llança 4 definitives',90]],link:[[3,'Fes 3 atacs combinats',110]],
 combo:[[30,'Arriba a un combo de 30',100],[60,'Arriba a un combo de 60',180]],act:[[3,'Completa 3 activitats del món obert',150]],spark:[[4,'Troba 4 espurnes',110]],chest:[[2,'Obre 2 cofres',120]],race:[[1,'Guanya una cursa celeste',120]],boss:[[2,'Venç 2 caps',170]]};
export const RELIC_EVERY=5;
export const goalDef=r=>{const d=L[r.k]?.[r.i];return d&&{n:d[0],t:d[1],f:d[2]};};
export function fillGoals(D,rnd=Math.random){D.rep=(D.rep||[]).filter(goalDef);while(D.rep.length<3){const K=Object.keys(L).filter(k=>!D.rep.some(r=>r.k===k)&&k!==D.repL),k=K[rnd()*K.length|0];D.rep.push({k,i:rnd()*L[k].length|0,v:0});}return D.rep;}
// suma n (o, si max, es queda amb el valor més alt)
export function goal(G,k,n=1,max){if(G.fast||G.mission?.def.k==='train')return;const D=G.save.d,r=fillGoals(D).find(r=>r.k===k);if(!r)return;const d=goalDef(r),v=max?Math.max(r.v,n):r.v+n;if(v===r.v)return;r.v=v;if(v<d.n)return;D.rep.splice(D.rep.indexOf(r),1);D.repL=k;D.frag+=d.f;D.repN=(D.repN||0)+1;const gift=D.repN%RELIC_EVERY===0;if(gift)D.rq++;fillGoals(D);G.save.store();G.ui?.goalDone?.(d,gift,RELIC_EVERY-D.repN%RELIC_EVERY);G.sfx(gift?'gold2':'gold');}
