// Roba i armadures dels herois: peces ajustades al cos amb G.panel (T tors, A braç, L cama) i G.dome (espatlles)
import {rnd,mix} from '../gfx/face.js';
const {PI,abs,sin,cos}=Math,PP=[-PI,PI],two=f=>{for(const s of[1,-1])f(s);};
const sd=(s,a,b)=>s>0?[a,b]:[-b,-a];
// canelleres i avantbraços amb rivets, cresta i corretges
export const greave=(G,m,trim,{y=[.125,.45],h=.013,ridge=.012,knee=1}={})=>two(s=>{G.panel('L',s,m,[-2.05,2.05],u=>[y[0]+.02*abs(u),y[1]+.03*(1-abs(u))],h,{nu:22,nv:12,bev:.1,fn:a=>ridge*Math.exp(-a*a*14)});
 G.panel('L',s,trim,[-2.05,2.05],u=>[y[1]-.012+.03*(1-abs(u)),y[1]+.008+.03*(1-abs(u))],h+.007,{nu:20,nv:4,bev:.3,fn:a=>ridge*Math.exp(-a*a*14)});G.panel('L',s,trim,[-2.05,2.05],u=>[y[0]+.02*abs(u),y[0]+.02+.02*abs(u)],h+.006,{nu:18,nv:4,bev:.3});
 for(const q of[.2,.34])G.panel('L',s,'strap',[1.95,4.35],[q,q+.026],.006,{nu:8,nv:4,bev:.3});
 if(knee){G.panel('L',s,m,[-1.0,1.0],u=>[.452+.03*abs(u),.578-.03*abs(u)],.019,{nu:14,nv:8,bev:.25,bulge:.016});G.panel('L',s,trim,[-.42,.42],u=>[.485+.02*abs(u),.55-.02*abs(u)],.034,{nu:8,nv:5,bev:.3,bulge:.006});}});
export const vambrace=(G,m,trim,{y=[.915,1.085],h=.01,flare=.014}={})=>two(s=>{G.panel('A',s,m,PP,y,h,{nu:20,nv:10,bev:.08,fn:(a,q)=>flare*Math.max(0,(q-y[0])/(y[1]-y[0])-.35)**1.5+.006*Math.exp(-(((a-.4)/.3)**2))});G.panel('A',s,trim,PP,[y[1]-.012,y[1]+.004],h+flare*.6+.006,{nu:18,nv:4,bev:.3});G.panel('A',s,trim,PP,[y[0]-.002,y[0]+.012],h+.005,{nu:18,nv:4,bev:.3});
 G.panel('A',s,trim,[-.5,1.3],[y[0]+.055,y[0]+.068],h+.007,{nu:8,nv:4,bev:.3});});
// espatllera de làmines encavalcades
export const pauld=(G,P,m,trim,k=1,{n=3,tilt=.42,spread=1}={})=>two(s=>{const a=P.arm**.5,R=[.088*k*a,.082*k*a,.094*k*a];for(let i=n-1;i>0;i--){const f=.28-.34*i;G.dome(s,m,[R[0]*(1-.035*i),R[1],R[2]*(1-.03*i)],[f-.12,f+.36],[-1.5,1.5],{tilt,c:[0,1.462-.008*i,0],fn:(t,F)=>.012*Math.max(0,f+.02-F)*6});G.dome(s,trim,[R[0]*(1-.035*i)+.006,R[1]+.002,R[2]*(1-.03*i)+.006],[f-.13,f-.06],[-1.5,1.5],{tilt,c:[0,1.462-.008*i,0],nv:4,th:.008,fn:(t,F)=>.012*Math.max(0,f+.02-F)*6});}
 G.dome(s,m,[R[0]*1.05*spread,R[1]*1.05,R[2]*1.06],[.16,1.5],[-PI,PI],{tilt,nu:26,nv:11});G.dome(s,trim,[R[0]*1.05*spread+.007,R[1]*1.05+.003,R[2]*1.06+.007],[.13,.23],[-PI,PI],{tilt,nu:26,nv:4,th:.008});});
export const belt2=(G,m,b,{y=1.03,w=.021}={})=>{G.panel('T',1,m,PP,[y-w,y+w],.013,{nu:36,nv:5,bev:.2});G.panel('T',1,b,[-.27,.27],[y-w*1.35,y+w*1.35],.023,{nu:10,nv:6,bev:.25});G.panel('T',1,m,[-.15,.15],[y-w*.7,y+w*.7],.027,{nu:8,nv:5,bev:.3});};
const seam=(G,K,s,m,a,y,h=.0022)=>G.panel(K,s,m,a,y,h,{nu:K==='T'?20:12,nv:4,bev:.35});
const furRing=(G,b,c,R,n,L,m)=>{for(let k=0;k<3;k++)for(let i=0;i<n;i++){const t=(i+k*.33)/n*PI*2,r=rnd(i+k*50),x=cos(t)*R[0],z=sin(t)*R[1],dy=.03-.026*k,o=.72+.16*k;G.path(b,[[c[0]+x*o,c[1]+dy+.004,c[2]+z*o,.02],[c[0]+x*(o+.22),c[1]+dy+.006,c[2]+z*(o+.22),.0215],[c[0]+x*(o+.36),c[1]+dy-L*.35,c[2]+z*(o+.36),.013],[c[0]+x*(o+.4+.16*r)+.008*(r-.5),c[1]+dy-L*(.75+.6*r),c[2]+z*(o+.4+.16*r),.0008]],m,5,2);}};

// Armadura neta de dos tons: plaques sobre vestit fosc, emblema, franges de llum i soles enceses. m placa, d fosc, t filet, g llum
export const kit=(G,P,{m='plate',d='dark',t='trim',g='glow',heavy=0,emblem='bolt',sh=1,abs:ab=1,boots=1}={})=>{const F=P.fem,H=.012+.006*heavy;
 two(s=>{const U=u=>u*s*.5+.5;
  // pectorals amb tall interior, placa de trapezi i costella
  G.panel('T',1,d,sd(s,.0,1.5),u=>[1.29+.05*U(u),1.492],.006,{nu:20,nv:12,bev:.06});G.panel('T',1,m,sd(s,.035,1.36),u=>[(F?1.312:1.322)+.045*U(u)**1.5,1.462+.006*U(u)],H+.006,{bulge:.007,nu:22,nv:14,bev:.09});
  G.panel('T',1,t,sd(s,.03,1.42),u=>[(F?1.3:1.31)+.045*U(u)**1.5,(F?1.309:1.319)+.045*U(u)**1.5],H+.011,{nu:20,nv:4,bev:.3});G.panel('T',1,m,sd(s,.32,1.5),u=>[1.474+.004*U(u),1.512-.012*U(u)],H+.002,{nu:14,nv:7,bev:.2});
  for(let i=0;i<2;i++){G.panel('T',1,m,sd(s,.5+.12*i,1.72),u=>[1.222-.075*i+.045*U(u),1.282-.075*i+.05*U(u)],H,{bulge:.004,nu:14,nv:7,bev:.16});G.panel('T',1,g,sd(s,.72+.12*i,1.4),u=>[1.249-.075*i+.046*U(u),1.257-.075*i+.046*U(u)],H+.007,{nu:10,nv:4,bev:.35});}
  // cinturó en V
  G.panel('T',1,m,sd(s,.0,1.75),u=>[.955+.075*U(u)**.8,1.0+.075*U(u)**.7],.015,{nu:20,nv:7,bev:.18});G.panel('T',1,t,sd(s,.0,1.75),u=>[.999+.075*U(u)**.7,1.007+.075*U(u)**.7],.019,{nu:20,nv:4,bev:.3});
  // espatllera d'una peça amb inserció de llum
  const a=P.arm**.5*sh*(1+.12*heavy);G.dome(s,d,[.092*a,.08*a,.098*a],[-.42,1.5],[-1.7,1.7],{tilt:.42,nu:24,nv:10,c:[0,1.468,0]});G.dome(s,m,[.1*a,.088*a,.106*a],[-.2,1.5],[-1.35,1.35],{tilt:.42,nu:26,nv:12});G.dome(s,g,[.104*a,.09*a,.11*a],[-.12,.02],[-.75,.75],{tilt:.42,nu:16,nv:5,th:.008});G.dome(s,t,[.103*a,.09*a,.109*a],[-.26,-.17],[-1.38,1.38],{tilt:.42,nu:24,nv:4,th:.008});
  // braç: franja, avantbraç afuat amb aleta
  G.panel('A',s,g,[1.38,1.56],[1.235,1.36],.006,{nu:4,nv:12,bev:.3});G.panel('A',s,m,PP,u=>[.918,1.1],.008+.004*heavy,{nu:22,nv:14,bev:.07,fn:(q,y)=>.022*ss01((y-.95)/.15)*(.55+.45*cos(q-1.5))});G.panel('A',s,m,[.75,2.35],u=>[1.03+.02*abs(u),1.185-.085*u*u],.028,{nu:12,nv:12,bev:.16});G.panel('A',s,g,[1.05,1.25],[.955,1.1],.034,{nu:4,nv:12,bev:.3,fn:(q,y)=>.014*ss01((y-.95)/.15)});G.panel('A',s,t,PP,[.912,.93],.015,{nu:18,nv:4,bev:.3});
  // cuixa amb dues franges, genollera facetada i bota
  G.panel('L',s,m,[.95,2.0],u=>[.64+.05*abs(u),.93-.03*abs(u)],.009,{nu:10,nv:16,bev:.14});G.panel('L',s,g,[1.1,1.24],[.66,.88],.015,{nu:4,nv:14,bev:.3});G.panel('L',s,g,[1.66,1.76],[.7,.9],.015,{nu:4,nv:12,bev:.3});
  G.panel('L',s,d,[-1.1,1.1],u=>[.425+.03*abs(u),.605-.03*abs(u)],.014,{nu:14,nv:10,bev:.12});G.panel('L',s,m,[-.72,.72],u=>[.44+.05*abs(u),.59-.045*abs(u)],.026,{nu:3,nv:5,bev:.34,bulge:.018});
  if(boots){G.panel('L',s,m,PP,u=>[.115,.4+.035*(1-abs(u))],.012+.004*heavy,{nu:26,nv:16,bev:.05,fn:(q,y)=>.012*Math.exp(-q*q*9)+.012*ss01((y-.2)/.2)});G.panel('L',s,m,[1.0,2.3],u=>[.3+.02*abs(u),.49-.09*u*u],.03,{nu:12,nv:12,bev:.16});G.panel('L',s,g,[.62,.8],[.17,.38],.03,{nu:4,nv:14,bev:.3});G.panel('L',s,t,PP,[.112,.13],.02,{nu:20,nv:4,bev:.3});}
 });
 if(emblem==='none')return;
 if(emblem==='porta'){for(const[x,h]of[[-.034,.05],[0,.078],[.034,.05]])G.box(2,[x,1.4+(h-.05)*.4,.15],[.0095,h*.62,.016],g,null,.5);return;} // tres barres: la porta que aguanta
 if(emblem==='galo'){for(const y of[1.425,1.385])two(s=>G.path(2,[[0,y-.022,.158,.0085],[s*.05,y+.012,.15,.0065]],g,4,3));return;}
G.cyl(2,[0,1.4,.142],.044,.05,.03,t,[PI/2,0,0],26);G.cyl(2,[0,1.4,.15],.036,.036,.022,emblem==='bolt'?d:g,[PI/2,0,0],24);const z=.164;
 if(emblem==='bolt'){G.path(2,[[.014,1.428,z,.0085],[-.007,1.402,z,.008],[.008,1.398,z,.008],[-.013,1.37,z,.001]],g,6,2);G.torus(2,[0,1.4,.157],.036,.0032,g,[PI/2,0,0],26,5);}
 else if(emblem==='sun')for(let i=0;i<12;i++){const q=i/12*PI*2,l=i%2?.022:.036;G.spike(2,[sin(q)*(.046+l/2),1.4+cos(q)*(.046+l/2),.15],.008,l,t,[0,0,-q],4);}
 else if(emblem==='star')for(let i=0;i<4;i++)G.spike(2,[sin(i*PI/2)*.02,1.4+cos(i*PI/2)*.02,z],.011,.046,t,[0,0,-i*PI/2],4);};
const ss01=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
// Pedra tallada: poliedre convex amb cares planes, capa de molsa i runes que en segueixen la forma
const RUNE=[[[-.05,-.62],[-.05,-.42],[-.42,-.12],[-.38,.34],[.02,.52],[.4,.3],[.42,-.02],[.14,-.16],[-.1,0],[-.02,.2],[.16,.16]],[[-.34,.34],[.3,.4],[.36,-.24],[-.12,-.3],[-.16,.06],[.1,.1]],[[-.3,.5],[-.02,.12],[.3,.46]],[[-.02,.12],[-.06,-.3],[.2,-.6]],[[0,.55],[.34,.0],[0,-.55],[-.34,0],[0,.55]]];
export const stone=(G,b,c,h,seed,{rot,mat='rock',moss=0,rune,rd=[0,0,1],rs=.8,rw=.009}={})=>{const T=G.xf(rot,c),N=[[1,0,0,1],[-1,0,0,1],[0,1,0,1],[0,-1,0,1],[0,0,1,1],[0,0,-1,1]];for(let i=0;i<13;i++){const y=rnd(seed+i*3.1)*2-1,a=rnd(seed*1.7+i*5.3)*PI*2,k=Math.sqrt(1-y*y);N.push([cos(a)*k,y,sin(a)*k,.98+.16*rnd(seed+i)]);}
 const R=(x,y,z)=>{let r=9;for(const n of N){const q=n[0]*x+n[1]*y+n[2]*z;if(q>.05)r=Math.min(r,n[3]/q);}return r;},at=(x,y,z,k=1)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const r=R(x,y,z)*k;return T(x*r*h[0],y*r*h[1],z*r*h[2]);},pol=(f,t)=>[cos(f)*cos(t),sin(f),cos(f)*sin(t)];
 G.grid(30,20,(u,v)=>at(...pol(PI/2-v*PI,u*PI*2)),mat,b,{paint:(x,y,z,u,v)=>{const s=.72+.42*rnd(Math.floor(u*7)+Math.floor(v*4)*9+seed),w=v>.62?.78:1;return[s*w,s*w,s*.96*w];}});
 if(moss)G.grid(30,7,(u,v)=>{const a=u*PI*2,d=(.72+.75*rnd(Math.floor(u*15)+seed))*moss;return at(...pol(PI/2-v*d,a),v>.93?.97:1.045+.03*rnd(u*61+v*13));},'moss',b,{paint:(x,y,z,u,v)=>{const s=.7+.6*rnd(Math.floor(u*22)+Math.floor(v*6)*5);return[s,s,s];}});
 if(rune!==undefined){const l=Math.hypot(...rd),d=rd.map(q=>q/l),X=[d[2],0,-d[0]],m=Math.hypot(...X)||1;X.forEach((q,i)=>X[i]=q/m);const Y=[d[1]*X[2]-d[2]*X[1],d[2]*X[0]-d[0]*X[2],d[0]*X[1]-d[1]*X[0]];const L=RUNE[rune],P=[];for(let i=0;i<L.length-1;i++)for(let k=0;k<3;k++){const t=k/3;P.push([mix(L[i][0],L[i+1][0],t),mix(L[i][1],L[i+1][1],t)]);}P.push(L[L.length-1]);G.path(b,P.map(q=>[...at(d[0]+(X[0]*q[0]+Y[0]*q[1])*rs,d[1]+(X[1]*q[0]+Y[1]*q[1])*rs,d[2]+(X[2]*q[0]+Y[2]*q[1])*rs,1.02),rw*1.45*(q===P[0]||q===P[P.length-1]?.3:1)]),'mag',6,2);}};
const OUT={
voltar(G,P){pauld(G,P,'plate','trim',1.18);vambrace(G,'plate','trim');greave(G,'plate','trim');belt2(G,'leather','trim',{w:.026});furRing(G,2,[0,1.5,-.008],[.158,.13],30,.055,'fur');
 // cuirassa: pectorals, plastró i faldons de pells
 two(s=>{G.panel('T',1,'plate',sd(s,.045,1.3),u=>[1.325+.03*abs(u),1.452-.012*abs(u)],.013,{bulge:.008,nu:16,nv:10});for(let i=0;i<3;i++)G.panel('T',1,'plate',sd(s,.03,.72-.07*i),[1.262-.07*i,1.318-.07*i],.011,{bulge:.006,nu:12,nv:7,bev:.22});
  G.panel('T',1,'trim',sd(s,.02,1.34),u=>[1.31+.03*abs(u),1.324+.03*abs(u)],.02,{nu:16,nv:4,bev:.3});G.panel('L',s,'main',[-1.0,1.5],u=>[.66+.03*abs(u),.96],.02,{nu:14,nv:10,bev:.12,fn:(a,y)=>.004*sin(a*9)});G.panel('L',s,'trim',[-1.0,1.5],u=>[.65+.03*abs(u),.672+.03*abs(u)],.026,{nu:14,nv:4,bev:.3});
  G.panel('A',s,'trim',PP,[1.225,1.243],.007,{nu:18,nv:4,bev:.3});});
 G.ball(2,[0,1.375,.158],[.026,.026,.013],'glow',null,12,8);G.torus(2,[0,1.375,.153],.032,.007,'trim',[PI/2,0,0],20,6);},
nexar(G,P){pauld(G,P,'main','acc',1.12,{n:2,tilt:.3});vambrace(G,'main','acc',{h:.016,flare:.02});
 two(s=>{G.panel('T',1,'main',sd(s,.24,1.42),u=>[1.315+.04*(u*s*.5+.5),1.468],.024,{bulge:.012,nu:16,nv:12,bev:.12});G.panel('T',1,'dark',sd(s,1.35,2.2),[1.12,1.42],.008,{nu:10});
  for(let i=0;i<3;i++){G.panel('T',1,'dark',sd(s,.04,.5),[1.235-.065*i,1.288-.065*i],.011,{bulge:.005,nu:8,nv:6,bev:.2});G.panel('T',1,'main',sd(s,.56,1.45),[1.238-.068*i,1.3-.068*i],.015-.002*i,{nu:12,nv:6,bev:.16});}
  G.panel('T',1,'glow',sd(s,.3,1.3),[1.303,1.309],.014,{nu:14,nv:4,bev:.3});
  G.panel('A',s,'main',[-.5,2.2],[1.225,1.355],.012,{bulge:.006,nu:12});G.panel('A',s,'glow',[.7,.95],[1.24,1.34],.019,{nu:4,nv:6,bev:.3});
  G.panel('L',s,'main',[-1.35,2.1],u=>[.6+.03*abs(u),.87-.03*u*s],.016,{bulge:.006,nu:20,nv:14,bev:.1});G.panel('L',s,'dark',[-.12,.12],[.64,.8],.021,{nu:5,nv:8,bev:.3});G.panel('L',s,'acc',[1.2,1.95],[.72,.82],.026,{nu:8,nv:6,bev:.25});
  G.panel('L',s,'main',PP,[.115,.43],.018,{nu:24,nv:14,bev:.08,fn:(a,y)=>.01*Math.exp(-a*a*8)+.012*Math.exp(-(((y-.33)/.08)**2))*(cos(a)<0?1:.2)});G.panel('L',s,'glow',[-.1,.1],[.2,.36],.034,{nu:4,nv:8,bev:.3});G.panel('L',s,'acc',PP,[.112,.13],.024,{nu:20,nv:4,bev:.3});
  G.panel('L',s,'main',[-.85,.85],u=>[.465+.02*abs(u),.565-.02*abs(u)],.022,{bulge:.014,nu:12,nv:8});});
 belt2(G,'dark','acc');G.cyl(2,[0,1.392,.142],.042,.05,.036,'dark',[PI/2,0,0],24);G.torus(2,[0,1.392,.162],.036,.0065,'main',[PI/2,0,0],24,6);G.cyl(2,[0,1.392,.158],.026,.026,.014,'glow',[PI/2,0,0],3);G.torus(2,[0,1.392,.162],.027,.003,'glow',[PI/2,0,0],24,5);},
aegis(G,P){kit(G,P,{heavy:1,emblem:'porta',sh:1.12});two(s=>{G.panel('T',1,'plate',s>0?(v=>[mix(2.55,2.05,v),2.95]):(v=>[-2.95,-mix(2.55,2.05,v)]),[1.3,1.475],.013,{bulge:.008,nu:12,nv:11,bev:.14});for(let i=0;i<2;i++)G.dome(s,'plate',[.112-.004*i,.09,.118-.004*i],[-.52-.3*i,-.16-.3*i],[-1.3,1.3],{tilt:.42,nu:22,nv:7,c:[0,1.462-.008*i,0]});
  G.panel('L',s,'trim',[-1.1,1.1],u=>[.598-.045*abs(u),.61-.045*abs(u)],.034,{nu:10,nv:4,bev:.3});});for(let i=0;i<6;i++)G.panel('T',1,i%2?'trim':'plate',[PI-.13+.008*i,PI+.13-.008*i],[1.07+.066*i,1.125+.066*i],.018,{bulge:.006,nu:7,nv:6,bev:.28});},
arcan(G,P){pauld(G,P,'dark','trim',1.02,{n:3,tilt:.38});vambrace(G,'dark','trim',{h:.014,flare:.022,y:[.915,1.11]});greave(G,'dark','trim',{h:.015,ridge:.018});
 two(s=>{G.panel('T',1,'main',sd(s,.02,1.5),u=>[1.315,1.48],.01,{bulge:.007,nu:18,nv:11,bev:.1});G.panel('T',1,'strap',s>0?(v=>[mix(.05,1.25,v),mix(.3,1.45,v)]):(v=>[-mix(.3,1.45,v),-mix(.05,1.25,v)]),[1.2,1.5],.02,{nu:5,nv:16,bev:.25});G.panel('T',1,'trim',s>0?(v=>[mix(.42,.2,v),mix(.48,.26,v)]):(v=>[-mix(.48,.26,v),-mix(.42,.2,v)]),[1.08,1.31],.009,{nu:4,nv:12,bev:.3});
  for(let i=0;i<2;i++)G.panel('T',1,'trim',sd(s,.0,.5),u=>{const a=u*s*.5+.5;return[1.18-.07*i+.07*a,1.189-.07*i+.07*a];},.01,{nu:9,nv:4,bev:.3});const c=[s*.135,1.478,.118];G.cyl(2,c,.03,.034,.026,'trim',[PI/2,0,s*-.3],18);G.cyl(2,[c[0],c[1],c[2]+.012],.019,.019,.014,'glow',[PI/2,0,s*-.3],14);
  G.panel('A',s,'glow',[1.2,1.4],[.95,1.08],.034,{nu:4,nv:9,bev:.3});G.panel('A',s,'glow',[.4,.56],[.97,1.05],.026,{nu:4,nv:7,bev:.3});G.panel('A',s,'trim',PP,[1.2,1.215],.01,{nu:16,nv:4,bev:.3});G.panel('L',s,'glow',[.7,.86],[.2,.36],.026,{nu:4,nv:9,bev:.3});G.ball(s>0?11:14,[s*P.hw,.4,.092],[.015,.021,.009],'glow',null,6,5);G.panel('L',s,'strap',PP,u=>[.74+.03*u,.765+.03*u],.012,{nu:18,nv:4,bev:.3});
  // faldó obert amb vora daurada
  G.grid(16,18,(u,v)=>{const t=s>0?.5+u*(PI-.5):PI+u*(PI-.5),q=.16+.17*v**.85+.014*sin(t*8)*v;return[sin(t)*q*1.05,1.035-.76*v-.05*v*v*Math.max(0,sin(t*s)),cos(t)*q*.9];},(u,v)=>v>.93||(s>0?u<.07:u>.93)?'trim':'cape',(x,y)=>[0,.45+.5*Math.min(1,Math.max(0,(y-.7)/.33)),s>0?10:13],{wrap:false,flut:(u,v)=>v*v*.45});});
 // davantal central i fermall
 G.grid(8,16,(u,v)=>{const w=mix(.075,.092,v),x=(u-.5)*2,p=v>.86?1-(v-.86)/.14*abs(x)*.6:1;return[x*w*(v>.93?1-(v-.93)*9:1),1.02-.56*v*p,.15+.045*v-.02*x*x];},(u,v)=>u<.12||u>.88||v>.9?'trim':'sash',()=>[0,1,0],{wrap:false,flut:(u,v)=>v*v*.3});
 G.panel('T',1,'sash',PP,[1.0,1.075],.017,{nu:36,nv:7,fn:(a,y)=>.004*sin(y*160+a*3)});G.panel('T',1,'strap',PP,[1.02,1.05],.024,{nu:36,nv:5,bev:.25});G.box(0,[0,1.035,.158],[.04,.052,.016],'trim',[0,0,0],1.6,8,6);G.ball(0,[0,1.035,.17],[.016,.026,.01],'glow',null,6,6);
 const c=[0,1.385,.165];G.torus(2,c,.058,.0032,'glow',[PI/2,0,0],36,5);G.torus(2,c,.038,.0028,'glow',[PI/2,0,0],28,5);for(let i=0;i<8;i++){const t=i/8*PI*2,l=i%2?.018:.032;G.spike(2,[sin(t)*(.06+l/2),c[1]+cos(t)*(.06+l/2),c[2]-.004],.006,l,'glow',[0,0,-t],4);}for(let k=0;k<2;k++)for(let i=0;i<3;i++){const a=(i/3+k/6)*PI*2,b=a+PI*2/3;G.path(2,[[sin(a)*.038,c[1]+cos(a)*.038,c[2],.0022],[sin(b)*.038,c[1]+cos(b)*.038,c[2],.0022]],'glow',4,2);}},
vertex(G,P){two(s=>{ // vestit ajustat: canvis de color amb filet, llançafils i sola
  G.panel('T',1,'acc',s>0?(v=>[mix(.5,1.12,v**.8),mix(.545,1.17,v**.8)]):(v=>[-mix(.545,1.17,v**.8),-mix(.5,1.12,v**.8)]),[1.0,1.36],.0035,{nu:4,nv:18,bev:.3});
  G.panel('A',s,'acc',PP,[1.262,1.27],.0035,{nu:18,nv:4,bev:.3});G.panel('A',s,'acc',PP,[1.092,1.1],.0035,{nu:18,nv:4,bev:.3});G.panel('L',s,'acc',PP,u=>[.47-.05*u*u,.478-.05*u*u],.0035,{nu:22,nv:4,bev:.3});
  G.panel('A',s,'rim',PP,[.925,.96],.011,{nu:20,nv:6,bev:.25});G.panel('A',s,'rim',[-1.1,.4],[.915,.985],.017,{nu:9,nv:8,bev:.25});G.panel('A',s,'glow',[-.6,-.1],[.935,.965],.021,{nu:6,nv:5,bev:.3});G.panel('L',s,'rim',PP,[.035,.06],.006,{nu:20,nv:4,bev:.3});});
  // emblema propi: una V de dos galons que baixa fins al melic
  const z=u=>.16-.32*u*u;two(s=>{for(const[y,w]of[[0,.0105],[-.052,.0065]])G.path(2,[[s*.118,1.47+y,z(.118),w*.5],[s*.06,1.405+y,z(.06),w],[0,1.33+y,z(0),w*1.1]],'emb',6,3);});
 },
solara(G,P){kit(G,P,{emblem:'sun'});two(s=>{for(let i=0;i<5;i++)G.spike(s>0?4:7,[s*(P.sw+.06+.016*i),1.545-.034*i,-.05+.022*i],.0145,.19-.022*i,'plate',[(i-1.5)*.2-.1,0,-s*(.5+.3*i)],4);for(let i=0;i<3;i++)G.panel('L',s,i%2?'dark':'plate',[-.9+.95*i,0+.95*i],u=>[.74-.08*(1-abs(u))+.02*i,.955],.02+.003*(i%2),{nu:9,nv:10,bev:.18});});
 for(let i=0;i<5;i++)G.panel('T',1,'plate',[PI-.16+.022*i,PI+.16-.022*i],u=>[1.09+.056*i+.01*abs(u),1.135+.056*i+.01*abs(u)],.012,{bulge:.004,nu:7,nv:5,bev:.28});},
hawker(G,P){vambrace(G,'plate','acc');greave(G,'plate','trim',{h:.01});belt2(G,'dark','acc');G.dome(1,'plate',[.094,.08,.098],[-.15,1.5],[-PI,PI],{tilt:.42,nu:24,nv:11});G.dome(1,'acc',[.099,.082,.103],[-.17,-.08],[-PI,PI],{tilt:.42,nu:24,nv:4,th:.007});
 G.panel('T',1,'plate',[-1.35,1.35],u=>[1.3,1.46-.01*abs(u)],.012,{nu:26,nv:12,bev:.1});two(s=>{for(let i=0;i<3;i++)G.panel('T',1,'dark',sd(s,.06,1.2),[1.23-.062*i,1.282-.062*i],.01,{nu:14,nv:6,bev:.18,bulge:.003});G.panel('T',1,'dark',sd(s,.62,.98),[.965,1.045],.032,{nu:7,nv:7,bev:.22});G.panel('T',1,'trim',sd(s,.74,.86),[1.0,1.02],.039,{nu:4,nv:4,bev:.3});G.panel('T',1,'dark',sd(s,1.3,1.75),[.965,1.045],.032,{nu:7,nv:7,bev:.22});
  G.panel('L',s,'dark',PP,[.74,.765],.009,{nu:18,nv:4,bev:.3});G.panel('A',s,'dark',PP,[1.225,1.25],.008,{nu:16,nv:4,bev:.3});});
 G.panel('L',-1,'plate',[.9,2.0],[.68,.86],.02,{nu:9,nv:10,bev:.2});for(let i=0;i<4;i++)G.panel('L',-1,i%2?'acc':'trim',[1.02+.22*i,1.12+.22*i],[.72,.89],.029,{nu:3,nv:8,bev:.35});
 // bandolera
 G.panel('T',1,'dark',v=>[mix(-.95,.75,v),mix(-.68,1.0,v)],[1.06,1.49],.021,{nu:6,nv:24,bev:.25});G.panel('T',1,'acc',v=>[mix(-.86,.84,v),mix(-.8,.9,v)],[1.06,1.49],.025,{nu:3,nv:24,bev:.4});G.panel('T',1,'trim',[-.12,.2],[1.27,1.315],.029,{nu:7,nv:6,bev:.25});},
ragnor_h(G,P){{const X=P.sw;stone(G,4,[X+.03,1.5,0],[.13,.115,.135],31,{moss:1,rune:0,rd:[.5,.05,1],rs:.75});stone(G,4,[X-.06,1.57,-.02],[.085,.06,.1],77,{moss:.7});for(const s of[1,-1]){stone(G,s>0?5:8,[s*(X+.01),1.05,0],[.088,.115,.092],37+s,{rune:s>0?4:2,rd:[s*.4,0,1],rs:.75,moss:s>0?.6:.2});stone(G,s>0?11:14,[s*(P.hw),.3,.01],[.09,.14,.095],61+s,{rune:3,rd:[s*.4,.1,1],rs:.7});}G.ball(2,[0,1.41,.145],[.02,.028,.01],'mag',null,6,5);}belt2(G,'dark','trim');two(s=>{ // jaqueta oberta damunt la samarreta
  G.panel('T',1,'main',s>0?(v=>[mix(.62,.3,v),3.2]):(v=>[-3.2,-mix(.62,.3,v)]),[1.0,1.5],.016,{nu:26,nv:20,bev:.07,fn:(a,y)=>.005*sin(y*32+a*3)*Math.max(0,1.25-y)*4});G.panel('T',1,'dark',s>0?(v=>[mix(.6,.27,v),mix(.66,.62,v)]):(v=>[-mix(.66,.62,v),-mix(.6,.27,v)]),[1.02,1.51],.023,{nu:6,nv:18,bev:.25});
  G.panel('T',1,'main',sd(s,.7,1.15),[1.3,1.38],.024,{nu:9,nv:7,bev:.2});G.panel('T',1,'dark',sd(s,.68,1.17),[1.365,1.388],.028,{nu:9,nv:4,bev:.3});
  G.panel('A',s,'main',PP,[1.07,1.5],.014,{nu:20,nv:18,bev:.06,fn:(a,y)=>.005*sin(y*70+a*2)*Math.exp(-(((y-1.17)/.07)**2))});for(let i=0;i<2;i++)G.panel('A',s,'main',PP,[1.055+.028*i,1.09+.028*i],.024,{nu:18,nv:5,bev:.3});
  G.panel('L',s,'dark',PP,[.12,.96],.006,{nu:20,nv:26,bev:.04,fn:(a,y)=>.006*sin(y*60+a*2)*Math.exp(-(((y-.5)/.1)**2))+.007*sin(y*85+a)*Math.exp(-(((y-.17)/.06)**2))});G.panel('L',s,'main',PP,[.095,.24],.013,{nu:20,nv:8,bev:.12});
  G.panel('A',s,'glow',PP,[.913,.928],.008,{nu:16,nv:4,bev:.3});G.panel('A',s,'trim',PP,[.93,.94],.007,{nu:16,nv:4,bev:.3});});},
ragnor(G,P){stone(G,2,[0,1.5,-.17],[.33,.2,.17],3,{moss:1});stone(G,1,[0,1.2,-.13],[.2,.14,.11],9);G.path(2,[[0,1.5,.225,.004],[-.012,1.42,.26,.017],[.01,1.34,.262,.022],[-.005,1.25,.235,.003]],'mag',7,4);
 two(s=>{const q=s>0?0:40;stone(G,2,[s*.165,1.41,.135],[.165,.125,.125],11+q,{rune:s>0?1:0,rd:[s*.15,.1,1],rs:.55,rot:[-.12,s*.12,s*.06],moss:s>0?.75:.3});stone(G,2,[s*.215,1.57,.02],[.15,.085,.15],15+q,{moss:.8});for(let i=0;i<3;i++)stone(G,i<2?1:0,[s*.085,1.235-.088*i,.155-.008*i],[.083,.046,.07],21+i+q);for(let i=0;i<2;i++)stone(G,1,[s*.215,1.2-.12*i,.05],[.075,.065,.12],27+i+q);
  const A=s>0?4:7,X=s*P.sw;stone(G,A,[X+s*.05,1.51,0],[.205,.185,.205],31+q,{moss:1.05,rune:s>0?0:1,rd:[s*.4,.05,1],rs:.75,rw:.012});stone(G,A,[X+s*.02,1.28,.01],[.12,.1,.125],35+q,{rune:3,rd:[s*.3,0,1],rs:.7});
  stone(G,A+1,[X+s*.03,1.08,.0],[.165,.155,.17],37+q,{moss:.6,rune:4,rd:[s*.35,.05,1],rs:.75,rw:.012});stone(G,A+1,[X+s*.02,.95,.0],[.14,.09,.15],41+q,{rune:2,rd:[s*.2,0,1],rs:.8});
  const H=[X+s*.02,.8,.015];stone(G,A+2,H,[.13,.105,.15],43+q,{rune:3,rd:[s,.1,.35],rs:.6});for(let i=0;i<4;i++){stone(G,A+2,[H[0]-s*.0,H[1]-.045,H[2]+.105-.07*i],[.115,.075,.04],47+i+q);}stone(G,A+2,[H[0]-s*.1,H[1]-.0,H[2]+.1],[.045,.075,.05],52+q);
  const L=s>0?10:13,x=s*P.hw;stone(G,L,[x+s*.03,.8,.02],[.145,.155,.165],55+q,{moss:s>0?.3:.9,rune:3,rd:[s*.3,0,1],rs:.8});stone(G,L+1,[x+s*.02,.5,.07],[.11,.1,.11],59+q);stone(G,L+1,[x+s*.025,.28,.01],[.145,.165,.155],61+q,{moss:.5,rune:s>0?2:3,rd:[s*.4,.1,1],rs:.8});for(let i=0;i<3;i++)stone(G,L+2,[x+s*.02+(i-1)*.085,.06,.17],[.05,.065,.1],65+i+q);stone(G,L+2,[x+s*.02,.09,.0],[.135,.09,.15],69+q);
 });stone(G,0,[0,.96,.1],[.13,.1,.1],71);stone(G,0,[0,.98,-.1],[.19,.1,.1],73);},
noxar(G,P){greave(G,'plate','trim',{h:.009,ridge:.016});belt2(G,'dark','glow',{w:.015});two(s=>{
  G.panel('T',1,'plate',s>0?(v=>[.05+.12*v,1.35]):(v=>[-1.35,-.05-.12*v]),u=>[1.32+.06*(u*s*.5+.5),1.47],.012,{bulge:.006,nu:16,nv:12,bev:.12});G.panel('T',1,'line',s>0?(v=>[.05+.12*(1-v)*0,1.38]):(v=>[-1.38,-.05]),u=>[1.308+.06*(u*s*.5+.5),1.314+.06*(u*s*.5+.5)],.009,{nu:16,nv:4,bev:.35});
  for(let i=0;i<4;i++)G.panel('T',1,'mask',sd(s,.05,.85-.08*i),u=>[1.24-.054*i+.02*(u*s*.5+.5),1.288-.054*i+.02*(u*s*.5+.5)],.009,{nu:12,nv:6,bev:.2});G.panel('T',1,'plate',sd(s,.95,1.7),[1.1,1.33],.008,{nu:10,nv:12});G.panel('T',1,'line',s>0?(v=>[.84-.1*(1-v),.89-.1*(1-v)]):(v=>[-.89+.1*(1-v),-.84+.1*(1-v)]),[1.05,1.32],.008,{nu:3,nv:14,bev:.4});
  // espatlleres i avantbraços de plomes
  G.dome(s,'plate',[.088,.076,.092],[.1,1.5],[-PI,PI],{tilt:.45,nu:22,nv:10});for(let r=0;r<2;r++)for(let i=0;i<5;i++){const t=-1.05+i*.52,c=cos(t),q=sin(t),b=s>0?4:7;G.path(b,[[s*(P.sw+.055*c),1.47-.02*r,q*.075,.014],[s*(P.sw+.085*c+.01),1.41-.045*r,q*.092-.008,.015],[s*(P.sw+.1*c+.018),1.335-.055*r,q*.1-.03,.001]],r?'mask':'plate',5,4);}
  G.panel('A',s,'plate',PP,[.915,1.09],.008,{nu:18,nv:10,bev:.1,fn:(a,y)=>.01*(y-.915)/.175});for(let i=0;i<4;i++)G.path(s>0?5:8,[[s*(P.sw+.045),.955+.035*i,-.02,.009],[s*(P.sw+.075),.985+.036*i,-.05,.008],[s*(P.sw+.088),1.03+.04*i,-.095,.0008]],'trim',5,4);G.panel('A',s,'line',PP,[1.082,1.089],.018,{nu:16,nv:4,bev:.35});
  G.panel('A',s,'plate',[.2,2.6],[1.23,1.35],.007,{nu:10,nv:9});G.panel('L',s,'plate',[-.9,1.9],u=>[.62+.04*abs(u),.86],.009,{nu:14,nv:12,bulge:.004});G.panel('L',s,'line',[-.95,1.95],u=>[.607+.04*abs(u),.614+.04*abs(u)],.009,{nu:14,nv:4,bev:.35});});
 G.panel('T',1,'glow',v=>[-.09*Math.min(v,1-v)*2-.004,.09*Math.min(v,1-v)*2+.004],[1.36,1.455],.012,{nu:4,nv:10,bev:.3});},
};
export default OUT;
