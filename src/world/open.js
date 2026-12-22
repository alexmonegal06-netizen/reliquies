// La Confluència: sis mons enganxats en un sol mapa continu. Alçades enfornades en una graella, terreny a trossos i un gran referent visual per regió.
import * as THREE from 'three';
import {fbm,smooth,clamp,TAU,V,lerp} from '../core/util.js';
const PI=Math.PI,SEC=TAU/5;
export const REG=[
 {id:'agora',name:'Nova Àgora',sub:'El cor de la Confluència',c:'#2ee6ff',root:45,foe:[{grunt:3},{grunt:2,gunner:2},{runner:4}]},
 {id:'glacera',name:'Glacera Prometeu',sub:'On va començar el batec',c:'#8fdcff',root:43,foe:[{grunt:2,gunner:2},{flyer:4},{brute:1,grunt:2}]},
 {id:'eldravar',name:'Eldravar',sub:'La vall de les campanes d’or',c:'#ffd05a',root:48,foe:[{grunt:4},{runner:3,grunt:1},{brute:1,runner:2}]},
 {id:'khesh',name:'Dunes de Khesh',sub:'Una ciutat sota la sorra',c:'#ff9a4a',root:41,foe:[{runner:5},{gunner:3,grunt:1},{brute:2}]},
 {id:'thalyx',name:'Thalyx',sub:'La selva que respira llum',c:'#5affd0',root:46,foe:[{flyer:5},{runner:4,flyer:1},{brute:1,flyer:3}]},
 {id:'noctis',name:'Noctis',sub:'El món que ningú va salvar',c:'#ff5a3a',root:44,foe:[{commander:1,grunt:2},{brute:2,gunner:1},{runner:4,gunner:2}]}];
// punts de cada regió: 0 torre · 1 missió · 2 campament · 3 cursa · 4 santuari · 5 cap · 6 i 7 de pas
const LOC=[[150,-35],[192,32],[235,-58],[162,58],[262,72],[288,-8],[214,98],[226,12]],CITY=[[-18,-54],[54,18],[54,-54],[-18,18],[-54,54],[18,90],[-54,-18],[18,-18]];
export const at=(i,r,t)=>{const a=-PI/2+(i-1)*SEC;return[Math.cos(a)*r-Math.sin(a)*t,Math.sin(a)*r+Math.cos(a)*t];};
export const START=[18,18],R0=330;
const PITS=[[205,-20,13],[178,2,9],[262,30,14],[240,-100,12]].map(([r,t,q])=>[...at(5,r,t),q]);
export const LAVA=PITS;
const hx=c=>{const k=new THREE.Color(c);return[k.r,k.g,k.b];},COL={road:hx('#8d8474'),city:hx('#6a6c74'),snow:hx('#bccde0'),ice:hx('#86aecb'),gr:hx('#5f9a48'),gr2:hx('#8aa550'),dirt:hx('#8c7d58'),sand:hx('#dba565'),sand2:hx('#c48a50'),al:hx('#33507a'),al2:hx('#6a4a96'),alw:hx('#2a5a68'),ash:hx('#4a4246'),ash2:hx('#6a3a30'),peak:hx('#8a8f94')};
const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// regió d'un punt: [principal, veïna, barreja 0-.5, pes de ciutat, distància a la frontera en metres]
export const where=(x,z)=>{const d=Math.hypot(x,z),n=fbm(x*.012+5,z*.012+9,3,3)-.5;let s=(Math.atan2(z,x)+n*.42+PI/2)/SEC;s=((s%5)+5)%5;const i=Math.round(s),f=s-i,b=(.5-Math.abs(f))*SEC*d,t=.5*(1-smooth(clamp(b/20)));return[i%5+1,(i+Math.sign(f)+5)%5+1,t,1-smooth(clamp((d-94-n*16)/22)),b,d];};
export const regionAt=(x,z)=>{const w=where(x,z);return w[3]>.5?0:w[0];};
const HB=[()=>1.2,
 (x,z)=>{const q=1-Math.abs(fbm(x*.016+4,z*.016,2,4)-.47)*4;return 3+7*(fbm(x*.03+4,z*.03,2,4)-.42)+13*Math.max(0,q)**3;},
 (x,z)=>4+15*(fbm(x*.02+9,z*.02+2,4,4)-.42),
 (x,z)=>{const q=fbm(x*.02+z*.008,z*.02,8,3);return 1.5+12*Math.pow(1-Math.abs(q-.45)*2,2)-4;},
 (x,z)=>{const q=fbm(x*.024+1,z*.024+7,6,4);return 2.5+9*(q-.45)+5*smooth(clamp((q-.55)*12));},
 (x,z)=>{const q=Math.abs(fbm(x*.025+3,z*.025+5,7,4)-.47)*2;return Math.max(.6,1.5+11*(clamp(q*2.2)-.3));}];
const raw=(x,z)=>{const[i,j,t,c,b,d]=where(x,z);let y=lerp(HB[i](x,z),t>.002?HB[j](x,z):0,t);y-=9*(1-smooth(clamp(b/9)))*smooth(clamp((d-118)/34));y=lerp(y,0,c);if(d>R0-24){const u=smooth(clamp((d-R0+24)/64));y=lerp(y,9+30*fbm(x*.014+2,z*.014+6,3,8),u);}return y;};
export function buildOpen(W,r,v,kit){
  const nit=v==='nit',ves=v==='vespre',q=W.eng.q.detail;W.open=true;W.R=R0;W.cs=112;W.night=nit?1.15:ves?.7:.12;W.wet=.12;W.wat=['#2f9ab8','#0d3f5e'];W.start=V(START[0],0,START[1]);
  const P=[];CITY.forEach(p=>P.push([...p,0]));for(let i=1;i<6;i++)for(const[a,b]of LOC)P.push([...at(i,a,b),0]);P.push([0,0,0]);for(const p of P)p[2]=clamp(raw(p[0],p[1]),1,9);for(let i=0;i<8;i++)P[i][2]=0;P[48][2]=0;
  const spoke=(x,z)=>{let m=99;for(let i=1;i<6;i++){const a=-PI/2+(i-1)*SEC,c=Math.cos(a),s=Math.sin(a),u=x*c+z*s;if(u<92||u>232)continue;m=Math.min(m,Math.abs(-x*s+z*c-7*Math.sin(u*.035+i)));}return m;};W.spoke=spoke;
  const full=(x,z)=>{let y=raw(x,z);const rd=spoke(x,z);if(rd<11)y=lerp(Math.max(y,1.1)*.6+1,y,smooth(clamp((rd-4)/7)));for(let k=8;k<48;k++){const p=P[k],d=Math.hypot(x-p[0],z-p[1]);if(d<26)y=lerp(p[2],y,smooth(clamp((d-15)/11)));}for(const[a,b,s]of PITS){const d=Math.hypot(x-a,z-b);if(d<s*1.5)y=lerp(-2.4,Math.max(y,.8),smooth(clamp((d-s*.55)/(s*.7))));}return y;};
  // graella
  const S=R0+90,N=q?280:188,C=2*S/N,A=new Float32Array((N+1)*(N+1));for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)A[j*(N+1)+i]=full(-S+i*C,-S+j*C);
  W.height=(x,z)=>{const a=clamp((x+S)/C,0,N-.001),b=clamp((z+S)/C,0,N-.001),i=a|0,j=b|0,f=a-i,g=b-j,o=j*(N+1)+i;return(A[o]*(1-f)+A[o+1]*f)*(1-g)+(A[o+N+1]*(1-f)+A[o+N+2]*f)*g;};
  const cb=(i,x,z,y)=>i===1?mx(COL.ice,COL.snow,clamp((y+1)/3)):i===2?y>11?COL.peak:mx(COL.gr,COL.gr2,clamp(fbm(x*.03,z*.03,2,3)*2-.5)):i===3?mx(COL.sand2,COL.sand,clamp(y/7)):i===4?y<0?COL.alw:mx(COL.al,COL.al2,clamp((y-2)/5)):mx(COL.ash,COL.ash2,clamp(fbm(x*.05,z*.05,9,3)*2.4-.9));
  const colr=(x,z,y)=>{const[i,j,t,c,b,d]=where(x,z);let k=cb(i,x,z,y);if(t>.01)k=mx(k,cb(j,x,z,y),t);if(y<-.8)k=mx(k,COL.dirt,clamp((-.8-y)/1.4)*(i===5?0:.8));k=mx(k,COL.city,c);const s=spoke(x,z);if(s<5)k=mx(k,COL.road,.85*(1-smooth(clamp((s-2.6)/2.2)))*(1-c));for(const p of P){const e=Math.hypot(x-p[0],z-p[1]);if(e<13&&c<.5)k=mx(k,COL.road,.45*(1-smooth(clamp((e-8)/5))));}if(d>R0+6)k=mx(k,i===5?COL.ash:COL.peak,clamp((d-R0-6)/20)*.6);return k;};
  W.colr=colr;const mk=['asphalt','rock','grass','sand','grass','rock'],ch=28,nc=Math.ceil(N/ch);W.terrs=[];
  for(let cj=0;cj<nc;cj++)for(let ci=0;ci<nc;ci++){const x0=ci*ch,z0=cj*ch,x1=Math.min(N,x0+ch),z1=Math.min(N,z0+ch),w=x1-x0+1,p=[],n=[],u=[],c=[],ix={};const cx=-S+(x0+x1)/2*C,cz=-S+(z0+z1)/2*C;if(Math.hypot(cx,cz)>S+30)continue;
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const x=-S+i*C,z=-S+j*C,y=A[j*(N+1)+i],g=(a,b)=>A[clamp(b,0,N)*(N+1)+clamp(a,0,N)];p.push(x,y,z);const nx=g(i-1,j)-g(i+1,j),nz=g(i,j-1)-g(i,j+1),l=Math.hypot(nx,2*C,nz);n.push(nx/l,2*C/l,nz/l);u.push(x/7,z/7);const k=.86+.28*fbm(x*.09,z*.09,5,3),e=colr(x,z,y);c.push(e[0]*k,e[1]*k,e[2]*k);}
    for(let j=0;j<z1-z0;j++)for(let i=0;i<w-1;i++){const x=-S+(x0+i+.5)*C,z=-S+(z0+j+.5)*C,m=mk[regionAt(x,z)],a=j*w+i;(ix[m]||=[]).push(a,a+w,a+1,a+1,a+w,a+w+1);}
    const at4={position:new THREE.Float32BufferAttribute(p,3),normal:new THREE.Float32BufferAttribute(n,3),uv:new THREE.Float32BufferAttribute(u,2),color:new THREE.Float32BufferAttribute(c,3)};let fst=1;
    for(const m in ix){const g=new THREE.BufferGeometry();for(const k in at4)g.setAttribute(k,at4[k]);g.setIndex(ix[m]);g.computeBoundingSphere();const M=new THREE.Mesh(g,W.mat(m));M.receiveShadow=true;M.renderOrder=1;M.matrixAutoUpdate=false;W.g.add(M);W.disp.push(g);if(fst)W.terrs.push(g);fst=0;}}
  W.liquid(-2.2,'water',(R0+260)*2);for(const[a,b,s]of PITS){const g=new THREE.CircleGeometry(s*1.25,28).rotateX(-PI/2),m=new THREE.Mesh(g,W.mat('lava'));m.position.set(a,-.75,b);W.g.add(m);W.disp.push(g);}
  W.pts=P.map(p=>V(p[0],0,p[1]));const keep=[];W.keep=keep;
  const put=(i,n,rad,fn,a=112,b=R0-14)=>{let k=0;for(let t=0;t<n*14&&k<n;t++){const g=-PI/2+(i-1+(r()-.5)*.92)*SEC,d=Math.sqrt(a*a+(b*b-a*a)*r()),x=Math.cos(g)*d,z=Math.sin(g)*d;if(regionAt(x,z)!==i||W.height(x,z)<-.6||spoke(x,z)<rad*.55+4||!W.far(x,z,rad+5)||keep.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+rad))continue;fn(x,z,r,k++);}};
  // ---------- Nova Àgora ----------
  W.flat=true;const{tower}=kit;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=i*36,z=j*36;if(!i&&!j||Math.abs(i)+Math.abs(j)>3)continue;W.box(x,0,z,24,.2,24,'brick','#777b84');if((i*7+j*13&7)===3){for(let k=0;k<5;k++){const a=k*1.26;W.tree(x+Math.cos(a)*7,z+Math.sin(a)*7,.9+r()*.4,'#3f7a45');}W.cyl(x,.2,z,2.6,3,.7,'brick','#8d8f98');W.cyl(x,.9,z,.2,.8,2.4,'gold','#b98a3c');continue;}
    const h=1.25-.22*(Math.abs(i)+Math.abs(j)),m=r();if(m<.5)tower(x,z,19,19,(26+r()*34)*h);else{tower(x-5.5,z,9,19,(16+r()*24)*h);tower(x+5.5,z,9,19,(20+r()*30)*h);}}
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(Math.abs(i)+Math.abs(j)<4){W.cyl(i*36+12.4,0,j*36+12.4,.07,.12,5.5,'panel','#3c424c',{seg:6,solid:false});W.box(i*36+13.2,5.4,j*36+12.4,1.7,.14,.3,'glow','#ffe3b0',{solid:false});for(let k=-1;k<=1;k++)W.box(i*36+18,.02,j*36+k*7,.22,.03,3,'smooth','#c9ccd2',{solid:false});}
  // l'agulla: la relíquia trencada que ho aguanta tot
  W.cyl(0,-.1,0,16,16.4,.2,'brick','#8b8894',{seg:40,solid:false});for(const R of[15,10])W.geo(new THREE.TorusGeometry(R,.14,6,48).rotateX(PI/2),W.T(0,.12,0),R>12?'glow':'gold',R>12?'#2ee6ff':'#c79a4a');
  for(let k=0;k<6;k++){const a=k*TAU/6;for(let s=0;s<5;s++)W.box(Math.cos(a)*(14-s*s*.42),s*9,Math.sin(a)*(14-s*s*.42),2-s*.24,9.4,2-s*.24,'smooth','#e4ebf6',{ry:-a,solid:s<2});for(let s=0;s<5;s++)W.box(Math.cos(a)*(14-s*s*.42),s*9-.2,Math.sin(a)*(14-s*s*.42),2.5-s*.24,.7,2.5-s*.24,'gold','#c79a4a',{ry:-a,solid:false});W.box(Math.cos(a)*12.9,1,Math.sin(a)*12.9,.2,16,.35,'glow',REG[k].c,{ry:-a,solid:false});}
  for(const[y,R]of[[27,11],[45,7.6]])W.geo(new THREE.TorusGeometry(R,.5,8,40).rotateX(PI/2),W.T(0,y,0),'gold','#c79a4a');for(const g of[0,1])W.geo(new THREE.OctahedronGeometry(1),W.T(0,58,0,g?2.4:4.2,g?12:8,g?2.4:4.2,g),g?'glow':'gold',g?'#bff4ff':'#d9a548');keep.push([0,0,22]);W.flat=false;
  // ---------- Glacera ----------
  {const L=at(1,250,-104),y=W.height(...L);keep.push([...L,34]);for(let k=0;k<13;k++){const a=k/13*TAU,q=k?10+r()*16:0,h=k?16+r()*22:62;W.crystal(L[0]+Math.cos(a)*q,y-2,L[1]+Math.sin(a)*q,k?3+r()*2.4:8,h,'#8cdcff',{n:2});}
   put(1,9,15,(x,z,r,k)=>{const y=W.height(x,z)-1.5,ry=(r()*4|0)*PI/2;if(k%3===0){W.box(x,y,z,15,9,11,'panel','#aeb9c4',{ry});W.box(x,y+9,z,13,1.4,9,'panel','#eef5fc',{ry});W.box(x,y+5.4,z,15.3,.35,11.3,'glow','#c75a24',{ry,solid:false});}else if(k%3===1){W.cyl(x,y,z,4.5,5,10,'panel','#aeb9c4',{seg:20});W.geo(new THREE.SphereGeometry(4.5,18,8,0,TAU,0,PI/2),W.T(x,y+10,z,1,.6,1),'smooth','#eef5fc');W.cyl(x,y+4,z,4.92,4.92,.4,'glow','#3ad0ff',{seg:20,solid:false});}else{W.cyl(x,y,z,.6,1.6,26,'panel','#8d99a6',{seg:6});W.geo(new THREE.IcosahedronGeometry(1,1),W.T(x,y+27,z),'glow','#ff4a3a');W.box(x,y+18,z,7,.4,.4,'panel','#59636e',{solid:false});}});
   put(1,26,8,(x,z,r)=>W.rock(x,z,1.4+r()*3.4,'#cfdeea'));put(1,14,7,(x,z,r)=>W.crystal(x,W.height(x,z),z,1+r(),3+r()*6,'#9fe0ff'));}
  // ---------- Eldravar ----------
  {const st='#cfc7b6',rf='#b8862c',tw=(x,z,R,h,y=W.height(x,z)-2)=>{W.cyl(x,y,z,R,R*1.12,h,'brick',st,{seg:14});W.cyl(x,y+h,z,R*1.28,R*1.1,1.2,'brick',st,{seg:14,solid:false});W.cyl(x,y+h+1.2,z,.05,R*1.35,R*3.2,'gold',rf,{seg:14,solid:false});W.cyl(x,y+h*.55,z,R*1.09,R*1.1,.5,'gold',rf,{seg:14,solid:false});for(let i=0;i<4;i++){const a=i*TAU/4+.4;W.box(x+Math.cos(a)*R*1.03,y+h*.7,z+Math.sin(a)*R*1.03,.3,2,.9,'glow','#ffd68a',{ry:-a,solid:false});}};
   const L=at(2,250,-104),y=W.height(...L)-3;keep.push([...L,36]);W.box(L[0],y,L[1],26,24,20,'brick',st);for(const[a,b,h,R]of[[-15,-12,40,4.6],[15,-12,40,4.6],[-15,12,34,4.6],[15,12,34,4.6],[0,0,66,6]])tw(L[0]+a,L[1]+b,R,h,y);
   put(2,8,13,(x,z,r)=>tw(x,z,2.2+r(),11+r()*9));put(2,5,13,(x,z,r)=>W.arch(x,z,6+r()*3,1.1,'brick',st,r()*3));put(2,46,7,(x,z,r)=>W.tree(x,z,.9+r()*1.1,r()<.3?'#d8963a':'#4c8a3f'));put(2,14,6,(x,z,r)=>W.rock(x,z,1+r()*2.6,'#8f9088'));
   for(let i=0;i<5;i++){const[x,z]=at(2,170+i*26,-90+i*44),yy=36+(i%3)*11,s=7+r()*5;W.rock(x,z,s,'#7a7466',{y:yy,solid:false,sy:1.2});W.geo(new THREE.CylinderGeometry(s*.8,s*.7,1.4,12),W.T(x,yy+s*.35,z),'grass','#6aa84a',5);}}
  // ---------- Khesh ----------
  {const st='#b98a5a',L=at(3,250,-104),y=W.height(...L)-3;keep.push([...L,34]);for(let i=0;i<9;i++)W.box(L[0],y+i*4,L[1],48-i*5,4,48-i*5,'brick',i%3===2?'#d0a068':st);W.geo(new THREE.OctahedronGeometry(1),W.T(L[0],y+47,L[1],4,6.5,4),'glow','#ffb84a');W.geo(new THREE.TorusGeometry(8,.35,8,40).rotateX(1.2),W.T(L[0],y+47,L[1]),'gold','#c79a4a');
   put(3,12,11,(x,z,r)=>{const h=7+r()*11,y=W.height(x,z)-2;W.box(x,y,z,3,h,3,'brick',st);W.box(x,y+h,z,3.8,1,3.8,'brick',st,{solid:false});if(r()<.5)W.box(x,y+h*.4,z+1.55,1.4,h*.4,.12,'glow','#ffb84a',{solid:false});});
   put(3,2,18,(x,z,r)=>{const ry=r()*3;for(let i=0;i<6;i++){const s=1.2-Math.abs(i-2.5)*.14;W.arch(x+Math.sin(ry)*(i-2.5)*5,z+Math.cos(ry)*(i-2.5)*5,7*s,.55*s,'smooth','#e8dcc4',ry);}});put(3,6,14,(x,z,r)=>W.arch(x,z,8+r()*6,2+r()*1.4,'rock','#a8623c',r()*3));put(3,24,8,(x,z,r)=>W.rock(x,z,1.2+r()*3.6,'#a5653f',{sy:.8+r()*1.2}));}
  // ---------- Thalyx ----------
  {const c=[['#7a3ac0','#5affd0'],['#c03a8a','#ffd05a'],['#2a8ab0','#ff7ad8']],L=at(4,250,-104);keep.push([...L,32]);W.mushroom(...L,52,'#6a3ac0','#5affd0');for(let i=0;i<7;i++){const a=i/7*TAU;W.mushroom(L[0]+Math.cos(a)*22,L[1]+Math.sin(a)*22,12+r()*12,...c[i%3]);}
   put(4,38,9,(x,z,r)=>{const k=c[r()*3|0];W.mushroom(x,z,4+r()*13,k[0],k[1]);});put(4,16,8,(x,z,r)=>W.crystal(x,W.height(x,z),z,.8+r(),2.5+r()*5,'#b07aff'));put(4,14,7,(x,z,r)=>W.rock(x,z,1+r()*3,'#3a3560'));
   put(4,12,8,(x,z,r)=>{const y=W.height(x,z)-1,h=9+r()*13,a=r()*6,pts=[];for(let i=0;i<=5;i++){const t=i/5;pts.push(V(Math.cos(a+t*3)*t*t*3,h*t,Math.sin(a+t*3)*t*t*3));}W.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.55,6),W.T(x,y,z),'bark','#4a2a6a');W.col({x,z,r:.8,y0:y,y1:y+h*.8});W.geo(new THREE.IcosahedronGeometry(.9,1),W.T(x+pts[5].x,y+h,z+pts[5].z),'glow',c[r()*3|0][1]);});}
  // ---------- Noctis ----------
  {const st='#4b454f',gc='#ff4a1a',L=at(5,250,-104),y=W.height(...L)-3;keep.push([...L,30]);for(let i=0;i<7;i++){const a=i/7*TAU,h=i?18+r()*18:0;if(i)W.cyl(L[0]+Math.cos(a)*17,y,L[1]+Math.sin(a)*17,1.4,3.4,h,'brick',st,{seg:6});}W.cyl(L[0],y,L[1],5,9,38,'brick','#3a343e',{seg:7});W.cyl(L[0]+3,y+44,L[1]-2,2.4,4.6,22,'brick','#3a343e',{seg:7,rz:.22,solid:false});W.cyl(L[0]+1,y+37,L[1],3.4,3.8,10,'glow',gc,{seg:7,solid:false});for(let i=0;i<9;i++){const a=i*2.4,q=9+i*1.3;W.rock(L[0]+Math.cos(a)*q,L[1]+Math.sin(a)*q,1.4+r()*2.4,'#4a4048',{y:y+30+i*3.6,solid:false});}
   put(5,15,11,(x,z,r)=>{const y=W.height(x,z)-2,h=6+r()*20;W.cyl(x,y,z,1.6,3,h,'brick',st,{seg:6,rz:(r()-.5)*.25});if(r()<.6)W.box(x,y+h*.3,z,.4,h*.4,3.2,'glow',gc,{solid:false});});put(5,28,8,(x,z,r)=>W.rock(x,z,1.4+r()*4,'#38323a',{sy:1.2+r()}));put(5,8,8,(x,z,r)=>{const y=W.height(x,z);W.cyl(x,y-1,z,.5,.8,5,'brick',st,{seg:5});W.geo(new THREE.OctahedronGeometry(.8),W.T(x,y+5.4,z),'glow',gc);});}
  // balises de camí, muntanyes de fons
  for(let i=1;i<6;i++)for(let k=0;k<6;k++){const a=-PI/2+(i-1)*SEC,u=112+k*22,o=7*Math.sin(u*.035+i)+(k%2?5.6:-5.6),x=Math.cos(a)*u-Math.sin(a)*o,z=Math.sin(a)*u+Math.cos(a)*o,y=W.height(x,z);W.cyl(x,y-.4,z,.28,.45,3,'brick','#8a8578',{seg:6});W.geo(new THREE.OctahedronGeometry(.34),W.T(x,y+3.2,z,1,1.5,1),'glow',REG[i].c);}
  for(let i=0;i<34;i++){const a=i/34*TAU+r()*.1,d=R0+92+r()*40,g=regionAt(Math.cos(a)*300,Math.sin(a)*300);W.rock(Math.cos(a)*d,Math.sin(a)*d,26+r()*26,['','#cbd9e6','#7a8a6e','#a5653f','#3d2f70','#2c262c'][g],{solid:false,sy:1.5,y:4});}
  for(const p of W.pts.slice(8,48))if(r()<.45)W.pads.push({x:p.x+13*(r()<.5?1:-1),z:p.z+7,p:26});for(const[x,z]of[[18,-90],[54,54],[-54,18],[-18,-18]])W.pads.push({x,z,p:26});
  for(let i=1;i<6;i++){put(i,9,4,(x,z)=>W.prop('barrel',x,z,W.ground(x,z,30)));put(i,7,4,(x,z)=>W.prop('crate',x,z,W.ground(x,z,30)));put(i,4,4,(x,z)=>W.prop('node',x,z,W.ground(x,z,30)));}
  // espurnes (vuit per regió) i cofres (tres): els mateixos llocs sempre
  W.sparks=[];W.chests=[];for(let i=0;i<6;i++){const tops=W.cols.filter(c=>{const x=c.x??(c.x0+c.x1)/2,z=c.z??(c.z0+c.z1)/2,h=c.y1-W.height(x,z);return regionAt(x,z)===i&&Math.hypot(x,z)<R0-20&&h>3.4&&h<(i?16:34)&&((c.r||(c.x1-c.x0)/2)>1.1);});
    for(let k=0;k<8;k++){const c=k%2&&tops.length?tops.splice(r()*tops.length|0,1)[0]:null;if(c){const x=c.x??(c.x0+c.x1)/2,z=c.z??(c.z0+c.z1)/2;W.sparks.push(V(x,W.ground(x,z,c.y1+.5)+1.3,z));}else if(i){let n=0;put(i,1,3,(x,z)=>{n=1;W.sparks.push(V(x,W.ground(x,z,60)+1.3,z));});if(!n)W.sparks.push(W.pts[i*8+k].clone().add(V(9,W.height(W.pts[i*8+k].x+9,W.pts[i*8+k].z)+1.3,0)));}else{const a=[[-54,-54],[90,-18],[-90,18],[18,54]][k>>1];W.sparks.push(V(a[0]+3,1.4,a[1]));}}
    if(i)for(let k=0;k<3;k++){const p=W.pts[i*8+[6,2,4][k]],a=r()*TAU,x=p.x+Math.cos(a)*19,z=p.z+Math.sin(a)*19;W.chests.push(V(x,W.ground(x,z,9),z));}else for(const[x,z]of[[-90,-18],[54,-90],[-18,90]])W.chests.push(V(x,0,z));}
  // aparells de cada regió (la lògica és a game/zone.js)
  {const Z=W.zn=[],sp=[...W.sparks,...W.chests];for(const[x,z]of[[18,0],[-18,36],[54,-18],[-54,18],[0,54],[36,-54],[-36,-18],[-18,-54]])Z.push({i:0,x,z,y:0,h:34});for(const d of Z){W.cyl(d.x,0,d.z,2.5,2.6,.14,'panel','#4a525e',{seg:20,solid:false});for(let k=-3;k<4;k++)W.box(d.x+k*.62,.1,d.z,.16,.1,2*Math.sqrt(5.4-(k*.62)**2),'smooth','#8a96a6',{solid:false});W.geo(new THREE.TorusGeometry(2.5,.09,6,32).rotateX(PI/2),W.T(d.x,.16,d.z),'glow','#7ad8ff');}
   for(let i=1;i<6;i++)for(const[k,n]of[[0,1],[1,1],[2,2],[3,1],[4,1],[5,2],[6,1],[7,1]]){const p=W.pts[i*8+k];let c=0;for(let t=0;t<40&&c<n;t++){const a=r()*TAU,q=i===5?9+r()*8:11+r()*9,x=p.x+Math.cos(a)*q,z=p.z+Math.sin(a)*q,y=W.height(x,z),m=i===1?6.5:3;let lo=y,hi=y;for(let e=0;e<8;e++){const u=W.height(x+Math.cos(e*.785)*m,z+Math.sin(e*.785)*m);lo=Math.min(lo,u);hi=Math.max(hi,u);}
     if(y<-.3||hi-lo>(i===1?1.1:1.6)||W.cols.some(b=>b.y1>y&&Math.hypot((b.x??(b.x0+b.x1)/2)-x,(b.z??(b.z0+b.z1)/2)-z)<(b.r??Math.hypot(b.x1-b.x0,b.z1-b.z0)/2)+m)||Z.some(o=>Math.hypot(o.x-x,o.z-z)<m*2+4)||sp.some(o=>Math.hypot(o.x-x,o.z-z)<m+1)||W.pads.some(o=>Math.hypot(o.x-x,o.z-z)<m+3))continue;
     const ry=r()*3;Z.push({i,x,y,z,ry});c++;if(i===2){for(const s of[-1,1])W.cyl(x+Math.cos(ry)*1.7*s,y-.5,z-Math.sin(ry)*1.7*s,.2,.3,5,'brick','#cfc7b6',{seg:8});W.box(x,y+4.4,z,4.4,.4,.5,'bark','#6a4a30',{ry,solid:false});}else if(i===5)W.cyl(x,y-.5,z,1.6,2.8,.9,'rock','#3a3238',{seg:12,solid:false});}}}
  // herba només on toca; dues paletes
  W.cover={c1:'#4c7a30',c2:'#a6c456',e1:'#1f4468',e2:'#48c0c0',h:.55,N:q?288:192,tint:(x,z)=>{const w=where(x,z);if(w[3]>.1||w[2]>.4||spoke(x,z)<4.6)return null;return w[0]===2?0:w[0]===4?1:null;}};
  W.sky(nit?{top:'#050818',mid:'#1a1c4e',hor:'#4a4a8a',low:'#1c1a34',sunc:'#a8c0ff',sun:[-.45,.5,.6],stars:1.4,neb:.9,neb1:'#4a2a9a',neb2:'#2a7a9a',cloud:.35,si:2.1,sunl:'#a8bcff',env:.95,fog:'#2c3068',fn:90,ff:560,hi:2.3,hs:'#8a96e8',hg:'#4a4460',ring:1,pl:[[[-.45,.5,.6,.15],'#f4f6ff','#aebbe6'],[[.7,.4,-.3,.09],'#ff9ac8','#8a4ab0']]}
   :ves?{top:'#1a1c50',mid:'#6a4a9a',hor:'#ffa468',low:'#6a5a62',sunc:'#ffb870',sun:[.55,.24,-.6],stars:.5,neb:.5,neb1:'#7a3a80',neb2:'#c04a5a',cloud:.75,si:3.4,sunl:'#ffc48a',env:.85,fog:'#c78f92',fn:110,ff:640,hi:1.5,hs:'#b0a0e0',hg:'#6a5048',ring:1,pl:[[[-.55,.5,.6,.2],'#e8d2c0','#b08a9a'],[[.6,.55,.3,.07],'#c8e0f0','#90a8c0']]}
   :{top:'#1c56a8',mid:'#5fa8e4',hor:'#dcecf4',low:'#98a8a8',sunc:'#fff0cc',sun:[-.5,.55,.45],cloud:.85,si:3.4,env:.75,fog:'#a4cbe8',fn:130,ff:720,hi:1.15,hs:'#c6d4ea',hg:'#7a7a6a',ring:1,pl:[[[.6,.45,-.6,.18],'#e8f0f8','#a8c0d8'],[[-.7,.35,-.4,.06],'#ffd8c8','#c89090']]});
  // imatge del mapa
  const M=W.map=document.createElement('canvas'),s=M.width=M.height=300,x=M.getContext('2d'),D=x.createImageData(s,s);for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X=(i/s*2-1)*R0,Z=(j/s*2-1)*R0,o=(j*s+i)*4,d=Math.hypot(X,Z);if(d>R0){D.data[o+3]=0;continue;}const y=W.height(X,Z);let c=y<-2.2?[.05,.22,.36]:colr(X,Z,y);const sh=clamp(1+(W.height(X-3,Z-3)-y)*-.16,.55,1.5);for(const p of PITS)if(Math.hypot(X-p[0],Z-p[1])<p[2])c=[1,.16,.02];for(let k=0;k<3;k++)D.data[o+k]=Math.pow(clamp(c[k]*sh),1/2.2)*225;D.data[o+3]=255;}
  x.putImageData(D,0,0);const T=n=>(n/R0*.5+.5)*s;for(const c of W.cols){if(c.y1-c.y0<4)continue;x.fillStyle='rgba(20,22,40,.5)';const a=c.x0??c.x-c.r*.8,b=c.z0??c.z-c.r*.8;x.fillRect(T(a),T(b),Math.max(1,T(c.x1??c.x+c.r*.8)-T(a)),Math.max(1,T(c.z1??c.z+c.r*.8)-T(b)));}
}
