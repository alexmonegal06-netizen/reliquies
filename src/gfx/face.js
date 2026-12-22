// Escultor de caps dels herois: crani amb faccions, ulls amb parpelles, cabells per flocs i plaques d'elm.
// Coordenades locals en metres respecte del centre del cap (z = endavant). A = azimut (0 davant, + cap a +x), dy = alçada -1..1.
import {clamp,smooth,TAU} from '../core/util.js';
const {sin,cos,abs,sqrt,PI,asin,sign,max,min}=Math;
const g=(x,s)=>Math.exp(-x*x/(2*s*s)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>smooth(clamp((x-a)/(b-a)));
const HY=1.712,HZ=.008;
const rnd=n=>{const s=sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
// més resolució a la cara que al clatell
const LAT=(()=>{const N=240,c=[0];for(let i=1;i<=N;i++){const f=PI/2-(i-.5)/N*PI;c.push(c[i-1]+1+2.4*Math.exp(-(((f+.22)/.42)**2)));}return v=>{const t=v*c[N];let a=0,b=N;while(b-a>1){const m=a+b>>1;c[m]<=t?a=m:b=m;}return PI/2-(a+(t-c[a])/(c[b]-c[a]))/N*PI;};})();
export class Head{
  constructor(G,P,q={}){this.G=G;this.k=P.head;this.q={w:1,jaw:1,chin:1,nose:1,brow:1,cheek:1,lip:1,soc:1,age:.35,smile:0,fem:P.fem?1:0,...q};this.S=G.S||1;this.q.soc*=.42;this.q.nose*=.86;this.q.lip*=.55;this.q.lines=.25;}
  T(x,y,z){const k=this.k;return[x*k,HY+y*k+(k-1)*.09,HZ+z*k];}
  // front ample, pòmuls, angle de mandíbula marcat i barbeta; la línia de la mandíbula puja cap a l'orella
  skull(A,dy){const q=this.q,F=q.fem,t=abs(dy),low=dy<0,c=sqrt(max(0,1-dy*dy)),ca=cos(A),fr=smooth(clamp(ca*.8+.35)),c3=max(0,1-t**2.35)**(1/2.35);
    let x=sin(A)*c3*.0785*q.w,z=ca*c3*(ca>0?.092:.107),y=dy*(low?.109:.122);if(low){const jw=mix(.0675,.0572,F)*q.jaw**.45,ch=mix(.036,.0245,F)*q.chin**.4,w=(t<.55?mix(.0785*q.w,jw,ss(0,.55,t)):mix(jw,ch,ss(.52,.98,t)))*sqrt(max(0,1-max(0,(t-.9)/.1)**2)),cz=max(0,1-t**mix(4.2,3.7,F))**.25;
      x=sin(A)*mix(c3*.0785*q.w*(1-.33*t*t),w,fr);if(ca>0)z=ca*mix(c3*.092,cz*.0905+.006*t*q.chin,fr);else z*=1-.3*t;y*=1-.36*ss(.8,-.15,ca)*t*t;}x*=1-.035*g(dy-.22,.16)*fr;return[x,y,z];}
  feat(X,Y){const q=this.q,x=abs(X);let d=0;
    {const t=clamp((-.03-Y)/.03),cx=.0165+.0135*t;d-=q.lines*.0026*(.5+q.age)*g(x-cx,.0028)*ss(-.066,-.055,Y)*ss(-.022,-.032,Y);d+=q.lines*.0022*(.4+q.age)*g(x-cx-.008,.006)*ss(-.066,-.05,Y)*ss(-.018,-.03,Y);
    d-=q.lines*.0016*q.age*(1-abs(sin((Y-.045)*330+x*9)))**2*ss(.04,.05,Y)*ss(.082,.07,Y)*ss(.055,.035,x);d-=q.lines*.0022*q.age*g(x-.0055,.0016)*g(Y-.03,.008);d-=q.lines*.0016*q.age*g(Y+.0105+.12*(x-.031)**2*10,.002)*g(x-.031,.013);}
    if(Y<-.035)Y-=q.smile*9*x*x;
    d+=.0065*q.brow*g(Y-.027,.0075)*g(x-.024,.02)-.0125*q.soc*g(x-.0315,.0145)*g(Y-.006,.0105);
    const n=clamp((.026-Y)/.056),w=mix(.0052,.0082,n);d+=q.nose*mix(.005,.0235,n**1.25)*g(X,w)*ss(-.043,-.031,Y)*ss(.046,.02,Y);
    d+=q.nose*.0085*g(x-.0115,.0048)*g(Y+.0315,.0058);
    d+=.0055*g(X,.025)*g(Y+.057,.016);
    d+=q.lip*(.0052*g(Y+.0522-.0014*g(x,.004),.0034)*g(X,.0145)+.0068*g(Y+.0632,.0042)*g(X,.0125)-.0058*g(Y+.0573,.0014)*ss(.026,.019,x))-.0022*g(x-.0265,.0035)*g(Y+.0573,.005)-.0016*g(X,.0032)*g(Y+.0445,.005);
    d-=.0045*g(Y+.0745,.0052)*g(X,.017);d+=.0085*q.chin*g(Y+.09,.011)*g(X,.018);
    d+=.0058*q.cheek*g(x-.05,.013)*g(Y+.012,.013)-.0026*q.cheek*g(x-.048,.012)*g(Y+.048,.017);return d;}
  pt(A,dy,h=0,fk=1){const p=this.skull(A,dy),w=ss(0,.35,cos(A))*fk;if(w>0)p[2]+=this.feat(p[0],p[1])*w;if(h){const c=sqrt(max(0,1-dy*dy)),n=[sin(A)*c,dy*.8,cos(A)*c],l=Math.hypot(...n)||1;for(let i=0;i<3;i++)p[i]+=n[i]/l*h;}return p;}
  // punt de la cara donat x,y
  at(X,Y,h=0,fk=1){const dy=clamp(Y/.122,-.99,.99);let A=0;for(let i=0;i<7;i++){const w=abs(this.skull(PI/2*.9999,dy)[0])||.01,p=this.skull(A||.001,dy),r=p[0]/(sin(A||.001)||1)||w;A=asin(clamp(X/r,-.98,.98));}return this.pt(A,dy,h,fk);}
  sculpt(mat='skin',paint){const S=this.S,nu=Math.round(108*S/2)*2,nv=Math.round(104*S),sm=this.q.smile;if(paint?.o){this.fo={...paint.o};paint=null;}this.G.grid(nu,nv,(u,v)=>{const s=2*u-1;return this.T(...this.pt(-PI*(.36*s+.64*s*s*s),sin(LAT(v))));},mat,3,{paint:paint&&((x,y,z)=>{const k=this.k;const X=x/k,Y=(y-HY-(k-1)*.09)/k;return paint(X,Y<-.035?Y-sm*9*X*X:Y,(z-HZ)/k);})});return this;}
  // placa que segueix el crani; a i y poden ser funcions. vora bisellada
  plate(mat,a,y,h=.008,{nu=18,nv=10,bev=.16,fk=0,fn,bulge=0}={}){const S=min(1,this.S);nu=max(6,Math.round(nu*S));nv=max(4,Math.round(nv*S));
    this.G.grid(nu,nv,(u,v)=>{const Y=typeof y==='function'?y(1-u*2):y,dy=clamp(mix(Y[1],Y[0],v),-.995,.995),R=typeof a==='function'?a(v,dy):a,A=mix(R[1],R[0],u),e=min(1,min(u,1-u,v,1-v)/bev),k=sqrt(max(0,1-(1-e)**2));return this.T(...this.pt(A,dy,mix(-.007,h+bulge*sin(u*PI)*sin(v*PI),k)+(fn?fn(A,dy):0),fk));},mat,3,{wrap:false});return this;}
  // taca amb contorn propi damunt la cara: r(φ) en metres
  blob(mat,cx,cy,r,h=.004,{dome=0,fk=1,nu=26,nv=6}={}){this.G.grid(nu,nv,(u,v)=>{const t=u*TAU,q=r(t),e=v>.8?1-(v-.8)/.2:1;return this.T(...this.at(cx+cos(t)*q*min(1,v/.8+(v>.8?.03*(v-.8)/.2:0)),cy-sin(t)*q*min(1,v/.8+(v>.8?.03*(v-.8)/.2:0)),mix(-.006,h+dome*(1-(v/.8)**2)*(v<.8?1:0),sqrt(max(0,e))),fk));},mat,3);return this;}
  // o: up/lo obertura, tilt (+ aixeca la comissura de fora), iris, lash
  // les faccions es dibuixen a inkface.js; aquí només es recull com són
  eyes(o={}){if(this.fo){const q=this.q;this.G.face={H:this,f:{...this.fo,fem:q.fem,age:q.age,smile:q.smile,tilt:o.tilt||0}};return this;}return this.eyes3(o);}
  eyes3({up=.5,lo=.36,tilt=.08,ir=.52,r=.0136,lash=.0012,y=.004,x=.0312,lid='skin',tint}={}){const G=this.G,S=min(1,this.S+.2);r*=this.q.fem?1.2:1.1;tilt*=.7;up+=this.q.fem?.06:.07;lo+=.02;ir*=.96;if(tint)tint=tint.map(c=>.55+.45*c);
    for(const s of[1,-1]){const b=this.at(s*x,y),c=[s*x,y,b[2]-r*.42],yaw=s*.13,Q=(X,Y,Z)=>this.T(c[0]+X*cos(yaw)+Z*sin(yaw),c[1]+Y,c[2]-X*sin(yaw)+Z*cos(yaw));
      G.grid(Math.round(20*S),12,(u,v)=>{const t=u*TAU,f=v<.25?v/.25*ir*.42:v<.6?mix(ir*.42,ir,(v-.25)/.35):mix(ir,1.7,(v-.6)/.4),R=r*(1+.035*g(f,ir*.7));return Q(R*sin(f)*cos(t),-R*sin(f)*sin(t),R*cos(f));},(u,v)=>v<.25?'pupil':v<.6?'iris':'eye',3,{paint:(x,y)=>{const k=1-.5*ss(.35*r,1.0*r,(y-HY-(this.k-1)*.09)/this.k-c[1]);return[k,k,k];}});
      const rim=(B,k)=>{const o=max(0,1-B*B);return k*o**.75+tilt*-B*s;},sp=(t,f,R)=>Q(R*cos(f)*cos(t),R*sin(f),R*cos(f)*sin(t)),tt=B=>PI/2+B*1.3;
      G.grid(14,5,(u,v)=>{const B=2*u-1;return sp(tt(B),mix(1.45,rim(B,up),v**.7),r*(1.12+.03*sin(v*PI)));},lid,3,{wrap:false,paint:tint&&(()=>tint)});
      G.grid(14,4,(u,v)=>{const B=2*u-1;return sp(tt(B),mix(rim(B,-lo),-1.45,v**1.4),r*(1.1+.03*sin(v*PI)));},lid,3,{wrap:false});
      const L=[];for(let i=0;i<=6;i++){const B=(i/6*2-1)*.98,p=sp(tt(B),rim(B,up),r*1.13);L.push([...p,lash*this.k*(.6+.8*(-B*s*.5+.5))]);}G.path(3,L,'lash',5,2);G.ball(3,Q(-.0038,.0042,r*1.02),[.0014,.0014,.0009],'spec',null,6,4);}
    return this;}
  // celles: a = angle (+ enfadat), th gruix
  brows(o={}){if(this.G.face){Object.assign(this.G.face.f,{ba:o.a,bt:Math.min(1.25,(o.th||.0042)/(this.q.fem?.0029:.0047)),brow:o.mat});return this;}return this.brows3(o);}
  brows3({y=.0285,a=.2,th=.0042,x0=.011,x1=.05,arch=.004,mat='hair'}={}){a*=this.q.fem?.55:.72;if(this.q.fem){th*=1.12;y-=.0015;}for(const s of[1,-1]){const L=[];for(let i=0;i<=5;i++){const t=i/5,X=mix(x0,x1,t),Y=y+(t-.45)*(x1-x0)*a+arch*sin(t*PI*.9)-(t>.8?(t-.8)*.012:0),p=this.at(s*X,Y,.0012);L.push([...this.T(...p),th*this.k*(.75+.5*sin(t*PI*.8))*(1-.75*t**4)]);}this.G.path(3,L,mat,6,3);}return this;}
  ears({y=.0,k=1,mat='skin'}={}){for(const s of[1,-1]){const G=this.G,p=this.skull(s*(PI/2+.14),y/.122),C=(X,Y,Z)=>this.T(p[0]+s*X*k,p[1]+Y*k,p[2]+Z*k);
      G.ball(3,C(.003,0,0),[.0065*k,.024*k,.0145*k],mat,[.18,-s*.35,0],10,8);const L=[];for(let i=0;i<=8;i++){const t=-1.15+i/8*4.4;L.push([...C(.0075+.002*sin(t),cos(t-.55)*.0245+.001,-sin(t-.55)*.0145-.001),.0032*k]);}G.path(3,L,mat,6,2);G.ball(3,C(.006,-.023,.005),[.0045*k,.0065*k,.005*k],mat,null,7,5);}return this;}
  // floc: punts locals [x,y,z]; w amplada; pla contra el cap
  lock(pts,w,{mat='hair',th=.42,fl=0,seed=0,tip=.04,sub=3,nu=6,sh=1}={}){const n=pts.length-1,nv=n*sub,k=this.k,cr=(f,j)=>{const i=min(n-1,f|0),t=f-i,q=z=>pts[clamp(z,0,n)][j],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);},P=f=>[cr(f,0),cr(f,1),cr(f,2)],c=mix(.78,1.2,rnd(seed+3.3))*sh;
    this.G.grid(nu,nv,(u,v)=>{const f=v*n,p=P(f),a=P(max(0,f-.06)),b=P(min(n,f+.06)),d=b.map((q,i)=>q-a[i]),l=Math.hypot(...d)||1;for(let i=0;i<3;i++)d[i]/=l;let o=[p[0],p[1]*.55,p[2]+.012];const dt=o[0]*d[0]+o[1]*d[1]+o[2]*d[2];o=o.map((q,i)=>q-dt*d[i]);const m=Math.hypot(...o)||1;o=o.map(q=>q/m);
      const X=[d[1]*o[2]-d[2]*o[1],d[2]*o[0]-d[0]*o[2],d[0]*o[1]-d[1]*o[0]],R=w*mix(.62,1,ss(0,.3,v))*(1-(1-tip)*ss(.45,1,v))*(v<.001||v>.999?.02:1),t=u*TAU,A=cos(t)*R,B=sin(t)*R*th;return this.T(p[0]-X[0]*A+o[0]*B,p[1]-X[1]*A+o[1]*B,p[2]-X[2]*A+o[2]*B);},mat,3,{flut:fl?(u,v)=>v*v*fl:null,paint:(x,y,z,u,v)=>{const s=c*mix(.72,1.12,v)*(.9+.14*sin(u*TAU));return[s,s,s];}});return this;}
  // base de cabell: line(|A|) = alçada de la vora; s'enfonsa a la pell perquè no hi hagi cantells
  cap(line,h=.008,{mat='hair',fade=.09,rough=.003,fr=16}={}){const S=this.S,nu=Math.round(84*S/2)*2,nv=Math.round(40*S);this.G.grid(nu,nv,(u,v)=>{const A=PI*(1-2*u),l0=line(abs(A),A),dy=sin(mix(PI/2,Math.asin(clamp(l0-.012,-.97,.97)),v)),m=ss(0,1,(dy-l0)/fade);return this.T(...this.pt(A,dy,mix(-.012,h+rough*sin(A*fr+dy*5),m),0));},mat,3,{paint:(x,y,z,u)=>{const s=.72+.16*sin(u*TAU*fr*1.5);return[s,s,s];}});return this;}
  // pentinat: flocs des de l'arrel (A,dy) seguint la direcció dir(A,dy)->[dA,dDy,alçada] n passos
  comb(roots,w,step,n=4,o={}){roots.forEach(([A,dy,lw=1],i)=>{const L=[];let a=A,y=dy,h=.001;for(let j=0;j<=n;j++){L.push(this.pt(a,clamp(y,-.97,.985),h,0));const d=step(a,y,j,rnd(i+7.7),A);a+=d[0];y+=d[1];h+=d[2];}this.lock(L,w*lw*mix(.85,1.2,rnd(i*3.1)),{seed:i,...o});});return this;}
  ball(x,y,z,r,m,rot,nu=8,nv=6){this.G.ball(3,this.T(x,y,z),r.map(a=>a*this.k),m,rot,nu,nv);return this;}
  box(x,y,z,r,m,rot,e=.4){this.G.box(3,this.T(x,y,z),r.map(a=>a*this.k),m,rot,e,10,6);return this;}
  path(L,m,nu=6,sub=4){this.G.path(3,L.map(p=>[...this.T(p[0],p[1],p[2]),p[3]*this.k]),m,nu,sub);return this;}
  cyl(x,y,z,a,b,h,m,rot,nu=14){this.G.cyl(3,this.T(x,y,z),a*this.k,b*this.k,h*this.k,m,rot,nu);return this;}
}
// maquillatge de la pell: llavis, galtes, conca de l'ull i barba de tres dies
export const tone=(o={})=>{const f=tone0(o);f.o={lip:o.lip,stub:o.stub,scar:o.scar,war:o.war};return f;};
const tone0=({lip=[1,.62,.6],blush=.12,shade=.22,stub=0,scar}={})=>(x,y,z)=>{if(z<.02)return[1,1,1];const X=abs(x);let r=1,G=1,b=1;const ax=min(1,X/.0245),up=-.0573+.0075*(1-ax*ax)**.8-.0014*g(X,.0032),dn=-.0573-.0098*(1-ax*ax)**.7,m=ss(up+.0013,up-.0013,y)*ss(dn-.0013,dn+.0013,y)*ss(1,.93,ax);r*=mix(1,lip[0],m);G*=mix(1,lip[1],m);b*=mix(1,lip[2],m);const L=g(y+.0573,.0014)*ss(.026,.02,X)*.55;r*=1-L;G*=1-L;b*=1-L;
  const k=blush*(g(X-.043,.014)*g(y+.02,.014)+.7*g(x,.009)*g(y+.03,.008));G*=1-k;b*=1-k*1.1;const e=shade*g(X-.031,.016)*g(y-.008,.013);r*=1-e;G*=1-e*1.15;b*=1-e;
  const s=stub*ss(-.03,-.05,y+.25*max(0,.03-X)*0)*(1-m)*(.6+.4*ss(.0,.03,X))*ss(.0,.03,z);r*=1-s*.8;G*=1-s*.72;b*=1-s*.62;const N=.4*g(X-.0085,.0026)*g(y+.0385,.0022);r*=1-N;G*=1-N;b*=1-N;
  if(scar&&scar(x,y)){r*=1.12;G*=.72;b*=.7;}return[r,G,b];};
export {g as gauss,mix,ss,rnd};
