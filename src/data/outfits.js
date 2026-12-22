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
aegis(G,P){ // esquena: omòplats, columna blindada i corretges creuades
 two(s=>{G.panel('T',1,'plate',s>0?(v=>[mix(2.55,2.05,v),2.95]):(v=>[-2.95,-mix(2.55,2.05,v)]),[1.3,1.475],.013,{bulge:.008,nu:12,nv:11,bev:.14});G.panel('T',1,'trim',s>0?(v=>[mix(2.55,2.05,v)-.05,mix(2.55,2.05,v)+.02]):(v=>[-mix(2.55,2.05,v)-.02,-mix(2.55,2.05,v)+.05]),[1.3,1.475],.018,{nu:4,nv:10,bev:.35});G.panel('T',1,'dark',s>0?(v=>[mix(1.95,2.9,v),mix(2.1,3.05,v)]):(v=>[-mix(2.1,3.05,v),-mix(1.95,2.9,v)]),[1.06,1.31],.012,{nu:5,nv:14,bev:.3});});
 for(let i=0;i<6;i++)G.panel('T',1,i%2?'trim':'plate',[PI-.13+.008*i,PI+.13-.008*i],[1.07+.066*i,1.125+.066*i],.018,{bulge:.006,nu:7,nv:6,bev:.28});pauld(G,P,'plate','trim',1.08);vambrace(G,'dark','trim');greave(G,'plate','trim');belt2(G,'dark','trim');
 two(s=>{G.panel('T',1,'plate',sd(s,.03,1.4),u=>[1.315+.02*abs(u),1.47],.016,{bulge:.009,nu:18,nv:12,bev:.12});for(let i=0;i<4;i++)G.panel('T',1,'main',sd(s,.03,1.15),u=>[1.255-.056*i-.012*abs(u),1.31-.056*i-.012*abs(u)],.012+.002*(3-i),{nu:14,nv:6,bev:.2});
  G.panel('T',1,'acc',sd(s,1.2,1.52),[1.07,1.3],.012,{nu:6,nv:10});G.panel('L',s,'dark',PP,[.755,.785],.01,{nu:18,nv:5,bev:.25});G.panel('L',s,'dark',[.9,2.1],[.71,.83],.03,{nu:8,nv:8,bev:.25});G.panel('L',s,'trim',[1.35,1.65],[.79,.815],.036,{nu:4,nv:4,bev:.3});G.panel('L',s,'main',[-1.1,1.2],[.6,.72],.01,{nu:12,nv:8,bulge:.004});
  G.panel('T',1,'dark',sd(s,.55,.72),[1.32,1.5],.026,{nu:5,nv:12,bev:.3});G.panel('T',1,'trim',sd(s,.53,.74),[1.4,1.425],.031,{nu:6,nv:5,bev:.3});G.panel('T',1,'dark',sd(s,.6,.95),[.985,1.05],.034,{nu:7,nv:7,bev:.25});G.panel('T',1,'dark',sd(s,1.3,1.75),[.975,1.05],.034,{nu:7,nv:7,bev:.25});});
 G.torus(2,[0,1.398,.15],.037,.006,'trim',[PI/2,0,0],24,6);G.cyl(2,[0,1.398,.148],.032,.036,.016,'acc',[PI/2,0,0],20);for(let i=0;i<5;i++){const t=i/5*PI*2;G.spike(2,[sin(t)*.012,1.398+cos(t)*.012,.158],.009,.026,'trim',[0,0,-t],4);}},
arcan(G,P){two(s=>{G.panel('T',1,'trim',s>0?(v=>[mix(.62,.16,v),mix(.72,.27,v)]):(v=>[-mix(.72,.27,v),-mix(.62,.16,v)]),[1.05,1.5],.012,{nu:5,nv:18,bev:.3});G.panel('T',1,'main',s>0?(v=>[mix(.75,.3,v),mix(1.25,.75,v)]):(v=>[-mix(1.25,.75,v),-mix(.75,.3,v)]),[1.08,1.5],.014,{nu:9,nv:18,bulge:.004});
  // espatlleres de tela rígida amb vora brodada
  G.dome(s,'cape',[.098,.075,.105],[-.32,1.5],[-PI,PI],{tilt:.42,nu:24,nv:12,fn:(t,F)=>.02*Math.max(0,.3-F)+.003*sin(t*8)*Math.max(0,.6-F)});G.dome(s,'trim',[.104,.077,.111],[-.33,-.2],[-PI,PI],{tilt:.42,nu:24,nv:4,th:.007,fn:(t,F)=>.02*Math.max(0,.3-F)+.003*sin(t*8)*Math.max(0,.6-F)});
  for(const y of[1.2,1.15])G.panel('A',s,'trim',PP,[y,y+.009],.009,{nu:16,nv:4,bev:.3});G.panel('A',s,'glow',PP,[1.176,1.181],.01,{nu:16,nv:4,bev:.3});G.panel('L',s,'trim',PP,[.12,.14],.01,{nu:18,nv:4,bev:.3});G.panel('L',s,'main',PP,[.13,.42],.008,{nu:20,nv:10,fn:(a,y)=>.004*sin(y*60)});G.panel('L',s,'trim',PP,[.4,.425],.012,{nu:18,nv:4,bev:.3});});
 for(let i=0;i<4;i++)G.panel('T',1,'dark',[-.16+.02*i,.16-.02*i],[1.12+.075*i,1.18+.075*i],.006,{nu:6,nv:5,bev:.3});
 G.panel('T',1,'sash',PP,[1.0,1.055],.017,{nu:36,nv:7,fn:(a,y)=>.004*sin(y*160+a*3)});G.panel('T',1,'sash',PP,[1.05,1.095],.014,{nu:36,nv:6,fn:(a,y)=>.004*sin(y*170-a*4)});G.torus(0,[-.09,1.035,.128],.028,.008,'trim',[PI/2,0,0],20,6);G.ball(0,[-.09,1.035,.13],[.019,.019,.009],'glow',null,10,8);
 G.ball(2,[0,1.42,.142],[.024,.032,.012],'glow',null,12,8);G.torus(2,[0,1.42,.137],.034,.006,'trim',[PI/2,0,0],20,6);for(let i=0;i<6;i++){const t=i/6*PI*2;G.ball(2,[sin(t)*.046,1.42+cos(t)*.046,.136],.0055,'trim',null,6,4);}},
vertex(G,P){ // esquena: canesú en V, línies de fil i emblema gran
 two(s=>{G.panel('T',1,'acc',s>0?(v=>[mix(3.12,1.75,v),3.18]):(v=>[-3.18,-mix(3.12,1.75,v)]),[1.24,1.5],.004,{nu:14,nv:16,bev:.1});for(let i=0;i<4;i++)seam(G,'T',1,i?'rim':'glow',s>0?[PI-.02,3.02-.0+.5]:[-3.52,-PI+.02],u=>{const a=(u*s+1)/2;return[1.36-.066*i+.075*a,1.369-.066*i+.075*a];},.0085);G.panel('T',1,'dark',s>0?[1.95,2.12]:[-2.12,-1.95],[1.02,1.3],.006,{nu:5,nv:12,bev:.3});});
 G.panel('T',1,'dark',[PI-.07,PI+.07],[1.05,1.46],.009,{nu:5,nv:18,bev:.3});G.panel('T',1,'glow',[PI-.025,PI+.025],[1.12,1.42],.012,{nu:4,nv:14,bev:.35});two(s=>{ // vestit tècnic: canesú, costats, costures i proteccions
  G.panel('T',1,'acc',sd(s,.02,1.5),u=>[1.425-.035*(1-abs(u)),1.515],.004,{nu:18,nv:8,bev:.12});seam(G,'T',1,'dark',sd(s,.0,1.5),u=>[1.417-.035*(1-abs(u)),1.426-.035*(1-abs(u))],.006);
  G.panel('T',1,'dark',s>0?(v=>[mix(1.05,1.12,v)-.25*sin(v*PI),1.9]):(v=>[-1.9,-mix(1.05,1.12,v)+.25*sin(v*PI)]),[1.0,1.41],.004,{nu:12,nv:16,bev:.12});for(let i=0;i<4;i++)seam(G,'T',1,'acc',sd(s,1.1,1.62),[1.08+.06*i,1.088+.06*i],.007);
  G.panel('A',s,'dark',[.5,2.5],[1.25,1.42],.004,{nu:10,nv:10});seam(G,'A',s,'acc',[1.35,1.6],[1.2,1.43],.007);G.panel('A',s,'dark',[-3.9,-2.2],[1.12,1.2],.012,{bulge:.008,nu:9,nv:7,bev:.25});
  G.panel('L',s,'dark',[.95,2.15],[.56,.93],.004,{nu:10,nv:14,bev:.15});seam(G,'L',s,'acc',[1.42,1.6],[.6,.9],.0065);G.panel('L',s,'acc',[-.8,.8],u=>[.452+.025*abs(u),.57-.025*abs(u)],.012,{bulge:.01,nu:12,nv:8,bev:.22});G.panel('L',s,'dark',[-.4,.4],[.49,.53],.022,{nu:7,nv:5,bev:.3});
  G.panel('L',s,'main',[-.55,.55],u=>[.17,.4-.02*abs(u)],.006,{nu:10,nv:10});G.panel('L',s,'acc',PP,[.095,.15],.012,{nu:20,nv:6,fn:(a,y)=>.004*sin(y*200)});
  // llançafils
  G.panel('A',s,'rim',PP,[.918,.95],.009,{nu:18,nv:5,bev:.2});G.panel('A',s,'rim',[-.7,.9],[.93,1.03],.014,{nu:10,nv:9,bev:.2});G.panel('A',s,'acc',[-.4,.6],[.965,1.015],.021,{nu:8,nv:6,bev:.25});G.panel('A',s,'glow',[-.1,.3],[.944,.956],.021,{nu:5,nv:4,bev:.3});
  for(let i=0;i<4;i++)G.path(s>0?12:15,[[s*P.hw-.02,.075+.004*i,.02+.018*i,.0032],[s*P.hw,.092-.009*i,.025+.018*i,.0036],[s*P.hw+.02,.075+.002*i,.02+.018*i,.0032]],'lens',5,3);});
 // emblema: fil i vèrtex
 for(let i=0;i<3;i++)two(s=>G.panel('T',1,i?'acc':'glow',sd(s,-.015,.72-.13*i),u=>{const a=(u*s+1)/2;return[1.27-.052*i+.085*a*(1-.13*i),1.292-.052*i+.085*a*(1-.13*i)-.008*a];},.009,{nu:12,nv:5,bev:.3}));
 G.panel('T',1,'dark',PP,[1.0,1.028],.007,{nu:32,nv:4,bev:.3});},
solara(G,P){ // esquena: sol cisellat i tirants daurats
 two(s=>{G.panel('T',1,'trim',s>0?(v=>[mix(2.95,2.2,v),mix(3.07,2.34,v)]):(v=>[-mix(3.07,2.34,v),-mix(2.95,2.2,v)]),[1.06,1.48],.008,{nu:4,nv:18,bev:.35});G.panel('T',1,'main',s>0?(v=>[mix(3.05,2.42,v),3.18]):(v=>[-3.18,-mix(3.05,2.42,v)]),[1.04,1.36],.005,{nu:9,nv:14,bev:.12});});
 for(let i=0;i<5;i++)G.panel('T',1,'plate',[PI-.16+.022*i,PI+.16-.022*i],u=>[1.09+.056*i+.01*abs(u),1.135+.056*i+.01*abs(u)],.012,{bulge:.004,nu:7,nv:5,bev:.28});two(s=>{G.dome(s,'plate',[.082,.072,.086],[.05,1.5],[-PI,PI],{tilt:.5,nu:22,nv:10});G.dome(s,'trim',[.088,.074,.092],[.02,.13],[-PI,PI],{tilt:.5,nu:22,nv:4,th:.007});for(let i=0;i<4;i++)G.spike(s>0?4:7,[s*(P.sw+.055+.012*i),1.525-.028*i,-.045+.03*i],.013,.12-.014*i,'plate',[(i-1.5)*.25,0,-s*(.75+.28*i)],6);
  G.panel('T',1,'plate',sd(s,.03,1.35),u=>[1.318+.035*abs(u),1.418+.03*(1-abs(u))],.01,{bulge:.006,nu:18,nv:12,bev:.12});G.panel('T',1,'trim',sd(s,.02,1.5),u=>[1.305+.035*abs(u),1.32+.035*abs(u)],.015,{nu:16,nv:4,bev:.3});
  G.panel('T',1,'trim',s>0?(v=>[mix(.12,.62,v),mix(.17,.68,v)]):(v=>[-mix(.17,.68,v),-mix(.12,.62,v)]),[1.05,1.3],.007,{nu:4,nv:14,bev:.35});
  // faldons de raigs
  for(let i=0;i<3;i++)G.panel('L',s,i%2?'dark':'plate',[-1.0+.95*i,-.1+.95*i],u=>[.79-.05*(1-abs(u))+.02*i,.955],.016+.003*(i%2),{nu:9,nv:10,bev:.18});G.panel('L',s,'trim',PP,[.6,.622],.008,{nu:20,nv:4,bev:.3});});
 vambrace(G,'plate','glow',{h:.007,flare:.018});greave(G,'plate','trim',{h:.01,ridge:.014});belt2(G,'trim','glow',{w:.016});
 G.ball(2,[0,1.383,.156],[.02,.02,.012],'glow',null,12,8);for(let i=0;i<12;i++){const t=i/12*PI*2,l=i%2?.026:.042;G.spike(2,[sin(t)*(.02+l/2),1.383+cos(t)*(.02+l/2),.152],.0065,l,'trim',[0,0,-t],4);}},
hawker(G,P){vambrace(G,'plate','acc');greave(G,'plate','trim',{h:.01});belt2(G,'dark','acc');G.dome(1,'plate',[.094,.08,.098],[-.15,1.5],[-PI,PI],{tilt:.42,nu:24,nv:11});G.dome(1,'acc',[.099,.082,.103],[-.17,-.08],[-PI,PI],{tilt:.42,nu:24,nv:4,th:.007});
 G.panel('T',1,'plate',[-1.35,1.35],u=>[1.3,1.46-.01*abs(u)],.012,{nu:26,nv:12,bev:.1});two(s=>{for(let i=0;i<3;i++)G.panel('T',1,'dark',sd(s,.06,1.2),[1.23-.062*i,1.282-.062*i],.01,{nu:14,nv:6,bev:.18,bulge:.003});G.panel('T',1,'dark',sd(s,.62,.98),[.965,1.045],.032,{nu:7,nv:7,bev:.22});G.panel('T',1,'trim',sd(s,.74,.86),[1.0,1.02],.039,{nu:4,nv:4,bev:.3});G.panel('T',1,'dark',sd(s,1.3,1.75),[.965,1.045],.032,{nu:7,nv:7,bev:.22});
  G.panel('L',s,'dark',PP,[.74,.765],.009,{nu:18,nv:4,bev:.3});G.panel('A',s,'dark',PP,[1.225,1.25],.008,{nu:16,nv:4,bev:.3});});
 G.panel('L',-1,'plate',[.9,2.0],[.68,.86],.02,{nu:9,nv:10,bev:.2});for(let i=0;i<4;i++)G.panel('L',-1,i%2?'acc':'trim',[1.02+.22*i,1.12+.22*i],[.72,.89],.029,{nu:3,nv:8,bev:.35});
 // bandolera
 G.panel('T',1,'dark',v=>[mix(-.95,.75,v),mix(-.68,1.0,v)],[1.06,1.49],.021,{nu:6,nv:24,bev:.25});G.panel('T',1,'acc',v=>[mix(-.86,.84,v),mix(-.8,.9,v)],[1.06,1.49],.025,{nu:3,nv:24,bev:.4});G.panel('T',1,'trim',[-.12,.2],[1.27,1.315],.029,{nu:7,nv:6,bev:.25});},
ragnor_h(G,P){belt2(G,'dark','trim');two(s=>{ // jaqueta oberta damunt la samarreta
  G.panel('T',1,'main',s>0?(v=>[mix(.62,.3,v),3.2]):(v=>[-3.2,-mix(.62,.3,v)]),[1.0,1.5],.016,{nu:26,nv:20,bev:.07,fn:(a,y)=>.005*sin(y*32+a*3)*Math.max(0,1.25-y)*4});G.panel('T',1,'dark',s>0?(v=>[mix(.6,.27,v),mix(.66,.62,v)]):(v=>[-mix(.66,.62,v),-mix(.6,.27,v)]),[1.02,1.51],.023,{nu:6,nv:18,bev:.25});
  G.panel('T',1,'main',sd(s,.7,1.15),[1.3,1.38],.024,{nu:9,nv:7,bev:.2});G.panel('T',1,'dark',sd(s,.68,1.17),[1.365,1.388],.028,{nu:9,nv:4,bev:.3});
  G.panel('A',s,'main',PP,[1.07,1.5],.014,{nu:20,nv:18,bev:.06,fn:(a,y)=>.005*sin(y*70+a*2)*Math.exp(-(((y-1.17)/.07)**2))});for(let i=0;i<2;i++)G.panel('A',s,'main',PP,[1.055+.028*i,1.09+.028*i],.024,{nu:18,nv:5,bev:.3});
  G.panel('L',s,'dark',PP,[.12,.96],.006,{nu:20,nv:26,bev:.04,fn:(a,y)=>.006*sin(y*60+a*2)*Math.exp(-(((y-.5)/.1)**2))+.007*sin(y*85+a)*Math.exp(-(((y-.17)/.06)**2))});G.panel('L',s,'main',PP,[.095,.24],.013,{nu:20,nv:8,bev:.12});
  G.panel('A',s,'glow',PP,[.913,.928],.008,{nu:16,nv:4,bev:.3});G.panel('A',s,'trim',PP,[.93,.94],.007,{nu:16,nv:4,bev:.3});});},
ragnor(G,P){const N=(a,y)=>.007*sin(a*7+y*31)+.005*sin(a*17-y*47);two(s=>{ // crosta de basalt damunt del magma
  G.panel('T',1,'rock',sd(s,.12,1.35),u=>[1.34+.02*abs(u),1.47],.02,{bulge:.02,nu:16,nv:12,fn:N});for(let i=0;i<3;i++)G.panel('T',1,'rock',sd(s,.08,.62-.05*i),[1.245-.075*i,1.3-.075*i],.014,{bulge:.012,nu:10,nv:7,fn:N,bev:.25});G.panel('T',1,'rock',sd(s,.85,1.5),[1.1,1.29],.016,{bulge:.01,nu:10,nv:10,fn:N});
  G.dome(s,'rock',[.165,.135,.17],[-.2,1.5],[-2.2,2.2],{tilt:.45,nu:22,nv:12,th:.03,fn:(t,F)=>.018*sin(t*5+F*7)+.012*sin(t*11-F*9)});G.panel('A',s,'rock',[.2,2.6],[1.24,1.37],.018,{bulge:.012,nu:12,nv:9,fn:N});
  for(let i=0;i<3;i++)G.panel('A',s,'rock',[-.4,2.7],u=>[.905+.062*i,.957+.062*i],.03-.004*i,{bulge:.01,nu:14,nv:7,fn:N,bev:.22});for(let i=0;i<3;i++)G.spike(s>0?5:8,[s*(P.sw+.15),1.09-.065*i,-.01],.032,.12-.02*i,'rock',[0,0,-s*(1.05-.1*i)],5);
  G.panel('L',s,'rock',[-.9,1.9],u=>[.68,.85],.022,{bulge:.012,nu:14,nv:10,fn:N});G.panel('L',s,'rock',[-1.1,1.1],u=>[.44+.02*abs(u),.6-.03*abs(u)],.034,{bulge:.02,nu:12,nv:9,fn:N});G.panel('L',s,'rock',[-1.4,1.4],[.14,.42],.022,{bulge:.012,nu:14,nv:12,fn:N});});
 for(let i=0;i<7;i++){const h=.24-.02*abs(i-2.5);G.spike(i<4?2:1,[0,1.57-.08*i,-.2+.016*abs(i-2)],.06,h,'rock',[-.95-.12*i,0,0],5);two(s=>i<5&&G.spike(i<4?2:1,[s*.11,1.52-.085*i,-.17],.038,h*.6,'rock',[-.95-.1*i,0,s*-.35],5));}
 G.ball(2,[0,1.385,.215],[.042,.055,.03],'mag',null,10,8);G.torus(2,[0,1.385,.212],.06,.017,'rock',[PI/2,0,0],14,6);G.panel('T',1,'dark',PP,[.99,1.06],.02,{nu:34,nv:7,fn:N});G.panel('T',1,'rock',[-.3,.3],[.975,1.075],.04,{nu:10,nv:8,bulge:.012});},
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
