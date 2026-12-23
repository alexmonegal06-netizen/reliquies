import {view} from '../core/view.js';
import {V,clamp,esc,TAU} from '../core/util.js';
import {ico,SKI,SIG} from './icons.js';
import {Menus} from './menus.js';
import {CONF,AMMO} from '../game/skills.js';
import {RANKS,canFinish} from '../game/style.js';
import {MapUI} from './map.js';
const $=(h,p)=>{const t=document.createElement('template');t.innerHTML=h.trim();const e=t.content.firstChild;p&&p.appendChild(e);return e;};export {$};
const set=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;k==='t'?e.textContent=v:k==='h'?e.hidden=v:e.style.setProperty(k,v);}};
const BT=[['atk',58,58,'atk','fist','Clic'],['dodge',158,44,'nu','dodge','⇧'],['block',130,126,'nu','shield','Dret'],['jump',58,158,'nu','jump','␣'],['s0',228,68,'','','1'],['s1',208,142,'','','2'],['s2',152,196,'','','3'],['ult',80,234,'ult','star','R'],['combo',148,268,'sm cb','combo','C'],['swap',222,226,'sm','swap','Q']];
export class UI extends Menus{
  constructor(G,root){super();this.G=G;this.root=root;G.ui=this;const S=G.save.d.opt;
    this.H=$(`<div id="hud" class="off"><div class="vig"></div><div class="hintstick"></div><div class="stick"><div class="knob"></div></div>
<div class="tl"><div class="me"><div class="sig"></div><div><h3></h3><div class="bar hp"><i class="w"></i><i></i></div><div class="bar en"><i></i></div></div></div><div class="mates"></div></div>
<div class="boss" hidden><h3></h3><div class="bar"><i class="w"></i><i style="background:#ff4a5a"></i></div><div class="bar"><i></i></div></div><div class="obj"><p></p><span></span></div>
<div class="wp"><i></i><span></span></div><div class="lok" hidden><i></i><i></i><i></i><i></i><span></span></div><div class="sty" hidden><u></u><div class="bar"><i></i></div></div><div class="cmb" hidden><b></b><span>impactes</span></div><button class="pz" aria-label="Pausa">${ico('pause')}</button><div class="pad"></div><div class="fx"></div><div class="rad" hidden><b></b><span></span></div><div class="tip" hidden></div><div class="ban" hidden><h2></h2><p></p></div></div>`,root);
    const q=s=>this.H.querySelector(s);this.q=q;const pad=q('.pad');this.B={};for(const[a,x,y,c,i,k]of BT){const b=$(`<div class="bt ${c}" data-a="${a}" role="button" aria-label="${{atk:'Atac',dodge:'Esquivar',block:'Bloquejar',jump:'Saltar o volar',s0:'Habilitat 1',s1:'Habilitat 2',s2:'Habilitat 3',ult:'Definitiva',combo:'Atac combinat',swap:'Canviar d’heroi'}[a]}" style="--x:${x};--y:${y}">${i?ico(i):'<span></span>'}<b></b><small hidden></small><em class="kb">${k}</em></div>`,pad);this.B[a]={e:b,n:b.querySelector('b'),l:b.querySelector('small')};}
    q('.pz').onclick=()=>this.pause();q('.mates').onclick=e=>{const m=e.target.closest('.mate');if(m&&G.state==='play'&&!G.cine)G.setHero(G.team.find(h=>h.id===m.dataset.h));};
    const F=q('.fx');this.fl=[];for(let i=0;i<30;i++)this.fl.push({e:$('<div class="fl"></div>',F),t:9});this.eh=[];for(let i=0;i<7;i++)this.eh.push({e:$('<div class="ehp" hidden><div class="bar"><i></i></div></div>',F)});this.th=[];for(let i=0;i<4;i++)this.th.push($('<div class="thr" hidden></div>',F));
    this.C=$(`<div id="cin" data-ui hidden><div class="blk"></div><div class="sub"><b></b><p></p></div><button class="skip">Salta l’escena</button></div>`,root);this.C.onclick=e=>{if(e.target.closest('.skip'))G.cine?.finish();else if(G.cine)G.cine.tap=1;};
    this.F=$('<div class="fla"></div>',root);this.M=$('<div id="menu" class="corre" data-ui hidden></div>',root);this.X=$('<div data-ui class="box corre" hidden></div>',root);this.L=$('<div id="load" data-ui hidden></div>',root);
    G.input.bind(root,q('.stick'),q('.knob'));if(!G.input.touch)root.classList.add('nt');G.input.onUnlock=()=>this.pause();G.input.onAway=()=>{if(!G.auto&&!G.test)this.pause();};this.size();addEventListener('resize',()=>this.size());root.addEventListener('click',e=>{if(e.target.closest('button'))G.audio.play('ui',.6);});this.v=V();this.initMenus();this.mapInit();}
  size(){const w=view.w,h=view.h,m=Math.min(w,h);const k=(m>700?1.18:h<w?clamp((h-20)/372,.78,1):clamp(w/420,.78,1))*(this.G.input.touch?1:.74)*this.G.save.d.opt.size;this.root.style.setProperty('--b',k);}
  reset(){this.rq=[];this.rT=0;this.bT=0;this.tp=null;for(const s of['.rad','.ban','.tip'])this.q(s).hidden=true;this.boss(null);this.objective('');for(const f of this.fl){f.t=9;f.e.style.opacity=0;}}
  showHud(on){this.H.classList.toggle('off',!on);}
  setHero(h){this.H.style.setProperty('--c',h.color);const q=this.q;q('.me .sig').innerHTML=ico(SIG[h.id]);q('.me h3').innerHTML=`${h.name}<small>nv. ${h.lv}</small>`;for(let i=0;i<3;i++)this.B['s'+i].e.firstElementChild.outerHTML=ico(SKI[h.id][i]);this.B.jump.e.firstElementChild.outerHTML=ico(h.d.fly?'fly':'jump');this.mates();}
  mates(){const G=this.G,M=this.q('.mates');M.innerHTML=G.team.length>1?G.team.map(h=>`<button class="mate" data-h="${h.id}" style="--c:${h.color}" aria-label="Controla ${h.name}"><div class="sig">${ico(SIG[h.id])}</div><div class="bar"><i></i></div></button>`).join(''):'';this.mt=[...M.children].map(e=>({e,h:G.team.find(h=>h.id===e.dataset.h),b:e.querySelector('i')}));this.nT=G.team.length;}
  proj(p){const v=this.v.copy(p).project(this.G.eng.cam);v.bk=v.z>1;v.x=(v.x*.5+.5)*view.w;v.y=(-v.y*.5+.5)*view.h;return v;}
  float(t,p,c,k=1){let f=this.fl[0];for(const x of this.fl)if(x.t>f.t)f=x;const txt=typeof t==='string';f.p=p.clone();f.t=0;f.L=txt?1:.7;f.k=k;f.e.textContent=t;f.e.style.color=c;f.vx=txt?0:(Math.random()-.5)*50;}
  flash(c,t){if(this.G.fast)return;const e=this.F;e.style.transition='none';e.style.background=c;e.style.opacity=.8;e.offsetWidth;e.style.transition=`opacity ${t}s`;e.style.opacity=0;}
  hurt(k){const e=this.q('.vig');e.style.transition='none';e.style.opacity=clamp(.25+k*3);e.offsetWidth;e.style.transition='opacity .6s';e.style.opacity=0;}
  radio(n,t,c='#fff',T){this.rq=this.rq||[];if(this.rq.length>3)this.rq.shift();this.rq.push([n,this.tecla(t),c,T||2.6+t.length*.045]);}
  banner(t,s,c,c2){const b=this.q('.ban');b.hidden=true;b.offsetWidth;b.hidden=false;b.firstElementChild.textContent=t;b.lastElementChild.textContent=s;b.style.setProperty('--rc',c2||c);this.bT=1.5;}
  // amb teclat, els textos anomenen la tecla i no el botó de la pantalla
  tecla(t){return this.G.input.touch?t:t.replace(/\bSALT\b/,'ESPAI').replace(/\bJUMP\b/,'SPACE');}
  objective(t){this.q('.obj p').textContent=this.tecla(t||'');if(t)this.G.audio.play('ok',.4);}
  boss(b){this.bs=b;const e=this.q('.boss');e.hidden=!b;if(b){e.querySelector('h3').textContent=b.name;e.querySelector('h3').style.color=b.color;const B=e.querySelector('.bar'),n=b.D.ph.length;B.querySelectorAll('em').forEach(x=>x.remove());for(let i=1;i<n;i++)$(`<em style="left:${i/n*100}%"></em>`,B);}}
  bossCard(n,t,c){this.banner(n,t,c,c);this.bT=2.4;}
  cineOn(){this.showHud(false);this.C.hidden=false;this.C.style.pointerEvents='';this.sub('','','');}
  cineOff(){this.C.hidden=true;this.black(false);this.showHud(this.G.state==='play'&&!this.G.mission?.over);}
  sub(n,t,c){const s=this.C.querySelector('.sub');s.style.setProperty('--rc',c||'#fff');s.children[0].textContent=n;s.children[1].textContent=t;if(t)this.G.audio.play('type',.35);}
  black(b){this.C.querySelector('.blk').classList.toggle('on',b);}
  titleCard(a,b){this.tc?.remove();const e=this.tc=$(`<div class="tc"><p>${esc(a||'')}</p><h2>${esc(b||'')}</h2></div>`,this.root);setTimeout(()=>e.remove(),3300);}
  hud(dt){
    const G=this.G,h=G.hero,q=this.q;if(!h)return;if(this.nT!==G.team.length)this.mates();
    const s=(e,v)=>set(e,'transform',`scaleX(${clamp(v).toFixed(3)})`);this.hpE||=[...this.H.querySelectorAll('.hp i')];s(this.hpE[0],h.hp/h.maxHp);s(this.hpE[1],h.hp/h.maxHp);set(this.hpE[1],'background',h.hp/h.maxHp<.3?'#ff5a5a':h.shield>0?'#cfefff':'var(--c)');this.enE||=q('.en i');const en=h.id==='solara'?h.charge:h.id==='noxar'?h.kin:h.shield>0?h.shield/(h.maxHp*.5):0;set(this.enE.parentNode,'h',!(h.id==='solara'||h.id==='noxar'));s(this.enE,en);
    for(const m of this.mt||[]){s(m.b,m.h.dead?1-m.h.reviveT/14:m.h.hp/m.h.maxHp);const k=(m.h.dead?'dead ':'')+(m.h===h?'me2':'');if(m.k!==k){m.k=k;m.e.classList.toggle('dead',m.h.dead);m.e.hidden=m.h===h;}}
    const B=this.B;for(let i=0;i<3;i++){const b=B['s'+i],cd=h.cds[i];set(b.e,'--cd',Math.ceil(cd/h.cdMax[i]*50)*2+'%');const cl=cd>.45&&h.cdMax[i]>1;if(b.cl!==cl){b.cl=cl;b.e.classList.toggle('cl',cl);}set(b.n,'t',cd>.45&&h.cdMax[i]>1?String(Math.ceil(cd)):'');}
    let lab='';if(h.id==='nexar')lab=CONF[h.conf].n||CONF[h.conf][0]||'';if(h.id==='hawker')lab=AMMO[h.ammo].n||AMMO[h.ammo][0]||'';if(h.id==='ragnor')lab=h.beast?'Bèstia':'Humà';const li=h.id==='hawker'?0:2;for(let i=0;i<3;i++){const l=B['s'+i].l;set(l,'h',!(lab&&i===li));if(lab&&i===li)set(l,'t',String(lab));}
    set(B.ult.e,'--cd',Math.round(h.ultC)+'%');const ur=h.ultC>=100;if(this.ur!==ur){this.ur=ur;B.ult.e.classList.toggle('rdy',ur);if(ur)G.sfx('ok');}
    const mate=G.team.length>1;set(B.combo.e,'h',!mate);set(B.swap.e,'h',!mate);set(B.combo.e,'--cd',Math.round(G.link)+'%');const cr=G.link>=100;if(this.cr!==cr){this.cr=cr;B.combo.e.classList.toggle('rdy',cr);}
    set(B.dodge.e,'--cd',h.dodges>0?'0%':Math.round(h.dodgeT/1.1*100)+'%');
    this.cmE||=q('.cmb');set(this.cmE,'h',G.comboN<3);set(this.cmE.firstElementChild,'t',String(G.comboN));
    const S=G.style;this.sty||={e:q('.sty'),u:q('.sty u'),i:q('.sty i')};set(this.sty.e,'h',!S.r);if(S.r){const R=RANKS[S.r];s(this.sty.i,S.frac());if(this.sr!==S.r){const up=S.r>(this.sr||0);set(this.sty.u,'t',R[0]);set(this.sty.e,'--k',R[2]);if(up){this.sty.u.classList.remove('pop');this.sty.u.offsetWidth;this.sty.u.classList.add('pop');}}}this.sr=S.r;
    this.loE||={e:q('.lok'),t:q('.lok span')};{const t=h.tg,on=t&&!t.dead&&!t.gone&&!h.dead&&t.pos.distanceTo(h.pos)<34&&(h.busy||h.comboT>0||h.blocking||G.comboT>0),v=on&&this.proj(t.c),k=on&&!v.bk;set(this.loE.e,'h',!k);if(k){const f=canFinish(h,t),z=Math.max(22,Math.min(120,t.h*view.h*.42/Math.max(2,t.pos.distanceTo(G.eng.cam.position))));this.loE.e.style.transform=`translate(${v.x|0}px,${v.y|0}px)`;set(this.loE.e,'--z',(z|0)+'px');set(this.loE.t,'t',f?'Remata!':'');if(this.lf!==f){this.lf=f;this.loE.e.classList.toggle('fin',f);this.B.atk.e.classList.toggle('rdy',f);}}else if(this.lf){this.lf=false;this.B.atk.e.classList.remove('rdy');this.loE.e.classList.remove('fin');}}
    this.obE||=q('.obj span');set(this.obE,'t',G.mission?.prog||'');
    const b=this.bs;if(b){this.bsE||=[...this.H.querySelectorAll('.boss i')];s(this.bsE[0],b.hp/b.maxHp);s(this.bsE[1],b.hp/b.maxHp);s(this.bsE[2],b.stunT>0?1:b.stag/b.stagMax);}
    // marcador d'objectiu
    const g=G.mission&&!G.mission.over&&(!b||b.dead)?G.mission.goal():null;this.wpE||=q('.wp');set(this.wpE,'h',!g);if(g){const v=this.proj({x:g.x,y:g.y+2.2,z:g.z,clone(){return this;}});let x=v.x,y=v.y;const W=view.w,Hh=view.h,m=46;if(v.bk){x=W-x;y=Hh-60;}x=clamp(x,m,W-m);y=clamp(y,Hh*.2,Hh*.72);if(v.bk&&Math.abs(x-W/2)<W*.3)x=x<W/2?m:W-m;this.wpE.style.transform=`translate(${x|0}px,${y|0}px)`;set(this.wpE.lastElementChild,'t',Math.round(g.distanceTo(h.pos))+' m');}
    // números i textos flotants
    for(const f of this.fl){if(f.t>=9)continue;f.t+=dt;if(f.t>f.L){f.t=9;f.e.style.opacity=0;continue;}const v=this.proj(f.p),u=f.t/f.L;f.e.style.opacity=v.bk?0:u>.65?(1-u)/.35:1;f.e.style.transform=`translate(${v.x+f.vx*u}px,${v.y-46*(1-(1-u)**2)}px) translate(-50%,-50%) scale(${(f.k*(u<.12?1.5-u*4:1)).toFixed(2)})`;}
    // vida dels enemics ferits i amenaces fora de pantalla
    let n=0;for(const e of G.enemies){if(n>=this.eh.length)break;if(e.dead||e===b||e.hp>=e.maxHp||G.time-(e.lastHit||-9)>4)continue;const v=this.proj(e.c.setY(e.pos.y+e.h+.35));if(v.bk)continue;const o=this.eh[n++];set(o.e,'h',false);o.e.style.transform=`translate(${v.x|0}px,${v.y|0}px)`;o.i||=o.e.querySelector('i');s(o.i,e.hp/e.maxHp);}for(;n<this.eh.length;n++)set(this.eh[n].e,'h',true);
    n=0;for(const t of G.threats){if(n>=4||t.h!==h)continue;const v=this.proj(t.s.c);const off=v.bk||v.x<0||v.x>view.w;if(!off)continue;const y=G.camYaw,dx=t.s.pos.x-h.pos.x,dz=t.s.pos.z-h.pos.z,a=Math.atan2(dx,dz)-y;const e=this.th[n++];set(e,'h',false);const X=view.w/2,Y=view.h/2;e.style.transform=`translate(${X-Math.sin(a)*X*.62}px,${Y-Math.cos(a)*Y*.62}px) rotate(${Math.atan2(-Math.cos(a),-Math.sin(a))}rad)`;}for(;n<4;n++)set(this.th[n],'h',true);
    this.mini(dt);if(this.bT>0&&(this.bT-=dt)<=0)q('.ban').hidden=true;
    const r=q('.rad');if(this.rT>0){this.rT-=dt;if(this.rT<=0)r.hidden=true;}else if(this.rq?.length){const[a,t,c,T]=this.rq.shift();r.hidden=false;r.style.setProperty('--rc',c);r.firstElementChild.textContent=a;r.lastElementChild.textContent=t;this.rT=T;}
    this.tips(dt);}
  // ---- tutorial contextual: cada consell surt un cop i desapareix quan fas l'acció ----
  tips(dt){const G=this.G,S=G.save.d.seen,h=G.hero,k=!G.input.touch,e=this.q('.tip');if(G.auto)return;this.tT=(this.tT||0)+dt;
    // el que urgeix passa al davant: el primer fil mentre caus i la definitiva quan és a punt
    const U=TIPS.find(t=>t.urg&&!S[t.id]&&t.when(G,h));if(U&&this.tp?.id!==U.id&&G.mission?.def.k!=='train'){this.tp=null;this.tT=9;}
    this.B.jump.e.classList.toggle('crida',/^sw/.test(this.tp?.id||U?.id||''));
    if(this.tp){const T=this.tp;if(T.ok(G,h)||this.tT>T.max){S[T.id]=1;G.save.store();this.tp=null;this.tT=0;e.hidden=true;}return;}if(this.tT<.9||G.mission?.def.k==='train')return;
    const T=U||TIPS.find(t=>!S[t.id]&&t.when(G,h));if(T){this.tp={...T,max:T.max||12};this.tT=0;e.textContent=(k&&T.k||T.t).replace('WASD',G.input.mv);e.hidden=false;this.x0=h.pos.clone();this.y0=G.camYaw;}}
}
Object.defineProperties(UI.prototype,Object.getOwnPropertyDescriptors(MapUI));
const fight=G=>G.enemies.some(e=>!e.dead&&e.aggro);
const TIPS=[{id:'sw0',urg:1,when:(G,h)=>!!G.mission?.def.ob&&G.mission.i===0&&G.mission.t<4&&!h.ground,t:'Estàs caient! Mantén SALT per llançar un fil',k:'Estàs caient! Mantén ESPAI per llançar un fil',ok:(G,h)=>!!h.sw||h.ground,max:6},{id:'mv',when:()=>true,t:'Arrossega el dit per l’esquerra per moure’t',k:'Mou-te amb WASD',ok:(G,h)=>h.pos.distanceTo(G.ui.x0)>4},{id:'cam',when:()=>true,t:'Arrossega per la dreta per girar la càmera',k:'Fes clic al joc i mou el ratolí per mirar. Esc allibera el cursor',ok:G=>Math.abs(G.camYaw-G.ui.y0)>.5},
{id:'sw',when:(G,h)=>h.id==='vertex',t:'Salta i, a l’aire, mantén SALT per gronxar-te entre edificis',k:'Salta i, a l’aire, mantén ESPAI per gronxar-te',ok:(G,h)=>!!h.sw,max:16},{id:'fly',when:(G,h)=>!!h.d.fly,t:'Prem SALT dos cops per volar. Dos tocs ràpids per baixar',k:'ESPAI dos cops per volar. Dos tocs ràpids per baixar',ok:(G,h)=>h.fly,max:14},
{id:'atk',when:fight,t:'Toca el puny repetidament per encadenar un combo',k:'Clic esquerre repetidament per encadenar un combo',ok:G=>G.comboN>=3},{id:'hv',when:(G,h)=>fight(G)&&G.comboN>0,t:'Mantén premut el puny per fer un atac fort',k:'Mantén el clic esquerre per fer un atac fort',ok:(G,h)=>h.holdT>.36},{id:'sk',when:fight,t:'Els tres botons de color són les teves habilitats',k:'1, 2 i 3 són les teves habilitats',ok:(G,h)=>h.cds.some(c=>c>0)},
{id:'dg',when:G=>G.threats.some(t=>t.h===G.hero),t:'Cercle vermell o fletxa vermella: esquiva! A l’últim moment, el temps s’alenteix',k:'Cercle vermell: esquiva amb Majúscules',ok:(G,h)=>h.dodgeA>0},{id:'bk',when:G=>fight(G)&&G.time>40,t:'Mantén l’escut per bloquejar. Just abans del cop, el desvies',k:'Mantén el clic dret per bloquejar. Just abans del cop, el desvies',ok:(G,h)=>h.blocking},
{id:'fi',when:G=>!!G.hero.tg&&canFinish(G.hero,G.hero.tg),t:'Enemic trencat: acosta’t i ataca per rematar-lo',ok:(G,h)=>!!h.tg?.fin},{id:'ul',urg:1,when:(G,h)=>h.ultC>=100,t:'Definitiva a punt: prem l’estrella!',k:'Definitiva a punt: prem R!',ok:(G,h)=>h.ultC<100},{id:'tm',when:G=>G.team.length>1&&fight(G),t:'Toca un company o el botó de canvi per controlar-lo',k:'Q o la roda del ratolí per canviar d’heroi',ok:G=>{const o=G.ui.th0;G.ui.th0=G.hero;return o&&o!==G.hero;}},{id:'lk',when:G=>G.link>=100,t:'Vincle ple: llança un atac combinat amb el company més proper',k:'Vincle ple: C per llançar un atac combinat',ok:G=>G.link<100}];
