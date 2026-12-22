// Animació procedural: capa base (locomoció) + clips d'acció per claus, amb suavitzat exponencial.
import {B} from './body.js';
import {clamp,smooth,TAU} from '../core/util.js';
const {sin,cos,max,abs,PI}=Math;
const both=(o)=>{const r={};for(const k in o){if(k.endsWith('*')){const n=k.slice(0,-1),v=o[k];r[n+'L']=v;r[n+'R']=[v[0],-v[1],-v[2]];}else r[k]=o[k];}return r;};
const K=(...a)=>a.map(([t,p])=>[t,both(p)]);
// Eixos: braç x negatiu = endavant; z positiu (L) = obrir. Colze x negatiu = flexió; genoll x positiu = flexió.
const wide={'th*':[-.3,0,.18],'sh*':[.45,0,0]},step={thL:[-.75,0,.1],shL:[.6,0,0],thR:[.5,0,-.1],shR:[.35,0,0]},stepR={thR:[-.75,0,-.1],shR:[.6,0,0],thL:[.5,0,.1],shL:[.35,0,0]};
export const CLIPS={
 punchR:{k:K([0,{chest:[0,-.6,0],uaR:[.7,0,-.4],faR:[-2.1,0,0],uaL:[-.9,0,.2],faL:[-1.6,0,0],...step}],[.35,{chest:[.1,.75,0],spine:[.1,.25,0],uaR:[-1.6,.25,0],faR:[-.05,0,0],uaL:[.3,0,.4],faL:[-1.9,0,0],...step}],[.75,{chest:[.1,.6,0],uaR:[-1.45,.2,0],faR:[-.3,0,0],uaL:[.1,0,.3],faL:[-1.8,0,0],...step}])},
 punchL:{k:K([0,{chest:[0,.6,0],uaL:[.7,0,.4],faL:[-2.1,0,0],uaR:[-.9,0,-.2],faR:[-1.6,0,0],...stepR}],[.35,{chest:[.1,-.75,0],spine:[.1,-.25,0],uaL:[-1.6,-.25,0],faL:[-.05,0,0],uaR:[.3,0,-.4],faR:[-1.9,0,0],...stepR}],[.75,{chest:[.1,-.6,0],uaL:[-1.45,-.2,0],faL:[-.3,0,0],uaR:[.1,0,-.3],faR:[-1.8,0,0],...stepR}])},
 hookR:{k:K([0,{chest:[0,-1,0],uaR:[-.3,0,-1.4],faR:[-1.5,0,0],faL:[-1.8,0,0],...step}],[.4,{chest:[.15,1,0],spine:[0,.4,0],uaR:[-1.4,1.0,-.3],faR:[-1.2,0,0],faL:[-1.8,0,0],...step}],[.8,{chest:[.1,1,0],uaR:[-1.3,1.1,-.2],faR:[-1.3,0,0],...step}])},
 uppercut:{k:K([0,{hips:[.1,0,0],chest:[.45,-.5,0],uaR:[.5,0,-.2],faR:[-1.4,0,0],faL:[-1.8,0,0],'th*':[-.9,0,.15],'sh*':[1.4,0,0]}],[.4,{chest:[-.35,.5,0],uaR:[-2.7,0,0],faR:[-.7,0,0],uaL:[.3,0,.4],faL:[-1.2,0,0],thL:[-.9,0,0],shL:[1.2,0,0],thR:[.2,0,0]}],[.8,{chest:[-.25,.3,0],uaR:[-2.8,0,0],faR:[-.4,0,0],thL:[-.6,0,0],shL:[1,0,0]}])},
 kickR:{k:K([0,{chest:[0,.4,0],thR:[-1.3,0,-.1],shR:[1.9,0,0],'ua*':[-.4,0,.6],'fa*':[-1.4,0,0]}],[.4,{hips:[-.35,0,0],chest:[.2,-.5,0],thR:[-1.65,0,-.1],shR:[.05,0,0],thL:[.2,0,0],'ua*':[.2,0,.9],'fa*':[-.7,0,0]}],[.8,{hips:[-.2,0,0],thR:[-1.2,0,0],shR:[.8,0,0]}])},
 spinKick:{spin:TAU,k:K([0,{thR:[-.6,0,-.4],shR:[1.4,0,0],'fa*':[-1.6,0,0]}],[.35,{hips:[0,0,.45],thR:[-.5,0,-1.5],shR:[.05,0,0],'ua*':[-.3,0,1],'fa*':[-.8,0,0]}],[.75,{hips:[0,0,.35],thR:[-.4,0,-1.35],shR:[.1,0,0]}])},
 slam:{k:K([0,{chest:[-.5,0,0],spine:[-.2,0,0],'ua*':[-2.9,0,-.1],'fa*':[-.7,0,0],...wide}],[.35,{chest:[-.55,0,0],'ua*':[-3,0,-.1],'fa*':[-.9,0,0],...wide}],[.55,{hips:[.35,0,0],chest:[.75,0,0],spine:[.35,0,0],'ua*':[-1.2,0,-.12],'fa*':[-.1,0,0],'th*':[-1.1,0,.2],'sh*':[1.3,0,0]}],[.85,{hips:[.3,0,0],chest:[.6,0,0],'ua*':[-1.1,0,-.1],'th*':[-1,0,.2],'sh*':[1.2,0,0]}])},
 swingR:{k:K([0,{chest:[0,-1.1,0],spine:[0,-.3,0],uaR:[-.9,-.3,-1.3],faR:[-.9,0,0],faL:[-1.2,0,0],...step}],[.4,{chest:[.2,1.0,0],spine:[0,.5,0],uaR:[-1.5,.8,-.1],faR:[-.1,0,0],uaL:[.4,0,.6],faL:[-1,0,0],...step}],[.8,{chest:[.2,1.2,0],uaR:[-1.2,1.1,0],faR:[-.5,0,0],...step}])},
 swingL:{k:K([0,{chest:[0,1.2,0],spine:[0,.3,0],uaR:[-1.2,1.2,0],faR:[-1.2,0,0],faL:[-1.2,0,0],...stepR}],[.4,{chest:[.1,-.9,0],spine:[0,-.4,0],uaR:[-1.3,-.3,-1.0],faR:[-.1,0,0],...stepR}],[.8,{chest:[.1,-1,0],uaR:[-1.1,-.4,-1.3],faR:[-.2,0,0],...stepR}])},
 upswing:{k:K([0,{chest:[.5,-.4,0],uaR:[.6,0,-.2],faR:[-.2,0,0],'th*':[-.7,0,.15],'sh*':[1.1,0,0]}],[.4,{chest:[-.4,.3,0],uaR:[-2.9,0,-.1],faR:[-.1,0,0],uaL:[.3,0,.5],thL:[-.4,0,0]}],[.8,{chest:[-.3,.2,0],uaR:[-3,0,-.1],faR:[-.4,0,0]}])},
 thrust:{k:K([0,{chest:[0,-.9,0],uaR:[.5,0,-.4],faR:[-1.8,0,0],uaL:[-1.2,0,.2],faL:[-.4,0,0],...step}],[.4,{chest:[.2,.7,0],spine:[.2,.2,0],uaR:[-1.55,.1,0],faR:[0,0,0],uaL:[.5,0,.4],faL:[-.8,0,0],thL:[-1.1,0,.1],shL:[.9,0,0],thR:[.7,0,-.1],shR:[.1,0,0]}],[.8,{chest:[.2,.6,0],uaR:[-1.5,.1,0],...step}])},
 castR:{k:K([0,{chest:[0,-.5,0],uaR:[-.6,0,-.7],faR:[-2,0,0],...step}],[.35,{chest:[0,.45,0],uaR:[-1.6,0,-.05],faR:[-.05,0,0],haR:[-.9,0,0],uaL:[.3,0,.5],faL:[-.9,0,0],...step}],[.8,{chest:[0,.4,0],uaR:[-1.55,0,-.05],faR:[-.1,0,0],haR:[-.9,0,0],...step}])},
 castL:{k:K([0,{chest:[0,.5,0],uaL:[-.6,0,.7],faL:[-2,0,0],...stepR}],[.35,{chest:[0,-.45,0],uaL:[-1.6,0,.05],faL:[-.05,0,0],haL:[-.9,0,0],uaR:[.3,0,-.5],faR:[-.9,0,0],...stepR}],[.8,{chest:[0,-.4,0],uaL:[-1.55,0,.05],faL:[-.1,0,0],haL:[-.9,0,0],...stepR}])},
 cast2:{k:K([0,{chest:[-.2,0,0],'ua*':[-.5,0,.7],'fa*':[-2.1,0,0],...wide}],[.4,{chest:[.25,0,0],'ua*':[-1.55,0,.08],'fa*':[-.1,0,0],'ha*':[-.9,0,0],...wide}],[.85,{chest:[.2,0,0],'ua*':[-1.5,0,.08],'fa*':[-.15,0,0],'ha*':[-.9,0,0],...wide}])},
 castUp:{k:K([0,{chest:[.3,0,0],head:[.2,0,0],'ua*':[-.4,0,.3],'fa*':[-1.8,0,0],...wide}],[.35,{chest:[-.35,0,0],head:[-.4,0,0],'ua*':[-2.7,0,.45],'fa*':[-.2,0,0],...wide}],[.9,{chest:[-.35,0,0],head:[-.4,0,0],'ua*':[-2.75,0,.5],'fa*':[-.25,0,0],...wide}])},
 spread:{k:K([0,{chest:[.5,0,0],head:[.3,0,0],'ua*':[-1.1,0,-.5],'fa*':[-2,0,0],'th*':[-.8,0,.1],'sh*':[1.2,0,0]}],[.4,{chest:[-.4,0,0],head:[-.3,0,0],'ua*':[.1,0,1.45],'fa*':[-.2,0,0],...wide}],[.9,{chest:[-.35,0,0],head:[-.3,0,0],'ua*':[.1,0,1.4],'fa*':[-.2,0,0],...wide}])},
 cross:{k:K([0,{'ua*':[-1.2,0,-.35],'fa*':[-1.9,0,0],chest:[.25,0,0],...wide}],[.9,{'ua*':[-1.2,0,-.35],'fa*':[-1.9,0,0],chest:[.25,0,0],...wide}])},
 throwR:{k:K([0,{chest:[-.1,-1,0],uaR:[-1.6,-.4,-1.4],faR:[-1.3,0,0],uaL:[-1.3,0,.2],faL:[-.3,0,0],...step}],[.45,{chest:[.35,.7,0],uaR:[-1.5,.4,0],faR:[-.05,0,0],uaL:[.4,0,.4],...step}],[.85,{chest:[.4,.8,0],uaR:[-.9,.5,0],faR:[-.1,0,0],...step}])},
 throwL:{k:K([0,{chest:[0,1.2,0],uaL:[-1.3,1.2,0],faL:[-1.5,0,0],...stepR}],[.45,{chest:[.2,-.7,0],uaL:[-1.5,-.3,.5],faL:[-.05,0,0],uaR:[.4,0,-.4],...stepR}],[.85,{chest:[.2,-.8,0],uaL:[-1.3,-.4,.9],faL:[-.1,0,0],...stepR}])},
 bow:{k:K([0,{chest:[0,-1.1,0],head:[0,1.1,0],uaL:[-1.55,0,.55],faL:[0,0,0],uaR:[-1.5,.9,0],faR:[-.6,0,0],...stepR}],[.4,{chest:[0,-1.2,0],head:[0,1.2,0],uaL:[-1.57,0,1.0],faL:[0,0,0],uaR:[-1.45,-.7,-.6],faR:[-2.5,0,0],...stepR}],[.55,{chest:[0,-1.2,0],head:[0,1.2,0],uaL:[-1.57,0,1.0],faL:[0,0,0],uaR:[-1.1,-.9,-.9],faR:[-2.2,0,0],...stepR}],[.9,{chest:[0,-1.1,0],head:[0,1.1,0],uaL:[-1.5,0,.9],faL:[-.1,0,0],...stepR}])},
 gun:{k:K([0,{chest:[0,-.35,0],head:[0,.35,0],uaR:[-1.0,.1,-.1],faR:[-.6,0,0],uaL:[-1.35,-.5,0],faL:[-.45,0,0],...stepR}],[.9,{chest:[0,-.35,0],head:[0,.35,0],uaR:[-1.05,.1,-.1],faR:[-.55,0,0],uaL:[-1.4,-.5,0],faL:[-.4,0,0],...stepR}])},
 clawR:{k:K([0,{chest:[-.1,-.8,0],uaR:[-2.2,-.2,-.7],faR:[-1.2,0,0],uaL:[-.3,0,.6],faL:[-1.3,0,0],...step}],[.4,{chest:[.5,.7,0],uaR:[-.9,.6,.1],faR:[-.2,0,0],uaL:[.5,0,.6],...step}],[.8,{chest:[.4,.8,0],uaR:[-.4,.7,.1],faR:[-.4,0,0],...step}])},
 clawL:{k:K([0,{chest:[-.1,.8,0],uaL:[-2.2,.2,.7],faL:[-1.2,0,0],uaR:[-.3,0,-.6],faR:[-1.3,0,0],...stepR}],[.4,{chest:[.5,-.7,0],uaL:[-.9,-.6,-.1],faL:[-.2,0,0],uaR:[.5,0,-.6],...stepR}],[.8,{chest:[.4,-.8,0],uaL:[-.4,-.7,-.1],faL:[-.4,0,0],...stepR}])},
 claw2:{k:K([0,{chest:[-.4,0,0],'ua*':[-2.4,0,1],'fa*':[-1,0,0],...wide}],[.4,{chest:[.6,0,0],'ua*':[-.8,0,-.5],'fa*':[-.3,0,0],...step}],[.85,{chest:[.5,0,0],'ua*':[-.4,0,-.4],'fa*':[-.5,0,0],...step}])},
 spinAtk:{spin:TAU*2,k:K([0,{'ua*':[0,0,1.4],'fa*':[-.3,0,0],...wide}],[.9,{'ua*':[0,0,1.5],'fa*':[0,0,0],...wide}])},
 flip:{flip:TAU,k:K([0,{'th*':[-1.6,0,.1],'sh*':[2,0,0],'ua*':[-.8,0,.3],'fa*':[-1.4,0,0],chest:[.4,0,0]}],[.8,{'th*':[-1.4,0,.1],'sh*':[1.8,0,0],'ua*':[-.6,0,.8],'fa*':[-1,0,0]}])},
 backflip:{flip:-TAU,k:K([0,{'th*':[-1.5,0,.1],'sh*':[1.9,0,0],'ua*':[-.6,0,.5],'fa*':[-1.2,0,0]}],[.8,{'th*':[-1.2,0,.1],'sh*':[1.6,0,0]}])},
 dash:{k:K([0,{hips:[.75,0,0],head:[-.5,0,0],'ua*':[.9,0,.4],'fa*':[-.3,0,0],thL:[-1,0,0],shL:[1.3,0,0],thR:[.4,0,0],shR:[.6,0,0]}],[.9,{hips:[.65,0,0],head:[-.4,0,0],'ua*':[.8,0,.4],'fa*':[-.3,0,0],thL:[.3,0,0],shL:[.6,0,0],thR:[-.9,0,0],shR:[1.2,0,0]}])},
 charge:{k:K([0,{hips:[.35,0,0],chest:[.25,.5,0],uaL:[-1.3,-.5,.1],faL:[-1.3,0,0],uaR:[.7,0,-.4],faR:[-1.4,0,0]}],[.95,{hips:[.4,0,0],chest:[.25,.5,0],uaL:[-1.3,-.5,.1],faL:[-1.3,0,0],uaR:[.7,0,-.4],faR:[-1.4,0,0]}])},
 divekick:{k:K([0,{hips:[-.6,0,0],thR:[-.9,0,0],shR:[0,0,0],thL:[-1.5,0,0],shL:[1.9,0,0],'ua*':[.6,0,.8],'fa*':[-.6,0,0]}],[.95,{hips:[-.6,0,0],thR:[-.9,0,0],shR:[0,0,0],thL:[-1.5,0,0],shL:[1.9,0,0],'ua*':[.6,0,.8]}])},
 roar:{k:K([0,{chest:[.4,0,0],head:[.4,0,0],'ua*':[-.4,0,.3],'fa*':[-1.6,0,0],...wide}],[.25,{chest:[-.5,0,0],head:[-.6,0,0],'ua*':[.3,0,1.1],'fa*':[-1.2,0,0],...wide}],[.9,{chest:[-.5,0,0],head:[-.65,0,0],'ua*':[.3,0,1.15],'fa*':[-1.3,0,0],...wide}])},
 stomp:{k:K([0,{chest:[-.2,0,0],thR:[-1.7,0,-.1],shR:[1.6,0,0],'ua*':[0,0,.8],'fa*':[-.8,0,0]}],[.45,{chest:[-.2,0,0],thR:[-1.8,0,-.1],shR:[1.6,0,0],'ua*':[0,0,1]}],[.6,{chest:[.4,0,0],hips:[.15,0,0],thR:[-.5,0,-.1],shR:[.5,0,0],thL:[-.4,0,.1],shL:[.7,0,0],'ua*':[.2,0,.5]}])},
 hit:{k:K([0,{chest:[-.35,.3,0],head:[-.4,0,0],'ua*':[-.3,0,.6],'fa*':[-1,0,0],'th*':[-.2,0,.1],'sh*':[.5,0,0]}],[.8,{chest:[-.15,.2,0],head:[-.15,0,0]}])},
 stun:{k:K([0,{hips:[.2,0,0],chest:[.5,0,0],head:[.5,0,.2],'ua*':[.1,0,.12],'fa*':[-.2,0,0],'th*':[-.5,0,.12],'sh*':[.9,0,0]}],[1,{chest:[.5,.1,0],head:[.5,0,-.2]}])},
 down:{root:-.72,k:K([0,{hips:[-1.35,0,0],'ua*':[-.3,0,1.2],'th*':[-.3,0,.2],'sh*':[.4,0,0]}],[1,{hips:[-1.5,0,0],'ua*':[-.1,0,1.3],'th*':[-.1,0,.2],'sh*':[.15,0,0],head:[.1,.4,0]}])},
 air:{k:K([0,{hips:[-.7,0,0],chest:[-.3,0,0],head:[-.3,0,0],'ua*':[-1.2,0,.8],'fa*':[-.4,0,0],'th*':[-.7,0,.2],'sh*':[.6,0,0]}],[1,{hips:[-1.0,0,0],'ua*':[-1.4,0,.9],'th*':[-.6,0,.2]}])},
 block:{k:K([0,{chest:[.2,.3,0],uaL:[-1.25,-.5,.1],faL:[-1.5,0,0],uaR:[-.9,.2,-.1],faR:[-1.9,0,0],thL:[-.6,0,.12],shL:[.8,0,0],thR:[.2,0,-.15],shR:[.6,0,0]}],[1,{chest:[.2,.3,0],uaL:[-1.25,-.5,.1],faL:[-1.5,0,0],uaR:[-.9,.2,-.1],faR:[-1.9,0,0],thL:[-.6,0,.12],shL:[.8,0,0],thR:[.2,0,-.15],shR:[.6,0,0]}])},
 land:{root:-.25,k:K([0,{hips:[.35,0,0],chest:[.3,0,0],uaR:[-.4,0,-.2],faR:[-.2,0,0],uaL:[.7,0,.7],thL:[-1.4,0,.15],shL:[1.6,0,0],thR:[-.2,0,-.2],shR:[1.7,0,0]}],[.9,{hips:[.2,0,0],chest:[.2,0,0],thL:[-.9,0,.1],shL:[1.1,0,0],thR:[-.1,0,-.2],shR:[1.1,0,0]}])},
 heroic:{k:K([0,{chest:[-.12,0,0],head:[-.1,0,0],'ua*':[.1,0,.35],'fa*':[-.5,0,0],'th*':[0,0,.16]}],[1,{chest:[-.12,0,0],head:[-.1,0,0],'ua*':[.1,0,.35],'fa*':[-.5,0,0],'th*':[0,0,.16]}])},
 kneel:{root:-.5,k:K([0,{chest:[.4,0,0],head:[.4,0,0],'ua*':[-.3,0,.1],'fa*':[-.3,0,0],thL:[-1.5,0,.1],shL:[1.6,0,0],thR:[.1,0,-.1],shR:[1.6,0,0]}],[1,{chest:[.4,0,0],head:[.4,0,0],'ua*':[-.3,0,.1],'fa*':[-.3,0,0],thL:[-1.5,0,.1],shL:[1.6,0,0],thR:[.1,0,-.1],shR:[1.6,0,0]}])},
 point:{k:K([0,{chest:[0,.3,0],uaR:[-1.5,.1,0],faR:[-.05,0,0]}],[1,{chest:[0,.3,0],uaR:[-1.5,.1,0],faR:[-.05,0,0]}])},
 talk:{k:K([0,{uaR:[-.5,0,-.2],faR:[-1.2,0,0]}],[.3,{uaR:[-.7,0,-.45],faR:[-1,0,0],chest:[0,.1,0]}],[.6,{uaR:[-.45,0,-.2],faR:[-1.5,0,0],head:[.08,0,0]}],[1,{uaR:[-.2,0,-.15],faR:[-.8,0,0]}])},
};
// Clips de cop: càrrega sostinguda, cop sec i rebot. El maluc acompanya el tors i el cap no perd l'enemic de vista.
CLIPS.twist={flip:TAU,spin:TAU,k:K([0,{chest:[-.2,0,0],'ua*':[-.4,0,1.2],'fa*':[-.3,0,0],'th*':[-.5,0,.05],'sh*':[.7,0,0]}],[.4,{chest:[.1,0,0],'ua*':[-1.2,0,-.35],'fa*':[-1.9,0,0],'th*':[-.2,0,.03],'sh*':[.3,0,0]}],[.85,{chest:[-.25,0,0],'ua*':[.2,0,1.3],'fa*':[-.2,0,0],'th*':[.1,0,.1],'sh*':[.2,0,0]}])};
CLIPS.layout={flip:-TAU,k:K([0,{chest:[-.4,0,0],'ua*':[-2.6,0,.5],'fa*':[-.2,0,0],'th*':[.3,0,.05],'sh*':[.2,0,0]}],[.45,{chest:[-.5,0,0],head:[-.4,0,0],'ua*':[-.2,0,1.5],'fa*':[-.1,0,0],thL:[.4,0,.05],shL:[.1,0,0],thR:[-.7,0,-.05],shR:[1.3,0,0]}],[.85,{chest:[.2,0,0],'ua*':[.3,0,1],'fa*':[-.4,0,0],'th*':[-.7,0,.15],'sh*':[1,0,0]}])};
export const LIMB={punchR:'R',punchL:'L',hookR:'R',uppercut:'R',thrust:'R',swingR:'R',swingL:'R',upswing:'R',slam:'LR',spinAtk:'LR',clawR:'R',clawL:'L',claw2:'LR',kickR:'F',spinKick:'F',divekick:'F',stomp:'F',throwR:'R',throwL:'L'};
for(const n in LIMB){const c=CLIPS[n];if(n==='spinAtk'||n==='divekick')continue;const kick=LIMB[n]==='F';const mod=(p,g)=>{const o={};for(const k in p)o[k]=[...p[k]];const y=(o.chest?.[1]||0);const h=o.hips||(o.hips=[0,0,0]);h[1]+=y*.5*g;if(o.chest)o.chest[1]=y*.8*g;if(!o.head)o.head=[0,0,0];o.head[1]-=y*1.05*g+(o.spine?.[1]||0);
   for(const s of['L','R']){const t=o['th'+s];if(t&&!kick)t[1]-=y*.45*g;}for(const k of['uaL','uaR','faL','faR'])if(o[k])o[k][0]*=g>1?1.08:1;return o;};
  const k=c.k,ts=k[1][0],w=mod(k[0][1],1.25),st=mod(k[1][1],1.12),n2=k.length>2?mod(k[k.length-1][1],.9):st;const mid=k.slice(2,-1).map(([t,p])=>[t,mod(p,1.12)]);
  c.k=mid.length?[[0,w],...mid.length?[[ts,mod(k[1][1],1.2)]]:[],...mid,[Math.max(.9,k[k.length-1][0]),n2]]:[[0,w],[ts*.62,w],[ts,st],[ts+.14,st],[Math.max(.82,k[k.length-1][0]),n2]];c.hit=1;}
const STY={ // postura d'espera per heroi
 def:{ua:[.05,0,.14],fa:[-.3,0,0],th:[-.08,0,.07],sh:[.14,0,0],lean:.03},voltar:{ua:[.05,0,.22],fa:[-.45,0,0],th:[-.05,0,.16],sh:[.1,0,0],lean:-.05},nexar:{ua:[.12,0,.24],fa:[-.35,0,0],th:[-.03,0,.12],sh:[.06,0,0],lean:-.03},
 aegis:{ua:[-.25,0,.18],fa:[-.9,0,0],th:[-.3,0,.12],sh:[.5,0,0],lean:.08},arcan:{ua:[-.35,0,.28],fa:[-1.2,0,0],th:[-.03,0,.05],sh:[.06,0,0],lean:-.02},vertex:{ua:[-.35,0,.35],fa:[-1.0,0,0],th:[-.75,0,.3],sh:[1.25,0,0],lean:.4},
 solara:{ua:[.12,0,.3],fa:[-.4,0,0],th:[-.02,0,.08],sh:[.05,0,0],lean:-.06},hawker:{ua:[-.1,0,.2],fa:[-.6,0,0],th:[-.2,0,.12],sh:[.35,0,0],lean:.08},ragnor:{ua:[-.3,0,.45],fa:[-.75,0,0],th:[-.5,0,.3],sh:[.8,0,0],lean:.42},ragnor_h:{ua:[0,0,.12],fa:[-.4,0,0],th:[-.05,0,.06],sh:[.1,0,0],lean:.08},
 noxar:{ua:[.1,0,.4],fa:[-.9,0,0],th:[-.55,0,.2],sh:[.95,0,0],lean:.3},grunt:{ua:[-.2,0,.2],fa:[-.8,0,0],th:[-.2,0,.12],sh:[.35,0,0],lean:.08},gun:{ua:[-.6,0,.05],fa:[-1.1,0,0],th:[-.2,0,.12],sh:[.35,0,0],lean:.05},heavy:{ua:[-.1,0,.42],fa:[-.55,0,0],th:[-.3,0,.22],sh:[.5,0,0],lean:.18},boss:{ua:[.05,0,.25],fa:[-.4,0,0],th:[-.02,0,.1],sh:[.05,0,0],lean:-.06}};
for(const[a,b]of[['nivia','arcan'],['ferrum','ragnor_h'],['sylva','arcan'],['kaede','aegis'],['nerea','hawker'],['gravis','solara'],['resso','hawker'],['anubar','voltar'],['helion','solara'],['fulmin','noxar'],['atles','ragnor_h'],['astrel','arcan'],['vitriol','hawker'],['prisma','aegis']])STY[a]=STY[b];
// postures de presentació (menú i revelació)
const PO={tall:{hips:[0,.12,0],spine:[-.04,0,0],chest:[-.16,-.08,0],head:[.04,-.04,0],uaL:[.14,0,.42],uaR:[.14,0,-.42],faL:[-.62,0,0],faR:[-.62,0,0],thL:[-.04,0,.21],thR:[-.04,0,-.21],shL:[.08,0,0],shR:[.08,0,0]},
 guard:{hips:[.06,.42,0],spine:[.04,-.1,0],chest:[-.02,-.3,0],head:[-.04,-.05,0],uaR:[-.85,0,-.3],faR:[-1.55,0,0],uaL:[-.12,0,.62],faL:[-1.35,0,0],thL:[-.62,0,.22],shL:[.85,0,0],thR:[.22,0,-.26],shR:[.5,0,0]},
 cast:{hips:[0,-.22,0],chest:[-.12,.1,0],head:[.02,.12,0],uaR:[-1.05,0,-.42],faR:[-1.0,0,0],haR:[-.5,0,0],uaL:[.2,0,.5],faL:[-.55,0,0],thL:[.1,0,.16],shL:[.12,0,0],thR:[-.26,0,-.14],shR:[.34,0,0]},
 arm:{hips:[0,.3,0],spine:[-.02,0,0],chest:[-.12,-.18,0],head:[.02,-.12,0],uaR:[.16,0,-.52],faR:[-.42,0,0],uaL:[-.05,0,.44],faL:[-.95,0,0],thL:[-.34,0,.2],shL:[.42,0,0],thR:[.14,0,-.2],shR:[.16,0,0]},
 hover:{hips:[-.04,.15,0],chest:[-.14,-.05,0],head:[.06,-.08,0],uaL:[.05,0,.78],uaR:[.05,0,-.78],faL:[-.85,0,0],faR:[-.85,0,0],haL:[-.4,0,0],haR:[-.4,0,0],thL:[-.42,0,.06],shL:[.95,0,0],thR:[.1,0,-.08],shR:[.35,0,0],ftL:[.5,0,0],ftR:[.6,0,0]}};
PO.reach={hips:[.05,.5,0],spine:[.02,-.12,0],chest:[-.04,-.3,0],head:[-.06,-.1,0],uaL:[-1.38,.1,.16],faL:[-.16,0,0],haL:[-1.15,0,0],uaR:[.42,0,-.5],faR:[-1.25,0,0],thL:[-.5,0,.2],shL:[.62,0,0],thR:[.3,0,-.24],shR:[.4,0,0]};
PO.crouch={hips:[.42,.25,0],spine:[.18,0,0],chest:[.1,-.1,0],head:[-.62,-.1,0],uaR:[-.62,0,-.28],faR:[-.3,0,0],uaL:[.75,0,.62],faL:[-.9,0,0],thL:[-1.75,0,.38],shL:[1.75,0,0],thR:[-.65,0,-.5],shR:[1.95,0,0]};
const PM={voltar:'arm',nexar:'cast',aegis:'guard',arcan:'hover',vertex:'guard',solara:'hover',hawker:'arm',ragnor:'tall',ragnor_h:'tall',noxar:'guard',nivia:'cast',ferrum:'tall',sylva:'cast',kaede:'arm',nerea:'arm',gravis:'hover',resso:'arm',anubar:'arm',helion:'hover',fulmin:'guard',atles:'tall',astrel:'hover',vitriol:'arm',prisma:'guard'};
export class Animator{
  constructor(rig,style='def',type){this.r=rig;this.st=STY[style]||STY.def;this.sn=style;this.type=type||rig.look.anim||'biped';this.c=new Float32Array(48);this.vv=new Float32Array(48);this.g=new Float32Array(48);this.ph=Math.random()*6;this.t=Math.random()*9;this.y=0;this.clip=null;this.ct=0;this.cd=1;this.extra={flip:0,spin:0};this.lean=0;}
  play(name,dur=.5,hold=false){this.clip=CLIPS[name]||null;this.cn=name;this.ct=0;this.cd=dur;this.hold=hold;}
  stop(){this.clip=null;}
  set(b,x,y,z){const g=this.g,i=B[b]*3;g[i]=x;g[i+1]=y;g[i+2]=z;}
  // s: {speed,state,vy,turn}
  update(dt,s){
    const g=this.g,S=this.st,t=this.t+=dt;g.fill(0);let ry=0,k=13;const set=(b,x,y=0,z=0)=>this.set(b,x,y,z);const sp=s.speed||0,H=this.r.look.H||1;
    const lr=(n,x,y=0,z=0)=>{set(n+'L',x,y,z);set(n+'R',x,-y,-z);};
    if(this.type==='core'){const b=this.r.bones;b[1].rotation.set(t*.7,t*.4,0);b[2].rotation.set(0,t*.9,t*.5);b[0].position.y=this.r.hipY+sin(t*1.5)*.08;b[3].rotation.set(sin(t)*.1,sin(t*.7)*.15,0);return;}
    const br=sin(t*1.8)*.03;
    const state=s.state||'ground';
    if(this.type==='flyer'){const f=sin(t*17)*.75;set('uaL',0,0,f+.1);set('uaR',0,0,-f-.1);const l=clamp(sp/12);set('hips',.25+l*.6);set('head',-.25-l*.5);set('chest',.15);lr('th',.4,0,.1);lr('sh',.8);ry=.12*cos(t*17);k=40;}
    else if(this.type==='beast'&&state==='ground'){const a=clamp(sp/7);this.ph+=sp*dt*1.5/H;const p=this.ph;set('hips',1.05);set('spine',.1+a*.25*sin(p));set('head',-1.0);
      set('uaL',-1.1+a*.9*sin(p),0,.12);set('uaR',-1.1+a*.9*sin(p+.6),0,-.12);lr('fa',-.35);set('thL',-1.5-a*.9*sin(p+PI),0,.15);set('thR',-1.5-a*.9*sin(p+PI+.6),0,-.15);lr('sh',1.35);lr('ft',-.6);ry=-.42+a*.08*sin(p*2)+br;k=22;}
    else if(this.type==='hover'){set('chest',br*1.5-.04);lr('ua',.05+sin(t*1.3)*.05,0,.35+sin(t*1.1)*.06);lr('fa',-.5);const l=clamp(sp/10);set('hips',l*.4);lr('th',.1+l*.3,0,.03);lr('sh',.25);ry=.18+sin(t*1.6)*.07;}
    else if(state==='fly'){const l=clamp(sp/22),v=clamp((s.vy||0)/14,-1,1);const pr=smooth((sp-7)/12);set('hips',l*.55+pr*.75-v*.35*(pr*.9+.1),0,this.lean);set('head',-(l*.35+pr*.65));set('chest',-.08+br);
      if(pr>.5){if(this.sn==='voltar'){set('uaR',-2.95,0,.05);set('faR',-.1);set('uaL',.25,0,.2);set('faL',-.3);}else if(this.sn==='nexar'){lr('ua',.35,0,.28);lr('fa',-.1);lr('ha',.4);}else if(this.sn==='solara'){lr('ua',-2.9,0,.12);lr('fa',-.1);}else{lr('ua',.3,0,.75);lr('fa',-.5);}
        set('thL',.12+sin(t*2.3)*.04,0,.03);set('thR',.02,0,-.03);set('shL',.15);set('shR',.35);lr('ft',.7);}
      else{lr('ua',S.ua[0]-.1,0,S.ua[2]+.25+sin(t*1.7)*.05);lr('fa',S.fa[0]-.2);set('thL',-.35,0,.05);set('shL',.75);set('thR',.08,0,-.05);set('shR',.35);lr('ft',.5);}ry=sin(t*2)*.05;}
    else if(state==='pose'&&this.type==='biped'){const n=this.po||PM[this.sn]||'tall',p=PO[n];if(n==='crouch')ry=-.42;for(const b in p)set(b,p[b][0]+(b==='chest'?br*1.4:b==='head'?-br:b==='uaL'||b==='uaR'?br:0),p[b][1],p[b][2]);if(n==='hover')ry=.2+.07*sin(t*1.3);k=7;}
    else if(state==='swing'){ // mà principal a la corda; baixa estirat, es recull a baix i xuta endavant en pujar
      const q=clamp((s.vy||0)/13,-1,1),dn=max(0,-q),up=max(0,q),mid=1-abs(q),m=s.side?'L':'R',o=s.side?'R':'L',z=s.side?1:-1,w=sin(t*2.1)*.06;
      set('ua'+m,-3.02,0,-z*.08);set('fa'+m,-.12-mid*.25);set('ha'+m,-.2);
      set('ua'+o,-2.55*dn-.5*mid+.75*up,0,-z*(.12*dn+.85*mid+1.15*up));set('fa'+o,-.75*dn-.9*mid-.25*up);
      set('hips',.1*dn-.12*mid-.5*up,z*(.35*up+.15*mid),w);set('spine',-.12*dn+.2*mid+.1*up);set('chest',-.3*dn+.22*mid-.15*up,z*.3*(up+mid*.5),0);set('head',-.2*dn-.25*mid+.25*up,-z*.35*up,0);
      set('th'+o,.32*dn-1.25*mid-1.35*up,0,-z*.08);set('sh'+o,.35*dn+1.5*mid+.35*up);set('th'+m,.12*dn-.75*mid-.35*up,0,z*.06);set('sh'+m,.75*dn+1.55*mid+1.15*up);lr('ft',.65);k=11;}
    else if(state==='climb'){this.ph+=(s.climb||0)*dt*2.2;const p=this.ph;set('hips',.1);set('uaL',-2.3+.55*sin(p),0,.35);set('uaR',-2.3-.55*sin(p),0,-.35);lr('fa',-.7);set('thL',-1.0-.4*sin(p+PI),0,.55);set('thR',-1.0+.4*sin(p+PI),0,-.55);lr('sh',1.5);set('head',-.5);}
    else if(state==='air'&&this.sn==='vertex'&&(s.vy||0)<-7){const d=smooth((-(s.vy||0)-7)/9),w=sin(t*11)*.04;set('hips',.35+1.15*d,0,this.lean);set('chest',-.15*d);set('head',-.3-.75*d);lr('ua',-.6+1.15*d+w,0,1.15-.7*d);lr('fa',-.55+.35*d);set('thL',-.7+.75*d,0,.06);set('shL',1-.7*d);set('thR',-.2+.25*d,0,-.06);set('shR',.9-.3*d);lr('ft',.6);}
    else if(state==='air'){const v=clamp((s.vy||0)/10,-1,1);lr('ua',-.3-(1-v)*.35,0,.6+(1-v)*.35);lr('fa',-.7);set('thL',-.9+v*.3,0,.1);set('shL',1.1);set('thR',-.1-v*.2,0,-.1);set('shR',.9);set('chest',.12-v*.15);if(this.type==='beast'){set('hips',.8);set('head',-.8);}}
    else{const a=clamp(sp/7.5),run=clamp((sp-3)/5);this.ph+=sp*dt*(1.55-.1*sp/9)/H*1.12;const p=this.ph,q=1-a;
      const am=a*(.55+.4*run);set('thL',S.th[0]*q-am*sin(p)-.12*run,0,S.th[2]*q+.03);set('thR',S.th[0]*q+am*sin(p)-.12*run,0,-S.th[2]*q-.03);
      set('shL',S.sh[0]*q+a*(.2+(.6+.45*run)*max(0,cos(p))));set('shR',S.sh[0]*q+a*(.2+(.6+.45*run)*max(0,-cos(p))));
      set('ftL',-(S.th[0]+S.sh[0])*q*.9+a*.2*sin(p));set('ftR',-(S.th[0]+S.sh[0])*q*.9-a*.2*sin(p));
      set('uaL',S.ua[0]*q+am*.95*sin(p),0,S.ua[2]*q+.27*a);set('uaR',S.ua[0]*q-am*.95*sin(p),0,-S.ua[2]*q-.27*a);
      const f=S.fa[0]*q-a*(.45+.42*run);set('faL',f-.25*a*max(0,-sin(p)));set('faR',f-.25*a*max(0,sin(p)));
      set('hips',.08*a+.14*run+S.lean*.4*q,.12*a*sin(p),this.lean*.6);set('spine',S.lean*.4*q+.06*run);set('chest',br+S.lean*.3*q+.05*run,-.24*a*sin(p));set('head',-S.lean*.9*q-.2*run-br,.1*a*sin(p));
      const cr=(1-cos(S.th[0]*.95))*.45+(1-cos(S.th[0]+S.sh[0]))*.42;ry=-cr*q-.035*a+.055*a*abs(cos(p))*(1+run*.6)+br*.15;k=16+a*8;}
    this.lean+=(clamp(s.turn||0,-1,1)*.35*clamp(sp/9)-this.lean)*(1-Math.exp(-6*dt));
    let fl=0,spn=0;const c=this.clip;
    if(c){this.ct+=dt/this.cd;const u=this.ct;if(u>=1&&!this.hold){this.clip=null;}
      else{const w=clamp(u),ks=c.k;let i=0;while(i<ks.length-2&&w>ks[i+1][0])i++;const A=ks[i],Q=ks[Math.min(i+1,ks.length-1)],f=smooth((w-A[0])/Math.max(.001,Q[0]-A[0]));
        for(const n of new Set([...Object.keys(A[1]),...Object.keys(Q[1])])){const j=B[n]*3,a=A[1][n],b=Q[1][n];for(let m=0;m<3;m++){const x=a?a[m]:g[j+m],y=b?b[m]:g[j+m];g[j+m]=x+(y-x)*f;}}
        if(c.root)ry=c.root;if(c.flip)fl=c.flip*smooth(w/.9);if(c.spin)spn=c.spin*smooth(w/.85);k=Math.max(26,14/this.cd);}}
    // peus a terra: el cos baixa el que calgui segons les cames, i el peu que toca queda pla
    if(this.type==='biped'&&(state==='ground'||state==='pose'&&(this.po||PM[this.sn])!=='hover'&&this.po!=='crouch')&&(!this.clip||!this.clip.root&&!this.clip.flip)){const h=g[0],a1=h*.35+g[B.thL*3],a2=a1+g[B.shL*3],b1=h*.35+g[B.thR*3],b2=b1+g[B.shR*3];const dl=.43*cos(a1)*cos(g[B.thL*3+2])+.42*cos(a2),dr=.43*cos(b1)*cos(g[B.thR*3+2])+.42*cos(b2),mx=max(dl,dr);const run=this.clip?0:clamp((sp-3)/5);
      ry=mx-.85+(this.clip?0:.05*run*abs(cos(this.ph)))+br*.1;for(const[n,d,a]of[['ftL',dl,a2],['ftR',dr,b2]]){const pl=clamp(1-(mx-d)*7),i=B[n]*3;g[i]=(-clamp(a,-.7,.9))*pl+g[i]*(1-pl)+.35*(1-pl);}}
    const e=1-Math.exp(-k*dt),cc=this.c,vv=this.vv,b=this.r.bones,hit=c&&c.hit&&this.clip,q=clamp(.42/this.cd,.75,1.3);
    // molla per canal: el tors obre el moviment i avantbraç, mà i cap arriben una mica després
    for(let i=0;i<48;i++){const n=i/3|0;let w,z;if(hit){w=(n<3?50:n===3?30:n===4||n===7?46:n===5||n===8?40:n===6||n===9?26:40)*q;z=n===5||n===8||n===6||n===9?.55:.72;}else{w=k*(n===6||n===9?1.1:n===3?1.3:1.65);z=n===5||n===8||n===6||n===9?.72:.9;}
      const N=Math.max(1,Math.ceil(dt*w/.45)),h=dt/N;let x=cc[i],v=vv[i];for(let j=0;j<N;j++){v+=((g[i]-x)*w*w-2*z*w*v)*h;x+=v*h;}if(x!==x){x=0;v=0;}cc[i]=x;vv[i]=v;}
    for(let i=0;i<16;i++)b[i].rotation.set(cc[i*3]+(i===0?fl:0),cc[i*3+1]+(i===0?spn:0),cc[i*3+2]);
    this.y+=(ry-this.y)*e;b[0].position.y=this.r.hipY+this.y;
  }
}
