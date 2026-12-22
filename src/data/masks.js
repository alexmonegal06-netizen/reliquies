// Màscares i elms dels herois: plans tallats, celles en V, conca fosca i ulls de llum.
import {Head,tone,gauss as g,mix,ss,rnd} from '../gfx/face.js';
const {PI,abs,sin,cos,max,min}=Math,F2=[-PI*.9999,PI*.9999],two=f=>{for(const s of[1,-1])f(s);},sd=(s,a,b)=>s>0?[a,b]:[-b,-a];
// relleu d'una màscara: by/bs línia de la cella, brow voladís, soc conca, keel carena, cheek pòmul, muz morro
const relief=({by=.012,bs=.34,brow=.008,soc=.007,keel=.012,kw=.011,cheek=.006,muz=.006,mw=.03,chin=.004}={})=>(X,Y)=>{const x=abs(X),yb=by+bs*x;let d=0;
  d+=brow*ss(yb+.038,yb+.001,Y)*ss(yb-.0035,yb+.0005,Y)*ss(.078,.058,x);
  d-=soc*ss(yb+.001,yb-.004,Y)*ss(yb-.036,yb-.018,Y)*ss(.004,.012,x)*ss(.072,.058,x);
  const n=ss(by+.03,-.028,Y);d+=keel*max(0,1-x/(kw*(.55+.75*n)))*(.35+.65*n)*ss(-.052,-.03,Y)*ss(.085,.03,Y);
  const yc=-.034+.42*x;d+=cheek*ss(yc-.034,yc-.002,Y)*ss(yc+.016,yc,Y)*ss(.012,.026,x);
  d+=muz*ss(mw+.012,mw-.004,x)*ss(-.028,-.042,Y);d+=chin*max(0,1-x/.026)*ss(-.066,-.08,Y);return d;};
// ull poligonal: fons fosc i llum a dins
const EYE=[[.0115,-.0035],[.0125,.0035],[.053,.0205],[.0555,.0165],[.043,.0025],[.026,-.0055]];
const ray=(P,cx,cy)=>t=>{const c=cos(t),s=-sin(t)*-1;let R=.004;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ax=a[0]-cx,ay=a[1]-cy,dx=b[0]-a[0],dy=b[1]-a[1],D=c*dy-s*dx;if(abs(D)<1e-9)continue;const r=(ax*dy-ay*dx)/D,u=(ax*s-ay*c)/D;if(r>0&&u>=-.001&&u<=1.001)R=r;}return R;};
export const eyes=(H,{P=EYE,k=1,dx=0,dy=0,mat='glow',bed='dark',grow=.0042,h=.0045}={})=>two(s=>{const Q=P.map(p=>[s*(p[0]*k+dx),p[1]*k+dy]),cx=Q.reduce((a,p)=>a+p[0],0)/Q.length,cy=Q.reduce((a,p)=>a+p[1],0)/Q.length;
  const r=ray(Q.map(p=>[p[0],2*cy-p[1]]),cx,cy);if(bed)H.blob(bed,cx,cy,t=>r(t)+grow,h*.45,{nu:44,nv:6});H.blob(mat,cx,cy,r,h,{nu:44,nv:7,dome:.001});});
// costura o filet que segueix la cara
export const seam=(H,L,w=.0016,m='dark',h=.0006)=>two(s=>H.path(L.map((p,i)=>[...H.at(s*p[0],p[1],h),w*(p[2]??1)]),m,5,4));
// cara humana dibuixada i mig antifaç que en deixa veure nas, boca i mandíbula
const person=(G,P,q,t,ey={},br={})=>{const H=new Head(G,P,q);H.sculpt('skin',tone(t)).eyes({tilt:.12,...ey}).brows({a:.3,th:.0045,...br});return H;};
const half=(H,m,{w=1.3,hi=.3,h=.0055,pt=.0,lo=-.02,side=.22}={})=>H.plate(m,[-w,w],u=>{const a=abs(u);return[lo-.17*ss(.03,.28,a)+side*ss(.62,1,a),hi+.14*a+pt*max(0,1-a*4)];},h,{nu:52,nv:14,bev:.1,fk:1});
const face=(G,P,q,r,mat='mask')=>{const H=new Head(G,{...P},{w:.98,jaw:1,chin:.95,...q});const f=relief(r);H.feat=f;H.sculpt(mat);return H;};
// caputxa fonda: vora avançada i punta
const hood=(H,mat,edge,{open=.98,fwd=.03,peak=.02,k=.022}={})=>{const op=y=>(open-.5*max(0,y)**2.4+.12*max(0,-y))*Math.sqrt(max(0,min(1,(1-y)*9))),P=(A,y,e)=>{const p=H.skull(A,y),c=Math.sqrt(max(0,1-y*y)),n=(1-min(1,e*3.2))**2,t=ss(.35,1,y),q=k+.012*sin(min(1,e*2)*PI*.5)+.0024*sin(A*6+y*8);return[p[0]+sin(A)*c*q*(1+.25*n),p[1]+y*q+peak*t*n+.004*t,p[2]+cos(A)*c*q+fwd*n*(.5+.5*t)];};
  H.G.grid(56,30,(u,v)=>{const y=mix(.995,-.985,v),o=op(y),A=mix(PI*2-o,o,u);return H.T(...P(A,y,min(u,1-u)));},mat,3,{wrap:false});
  const E=[];for(let i=-12;i<=12;i++){const y=mix(.985,-.95,abs(i)/12);E.push([...P((i<0?-1:1)*op(y),y,0),.0062]);}H.path(E,edge,7,3);};
// melena d'una sola peça amb onades i puntes, en lloc de tubs
const mane=(H,{mat='hair',len=.4,w=1,lift=0,pts=9,back=.05,y0=.55,n=2}={})=>{for(let c=0;c<n;c++)H.G.grid(72,26,(u,v)=>{const a=PI+(u-.5)*2*(1.95-.2*c),z=abs(((u*pts+c*.5)%1)-.5)*2,L=len*(1-.18*c)*(.72+.28*(1-z)+.12*sin(u*23+c)),t=v*(1-.0),q=max(0,t-.18)/.82,p=H.pt(a,mix(y0+.35,-.15,min(1,t/.3)),.014+.01*c,0),o=1+(.32+.12*c)*w*sin(min(1,q*1.5)*PI/2)*(1-.25*q),f=.006*sin(u*pts*PI*4+q*5);const Y=t<.3?p[1]:mix(-.02,-.02-L,(t-.3)/.7)+lift*q*q;return H.T(p[0]*o*(1+f*9)*(1-.22*q*z),Y,p[2]*o-back*q*q*1.6-f);},mat,3,{wrap:false,flut:(u,v)=>v*v*.5,paint:(x,y,z,u,v)=>{const s=(.72+.45*abs(sin(u*pts*PI*2+c)))*(1-.28*c)*(.85+.35*v);return[s,s,s];}});};
// flames o plomes: fulles planes que surten del cap cap enrere
const blades=(H,n,{mat='hair',len=.2,up=.6,spread=1.7,w=.026,row=3}={})=>{for(let k=0;k<row;k++)for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,r=rnd(i*1.7+k*9),a=t*spread*(1-.12*k)+(k%2?.12:0),y=.62+.1*k-.35*abs(t),p=H.pt(a,min(.96,y),.004,0),L=len*(.75+.5*r)*(1-.35*abs(t)*.6),ux=sin(a)*(.45+.4*abs(t)),uy=up*(1-.45*abs(t))+.14*k,uz=-.75+.1*k;const q=f=>[p[0]+ux*L*f+.012*sin(f*5+i)*f,p[1]+uy*L*(f-.28*f*f),p[2]+uz*L*f];H.lock([p,q(.3),q(.65),q(1)],w*(1-.1*k),{mat,seed:i+k*13,th:.3,sub:4,tip:.01,fl:.4});}};
const shell=(H,m,lo,{h=.013,back=-.55,at=.42,nv=18}={})=>H.plate(m,F2,u=>[mix(lo,back,ss(at-.05,at+.12,abs(u))),.99],h,{nu:56,nv,bev:.06});
// corona de raigs
const rays=(H,n,{y=.05,h=.1,r=.1,w=.0085,mat='trim',da=.2,fall=.012,alt=.35,lean=-.12}={})=>{for(let i=-n;i<=n;i++){const a=i*da,L=(h-fall*abs(i))*(i%2?1-alt:1);H.G.spike(3,H.T(sin(a)*r,y+L*.5,cos(a)*r-.006),w*H.k,L*H.k,mat,[lean,0,-a*.8],4);}};
const MASKS={
voltar(G,P){const H=face(G,P,{w:1.03,jaw:1.25,chin:1.1},{by:.013,bs:.24,brow:.013,soc:.011,keel:.016,cheek:.009},'plate');
  shell(H,'plate',.3,{h:.012});H.plate('trim',[-1.35,1.35],u=>[.2+.16*abs(u)-.1*max(0,1-abs(u)*4),.31+.16*abs(u)-.04*max(0,1-abs(u)*4)],.0185,{nu:44,nv:6,bev:.25});
  H.plate('trim',[-.09,.09],[-.3,.98],.0215,{nu:6,nv:22,bev:.3});eyes(H,{h:.004});
  two(s=>{H.plate('plate',sd(s,.5,1.55),u=>[-.6+.3*(s*u*.5+.5),.26],.0135,{nu:16,nv:14,bev:.12});H.plate('trim',sd(s,.46,.56),[-.52,.22],.0165,{nu:4,nv:12,bev:.3});
    const h=[[.088,.05,-.01,.026],[.135,.075,-.03,.0235],[.175,.13,-.03,.0185],[.182,.2,.0,.012],[.168,.262,.035,.0015]];H.path(h.map(p=>[p[0]*s,...p.slice(1)]),'fur',12,7);H.path([[s*.082,.05,-.01,.0305],[s*.098,.055,-.016,.0295]],'trim',14,3);});
  // barba amb trenes, tallada en fulles
  for(let k=0;k<3;k++)for(let i=0;i<11-k*2;i++){const t=(i/(10-k*2)-.5)*2,p=H.at(t*(.058-.008*k),-.05-.016*k-.014*(1-abs(t)),.004),r=rnd(i+k*20);H.lock([p,[p[0]*1.02,p[1]-.045,p[2]+.016],[p[0]*.72,p[1]-.1-.03*(1-abs(t)),p[2]+.012],[p[0]*.35,p[1]-.15-.07*(1-abs(t))-.02*r,p[2]]],.0185,{seed:i+k*17,tip:.03,th:.5,sub:4});}
  G.torus(3,H.T(0,-.2,.118),.017*H.k,.0055*H.k,'trim',null,14,6);mane(H,{len:.3,w:.7,pts:8,y0:-.1,n:1});},
aegis(G,P){const H=face(G,P,{w:1.02,jaw:1.2,chin:1.1},{brow:0,soc:0,keel:0,cheek:0,muz:0,chin:0},'dark');
  // elm corinti tancat: només una T negra i dos ulls encesos
  const T=(u)=>abs(u);shell(H,'mask',.3,{h:.019,at:.46});two(s=>{H.plate('mask',sd(s,.135,1.75),u=>{const a=s*u*.5+.5;return[-.985+.5*a*a,-.16+.4*a];},.0215,{nu:26,nv:20,bev:.08,fn:(a,y)=>.006*ss(.9,.2,abs(a))});H.plate('trim',sd(s,.12,.2),[-.97,-.16],.025,{nu:4,nv:16,bev:.3});H.plate('trim',sd(s,.17,1.2),u=>{const a=s*u*.5+.5;return[-.2+.4*a,-.13+.42*a];},.025,{nu:22,nv:4,bev:.3});
    H.plate('trim',sd(s,.02,1.25),u=>{const a=s*u*.5+.5;return[.16+.3*a,.28+.3*a];},.028,{nu:24,nv:6,bev:.25});
    for(let i=0;i<5;i++)H.lock([[s*.1,.03+.008*i,-.012],[s*(.128+.004*i),.075+.018*i,-.05],[s*(.142+.006*i),.12+.032*i,-.105],[s*(.138+.008*i),.15+.046*i,-.17-.004*i]],.0185-.0014*i,{mat:i%2?'trim':'plate',seed:1,th:.28,sub:4,tip:.05});H.cyl(s*.105,.03,-.008,.022,.026,.016,'trim',[0,0,PI/2],18);H.ball(s*.114,.03,-.008,[.005,.012,.012],'glow');});
  H.plate('mask',[-.075,.075],u=>[-.12,.3],.027,{nu:6,nv:12,bev:.3});eyes(H,{dy:.004,bed:null,h:.009});
  // cresta alta
  for(let i=0;i<17;i++){const t=i/16,a=mix(.75,-2.2,t),r=.118,z=sin(a)*r,y=cos(a)*r*1.05;H.lock([[0,y,z],[0,y*1.18+.012,z*1.16],[0,y*1.36+.028,z*1.3-.02],[0,y*1.46+.02,z*1.36-.05]],.0135,{mat:'acc',seed:i,th:.7,tip:.2});}H.path([[0,.075,.1,.008],[0,.128,.04,.009],[0,.13,-.05,.009],[0,.06,-.125,.008]],'trim',7,6);},
arcan(G,P){const H=person(G,P,{age:.35,jaw:1.12,chin:1.05,w:.97},{shade:.3,blush:.05});half(H,'dark',{hi:.62,pt:-.1,h:.006});H.plate('trim',[-1.3,1.3],u=>{const a=abs(u);return[.26+.2*a-.12*max(0,1-a*4),.31+.2*a-.12*max(0,1-a*4)];},.0085,{nu:40,nv:4,bev:.3,fk:1});
  eyes(H,{h:.0082,bed:null});H.ball(0,.05,.1,[.0065,.0115,.005],'glow');two(s=>H.plate('dark',sd(s,.86,1.6),u=>{const a=s*u*.5+.5;return[-.9+.1*a,-.02];},.006,{nu:10,nv:12,bev:.15}));H.plate('trim',[-.3,.3],u=>[-.99,-.86-.05*abs(u)],.007,{nu:12,nv:6,bev:.25});
  hood(H,'cape','trim',{fwd:.03,peak:.03,open:1.02});two(s=>{H.path([[s*.036,.128,.045,.0022],[s*.05,.118,.01,.0022],[s*.072,.1,-.01,.0022],[s*.082,.088,-.05,.0022]],'trim',5,4);});},
vertex(G,P){const H=person(G,P,{age:.05,jaw:1.02,chin:.95,w:.96},{shade:.24,blush:.08},{},{mat:'hair'});
  // casc de velocista: visera de llum, galteres, barbeta i aletes
  H.plate('dark',[-1.42,1.42],u=>{const a=abs(u);return[-.03-.2*ss(.03,.3,a)+.2*ss(.7,1,a),.42+.05*a];},.0075,{nu:52,nv:16,bev:.08,fk:.7});eyes(H,{h:.0105,bed:null,dy:.002,k:1.04,mat:'lens'});H.plate('glow',[-1.4,1.4],u=>{const a=abs(u);return[-.055-.2*ss(.03,.3,a)+.2*ss(.7,1,a),-.02-.2*ss(.03,.3,a)+.2*ss(.7,1,a)];},.0095,{nu:46,nv:4,bev:.3,fk:.7});
  shell(H,'mask',.4,{h:.014,at:.44});H.plate('acc',[-.12,.12],[.44,.98],.0175,{nu:6,nv:14,bev:.2});two(s=>{H.plate('mask',sd(s,.82,1.7),u=>{const a=s*u*.5+.5;return[-.88+.25*a,.1];},.0125,{nu:14,nv:14,bev:.12});H.plate('dark',sd(s,.2,.27),[.5,.96],.0165,{nu:4,nv:12,bev:.3});
    H.cyl(s*.094,.004,-.01,.026,.031,.018,'mask',[0,0,PI/2],20);G.torus(3,H.T(s*.105,.004,-.01),.019*H.k,.0034*H.k,'glow',[0,0,PI/2],22,6);H.lock([[s*.1,.01,-.02],[s*.112,.06,-.045],[s*.118,.115,-.08],[s*.112,.17,-.125]],.0165,{mat:'mask',seed:1,th:.3,tip:.02,sub:4});});
  H.plate('mask',[-.36,.36],u=>[-.995,-.8-.06*abs(u)],.009,{nu:14,nv:7,bev:.2});},
solara(G,P){const H=person(G,P,{age:0,w:.92,jaw:.78,chin:.76,fem:1,nose:.7,cheek:1,smile:.3},{lip:[1.05,.5,.46],shade:.22,blush:.1},{},{mat:'brow'});half(H,'trim',{hi:.42,pt:-.1,h:.006,w:1.2});eyes(H,{k:.96,h:.0088});
  const l=a=>a<1.15?.5:mix(.4,-.6,ss(1.15,1.7,a));H.cap(l,.012,{mat:'root'});rays(H,5,{h:.13,r:.099,w:.0085,fall:.0155,da:.24,y:.05});H.ball(0,.056,.11,[.0095,.014,.006],'glow');blades(H,13,{len:.3,up:.62,w:.03,row:2});mane(H,{len:.4,w:.85,pts:9});},
hawker(G,P){const H=face(G,P,{w:.99,jaw:1.1,chin:1},{by:.014,bs:.42,brow:.012,soc:.011,keel:.024,kw:.013,cheek:.009,muz:.004},'plate');
  eyes(H);two(s=>{H.plate('dark',sd(s,.04,1.2),u=>{const a=s*u*.5+.5;return[.14+.4*a,.3+.42*a];},.011,{nu:18,nv:7,bev:.2,fk:.8});H.plate('dark',sd(s,.3,1.3),u=>{const a=s*u*.5+.5;return[-.82+.4*a,-.3+.2*a];},.004,{nu:16,nv:12,bev:.12,fk:1});});seam(H,[[.03,-.024],[.043,-.05],[.036,-.074]],.0018,'glow');
  H.path([[0,.03,.108,.009],[0,.004,.128,.0085],[0,-.022,.142,.0065],[0,-.045,.136,.001]],'trim',8,5);hood(H,'cape','trim',{open:.96,fwd:.03,peak:.026});},
ragnor_h(G,P){const H=new Head(G,P,{age:.9,smile:-.3,jaw:1.35,chin:1.15,brow:1.35,nose:1.05,w:1.03});H.sculpt('skin',tone({shade:.42,blush:.1,stub:.3}));
  H.ears().eyes({tilt:.02}).brows({a:.35,th:.0062});
  const l=a=>a<1.2?.52:mix(.1,-.65,ss(1.2,1.75,a));H.cap(l,.013);blades(H,11,{len:.13,up:1,w:.026,spread:1.5});
  for(let k=0;k<3;k++)for(let i=0;i<13-k*2;i++){const t=(i/(12-k*2)-.5)*2,X=t*(.068-.008*k),p=H.at(X,-.05-.018*k-.02*(1-abs(t))+.034*abs(t),.001),r=rnd(i+k*20+5);H.lock([p,[p[0]*1.05,p[1]-.028,p[2]+.013],[p[0]*.85,p[1]-.06-.02*r,p[2]+.012],[p[0]*.6,p[1]-.085-.03*(1-abs(t)),p[2]+.002]],.0165,{seed:i+k*17,tip:.03,th:.5});}},
nivia(G,P){const H=face(G,P,{w:.93,jaw:.82,chin:.84,fem:1},{by:.014,bs:.34,brow:.006,soc:.009,keel:.011,kw:.008,cheek:.007,muz:.002,mw:.018},'plate');
  eyes(H,{k:.93});seam(H,[[.0,.066,.5],[.02,.04],[.055,.045,.4]],.0017,'glow');seam(H,[[.034,-.01,.4],[.03,-.045],[.012,-.088,.3]],.0015,'trim');two(s=>{H.plate('ice',sd(s,.7,1.5),u=>{const a=s*u*.5+.5;return[-.55+.5*a,-.05+.35*a];},.0085,{nu:12,nv:12,bev:.2});for(let i=0;i<4;i++)G.spike(3,H.T(s*(.088+.006*i),.03+.022*i,-.012-.02*i),.0125*H.k,(.11+.022*i)*H.k,'ice',[-.35-.1*i,0,-s*(1.0-.17*i)],5);});
  H.cap(a=>a<1.2?.46:mix(.4,-.6,ss(1.2,1.7,a)),.012,{mat:'root'});rays(H,5,{h:.21,r:.09,w:.0125,mat:'ice',fall:.027,da:.27,y:.05,lean:-.22});H.ball(0,.056,.106,[.0085,.0145,.006],'glow');mane(H,{len:.46,w:.62,pts:9});},
sylva(G,P){const H=person(G,P,{age:0,w:.93,jaw:.78,chin:.75,fem:1,nose:.68,cheek:1.05,smile:.5},{lip:[.9,.5,.42],shade:.24,blush:.14},{},{mat:'brow'});half(H,'bark',{hi:.5,pt:.12,h:.0065,w:1.25,side:.3});eyes(H,{k:.95,h:.009});seam(H,[[.03,.046,.4],[.042,.034],[.054,.036,.4]],.0016,'glow',.0075);
  H.cap(a=>a<1.15?.5:mix(.4,-.6,ss(1.15,1.7,a)),.012,{mat:'root'});mane(H,{len:.42,w:.95,pts:10});
  two(s=>{const p=(L,m='bark')=>H.path(L.map(q=>[q[0]*s,...q.slice(1)]),m,9,5);p([[.045,.09,.02,.0165],[.105,.17,-.01,.0145],[.175,.235,-.02,.0115],[.2,.33,.02,.0075],[.175,.42,.055,.001]]);p([[.105,.17,-.01,.0105],[.095,.25,.035,.008],[.075,.315,.07,.001]]);p([[.175,.235,-.02,.0095],[.245,.27,-.05,.007],[.295,.345,-.045,.001]]);p([[.2,.33,.02,.0065],[.245,.38,.02,.0045],[.265,.43,.03,.001]]);H.ball(s*.176,.24,-.018,[.009,.009,.009],'glow');});
  for(let i=0;i<13;i++){const t=(i/12-.5)*2.7,p=H.pt(t,.6-.12*abs(t),.014,0),r=rnd(i);H.lock([p,[p[0]*1.15,p[1]+.022,p[2]*1.1],[p[0]*1.32,p[1]+.036+.02*r,p[2]*1.12-.03]],.0155,{mat:i%3?'leaf':'leaf2',th:.16,seed:1,tip:.03});}},
kaede(G,P){const H=face(G,P,{w:.97,jaw:1.05,chin:.95},{by:.012,bs:.5,brow:.014,soc:.012,keel:.013,cheek:.012,muz:.009,mw:.028});
  eyes(H);H.plate('dark',[-.5,.5],u=>[-.71+.16*abs(u),-.47+.14*abs(u)],.0025,{nu:20,nv:7,bev:.15,fk:1});two(s=>{for(let i=0;i<4;i++){const p=H.at(s*(.005+.0085*i),-.0615+.002*i,.003);G.spike(3,H.T(p[0],p[1]+.003,p[2]),.0042,.012,'tooth',[PI,0,0],5);}const q=H.at(s*.034,-.062,.005);G.spike(3,H.T(q[0],q[1]+.004,q[2]),.0065,.04,'tooth',[.15,0,s*.1],6);
    H.path([[s*.034,.078,.072,.0145],[s*.05,.118,.088,.012],[s*.064,.165,.078,.0085],[s*.062,.215,.045,.001]],'trim',9,6);for(let i=0;i<3;i++)G.torus(3,H.T(s*(.036+.008*i),.086+.014*i,.076+.005*i),(.0142-.001*i)*H.k,.0022*H.k,'dark',[1.1,0,-s*.35],14,5);});
  seam(H,[[.022,-.028],[.044,-.036],[.058,-.02,.4]],.0022,'acc');seam(H,[[.03,-.082],[.047,-.06],[.05,-.04,.4]],.0018,'dark');
  H.cap(a=>a<1.1?.6:mix(.5,-.5,ss(1.1,1.7,a)),.012);H.ball(0,.112,-.062,[.028,.024,.026],'hair');G.torus(3,H.T(0,.124,-.08),.023*H.k,.008*H.k,'acc',[.9,0,0],18,6);
  for(let i=0;i<9;i++){const r=rnd(i*2.1),t=(i/8-.5)*2;H.lock([[t*.01,.128,-.078],[t*.036,.19+.015*r,-.135],[t*.056,.14,-.225],[t*.075,.01-.03*r,-.265],[t*.09+.02*(r-.5),-.2-.09*r,-.235]],.03,{seed:i,fl:.4,sub:4,tip:.01,th:.35});}},
nerea(G,P){const H=person(G,P,{age:.05,w:.92,jaw:.8,chin:.78,fem:1,nose:.66,cheek:1.1,smile:.1},{lip:[.55,.62,.95],shade:.24,blush:.02,war:'#1a5a98'},{tilt:.2},{a:.4,mat:'brow'});
  H.plate('trim',[-1.35,1.35],u=>[.4+.1*abs(u)-.2*max(0,1-abs(u)*3),.52+.12*abs(u)-.1*max(0,1-abs(u)*3)],.0105,{nu:36,nv:7,bev:.25,fk:.4});H.ball(0,.05,.107,[.0105,.0135,.007],'pearl');shell(H,'dark',.5,{h:.009});
  two(s=>{for(let k=0;k<5;k++)H.lock([[s*.08,.04-.02*k,-.004],[s*(.125+.004*k),.085-.03*k,-.035],[s*(.175-.004*k),.135-.052*k,-.08],[s*(.205-.012*k),.17-.075*k,-.125]],.024,{mat:'fin',th:.1,seed:1,tip:.03});});
  for(let i=0;i<9;i++){const t=i/8,a=mix(.35,-2.1,t),z=sin(a)*.11,y=cos(a)*.118;H.lock([[0,y,z],[0,y*1.3+.02,z*1.2-.02],[0,y*1.55+.05*(1-t),z*1.35-.07]],.022,{mat:'fin',seed:1,th:.12,tip:.02});}
  for(let i=0;i<13;i++){const t=(i/12-.5)*2,r=rnd(i*1.9),a=PI+t*1.35,X=sin(a),Z=cos(a);H.path([[X*.08,-.02,Z*.09,.014],[X*.115,-.09,Z*.14,.0145],[X*.125,-.2,Z*.16-.01,.012],[X*.125+.03*(r-.5),-.34-.09*r,Z*.165,.003]],'hair',8,4);G.torus(3,H.T(X*.123,-.15-.05*r,Z*.152-.005),.0155*H.k,.004*H.k,i%2?'trim':'glow',null,12,5);}},
resso(G,P){const H=face(G,P,{w:.97,jaw:.98,chin:.95},{brow:0,soc:0,keel:.004,kw:.03,cheek:0,muz:0,chin:0},'plate');
  // pantalla de cara: ulls i equalitzador
  H.plate('dark',[-1.2,1.2],u=>[-.8+.35*abs(u),.52-.06*abs(u)],.0085,{nu:40,nv:20,bev:.06,fk:1});eyes(H,{bed:null,h:.0105,dy:.004});for(let i=-5;i<=5;i++){const h=.0035+.0085*abs(sin(i*1.9+.8)),p=H.at(i*.0072,-.046,.0095);H.box(p[0],p[1],p[2],[.0024,h,.0024],'glow',[0,i*.09,0],.3);}
  H.plate('acc',[-1.28,1.28],u=>[.5-.06*abs(u),.58-.06*abs(u)],.0115,{nu:34,nv:5,bev:.25});shell(H,'main',.56,{h:.01});
  for(let k=0;k<2;k++)for(let i=0;i<9;i++){const t=i/8,a=mix(.62,-1.9,t),z=sin(a)*.112,y=cos(a)*.122,r=rnd(i+k*17);H.lock([[(k-.5)*.02,y,z],[(k-.5)*.026,y*1.35+.02,z*1.2-.004],[(k-.5)*.03+.01*(r-.5),y*1.62+.05*(1-t)+.02*r,z*1.35-.03]],.0235,{seed:i+k*13,tip:.01,sub:4,th:.35});}
  two(s=>{H.cyl(s*.1,.0,-.008,.042,.048,.032,'plate',[0,0,PI/2],22);G.torus(3,H.T(s*.116,.0,-.008),.036*H.k,.006*H.k,'glow',[0,0,PI/2],24,6);H.cyl(s*.12,.0,-.008,.021,.021,.01,'acc',[0,0,PI/2],16);});},
ragnor(G,P){const H=face(G,P,{w:1.08,jaw:1.75,chin:1.55},{by:.01,bs:.2,brow:.021,soc:.013,keel:.012,kw:.015,cheek:.012,muz:.009,mw:.034,chin:.007},'rock');H.plate('dark',[-.42,.42],[-.56,-.5],.0015,{nu:16,nv:4,bev:.2,fk:1});eyes(H,{k:.92,mat:'eyeg',dy:-.002,h:.0035});
  for(const L of[[[0,.034],[.018,.05],[.03,.044],[.05,.056]],[[.018,.05],[.014,.078],[.036,.094]],[[.05,.056],[.052,.078],[.036,.094]],[[.05,-.012],[.036,-.036],[.042,-.07]],[[.0,.1],[.014,.078]]])seam(H,L,.0016,'dark',.0006);},
};
export default MASKS;
