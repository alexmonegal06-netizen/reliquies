// Constructor procedural de personatges: una sola SkinnedMesh per personatge (1 draw call).
import * as THREE from 'three';
import {clamp,smooth,TAU} from '../core/util.js';
export const BN=['hips','spine','chest','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'];
export const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
const PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14];
const spow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const _c=new THREE.Color();
export class GB{
  constructor(mats){this.mats=mats;this.p=[];this.n=[];this.c=[];this.m=[];this.si=[];this.sw=[];this.ix=[];this.k={};}
  mat(k){let m=this.k[k];if(!m){const s=this.mats[k]||this.mats.main;_c.set(s[0]);m=this.k[k]=[_c.r,_c.g,_c.b,(s[1]??.6)+(this.cls?k==='hair'?1:k==='skin'?2:0:0),s[2]??0,s[3]??0];}return m;}
  // fn(u,v)->[x,y,z]; u gira (x=cos,z=sin), v baixa. zone(u,v)->material|null
  grid(nu,nv,fn,zone,wt,{wrap=true,flut=null,paint=null}={}){
    const W=wrap?nu:nu+1,N=W*(nv+1),P=new Float32Array(N*3),Nn=new Float32Array(N*3);
    for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const q=fn(i/nu,j/nv),o=(j*W+i)*3;P[o]=q[0];P[o+1]=q[1];P[o+2]=q[2];}
    const quads=[];
    const tri=(a,b,c)=>{a*=3;b*=3;c*=3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of[a,b,c]){Nn[o]+=x;Nn[o+1]+=y;Nn[o+2]+=z;}};
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const i2=wrap?(i+1)%nu:i+1,a=j*W+i,b=j*W+i2,c=(j+1)*W+i2,d=(j+1)*W+i;
      tri(a,b,c);tri(a,c,d);const z=typeof zone==='string'?zone:zone((i+.5)/nu,(j+.5)/nv);if(z)quads.push([a,b,c,d,z]);}
    const map=new Map();
    const vert=(i,z)=>{const key=z+i;let r=map.get(key);if(r!==undefined)return r;r=this.p.length/3;map.set(key,r);const o=i*3;
      this.p.push(P[o],P[o+1],P[o+2]);const l=Math.hypot(Nn[o],Nn[o+1],Nn[o+2])||1;this.n.push(Nn[o]/l,Nn[o+1]/l,Nn[o+2]/l);
      const m=this.mat(z);const u=(i%W)/nu,v=((i/W)|0)/nv,pc=paint?paint(P[o],P[o+1],P[o+2],u,v):null;pc?this.c.push(m[0]*pc[0],m[1]*pc[1],m[2]*pc[2]):this.c.push(m[0],m[1],m[2]);this.m.push(m[3],m[4],m[5],flut?flut(u,v):0);
      const w=typeof wt==='function'?wt(P[o],P[o+1],P[o+2]):[wt,1,0];this.si.push(w[0],w[2]||0,0,0);this.sw.push(w[1],1-w[1],0,0);return r;};
    for(const[a,b,c,d,z]of quads){const A=vert(a,z),B_=vert(b,z),C=vert(c,z),D=vert(d,z);this.ix.push(A,B_,C,A,C,D);}
    return this;
  }
  xf(rot,c){const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(rot||[0,0,0])));const m=e.elements;
    return(x,y,z)=>[m[0]*x+m[4]*y+m[8]*z+c[0],m[1]*x+m[5]*y+m[9]*z+c[1],m[2]*x+m[6]*y+m[10]*z+c[2]];}
  box(b,c,h,mat,rot,e=.35,nu=12,nv=6){const T=this.xf(rot,c);
    return this.grid(nu,nv,(u,v)=>{const t=(u+.5/nu)*TAU,f=Math.PI/2-v*Math.PI,cf=spow(Math.cos(f),e);return T(h[0]*cf*spow(Math.cos(t),e),h[1]*spow(Math.sin(f),e),h[2]*cf*spow(Math.sin(t),e));},mat,b);}
  ball(b,c,h,mat,rot,nu=12,nv=8){return this.box(b,c,typeof h==='number'?[h,h,h]:h,mat,rot,1,nu,nv);}
  cyl(b,c,r1,r2,h,mat,rot,nu=10){const T=this.xf(rot,c),R=[0,r1,r1,r2,r2,0],Y=[.5,.5,.5,-.5,-.5,-.5]; // r1 dalt, r2 baix
    return this.grid(nu,5,(u,v)=>{const i=Math.round(v*5),t=u*TAU;return T(R[i]*Math.cos(t),Y[i]*h,R[i]*Math.sin(t));},mat,b);}
  spike(b,c,r,h,mat,rot,nu=6){return this.cyl(b,c,.001,r,h,mat,rot,nu);}
  torus(b,c,R,r,mat,rot,nu=20,nv=6,arc=1){const T=this.xf(rot,c);
    return this.grid(nu,nv,(u,v)=>{const t=u*TAU*arc,f=-v*TAU,q=R+r*Math.cos(f);return T(q*Math.cos(t),r*Math.sin(f),q*Math.sin(t));},mat,b,{wrap:arc===1});}
  // bola solta de cable/banya: punts [x,y,z,r]
  path(b,pts,mat,nu=7,sub=4,flut){const n=pts.length-1,nv=n*sub,at=v=>{const f=v*n,i=Math.min(n-1,f|0),t=f-i,g=k=>pts[clamp(k,0,n)],a=g(i-1),q=g(i),c=g(i+1),d=g(i+2);
      return[0,1,2,3].map(k=>.5*(2*q[k]+(c[k]-a[k])*t+(2*a[k]-5*q[k]+4*c[k]-d[k])*t*t+(3*q[k]-a[k]-3*c[k]+d[k])*t*t*t));};
    return this.grid(nu,nv,(u,v)=>{const p=at(v),q=at(Math.min(1,v+.01)),o=v>.98?at(v-.02):p,e=v>.98?p:q;const d=new THREE.Vector3(e[0]-o[0],e[1]-o[1],e[2]-o[2]).normalize();
      const s=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);const X=s.clone().cross(d).normalize(),Y=d.clone().cross(X);const t=-u*TAU,r=Math.max(.0005,p[3]),C=Math.cos(t)*r,S=Math.sin(t)*r;
      return[p[0]+X.x*C+Y.x*S,p[1]+X.y*C+Y.y*S,p[2]+X.z*C+Y.z*S];},mat,b,{flut:flut?(u,v)=>v*flut:null});}
  ao(skin){const P=this.p,N=this.n,n=P.length/3,o=new Float32Array(n).fill(1);if(n<30)return o;const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const k=i%3;if(P[i]<mn[k])mn[k]=P[i];if(P[i]>mx[k])mx[k]=P[i];}const c=Math.max(.026,Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/110),D=[0,1,2].map(k=>Math.ceil((mx[k]-mn[k])/c)+2),G=new Uint8Array(D[0]*D[1]*D[2]);const id=(x,y,z)=>{const a=(x-mn[0])/c|0,b=(y-mn[1])/c|0,d=(z-mn[2])/c|0;return x<mn[0]||y<mn[1]||z<mn[2]||a>=D[0]||b>=D[1]||d>=D[2]?-1:(a*D[1]+b)*D[2]+d;};
    for(let i=0;i<this.ix.length;i+=3){const a=this.ix[i]*3,b=this.ix[i+1]*3,d=this.ix[i+2]*3;for(const[u,v]of[[0,0],[1,0],[0,1],[.33,.33],[.5,.5]]){const w=1-u-v,q=id(P[a]*w+P[b]*u+P[d]*v,P[a+1]*w+P[b+1]*u+P[d+1]*v,P[a+2]*w+P[b+2]*u+P[d+2]*v);if(q>=0)G[q]=1;}}
    const R=[];for(let i=0;i<10;i++){const y=1-(i+.5)/10*.95,r=Math.sqrt(1-y*y),t=i*2.4;R.push([Math.cos(t)*r,y,Math.sin(t)*r]);}
    for(let i=0;i<n;i++){const j=i*3,nx=N[j],ny=N[j+1],nz=N[j+2];let tx=Math.abs(ny)>.9?1:0,ty=tx?0:1,tz=0,ax=ty*nz-tz*ny,ay=tz*nx-tx*nz,az=tx*ny-ty*nx;const l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;const bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax;let oc=0,W=0;
      for(const[a,b,d]of R){const dx=ax*a+nx*b+bx*d,dy=ay*a+ny*b+by*d,dz=az*a+nz*b+bz*d;W+=b;for(let s=1.9;s<7.5;s+=1.1){const t=s*c,q=id(P[j]+nx*c*.6+dx*t,P[j+1]+ny*c*.6+dy*t,P[j+2]+nz*c*.6+dz*t);if(q>=0&&G[q]){oc+=b*(1.15-s*.11);break;}}}o[i]=Math.max(.12,1-oc/W*1.05);}return o;}
  geo(skin=true){const g=new THREE.BufferGeometry(),A=(n,a,s,T=Float32Array)=>g.setAttribute(n,new THREE.BufferAttribute(new T(a),s));
    A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('aM',this.m,4);A('aO',this.ao(),1);if(skin){A('skinIndex',this.si,4,Uint8Array);A('skinWeight',this.sw,4);}
    g.setIndex(this.ix);g.computeBoundingSphere();return g;}
}
const interp=(rows,v)=>{const n=rows.length-1,f=v*n,i=Math.min(n-1,f|0),t=f-i,g=k=>rows[clamp(k,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));};
const bl=(y,a,b)=>clamp((y-a)/(b-a));
const gs=(x,s)=>Math.exp(-x*x/(2*s*s));
export const DP={sw:.215,hw:.098,arm:1,fore:1,leg:1,chest:1,waist:1,hip:1,neck:1,head:1,hand:1,fem:0,belly:0};
const mixN=(a,b,t)=>a+(b-a)*t;
// v de la taula tal que la columna 0 val y (alçades decreixents o creixents)
const rowV=(R,y)=>{const up=R[0][0]<R[R.length-1][0];let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;(interp(R,m)[0]<y)===up?a=m:b=m;}return(a+b)/2;};
export function joints(P){const s=P.sw,h=P.hw;return[[0,.98,0],[0,1.12,0],[0,1.3,0],[0,1.56,0],[s,1.46,0],[s,1.16,0],[s,.9,0],[-s,1.46,0],[-s,1.16,0],[-s,.9,0],[h,.94,0],[h,.51,0],[h,.09,0],[-h,.94,0],[-h,.51,0],[-h,.09,0]];}
const HC=[0,1.725,.008];
export function headPt(P,dx,dy,dz,k=1,face=1){let x=dx*.088,y=dy*.122,z=dz*.104;if(dy<0){const t=-dy;x*=1-.34*t*t;z=z*(1-.18*t)+.014*t;}
  if(dz>0&&face){z+=.024*gs(dx,.1)*gs(dy+.12,.15)*face;z-=.013*gs(Math.abs(dx)-.36,.13)*gs(dy-.06,.1)*face;z+=.006*gs(dy-.24,.08)*face;z+=.005*gs(dx,.2)*gs(dy+.5,.06)*face;}
  const s=P.head*k;return[HC[0]+x*s,HC[1]+y*s+(P.head-1)*.09,HC[2]+z*s];}
// proporcions de superheroi: espatlla i pit amples, cintura estreta, braços i coll forts, cap una mica més petit
export function heroP(look){const P={...DP,...look.P};P.vt=0;if(look.head?.build&&!look.beast){const F=P.fem;P.vt=F?.55:1;P.sw*=F?1.045:1.075;P.arm*=F?.9:1.13;if(F){P.waist*=.93;P.fore=(P.fore||1)*.92;}P.hip*=F?1:.97;P.neck*=F?.9:1.16;P.leg*=look.bs>=2?1.02:F?.97:.94;}return P;}
// proporció heroica: cames més llargues i coll curt, sense tocar res del que es modela a sobre
export const stretch=look=>look.head?.build&&!look.beast&&!look.noStretch?{k:look.lk??(look.bs>=2?1.05:1.1),n:look.nk??(look.bs>=2?.03:.022)}:null;
const legY=(y,q)=>y<.94?y*q.k:y+.94*(q.k-1);
const reshape=(g,look)=>{const q=stretch(look);if(!q)return g;const p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;for(let i=0;i<p.count;i++){const y=p.getY(i),a=si.getX(i)===3?sw.getX(i):0,b=si.getY(i)===3?sw.getY(i):0;p.setY(i,legY(y,q)-q.n*Math.max(a+b,si.getX(i)<3?clamp((y-1.49)/.07):0));}g.computeBoundingSphere();return g;};
export function buildBody(look,mats,q=1,far=1){
  const P=heroP(look),G=new GB(mats),S=([.6,1.05,1.35][q|0]||1)*(look.lod||1)*far;G.P=P;G.S=S;G.cls=!!look.head?.build;if(G.cls&&!look.beast)P.head*=P.fem?.99:.95; // herois: pell i cabell tenen acabat propi al shader
  const zt=look.zt||(()=>'main'),za=look.za||(()=>'main'),zl=look.zl||(()=>'main');
  if(!look.noBody){
  const c=P.chest,w=P.waist,h=P.hip,F=P.fem;
  const nk=G.cls?Math.min(P.neck,1.16):P.neck,vt=P.vt,vc=1+.085*vt,vw=1-.055*vt;const T=[[.86,.03,.03],[.885,.1*h,.085*h],[.94,(F?.158:.146)*h,.106*h],[1.0,(F?.162:.149)*h,.108*h],[1.08,(F?.138:.139)*w*vw,.096*w],[1.15,(F?.13:.139)*w*vw,.092*w],[1.25,(F?.15:.164)*(c+w)/2,.104*(c+w)/2],[1.35,(F?.176:.194)*c*vc,.122*c],[1.43,(F?.184:.2)*c*vc,.12*c],[1.49,(F?.162:.18)*c*vc,.096*c],...(G.cls?[[1.525,(F?.104:.136)*(nk+c)/2,.08*nk],[1.556,(F?.062:.086)*nk,.066*nk],[1.592,(F?.05:.068)*nk,.058*nk]]:[[1.535,(F?.085:.115)*(P.neck+c)/2,.076*P.neck],[1.575,(F?.055:.066)*P.neck,.062*P.neck]]),[1.66,(F?.052:.058)*nk,.058*nk]];
  const HR=G.cls,M=HR?1.5:1,nu=Math.round((HR?48:38)*S/2)*2,nv=Math.round((HR?60:46)*S);
  // punt del tors: a = angle (0 davant, + cap a +x), h = separació de la pell
  const torso=(a,y,row,h=0)=>{const[,rx,rz]=row||interp(T,rowV(T,y)),aa=Math.abs(a);let k=1;
    if(F){k+=.3*gs(aa-.52,.3)*gs(y-1.36,.045);}else{k+=M*(.15*gs(aa-.46,.27)*gs(y-1.4,.04)-.075*gs(aa,.07)*gs(y-1.38,.07)-.035*gs(aa-.5,.4)*gs(y-1.335,.014))+.05*gs(aa-1.75,.35)*gs(y-1.33,.07);}
    if(y>1.02&&y<1.32){const m=(F?.45:1)*M,e=Math.min(1,(y-1.02)/.05,(1.32-y)/.04),row=Math.abs(Math.sin((y-1.03)*Math.PI/.078));k+=m*e*(.046*gs(aa-.24,.15)*Math.sqrt(row)-.045*gs(aa,.05)-.036*gs(aa-.56,.07)+.028*gs(aa-.95,.2)*(.6+.4*Math.sin(y*90+aa*4)));}
    k+=M*(.05*gs(Math.PI-aa-.5,.3)*gs(y-1.36,.1)-.07*gs(Math.PI-aa,.12)*gs(y-1.3,.16));k+=P.belly*gs(aa,.8)*gs(y-1.12,.1);
    if(HR){k+=.07*gs(y-1.487-.012*aa,.007)*gs(aa-.55,.4);k+=.05*gs(Math.PI-aa-.75,.2)*gs(y-1.42,.03);}
    return[(rx*k+h)*Math.sin(a),y,(rz*k+h)*Math.cos(a)-.012*gs(y-1.15,.1)];};
  const wT=(x,y)=>y<1?[0,1,0]:y<1.16?[1,bl(y,1,1.16),0]:y<1.32?[2,bl(y,1.16,1.32),1]:y<1.54?[2,1,0]:[3,bl(y,1.54,1.63),2];
  G.grid(nu,nv,(u,v)=>{const row=interp(T,1-v);let a=Math.PI/2-u*TAU;while(a<-Math.PI)a+=TAU;return torso(a,row[0],row);},
   (u,v)=>{let a=Math.PI/2-u*TAU;while(a<-Math.PI)a+=TAU;return zt(interp(T,1-v)[0],a);},wT);
  const ar=P.arm,fo=P.fore*ar,A=[[1.535,.012,0],[1.525,.05*ar,0],[1.485,.076*ar,0],[1.42,.08*ar,.002],[1.35,.062*ar,.002],[1.28,.064*ar,.006],[1.215,.052*ar,.002],[1.16,.046*ar,-.004],[1.095,.06*fo,0],[1.03,.053*fo,0],[.95,.038*fo,0],[.885,.033*fo,0]];
  const L=[[.99,.07*P.leg,.09*P.leg],[.92,.093*P.leg,0],[.82,.096*P.leg,.008],[.7,.085*P.leg,.012],[.59,.064*P.leg,.004],[.51,.059*P.leg,.004],[.44,.061*P.leg,-.006],[.36,.066*P.leg,-.014],[.25,.05*P.leg,-.008],[.14,.038*P.leg,0],[.06,.042*P.leg,0]];L[0][2]=0;
  const na=Math.round((HR?20:16)*S)+2,nva=Math.round((HR?36:30)*S);
  const armP=(s,t,row,h=0)=>{let[y,r,z]=row;const o=y>1.45?-s*.02*(y-1.45)/.08:0,fr=Math.sin(t),sd=Math.abs(Math.cos(t));r*=1+M*(.13*gs(y-1.33,.045)*Math.max(0,fr)+.12*gs(y-1.35,.05)*Math.max(0,-fr)-.07*gs(y-1.34,.06)*sd**6-.06*gs(y-1.395,.012)*sd)+.07*gs(y-1.45,.035)*sd+.07*M*gs(y-1.08,.035)*sd;r+=h;return[s*P.sw+o+r*.92*Math.cos(t),y,z+r*Math.sin(t)];};
  const legP=(s,t,row,h=0)=>{let[y,r,z]=row;const fr=Math.sin(t),cs=Math.cos(t)*s;r*=1+M*(.07*gs(y-.76,.09)*Math.max(0,fr)-.05*gs(y-.76,.08)*gs(cs,.13)*Math.max(0,fr)+.12*gs(y-.6,.03)*gs(cs+.6,.35)*Math.max(0,fr)+.07*gs(y-.62,.035)*gs(cs-.6,.35)*Math.max(0,fr)-.05*gs(y-.33,.07)*Math.max(0,fr))+.13*gs(y-.36,.055)*Math.max(0,-fr)*(1-.35*gs(cs,.14))+.07*gs(y-.51,.02)*gs(cs,.5)*Math.max(0,fr);r+=h;return[s*P.hw+r*.95*Math.cos(t),y,z+r*Math.sin(t)];};
  const wA=s=>{const ua=s>0?4:7;return(x,y)=>y>1.44?[ua,1-.55*bl(y,1.44,1.53),2]:y>1.205?[ua,1,0]:y>1.115?[ua+1,1-bl(y,1.115,1.205),ua]:[ua+1,1,0];},wL=s=>{const th=s>0?10:13;return(x,y)=>y>.9?[th,1-.5*bl(y,.9,.99),0]:y>.56?[th,1,0]:y>.46?[th+1,1-bl(y,.46,.56),th]:y>.11?[th+1,1,0]:[th+2,1-bl(y,.05,.11),th+1];};
  // placa bisellada que segueix el cos. K: 'T' tors, 'A' braç, 'L' cama. a (+ = cap enfora en braços i cames), y=[baix,dalt]; poden ser funcions de -1..1
  G.panel=(K,s,mat,a,y,h=.012,{nu=14,nv=10,bev=.18,fn,bulge=0,paint}={})=>{const q=Math.min(1,S);nu=Math.max(6,Math.round(nu*q));nv=Math.max(4,Math.round(nv*q));const full=typeof a!=='function'&&a[1]-a[0]>6.2,fl=K==='T'?1:s;
    G.grid(nu,nv,(u,v)=>{const Y=typeof y==='function'?y((1-u*2)*fl):y,yy=mixN(Y[1],Y[0],v),R=typeof a==='function'?a(v):a,A0=fl>0?mixN(R[1],R[0],u):mixN(-R[0],-R[1],u),e=Math.min(1,(full?Math.min(v,1-v):Math.min(u,1-u,v,1-v))/bev),k=Math.sqrt(Math.max(0,1-(1-e)**2)),hh=mixN(-.008,h+bulge*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),k)+(fn?fn(A0*fl,yy):0)*k;
      if(K==='T')return torso(A0,yy,null,hh);const row=interp(K==='A'?A:L,rowV(K==='A'?A:L,yy));return(K==='A'?armP:legP)(s,Math.PI/2-A0,row,hh);},mat,K==='T'?wT:K==='A'?wA(s):wL(s),{wrap:false,paint});return G;};
  // casquet d'espatllera: el·lipsoide obert, f=[baix,dalt] elevació
  G.dome=(s,mat,R,f,az=[-1.75,1.75],{c=[0,1.455,0],tilt=.3,th=.012,nu=20,nv=9,fn}={})=>{const q=Math.min(1,S),cc=Math.cos(tilt),sn=Math.sin(tilt);nu=Math.max(8,Math.round(nu*q));nv=Math.max(4,Math.round(nv*q)); // az 0 = cap enfora, + cap endavant
    G.grid(nu,nv,(u,v)=>{const F0=mixN(f[1],f[0],v),t=s>0?mixN(az[0],az[1],u):mixN(az[1],az[0],u),e=Math.min(1,Math.min(u,1-u,f[1]>1.4?1:v,1-v)/.14),k=Math.sqrt(Math.max(0,1-(1-e)**2)),d=mixN(-th,0,k)+(fn?fn(t,F0):0),x=(R[0]+d)*Math.cos(F0)*Math.cos(t),y=(R[1]+d)*Math.sin(F0),z=(R[2]+d)*Math.cos(F0)*Math.sin(t);return[s*(P.sw+c[0]+x*cc+y*sn),c[1]+y*cc-x*sn,c[2]+z];},mat,s>0?4:7,{wrap:false});return G;};
  for(const s of[1,-1]){const ua=s>0?4:7,th=s>0?10:13,x0=s*P.sw,xh=s*P.hw;
    G.grid(na,nva,(u,v)=>armP(s,u*TAU,interp(A,v)),(u,v)=>za(interp(A,v)[0],s,u),
     (x,y)=>y>1.44?[ua,1-.55*bl(y,1.44,1.53),2]:y>1.205?[ua,1,0]:y>1.115?[ua+1,1-bl(y,1.115,1.205),ua]:[ua+1,1,0]);
    if(!look.noHands&&HR){const hk=P.hand*fo,hz=za(.88,s,0),hb=ua+2,HX=(X,Y,Z)=>[x0-s*X*hk,.875+Y*hk,Z*hk],plate=look.knuck;
      // palmell amb volum de tendons i base del polze; dits de tres falanges
      G.grid(16,10,(u,v)=>{const t=u*TAU,c=Math.cos(t),q=Math.sin(t),e=v<.04||v>.96?.15:1,w=mixN(.029,.0425,Math.min(1,v*1.7))*(1-.1*v*v),d=(.0195-.004*v)*(1+(c*s<0?.18*gs(v-.35,.2)*(q>0?1.5:.6):.07*Math.cos(q*9)*v));return HX(-s*spow(c,.8)*d*e+.004*v,.012-.082*v,spow(q,.8)*w*e);},hz,hb);
      for(let i=0;i<4;i++){const z=(i-1.5)*.0205,l=[.92,1.06,1,.8][i],R=.0112*[1,1.05,1,.9][i],sp=(i-1.5)*.0012,J=[[-.003,-.062,z,R*1.12],[-.007,-.074,z,R*1.2],[-.001,-.094*l,z+sp,R*.94],[.006,-.108*l,z+sp*1.6,R*1.05],[.02,-.114*l,z+sp*1.6,R*.9],[.033,-.106*l,z+sp,R*.95],[.041,-.092*l,z+sp,R*.8],[.041,-.081*l,z+sp,R*.25]];G.path(hb,J.map(p=>[...HX(p[0],p[1],p[2]),p[3]*hk]),hz,8,2);
        if(plate){G.box(hb,HX(-.0125,-.071,z),[.0055*hk,.0105*hk,.0092*hk],plate,[0,0,s*.15],.5,8,5);G.box(hb,HX(-.0085,-.096*l,z+sp),[.0045*hk,.0085*hk,.0082*hk],plate,[0,0,s*-.25],.5,8,5);}}
      G.path(hb,[[.004,-.004,.022,.0135],[.012,-.024,.038,.0158],[.02,-.045,.047,.0125],[.03,-.058,.046,.0128],[.041,-.066,.039,.0108],[.047,-.07,.032,.003]].map(p=>[...HX(p[0],p[1],p[2]),p[3]*hk]),hz,8,3);if(plate)G.box(hb,HX(-.014,-.034,0),[.0055*hk,.024*hk,.029*hk],plate,[0,0,s*.05],.45,10,6);}
    else if(!look.noHands){const hk=P.hand*fo,hz=za(.88,s,0);G.box(ua+2,[x0+s*.004,.852,.002],[.024*hk,.04*hk,.041*hk],hz,null,.6,12,6);for(let i=0;i<4;i++){const z=(i-1.5)*.0205*hk,l=[.9,1.05,1,.85][i],X=q=>x0-s*q*hk,Y=q=>.845-q*hk*l;G.path(ua+2,[[X(-.008),Y(.018),z,.0125*hk],[X(-.004),Y(.056),z*1.04,.0118*hk],[X(.022),Y(.073),z*1.02,.0108*hk],[X(.04),Y(.05),z,.0095*hk],[X(.038),Y(.038),z,.002]],hz,S>.8?7:5,S>.8?2:1);}G.path(ua+2,[[x0-s*.012*hk,.87,.03*hk,.013*hk],[x0-s*.024*hk,.845,.05*hk,.0135*hk],[x0-s*.042*hk,.822,.044*hk,.0115*hk],[x0-s*.05*hk,.81,.034*hk,.002]],hz,S>.8?7:5,2);}
    G.grid(na,nva,(u,v)=>legP(s,u*TAU,interp(L,v)),(u,v)=>zl(interp(L,v)[0],s,u),
     (x,y)=>y>.9?[th,1-.5*bl(y,.9,.99),0]:y>.56?[th,1,0]:y>.46?[th+1,1-bl(y,.46,.56),th]:y>.11?[th+1,1,0]:[th+2,1-bl(y,.05,.11),th+1]);
    const fz=zl(.05,s,0),f=P.leg;if(HR){const q=Math.sqrt(f)*1.14,wd=.05*Math.sqrt(f)*1.12,W=[[-.078,.55,.052],[-.066,.82,.075],[-.035,.93,.098],[.0,.92,.105],[.035,.95,.088],[.07,1.06,.064],[.105,1.08,.05],[.135,.93,.042],[.156,.6,.032]],up=(u,v,g=1,y0=.012,top=1)=>{const w=interp(W,v),t=u*TAU,c=Math.cos(t),sn=Math.sin(t),e=v<.02||v>.98?.05:1,tw=s*.012*v;return[xh+tw+spow(c,.72)*w[1]*wd*e*g*(sn>0?1-.28*sn:1),y0+(sn>0?spow(sn,.8)*(w[2]*Math.sqrt(f)-y0)*top*(e<1?.4:1):0),w[0]*q+(v>.98?.004:v<.02?-.003:0)];};
      G.grid(18,16,(u,v)=>up(u,v),fz,th+2);G.grid(18,14,(u,v)=>{const p=up(u,v,1.07,.0,0),t=u*TAU;p[1]=.023*Math.max(0,Math.sin(t))**.3+(v<.38&&Math.sin(t)<=0?-.002:.0);p[2]*=1.03;return p;},'sole',th+2);G.up=up;
      if(look.boot!==0){G.grid(16,6,(u,v)=>{const p=up(u,.8+v*.2,1.05,.014,1.07);return p;},look.toe||fz,th+2);for(const[a,b,k]of[[.4,.47,1.055],[.54,.6,1.055]])G.grid(16,4,(u,v)=>{const q=up(u,a+v*(b-a),k+.02*Math.sin(v*Math.PI),.016,k+.03*Math.sin(v*Math.PI));return q;},look.lace||'strap',th+2);G.grid(12,5,(u,v)=>up(u,.02+v*.2,1.07,.016,1.05),look.heel||look.toe||'strap',th+2);}}
    else{const q=Math.sqrt(f)*1.12,f0=f;{const f=f0*1.18;G.box(th+2,[xh,.05,-.012],[.043*f,.052,.055*q],fz,null,.8,12,7);G.box(th+2,[xh+s*.004,.036,.07],[.046*f,.034,.092*q],fz,[.1,s*.08,0],.85,14,7);G.box(th+2,[xh+s*.003,.01,.066],[.047*f,.011,.098*q],'sole',[0,s*.08,0],.75,14,4);G.box(th+2,[xh,.012,-.028],[.038*f,.014,.045*q],'sole',null,.7,10,4);}}
  }}
  // cap
  const hd=look.head;
  if(hd?.build)hd.build(G,P);
  else if(hd){const zh=hd.zone||(()=>hd.type==='face'?'skin':'mask');const n1=Math.round(24*S),n2=Math.round(18*S),fc=hd.type==='face'?1:.55;
    const dir=(u,v)=>{const t=u*TAU,f=Math.PI/2-v*Math.PI,cf=Math.cos(f);return[cf*Math.cos(t),Math.sin(f),cf*Math.sin(t)];};
    G.grid(n1,n2,(u,v)=>headPt(P,...dir(u,v),1,fc),(u,v)=>zh(...dir(u,v)),3);
    const hs=P.head,E=(x,y,z,r,m,rot)=>G.ball(3,[x*hs,HC[1]+y*hs+(P.head-1)*.09,HC[2]+z*hs],r.map(a=>a*hs),m,rot,8,6);
    if(hd.type==='face'){for(const s of[1,-1]){G.box(3,[s*.088*hs,HC[1]+(P.head-1)*.09,.0],[.01*hs,.026*hs,.016*hs],'skin',[0,s*.3,0],.8,8,5);
        E(s*.032,.008,.087,[.0155,.0095,.009],'eye');E(s*.031,.0075,.0945,[.0078,.0082,.0036],'iris');E(s*.032,.0155,.0855,[.0185,.0075,.0125],'skin');E(s*.032,-.0015,.086,[.017,.0045,.0105],'skin');G.box(3,[s*.033*hs,HC[1]+.03*hs+(P.head-1)*.09,HC[2]+.094*hs],[.02*hs,.0042*hs,.006*hs],'hair',[0,s*.25,-s*.12],.6,8,4);}
      E(0,-.057,.0925,[.021,.0048,.006],'lip');}
    if(hd.shell){const k=hd.shell.k||1.1,z=hd.shell.zone;G.grid(n1,n2,(u,v)=>{const d=dir(u,v),e=hd.shell.off?hd.shell.off(...d):0;return headPt(P,...d,k+e,0);},(u,v)=>z(...dir(u,v)),3);}
  }
  look.extra&&look.extra(G,P);
  if(look.cape){const c=look.cape,wd=c.w||.24,ln=c.l||1.05,top=c.y||1.47,zz=-(c.z||.12)*P.chest;
    if(G.cls){const w0=c.w0||.62,em=c.edge||c.mat||'cape',N=c.folds||5.2,cp=(u,v,o=0)=>{const x=(u-.5)*2,k=Math.min(1,v/.16),kk=k*k*(3-2*k),sp=wd*(w0+(1-w0)*kk)*(1+(c.flare??.55)*.72*v),ph=x*N*Math.PI*.5+.55*Math.sin(v*2.6+x*2),f=Math.cos(ph)*.72+Math.cos(ph*2.13+1.3)*.28,A=(.006+.05*v**.8)*(c.fold||1),tat=c.tatter?.13*Math.abs(Math.sin(u*TAU*c.tatter))*(.6+.4*Math.sin(u*37)):0;
        return[-(x*sp+Math.sin(ph)*A*.35),top+.035*(1-kk)*(1-x*x)-ln*v*(1-tat*v)-.012*f*v,zz*(.62+.38*kk)-.07*v-A*f-o+(.115-.05*v)*x*x];};
      G.grid(64,34,(u,v)=>cp(u,v),(u,v)=>c.edge&&(v>.962||u<.022||u>.978||(v>.925&&v<.938))?c.edge:c.mat||'cape',(x,y)=>[2,1,0],{wrap:false,flut:(u,v)=>v*v*(c.f||1)});
      for(let i=0;i<14;i++){const a=cp(i/14,.004),b=cp((i+1)/14,.004);G.path(2,[[...a,.0125],[(a[0]+b[0])/2,(a[1]+b[1])/2+.004,(a[2]+b[2])/2-.004,.015],[...b,.0125]],c.mat||'cape',6,2);}
      for(const u of[.02,.98]){const a=cp(u,.01);G.ball(2,[a[0],a[1],a[2]+.012],[.026,.026,.016],em,null,12,8);G.ball(2,[a[0],a[1],a[2]+.026],[.013,.013,.008],'glow',null,8,6);}
      return G;}
    G.grid(14,14,(u,v)=>{const x=(u-.5)*2,sp=wd*(1+(c.flare??.55)*v),tat=c.tatter?.1*Math.abs(Math.sin(u*TAU*c.tatter)):0;return[-x*sp,top-ln*v*(1-tat*v),zz-.05*v-.045*Math.cos(x*8)*(.25+v)*.6+.07*x*x*(1-v)];},
     (u,v)=>c.edge&&(v>.93||u<.07||u>.93)?c.edge:c.mat||'cape',(x,y)=>[2,1,0],{wrap:false,flut:(u,v)=>v*v*(c.f||1)});}
  return G;
}
import {faceMesh,faceGeo} from './inkface.js';
export const U={time:{value:0}};
export function charMaterial(two=false,u0=null,map=null){
  const u=u0||{uFlash:{value:new THREE.Color(0,0,0)},uCry:{value:0},uGhost:{value:0},uHero:{value:0},uLeg:{value:1},uGlow:{value:1},uWind:{value:0},uRim:{value:new THREE.Color(.3,.38,.5)},uCrk:{value:new THREE.Color(1,.35,.1)},uTime:U.time,uAu:{value:new THREE.Color(0,0,0)},uLn:{value:new THREE.Color(0,0,0)},uBl:{value:0}};
  const m=new THREE.MeshStandardMaterial({vertexColors:true,side:two?THREE.DoubleSide:THREE.FrontSide,envMapIntensity:1.15,...(map?{map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}:{})});m.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uLeg;attribute vec4 aM;attribute float aO;varying float vO;varying vec4 vM;varying vec3 vR;uniform float uTime,uWind;')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
     vM=aM;vO=aO;vR=position;vR.y=position.y<.94*uLeg?position.y/uLeg:position.y-.94*(uLeg-1.);if(aM.w>0.001){float f=aM.w;transformed.z-=f*(.06+uWind*.75)+f*.07*sin(uTime*(4.+uWind*6.)+position.y*5.+position.x*3.);transformed.y+=f*uWind*.42;transformed.x+=f*.05*sin(uTime*3.1+position.y*4.);}`);
    if(map)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv-vec2(0.,.5*uBl));').replace('#include <common>','#include <common>\nuniform float uBl;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;varying float vO;varying vec3 vR;uniform vec3 uFlash,uRim,uCrk,uAu,uLn;float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}uniform float uHero,uCry,uGhost,uGlow,uTime;')
     .replace('#include <color_fragment>',`#include <color_fragment>
     if(uGhost>0.){vec2 gp=floor(mod(gl_FragCoord.xy,4.));float th=mod(gp.x*5.+gp.y*7.+gp.x*gp.y*3.,16.)/16.;if(th<uGhost)discard;}
     float mk=floor(vM.x+.001),rgh=vM.x-mk,isH=step(.5,mk)*step(mk,1.5),isS=step(1.5,mk);vec3 pr=vR*vec3(420.);float wf=clamp(1.-length(fwidth(pr))*.85,0.,1.);float wv=sin(pr.x+pr.y)*sin(pr.y-pr.x+pr.z)*wf;float met=step(.5,vM.y),clo=(1.-met)*(1.-isH-isS)*smoothstep(.5,.66,rgh)*step(0.,vM.z)*step(vM.z,.01);vec2 hp=vec2(atan(vR.x,vR.z+.02)*7.+vR.x*22.,vR.y*46.);vec2 hs=vec2(1.,1.732),h1=mod(hp,hs)-hs*.5,h2=mod(hp+hs*.5,hs)-hs*.5,hg=dot(h1,h1)<dot(h2,h2)?h1:h2;float hx=smoothstep(.5,.38,max(abs(hg.x),dot(abs(hg),vec2(.5,.866))));float hw=clo*clamp(1.4-length(fwidth(hp))*1.6,0.,1.);hx=mix(1.,hx,hw);float n1=vn(vR*vec3(17.,26.,17.)),n2=vn(vR*61.+3.);
     float web=0.;if(abs(rgh-.4713)<.0008){vec2 q;float N=18.,F=46.,hd=step(1.535,vR.y),ar=step(.205,abs(vR.x))*step(vR.y,1.5)*(1.-hd),lg=step(vR.y,.97);
      if(hd>.5)q=vec2(vR.x,vR.y-1.665)+vec2(0.,0.);else if(ar+lg>.5){vec2 c=lg>.5?vec2(sign(vR.x)*.1,0.):vec2(sign(vR.x)*.19,0.);float a=atan(vR.x-c.x,vR.z);q=vec2(a*.05,vR.y);}else{q=vec2(vR.x,vR.y-1.4);N=20.;F=24.;}
      float l1,l2;if(ar+lg>.5){float u=q.x*42.;float sc=.5+.5*cos(fract(u)*6.2832);l1=abs(fract(u)-.5);l1=.5-l1;l2=abs(fract(q.y*26.+sc*.28)-.5);l2=.5-l2;l1/=max(fwidth(u),.02);l2/=max(fwidth(q.y*26.),.02);}
      else{float R=length(q)+abs(vR.z)*(hd>.5?.0:.0)+(hd>.5?.35*max(0.,.13-vR.z):0.),a=atan(q.x,q.y)/6.2832*N,sc=.5+.5*cos(fract(a)*6.2832);l1=.5-abs(fract(a)-.5);l1*=R*6.2832/N/.0011;float w=pow(R,.8)*F+sc*.3;l2=(.5-abs(fract(w)-.5))/max(fwidth(w),.05);}
      web=max(smoothstep(1.35,.45,l1),smoothstep(1.35,.45,l2))*smoothstep(9.,3.,length(vViewPosition));diffuseColor.rgb*=1.-.82*web;}
     float pl=smoothstep(.0,.03,abs(fract(vR.y*9.)-.5))*.5+.5;
     diffuseColor.rgb*=mix(1.+.12*wv*clo+(n1-.5)*.3*clo,mix(mix(.6,.84,uHero),1.,pl)*(.92+.14*n2),met);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.05,met*smoothstep(.62,.8,n2)*smoothstep(.5,.9,vO)*mix(.28,.04,uHero));float tw=sin((vR.x*1.3+vR.y+vR.z*.7)*900.)*clamp(1.-length(fwidth(vR))*1100.,0.,1.);float fd=vn(vec3(vR.x*9.+vR.z*5.,vR.y*5.5,vR.z*9.));diffuseColor.rgb*=mix(mix(.62,1.06,hx),(1.+.1*tw*clo)*mix(.8+.4*fd,1.03,isS),uHero);hx=mix(hx,1.,uHero);float hc=clo*uHero;float jm=exp(-pow((vR.y-1.165)*13.,2.))+exp(-pow((vR.y-.52)*11.,2.))+.8*exp(-pow((vR.y-.93)*13.,2.))*step(abs(vR.x),.3)+.7*exp(-pow((vR.y-.17)*16.,2.))+.35*exp(-pow((vR.y-1.44)*14.,2.));float wm=vn(vR*vec3(7.,5.,7.)+2.);float wq=vR.y*46.+wm*15.+vR.x*34.*sign(vR.x)+vR.z*16.;float wr=(1.-pow(abs(sin(wq)),.6))*jm*hc*smoothstep(.3,.7,vn(vR*vec3(15.,19.,15.)+9.))*step(vM.w,.0005);diffuseColor.rgb*=1.-wr*.3;
     float sm=0.;{vec3 b=abs(vR);float L=step(vR.y,.9)*step(.12,vR.y),T=step(1.02,vR.y)*step(vR.y,1.42)*step(b.x,.2),lx=b.x-.1;float s1=min(abs(vR.z-.012-.03*sin(vR.y*9.)),.05),s2=abs(fract(vR.y*5.2+.8*b.x+.6*vR.z)-.5)*.19;float a=L*max(smoothstep(.0045,.0015,s1),.7*smoothstep(.004,.0012,s2)*step(.0,vR.z))+T*smoothstep(.0045,.0015,abs(b.x-.105-.06*(vR.y-1.02)))*step(0.,abs(vR.z));sm=a*hc*step(vM.w,.0005);}diffuseColor.rgb*=1.-sm*.42;float hm=met*uHero;float sc=smoothstep(.82,.9,vn(vec3((vR.x+vR.y)*26.,(vR.y-vR.x)*210.,vR.z*30.)))+smoothstep(.85,.92,vn(vec3((vR.x-vR.y)*190.,(vR.y+vR.x)*22.,vR.z*34.+7.)));sc*=hm*smoothstep(.45,.75,n1+.15);float ew=hm*smoothstep(.93,1.,vO)*smoothstep(.4,.7,n2);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.09,clamp(sc*.08+smoothstep(.92,1.,vO)*hm*.42,0.,1.));float gr=hm*(1.-smoothstep(.45,.9,vO))*(.5+.5*n1);diffuseColor.rgb*=1.-gr*.3;float du=.42*uHero*step(0.,vM.z)*(1.-isS)*smoothstep(.42,.02,vR.y)*smoothstep(.3,.75,n1*.6+n2*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.2,.17),du*.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.012,clo*smoothstep(.82,1.,vO)*.35);float oc=mix(mix(.22,1.,vO),1.,.62*isS);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.8,.78,.95),vec3(1.,.9,.86),isS),1.-vO)*oc;
     float hst=isH>.5?vn(vec3(atan(vR.x,vR.z)*34.,vR.y*7.,vR.z*26.))*.65+vn(vec3(atan(vR.x,vR.z)*90.,vR.y*11.,vR.z*60.))*.35:.5;diffuseColor.rgb*=1.+isH*(hst-.5)*1.3;diffuseColor.rgb*=1.+isS*(n2-.5)*.07;
     float cn=step(.5,fract(sin(dot(floor(vR*22.),vec3(12.9,78.2,37.7)))*4375.5));
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.4,.55),vec3(.55,.9,1.),cn),uCry);`)
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     {vec3 dc=max(diffuseColor.rgb,vec3(.004));float l=dot(reflectedLight.directDiffuse/dc,vec3(.36,.4,.24));float a=smoothstep(.17,.23,l),b=smoothstep(.56,.64,l),c=smoothstep(1.02,1.12,l);float tg=.075+.33*a+.36*b+.24*c;float kk=mix(.55,.8,isS)*(1.-met*.8)*(1.-uCry);reflectedLight.directDiffuse*=mix(1.,tg/max(l,.03),kk*step(.02,l));reflectedLight.directDiffuse+=dc*vec3(.05,.03,.1)*(1.-b)*kk;}`)
     .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc*oc;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(rgh+gr*.25+du*.3-sc*.04+isH*(.5-hst)*.3-isS*(.1*n2)-.16*clo*hx+.05*wv*clo+met*(n2-.45)*mix(.2,.05,uHero)+(n1-.5)*mix(.12,.03,uHero)*(1.-isS),.08,1.),.12,uCry);')
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vM.y,.35,uCry);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     {float hb=clo*(.0016*hx*hw+.0007*wv+mix(.0075*n1,.011*fd+.0004*tw,uHero)+.0012*n2)+met*(.0016*n2-.0030*(1.-pl))+(1.-clo)*(1.-met)*.0012*n2*(1.-isS)*(1.-isH)+isH*.0022*hst-wr*.0055-sm*.0035-sc*.0005-web*.0022;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hb)*r1+dFdy(hb)*r2);normal=normalize(abs(dt)*normal-gr*(1.-uCry));}`)
     .replace('#include <emissivemap_fragment>',`if(vM.z<0.){float q=abs(vn(vR*9.)-.5)+.5*abs(vn(vR*21.+4.)-.5);float ck=smoothstep(.075,.02,q);totalEmissiveRadiance+=uCrk*(ck*2.6+smoothstep(.2,.0,q)*.25)*uGlow*(1.-uCry)*(.8+.2*sin(uTime*2.+vR.y*7.));diffuseColor.rgb*=1.-ck*.5;}
     if(uLn.r+uLn.g+uLn.b>.01){vec3 b=abs(vR);float y=vR.y,d=9.,fw=step(0.,vR.z),lm=step(vM.w,.0005)*(1.-isS)*(1.-isH)*step(0.,vM.z)*step(vM.z,.01)*step(.4,rgh)*(1.-met);
      if(b.x<.215&&y>1.&&y<1.5){float c=1.30+.62*b.x+.05*smoothstep(.1,.13,b.x);d=min(d,abs(y-c)*.85+9.*step(b.x,.035)+9.*(1.-fw));d=min(d,abs(b.x-(.085+.10*(y-1.02)))+9.*step(1.27,y)+9.*(1.-fw));}
      else if(b.x>=.2&&y>.9&&y<1.5){d=min(d,abs(vR.z+.012-.03*smoothstep(1.17,1.23,y))+9.*step(abs(y-1.18),.02)+9.*step(y,.99));}
      if(y<.96&&y>.13&&b.x<.24){float lx=b.x-.105;float t=mix(-.052,.055,smoothstep(.55,.95,y));d=min(d,abs(lx-t)*.9+9.*(1.-fw)+9.*step(y,.6));d=min(d,abs(vR.z)+9.*step(lx,.0)+9.*step(.47,y));}
      float ln=(smoothstep(.0052,.0028,d)+.22*exp(-d*60.))*lm;totalEmissiveRadiance+=uLn*ln*uGlow*(1.-uCry)*(.85+.25*sin(uTime*3.-y*9.));}
     totalEmissiveRadiance+=vColor.rgb*max(vM.z,0.)*uGlow*(1.-uCry)*(.88+.12*sin(uTime*5.+vR.y*9.));
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.16,.05,.03)*isS;
     float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.)*(1.-.65*isH);vec3 nN=normalize(normal);float kl=pow(clamp(dot(nN,normalize(vec3(-.5,.55,.65)))*.65+.35,0.,1.),2.2),bk=smoothstep(.05,.9,dot(nN,normalize(vec3(.75,.55,-.3))));totalEmissiveRadiance+=diffuseColor.rgb*(1.-met*.55)*step(0.,vM.z)*(kl*.2+.02+isS*(.1+.16*kl))*vec3(1.05,1.,.93);totalEmissiveRadiance+=(uRim*1.9+diffuseColor.rgb*1.3)*smoothstep(.12,.75,fr)*bk*oc*(1.-.72*isS)+(uRim*.32*(1.-.7*isS)+diffuseColor.rgb*clo*.35)*fr*oc+uAu*(smoothstep(.1,.8,fr)*1.5+.05*fr)*mix(.45,1.,oc)*(1.-.9*isS)*mix(1.,.4,isH)+uFlash+vec3(.1,.5,.7)*fr*uCry*1.5+vec3(.4,.8,1.)*fr*uGhost*1.5;`);};
  m.customProgramCacheKey=()=>'char'+two+!!map;return m;
}
// contorn de tinta: la mateixa malla inflada uns píxels i vista per dins
export const inkMat=u=>new THREE.ShaderMaterial({side:THREE.BackSide,vertexColors:true,uniforms:{uTime:u.uTime,uWind:u.uWind,uGhost:u.uGhost},vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec4 aM;uniform float uTime,uWind;varying vec3 c;varying float gl;void main(){
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
if(aM.w>0.001){float f=aM.w;transformed.z-=f*(.06+uWind*.75)+f*.07*sin(uTime*(4.+uWind*6.)+position.y*5.+position.x*3.);transformed.y+=f*uWind*.42;transformed.x+=f*.05*sin(uTime*3.1+position.y*4.);}
#include <skinning_vertex>
vec4 m=modelViewMatrix*vec4(transformed,1.);vec3 N=normalize(normalMatrix*objectNormal);m.xyz+=N*clamp(-m.z*.00165,.0013,.013);gl=aM.z;c=color;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform float uGhost;varying vec3 c;varying float gl;void main(){if(abs(gl)>.01||uGhost>.25)discard;gl_FragColor=vec4(c*.07+vec3(.004,.003,.008),1.);
#include <colorspace_fragment>
}`});
const auraMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{t:U.time,k:{value:new THREE.Color()},a:{value:1}},vertexShader:`#include <common>
#include <skinning_pars_vertex>
uniform float t,a;varying vec3 n1,v1,p1;void main(){#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
float w=sin(position.y*13.-t*7.+position.x*9.)*.5+.5,w2=sin(position.y*31.-t*13.+position.z*17.)*.5+.5;transformed+=objectNormal*0.;
#include <skinning_vertex>
float up=max(0.,objectNormal.y*.35+.65);transformed+=normalize(objectNormal)*(.022+a*(.022+.034*w*w+.016*w2)*up);transformed.y+=a*.05*w*w2;vec4 m=modelViewMatrix*vec4(transformed,1.);n1=normalMatrix*objectNormal;v1=-m.xyz;p1=position;gl_Position=projectionMatrix*m;vec4 b=m;b.z-=.42;b=projectionMatrix*b;gl_Position.z=b.z/b.w*gl_Position.w;}`.replace('{#include','{\n#include'),fragmentShader:`uniform float t,a;uniform vec3 k;varying vec3 n1,v1,p1;void main(){float d=abs(dot(normalize(n1),normalize(v1)));float f=.6+.4*sin(p1.y*24.-t*11.+sin(p1.x*21.+t*3.)*2.);float e=smoothstep(.03,.8,d)*f*mix(1.,.22,smoothstep(1.46,1.6,p1.y));gl_FragColor=vec4(k*e*a*.42,0.);}`});
const cache=new Map();
export const CFG={face:960,near:15};
export {cache as RC};
// malla ajuntada: els vèrtexs que cauen a la mateixa cel·la passen a ser-ne un de sol. Només canvia l'índex; els atributs es comparteixen.
function ajunta(g,c,fi){const P=g.attributes.position.array,N=g.attributes.normal.array,S=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,X=g.index.array,n=P.length/3,R=new Uint32Array(n),M=new Map(),o=[];
  for(let i=0;i<n;i++){const j=i*3,b=W[i*4]>=.5?S[i*4]:S[i*4+1];let d=0;if(fi){const x=Math.abs(N[j]),y=Math.abs(N[j+1]),z=Math.abs(N[j+2]);d=x>y&&x>z?(N[j]<0?0:1):y>z?(N[j+1]<0?2:3):N[j+2]<0?4:5;}
    const k=((((Math.floor(P[j]/c)+512)*1024+Math.floor(P[j+1]/c)+512)*1024+Math.floor(P[j+2]/c)+512)*16+b)*6+d,v=M.get(k);if(v===undefined)M.set(k,R[i]=i);else R[i]=v;}
  for(let i=0;i<X.length;i+=3){const a=R[X[i]],b=R[X[i+1]],d=R[X[i+2]];if(a!==b&&b!==d&&a!==d)o.push(a,b,d);}return new Uint32Array(o);}
// [per veure de lluny, per a les ombres]
export const lluny=g=>[ajunta(g,.028,1),ajunta(g,.05,0)];
const cosi=(g,i)=>{const u=g.userData,L=u.cg||(u.cg=[]);if(L[i])return L[i];if(!u.far)u.far=lluny(g);const o=new THREE.BufferGeometry();for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(new THREE.BufferAttribute(u.far[i],1));o.boundingSphere=g.boundingSphere;g.addEventListener('dispose',()=>o.dispose());return L[i]=o;};
export function model(look,mats,q=1,lite=0){const B=buildBody(look,mats,q,lite?(q?.4:.5):1),g=reshape(B.geo(),look);if(B.face)g.userData.face={geo:faceGeo(B.face.H,joints(heroP(look))[3]),f:B.face.f};return g;}
// material retirat: se'n guarden uns quants perquè el programa gràfic no es llenci i s'hagi de tornar a compilar
const old=new Map();export function retire(m){const k=m.customProgramCacheKey(),L=old.get(k)||[];old.set(k,L);L.push(m);if(L.length>5)L.shift().dispose();}
export function makeRig(look,mats,key,q=1,self=false,lite=false){
  const has=!!look.head?.build,get=(k,l)=>{let g=cache.get(k);if(!g)cache.set(k,g=model(look,mats,q,l));return g;},g=lite&&has?get(key+'~',1):get(key,0);
  {const F=g.userData.face;if(F&&!F.tex){F.tex=faceMesh(F.f,mats,null,8,q?(lite?Math.min(480,CFG.face):CFG.face):560);g.addEventListener('dispose',()=>{F.geo.dispose();F.tex.dispose();});}}
  // versió lleugera per a quan és lluny (rig.lod tria segons la distància a la càmera)
  // els enemics també en tenen, però només quan el fil de models ja l'ha feta: mai no s'esculpeix a mig joc
  let gf=has?(lite?g:get(key+'~',1)):null;const lleu=()=>gf||(has?null:gf=cache.get(key+'~')||null),foe=/^[eb]_/.test(key),ombra=()=>lleu()?cosi(gf,1):null;let nv=0;
  const P=heroP(look),J=joints(P),sq=stretch(look),bones=BN.map(n=>{const b=new THREE.Bone();b.name=n;return b;});
  if(sq){J.forEach((j,i)=>{j[1]=legY(j[1],sq)-(i===3?sq.n:0);});}
  PAR.forEach((p,i)=>{const o=p<0?[0,0,0]:J[p];bones[i].position.set(J[i][0]-o[0],J[i][1]-o[1],J[i][2]-o[2]);if(p>=0)bones[p].add(bones[i]);});
  const mat=charMaterial(!!look.cape||!!look.two),mesh=new THREE.SkinnedMesh(g,mat);mesh.add(bones[0]);bones[0].updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones),new THREE.Matrix4());mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.1,0),look.bs||2.4);mat.u.uHero.value=look.head?.build?1:0;mat.u.uLeg.value=sq?sq.k:1;if(mats.crk)mat.u.uCrk.value.set(mats.crk[0]);mesh.castShadow=true;mesh.receiveShadow=self;
  const wmat=(look.weapon||look.back)?charMaterial(true,mat.u):null;const grp=new THREE.Group();grp.add(mesh);const wp={};
  for(const s of['R','L'])if(look.weapon?.[s]){const k=key+'_w'+s;let wg=cache.get(k);if(!wg){const G=new GB(mats);look.weapon[s](G);wg=G.geo(false);cache.set(k,wg);}
    const wm=new THREE.Mesh(wg,wmat);wm.castShadow=true;bones[s==='R'?9:6].add(wm);wp[s]=wm;}
  const im=inkMat(mat.u),ol=new THREE.SkinnedMesh(g,im);ol.bind(mesh.skeleton,mesh.bindMatrix);ol.boundingSphere=mesh.boundingSphere;grp.add(ol);for(const s in wp){const o=new THREE.Mesh(wp[s].geometry,im);wp[s].add(o);}
  let fc=null;if(g.userData.face){const F=g.userData.face,fm=charMaterial(false,mat.u,F.tex);fc=new THREE.Mesh(F.geo,fm);fc.renderOrder=1;fc.receiveShadow=self;bones[3].add(fc);fm.map=F.tex;fc.userData.t=Math.random()*3;fc.onBeforeRender=()=>{const t=(U.time.value+fc.userData.t)%4.3;mat.u.uBl.value=t<.13?1:0;};}
  if(look.back){let kg=cache.get(key+'_k');if(!kg){const G=new GB(mats);look.back(G);cache.set(key+'_k',kg=G.geo(false));}const bm=new THREE.Mesh(kg,wmat);bones[2].add(bm);wp.back=bm;}
  // 0 sencer · 1 lleuger · 2 lluny; el marge evita que vagi i vingui quan és just al límit
  const lod=(cam,p,H)=>{if(!lleu())return;const d=cam.distanceTo(p)/H,a=q?CFG.near:8,k=foe?a*.55:a,m=nv===2?.9:1,n=d>(q?16:12)*m?2:d>k*(nv===1?.9:1)?1:0;if(n!==nv){nv=n;mesh.geometry=n>1?cosi(gf,0):n?gf:g;ol.geometry=mesh.geometry;}ol.visible=lite||d<a;};
  // aura d'energia: una segona pell que crema al voltant de la silueta
  let am=null;const aura=(c,k)=>{if(k<.02){if(am)am.visible=false;return;}if(!am){am=new THREE.SkinnedMesh(gf||g,auraMat());am.bind(mesh.skeleton,mesh.bindMatrix);am.boundingSphere=mesh.boundingSphere;am.renderOrder=3;grp.add(am);}am.visible=true;am.material.uniforms.k.value.set(c);am.material.uniforms.a.value=k;};
  return{grp,mesh,bones,lod,lleu,ombra,aura,mat,u:mat.u,wp,hipY:J[0][1],look};
}
export function clearRigCache(keep){for(const[k,g]of cache)if(!keep(k)){g.dispose();cache.delete(k);}}
