// Tots els models s'han de poder esculpir al fil a part (gfx/forge.js). Si un hi falla, el joc el refà al fil principal i la pantalla s'atura mig segon.
import {build} from 'esbuild';
const entrada=`import {work} from './src/gfx/forge.js';import {HERO_LOOKS,ENEMY_LOOKS,BOSS_LOOKS} from './src/data/looks.js';
export const prova=()=>{const mal=[];let out;globalThis.self=globalThis;globalThis.postMessage=(m,T)=>{out=m;if(m.o)structuredClone(m,{transfer:T});};work();
for(const[k,O]of[['h',HERO_LOOKS],['e',ENEMY_LOOKS],['b',BOSS_LOOKS]])for(const id in O){out=null;try{self.onmessage({data:{i:1,s:[k,id,0],q:0,l:0}});if(!out?.o)mal.push('model '+id+': '+out?.e);}catch(e){mal.push('model '+id+': '+e.message);}}return mal;};`;
export async function models(){const r=await build({stdin:{contents:entrada,resolveDir:process.cwd()},bundle:true,platform:'node',mainFields:['module','main'],format:'esm',write:false,define:{DEV:'false'},banner:{js:'globalThis.IDIOMA="ca";globalThis.location={hash:""};var $L=(c,e)=>c;'},logLevel:'error'});
  return (await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'))).prova();}
