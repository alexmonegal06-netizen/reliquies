// node tools/portals.mjs — ZIP de cada portal a ../portals/sortida/reliquies/ (canvia el lloc amb SORTIDA=...).
// En anglès per defecte (en català si el navegador del jugador és en català), sense PWA ni cap petició externa llevat de l'SDK.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {make} from './build.mjs';
const S=process.env.SORTIDA||path.resolve('../portals/sortida/reliquies'),TAR=process.platform==='win32'?'C:/Windows/System32/tar.exe':'tar',SDK='https://sdk.crazygames.com/crazygames-sdk-v3.js';
export const VERSIONS={'crazygames-basic':{portal:'crazygames',anuncis:false,sdk:SDK},'crazygames-full':{portal:'crazygames',anuncis:true,sdk:SDK},itch:{portal:'cap',anuncis:false}};
for(const[nom,v]of Object.entries(VERSIONS)){
  const on=path.join(S,'web',nom);fs.mkdirSync(on,{recursive:true});
  fs.writeFileSync(path.join(on,'index.html'),await make('src/main.js',true,{lang:'en',auto:true,pwa:false,...v}));fs.copyFileSync('public/retrats.webp',path.join(on,'retrats.webp'));
  const zip=path.join(S,`reliquies-${nom}.zip`);fs.rmSync(zip,{force:true});execFileSync(TAR,['-a','-cf',zip,'-C',on,'index.html','retrats.webp']);
  console.log(path.basename(zip)+': '+(fs.statSync(zip).size/1024).toFixed(0)+' KB');
}
