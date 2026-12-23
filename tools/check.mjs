// Comprovacions ràpides sense navegador: sintaxi, coherència de dades i compilació.
import {make} from './build.mjs';
import {models} from './models.mjs';
import {MISSIONS,SIDE,CHRON,TRAIN} from '../src/data/missions.js';
import {HEROES,HERO_IDS,STORY_IDS,RELICS} from '../src/data/heroes.js';
import {ENEMIES,BOSSES} from '../src/data/enemies.js';
import {WORLD,ACTS,EV,KIND} from '../src/data/open.js';
import {errant,takeGift} from '../src/game/daily.js';
import {onada} from '../src/game/horda.js';
const bad=[];const ok=(c,m)=>{if(!c)bad.push(m);};
ok(MISSIONS.length===20,'calen 20 missions');ok(STORY_IDS.length===9,'calen 9 herois a la història');for(const h of HERO_IDS){const d=HEROES[h];ok(d&&d.s.length===3&&d.ult&&d.combo.length>3&&d.theme.length===8,'fitxa '+h);};ok(CHRON.length===MISSIONS.length*2,'dues cròniques per missió');
const ids=new Set();for(const m of[...MISSIONS,...SIDE,TRAIN]){ok(!ids.has(m.id),'id repetit '+m.id);ids.add(m.id);for(const h of[...(m.fix||[]),...(m.pool||[]),...(m.def||[]),...(m.unlock||[])])ok(HEROES[h],m.id+' heroi '+h);ok(m.fix||m.pool&&m.pick&&m.def,m.id+' equip');
 for(const s of m.st){for(const w of s.w||[])for(const k in w)ok(ENEMIES[k],m.id+' enemic '+k);if(s.k==='boss')ok(BOSSES[s.id],m.id+' cap '+s.id);ok(s.t,m.id+' etapa sense text');for(const c of[s.cin,s.intro].filter(Boolean))for(const l of c)ok('!+-'.includes(l[0])||l.split('|').length===3,m.id+' línia: '+l);}for(const c of[m.pre,m.post].filter(Boolean))for(const l of c)ok('!+-'.includes(l[0])||l.split('|').length===3,m.id+' línia: '+l);}
for(const s of[...WORLD.wm,...EV.flatMap(e=>e.st),...ACTS.flatMap(a=>a.st)])for(const w of s.w||[])for(const k in w)ok(ENEMIES[k],'món: enemic '+k);const oi=new Set();for(const a of ACTS){ok(!oi.has(a.id),'món: repetit '+a.id);oi.add(a.id);ok(KIND[a.kind]&&a.p>=0&&a.p<49&&a.title&&a.sum,'món: '+a.id);for(const s of a.st){ok(s.t,'món: sense text '+a.id);if(s.k==='boss')ok(BOSSES[s.id],'món: cap '+s.id);for(const n of[].concat(s.at??[],s.path??[]))ok(n>=0&&n<49,'món: punt '+a.id);}}for(let r=0;r<6;r++)ok(ACTS.filter(a=>a.r===r&&a.kind!=='final').length===6,'món: regió '+r);
for(let i=0;i<400;i++){const e=errant('2027-'+i);ok(BOSSES[e.st[0].id]&&e.p>=8&&e.p<48&&KIND.errant,'errant '+i);}{const D={day:'',rq:0};takeGift(D);takeGift(D);ok(D.rq===1,'la relíquia diària només es dona un cop');}
const un=new Set(['vertex','aegis',...MISSIONS.flatMap(m=>m.unlock||[])]);ok(STORY_IDS.every(h=>un.has(h)),'algun heroi no es desbloqueja');const rel=MISSIONS.filter(m=>m.camp===2).map(m=>m.relic).filter(Boolean);ok(RELICS.every(r=>rel.includes(r.id)),'falten relíquies: '+RELICS.filter(r=>!rel.includes(r.id)).map(r=>r.id));
for(let n=1;n<=120;n++)for(const m of[.6,.8,1])for(let i=0;i<20;i++){const o=onada(n,m),t=Object.values(o.w).reduce((a,b)=>a+b,0);ok(o.cap?BOSSES[o.cap]:t>0,'onada buida '+n);ok(t<=30,'onada massa gran '+n+': '+t);for(const k in o.w)ok(ENEMIES[k],'onada: enemic '+k);}
bad.push(...await models()); // tots els models s'esculpeixen al fil a part
await make().catch(e=>bad.push(e.message)); // compila i comprova que no quedi cap text sense traduir
console.log(bad.length?'ERRORS:\n'+bad.join('\n'):'Tot correcte');process.exit(bad.length?1:0);
