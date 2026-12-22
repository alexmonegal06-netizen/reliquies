// El mateix fitxer fa de joc i, dins d'un Worker, d'escultor de models.
import {boot} from './boot.js';
import {work} from './gfx/forge.js';
typeof document==='undefined'?work():boot();
