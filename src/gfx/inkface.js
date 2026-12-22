// Cares de còmic: faccions dibuixades a tinta en alta resolució damunt del cap esculpit. Dos fotogrames: ulls oberts i tancats.
import * as THREE from 'three';
const W=.172,Y0=-.116,H=.202,PI=Math.PI;
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255];},css=(c,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,v|0))).join()},${a})`,mul=(c,k)=>c.map((v,i)=>v*(k[i]??k));
export function drawFace(f,skinHex,irisHex,browHex,px=960){
  const cw=Math.round(px*W/H),cv=document.createElement('canvas');cv.width=cw;cv.height=px*2;const x=cv.getContext('2d'),k=px/H,F=f.fem,sk=rgb(skinHex),lum=(sk[0]*.3+sk[1]*.6+sk[2]*.1)/255,cold=sk[2]>sk[0];
  const ink=mul(sk,cold?[.1,.12,.24]:[.16,.09,.09]),shd=mul(sk,cold?[.6,.66,.84]:[.72,.56,.54]),dp=mul(sk,cold?[.42,.48,.7]:[.5,.34,.34]),hi=sk.map(v=>v+(255-v)*.4),iris=rgb(irisHex),brow=mul(rgb(browHex),.62);
  for(let fr=0;fr<2;fr++){x.save();x.translate(cw/2,px*fr+(H+Y0)*k);x.scale(k,-k);x.beginPath();x.rect(-W/2,Y0,W,H);x.clip();x.lineCap=x.lineJoin='round';
    const poly=(P,c,a=1,blur=0)=>{x.save();x.filter=blur?`blur(${blur*k}px)`:'none';x.fillStyle=css(c,a);x.beginPath();P.forEach((p,i)=>!i?x.moveTo(p[0],p[1]):p.length>2?x.bezierCurveTo(...p):x.lineTo(p[0],p[1]));x.closePath();x.fill();x.restore();};
    // traç de tinta amb gruix variable
    const stroke=(P,w0,w1,c=ink,a=1,wm)=>{const n=26,L=[],R=[],q=t=>{const m=P.length-1,i=Math.min(m-1,t*m|0),u=t*m-i,g=j=>P[Math.max(0,Math.min(m,j))],e=d=>{const A=g(i-1)[d],B=g(i)[d],C=g(i+1)[d],D=g(i+2)[d];return .5*(2*B+(C-A)*u+(2*A-5*B+4*C-D)*u*u+(3*B-A-3*C+D)*u*u*u);};return[e(0),e(1)];};
      for(let i=0;i<=n;i++){const t=i/n,p=q(t),b=q(Math.min(1,t+.01)),a0=q(Math.max(0,t-.01)),dx=b[0]-a0[0],dy=b[1]-a0[1],l=Math.hypot(dx,dy)||1,w=(wm===undefined?w0+(w1-w0)*t:t<.5?w0+(wm-w0)*Math.sin(t*PI):w1+(wm-w1)*Math.sin(t*PI))/2;L.push([p[0]-dy/l*w,p[1]+dx/l*w]);R.unshift([p[0]+dy/l*w,p[1]-dx/l*w]);}x.fillStyle=css(c,a);x.beginPath();[...L,...R].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();};
    const m=s=>P=>P.map(p=>p.map((v,i)=>i%2?v:v*s)),tl=f.tilt||0,sm=(f.smile||0)*.0035,ag=f.age||0;
    // barba de tres dies
    if(f.stub)poly([[-.074,-.02],[-.05,-.034],[-.026,-.037],[0,-.04],[.026,-.037],[.05,-.034],[.074,-.02],[.066,-.075],[.03,-.112],[-.03,-.112],[-.066,-.075]],mul(brow,.9).map((v,i)=>v*.45+dp[i]*.55),f.stub*.95,.005);
    for(const s of[1,-1]){const M=m(s),L=s<0?.62:1; // la llum ve de l'esquerra
      // plans d'ombra: conca, galta, templa
      poly(M([[.006,.02],[.012,.026,.034,.0265,.052,.02],[.051,.013,.049,.009,.047,.007],[.036,.0125,.022,.0095,.0165,.002],[.012,-.003,.0105,.004,.006,.02]]),shd,.85*L,.0012);
      poly(M([[.0785,.0],[.064,-.014,.05,-.024,.036,-.04],[.042,-.05,.047,-.062,.05,-.078],[.062,-.066,.072,-.05,.08,-.03]]),shd,(F?.42:.72)*L,F?.005:.0026);
      poly(M([[.08,.07],[.066,.05,.062,.03,.072,.012],[.084,.012]]),shd,.55*L,.004);
      if(F&&!cold)poly(M([[.034,-.017],[.05,-.008,.062,-.01,.064,-.018],[.056,-.03,.042,-.031,.034,-.017]]),[225,100,88],.13,.0085);
      poly(M([[.036,-.013],[.05,-.006,.06,-.003,.066,.001],[.06,-.012,.05,-.017,.036,-.013]]),hi,.34*(s<0?1:.45),.0022);
      if(ag>.6){stroke(M([[.0165,-.032],[.0235,-.042],[.0262,-.053]]),.0004,.0004,ink,.55*Math.min(1.3,ag),.0013);stroke(M([[.02,-.0085],[.029,-.0125],[.038,-.0105]]),.0003,.0003,ink,.3*ag,.0009);if(ag>.95)for(let i=0;i<2;i++)stroke(M([[.0,.046+.012*i],[.02,.0475+.012*i],[.038,.044+.012*i]]),.0002,.0002,ink,.28,.001);}}
    // nas: pla lateral, base, aletes i pont
    poly([[.0045,.022],[.0055,.008,.006,-.012,.0125,-.027],[.014,-.031,.012,-.0345,.009,-.035],[.007,-.03,.0055,-.027,.0045,-.022],[.003,-.008,.003,.008,.0045,.022]],shd,.95,.0006);
    poly([[-.0115,-.0325],[-.006,-.031,-.003,-.0335,0,-.034],[.003,-.0335,.006,-.031,.0115,-.0325],[.008,-.0395,.004,-.041,0,-.0412],[-.004,-.041,-.008,-.0395,-.0115,-.0325]],dp,.72,.0005);
    poly([[-.0024,.02],[-.0008,.02],[.0012,-.02,.0022,-.026,0,-.0285],[-.004,-.0275,-.0035,-.018,-.0024,.02]],hi,.6,.0008);
    for(const s of[1,-1]){stroke(m(s)([[.0035,-.0352],[.007,-.0338],[.0094,-.0353]]),.0004,.0005,ink,.95,.0021);stroke(m(s)([[.0112,-.0262],[.0136,-.0302],[.0116,-.0345]]),.0002,.0003,ink,.6*(s>0?1:.7),.0011);}if(!F)stroke([[.0062,.012],[.0052,-.004],[.0068,-.018]],.0002,.0002,ink,.4,.0012);
    // boca
    const mw=(F?.0172:.0196)*(f.mw||1),lp=f.lip?mul(sk,f.lip):mul(sk,[.86,.62,.6]),y=-.0573,C=sm;
    poly([[-mw,y+C],[-mw*.5,y+.0045,-.004,y+(F?.0078:.0052),-.0012,y+(F?.0064:.0044)],[.0012,y+(F?.0064:.0044)],[.004,y+(F?.0078:.0052),mw*.5,y+.0045,mw,y+C],[mw*.5,y-.0004,-mw*.5,y-.0004,-mw,y+C]],mul(lp,.78),F?.95:.55,.0003);
    poly([[-mw*.92,y+C*.9],[-mw*.6,y-(F?.0095:.0066),mw*.6,y-(F?.0095:.0066),mw*.92,y+C*.9],[mw*.5,y-.0006,-mw*.5,y-.0006,-mw*.92,y+C*.9]],lp,F?.95:.5,.0003);
    if(F)poly([[-.0075,y-.0032],[-.004,y-.0022,.001,y-.0022,.004,y-.0032],[.001,y-.0052,-.005,y-.0052,-.0075,y-.0032]],lp.map(v=>v+(255-v)*.5),.6,.0007);
    stroke([[-mw*1.04,y+C],[-mw*.5,y+.0003],[0,y-.0007],[mw*.5,y+.0003],[mw*1.04,y+C]],.0005,.0005,ink,.95,F?.0017:.0023);
    poly([[-.012,y-.0112],[-.006,y-.0098,.006,y-.0098,.012,y-.0112],[.006,y-.0165,-.006,y-.0165,-.012,y-.0112]],shd,.9,.0008);
    if(!F){stroke([[-.0012,-.088],[.0002,-.094],[0,-.1]],.0002,.0002,ink,.4*(ag>.3?1:.4),.0012);poly([[-.07,-.066],[-.05,-.09,-.03,-.104,0,-.107],[.03,-.104,.05,-.09,.07,-.066],[.06,-.13],[-.06,-.13]],shd,.75,.002);}
    // ulls
    for(const s of[1,-1]){const M=m(s),xi=.0172,xo=.0468,yi=-.0005,yo=.0052+tl*.018,up=F?.0104:.0082,lo=F?.0042:.0036;
      const lid=[[xi,yi],[xi+.0045,yi+up*.72],[xi+.0125,yi+up+.0012],[xo-.008,yo+up*.62],[xo,yo]],low=[[xi,yi],[xi+.007,yi-lo*.8],[xi+.017,yi-lo+.0008],[xo-.004,yo-lo*.55],[xo,yo]];
      if(!fr){x.save();const path=()=>{x.beginPath();x.moveTo(s*xi,yi);x.bezierCurveTo(s*(xi+.005),yi+up*1.28,s*(xo-.011),yo+up*1.05,s*xo,yo);x.bezierCurveTo(s*(xo-.007),yo-lo*1.3,s*(xi+.009),yi-lo*1.45,s*xi,yi);x.closePath();};path();x.clip();x.fillStyle=cold?'#dfe9f6':'#efe8e0';x.fillRect(-1,-1,2,2);
        const cx=s*.0322,cy=.0026,r=F?.0088:.0077;x.fillStyle=css(mul(iris,.22));x.beginPath();x.arc(cx,cy,r,0,7);x.fill();const gr=x.createLinearGradient(0,cy+r,0,cy-r);gr.addColorStop(0,css(mul(iris,.38)));gr.addColorStop(.5,css(mul(iris,.85)));gr.addColorStop(1,css(iris.map(v=>v+(255-v)*.35)));x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r*.84,0,7);x.fill();x.fillStyle=css(mul(iris,.08));x.beginPath();x.arc(cx,cy,r*.4,0,7);x.fill();
        x.save();x.filter=`blur(${.0009*k}px)`;x.fillStyle=css(ink,.62);x.beginPath();x.moveTo(s*(xi-.003),yi+.03);x.lineTo(s*(xi-.003),yi+.0005);x.bezierCurveTo(s*(xi+.005),yi+up*.92,s*(xo-.011),yo+up*.7,s*(xo+.003),yo-.0006);x.lineTo(s*(xo+.003),.04);x.fill();x.restore();
        x.fillStyle='#fff';x.beginPath();x.arc(cx-.0027,cy+.0028,.00195,0,7);x.fill();x.beginPath();x.arc(cx+.0027,cy-.0031,.0009,0,7);x.globalAlpha=.7;x.fill();x.restore();
        stroke(M(lid),F?.0012:.0014,F?.0034:.0022,ink,1,F?.0036:.0034);if(F){stroke(M([[xo-.004,yo+.002],[xo+.002,yo+.0026],[xo+.0072,yo+.0072]]),.0034,.0002,ink,1);stroke(M([[xo-.0075,yo+.0048],[xo-.0025,yo+.0068],[xo+.001,yo+.0108]]),.0022,.0002,ink,1);}
        stroke(M(low),.0003,.0011,ink,.8,.0011);stroke(M([[xi+.003,yi+up+.0012],[xi+.013,yi+up+.0046],[xo-.004,yo+up*.62+.0024]]),.0002,.0003,ink,.55,.0011);
      }else{stroke(M([[xi,yi-.001],[xi+.012,yi-lo],[xo-.007,yo-lo*.7],[xo,yo]]),.001,F?.003:.0018,ink,1,.0032);stroke(M([[xi+.004,yi+.005],[xi+.013,yi+.0065],[xo-.005,yo+.004]]),.0002,.0003,ink,.45,.0011);}
      // celles: baixes i fermes
      const an=(f.ba??.3)*(F?.35:1),th=(F?.0044:.0072)*(f.bt||1),b0=F?.0208:.0168,b1=b0+.0055+an*.016+tl*.012;const B=[[F?.0105:.0085,b0+(F?.0014:-.0012)],[.021,b0+.0036+an*.006],[.036,b1+(F?.0028:.0012)],[.0535,b1-.0042]];stroke(M(B),th*.82,.0006,brow,1,th*1.12);
      for(let i=0;i<9;i++){const t=i/9,px0=.0095+t*.034,py=b0+.0012+(b1-b0)*Math.min(1,t*1.15);stroke(M([[px0,py-th*.32],[px0+.0045,py+th*.42]]),.0002,.0002,mul(brow,.55),.6,.0008);}}
    if(f.scar)stroke([[.029,.034],[.0335,.018],[.0365,-.004],[.0385,-.03]],.0004,.0003,mul(sk,[1.12,.62,.58]),1,.0026);
    if(f.war)for(const s of[1,-1])for(let i=0;i<2;i++)stroke(m(s)([[.042,-.019-.0075*i],[.056,-.0135-.0075*i],[.07,-.004-.007*i]]),.0002,.0002,rgb(f.war),.9,.0034);
    x.restore();}
  return cv;}
export function faceMesh(f,mats,mat,aniso=8,px=960){const c=(m,d)=>(mats[m]||mats[d]||['#222'])[0],cv=drawFace(f,c('skin'),c('iris','skin'),f.brow==='brow'&&mats.brow?mats.brow[0]:c('hair'),px),t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.repeat.set(1,.5);t.offset.set(0,.5);return t;}
// malla de la cara: mateixa superfície que el crani, uns dècims de mil·límetre per davant
export function faceGeo(H,J){const nu=48,nv=56,P=[],U=[],I=[],n=(nu+1)*(nv+1),M=new Float32Array(n*4),O=new Float32Array(n).fill(1),C=new Float32Array(n*3).fill(1);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const A=(i/nu*2-1)*1.22,dy=-.985+1.6*j/nv,p=H.pt(A,dy,.0005),q=H.T(...p);P.push(q[0]-J[0],q[1]-J[1],q[2]-J[2]);U.push(p[0]/H.q.w/W+.5,(p[1]-Y0)/.202);}
  for(let i=0;i<n;i++)M[i*4]=2.42;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,d,a,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aM',new THREE.BufferAttribute(M,4));g.setAttribute('aO',new THREE.BufferAttribute(O,1));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
