// Desat local amb migració tolerant + codi exportable per passar la partida entre dispositius.
const K='reliquies.save.v1';
import {HERO_IDS} from '../data/heroes.js';
// perfil gràfic inicial segons la màquina; si tot i així va lent, el motor el baixa sol (gfxA: ningú l'ha triat a mà)
const perfil=()=>{const n=navigator,m=n.deviceMemory||8,c=n.hardwareConcurrency||4;if(m<=4||c<=2)return'rendiment';return/iPhone|iPad|Android|CrOS/.test(n.userAgent)||n.maxTouchPoints>1||c<=4||m<8?'equilibrat':'qualitat';};
const def=()=>({v:1,frag:0,heroes:Object.fromEntries(HERO_IDS.map(h=>[h,{lv:1,xp:0,pts:0,up:{},suit:0,suits:[0]}])),done:{},best:{},coll:{},relics:[],unlocked:['vertex','aegis'],rq:0,pit:0,opn:0,rqv:0,free:false,mon:{a:{},s:{},c:{},r:{},p:0,ev:0,seen:0,n:0,mil:{},st:0,ed:''},day:'',rep:[],repN:0,seen:{},opt:{gfx:perfil(),gfxA:true,lang:'',mus:.7,sfx:.85,sens:1,diff:1,inv:false,size:1,auto:true,shake:1}});
export class Save{
  constructor(){this.d=def();this.ok=true;try{const o=Portal.llegeix(K);if(o)this.merge(o);}catch{this.ok=false;}}
  merge(o){const d=def();for(const k in d)if(o[k]!==undefined&&typeof o[k]===typeof d[k])d[k]=Array.isArray(d[k])||typeof d[k]!=='object'?o[k]:k==='heroes'?Object.fromEntries(HERO_IDS.map(h=>[h,{...d.heroes[h],...(o.heroes[h]||{})}])):{...d[k],...o[k]};if(!d.rqv){d.rqv=1;d.rq+=Math.min(10,Object.keys(d.done).length);}if(o.opt&&o.opt.gfxA===undefined)d.opt.gfxA=false;this.d=d;}
  store(){this.ok=Portal.desa(K,this.d)!==false;}
  code(){return btoa(unescape(encodeURIComponent(JSON.stringify(this.d))));}
  load(c){try{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));if(!o||o.v!==1||!o.heroes)return false;this.merge(o);this.store();return true;}catch{return false;}}
  reset(){const o=this.d.opt;this.d=def();this.d.opt=o;this.store();}
  need(lv){return Math.round(120*Math.pow(lv,1.35));}
  addXp(id,n){const h=this.d.heroes[id];let up=0;h.xp+=Math.round(n);while(h.lv<30&&h.xp>=this.need(h.lv)){h.xp-=this.need(h.lv);h.lv++;h.pts++;up++;}return up;}
  unlock(id){if(!this.d.unlocked.includes(id))this.d.unlocked.push(id);}
}
