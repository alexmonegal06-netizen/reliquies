# Relíquies: La guerra còsmica

Joc d'acció 3D en tercera persona. Nou herois, dues campanyes de deu missions, vuit missions secundàries, un mode d’onades sense fi («La nit sense fi») i sala d'entrenament. Funciona a l'ordinador, a l'iPhone i a l'iPad amb el mateix fitxer.

## Jugar-hi
- **Sense instal·lar res:** `dist/index.html` és el joc sencer en un sol fitxer. Obre'l amb Chrome, Edge, Firefox o Safari.
- **iPhone/iPad:** cal obrir-lo des d'una adreça web. Pots fer servir la pàgina privada de Claude o pujar la carpeta `dist` a qualsevol allotjament HTTPS (GitHub Pages, Netlify…). Des d'un allotjament propi, a Safari: Compartir > Afegir a la pantalla d'inici. Queda com una app a pantalla completa i funciona sense connexió.
- **Mateixa Wi-Fi:** `npm run dev` i obre a l'iPhone l'adreça que surt a la consola.
- **Sempre en horitzontal:** al mòbil i a l'iPad, si l'aparell està dret, el joc es dibuixa girat. Funciona encara que tinguis el gir de pantalla bloquejat.

## Controls
| Acció | Tàctil | Ordinador |
|---|---|---|
| Moure's | Polze esquerre (joystick flotant) | WASD |
| Càmera | Arrossegar per la dreta | Ratolí |
| Atac / atac fort | Puny / mantenir | Clic esquerre o J / mantenir |
| Habilitats | Tres botons de color | 1, 2, 3 |
| Definitiva | Estrella | R o clic central |
| Esquivar | Fletxa | Majúscules |
| Saltar, volar, gronxar-se | Fletxa amunt (dos tocs / mantenir) | Espai |
| Bloquejar, desviar | Escut | Clic dret o F |
| Canviar d'heroi | Botó de canvi o retrat | Q o roda |
| Atac combinat | Dos cercles | C |

També funciona amb comandament.

## Desar
El progrés es desa al navegador de cada dispositiu. Per passar-lo d'un a l'altre: Opcions > copia el codi i enganxa'l a l'altre.

## Desenvolupament
- `npm install`, `npm run dev` (http://localhost:5178), `npm run build` (genera `dist`), `npm test`.
- `src/core` motor, àudio, entrada, desat · `src/gfx` cossos, animació, efectes · `src/world` escenaris · `src/game` combat, herois, enemics, missions, cinemàtiques · `src/data` textos i números · `src/ui` HUD i menús.
- `tools/bot.js` (només en desenvolupament): a la consola, `await bot('c1m1')` juga una missió sola, `await skills()` prova totes les habilitats, `await touch()` i `await mouse()` proven els controls, i `whole(['vertex','aegis'])`, `grid([['ciutat','dia'],['regne','']])` i `boom()` ensenyen personatges, escenaris i efectes; `multi([['aegis',2,4]])` i `swing()` ensenyen cops i balanceig fotograma a fotograma, i `limbs()` comprova que cap extremitat desaparegui.
- **Idiomes:** escriu els textos en català al codi i afegeix la traducció a `src/i18n/en.json` (`null` si no canvia). `node tools/idioma.mjs` llista els que falten i `npm test` falla si en queda cap. `npm run build` fa la versió catalana a `dist`; a Opcions es pot canviar d'idioma.
- **Portals:** `npm run portals` fa els ZIP de CrazyGames i itch.io a `../portals/sortida/reliquies/`; `node tools/prova-portals.mjs` els juga i `node tools/material.mjs` en fa portades i vídeos.
- La web compilada és a la branca `gh-pages`.

## Límits coneguts
- Els models, les textures, la música i els sons es generen per codi. L'estil és estilitzat, no fotorealista, i no hi ha veus: els diàlegs són escrits.
- No s'ha provat en cap iPhone o iPad físic, només amb la seva mida de pantalla. Si va just, posa Opcions > Gràfics > Rendiment.
- Safari pot esborrar les dades d'una web que no obres durant setmanes: guarda't el codi de partida.
