// Comprovacions ràpides sense navegador: sintaxi, coherència de dades i compilació.
import {build} from 'esbuild';
import {MISSIONS,SIDE,CHRON,TRAIN} from '../src/data/missions.js';
import {HEROES,HERO_IDS,STORY_IDS,RELICS} from '../src/data/heroes.js';
import {ENEMIES,BOSSES} from '../src/data/enemies.js';
const bad=[];const ok=(c,m)=>{if(!c)bad.push(m);};
ok(MISSIONS.length===20,'calen 20 missions');ok(STORY_IDS.length===9,'calen 9 herois a la història');for(const h of HERO_IDS){const d=HEROES[h];ok(d&&d.s.length===3&&d.ult&&d.combo.length>3&&d.theme.length===8,'fitxa '+h);};ok(CHRON.length===MISSIONS.length*2,'dues cròniques per missió');
const ids=new Set();for(const m of[...MISSIONS,...SIDE,TRAIN]){ok(!ids.has(m.id),'id repetit '+m.id);ids.add(m.id);for(const h of[...(m.fix||[]),...(m.pool||[]),...(m.def||[]),...(m.unlock||[])])ok(HEROES[h],m.id+' heroi '+h);ok(m.fix||m.pool&&m.pick&&m.def,m.id+' equip');
 for(const s of m.st){for(const w of s.w||[])for(const k in w)ok(ENEMIES[k],m.id+' enemic '+k);if(s.k==='boss')ok(BOSSES[s.id],m.id+' cap '+s.id);ok(s.t,m.id+' etapa sense text');for(const c of[s.cin,s.intro].filter(Boolean))for(const l of c)ok('!+-'.includes(l[0])||l.split('|').length===3,m.id+' línia: '+l);}for(const c of[m.pre,m.post].filter(Boolean))for(const l of c)ok('!+-'.includes(l[0])||l.split('|').length===3,m.id+' línia: '+l);}
const un=new Set(['vertex','aegis',...MISSIONS.flatMap(m=>m.unlock||[])]);ok(STORY_IDS.every(h=>un.has(h)),'algun heroi no es desbloqueja');const rel=MISSIONS.filter(m=>m.camp===2).map(m=>m.relic).filter(Boolean);ok(RELICS.every(r=>rel.includes(r.id)),'falten relíquies: '+RELICS.filter(r=>!rel.includes(r.id)).map(r=>r.id));
await build({entryPoints:['src/main.js'],bundle:true,write:false,define:{DEV:'false'},target:'safari15',logLevel:'error'});
console.log(bad.length?'ERRORS:\n'+bad.join('\n'):'Tot correcte');process.exit(bad.length?1:0);
