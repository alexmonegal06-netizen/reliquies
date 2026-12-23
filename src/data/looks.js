// Aparença de cada heroi i enemic. Materials: [color, rugositat, metall, emissió]
import {gs} from './lookutil.js';
import HEADS from './heads.js';
import MASKS from './masks.js';
import OUT from './outfits.js';
const {abs,PI}=Math;
const SK={skin:['#c98f6b',.55],eye:['#b9b5ac',.16],pupil:['#050506',.12],spec:['#ffffff',.2,0,.9],lash:['#1a1210',.6],iris:['#3a2a1c',.2],lip:['#8d4f43',.5],hair:['#2a1a12',.7],sole:['#2a2c33',.8],strap:['#2b2420',.75]};

// Peces reutilitzables
const pauldron=(G,P,m,k=1,trim)=>{for(const s of[1,-1]){const b=s>0?4:7;G.box(b,[s*(P.sw+.02),1.5,0],[.095*k,.06*k,.1*k],m,[0,0,-s*.35],.6);G.box(b,[s*(P.sw+.05),1.435,0],[.075*k,.05*k,.085*k],m,[0,0,-s*.2],.6);if(trim)G.box(b,[s*(P.sw+.03),1.478,0],[.1*k,.012,.105*k],trim,[0,0,-s*.35],.6);}};
const bracers=(G,P,m,k=1,trim)=>{for(const s of[1,-1]){const b=s>0?5:8;G.cyl(b,[s*P.sw,1.0,0],.06*k,.047*k,.17,m,null,10);if(trim){G.cyl(b,[s*P.sw,1.08,0],.064*k,.063*k,.018,trim,null,10);G.cyl(b,[s*P.sw,.925,0],.052*k,.05*k,.014,trim,null,10);}}};
const greaves=(G,P,m,k=1,trim)=>{for(const s of[1,-1]){const b=s>0?11:14;G.cyl(b,[s*P.hw,.3,-.005],.076*k,.052*k,.32,m,null,10);G.box(b,[s*P.hw,.5,.035],[.05*k,.05*k,.035*k],trim||m,null,.6);}};
const belt=(G,P,m,b)=>{G.torus(0,[0,1.035,0],.142*P.hip,.022,m,null,22,6);G.box(0,[0,1.035,.115*P.hip],[.04,.032,.018],b||m,null,.4);};
const chestPlate=(G,P,m,c=1)=>{for(const s of[1,-1])G.box(2,[s*.082*P.chest,1.4,.085*P.chest],[.085*c*P.chest,.07*c,.045],m,[.12,s*.35,s*.1],.55);};
const back=(a)=>abs(a)>2;
import {FH,FO,FX2} from './foes.js';
export const HERO_LOOKS={
voltar:{P:{sw:.245,arm:1.32,leg:1.14,chest:1.2,waist:1.12,neck:1.25,hip:1.06,head:1.02},H:1.08,
 mats:{...SK,skin:['#8a5638',.5],hair:['#d9dde6',.55],iris:['#8fe3ff',.2,0,1.3],main:['#1c2747',.7],mail:['#5c6b8e',.35,.8],plate:['#b0793a',.32,.95],trim:['#e6b765',.25,1],fur:['#a89684',.45],cape:['#2b1f5e',.85],glow:['#5fd8ff',.3,0,3],leather:['#3a2418',.8]},
 suits:[{name:'Senyor de les tempestes'},{name:'Hivern etern',m:{main:['#dfe8f2',.7],cape:['#8fb6d8',.85],plate:['#8f9db3',.25,1],trim:['#dff3ff',.2,1],fur:['#f1f1ee',.95]}},{name:'Tro vermell',m:{main:['#2a0d10',.7],cape:['#7a1020',.85],plate:['#2c2a30',.35,.9],trim:['#ff8b4a',.25,1],glow:['#ff7a45',.3,0,3],hair:['#1b1512',.6]}}],
 zt:(y,a)=>y<1.05?'leather':y>1.52?'skin':abs(a)<.13?'plate':abs(a)<1.5&&y>1.3?'plate':y>1.3?'mail':(abs(a)%.5<.09?'trim':'main'),
 za:y=>y>1.38?'mail':y>1.1?'skin':y>.9?'leather':'skin',zl:y=>y>.48?'main':'leather',
 head:{build:HEADS.voltar},
 cape:{w:.27,z:.17,l:1.18,mat:'cape',edge:'trim',y:1.49,flare:.62,folds:5.4},
 extra:OUT.voltar,
 weapon:{R(G){G.cyl(0,[0,-.06,.12],.02,.02,.72,'leather',[PI/2,0,0]);G.cyl(0,[0,-.06,-.25],.03,.03,.05,'trim',[PI/2,0,0]);const z=.5;G.box(0,[0,-.06,z],[.16,.095,.1],'plate',null,.18);for(const s of[1,-1]){G.box(0,[s*.17,-.06,z],[.03,.115,.12],'trim',null,.25);G.spike(0,[s*.21,-.06,z],.06,.06,'plate',[0,0,-s*PI/2],8);}G.box(0,[0,-.06,z],[.05,.1,.105],'glow',null,.3);G.torus(0,[0,-.06,z-.1],.03,.012,'trim',[PI/2,0,0]);}}},
nexar:{knuck:'main',P:{sw:.235,arm:1.18,leg:1.12,chest:1.12,waist:.98,head:1.12,neck:1.2},H:1.0,
 mats:{...SK,main:['#c3cad3',.3,.35],dark:['#1a1d24',.45,.7],acc:['#ff6a1f',.35,.4],glow:['#43f0ff',.3,0,2.2],mask:['#c9d0d9',.25,.35],visor:['#0a1420',.08,.6],trimv:['#4a525e',.3,.9]},
 suits:[{name:'Prototip Alba'},{name:'Mode Nocturn',m:{main:['#23272f',.3,.8],mask:['#23272f',.3,.8],acc:['#b9ff3a',.35,.3],glow:['#b9ff3a',.3,0,3]}},{name:'Or de laboratori',m:{main:['#c89b3c',.22,1],mask:['#c89b3c',.22,1],dark:['#3b1420',.4,.7],acc:['#8a1631',.3,.6],glow:['#fff1b8',.3,0,3]}}],
 zt:(y,a)=>y<1.0?'dark':y>1.5?'dark':abs(a)<.5&&y<1.28?'dark':abs(abs(a)-.62)<.1&&y<1.28?'acc':abs(a)>2.7?'dark':'main',
 za:y=>y>1.4?'dark':y>1.22?'main':y>1.12?'dark':y>.9?'main':'dark',zl:y=>y>.88?'dark':y>.58?'main':y>.46?'dark':y>.1?'main':'dark',
 head:{build:HEADS.nexar},
 extra(G,P){OUT.nexar(G,P);for(const s of[1,-1]){G.box(2,[s*.1,1.37,-.17],[.06,.13,.05],'dark',[0,0,s*.12],.35);G.box(2,[s*.19,1.45,-.2],[.11,.025,.055],'main',[0,s*.5,s*.55],.3);G.cyl(2,[s*.1,1.235,-.175],.03,.042,.04,'glow',null,8);
   const b=s>0?6:9;G.cyl(b,[s*(P.sw-.035),.85,.0],.02,.02,.014,'glow',[0,0,PI/2],8);G.cyl(s>0?11:14,[s*P.hw,.3,-.075],.022,.03,.09,'glow',null,8);}}},
aegis:{knuck:'plate',P:{sw:.235,arm:1.22,leg:1.12,chest:1.18,waist:1.02,neck:1.2},H:1.03,
 mats:{...SK,skin:['#d8a27e',.55],iris:['#4d6b3a',.2],main:['#3f5a4a',.75],dark:['#1d2622',.75],plate:['#b9ae90',.38,.35],acc:['#a8322e',.55],trim:['#d9a441',.25,1],glow:['#ffd98a',.3,0,2],hair:['#6b4526',.7],mask:['#3f5a4a',.4,.4]},
 suits:[{name:'Guardià de la Lliga'},{name:'Vell uniforme',m:{main:['#6a5a3e',.85],dark:['#33291c',.85],plate:['#8c7a55',.6,.2],acc:['#4a5d3a',.7],mask:['#6a5a3e',.5,.3]}},{name:'Últim bastió',m:{main:['#20242c',.6],dark:['#101216',.7],plate:['#b8c0cc',.25,.9],acc:['#e8b23a',.4,.6],mask:['#b8c0cc',.25,.9],glow:['#7fd0ff',.3,0,2]}}],
 zt:(y,a)=>y<1.0?'dark':y>1.53?'dark':abs(a)<1.4&&y>1.29?'plate':'main',
 za:y=>y>1.38?'plate':y>1.12?'main':y>.92?'dark':'acc',zl:y=>y>.47?'main':'dark',
 head:{build:HEADS.aegis},
 extra:OUT.aegis,
 weapon:{L(G){const c=[.075,.06,.0],r=[0,0,PI/2];G.cyl(0,c,.3,.33,.05,'plate',r,8);G.cyl(0,[c[0]+.03,c[1],0],.21,.26,.05,'main',r,8);G.cyl(0,[c[0]+.055,c[1],0],.12,.17,.04,'trim',r,8);G.cyl(0,[c[0]+.075,c[1],0],.05,.1,.03,'glow',r,8);for(let i=0;i<8;i++){const t=i/8*PI*2;G.box(0,[c[0]+.02,c[1]+Math.sin(t)*.285,Math.cos(t)*.285],[.025,.03,.03],'trim',[t,0,0],.4,8,4);}}}},
arcan:{P:{sw:.2,arm:.95,leg:.98,chest:.98,waist:.95},H:1.02,
 mats:{...SK,skin:['#b98058',.55],hair:['#1a1418',.6],grey:['#8f8a92',.6],iris:['#ff9be8',.2,0,1.5],main:['#3c1a5e',.8],dark:['#170d26',.85],trim:['#e2b04a',.28,1],glow:['#ff5ad8',.3,0,3],sash:['#c4542e',.8],cape:['#4b2178',.85],lining:['#d2743a',.85]},
 suits:[{name:'Mestre dels Llindars'},{name:'Erudit blanc',m:{main:['#e8e2d4',.85],dark:['#8b7f6a',.85],cape:['#f4efe2',.85],sash:['#2e6fc4',.8],glow:['#57b6ff',.3,0,3],iris:['#57b6ff',.2,0,3]}},{name:'Bruixot d’obsidiana',m:{main:['#14161c',.6],dark:['#08090c',.7],cape:['#1b2a2a',.8],sash:['#1e8a6a',.7],trim:['#9fb0b8',.25,1],glow:['#3dffb0',.3,0,3],iris:['#3dffb0',.2,0,3]}}],
 zt:(y,a)=>y>1.54?'skin':y<1.13&&y>1.03?'sash':abs(a)<.22&&y>1.13?'dark':abs(abs(a)-.27)<.07&&y>1.1?'trim':'main',
 za:y=>y>.98?'main':y>.92?'trim':'skin',zl:y=>y>.4?'dark':'main',
 head:{build:HEADS.arcan},
 cape:{w:.27,z:.215,l:1.12,mat:'cape',edge:'trim',y:1.5,flare:.7,f:1.2},
 extra:OUT.arcan,two:true},
vertex:{knuck:'acc',P:{sw:.185,arm:.9,leg:.95,chest:.9,waist:.88,hip:.92,head:1.05},H:.96,
 mats:{...SK,main:['#0fb5a6',.5],dark:['#24425a',.55],acc:['#ff5a47',.5],mask:['#0fb5a6',.45],hair:['#3b2417',.55],lens:['#dcebe6',.12,0,.12],rim:['#0a1018',.4],glow:['#fff2b0',.3,0,2],cape:['#ff5a47',.8]},
 suits:[{name:'Corall i turquesa'},{name:'Sigil urbà',m:{main:['#1b1d26',.6],mask:['#1b1d26',.55],dark:['#3a3f52',.6],acc:['#7c5cff',.5],cape:['#7c5cff',.8]}},{name:'Festa major',m:{main:['#ffd23c',.5],mask:['#ffd23c',.5],dark:['#c22b4a',.6],acc:['#2a4bd8',.5],cape:['#2a4bd8',.8]}}],
 zt:(y,a)=>y<1.0?'dark':abs(a)>1.15&&abs(a)<1.95?'dark':y>1.46?'acc':'main',
 za:(y,s,u)=>y>1.44?'acc':y>1.17?'main':y>1.13?'acc':'dark',zl:(y,s,u)=>y>.5?((u>.4&&u<.6)?'dark':'main'):y>.45?'acc':y>.1?'dark':'acc',
 head:{build:HEADS.vertex},
 extra(G,P){OUT.vertex(G,P);G.torus(2,[0,1.55,.0],.085,.034,'cape',[.15,0,0],18,7);for(const s of[1,-1])G.path(2,[[s*.03,1.55,-.09,.03],[s*.06,1.42,-.16,.035],[s*.08,1.22,-.2,.03],[s*.1,1.0,-.23,.012]],'cape',6,5,1.1);},two:true},
solara:{P:{sw:.188,hw:.1,arm:.92,leg:1.04,chest:.93,waist:.82,hip:1.04,fem:1,head:1,neck:.9},H:1.0,
 mats:{...SK,skin:['#7a4a2e',.45],brow:['#5a2a12',.7],root:['#d9661a',.5,0,.5],iris:['#ffd35c',.2,0,1.3],lip:['#8c3a33',.4],hair:['#ff8a1e',.5,0,.85],main:['#7d1230',.45],dark:['#2a0b24',.5],trim:['#ffcc55',.22,1],glow:['#ffc24a',.3,0,3.2],plate:['#f0b544',.25,1]},
 suits:[{name:'Corona solar'},{name:'Lluna blava',m:{main:['#16245e',.45],dark:['#0a1030',.5],trim:['#d5def5',.2,1],plate:['#cfd9ee',.22,1],hair:['#8fc6ff',.5,0,.8],root:['#4a78d8',.5,0,.5],brow:['#23305a',.7],glow:['#7fc0ff',.3,0,3],iris:['#a8dcff',.2,0,3]}},{name:'Nova verda',m:{main:['#0d3b30',.45],dark:['#07211c',.5],hair:['#6dffb0',.5,0,.8],root:['#1fa868',.5,0,.5],brow:['#10402c',.7],glow:['#6dffb0',.3,0,3],iris:['#6dffb0',.2,0,3]}}],
 zt:(y,a)=>y>1.53?'skin':y>1.47&&abs(a)<.8?'skin':abs(a)<.16+(y-1.05)*.9&&y>1.05?'main':abs(a)<.25+(y-1.05)*.95&&y>1.02?'trim':y<.99?'main':'dark',
 za:y=>y>1.36?'dark':y>1.12?'skin':y>.9?'dark':'skin',zl:y=>y>.62?'main':y>.6?'trim':'dark',
 head:{build:HEADS.solara},
 extra:OUT.solara},
hawker:{knuck:'plate',P:{sw:.208,arm:1.02,leg:1,chest:1.02,waist:.95},H:1.0,
 mats:{...SK,skin:['#c58a63',.55],hair:['#4a2f1c',.7],iris:['#ffa63a',.2,0,1],main:['#34402f',.85],dark:['#15181a',.75],plate:['#2b3236',.45,.5],acc:['#ff8a1f',.4],trim:['#8d979c',.3,.9],glow:['#ffa63a',.3,0,3],cape:['#27331f',.9]},
 suits:[{name:'Guardabosc urbà'},{name:'Gel polar',m:{main:['#cfd9df',.85],cape:['#eef3f5',.9],dark:['#4b5b66',.75],acc:['#36b6ff',.4],glow:['#36b6ff',.3,0,3]}},{name:'Crepuscle',m:{main:['#4a1f33',.85],cape:['#2b1024',.9],acc:['#ff4d6d',.4],glow:['#ff4d6d',.3,0,3]}}],
 zt:(y,a)=>y<1.02?'dark':y>1.52?'dark':abs(a)<.9&&y>1.3?'plate':'main',
 za:(y,s)=>y>1.4?'main':y>1.12?(s>0?'main':'skin'):'dark',zl:y=>y>.46?'main':'dark',
 head:{build:HEADS.hawker},
 cape:{w:.19,l:.62,mat:'cape',edge:'dark',y:1.49,flare:.45,tatter:3},
 extra(G,P){OUT.hawker(G,P);G.torus(2,[0,1.525,-.005],.1,.036,'cape',[.2,0,0],22,8);},
 back(G){G.cyl(0,[-.08,.12,-.17],.055,.045,.46,'dark',[0,0,.35],10);for(let i=0;i<6;i++){const t=i/6*PI*2;G.cyl(0,[-.17+Math.cos(t)*.028,.37,-.17+Math.sin(t)*.028],.005,.005,.12,'trim',[0,0,.35],5);G.box(0,[-.19+Math.cos(t)*.028,.42,-.17+Math.sin(t)*.028],[.004,.03,.014],i%2?'acc':'glow',[0,0,.35],.4,6,4);}},
 weapon:{L(G){const a=[];for(let i=-6;i<=6;i++){const t=i/6;a.push([0,-.05+t*.62,.13-Math.pow(abs(t),1.6)*.3+(abs(t)>.95?.05:0),.016-.006*abs(t)]);}G.path(0,a,'plate',7,3);G.cyl(0,[0,-.05,.12],.022,.022,.16,'acc');G.path(0,[[0,.55,-.12,.003],[0,-.05,-.14,.003],[0,-.65,-.12,.003]],'glow',4,3);for(const s of[1,-1])G.ball(0,[0,-.05+s*.2,.1],.02,'glow');}}},
ragnor_h:{P:{sw:.225,arm:1.15,leg:1.05,chest:1.1,waist:1.08,neck:1.15,belly:.05},H:1.04,
 mats:{...SK,skin:['#a86f4e',.55],hair:['#3d1c12',.75],iris:['#ff5a2a',.2,0,2],main:['#4a4038',.9],dark:['#201c1a',.85],acc:['#b5472a',.8],trim:['#8a7a66',.5,.5],glow:['#ff5a2a',.3,0,2.5]},
 zt:(y,a)=>y<1.03?'dark':y>1.53?'skin':abs(a)<1.3?'acc':'main',za:y=>y>1.08?'main':'skin',zl:y=>y>.3?'dark':'main',
 head:{build:HEADS.ragnor_h},
 extra:OUT.ragnor_h,two:true},
ragnor:{P:{sw:.36,hw:.135,arm:2.15,fore:1.12,leg:1.62,chest:1.75,waist:1.5,hip:1.4,neck:1.9,head:1.02,hand:1.35},H:1.42,bs:3,
 mats:{...SK,skin:['#4b2b2a',.75],main:['#4b2b2a',.75,0,-1],crk:['#ff4a10'],rock:['#241a1c',.7,.15],mag:['#ff5a1c',.4,0,3.4],dark:['#1a1416',.9],glow:['#ff5a1c',.3,0,3],mask:['#4b2b2a',.7,0,-1],hair:['#1a1214',.9],eyeg:['#ffc24a',.3,0,4],tooth:['#d8c8a8',.5]},
 suits:[{name:'Cor de magma'},{name:'Glacera',m:{main:['#33506a',.7,0,-1],crk:['#4ad8ff'],skin:['#33506a',.7],mask:['#33506a',.7],rock:['#9cc6dd',.3,.2],mag:['#6ff0ff',.3,0,3],glow:['#6ff0ff',.3,0,3],eyeg:['#e8ffff',.3,0,4]}},{name:'Jade ancestral',m:{main:['#3e4640',.75,0,-1],crk:['#ffd27a'],skin:['#3e4640',.75],mask:['#3e4640',.7],rock:['#c9a24a',.3,.9],mag:['#ffe9a0',.3,0,2.6],glow:['#ffe9a0',.3,0,3],eyeg:['#fff',.3,0,4]}}],
 zt:(y,a)=>y<1.0?'dark':back(a)&&y>1.2?'rock':'main',
 za:y=>y<1.1&&y>.88?'rock':'main',zl:y=>y>.62?'dark':y<.3?'rock':'main',
 head:{build:HEADS.ragnor},
 extra(G,P){OUT.ragnor(G,P);for(const s of[1,-1])for(let i=0;i<4;i++)G.box(s>0?6:9,[s*(P.sw-.03),.80,-.05+.033*i],[.028,.022,.017],'rock',null,.5);for(let i=0;i<7;i++){const t=(i/6-.5)*2.6;G.box(0,[Math.sin(t)*.21,.9,Math.cos(t)*.17],[.045,.12,.016],'dark',[0,t,0],.5);}}},
noxar:{knuck:'plate',P:{sw:.2,arm:1.0,leg:1.02,chest:1.02,waist:.92,hip:.96,head:1.05},H:1.0,
 mats:{...SK,main:['#15142a',.38,.3],dark:['#0a0a14',.5,.3],plate:['#25234a',.3,.7],line:['#8a4dff',.3,0,3],glow:['#8a4dff',.3,0,3.4],mask:['#15142a',.3,.5],trim:['#5a5f82',.25,1],cape:['#100f20',.8]},
 suits:[{name:'Corb nocturn'},{name:'Brasa',m:{line:['#ff4a2a',.3,0,3],glow:['#ff4a2a',.3,0,3.4],plate:['#3a1a1c',.3,.7],trim:['#80605a',.25,1]}},{name:'Corb blanc',m:{main:['#d9dbe6',.4,.2],mask:['#eceef5',.3,.3],dark:['#8f93a8',.5,.3],plate:['#ffffff',.25,.4],line:['#1fd6c8',.3,0,2.4],glow:['#1fd6c8',.3,0,3],cape:['#c9ccda',.8]}}],
 zt:(y,a)=>y<1.0?'dark':abs(a)<.8&&y>1.3?'plate':abs(a)<.35?'dark':'main',
 za:(y,s,u)=>abs(y-1.3)<.012||abs(y-1.09)<.012?'line':y>1.4?'plate':'main',zl:(y,s,u)=>abs(y-.7)<.012?'line':y<.45?'plate':'main',
 head:{build:HEADS.noxar},
 cape:{w:.2,l:.72,mat:'cape',edge:'plate',y:1.48,flare:.9,tatter:4,f:1.3},
 extra:OUT.noxar,
 weapon:Object.fromEntries(['L','R'].map(s=>[s,G=>{for(let i=0;i<4;i++)G.path(0,[[0,-.07,-.032+i*.022,.007],[(s==='L'?1:-1)*.012,-.16,-.032+i*.024,.009],[(s==='L'?-1:1)*.015,-.27-(i%3?.03:0),-.03+i*.027,.001]],'glow',5,3);}]))},
};
import {LOOKS2} from './looks2.js';
import {LOOKS3,HAWK} from './looks3.js';
Object.assign(HERO_LOOKS,LOOKS2);
// ulls naturals: color de l'iris viu però sense llum pròpia forta
for(const L of Object.values(HERO_LOOKS))for(const m of[L.mats,...(L.suits||[]).map(s=>s.m||{})]){if(m.iris){const n=parseInt(m.iris[0].slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v*.72).toString(16).padStart(2,'0')).join('');m.iris=m.iris[3]?['#'+c,.18,0,.22]:m.iris;}if(m.eye)m.eye=['#e4dfda',.14];}
// ---------- ENEMICS ----------
const EM={skin:['#6d7278',.6],main:['#515664',.55,.4],dark:['#23242c',.6,.3],plate:['#5d2430',.4,.7],trim:['#b98a3c',.3,1],glow:['#ff3a3a',.3,0,3],mask:['#515664',.4,.6],strap:['#2a2220',.75],lash:['#0a0808',.6],pupil:['#050506',.12],spec:['#ffffff',.2,0,.9],eye:['#ff3a3a',.3,0,4],iris:['#ff3a3a',.3,0,4],lip:['#333',.5],hair:['#111',.7],sole:['#0c0c10',.8],bone:['#b8ad98',.6],cape:['#1a0d12',.85]};
const slit=(G,h=1,y=1.75)=>G.box(3,[0,y,.092*h],[.062*h,.011,.02],'eye',null,.4);
const rifle=G=>{G.box(0,[0,-.05,.14],[.028,.045,.26],'dark',null,.3);G.cyl(0,[0,-.035,.5],.016,.016,.26,'trim',[PI/2,0,0],7);G.box(0,[0,-.035,.2],[.032,.014,.12],'eye',null,.3);G.box(0,[0,-.13,.02],[.018,.07,.03],'dark',[.3,0,0],.4);};
export const ENEMY_LOOKS={
grunt:{P:{sw:.215,arm:1.12,leg:1.05,chest:1.08,head:1.05},H:1.0,mats:{...EM,main:['#4d4656',.55,.35]},zt:(y,a)=>y<1.02?'dark':abs(a)<1.2&&y>1.28?'plate':'main',za:y=>y>1.36?'plate':y>1.1?'main':'plate',zl:y=>y>.48?'main':'dark',head:{type:'mask',zone:(x,y,z)=>y>.3?'plate':'mask'},
 extra(G,P){pauldron(G,P,'plate',.95);greaves(G,P,'plate');bracers(G,P,'plate',1.05,'trim');belt(G,P,'dark','trim');slit(G,1.06);G.box(2,[0,1.4,.13],[.05,.05,.02],'glow',[0,0,.785],.4);G.path(3,[[0,1.8,.09,.012],[0,1.88,.02,.016],[0,1.9,-.09,.002]],'trim',6,4);for(const s of[1,-1])G.box(3,[s*.05,1.67,.075],[.02,.05,.03],'plate',[0,s*.4,0],.4);},
 weapon:{R(G){G.cyl(0,[0,-.05,.25],.016,.016,1.5,'dark',[PI/2,0,0],7);G.spike(0,[0,-.05,1.12],.045,.32,'eye',[PI/2,0,0],4);G.box(0,[0,-.05,.95],[.07,.02,.03],'trim',null,.3);}}},
gunner:{P:{sw:.205,arm:1.02,leg:1.02,chest:1.03,head:1.08},H:1.02,mats:{...EM,main:['#4a5058',.6,.3],plate:['#42698c',.4,.7],glow:['#ffb03a',.3,0,3],eye:['#ffb03a',.3,0,4]},zt:(y,a)=>y<1.02?'dark':abs(a)<.9&&y>1.3?'plate':'main',za:y=>y>1.36?'plate':y>1.1?'main':'dark',zl:y=>y>.48?'main':'dark',head:{type:'mask'},
 extra(G,P){G.cyl(3,[0,1.75,.1],.042,.05,.05,'dark',[PI/2,0,0],10);G.cyl(3,[0,1.75,.125],.028,.028,.02,'eye',[PI/2,0,0],10);G.box(2,[0,1.36,-.16],[.12,.15,.06],'plate',null,.35);G.cyl(2,[.08,1.6,-.17],.008,.008,.35,'trim');greaves(G,P,'plate',.95);bracers(G,P,'plate',1);belt(G,P,'dark','trim');pauldron(G,P,'plate',.8);},weapon:{R:rifle}},
runner:{P:{sw:.17,arm:.82,fore:.95,leg:.85,chest:.92,waist:.72,hip:.85,head:.95,hand:1.2},H:.92,anim:'beast',mats:{...EM,main:['#574a61',.65],skin:['#574a61',.65],mask:['#51424f',.6],plate:['#7a4a86',.4,.3],eye:['#c45cff',.3,0,4],glow:['#c45cff',.3,0,3]},zt:(y,a)=>back(a)?'plate':abs(a)<.2?'dark':'main',za:y=>y<1.05?'plate':'main',zl:y=>y<.45?'plate':'main',head:{type:'mask',zone:(x,y,z)=>y>.2?'plate':'mask'},
 extra(G){G.box(3,[0,1.68,.11],[.05,.035,.1],'mask',[.15,0,0],.7);for(const s of[1,-1]){for(let i=0;i<2;i++)G.ball(3,[s*(.03+i*.025),1.745+i*.02,.095-i*.015],[.011,.009,.01],'eye');G.path(3,[[s*.06,1.8,-.03,.022],[s*.1,1.86,-.14,.016],[s*.09,1.9,-.28,.001]],'plate',5,4);G.spike(3,[s*.03,1.64,.18],.009,.05,'bone',[PI,0,0],5);for(let i=0;i<3;i++)G.spike(s>0?6:9,[s*(.17),.78,-.03+i*.03],.012,.13,'bone',[PI,0,0],5);}for(let i=0;i<6;i++)G.spike(i<3?2:1,[0,1.5-.075*i,-.1],.03,.16,'plate',[-1.1,0,0],4);G.path(0,[[0,1,-.09,.045],[0,.95,-.3,.035],[0,.98,-.55,.022],[0,1.1,-.8,.002]],'plate',6,5,.5);}},
brute:{P:{sw:.31,hw:.125,arm:1.75,leg:1.45,chest:1.55,waist:1.5,hip:1.3,neck:1.7,head:.95,hand:1.2},H:1.3,bs:3,mats:{...EM,main:['#565b66',.5,.6],plate:['#6e5a2e',.35,.9],glow:['#ff7a1f',.3,0,3],eye:['#ff7a1f',.3,0,4]},zt:(y,a)=>abs(a)<1.3&&y>1.1?'plate':'dark',za:y=>y>1.3||y<1.1?'plate':'dark',zl:y=>y<.5?'plate':'dark',head:{type:'mask',zone:()=>'plate'},
 extra(G,P){pauldron(G,P,'plate',1.9,'trim');bracers(G,P,'main',2.0,'trim');greaves(G,P,'main',1.5,'trim');belt(G,P,'dark','glow');slit(G,.98,1.74);G.box(2,[0,1.38,.2],[.09,.05,.03],'glow',null,.4);G.torus(2,[0,1.55,0],.17,.05,'main',null,14,6);for(const s of[1,-1])G.cyl(2,[s*.14,1.5,-.24],.045,.05,.4,'dark',null,8);},
 weapon:{L(G){G.box(0,[.12,-.05,.06],[.045,.62,.4],'plate',null,.25);G.box(0,[.17,-.05,.06],[.02,.5,.06],'glow',null,.3);G.box(0,[.165,.15,.06],[.02,.04,.3],'trim',null,.3);}}},
flyer:{P:{sw:.12,arm:.5,leg:.55,chest:.85,waist:.65,hip:.65,head:1.1},H:.95,anim:'flyer',mats:{...EM,main:['#35595a',.5,.4],plate:['#3f7a70',.4,.6],eye:['#5affd0',.15,.2,1.2],glow:['#5affd0',.3,0,3],wing:['#2a8478',.3,.2,.12]},two:true,zt:(y,a)=>abs(a)<.6?'plate':'main',za:()=>'main',zl:()=>'main',head:{type:'mask',zone:(x,y)=>y>.1?'plate':'mask'},noHands:true,
 extra(G,P){for(const s of[1,-1]){const b=s>0?4:7;for(let k=0;k<2;k++)G.grid(7,4,(u,v)=>{const L=.95-k*.25;return[s*(P.sw+u*L),1.47-k*.16+u*.22*(1-k)-v*(.3-.16*u)-.06*Math.sin(u*9)*v,-.05-.1*u-k*.05];},(u,v)=>v<.2||u<.12?'plate':'wing',b,{wrap:false});G.ball(3,[s*.05,1.75,.08],[.03,.035,.025],'eye');G.path(3,[[s*.03,1.83,.05,.012],[s*.09,1.95,.09,.008],[s*.13,2.02,.16,.001]],'plate',5,4);}G.path(0,[[0,1,-.03,.06],[0,.75,-.1,.055],[0,.5,-.2,.04],[0,.3,-.36,.002]],'main',7,5);G.spike(0,[0,.28,-.38],.03,.16,'eye',[2.2,0,0],5);}},
commander:{P:{sw:.25,arm:1.3,leg:1.15,chest:1.25,waist:1.05,neck:1.3},H:1.2,mats:{...EM,plate:['#8d1f30',.3,.85],cape:['#5d1020',.85],glow:['#ffcf4a',.3,0,3],eye:['#ffcf4a',.3,0,4]},zt:(y,a)=>y<1.03?'dark':abs(a)<1.4&&y>1.25?'plate':'main',za:y=>y>1.3?'plate':y>1.1?'main':'plate',zl:y=>y<.5?'plate':'main',head:{type:'mask',zone:(x,y,z)=>y>.2?'plate':'mask'},cape:{w:.26,l:1.1,mat:'cape',edge:'trim',tatter:2},
 extra(G,P){pauldron(G,P,'plate',1.3,'trim');bracers(G,P,'plate',1.2,'trim');greaves(G,P,'plate',1.15,'trim');belt(G,P,'dark','trim');slit(G,1.02);for(const s of[1,-1])G.path(3,[[s*.07,1.8,.02,.022],[s*.14,1.88,.0,.018],[s*.16,2.0,.04,.001]],'trim',6,4);G.ball(2,[0,1.4,.15],[.03,.04,.02],'glow');},
 weapon:{R(G){G.cyl(0,[0,-.05,.05],.022,.022,.36,'dark',[PI/2,0,0]);G.box(0,[0,-.05,.25],[.1,.025,.03],'trim',null,.3);G.box(0,[0,-.05,.75],[.045,.014,.5],'plate',null,.3);G.box(0,[0,-.05,.75],[.014,.017,.47],'glow',null,.3);}}},
giant:{P:{sw:.34,hw:.14,arm:2.0,fore:1.25,leg:1.6,chest:1.65,waist:1.6,hip:1.4,neck:1.9,head:.85,hand:1.4,belly:.1},H:2.6,bs:5,mats:{...EM,main:['#6b5748',.85],skin:['#6b5748',.85],mask:['#7a6353',.8],plate:['#2f2926',.65,.35],bone:['#c8baa0',.6],glow:['#ff4a2a',.3,0,3],eye:['#ffb03a',.3,0,5]},zt:(y,a)=>back(a)?'plate':y<1.02?'dark':'skin',za:(y,s,u)=>y<1.1?'plate':'skin',zl:y=>y<.45?'plate':'skin',head:{type:'mask'},
 extra(G,P){for(const s of[1,-1]){G.path(3,[[s*.06,1.8,0,.035],[s*.16,1.84,.02,.032],[s*.2,1.92,.1,.018],[s*.17,1.98,.18,.001]],'bone',7,4);G.ball(3,[s*.032,1.74,.085],[.012,.01,.012],'eye');G.spike(3,[s*.03,1.66,.1],.012,.06,'bone',null,5);G.box(s>0?4:7,[s*(P.sw+.03),1.52,0],[.17,.09,.17],'plate',[0,0,-s*.3],.5);G.torus(s>0?5:8,[s*P.sw,.95,0],.1,.022,'trim',null,12,5);}for(let i=0;i<5;i++)G.spike(2,[.09*Math.sin(i*2.4),1.52-.08*i,-.2],.05,.22,'bone',[-1,0,0],5);belt(G,P,'dark','trim');}},
espurna:{P:{sw:.15,arm:.78,leg:.8,chest:.85,waist:.75,hip:.8,head:.85,hand:1.1},H:.86,mats:{...EM,main:['#2a1c2c',.4,.5],plate:['#c8506e',.2,.5],mask:['#3a2436',.3,.5],trim:['#ffd0dc',.15,.4],glow:['#ff5a8a',.25,0,3.4],eye:['#ffb0c8',.3,0,5]},zt:()=>'main',za:()=>'main',zl:y=>y<.45?'plate':'main',head:{type:'mask'},extra(){}},
morter:{P:{sw:.25,hw:.115,arm:1.4,leg:1.4,chest:1.35,waist:1.35,hip:1.25,neck:1.3,head:.92},H:1.06,bs:3,mats:{...EM,main:['#3f4638',.6,.4],plate:['#5f7040',.4,.7],trim:['#d8c890',.3,.9],mask:['#4a543c',.45,.6],glow:['#b6ff5a',.3,0,3],eye:['#c8ff7a',.3,0,4.5]},zt:(y,a)=>abs(a)<1.2&&y>1.2?'plate':'dark',za:y=>y>1.3||y<1.1?'plate':'main',zl:y=>y<.5?'plate':'dark',head:{type:'mask'},extra(){}},
reflex:{P:{sw:.19,arm:.95,leg:.98,chest:.98,waist:.8,hip:.88,head:.98},H:1.1,mats:{...EM,main:['#1c2434',.25,.6],plate:['#a9c8da',.1,.85],trim:['#eaf8ff',.12,.7],mask:['#dcefff',.05,.95],glow:['#9fe8ff',.25,0,2.6],eye:['#ffffff',.3,0,4],cape:['#233049',.6]},zt:(y,a)=>abs(a)<1.1&&y>1.3?'plate':'main',za:()=>'main',zl:y=>y<.5?'plate':'main',head:{type:'mask'},cape:{w:.16,l:.95,mat:'cape',edge:'trim',tatter:4},extra(){},
 weapon:{R(G){G.cyl(0,[0,-.05,.04],.016,.016,.26,'dark',[PI/2,0,0]);G.box(0,[0,-.05,.18],[.075,.018,.02],'trim',null,.3);G.box(0,[0,-.05,.72],[.03,.008,.54],'plate',null,.3);G.box(0,[0,-.05,.7],[.008,.011,.5],'glow',null,.3);G.spike(0,[0,-.05,1.3],.024,.16,'plate',[PI/2,0,0],4);}}},
teixidora:{P:{sw:.16,arm:.8,fore:1.05,leg:.8,chest:.85,waist:.64,hip:.9,fem:1,neck:.85,head:.98,hand:1.3},H:1.2,anim:'hover',two:true,mats:{...EM,main:['#2a2036',.55,.1],skin:['#cfc4da',.4],plate:['#5a3f7a',.3,.5],trim:['#e6d4ff',.2,.6],mask:['#e4dcee',.25,.2],glow:['#c98aff',.3,0,2.8],eye:['#e2b8ff',.3,0,5],cape:['#33244a',.7]},zt:(y,a)=>abs(a)<.9&&y>1.25?'plate':'main',za:y=>y<1.1?'plate':'main',zl:()=>'main',head:{type:'mask'},extra(){}},
};
// ---------- CAPS ----------
const Z={...EM,skin:['#8d8f8a',.5],main:['#14141a',.35,.7],plate:['#0f1016',.22,.95],trim:['#d6a94c',.22,1],glow:['#ff2f4f',.3,0,3.4],eye:['#1c0f0e',.2],iris:['#ff5a3a',.3,0,3],cape:['#3d0714',.85],mask:['#8d8f8a',.5],lip:['#4a4440',.5]};
const relCol=['#ff7a2a','#5affa0','#ffe25a','#ff5ad8','#5aa8ff','#e8f6ff'];
relCol.forEach((c,i)=>Z['rel'+i]=[c,.2,0,3.6]);
const crown=(G,n)=>{G.torus(3,[0,1.86,-.13],.25,.014,'trim',[PI/2,0,0],36,6);for(let i=0;i<18;i++){const t=i/18*PI*2;G.spike(3,[Math.cos(t)*.29,1.86+Math.sin(t)*.29,-.13],.014,i%3?.05:.1,'trim',[0,0,t-PI/2],5);}for(let i=0;i<6;i++){const t=PI/2+i/6*PI*2;const x=Math.cos(t)*.25,y=1.86+Math.sin(t)*.25;G.torus(3,[x,y,-.115],.03,.007,'trim',[PI/2,0,0],10,5);if(i<n)G.ball(3,[x,y,-.11],[.024,.024,.018],'rel'+i,null,8,6);}};
const zarvak=n=>({P:{sw:.265,hw:.105,arm:1.38,leg:1.12,chest:1.32,waist:1.02,hip:1.05,neck:1.35,head:1.05,hand:1.15},H:1.55,bs:3.4,mats:Z,
 zt:(y,a)=>y>1.54?'skin':abs(a)<1.1&&y>1.28?'plate':'main',za:y=>abs(y-1.34)<.014?'trim':y>1.1?'main':'plate',zl:y=>y>.5?'main':'plate',
 head:{type:'face'},cape:{w:.32,l:1.3,mat:'cape',edge:'trim',y:1.5,flare:.75,tatter:5,f:1.1},
 extra(G,P){crown(G,n);for(const s of[1,-1]){G.ball(3,[s*.03,1.79,.1],[.011,.006,.008],'iris',[0,0,s*.4]);G.path(3,[[s*.06,1.8,.055,.013],[s*.095,1.87,.0,.017],[s*.1,1.95,-.08,.012],[s*.085,2.0,-.16,.001]],'plate',6,4);G.path(3,[[s*.08,1.7,.05,.012],[s*.065,1.64,.085,.012],[s*.03,1.6,.1,.004]],'trim',6,4);
   const b=s>0?4:7;for(let i=0;i<3;i++)G.box(b,[s*(P.sw+.02+i*.02),1.545-i*.055,0],[.13-i*.015,.035,.13-i*.012],i%2?'main':'plate',[0,0,-s*(.35+.12*i)],.45);G.path(b,[[s*(P.sw+.08),1.55,-.02,.035],[s*(P.sw+.17),1.65,-.05,.026],[s*(P.sw+.19),1.8,-.08,.001]],'trim',6,4);G.spike(s>0?5:8,[s*(P.sw+.07),1.1,-.03],.025,.2,'trim',[-.4,0,-s*.5],5);}
  for(const s of[1,-1])G.path(2,[[s*.2,1.47,.1,.012],[s*.12,1.36,.165,.014],[s*.05,1.22,.125,.012],[0,1.12,.112,.01]],'trim',6,5);bracers(G,P,'plate',1.35,'trim');greaves(G,P,'plate',1.25,'trim');belt(G,P,'trim','glow');G.box(2,[0,1.37,.155],[.026,.045,.016],'glow',null,.6);G.torus(2,[0,1.52,-.01],.14,.03,'trim',[.12,0,0],20,6);for(let i=0;i<5;i++){const t=(i-2)*.5;G.box(0,[Math.sin(t)*.17,.86,Math.cos(t)*.13],[.045,.17,.014],i%2?'plate':'cape',[-.06*Math.cos(t),t,0],.4);}}});
export const BOSS_LOOKS={
skarn:{P:{sw:.31,hw:.12,arm:1.7,leg:1.4,chest:1.55,waist:1.3,hip:1.2,neck:1.6,head:1.02},H:1.55,bs:3.6,mats:{...EM,skin:['#7a3d30',.6],mask:['#7a3d30',.6],plate:['#3a3b42',.35,.9],trim:['#c9793a',.3,1],glow:['#ff6a1f',.3,0,3],eye:['#ffb03a',.3,0,5]},zt:(y,a)=>y<1.02?'dark':abs(a+ .5)<.35&&y>1.1?'plate':'skin',za:(y,s)=>s>0&&y>1.1?'plate':y<1.08?'dark':'skin',zl:y=>y<.5?'plate':'dark',head:{type:'mask'},
 extra(G,P){for(const s of[1,-1]){G.path(3,[[s*.07,1.79,0,.035],[s*.17,1.8,.02,.032],[s*.23,1.9,.05,.02],[s*.2,2.02,.09,.001]],'bone',7,5);G.ball(3,[s*.035,1.745,.094],[.014,.01,.01],'eye');G.path(3,[[s*.035,1.66,.1,.012],[s*.04,1.71,.13,.01],[s*.04,1.76,.13,.001]],'bone',5,3);}G.box(3,[0,1.65,.08],[.065,.035,.05],'plate',null,.5);G.box(4,[P.sw+.03,1.52,0],[.17,.09,.17],'plate',[0,0,-.3],.45);for(let i=0;i<4;i++)G.spike(4,[P.sw+.04+.05*i,1.6-.02*i,.06*Math.sin(i*3)],.035,.2,'trim',[0,0,-.4-.2*i],5);bracers(G,P,'plate',1.8,'trim');greaves(G,P,'plate',1.45,'trim');belt(G,P,'dark','trim');G.torus(2,[0,1.53,-.02],.2,.06,'hair',[.15,0,0],18,6);G.path(2,[[.22,1.5,.08,.02],[0,1.3,.2,.02],[-.2,1.08,.12,.02]],'trim',6,5);},
 weapon:{R(G){G.cyl(0,[0,-.06,.2],.028,.028,1.5,'dark',[PI/2,0,0]);for(const s of[1,-1]){G.box(0,[s*.2,-.06,.8],[.16,.02,.2],'plate',[0,s*.3,0],.35);G.box(0,[s*.35,-.06,.8],[.03,.024,.28],'glow',[0,s*.1,0],.4);}G.spike(0,[0,-.06,1.08],.05,.25,'trim',[PI/2,0,0],5);}}},
goliath:{P:{sw:.36,hw:.15,arm:1.9,fore:1.45,leg:1.6,chest:1.7,waist:1.2,hip:1.4,neck:1.6,head:.9,hand:1.3},H:2.7,bs:5.5,mats:{...EM,main:['#5a646e',.4,.8],plate:['#c2541e',.4,.6],dark:['#1d2126',.5,.7],mask:['#2a3036',.4,.8],glow:['#ff2f2f',.3,0,3],eye:['#ff2f2f',.3,0,5]},zt:(y,a)=>y<1.25?'dark':abs(a)<1.4?'plate':'main',za:y=>y>1.35?'plate':y>1.12?'dark':'main',zl:y=>y>.88||(y>.45&&y<.58)?'dark':y<.45?'plate':'main',head:{type:'mask'},
 extra(G,P){G.box(3,[0,1.76,.05],[.12,.07,.1],'main',null,.25);G.cyl(3,[0,1.76,.15],.03,.03,.03,'eye',[PI/2,0,0]);G.box(2,[0,1.42,.12],[.26,.13,.13],'plate',null,.25);G.cyl(2,[0,1.4,.25],.07,.08,.04,'glow',[PI/2,0,0],12);for(const s of[1,-1]){G.box(s>0?4:7,[s*(P.sw+.05),1.52,0],[.16,.12,.18],'plate',null,.25);G.cyl(2,[s*.18,1.66,-.12],.07,.07,.32,'main',[1.2,0,0],8);G.cyl(2,[s*.18,1.7,.04],.05,.05,.03,'glow',[1.2,0,0],8);G.box(s>0?5:8,[s*P.sw,1.0,0],[.12,.15,.13],'main',null,.25);G.box(s>0?11:14,[s*P.hw,.3,.02],[.11,.2,.12],'plate',null,.25);G.cyl(s>0?10:13,[s*(P.hw+.08),.7,0],.05,.05,.1,'glow',[0,0,PI/2],8);}belt(G,P,'dark','glow');},
 },
morvenna:{P:{sw:.185,hw:.1,arm:.88,leg:1,chest:.92,waist:.76,hip:1.02,fem:1,neck:.85},H:1.28,bs:3.4,anim:'hover',mats:{...EM,skin:['#b9c4c9',.4],eye:['#0a0a0a',.3],iris:['#ff4a2a',.3,0,5],lip:['#3a0a14',.4],hair:['#e8e4e0',.5],main:['#2a1a24',.6],plate:['#4a4650',.3,.8],trim:['#c75a3a',.3,.9],cape:['#5a1a22',.8],ash:['#7a6a68',.8],glow:['#ff5a2a',.3,0,3]},zt:(y,a)=>y>1.46&&abs(a)<1?'skin':y>1.54?'skin':abs(a)<.12?'glow':abs(a)<.9&&y>1.28?'plate':'main',za:y=>y>1.4?'plate':y>1.15?'skin':'main',zl:()=>'main',
 head:{type:'face',shell:{k:1.1,off:()=>.03,zone:(x,y,z)=>(y>.5||(z<.05&&y>-.7))?'hair':null}},cape:{w:.22,l:1.35,mat:'cape',edge:'ash',tatter:6,flare:1.2,f:1.4},
 extra(G,P){for(let i=0;i<7;i++){const t=(i-3)*.3;G.path(3,[[Math.sin(t)*.07,1.82,-.02,.014],[Math.sin(t)*.16,1.95,-.05,.011],[Math.sin(t)*.26,2.1-.04*abs(i-3),-.07,.001]],i%2?'trim':'plate',5,4);}for(const s of[1,-1]){G.path(3,[[s*.08,1.78,-.04,.03],[s*.12,1.5,-.08,.035],[s*.14,1.15,-.12,.005]],'hair',6,5,.5);G.box(s>0?4:7,[s*(P.sw+.02),1.5,0],[.08,.04,.08],'plate',[0,0,-s*.4],.5);G.path(s>0?4:7,[[s*(P.sw+.05),1.52,0,.02],[s*(P.sw+.14),1.6,-.03,.014],[s*(P.sw+.2),1.75,-.06,.001]],'trim',5,4);}
  G.grid(24,10,(u,v)=>{const t=u*PI*2,r=.15+.3*v*v+.02*Math.sin(t*9)*v;return[Math.cos(t)*r,1.03-.98*v,Math.sin(t)*r];},(u,v)=>v>.9?'glow':v>.8?'ash':'cape',0,{flut:(u,v)=>v*.4});bracers(G,P,'plate',.95,'trim');}},
azhkar:{P:{sw:.38,hw:.17,arm:2.3,fore:1.4,leg:1.9,chest:1.9,waist:1.7,hip:1.6,neck:2,head:1.0,hand:1.5},H:3.2,bs:7,mats:{...EM,main:['#7d5c36',.95,0,-1],crk:['#ffb020'],skin:['#7d5c36',.95],mask:['#8a683e',.9],plate:['#5c432a',.92],dark:['#33261b',.95],glow:['#ffd23a',.3,0,3],eye:['#ffe98a',.3,0,5],mag:['#ffd23a',.3,0,3]},zt:(y,a)=>back(a)?'plate':'main',za:y=>y<1.1?'plate':'main',zl:y=>y<.5?'plate':'main',head:{type:'mask'},
 extra(G,P){G.box(3,[0,1.75,.03],[.13,.15,.12],'plate',null,.4);G.box(3,[0,1.76,.14],[.09,.018,.03],'eye',null,.4);G.box(3,[0,1.65,.13],[.06,.012,.03],'mag',null,.4);G.box(3,[0,1.92,0],[.09,.05,.08],'plate',null,.3);for(const s of[1,-1]){G.box(s>0?4:7,[s*(P.sw+.05),1.55,0],[.19,.12,.2],'plate',[0,.3,-s*.25],.35);G.box(s>0?4:7,[s*(P.sw+.1),1.7,-.03],[.08,.11,.09],'dark',[0,.5,-s*.4],.3);G.box(s>0?5:8,[s*P.sw,1.02,0],[.15,.14,.15],'plate',[0,.4,0],.35);G.box(s>0?11:14,[s*P.hw,.28,0],[.14,.18,.14],'dark',[0,.3,0],.35);}G.ball(2,[0,1.38,.2],[.07,.08,.05],'mag');for(let i=0;i<6;i++)G.box(2,[.2*Math.sin(i*2.1),1.58-.07*i,-.24],[.08,.12,.07],i%2?'dark':'plate',[-.5,i,0],.35);}},
queen:{P:{sw:.19,arm:.95,leg:.75,chest:1.0,waist:.68,hip:1.1,fem:1,head:1.05,neck:.8,hand:1.3},H:2.1,bs:5,anim:'hover',two:true,mats:{...EM,skin:['#2b5a55',.4],main:['#1b3f44',.35,.3],mask:['#2b6a62',.35],plate:['#7a3aa8',.3,.5],glow:['#4fd8a0',.3,0,1.3],eye:['#b4e84a',.15,.2,.7],wing:['#3f8f86',.25,.2,.1],trim:['#d08aff',.3,.6]},zt:(y,a)=>abs(a)<.15?'glow':y>1.3?'plate':'main',za:y=>y<1.1?'plate':'main',zl:()=>'main',head:{type:'mask',zone:(x,y)=>y>.3?'plate':'mask'},
 extra(G,P){for(const s of[1,-1]){G.ball(3,[s*.055,1.75,.075],[.04,.05,.035],'eye');G.path(3,[[s*.04,1.84,.02,.02],[s*.12,2.0,.0,.014],[s*.2,2.1,.1,.001]],'plate',6,4);G.path(3,[[s*.03,1.62,.08,.014],[s*.04,1.57,.12,.01],[s*.01,1.55,.15,.001]],'trim',5,3);for(let k=0;k<2;k++)G.grid(9,4,(u,v)=>[s*(.06+u*(1.25-k*.35)),1.45-k*.12+u*(.5-k*.75)-v*(.32-.2*u),-.14-.12*u],(u,v)=>v<.2?'plate':'wing',2,{wrap:false,flut:(u,v)=>u*.5});for(let k=0;k<2;k++)G.path(1,[[s*.1,1.18-k*.06,.05,.028],[s*.36,1.28-k*.12,.16,.022],[s*.42,1.0-k*.12,.34,.012],[s*.36,.85-k*.12,.44,.001]],'plate',6,4);}
  G.path(0,[[0,1.02,-.04,.12],[0,.8,-.22,.2],[0,.45,-.4,.19],[0,.15,-.35,.1],[0,.0,-.18,.002]],'plate',12,6);for(let i=0;i<4;i++)G.torus(0,[0,.86-.15*i,-.2-.06*i],.18-.01*abs(i-1),.014,'glow',[-.6+.15*i,0,0],16,5);}},
custodi:{noBody:true,P:{},H:2.2,bs:4,anim:'core',mats:{...EM,main:['#dfe6ee',.25,.5],dark:['#20262e',.4,.7],plate:['#8fa0b2',.3,.8],glow:['#4ab8ff',.3,0,3.5],eye:['#ff4a6a',.3,0,5],trim:['#ffb84a',.3,.8]},
 extra(G){G.ball(3,[0,1.5,0],.36,'dark',null,24,16);G.torus(3,[0,1.5,.0],.37,.03,'glow',[PI/2,0,0],28,6);G.cyl(3,[0,1.5,.33],.17,.2,.1,'main',[PI/2,0,0],14);G.ball(3,[0,1.5,.38],[.11,.11,.05],'eye',null,14,10);for(let i=0;i<6;i++){const t=i/6*PI*2;G.box(3,[Math.cos(t)*.32,1.5+Math.sin(t)*.32,.02],[.12,.05,.16],'main',[0,0,t],.3);}
  for(const[b,R,m]of[[1,.62,'plate'],[2,.8,'main']]){G.torus(b,[0,1.5,0],R,.035,m,b===2?[PI/2.6,0,0]:[.3,0,0],36,6);for(let i=0;i<4;i++){const t=i/4*PI*2;const x=Math.cos(t)*R,z=Math.sin(t)*R;const r=b===2?PI/2.6:.3;G.box(b,[x,1.5-z*Math.sin(r),z*Math.cos(r)],[.08,.08,.08],i%2?'glow':'trim',[r,t,0],.3);}}
  for(const s of[1,-1]){G.box(s>0?4:7,[s*.95,1.4,0],[.05,.3,.16],'main',[0,0,s*.2],.3);G.box(s>0?4:7,[s*.98,1.4,0],[.02,.24,.05],'glow',[0,0,s*.2],.3);}}},
silenci:{P:{sw:.24,arm:.8,fore:1.1,leg:.8,chest:1.05,waist:.7,hip:.85,neck:.8,head:1.1,hand:1.5},H:2.4,bs:5,anim:'hover',mats:{...EM,main:['#05060a',.15,.4,-1],crk:['#a8d0ff'],skin:['#05060a',.15],mask:['#e8edf5',.3],plate:['#11131c',.2,.6],glow:['#cfe6ff',.3,0,3],eye:['#ffffff',.3,0,5],cape:['#0a0c14',.6]},zt:()=>'main',za:()=>'main',zl:()=>'main',head:{type:'mask',zone:(x,y,z)=>z>.1?'mask':'main'},cape:{w:.3,l:1.6,mat:'cape',edge:'plate',tatter:7,flare:1.3,f:1.8},
 extra(G,P){G.box(3,[0,1.75,.1],[.006,.09,.012],'main',null,.5);for(let i=0;i<9;i++){const t=(i/8-.5)*3.4;G.spike(3,[Math.sin(t)*.13,1.78+Math.cos(t)*.13,-.06],.016,.24+.1*(i%2),'plate',[0,0,-t],5);}for(const s of[1,-1])for(let i=0;i<4;i++)G.path(s>0?6:9,[[s*P.sw,.82,-.04+.03*i,.014],[s*(P.sw+.02),.68,-.05+.04*i,.011],[s*P.sw,.52,-.04+.05*i,.001]],'plate',5,4);G.ball(2,[0,1.38,.11],[.03,.05,.02],'glow');}},
// segona campanya: els mateixos caps, canviats per la història (de = escultura de base)
skarn2:{de:'skarn',m:{skin:['#7fa9bd',.12,.15],mask:['#7fa9bd',.12],plate:['#23313d',.2,.8],trim:['#cfefff',.12,.7],dark:['#142029',.35,.4],hair:['#dff4ff',.25],glow:['#8fe0ff',.25,0,3],iris:['#dff8ff',.3,0,4]}},
goliath2:{de:'goliath',m:{main:['#6a6560',.7,.5],plate:['#35322f',.65,.5],dark:['#161412',.7,.4],trim:['#c98a3a',.3,1],mask:['#3a3632',.6,.6],glow:['#ff9a3a',.3,0,3.2],eye:['#ffd08a',.3,0,5]}},
azhkar2:{de:'azhkar',H:2.5,m:{main:['#8f8a78',.75,0,-1],crk:['#5fe0c0'],mask:['#a39c88',.7],plate:['#5d6f68',.7],dark:['#39443f',.8],glow:['#5fe0c0',.3,0,3],mag:['#5fe0c0',.3,0,3],eye:['#d4fff2',.3,0,5]}},
queen2:{de:'queen',m:{skin:['#8a93a6',.25],main:['#39404f',.3,.3],mask:['#c4cddd',.18,.2],plate:['#5b6478',.2,.6],glow:['#d8e6ff',.3,0,2.2],eye:['#ffffff',.2,0,3],wing:['#9fb0cc',.15,.3,.12],trim:['#eef4ff',.15,.6]}},
custodi2:{de:'custodi',m:{main:['#cfc6b8',.4,.4],plate:['#8a7a66',.4,.7],glow:['#ffb04a',.3,0,3.5],eye:['#ffe0a0',.3,0,5],trim:['#ff5a3a',.3,.8]}},
zarvak:zarvak(0),zarvak3:zarvak(4),zarvak6:zarvak(6),
zarvakJove:{...zarvak(0),H:1.25,mats:{...Z,main:['#d9d2c0',.6,.2],plate:['#c9b98a',.3,.7],cape:['#2a5a8a',.85],glow:['#7fd0ff',.3,0,3],iris:['#7fd0ff',.3,0,4]}},
};
// els enemics fan servir el mateix escultor que els herois; lod = densitat de malla (n'hi ha molts alhora)
for(const[id,k]of Object.entries(BOSS_LOOKS))if(k.de){const b=BOSS_LOOKS[k.de],{m,...r}=k;Object.assign(k,b,r,{mats:{...b.mats,...m}});if(!FH[k.de])k.extra=(G,P)=>{b.extra(G,P);FX2[id]?.(G,P);};}
const LOD={espurna:.7,morter:.75,reflex:.75,teixidora:.75,grunt:.72,gunner:.72,runner:.72,flyer:.7,brute:.8,commander:.9,giant:.9};
for(const[L,ids]of[[ENEMY_LOOKS,Object.keys(ENEMY_LOOKS)],[BOSS_LOOKS,Object.keys(BOSS_LOOKS)]])for(const id of ids){const k=L[id],z=/^zarvak/.test(id),f=z?'zarvak':k.de||id;if(!FH[f])continue;const n=id==='zarvak3'?4:id==='zarvak6'?6:0;k.head={build:(G,P)=>FH[f](G,P,n)};k.extra=FX2[id]?(G,P)=>{FO[f](G,P);FX2[id](G,P);}:FO[f];k.lod=LOD[id]||1;}

// màscares i elms: substitueixen les cares descobertes, i el vestit tapa la pell
const NOSK=(f,m)=>f&&((...a)=>{const r=f(...a);return r==='skin'?m:r;});
for(const k in MASKS){const L=HERO_LOOKS[k];if(!L)continue;L.head={build:MASKS[k]};if(!['voltar','ragnor_h','nerea','sylva','ragnor'].includes(k)){for(const z of['zt','za','zl'])L[z]=NOSK(L[z]||(()=>'main'),'dark');L.gloves=1;}}
const SM=(k,m,o={})=>{Object.assign(HERO_LOOKS[k].mats,m);Object.assign(HERO_LOOKS[k],o);};
SM('vertex',{main:['#152536',.5,.15],dark:['#0c1420',.5,.2],mask:['#0fae9f',.28,.6],acc:['#ff5a47',.35,.4],glow:['#58ffe9',.3,0,3],lens:['#d8fffa',.2,0,2.2],sole:['#58ffe9',.4,0,1.6]},{zt:(y,a)=>y>1.5?'dark':'main',za:y=>y<1.22?'dark':'main',zl:y=>y<.6?'dark':'main'});
SM('aegis',{main:['#16302a',.55,.15],dark:['#0b1512',.55,.2],plate:['#23805a',.27,.75],mask:['#23805a',.27,.75],acc:['#c02a2e',.5],glow:['#7dffb8',.3,0,2.8],sole:['#7dffb8',.4,0,1.1]},{zt:(y,a)=>y>1.5?'dark':'main',za:()=>'main',zl:()=>'main'});
SM('solara',{main:['#5a0d22',.42,.15],dark:['#2a0b1c',.45,.2],sole:['#ffc24a',.4,0,1.8]},{zt:(y,a)=>y>1.5?'dark':abs(a)<.5&&y<1.3?'dark':'main',za:()=>'main',zl:()=>'main'});
SM('arcan',{skin:['#c08a66',.55],hair:['#15131c',.6],main:['#262a55',.7],dark:['#1b1c30',.45,.45],cape:['#28336b',.8],sash:['#4c2a78',.75],trim:['#d9a648',.27,1],glow:['#c777ff',.3,0,3.2],strap:['#5a3a26',.7]},{zt:(y,a)=>y>1.5?'dark':abs(a)<.35?'dark':'main',za:y=>y>1.2?'main':'dark',zl:()=>'dark',cape:{w:.27,z:.19,l:1.14,mat:'cape',edge:'trim',y:1.5,flare:.75,f:1.2}});
SM('vertex',{skin:['#d9a27c',.55],hair:['#2a1a14',.6]});
SM('ragnor',{main:['#33251d',.85,0,-1],skin:['#6f685c',.8],rock:['#6a6253',.9],moss:['#56782a',1],dark:['#2a201a',.9],mag:['#ff8a1c',.4,0,3.4],glow:['#ff9a2a',.3,0,3],crk:['#ff8a1a'],eyeg:['#ffc05a',.3,0,4],mask:['#8b8373',.8]},{zt:()=>'main',za:()=>'main',zl:()=>'main',noHands:true,P:{sw:.35,hw:.15,arm:1.75,fore:1.1,leg:1.4,chest:1.6,waist:1.35,hip:1.35,neck:1.7,head:.98,hand:1.3}});
HERO_LOOKS.ragnor.suits[0].name='Colós ancestral';Object.assign(HERO_LOOKS.ragnor.suits[1].m,{moss:['#eaf6ff',.9]});Object.assign(HERO_LOOKS.ragnor.suits[2].m,{rock:['#3f8a68',.35,.1],moss:['#d8b04a',.5,.6]});
SM('ragnor_h',{rock:['#6a6253',.9],moss:['#56782a',1],mag:['#ff8a1c',.4,0,3.4]});
// tercera fornada i arquer nou
Object.assign(HERO_LOOKS,LOOKS3);HERO_LOOKS.helion.head={build:MASKS.helion};Object.assign(HERO_LOOKS.hawker.mats,HAWK.mats);HERO_LOOKS.hawker.extra=HAWK.extra;HERO_LOOKS.hawker.weapon=HAWK.weapon;Object.assign(HERO_LOOKS.hawker,{zt:()=>'main',za:()=>'main',zl:()=>'main'});
// Vèrtex: vestit d'acròbata llis, visera en V, cabell al vent i cos àgil
{const W=.5,V=HERO_LOOKS.vertex;Object.assign(V.mats,{main:['#12a899',W],dark:['#171b30',.55],acc:['#ff6a4a',.4,0,.5],rim:['#07090d',.35],lens:['#ff7a55',.18,.2,1.3],hair:['#3a2030',.6],root:['#24131e',.8],emb:['#ff7a55',.3,.2,.9],glow:['#58ffe9',.3,0,2.4]});
Object.assign(V,{extra:(G,P)=>OUT.vertex(G,P),back:undefined,cape:undefined,lk:1.13,nk:.034,P:{...V.P,sw:.178,arm:.84,leg:.93,chest:.9,waist:.8,hip:.9,head:1.04,neck:.86},
 zt:(y,a)=>{const q=Math.abs(a);return y>1.36||q<.52+.62*Math.max(0,Math.min(1,(y-1)/.36))**.8?'main':'dark';},za:y=>y>1.266?'main':y>1.096?'dark':'main',zl:y=>y>.44?'dark':'main'});
V.suits=[{name:'Turquesa i nit'},{name:'Sigil urbà',m:{main:['#23262f',W],dark:['#0e1015',.55],acc:['#7c5cff',.4,0,.8],emb:['#9a7cff',.3,0,1.6],lens:['#9a7cff',.18,.2,1.4],hair:['#c9c4e6',.6]}},{name:'Festa major',m:{main:['#f2b21e',W],dark:['#8a1c3a',.55],emb:['#8a1c3a',.35,.2],lens:['#c81e50',.18,.2,1],hair:['#5a2a18',.6]}},...(V.suits.slice(3)||[])];}
