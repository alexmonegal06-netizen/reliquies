// Fitxa, estadístiques, combos i textos de cada heroi. La lògica de les habilitats és a game/skills.js
// combo: [clip, durada, instant del cop, dany×, abast, arc(rad), extra]
import {HEROES2,NEW_IDS,PAIRS2} from './heroes2.js';
export const STORY_IDS=['voltar','nexar','aegis','arcan','vertex','solara','hawker','ragnor','noxar'];
export const HERO_IDS=[...STORY_IDS,...NEW_IDS];
export const HEROES={
voltar:{name:'Voltar',title:'El senyor de les tempestes',color:'#6fdcff',hp:230,base:12,speed:7.6,fly:19,elem:'llamp',
 bio:'Rei sense regne d’Eldravar. Va aprendre a parlar amb el tro perquè ningú més l’escoltava.',plus:'Àrea i control de grups',minus:'Lent: els cops es veuen venir',
 combo:[['swingR',.5,.4,1,3,1.9],['swingL',.46,.4,1,3,1.9],['upswing',.5,.4,1.3,2.9,1.4,{launch:9}],['slam',.72,.55,2.4,4,3.2,{heavy:1,knock:9,ring:1}],['spinAtk',.7,.4,2.6,4.2,6.3,{heavy:1,knock:10,ring:1}]],
 heavy:'Cop de tro: ona expansiva amb el martell',s:[['Cadena de llamps','El llamp salta entre quatre enemics',5],['Llançament del martell','Travessa enemics i torna a la mà',6],['Cridar la tempesta','8 s de llamps que cauen sols sobre els enemics propers',18]],ult:['Tempesta d’Eldravar','Un huracà elèctric immens que ho arrasa tot'],theme:[0,7,10,12,10,7,5,7]},
nexar:{name:'Nexar',title:'L’enginyera de la Lluna',color:'#43f0ff',hp:180,base:10,speed:7.4,fly:22,elem:'plasma',ranged:26,
 bio:'Núria Exart va construir l’armadura per arribar a la Lluna. Li ha acabat servint per coses pitjors.',plus:'Distància, míssils i versatilitat',minus:'Fràgil quan té l’escut descarregat',
 combo:[['castR',.27,.35,.7,26,.3,{shot:1}],['castL',.27,.35,.7,26,.3,{shot:1}],['castR',.27,.35,.7,26,.3,{shot:1}],['cast2',.45,.4,1.7,26,.3,{shot:2}],['cast2',.5,.4,2.4,26,.3,{shot:3}]],
 meleeCombo:[['punchR',.34,.35,1,2.6,1.5],['punchL',.32,.35,1,2.6,1.5],['kickR',.45,.4,1.6,2.8,1.5,{heavy:1,knock:9}]],
 heavy:'Raig de nucli: travessa tot el que troba',s:[['Míssils Eixam','Sis míssils que busquen objectius diferents',7],['Escut de fase','Bombolla que absorbeix dany durant 5 s',12],['Canvi de configuració','Assalt (+dany) · Bastió (+defensa) · Ràfega (+velocitat)',2]],ult:['Protocol Zenit','Satèl·lit orbital i raig continu a màxima potència'],theme:[0,4,7,11,7,4,2,4]},
aegis:{name:'Aegis',title:'El baluard',color:'#ffd27a',hp:250,base:11,speed:8.2,elem:'impacte',
 bio:'Dan Serrat es va quedar aguantant una porta perquè els altres poguessin sortir. Encara l’aguanta.',plus:'El millor bloqueig: reflecteix projectils',minus:'Sense vol ni atacs d’àrea grans',
 combo:[['punchL',.33,.35,1,2.6,1.5],['hookR',.33,.4,1,2.6,1.6],['kickR',.38,.4,1.2,2.8,1.4],['uppercut',.44,.4,1.5,2.7,1.3,{launch:9}],['throwL',.45,.4,2.4,3.4,2,{heavy:1,knock:11,ring:1}]],
 heavy:'Cop d’escut: llança l’enemic pels aires',s:[['Llançament d’escut','Rebota entre cinc enemics i torna',5],['Càrrega de bastió','Travessa les línies darrere l’escut, invulnerable',7],['Crit de lideratge','Cura l’equip i +30 % de dany durant 10 s',20]],ult:['Cercle de ferro','Dotze impactes coordinats d’escut sense descans'],theme:[0,0,7,5,4,5,7,12]},
arcan:{name:'Arcan',title:'El bibliotecari dels mons',color:'#ff6fe0',hp:170,base:11,speed:7,fly:13,elem:'portal',ranged:20,
 bio:'Ilies Arcan ha llegit el final de tots els llibres. Encara no li agrada cap.',plus:'Control total de l’espai i del temps',minus:'Poca vida; si l’atrapen, pateix',
 combo:[['castR',.32,.35,.85,20,.3,{shot:4}],['castL',.32,.35,.85,20,.3,{shot:4}],['cast2',.42,.4,1.4,20,.4,{shot:5}],['swingR',.45,.4,2,4.2,2.2,{heavy:1,knock:7}],['castUp',.55,.4,2.6,5,6.3,{heavy:1,launch:8,ring:1}]],
 heavy:'Plec espacial: atrau els enemics cap a un punt',s:[['Portal de caiguda','S’obre sota els enemics i els deixa caure del cel',7],['Pas entre mons','Et teletransporta i deixa dues il·lusions que distreuen',6],['Instant aturat','Bombolla de temps lent durant 6 s',16]],ult:['Convergència','Vuit portals disparen energia dimensional alhora'],theme:[0,1,5,7,8,7,5,1]},
vertex:{name:'Vèrtex',title:'L’acròbata',color:'#5affe6',hp:165,base:8.5,speed:9.4,elem:'filament',
 bio:'Té dinou anys, tres exàmens pendents i una ciutat sencera penjant d’un fil.',plus:'El més àgil: gronxades, parets i combos aeris',minus:'Cops lleugers',
 combo:[['punchR',.24,.35,1,2.5,1.5],['punchL',.24,.35,1,2.5,1.5],['kickR',.3,.4,1.2,2.7,1.5],['spinKick',.4,.35,1.6,3,3.5],['uppercut',.4,.4,2.2,2.8,1.6,{launch:11,rise:9}]],
 heavy:'Fil ascendent: puja l’enemic i segueix el combo a l’aire',s:[['Xarxa de llum','Con de filaments que immobilitza 3,5 s',5],['Estirada','Surt disparat cap a l’objectiu amb una puntada',3.5],['Bomba de fils','Esfera que enganxa i ajunta tots els enemics',11]],ult:['Dansa dels mil fils','Salta d’enemic en enemic amb cops consecutius'],theme:[0,7,9,12,14,12,9,7]},
solara:{name:'Solara',title:'La filla de l’estrella',color:'#ffc24a',hp:200,base:11,speed:7.8,fly:24,elem:'solar',
 bio:'Va passar set anys dins d’una estrella. En va sortir caminant.',plus:'Absorbeix energia i la torna multiplicada',minus:'Sense càrrega perd punch',
 combo:[['punchR',.32,.35,1,2.7,1.6],['punchL',.32,.35,1,2.7,1.6],['castR',.34,.35,1.1,18,.4,{shot:6}],['spinKick',.42,.4,1.6,3,3.5],['spread',.55,.4,2.5,4.5,6.3,{heavy:1,knock:10,ring:1}]],
 heavy:'Alliberament: descarrega tota l’energia acumulada en un raig',s:[['Eixam fotònic','Cinc projectils d’energia que es corben',5],['Absorció','2,5 s absorbint dany i convertint-lo en càrrega',9],['Forma estel·lar','8 s cremant: +50 % de dany i aura que crema',20]],ult:['Supernova','Explosió còsmica de llarg abast'],theme:[0,4,7,12,11,7,9,7]},
hawker:{name:'Astor',title:'L’arquer dels cims',color:'#ffa63a',hp:170,base:10.5,speed:8.4,elem:'fletxa',ranged:34,
 bio:'No té poders. T’ho recordarà just després de salvar-te la vida.',plus:'Màxim abast i quatre tipus de fletxa',minus:'Sense vol ni defensa especial',
 combo:[['bow',.4,.55,1.05,34,.25,{shot:7}],['bow',.36,.55,1.05,34,.25,{shot:7}],['bow',.36,.55,1.3,34,.25,{shot:8}],['bow',.5,.55,2,34,.25,{shot:9}]],
 meleeCombo:[['kickR',.36,.4,1.1,2.7,1.5],['swingL',.36,.4,1.1,2.8,1.8],['spinKick',.45,.4,2,3,3.4,{heavy:1,knock:10}]],
 heavy:'Tret perforant carregat',s:[['Fletxa especial','Dispara el tipus seleccionat',3.5],['Salt i mina','Tombarella enrere que deixa una mina',6],['Canviar fletxa','Explosiva · Elèctrica · Rastrejadora · Immobilitzadora',.4]],ult:['Pluja de l’horitzó','Trenta projectils dirigits cauen sobre la zona'],theme:[0,3,5,7,5,3,-2,0]},
ragnor:{name:'Ragnor',title:'La muntanya tranquil·la',color:'#ff6a2a',hp:300,base:15,speed:7,elem:'magma',
 bio:'Marc Ragné és un home tranquil. A sota hi viu una muntanya que no ho és gens.',plus:'Força bruta i resistència descomunals',minus:'Com a humà és vulnerable; com a bèstia, lent',
 combo:[['hookR',.5,.4,1.2,3.6,1.9,{heavy:1,knock:6}],['swingL',.5,.4,1.2,3.6,1.9,{heavy:1,knock:6}],['slam',.7,.55,2,5,6.3,{heavy:1,launch:8,ring:1}],['stomp',.6,.55,2.2,6,6.3,{heavy:1,launch:7,ring:1}]],
 humanCombo:[['punchR',.36,.35,.55,2.4,1.4],['punchL',.36,.35,.55,2.4,1.4],['kickR',.45,.4,.9,2.6,1.4,{knock:6}]],
 heavy:'Palmada sísmica: ona frontal devastadora',s:[['Llançar enemic','Agafa l’enemic i l’estavella contra els altres',5],['Salt colossal','Salt enorme que esclafa on aterra',6],['Transformació','Canvia entre humà (es cura) i bèstia (destrueix)',3]],ult:['Cataclisme','12 s de poder màxim: gegant, invulnerable i amb ones a cada cop'],theme:[0,0,1,0,-4,-5,-4,0]},
noxar:{name:'Noxar',title:'El corb de Khesh',color:'#a06bff',hp:185,base:9.5,speed:10.2,elem:'ombra',
 bio:'L’últim guardià dels corbs de Khesh. Si l’has vist, és perquè ha volgut.',plus:'Velocitat, sigil i cops crítics',minus:'Necessita estar enganxat a l’enemic',
 combo:[['clawR',.22,.35,.85,2.6,1.7],['clawL',.22,.35,.85,2.6,1.7],['clawR',.22,.35,.95,2.6,1.7],['spinKick',.34,.4,1.4,3,3.4],['claw2',.42,.4,2.4,3.2,1.9,{heavy:1,knock:8}]],
 heavy:'Tall creuat: travessa l’enemic d’un costat a l’altre',s:[['Llampec d’ombra','Tres desplaçaments tallants encadenats',5],['Camuflatge','6 s invisible; el primer cop fa el triple',13],['Deute de plomes','Allibera tots els impactes absorbits',4]],ult:['Nit de corbs','Quinze talls a velocitat impossible'],theme:[0,3,6,7,6,3,1,0]},
};
Object.assign(HEROES,HEROES2);
export const PAIRS={...PAIRS2,'aegis+voltar':'Tro de bastió','nexar+voltar':'Supercàrrega Zenit','arcan+vertex':'Laberint de fils','ragnor+voltar':'Martell de la muntanya','aegis+hawker':'Punt cec','nexar+solara':'Reactor estel·lar','arcan+solara':'Alba dimensional','noxar+vertex':'Fil i ombra','hawker+noxar':'Caça silenciosa','ragnor+solara':'Erupció solar','arcan+noxar':'Mil portes, mil talls','aegis+ragnor':'La paret i el puny','nexar+vertex':'Xarxa intel·ligent','hawker+nexar':'Objectius marcats'};
export const RELICS=[
 {id:'impuls',name:'Relíquia de l’Impuls',color:'#ff7a2a',perk:'+10 % de dany',txt:'La primera empenta: allò que va fer moure la primera cosa.'},
 {id:'llavor',name:'Relíquia de la Llavor',color:'#5affa0',perk:'+15 % de vida',txt:'Tot el que creix ho recorda.'},
 {id:'vel',name:'Relíquia del Vel',color:'#ffe25a',perk:'−12 % de dany rebut',txt:'Decideix què és real i què només ho sembla.'},
 {id:'eco',name:'Relíquia de l’Eco',color:'#ff5ad8',perk:'La definitiva carrega un 25 % més ràpid',txt:'Guarda totes les ments que s’han apagat.'},
 {id:'llindar',name:'Relíquia del Llindar',color:'#5aa8ff',perk:'−15 % de temps de recàrrega',txt:'La distància entre dos llocs, plegada.'},
 {id:'instant',name:'Relíquia de l’Instant',color:'#e8f6ff',perk:'Un cop per missió, tornes en comptes de caure',txt:'El segon que ningú no ha viscut encara.'}];
