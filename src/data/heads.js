// Caps i cares dels herois, fets amb l'escultor de gfx/face.js
import {Head,tone,gauss as g,mix,ss,rnd} from '../gfx/face.js';
const {PI,abs,sin,cos}=Math;
// arrels repartides pel crani: n flocs entre alçades, per sobre de la línia del cabell
const roots=(n,line,{y0=-.6,y1=.97,seed=0}={})=>{const L=[];for(let i=0;L.length<n&&i<n*6;i++){const dy=y1-(y1-y0)*((i+.5)*.618034%1),A=((i*2.399963+seed)%(2*PI))-PI;if(dy>line(abs(A),A)+.03)L.push([A,dy]);}return L.sort((a,b)=>a[1]-b[1]);};
const LINE=(front,side,back,ear=1.2)=>a=>a<ear?mix(front,side,ss(.55,ear,a)):mix(side,back,ss(ear,ear+.55,a));
const HEADS={
voltar(G,P){const H=new Head(G,P,{age:1.5,smile:-.5,jaw:1.3,chin:1.1,brow:1.35,nose:1.1,w:1.03,cheek:1.1});
 H.sculpt('skin',tone({shade:.34,blush:.08,scar:(x,y)=>abs(x-.036-(y-.02)*.25)<.0022&&y>-.03&&y<.055})).ears().eyes({up:.27,lo:.27,tilt:.0,ir:.56}).brows({a:.34,th:.0062,y:.0275,arch:.002});
 const l=LINE(.58,.02,-.62);H.cap(l,.012);
 H.comb(roots(54,l),.017,(a,y,j,r)=>[Math.sign(a||1)*(abs(a)<2.6?.34:.05),j<1?.05:-.17-.05*j,j<1?.02:.004],4);
 for(let i=0;i<13;i++){const t=(i/12-.5)*2,x=t*.075,r=rnd(i);H.lock([[x,.03,-.09],[x*1.25,-.05,-.118],[x*1.5,-.15,-.125-.02*r],[x*1.7+.01*(r-.5),-.25-.05*r,-.12]],.02,{seed:i+90,fl:.35,sub:4});}
 // barba: capes de flocs, bigoti i dues trenes amb anelles
 for(let k=0;k<3;k++)for(let i=0;i<13-k;i++){const t=(i/(12-k)-.5)*2,X=t*(.066-.008*k),p=H.at(X,-.052-.02*k-.022*(1-abs(t))+.03*abs(t),.002),r=rnd(i+k*20);H.lock([p,[p[0]*1.04,p[1]-.035,p[2]+.012],[p[0]*.8,p[1]-.075-.02*(1-abs(t)),p[2]+.008],[p[0]*.45,p[1]-.115-.05*(1-abs(t))-.015*r,p[2]-.002]],.0125,{seed:i+k*17,tip:.15});}
 for(const s of[1,-1]){for(let i=0;i<3;i++){const p=H.at(s*.004,-.043-.002*i,.005);H.lock([p,[s*.022,-.047-.003*i,p[2]-.002],[s*.04,-.066-.006*i,p[2]-.014],[s*.047,-.1-.012*i,p[2]-.018]],.0085,{seed:i+s*5+60,th:.7});}
  for(let i=0;i<7;i++)H.ball(s*(.03-.0015*i),-.135-.0175*i,.083-.002*i,[.0125-.0006*i,.0125,.0115-.0005*i],'hair',[0,0,i%2?.5:-.5],8,6);H.cyl(s*.021,-.245,.072,.0125,.0125,.02,'trim');H.ball(s*.02,-.27,.071,[.0095,.018,.0095],'hair');}
 // cercle de rei sense regne
 H.plate('trim',[-PI*.999,PI*.999],u=>[.38,.5],.0155,{nu:44,nv:6,bev:.12});H.plate('trim',[-.2,.2],u=>[.3+.12*abs(u),.72-.25*abs(u)],.0195,{nu:10,nv:8});H.ball(0,.056,.116,[.0085,.011,.005],'glow');},
nexar(G,P){const H=new Head(G,P,{nose:.25,lip:0,soc:.5,brow:.6,cheek:.6,w:1.03,jaw:1.15});H.sculpt('dark');
 H.plate('mask',[-1.0,1.0],u=>[.34+.05*abs(u),.985],.013,{nu:26,nv:14,bev:.1});for(const s of[1,-1]){H.plate('mask',s>0?[1.04,2.7]:[-2.7,-1.04],u=>[-.18,.95],.011,{nu:20,nv:14,bev:.1});
  H.plate('mask',s>0?[.36,1.5]:[-1.5,-.36],(u)=>{const a=s*u;return[-.74+.36*Math.max(0,a),-.1+.12*Math.max(0,a)];},.0125,{nu:18,nv:12,bev:.13});
  H.plate('acc',s>0?[.75,1.35]:[-1.35,-.75],u=>[-.4+.05*u*s,-.31+.05*u*s],.0155,{nu:10,nv:4,bev:.3});
  H.cyl(s*.088,.005,-.008,.031,.034,.02,'dark',[0,0,PI/2],18);H.cyl(s*.099,.005,-.008,.024,.026,.012,'mask',[0,0,PI/2],18);G.torus(3,H.T(s*.105,.005,-.008),.0155*H.k,.0026*H.k,'glow',[0,0,PI/2],20,6);
  H.path([[s*.098,.02,-.022,.0062],[s*.101,.075,-.05,.0045],[s*.098,.125,-.085,.0012]],'mask',7,4);
  for(let i=0;i<3;i++)H.plate('trimv',s>0?[.1,.3]:[-.3,-.1],[-.62+.1*i,-.565+.1*i],.0075,{nu:6,nv:4,bev:.3});}
 // visera en V
 H.plate('visor',[-1.42,1.42],u=>[-.075-.13*Math.max(0,1-abs(u)*2.2)+.07*abs(u),.27+.05*abs(u)],.0055,{nu:40,nv:12,bev:.08});
 H.plate('glow',[-1.2,1.2],u=>[.03+.055*abs(u)-.05*Math.max(0,1-abs(u)*3),.105+.055*abs(u)],.0078,{nu:34,nv:5,bev:.3});
 H.plate('mask',[-.33,.33],u=>[-.98,-.66+.06*abs(u)],.0165,{nu:12,nv:8});H.plate('acc',[-.13,.13],u=>[.44-.07*(1-abs(u)),.93],.0185,{nu:8,nv:16,bev:.2});},
aegis(G,P){const H=new Head(G,P,{age:.6,smile:-.25,jaw:1.45,chin:1.25,brow:1.25,cheek:1.15,w:1.02,nose:.95});
 H.sculpt('skin',tone({stub:.42,shade:.24,blush:.16})).eyes({up:.32,lo:.3,tilt:.03,ir:.58}).brows({a:.24,th:.005,y:.028});
 H.cap(LINE(.62,-.2,-.6),.004);
 // elm obert: casquet, visera, galtes i cresta
 H.plate('mask',[-PI*.9999,PI*.9999],u=>[mix(.4,-.5,ss(.36,.55,abs(u))),.99],.0155,{nu:52,nv:18,bev:.07});
 H.plate('trim',[-1.18,1.18],u=>[.335+.0*u,.45],.0215,{nu:30,nv:5,bev:.25});for(const s of[1,-1]){H.plate('mask',s>0?[.86,1.75]:[-1.75,-.86],u=>{const a=s*u;return[-.62+.2*a,.42];},.0175,{nu:16,nv:16,bev:.12});H.plate('trim',s>0?[.8,.92]:[-.92,-.8],[-.66,.4],.0205,{nu:4,nv:16,bev:.3});
  H.cyl(s*.099,.022,-.006,.019,.022,.012,'trim',[0,0,PI/2],16);H.ball(s*.106,.022,-.006,[.004,.011,.011],'acc');
  for(let i=0;i<4;i++)H.lock([[s*.1,.022+.006*i,-.018],[s*(.112+.003*i),.05+.014*i,-.05],[s*(.113+.004*i),.075+.022*i,-.095-.004*i]],.0105,{mat:'plate',seed:1,th:.3,sub:4,tip:.1});}
 H.plate('trim',[-.1,.1],u=>[.44,.985],.024,{nu:6,nv:14,bev:.25});H.plate('acc',[-.055,.055],u=>[.55,.98],.029,{nu:6,nv:12,bev:.25});G.box(3,H.T(0,.052,.112),[.013*H.k,.016*H.k,.006*H.k],'plate',[-.2,0,PI/4],.3);
 H.path([[-.066,-.052,.03,.0032],[-.045,-.112,.04,.0032],[0,-.127,.052,.0032],[.045,-.112,.04,.0032],[.066,-.052,.03,.0032]],'dark',6,4);},
arcan(G,P){const H=new Head(G,P,{age:1,smile:.5,w:.95,jaw:.98,chin:1.1,cheek:1.35,nose:1.05,brow:1.1});
 H.sculpt('skin',tone({shade:.36,blush:.08,stub:.16,lip:[.95,.64,.62]})).ears().eyes({up:.29,lo:.24,tilt:.13,ir:.56}).brows({a:.36,th:.0042,arch:.006,x1:.052});
 const l=(a)=>LINE(.6,.05,-.55)(a)-.13*g(a,.16);H.cap(l,.009);
 H.comb(roots(66,l),.0135,(a,y,j)=>[Math.sign(a||1)*.13,y>.6&&abs(a)<1?.12:-.16,j<1?.014:.001],4);
 for(let i=0;i<9;i++){const t=(i/8-.5)*1.5;H.comb([[t,.6-.13*g(t,.16)+.02]],.015,(a,y,j)=>[a*.12,.13,j<2?.012:-.003],4,{seed:i});}
 for(const s of[1,-1])for(let i=0;i<4;i++)H.comb([[s*(1.28+.12*i),.3-.05*i]],.0095,(a)=>[s*.2,-.04,.003],4,{mat:'grey',seed:i,sh:1.1});
 for(const s of[1,-1]){const p=H.at(s*.003,-.0435,.004);H.lock([p,H.at(s*.018,-.046,.005),H.at(s*.031,-.056,.004),[s*.043,-.053,.082]],.0052,{th:.8,seed:2,tip:.05});}
 for(let i=0;i<9;i++){const t=(i/8-.5)*2,p=H.at(t*.017,-.078-.008*(1-abs(t)),.001);H.lock([p,[p[0]*.95,p[1]-.022,p[2]+.007],[p[0]*.6,p[1]-.045,p[2]+.009],[p[0]*.15,p[1]-.07-.012*(1-abs(t)),p[2]+.012]],.0068,{seed:i+4});}
 H.ball(0,.058,.089,[.0042,.0065,.003],'glow');},
vertex(G,P){const H=new Head(G,P,{nose:.62,lip:.25,soc:.45,brow:.8,cheek:.8,jaw:1.0,w:.98});
 H.sculpt('mask');const l=LINE(.52,.34,-.3,1.35);
 // costures i franja
 H.plate('acc',[-.13,.13],u=>[.3,.62],.0022,{nu:8,nv:10,fk:1,bev:.2});for(const s of[1,-1]){H.plate('acc',s>0?[1.18,2.5]:[-2.5,-1.18],u=>[-.5+.12*s*u,.3],.0035,{nu:18,nv:12,bev:.12});
  // ulls: marc fosc i lent expressiva
  const shp=(k)=>t=>{const c=cos(t)*s,n=sin(t);return k*(.0215+.0065*c+.0045*n*c+(n>0?-.0045*n*(1-c*.9):-.0035*-n));};
  H.blob('rim',s*.035,.0075,shp(1.2),.0045,{nv:7,nu:30});H.blob('lens',s*.0352,.0078,shp(.93),.0062,{dome:.0035,nv:8,nu:30});
  H.cyl(s*.086,.0,-.012,.017,.02,.014,'dark',[0,0,PI/2],16);H.cyl(s*.093,.0,-.012,.011,.012,.006,'glow',[0,0,PI/2],16);}
 H.plate('dark',[-PI*.9999,PI*.9999],u=>{const y=l(abs(u)*PI);return[y-.05,y+.09];},.005,{nu:48,nv:5,bev:.25});
 H.cap(l,.012,{rough:.005});
 // cabell esbullat que surt per dalt de la màscara
 H.comb(roots(60,l,{y0:-.25}),.0165,(a,y,j,r)=>[(r-.5)*.5+(abs(a)>1.6?.05*Math.sign(a):.12),y>.55?(j<2?.03:-.05):-.12,j<2?.017:.006+.008*r],4,{tip:.02});
 for(let i=0;i<13;i++){const t=(i/12-.5)*2,r=rnd(i*2.3);H.lock([H.pt(t*.75,.8,.006,0),[t*.05,.122+.012*r,.052],[t*.068+.012*(r-.5),.108+.014*r,.099+.006*r],[t*.074+.022*(r-.4),.066+.022*r,.111-.02*abs(t)]],.0155,{seed:i+31,tip:.02});}},
solara(G,P){const H=new Head(G,P,{age:.05,smile:.55,w:.95,jaw:.86,chin:.82,brow:.45,nose:.78,cheek:1.1,lip:1.35,soc:.85});
 H.sculpt('skin',tone({lip:[1.05,.52,.5],shade:.3,blush:.16})).ears({k:.85}).eyes({up:.42,lo:.3,tilt:.17,r:.0143,ir:.6,lash:.0021,tint:[.72,.5,.42]}).brows({a:.24,th:.0029,arch:.0065,y:.031,mat:'brow'});
 const l=LINE(.6,.12,-.6);H.cap(l,.012,{mat:'root'});
 H.comb(roots(58,l),.017,(a,y,j)=>[Math.sign(a||1)*(abs(a)<2.5?.3:.03),j<1?.06:-.15,j<1?.02:.005],4,{tip:.2});
 // melena de foc: capes llargues que onegen
 for(let k=0;k<3;k++)for(let i=0;i<13;i++){const t=(i/12-.5)*2,r=rnd(i*1.7+k*31),a=PI+t*(1.65-.2*k),x=-sin(a)*-1,X=sin(a)*.09,Z=cos(a)*.1,o=1+.25*k;H.lock([[X*.8,.075-.03*k,Z*.8],[X*1.35*o,.0-.03*k,Z*1.35*o-.012],[X*1.65*o+.012*(r-.5),-.13-.03*r,Z*1.6*o-.03],[X*1.55*o+.03*(r-.5),-.27-.05*r,Z*1.9*o-.045],[X*1.75*o+.05*(r-.5),-.42-.1*r-.03*k,Z*2.1*o-.06]],.027-.003*k,{seed:i+k*13,fl:.8,sub:4,nu:7,tip:.02,sh:1.1-.22*k});}
 for(const s of[1,-1])for(let i=0;i<3;i++)H.lock([H.pt(s*(.55+.2*i),.66,.004,0),[s*(.077+.004*i),.045,.06-.02*i],[s*(.092+.004*i),-.03,.045-.02*i],[s*(.088+.006*i),-.12-.02*i,.05-.025*i],[s*(.1+.004*i),-.2-.03*i,.055-.03*i]],.0105,{seed:i+s*7+50,fl:.35,sub:4});
 // corona solar
 H.path([[-.088,.045,-.005,.0025],[-.072,.05,.05,.0034],[-.04,.052,.087,.0042],[0,.043,.1,.005],[.04,.052,.087,.0042],[.072,.05,.05,.0034],[.088,.045,-.005,.0025]],'trim',7,5);
 for(let i=-3;i<=3;i++){const a=i*.21,h=.052-.0095*abs(i);G.spike(3,H.T(sin(a)*.104,.056+h*.5-.001*i*i,cos(a)*.1-.004),.0062*H.k,h*H.k,'trim',[-.12,0,-a*.75],6);}H.ball(0,.05,.106,[.008,.011,.005],'glow');for(const s of[1,-1])H.path([[s*.079,-.024,-.012,.0018],[s*.081,-.045,-.01,.0024],[s*.081,-.062,-.009,.0006]],'trim',6,3);},
hawker(G,P){const H=new Head(G,P,{age:.7,jaw:1.2,chin:1.1,brow:1.15,nose:1.05});
 H.sculpt('skin',tone({stub:.55,shade:.28,blush:.12})).eyes({up:.27,lo:.28,tilt:.04,ir:.58}).brows({a:.26,th:.0046});
 const l=LINE(.55,-.1,-.6);H.cap(l,.005);for(let i=0;i<9;i++){const t=(i/8-.5)*2,r=rnd(i*3.7);H.lock([H.pt(t*.6-.1,.86,.004,0),[t*.045-.006,.103,.07],[t*.056+.014,.076+.012*r,.101-.012*abs(t)],[t*.05+.03,.045+.018*r,.1-.02*abs(t)]],.0125,{seed:i+8});}
 // mocador de cara, amb plecs
 H.plate('dark',[-1.9,1.9],u=>[-.985,-.2-.16*abs(u)+.13*Math.max(0,1-abs(u)*4)],.0065,{nu:40,nv:20,bev:.08,fk:.8,fn:(a,y)=>.0014*sin(y*34+cos(a*2)*3)});
 // caputxa de roba amb obertura vorejada
 const op=y=>1.02-.42*Math.max(0,y)**2+.1*Math.max(0,-y);G.grid(44,26,(u,v)=>{const y=mix(.995,-.96,v),o=op(y),A=mix(PI*2-o,o,u)*1,p=H.skull(A,y),e=Math.min(u,1-u)*2,k=.021+.013*sin(e*PI*.5)+.009*g(y-.75,.3)*(abs(A-PI)<1?1.6:.6)+.0022*sin(A*7+y*9),c=Math.sqrt(1-y*y);return H.T(p[0]+sin(A)*c*k+.0,p[1]+y*k+(y>.6?.006:0),p[2]+cos(A)*c*k-(y>.55?(y-.55)*.05*(1+cos(A))*0:0));},'cape',3,{wrap:false});
 for(const s of[1,-1]){const L=[];for(let i=0;i<=9;i++){const y=mix(.99,-.9,i/9),A=s*op(y),p=H.skull(A,y),c=Math.sqrt(1-y*y);L.push([p[0]+sin(A)*c*.023,p[1]+y*.022+(y>.6?.006:0),p[2]+cos(A)*c*.023,.0072]);}H.path(L,'cape',7,3);}
 // ocular tàctic
 H.plate('dark',[-1.35,-.62],[.02,.12],.012,{nu:10,nv:5});const e=H.at(-.032,.006);H.cyl(-.0325,.006,e[2]+.009,.0195,.021,.02,'dark',[PI/2,0,0],18);G.torus(3,H.T(-.0325,.006,e[2]+.019),.0165*H.k,.0028*H.k,'trim',[PI/2,0,0],20,6);H.ball(-.0325,.006,e[2]+.017,[.0145,.0145,.006],'glow',null,12,8);H.box(-.05,.028,e[2]+.004,[.004,.012,.006],'acc');},
ragnor_h(G,P){const H=new Head(G,P,{age:1.2,smile:-.4,jaw:1.4,chin:1.15,brow:1.35,nose:1.15,w:1.04,cheek:.95});
 H.sculpt('skin',tone({shade:.42,blush:.2,stub:.3})).ears().eyes({up:.26,lo:.28,tilt:-.04,ir:.58}).brows({a:.12,th:.0058,arch:.001,y:.0265});
 const l=LINE(.55,.0,-.65);H.cap(l,.013);H.comb(roots(70,l),.0165,(a,y,j,r)=>[(r-.5)*.6+Math.sign(a||1)*.1,y>.6&&j<2?.02:-.13,j<2?.016:.005],4,{tip:.05});
 for(let i=0;i<9;i++){const t=(i/8-.5)*2,r=rnd(i*5.1);H.lock([H.pt(t*.7,.82,.006,0),[t*.055,.115,.066],[t*.068,.082+.01*r,.1-.012*abs(t)],[t*.074+.01*(r-.5),.05+.02*r,.1-.02*abs(t)]],.0145,{seed:i+3});}
 for(let k=0;k<3;k++)for(let i=0;i<15-k*2;i++){const t=(i/(14-k*2)-.5)*2,X=t*(.068-.008*k),p=H.at(X,-.056-.018*k-.02*(1-abs(t))+.034*abs(t),.001),r=rnd(i+k*20+5);H.lock([p,[p[0]*1.05,p[1]-.022,p[2]+.01],[p[0]*.92+.006*(r-.5),p[1]-.045-.014*r,p[2]+.009]],.0115,{seed:i+k*17,tip:.05});}
 for(const s of[1,-1])for(let i=0;i<3;i++){const p=H.at(s*(.004+.006*i),-.043,.004);H.lock([p,[s*(.022+.006*i),-.05,p[2]-.003],[s*(.04+.003*i),-.075-.004*i,p[2]-.017]],.0075,{seed:i+s*5+60,th:.7});}},
ragnor(G,P){const H=new Head(G,P,{jaw:1.9,chin:1.7,brow:2.4,nose:.55,cheek:1.7,w:1.12,lip:0,soc:1.3});H.sculpt('mask');
 // gola encesa, llavis de roca i ullals
 H.box(0,-.062,.092,[.036,.0115,.018],'mag',[.05,0,0],.6);H.path([[-.05,-.056,.074,.008],[-.03,-.045,.1,.0105],[0,-.041,.112,.0115],[.03,-.045,.1,.0105],[.05,-.056,.074,.008]],'mask',8,4);H.path([[-.052,-.062,.07,.01],[-.03,-.08,.1,.0135],[0,-.084,.11,.015],[.03,-.08,.1,.0135],[.052,-.062,.07,.01]],'mask',8,4);
 for(const s of[1,-1]){H.box(s*.034,.006,.088,[.0165,.0065,.009],'eyeg',[0,s*.3,s*.32],.7);G.path(3,[[.034,-.078,.108,.0085],[.037,-.052,.119,.0068],[.034,-.026,.117,.0008]].map(p=>[...H.T(p[0]*s,p[1],p[2]),p[3]]),'tooth',8,4);for(let i=0;i<3;i++){G.spike(3,H.T(s*(.006+.0095*i),-.0555,.114-.004*i),.0042,.015,'tooth',[PI,0,0],6);}
  H.plate('rock',s>0?[.1,1.25]:[-1.25,-.1],u=>[.2+.13*s*u,.44+.1*s*u],.021,{nu:16,nv:8,bev:.25,fn:(a,y)=>.003*sin(a*17+y*21)});H.plate('rock',s>0?[.62,1.5]:[-1.5,-.62],u=>[-.42+.14*s*u,-.06+.16*s*u],.016,{nu:12,nv:8,bev:.25,fn:(a,y)=>.003*sin(a*13+y*19)});
  H.plate('rock',s>0?[.05,1.3]:[-1.3,-.05],u=>[.5,.8],.016,{nu:14,nv:7,bev:.22,fn:(a,y)=>.004*sin(a*11+y*13)});H.plate('rock',s>0?[1.4,3.1]:[-3.1,-1.4],u=>[-.3,.75],.016,{nu:16,nv:10,bev:.18,fn:(a,y)=>.005*sin(a*9+y*11)});
  const h=[[.066,.075,-.03,.036],[.118,.118,-.062,.033],[.162,.178,-.052,.026],[.168,.24,.0,.016],[.146,.282,.045,.002]];H.path(h.map(p=>[p[0]*s,...p.slice(1)]),'rock',10,6);for(let i=0;i<5;i++){const t=i/5,a=h[i<4?i:3],b=h[Math.min(4,i+1)],f=.45;G.torus(3,H.T(s*mix(a[0],b[0],f*(i<4)),mix(a[1],b[1],f*(i<4)),mix(a[2],b[2],f*(i<4))),(a[3]*.8-.004*(i<4))*H.k,.0045*H.k,i%2?'rock':'mag',[t*1.2,0,-s*(.9-t*1.5)],14,5);}}
 for(let i=0;i<4;i++)G.spike(3,H.T(0,.108-.012*i,.055-.052*i),.018,.06+.012*i,'rock',[-.1-.42*i,0,0],5);},
noxar(G,P){const H=new Head(G,P,{w:.95,jaw:.95,nose:.2,lip:0,brow:.5,cheek:.6,soc:1.2});H.sculpt('dark');
 for(const s of[1,-1]){ // plaques en forma d'ala, ulls esmolats i plomes
  H.plate('mask',s>0?[.03,1.5]:[-1.5,-.03],u=>{const a=s*u;return[.13+.1*(a*.5+.5)-.1*g(a+1,.3),.96];},.0135,{nu:22,nv:16,bev:.1});H.plate('plate',s>0?[.02,1.3]:[-1.3,-.02],u=>{const a=s*u*.5+.5;return[.1+.3*a,.3+.34*a];},.0205,{nu:18,nv:7,bev:.22});
  H.plate('mask',s>0?[.3,1.6]:[-1.6,-.3],u=>{const a=s*u*.5+.5;return[-.8+.42*a,-.1+.14*a];},.011,{nu:18,nv:12,bev:.12});H.plate('line',s>0?[.62,1.42]:[-1.42,-.62],u=>{const a=s*u*.5+.5;return[-.4+.3*a,-.375+.3*a];},.0128,{nu:12,nv:4,bev:.4});
  H.blob('glow',s*.034,.011,t=>{const c=cos(t)*s,n=sin(t);return 1/Math.sqrt((c/.0205)**2+(n/(.0052+.002*c))**2);},.0065,{nu:26,nv:5});
  for(let i=0;i<4;i++)H.lock([[s*(.052+.009*i),.07-.022*i,.012-.012*i],[s*(.075+.012*i),.118-.034*i,-.055],[s*(.084+.017*i),.168-.045*i,-.13-.006*i],[s*(.08+.021*i),.215-.058*i,-.215+.012*i]],.0165-.0015*i,{mat:i%2?'plate':'mask',seed:1,th:.35,sub:4,tip:.02});}
 H.plate('mask',[1.62,PI*2-1.62],u=>[-.6,.96],.0115,{nu:28,nv:16,bev:.08});for(let i=0;i<4;i++)H.lock([[0,.112-.028*i,.0-.03*i],[0,.15-.034*i,-.06-.03*i],[0,.172-.05*i,-.15-.02*i]],.0125,{mat:'plate',seed:1,th:.4,sub:4});
 // bec
 G.grid(14,14,(u,v)=>{const t=u*PI*2,k=(1-v)**.72,w=.0255*k+.0004,h=.027*k+.0004,y=.022-.03*v-.052*v*v*v,z=.082+.078*v-.022*v*v*v,c=cos(t),q=sin(t);return H.T(c*w*(q>0?1-.45*q:1),y+q*h*(q>0?1.05:.65)-.012*(1-v),z+.0*q);},'trim',3);H.path([[-.021,-.008,.09,.0014],[-.014,-.018,.118,.0016],[0,-.034,.143,.001],[.014,-.018,.118,.0016],[.021,-.008,.09,.0014]],'dark',5,4);
 H.plate('mask',[-.34,.34],[-.95,-.62],.0125,{nu:12,nv:6});for(let i=0;i<3;i++)H.plate('line',[-.16,.16],[-.56+.1*i,-.53+.1*i],.0045,{nu:6,nv:3,bev:.4});},
};
export default HEADS;
