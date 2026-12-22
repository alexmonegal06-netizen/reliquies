// Nou mons. Cada `build(W,r,v)` omple geometria, col·lisions, objectes i punts d'interès (W.pts: 0=inici … 7).
import * as THREE from 'three';
import {buildOpen} from './open.js';
import {fbm,smooth,clamp,TAU,V} from '../core/util.js';
const PTS=[[0,-88],[-40,-58],[38,-36],[-46,-4],[0,0],[46,26],[-32,54],[8,82]];
const goodies=(W,n=10)=>{W.scatter(n,5,(x,z)=>W.prop('barrel',x,z,W.ground(x,z,30)));W.scatter(n*.7|0,4,(x,z)=>W.prop('crate',x,z,W.ground(x,z,30)));W.scatter(5,6,(x,z)=>W.prop('node',x,z,W.ground(x,z,30)));};
const flat=(W,h,rad=16,lvl)=>(x,z)=>{let y=h(x,z);for(const p of W.pts){const d=Math.hypot(x-p.x,z-p.z),a=p.x===0&&p.z===0?rad*1.7:rad;if(d<a*1.6){const t=1-smooth((d-a)/(a*.6));y=y+((lvl??0)-y)*t;}}return y;};
const crystals=(W,n,c='#7fe6ff',s=1)=>W.scatter(n,7,(x,z,r)=>W.crystal(x,W.height(x,z),z,(1+r()*1.6)*s,(3+r()*7)*s,c));
const pebbles=(W,n,c)=>{W.peb=[n,c];};
// edificis de Nova Àgora: botigues, terrats i torres
const cityKit=(W,r,cry)=>{
  const cols=cry?['#8fa6b0','#a9bcc4','#7b919c']:['#8d99a8','#b0a493','#6f7f94','#9a8fa6','#c2b8a8','#5d6d80'],neon=['#ff3d7f','#2ee6ff','#ffb02e','#9b5cff','#4dff9a'];
  const shop=(x,z,w,d,rd)=>{const s=neon[r()*5|0],a=['#7a2f2a','#2a4a6a','#2f5a44','#6a5a2a','#3a3444'][r()*5|0];if(rd)return;for(const q of[1,-1]){W.box(x,.2,z+q*(d/2+.06),w*.9,3.1,.14,'glass',cry?'#39505a':'#26303c',{solid:false});W.box(x,3.35,z+q*(d/2+.1),w*.94,.5,.2,'smooth',a,{solid:false});W.box(x,2.95,z+q*(d/2+.75),w*.88,.09,1.4,'smooth',a,{solid:false,rx:q*.24});if(!cry&&r()<.8)W.box(x+(r()-.5)*w*.4,3.48,z+q*(d/2+.22),w*.32,.24,.06,'glow',s,{solid:false});W.box(x+q*(w/2+.06),.2,z,.14,3.1,d*.9,'glass',cry?'#39505a':'#26303c',{solid:false});W.box(x+q*(w/2+.1),3.35,z,.2,.5,d*.94,'smooth',a,{solid:false});}};
  const roof=(x,y,z,w,d)=>{if(w<3)return;for(let i=0;i<2;i++)W.box(x+(r()-.5)*w*.6,y,z+(r()-.5)*d*.6,1.2+r()*1.4,.9+r()*.8,1.2+r()*1.2,'panel','#7a828c',{solid:false});if(r()<.35&&w>6){const q=x+(r()-.5)*w*.4,t=z+(r()-.5)*d*.4;W.cyl(q,y+1.2,t,1.2,1.2,2.2,'bark','#7a5a42',{seg:10,solid:false});W.cyl(q,y+3.4,t,.05,1.35,.9,'panel','#5a5f66',{seg:10,solid:false});for(let k=0;k<4;k++)W.box(q+(k%2?.8:-.8),y,t+(k<2?.8:-.8),.14,1.3,.14,'panel','#4a4f56',{solid:false});}};
  const tower=(x,z,w,d,h,solid=true)=>{const c=cols[r()*cols.length|0],k=r(),mat='facade';let y=.2,ww=w,dd=d;
    if(k<.2){const R=Math.min(w,d)/2;W.cyl(x,y,z,R*.9,R,h,mat,c,{seg:18,solid});W.cyl(x,y+h,z,R*.55,R*.9,3,'panel','#59616d',{solid:false});if(!cry)W.cyl(x,y+h*.6,z,R*1.03,R*1.03,.5,'glow',neon[r()*5|0],{seg:18,solid:false});if(solid)shop(x,z,w,d,1);return y+h;}
    const n=k<.65?3:1+(r()*2|0);for(let i=0;i<n;i++){const hh=h*(i?.5:1)/(i?i:1)*(n>1?.7:1);W.box(x,y,z,ww,hh,dd,mat,c,{solid});W.box(x,y+hh,z,ww+.5,.7,dd+.5,'panel','#868d99',{solid});if(!cry&&r()<.6){const s=neon[r()*5|0];W.box(x,y+hh+.1,z+dd/2+.3,ww*.9,.22,.12,'glow',s,{solid:false});W.box(x,y+hh+.1,z-dd/2-.3,ww*.9,.22,.12,'glow',s,{solid:false});}if(!i&&solid)shop(x,z,ww,dd);y+=hh+.7;if(i===n-1&&solid)roof(x,y,z,ww,dd);ww*=.68;dd*=.68;}
    if(r()<.6)W.cyl(x,y,z,.08,.2,6+r()*8,'panel','#8a929c',{solid:false,seg:5});if(solid&&r()<.5)W.box(x+w*.35,.2,z,1.6,h*.35,.4,'glow',cry?'#274550':neon[r()*5|0],{solid:false,uv:0});return y;};
  return{tower,cols,neon};};
export const LEVELS={
mon:{name:'La Confluència',desc:'Sis mons en un',build(W,r,v){buildOpen(W,r,v,cityKit(W,r,false));}},
ciutat:{name:'Nova Àgora',desc:'La gran ciutat vertical',build(W,r,v){
  const cry=v==='vidre',night=v!=='dia';W.tall=true;W.flat=true;W.wet=cry?.35:night?1:.12;W.R=122;W.night=cry?.05:night?.75:.12;W.points([[18,-90],[-18,-54],[54,-54],[-54,-18],[0,0],[54,18],[-54,54],[18,90]]);
  W.terrain((x,z)=>0,(x,z)=>cry?'#5c7580':night?'#4a4d58':'#6a6c72','asphalt',{ext:60});
  const{tower,cols,neon}=cityKit(W,r,cry);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*36,z=j*36;if(!i&&!j)continue;if(Math.hypot(x,z)>132)continue;W.box(x,0,z,24,.2,24,'brick',cry?'#8fa7b0':'#777b84');
    if(r()<.13){for(let k=0;k<5;k++){const a=k*1.26;W.tree(x+Math.cos(a)*7,z+Math.sin(a)*7,.9+r()*.4,cry?'#8fd6e6':'#3f7a45');}W.cyl(x,.2,z,2.6,3,.7,'brick','#8d8f98');W.cyl(x,.9,z,.2,.8,2.4,'gold','#b98a3c');continue;}
    const m=r();if(m<.45)tower(x,z,19,19,24+r()*34);else if(m<.75){tower(x-5.5,z,9,19,14+r()*24);tower(x+5.5,z,9,19,20+r()*30);}else for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])tower(x+a*5.4,z+b*5.4,8.8,8.8,10+r()*22);}
  for(let k=0;k<54;k++){const a=k/54*TAU,q=150+r()*50;const c=r()<.5?22:30;W.box(Math.cos(a)*q,-1,Math.sin(a)*q,c,40+r()*90,c,'facade',cols[r()*cols.length|0],{solid:false});}
  // plaça central: anell i obelisc
  W.cyl(0,-.1,0,16,16.4,.13,'brick',cry?'#a7c0c9':'#8b8894',{seg:40,solid:false});W.geo(new THREE.TorusGeometry(15,.12,6,48).rotateX(Math.PI/2),W.T(0,.03,0),'glow',cry?'#3a90a8':'#2ee6ff');
  for(let k=0;k<4;k++){const a=k*TAU/4+TAU/8;W.cyl(Math.cos(a)*20,0,Math.sin(a)*20,.5,.8,9,'gold','#c79a4a',{seg:8});W.geo(new THREE.IcosahedronGeometry(1,1),W.T(Math.cos(a)*20,10,Math.sin(a)*20),'glow',cry?'#3a90a8':'#ffcf6a');}
  // passarel·les elevades
  for(const[x,z,ry]of[[36,0,0],[-36,36,0],[0,-72,1]])W.box(x+(ry?18:0),15,z+(ry?0:18),ry?14:3.4,.5,ry?3.4:14,'panel','#6d7684');
  for(let i=-3;i<3;i++)for(let j=-3;j<=3;j++){for(let k=-1;k<=1;k++){W.box(i*36+18,.02,j*36+k*7,.22,.03,3,'smooth','#c9ccd2',{solid:false});W.box(j*36+k*7,.02,i*36+18,3,.03,.22,'smooth','#c9ccd2',{solid:false});}
    W.cyl(i*36+11.6,0,j*36+11.4,.07,.12,5.5,'panel','#3c424c',{seg:6,solid:false});W.box(i*36+12.4,5.4,j*36+11.4,1.7,.14,.3,'glow',cry?'#23414b':'#ffe3b0',{solid:false});}
  W.scatter(30,6,(x,z,r)=>{const i=Math.round(x/36),j=Math.round(z/36);const cx=r()<.5;const px=cx?i*36+18+(r()<.5?3.6:-3.6):x,pz=cx?z:j*36+18+(r()<.5?3.6:-3.6);if(Math.abs(cx?0:px-i*36)>12&&!cx)return;const c=['#c8412f','#d8d9dd','#2f5fa8','#e0a52f','#30343c'][r()*5|0];const s=cx?[1.9,4.3]:[4.3,1.9];if(!W.far(px,pz,8))return;W.box(px,.25,pz,s[0],.75,s[1],'smooth',c);W.box(px,1,pz,s[0]*(cx?.86:.5),.6,s[1]*(cx?.5:.86),'glass','#1a2230');});
  for(const[x,z]of[[18,-18],[-18,54],[54,54],[-54,-54]])W.pads.push({x,z:z+6,p:26});
  goodies(W,14);if(cry){W.cryE='#1c7fa0';crystals(W,42,'#8cecff',1.25);}
  W.sky(cry?{top:'#0d2a3a',mid:'#3f7f93',hor:'#b7dfe6',low:'#54727c',sunc:'#dff6ff',sun:[.4,.5,.6],stars:.4,cloud:.7,si:2.2,env:.9,fn:30,ff:210,hg:'#4b6a75',hi:1.2,amb:{n:14,c:'#bff2ff',vy:-.8,s:.12}}
   :v==='dia'?{top:'#1f5fae',mid:'#5fa5e0',hor:'#ffd9ae',low:'#8a8a8a',sunc:'#ffe2b0',sun:[-.5,.55,.45],cloud:.8,si:3.4,env:.8,fn:60,ff:320,hs:'#c2cbdc',hg:'#8b7f75',hi:1.25}
   :{top:'#080a22',mid:'#2a1c55',hor:'#e0674f',low:'#241a30',sunc:'#ff9a5a',sun:[-.6,.16,.7],pl:[[[.5,.5,-.85,.13],'#f4f6ff','#aebbe6']],stars:.8,neb:.4,neb1:'#4a2a80',neb2:'#803a5a',cloud:.45,si:2.5,sunl:'#ffb488',env:.75,fog:'#6a3a55',fn:45,ff:270,hs:'#a79be6',hg:'#6e4a54',hi:2.5});}},
base:{name:'Base Prometeu',desc:'Recerca d’energia a la glacera',build(W,r,v){
  const ru=v==='ruina';W.top={rock:[ru?'#8d9aa8':'#f4f9ff',.75],panel:[ru?'#77808a':'#eef5fc',.5]};W.points(PTS);W.night=1.4;const H=flat(W,(x,z)=>{const d=Math.hypot(x,z);return 5*(fbm(x*.03+4,z*.03,2,4)-.45)+Math.max(0,d-96)**1.35*.35;},19);
  W.terrain((x,z)=>Math.max(H(x,z),0),(x,z,y)=>y<.12?(ru?'#4b5058':'#69727c'):ru?'#8d9aa8':'#dfeaf4','rock');
  const c1=ru?'#5a5450':'#aeb9c4',c2='#c75a24';
  for(const p of W.pts){W.cyl(p.x,-.1,p.z,p.x||p.z?13:25,p.x||p.z?13.5:25.5,.3,'panel',ru?'#4d5158':'#7d8894',{seg:p.x||p.z?8:12,solid:false});}
  W.height=(b=>(x,z)=>{let y=b(x,z);for(const p of W.pts)if(Math.hypot(x-p.x,z-p.z)<(p.x||p.z?13:25))y=Math.max(y,.2);return y;})(W.height);
  W.scatter(17,17,(x,z,r,k)=>{const y=W.height(x,z)-1;const ry=(r()*4|0)*Math.PI/2;if(k%3===0){W.box(x,y,z,15,9,11,'panel',c1,{ry});W.box(x,y+9,z,13,1.4,9,'panel','#59636e',{ry});W.box(x,y+5.4,z,15.3,.35,11.3,'glow',ru?'#4a1408':c2,{ry,solid:false});}
    else if(k%3===1){W.cyl(x,y,z,4.5,5,10,'panel',c1,{seg:20});W.geo(new THREE.SphereGeometry(4.5,18,8,0,TAU,0,Math.PI/2),W.T(x,y+10,z,1,.6,1),'glass','#6f8ba6');W.cyl(x,y+4,z,4.92,4.92,.4,'glow',ru?'#4a1408':'#3ad0ff',{seg:20,solid:false});}
    else{for(let i=0;i<3;i++)W.cyl(x+i*3.4-3.4,y,z,1.3,1.3,7,'panel','#8d99a6',{seg:12});W.box(x,y+6.4,z,10,.6,1.2,'panel','#59636e',{solid:false});}});
  // reactor
  for(let i=0;i<6;i++){const a=i/6*TAU+.52;W.box(Math.cos(a)*27,0,Math.sin(a)*27,2.4,13,2.4,'panel',c1,{ry:-a});W.box(Math.cos(a)*25.6,2,Math.sin(a)*25.6,.3,9,.5,'glow',ru?'#ff3a1f':'#3ad0ff',{ry:-a,solid:false});}
  W.geo(new THREE.TorusGeometry(27,1,8,40).rotateX(Math.PI/2),W.T(0,13.5,0),'panel','#6c7682',5);W.geo(new THREE.TorusGeometry(27,.35,6,40).rotateX(Math.PI/2),W.T(0,12.3,0),'glow',ru?'#ff3a1f':'#3ad0ff');
  for(let i=0;i<9;i++){const a=i/9*TAU+.3;W.cyl(Math.cos(a)*106,W.height(Math.cos(a)*106,Math.sin(a)*106)-1,Math.sin(a)*106,.5,1.2,22,'panel','#8d99a6',{seg:6});W.geo(new THREE.IcosahedronGeometry(.8,1),W.T(Math.cos(a)*106,W.height(Math.cos(a)*106,Math.sin(a)*106)+21.5,Math.sin(a)*106),'glow','#ff4a3a');}
  for(let i=0;i<26;i++){const a=i/26*TAU,q=160+r()*50;W.rock(Math.cos(a)*q,Math.sin(a)*q,26+r()*26,ru?'#737f8d':'#cbd9e6',{solid:false,sy:1.4,y:0});}
  W.scatter(16,9,(x,z,r)=>W.rock(x,z,1.5+r()*2.5,ru?'#7d8894':'#d4e2ee'));if(ru)W.scatter(16,9,(x,z,r)=>W.box(x,W.height(x,z)-1,z,1+r()*2,3+r()*5,.5,'panel','#4a4440',{rz:.3*(r()-.5),ry:0}));
  W.pads.push({x:-16,z:-30,p:24},{x:22,z:14,p:24});goodies(W,14);
  W.sky(ru?{top:'#141821',mid:'#4a4652',hor:'#c77a54',low:'#5a4a48',sunc:'#ff9a6a',sun:[.6,.25,.4],cloud:.9,si:2.2,env:.7,fn:30,ff:200,hi:1.3,hs:'#8a8fa8',hg:'#4a3c38',amb:{n:16,c:'#ffb48a',vy:.6,s:.12}}
   :{top:'#0a2350',mid:'#3f7fc0',hor:'#cfe6f5',low:'#a9bccc',sunc:'#fff1d8',sun:[.5,.4,.55],cloud:.6,stars:.15,si:2.1,env:.42,fog:'#8fb4d4',fn:70,ff:460,hi:.5,hg:'#7f93a8',amb:{n:22,c:'#ffffff',vy:-1.6,s:.13,wx:1.5},pl:[[[-.6,.42,.7,.1],'#cfd9e6','#8fa0b6']]});}},
regne:{name:'Regne d’Eldravar',desc:'La vall de les campanes d’or',build(W,r,v){
  const old=v==='passat';W.points(PTS);W.wat=['#4fc7d9','#12506e'];W.cover={c1:old?'#4f8a2c':'#4c7a30',c2:old?'#b4dc68':'#a6c456',h:.52,fl:['#ffffff','#ffd84a','#c87aff']};W.top={rock:['#5a8a3e',.8],brick:['#6a8a4a',.35]};const H=flat(W,(x,z)=>{const d=Math.hypot(x,z);return 11*(fbm(x*.022+9,z*.022+2,4,4)-.42)+Math.max(0,d-98)*.55;},16);
  W.terrain(H,(x,z,y)=>y<-1.6?'#8c7d58':y>6?'#8a8f80':old?'#7fb84a':'#5f9a48','grass');W.liquid(-2.3,'water');
  const st=old?'#efe6d2':'#cfc7b6',roof=old?'#d9a02f':'#b8862c';
  const tower=(x,z,R,h,s=1)=>{const y=W.height(x,z)-2;W.cyl(x,y,z,R,R*1.12,h,'brick',st,{seg:14});W.cyl(x,y+h,z,R*1.28,R*1.1,1.2,'brick',st,{seg:14,solid:false});W.cyl(x,y+h+1.2,z,.05,R*1.35,R*3.2,'gold',roof,{seg:14,solid:false});W.cyl(x,y+h*.55,z,R*1.09,R*1.1,.5,'gold',roof,{seg:14,solid:false});for(let i=0;i<4;i++){const a=i*TAU/4+.4;W.box(x+Math.cos(a)*R*1.03,y+h*.7,z+Math.sin(a)*R*1.03,.3,2,.9,'glow','#ffd68a',{ry:-a,solid:false});}};
  // castell al nord
  for(let i=-3;i<=3;i++){const x=i*17;tower(x+(i?0:17*.0),104,3.4,i===0?34:22-Math.abs(i)*2);if(i<3)W.box(x+8.5,W.height(x+8.5,104)-2,104,13,14,3,'brick',st);}
  W.box(0,W.height(0,126)-4,126,34,40,22,'brick',st,{solid:false});for(const[x,h]of[[-17,54],[17,54],[0,68]]){W.cyl(x,0,126,5,5.6,h,'brick',st,{solid:false});W.cyl(x,h,126,.05,7,17,'gold',roof,{solid:false});}
  for(let i=0;i<8;i++){const a=i/8*TAU+.39;W.cyl(Math.cos(a)*29,-.5,Math.sin(a)*29,.9,1.1,11,'brick',st,{seg:10});W.box(Math.cos(a)*29,10.5,Math.sin(a)*29,3,.9,3,'gold',roof,{solid:false,ry:-a});}W.cyl(0,-.3,0,24,24.5,.36,'brick',st,{seg:36,solid:false});W.geo(new THREE.TorusGeometry(20,.14,6,48).rotateX(Math.PI/2),W.T(0,.08,0),'gold',roof);
  W.scatter(6,17,(x,z,r)=>tower(x,z,2.2+r(),11+r()*9),30);W.scatter(5,15,(x,z,r)=>W.arch(x,z,6+r()*3,1.1,'brick',st,r()*3));
  W.scatter(44,10,(x,z,r)=>{if(W.height(x,z)>-1.6)W.tree(x,z,.9+r()*1.1,old?'#8fc24a':r()<.3?'#d8963a':'#4c8a3f');});W.scatter(22,8,(x,z,r)=>W.rock(x,z,1+r()*2.6,'#8f9088'));
  for(let i=0;i<7;i++){const a=i*.9+.4,q=60+i*14,y=34+(i%3)*12,s=7+r()*6;W.rock(Math.cos(a)*q,Math.sin(a)*q,s,'#7a7466',{y:y,solid:false,sy:1.2});W.geo(new THREE.CylinderGeometry(s*.8,s*.7,1.4,12),W.T(Math.cos(a)*q,y+s*.35,Math.sin(a)*q),'grass','#6aa84a',5);W.box(Math.cos(a)*q,y-20,Math.sin(a)*q,.7,20,.3,'glow','#9fd6e6',{solid:false});}
  if(!old)W.scatter(8,12,(x,z,r)=>W.rock(x,z,1.4+r()*2,'#2a2226'));W.pads.push({x:18,z:-14,p:26},{x:-24,z:28,p:26});goodies(W,12);
  W.sky(old?{top:'#1d57b0',mid:'#69b4ee',hor:'#fff0c8',low:'#a8b8a0',sunc:'#fff2c8',sun:[.4,.6,-.5],cloud:.9,si:3.5,env:.8,fn:60,ff:300,hi:1.1,hg:'#6a7a4a',ring:1,pl:[[[.6,.45,.6,.16],'#f0dcc0','#c8a88a']],amb:{n:10,c:'#fff3b0',vy:.4,s:.12}}
   :{top:'#1a1c50',mid:'#5a5cb0',hor:'#ffc48a',low:'#6a6a72',sunc:'#ffc98a',sun:[.5,.28,.6],cloud:.6,stars:.4,neb:.35,neb1:'#2a7a70',neb2:'#5a3a90',si:3.4,env:.9,fn:55,ff:430,hi:1.3,hg:'#4a5238',ring:1,pl:[[[-.55,.5,.6,.17],'#e8d2c0','#b08a9a'],[[.7,.3,.3,.05],'#c8e0f0','#90a8c0']],amb:{n:12,c:'#ffd98a',vy:.5,s:.13}});}},
desert:{name:'Dunes de Khesh',desc:'El mar de sorra i ossos',build(W,r,v){
  const old=v==='passat';W.points(PTS);W.cover={c1:old?'#5f7a34':'#8a6a34',c2:old?'#b8c860':'#e0c070',h:old?.6:.42,n:old?2600:700};pebbles(W,old?60:110,old?'#c8a878':'#b07a4a');const H=flat(W,(x,z)=>{const d=Math.hypot(x,z);const q=fbm(x*.02+z*.008,z*.02,8,3);return 15*Math.pow(1-Math.abs(q-.45)*2,2)-7+Math.max(0,d-100)*.3;},15);
  W.terrain(H,(x,z,y)=>old?(y<-2?'#7fa35a':'#e0b872'):'#dba565','sand');if(old){W.wat=['#4ac0c0','#14606a'];W.liquid(-4.6,'water');}
  const st=old?'#e8c894':'#b98a5a';
  W.scatter(12,16,(x,z,r)=>{const h=old?16:7+r()*11,y=W.height(x,z)-2;W.box(x,y,z,3,h,3,'brick',st);W.box(x,y+h,z,3.8,1,3.8,'brick',st,{solid:false});if(old||r()<.3)W.box(x,y+h*.4,z+1.55,1.4,h*.4,.12,'glow','#ffb84a',{solid:false});});
  W.scatter(5,18,(x,z,r)=>{const y=W.height(x,z)-1;for(let i=0;i<4;i++)W.box(x,y+i*2.6,z,17-i*4,2.6,17-i*4,'brick',st);W.geo(new THREE.OctahedronGeometry(1.3),W.T(x,y+13,z),'glow','#ffc94a');});
  if(!old)for(const[x,z,ry]of[[-14,-62,.4],[58,-6,1.2],[-60,34,-.3]])for(let i=0;i<6;i++){const s=1-Math.abs(i-2.5)*.12,px=x+Math.sin(ry)*i*5,pz=z+Math.cos(ry)*i*5;W.arch(px,pz,7*s,.55*s,'smooth','#e8dcc4',ry);}
  W.scatter(7,15,(x,z,r)=>W.arch(x,z,8+r()*6,2+r()*1.4,'rock',old?'#c88a5a':'#a8623c',r()*3));W.scatter(34,9,(x,z,r)=>W.rock(x,z,1.2+r()*4,old?'#c08a5a':'#a5653f',{sy:.8+r()*1.2}));
  for(let i=0;i<20;i++){const a=i/20*TAU,q=165+r()*45,s=20+r()*22;W.box(Math.cos(a)*q,-6,Math.sin(a)*q,s,24+r()*36,s,'rock',old?'#c98f60':'#9c5a3a',{solid:false,ry:r()*3});}
  if(old)W.scatter(26,8,(x,z,r)=>W.tree(x,z,.8+r()*.6,'#5a9a3f','#8a6238'));W.cyl(0,-.3,0,23,23.5,.34,'brick',st,{seg:32,solid:false});for(let i=0;i<8;i++){const a=i/8*TAU;W.box(Math.cos(a)*28,-1,Math.sin(a)*28,2.4,old?13:5+r()*8,2.4,'brick',st,{ry:-a});}
  W.pads.push({x:-20,z:-28,p:26},{x:26,z:46,p:26});goodies(W,12);
  W.sky(old?{top:'#1a4f94',mid:'#58a8d8',hor:'#ffe6b0',low:'#c0a070',sunc:'#fff0c0',sun:[-.4,.6,.5],cloud:.5,si:3.6,env:.75,fn:60,ff:300,hi:1.0,hg:'#8a6a3a',pl:[[[.5,.4,.7,.07],'#f0e0d0','#c0a090']]}
   :{top:'#3a4f8a',mid:'#c78a6a',hor:'#ffc878',low:'#b07a48',sunc:'#ffd890',sun:[.5,.34,.6],cloud:.25,si:3.6,env:.7,fn:50,ff:380,hi:1.1,hg:'#8a5a34',pl:[[[-.5,.4,.7,.14],'#d89a70','#a05a48'],[[-.25,.6,.7,.045],'#f0d8c0','#c0a088']],amb:{n:18,c:'#ffd8a0',vy:.1,s:.11,wx:5,y1:5}});}},
alien:{name:'Thalyx',desc:'La selva que respira llum',build(W,r,v){
  const cry=v==='vidre';W.points(PTS);W.cover=v==='vidre'?{c1:'#3a6a78',c2:'#a8e6f4',h:.5,glow:.15}:{c1:'#1f4468',c2:'#48c0c0',h:.58,glow:.6,fl:['#ff7ad8','#5affd0','#ffd05a']};W.top={rock:['#3a7a8a',.6]};W.wat=cry?['#9fe8f5','#3a7f95']:['#3affc0','#0b3a5a'];const H=flat(W,(x,z)=>{const d=Math.hypot(x,z);return 10*(fbm(x*.03+1,z*.03+7,6,4)-.45)+Math.max(0,d-100)*.5;},15);
  W.terrain(H,(x,z,y)=>cry?'#6f9aa8':y>3?'#5a4a86':y<-1.2?'#2a5a68':'#33507a','grass');W.liquid(-2.4,'water');
  const c=[['#7a3ac0','#5affd0'],['#c03a8a','#ffd05a'],['#2a8ab0','#ff7ad8']];
  W.scatter(36,11,(x,z,r)=>{const k=c[r()*3|0];W.mushroom(x,z,4+r()*11,cry?'#a8c8d4':k[0],cry?'#7ae0ff':k[1]);});
  W.scatter(16,12,(x,z,r)=>{const y=W.height(x,z)-1,h=9+r()*13,a=r()*6;const pts=[];for(let i=0;i<=5;i++){const t=i/5;pts.push(V(Math.cos(a+t*3)*t*t*3,h*t,Math.sin(a+t*3)*t*t*3));}W.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.55,6),W.T(x,y,z),'bark',cry?'#8aa8b4':'#4a2a6a');W.col({x,z,r:.8,y0:y,y1:y+h*.8});W.geo(new THREE.IcosahedronGeometry(.9,1),W.T(x+pts[5].x,y+h,z+pts[5].z),'glow',cry?'#5ab8d0':c[r()*3|0][1]);});
  W.scatter(16,10,(x,z,r)=>W.crystal(x,W.height(x,z),z,.8+r(),2.5+r()*4,cry?'#8cecff':'#b07aff'));W.scatter(16,9,(x,z,r)=>W.rock(x,z,1+r()*3,cry?'#7f9aa5':'#3a3560'));
  for(let i=0;i<22;i++){const a=i/22*TAU,q=155+r()*45;W.rock(Math.cos(a)*q,Math.sin(a)*q,18+r()*20,cry?'#6a8a98':'#3d2f70',{solid:false,sy:1.7,y:0});}
  W.cyl(0,-.3,0,22,23,.36,'rock',cry?'#8fb0bc':'#4a3a80',{seg:9,solid:false});for(let i=0;i<7;i++){const a=i/7*TAU+.2;W.crystal(Math.cos(a)*29,0,Math.sin(a)*29,2,9+r()*5,cry?'#8cecff':'#7affc8');}
  for(const[x,z]of[[-18,-30],[24,10],[-14,36]])W.pads.push({x,z,p:27});goodies(W,12);if(cry)crystals(W,22);
  W.sky(cry?{top:'#0d2436',mid:'#3f7a90',hor:'#a8dce6',low:'#54727c',sunc:'#dff6ff',sun:[.4,.4,.6],stars:.5,neb:.3,neb1:'#3a90a8',neb2:'#8ad0e0',si:2.2,env:.9,fn:28,ff:200,hi:1.2,hg:'#4b6a75',pl:[[[-.5,.45,.7,.2],'#a8d8e6','#6a9fb0']],amb:{n:14,c:'#bff2ff',vy:-.7,s:.12}}
   :{top:'#0a0830',mid:'#3a1a70',hor:'#2ab0a8',low:'#1a3a50',sunc:'#a8ffe8',sun:[-.4,.45,.6],stars:1,neb:.8,neb1:'#8a3ac0',neb2:'#2a9aa0',si:2.2,sunl:'#c8e8ff',env:.85,fog:'#2a6a80',fn:30,ff:220,hi:1.7,hs:'#7a8ae0',hg:'#3a2a60',ring:1,pl:[[[.5,.45,.7,.24],'#ff9ac8','#8a4ab0'],[[-.7,.35,.4,.07],'#8affe0','#3a90a0']],amb:{n:24,c:'#7affd8',vy:.5,s:.17,y1:9}});}},
estacio:{name:'Òrbita-7',desc:'Estació al llindar del forat negre',build(W,r,v){
  const br=v==='crisi';W.R=96;W.points([[0,-78],[-38,-50],[38,-34],[-44,0],[0,0],[44,24],[-30,50],[0,74]]);W.night=1.6;
  W.terrain((x,z)=>Math.hypot(x,z)>98?-60:0,(x,z)=>br?'#5a5f68':'#8d98a6','panel',{ext:8,uv:9});
  const c='#aab6c4',gl=br?'#ff4a2a':'#4ac8ff';
  for(let i=0;i<40;i++){const a=i/40*TAU;W.box(Math.cos(a)*97,-1,Math.sin(a)*97,1.2,4.4,15.4,'panel',c,{ry:-a});W.box(Math.cos(a)*96.2,2.6,Math.sin(a)*96.2,.2,.3,15,'glow',gl,{ry:-a,solid:false});}
  for(let i=0;i<10;i++){const a=i/10*TAU;W.geo(new THREE.TorusGeometry(97,1.1,6,14,Math.PI*.32),W.T(0,0,0,1,1,1,a),'panel',c,5);}
  W.scatter(20,12,(x,z,r,k)=>{const ry=(r()*2|0)*Math.PI/2;if(k%4===0){W.cyl(x,0,z,3,3.4,12,'panel',c,{seg:12});W.cyl(x,3,z,3.45,3.45,.5,'glow',gl,{seg:12,solid:false});W.cyl(x,8,z,3.25,3.25,.5,'glow',gl,{seg:12,solid:false});}else if(k%4===1){W.box(x,0,z,9,5,6,'panel','#c8d2dc',{ry});W.box(x,2.2,z,9.1,.8,6.1,'glass','#1a2a3a',{ry,solid:false});W.box(x,5,z,7,.3,4,'glow',gl,{ry,solid:false});}else if(k%4===2){for(let i=0;i<3;i++)W.box(x,i*2.1,z,3-.2*i,2,5-.3*i,'panel',['#d0702a','#6a7684','#c8d2dc'][i],{ry});}else{W.box(x,0,z,1.4,9,8,'panel',c,{ry});W.box(x,1.4,z,1.6,6,5,'glow',br?'#401008':'#123a50',{ry,solid:false});}});
  W.cyl(0,-.2,0,21,21.4,.28,'panel','#d0dae4',{seg:32,solid:false});W.geo(new THREE.TorusGeometry(19,.16,6,48).rotateX(Math.PI/2),W.T(0,.12,0),'glow',gl);for(let i=0;i<6;i++){const a=i/6*TAU+.5;W.cyl(Math.cos(a)*26,0,Math.sin(a)*26,1.2,1.6,15,'panel',c,{seg:8});W.cyl(Math.cos(a)*26,15,Math.sin(a)*26,.4,1.1,3,'glow',gl,{seg:8,solid:false});}
  for(let i=0;i<6;i++){const a=i/6*TAU;for(let k=0;k<3;k++)W.box(Math.cos(a)*(135+k*24),-4,Math.sin(a)*(135+k*24),20,.4,30,'glass','#1b3f8a',{ry:-a,solid:false});W.box(Math.cos(a)*150,-5,Math.sin(a)*150,110,1,1.6,'panel',c,{ry:-a,solid:false});}
  for(let i=0;i<14;i++){const a=r()*TAU,q=130+r()*70;W.rock(Math.cos(a)*q,Math.sin(a)*q,3+r()*8,'#6a6670',{solid:false,y:r()*70-10});}
  W.pads.push({x:-16,z:-22,p:22},{x:20,z:36,p:22});goodies(W,16);
  W.sky({top:'#020208',mid:'#05060f',hor:br?'#3a1410':'#0a1022',low:'#020208',sunc:br?'#ff8a5a':'#ffe8d0',sun:[.55,.5,.4],stars:1.6,neb:1,neb1:br?'#7a1a1a':'#1a3a8a',neb2:br?'#a04a1a':'#6a2a80',si:2.6,env:1.1,fog:br?'#1c0c0c':'#0a1020',fn:80,ff:420,hi:1.5,hs:'#8aa8e0',hg:'#4a5468',ring:1,pl:[[[-.35,.32,.85,.34],'#d8a878','#7a4a5a'],[[.8,.4,-.3,.09],'#8ab8e0','#3a5a90']],amb:br?{n:16,c:'#ff7a3a',vy:1,s:.13}:null});}},
devastat:{name:'Noctis',desc:'El món que Zarvak no va poder salvar',build(W,r,v){
  const old=v==='passat';W.points(PTS);W.flat=true;W.wet=.25;if(old)W.cover={c1:'#6a7a5a',c2:'#d0dcb0',h:.55,fl:['#ffffff','#b8a0ff','#8ac8ff']};pebbles(W,120,old?'#a8a0a8':'#3a3034');const H=flat(W,(x,z)=>{const d=Math.hypot(x,z),q=Math.abs(fbm(x*.025+3,z*.025+5,7,4)-.47)*2;return (old?6:11)*(clamp(q*2.2)-.32)+Math.max(0,d-100)*.4;},15,.4);
  W.terrain(H,(x,z,y)=>old?(y<0?'#7a8a6a':'#a8b89a'):y<-1?'#5a2a1c':'#4a4246',old?'grass':'rock');if(old){W.wat=['#8ac8f0','#2a5a90'];W.liquid(-1.5,'water');}else W.liquid(-1.5,'lava');
  const st=old?'#e6e0f0':'#4b454f',gc=old?'#8ac8ff':'#ff4a1a';
  W.scatter(18,14,(x,z,r)=>{const y=W.height(x,z)-2,h=old?22+r()*22:6+r()*20;W.cyl(x,y,z,old?1:1.6,3,h,'brick',st,{seg:6,rz:old?0:(r()-.5)*.25});if(old){W.cyl(x,y+h,z,.05,1.3,5,'gold','#d8c890',{seg:6,solid:false});W.geo(new THREE.TorusGeometry(2.6,.16,6,24).rotateX(Math.PI/2),W.T(x,y+h*.75,z),'glow',gc);}else if(r()<.6)W.box(x,y+h*.3,z,.4,h*.4,3.2,'glow',gc,{solid:false});});
  W.scatter(old?14:34,9,(x,z,r)=>old?W.tree(x,z,1+r()*.6,'#a88ad0','#c8c0d0'):W.rock(x,z,1.4+r()*4,'#38323a',{sy:1.2+r()}));
  if(!old)for(let i=0;i<26;i++){const a=r()*TAU,q=30+r()*110;W.rock(Math.cos(a)*q,Math.sin(a)*q,1.5+r()*6,'#4a4048',{solid:false,y:22+r()*40});}
  for(let i=0;i<20;i++){const a=i/20*TAU,q=155+r()*45;if(old)W.cyl(Math.cos(a)*q,-5,Math.sin(a)*q,3,8,60+r()*60,'brick',st,{solid:false,seg:6});else W.rock(Math.cos(a)*q,Math.sin(a)*q,18+r()*24,'#2c262c',{solid:false,sy:1.8,y:0});}
  W.cyl(0,.1,0,23,24,.36,'brick',st,{seg:6,solid:false});for(let i=0;i<6;i++){const a=i/6*TAU;W.box(Math.cos(a)*29,-1,Math.sin(a)*29,2,old?20:7+r()*9,2,'brick',st,{ry:-a});W.box(Math.cos(a)*27.9,1,Math.sin(a)*27.9,.2,old?16:4,.5,'glow',gc,{ry:-a,solid:false});}
  W.pads.push({x:18,z:-20,p:26},{x:-20,z:26,p:26});goodies(W,12);
  W.sky(old?{top:'#2a2a70',mid:'#8a7ad0',hor:'#ffd8d0',low:'#a8a0b0',sunc:'#fff0e0',sun:[.4,.5,.6],cloud:.7,stars:.5,neb:.3,neb1:'#5a4ab0',neb2:'#b07ac0',si:3,env:.8,fn:50,ff:260,hi:1.2,hg:'#7a7a8a',ring:1,pl:[[[-.5,.5,.6,.2],'#f0d8f0','#a890d0']],amb:{n:12,c:'#e8d8ff',vy:.4,s:.13}}
   :{top:'#0a0608',mid:'#3a1210',hor:'#c8401a',low:'#3a100a',sunc:'#ff6a3a',sun:[-.5,.25,.7],stars:.5,neb:.6,neb1:'#5a1a10',neb2:'#8a3a1a',cloud:.8,si:2.4,sunl:'#ffa080',env:.7,fog:'#5a1e14',fn:28,ff:200,hi:1.5,hs:'#c07060',hg:'#5a2418',pl:[[[.4,.5,.7,.28],'#6a3a34','#2a1614']],amb:{n:30,c:'#ff8a3a',vy:1.6,s:.14}});}},
fortalesa:{name:'La Corona Negra',desc:'La fortalesa de Zarvak',build(W,r,v){
  W.points(PTS);W.flat=true;W.wet=.55;W.R=110;const pr=v==='preso';W.terrain((x,z)=>Math.hypot(x,z)>112?-50:0,()=>'#3b3640','brick',{ext:6,uv:8});const st='#2c2832',g='#c89a3c',gl=pr?'#8a5aff':'#ff2f4f';
  for(let i=0;i<30;i++){const a=i/30*TAU;W.box(Math.cos(a)*111,-4,Math.sin(a)*111,4,20+(i%3)*8,24,'brick',st,{ry:-a});W.box(Math.cos(a)*108.8,3,Math.sin(a)*108.8,.3,12,1,'glow',gl,{ry:-a,solid:false});}
  W.scatter(26,14,(x,z,r,k)=>{const h=16+r()*20;if(k%3){W.box(x,0,z,3.4,h,3.4,'brick',st);W.box(x,0,z,4.6,1.6,4.6,'brick','#3a3542');W.box(x,h,z,4.4,1.2,4.4,'gold',g,{solid:false});W.box(x,h*.35,z+1.75,.5,h*.45,.1,'glow',gl,{solid:false});W.box(x,h*.35,z-1.75,.5,h*.45,.1,'glow',gl,{solid:false});}else{W.box(x,0,z,14,7+r()*4,2.4,'brick',st,{ry:(r()*2|0)*Math.PI/2});}});
  W.cyl(0,-.2,0,25,26,.36,'brick','#4a4450',{seg:12,solid:false});for(const R of[23,15,7])W.geo(new THREE.TorusGeometry(R,.14,6,56).rotateX(Math.PI/2),W.T(0,.2,0),R===15?'glow':'gold',R===15?gl:g);
  // tron
  for(let i=0;i<4;i++)W.box(0,i*1.1,96+i*1.6,26-i*4,1.1,12-i*2,'brick','#3a3542');W.box(0,4.4,101,5,11,2,'gold',g);for(let i=-3;i<=3;i++)if(i)W.box(i*3.4,4,102.5,.9,18-Math.abs(i)*3,.9,'gold',g,{rz:-i*.09,solid:false});W.geo(new THREE.TorusGeometry(9,.4,8,40),W.T(0,19,103),'gold',g);
  for(let i=0;i<16;i++){const a=i/16*TAU+.2,q=65+r()*45,y=34+r()*26;W.geo(new THREE.OctahedronGeometry(1),W.T(Math.cos(a)*q,y,Math.sin(a)*q,2.4,9,2.4),'brick','#1e1a24',5);W.geo(new THREE.OctahedronGeometry(1),W.T(Math.cos(a)*q,y-10,Math.sin(a)*q,.5,1.6,.5),'glow',gl);}
  for(let i=0;i<9;i++){const a=i/9*TAU+.1;W.box(Math.cos(a)*50,0,Math.sin(a)*50,.4,.12,16,'glow',gl,{ry:-a+1.57,solid:false});}
  if(pr)crystals(W,16,'#b08aff');W.pads.push({x:-20,z:-34,p:25},{x:24,z:48,p:25});goodies(W,12);
  W.sky({top:'#04020a',mid:'#1c0820',hor:pr?'#4a2a80':'#7a1424',low:'#0a0408',sunc:'#ff9a8a',sun:[.3,.5,-.7],stars:1.3,neb:1,neb1:pr?'#4a2a9a':'#7a1424',neb2:'#3a1a5a',si:2.3,sunl:'#ffc8b8',env:.95,fog:pr?'#1e1238':'#30101c',fn:35,ff:240,hi:3,hs:pr?'#9a8ae0':'#c08088',hg:'#4a3040',pl:[[[0,.42,.9,.3],'#3a1018','#0a0406'],[[-.8,.4,.2,.07],'#d0b090','#806050']],amb:{n:16,c:pr?'#b08aff':'#ff5a4a',vy:.9,s:.13}});}},
batalla:{name:'Camps d’Aural',desc:'On s’acaben totes les guerres',build(W,r,v){
  const fin=v==='final';W.R=120;W.points(PTS);W.cover=fin?{c1:'#3a3040',c2:'#8a7a90',h:.42,n:2200}:{c1:'#5a5a2c',c2:'#c0b060',h:.62};pebbles(W,90,fin?'#5a5064':'#8a7a5a');const H=flat(W,(x,z)=>{const d=Math.hypot(x,z);let y=7*(fbm(x*.025,z*.025+3,12,4)-.45)+Math.max(0,d-108)*.35;for(const[a,b,q]of[[-20,-24,9],[24,56,11],[64,-10,10],[-66,20,12]]){const e=Math.hypot(x-a,z-b)/q;if(e<1.5)y+=e<1?-3*(1-e*e):1.4*Math.sin((e-1)*Math.PI*2)*.8;}return y;},17);
  W.terrain(H,(x,z,y)=>y>2.4?(fin?'#6a5f78':'#7d8a52'):fin?'#51485c':'#8a7a52',fin?'rock':'grass');
  const hull=(x,z,s,ry,rz,y=W.height(x,z)-1)=>{const m=W.T(x,y,z,s,s,s,ry,0,rz);const G=(g,a,b,c,mat,col,sx=1,sy=1,sz=1,q=0)=>{W.geo(g,m.clone().multiply(W.T(a,b,c,sx,sy,sz,q)),mat,col,mat==='panel'?5:0);};const O=new THREE.OctahedronGeometry(1),B=new THREE.BoxGeometry(1,1,1);G(O,0,1.6,0,'panel','#4a4650',2,1.4,8);G(B,0,2.4,-3,'panel','#5d2430',1.6,1.6,3);for(const q of[1,-1]){G(B,q*3,1.4,-2,'panel','#3a3640',4,.3,4,q*.4);G(B,q*2.2,1.4,-6,'glow','#ff4a2a',.7,.7,.4);}};
  for(const[x,z,s,a,b]of[[-68,-40,2.4,.6,.3],[62,54,2.8,2.2,-.35],[-70,70,2,1,.2],[72,-58,2.2,-.8,.25]]){hull(x,z,s,a,b);W.col({x,z,r:s*3.2,y0:-5,y1:s*2.4});W.col({x:x+Math.sin(a)*s*4,z:z+Math.cos(a)*s*4,r:s*2,y0:-5,y1:s*1.8});}
  for(let i=0;i<9;i++){const a=r()*TAU,q=90+r()*110;hull(Math.cos(a)*q,Math.sin(a)*q,2.5+r()*4,r()*6,0,45+r()*60);}
  W.scatter(26,10,(x,z,r)=>W.rock(x,z,1.2+r()*3.2,fin?'#5a5068':'#8a8272'));W.scatter(16,9,(x,z,r)=>{const y=W.height(x,z)-.5;W.cyl(x,y,z,.09,.12,8,'gold','#b98a3c',{seg:6});W.box(x+.9,y+4.6,z,1.8,3,.08,'smooth',r()<.5?'#2f5fb0':'#8a1f30',{solid:false});});
  for(let i=0;i<8;i++){const a=i/8*TAU+.2;W.box(Math.cos(a)*32,-2,Math.sin(a)*32,3.2,12+r()*8,2.2,'brick','#b8b0a0',{ry:-a});}W.cyl(0,-.3,0,26,26.5,.36,'brick',fin?'#6a6078':'#a89e88',{seg:36,solid:false});W.geo(new THREE.TorusGeometry(22,.18,6,56).rotateX(Math.PI/2),W.T(0,.08,0),'gold','#c79a4a');
  for(let i=0;i<22;i++){const a=i/22*TAU,q=170+r()*45;W.rock(Math.cos(a)*q,Math.sin(a)*q,24+r()*26,fin?'#3f364e':'#6f7a68',{solid:false,sy:1.3,y:0});}
  if(fin)crystals(W,16,'#9ae8ff');W.pads.push({x:-26,z:-14,p:28},{x:28,z:-14,p:28},{x:0,z:32,p:28});goodies(W,18);
  W.sky(fin?{top:'#0a0620',mid:'#4a2a7a',hor:'#ff9a6a',low:'#4a3048',sunc:'#ffd0a0',sun:[.0,.2,.95],stars:1.2,neb:1,neb1:'#5a2ab0',neb2:'#c04a6a',cloud:.4,si:3,sunl:'#ffd0b0',env:.85,fog:'#8a5068',fn:45,ff:260,hi:1.6,hs:'#a090e0',hg:'#5a4048',ring:1,pl:[[[-.5,.45,.7,.2],'#d8b0c8','#7a5a90'],[[.65,.5,.5,.09],'#8ad0ff','#3a6aa0']],amb:{n:20,c:'#ffc88a',vy:1.2,s:.15}}
   :{top:'#1a2a58',mid:'#6a7ab0',hor:'#ffcf9a',low:'#8a7a68',sunc:'#ffd9a0',sun:[-.5,.3,.7],cloud:1,si:3,env:.75,fn:50,ff:280,hi:1.2,hg:'#5a5038',pl:[[[.5,.5,.6,.13],'#e0c8b0','#a08878']],amb:{n:14,c:'#ffb070',vy:.9,s:.13}});}},
};
