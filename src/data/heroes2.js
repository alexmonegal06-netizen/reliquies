// Herois adormits a les relíquies: no surten a la història, es desperten obrint relíquies.
export const NEW_IDS=['nivia','ferrum','sylva','kaede','nerea','gravis','resso','anubar'];
export const RAR={epic:['Èpic','#c98aff'],lleg:['Llegendari','#ffc24a']};
export const HEROES2={
nivia:{rar:'lleg',name:'Nívia',title:'La reina del glaç',color:'#a8ecff',hp:180,base:11,speed:7.6,elem:'gel',ranged:24,
 bio:'Va aturar una guerra congelant els dos exèrcits. Encara no sap com desfer-ho.',plus:'Congela i controla grups sencers',minus:'Lenta de recàrrega; sola pateix',
 combo:[['castR',.32,.35,.9,24,.3,{shot:20}],['castL',.32,.35,.9,24,.3,{shot:20}],['cast2',.42,.4,1.6,24,.4,{shot:21}],['spinAtk',.6,.4,2.2,4.4,6.3,{heavy:1,knock:9,ring:1}]],
 heavy:'Cresta de gel: una filera d’agulles brolla del terra',s:[['Llança de glaç','Travessa enemics i els deixa congelats',5],['Presó blanca','Agulles de gel immobilitzen tothom a prop',10],['Torb','Una ventisca et segueix, frena i fereix durant 7 s',17]],ult:['Zero absolut','Ho congela tot i, un instant després, ho fa miques'],theme:[0,3,7,10,12,10,7,3]},
ferrum:{rar:'epic',name:'Ferrum',title:'La forja que camina',color:'#ffb27a',hp:310,base:14,speed:6.8,elem:'metall',
 bio:'El van construir per fondre campanes. Un dia va decidir que no volia fondre’n cap més.',plus:'Aguanta-ho tot i planta torretes',minus:'Lent i enorme: difícil d’esquivar amb ell',
 combo:[['hookR',.48,.4,1.2,3.5,1.9,{heavy:1,knock:6}],['punchL',.42,.4,1.2,3.4,1.7,{heavy:1,knock:6}],['slam',.7,.55,2.2,5,6.3,{heavy:1,launch:8,ring:1}],['stomp',.6,.55,2.4,5.5,6.3,{heavy:1,launch:7,ring:1}]],
 heavy:'Cop de pistó: puny coet que travessa la línia',s:[['Punys coet','Dos punys surten disparats i exploten',6],['Blindatge al roig','Escut de metall fos que crema qui s’acosta',12],['Torreta de campanya','Planta una torreta que dispara durant 12 s',14]],ult:['Alt forn','Obre el pit i escup un riu de metall fos'],theme:[0,0,5,0,3,0,-2,-5]},
sylva:{rar:'epic',name:'Sylva',title:'L’esperit del bosc',color:'#9dff5a',hp:190,base:10,speed:8,elem:'arrel',ranged:20,
 bio:'Va néixer d’una llavor que algú va plantar abans de marxar a la guerra.',plus:'Cura l’equip i arrela els enemics',minus:'Poc dany directe',
 combo:[['castR',.3,.35,.8,20,.3,{shot:22}],['castL',.3,.35,.8,20,.3,{shot:22}],['swingR',.42,.4,1.6,4,2.2,{knock:5}],['castUp',.55,.4,2.3,5,6.3,{heavy:1,launch:8,ring:1}]],
 heavy:'Fuet d’arrels: aixeca de terra tot el que té davant',s:[['Arrels profundes','Atrapen i xuclen vida dels enemics',7],['Flor de llum','Cercle que cura l’equip durant 6 s',13],['Eixam d’espines','Deu espines busquen objectiu soles',8]],ult:['Bosc primigeni','Un bosc sencer creix de cop i esclafa la zona'],theme:[0,4,7,9,12,9,7,4]},
kaede:{rar:'lleg',name:'Kaede',title:'La fulla silenciosa',color:'#ff5a78',hp:175,base:10.5,speed:9.6,elem:'tall',
 bio:'Diuen que només desembeina un cop per batalla. És mentida: són massa ràpids per comptar.',plus:'Dany altíssim i contraatacs perfectes',minus:'Si falla el moment, ho paga car',
 combo:[['swingR',.27,.35,1,3.2,1.9],['swingL',.27,.35,1,3.2,1.9],['upswing',.34,.4,1.4,3.2,1.5,{launch:9,rise:6}],['spinAtk',.42,.38,1.9,3.8,6.3],['slam',.5,.5,2.8,4.2,2.4,{heavy:1,knock:10,ring:1}]],
 heavy:'Desembeinar: un sol tall que travessa la pantalla',s:[['Pas de llamp','Travessa l’enemic; si el mata, es torna a carregar',4.5],['Guàrdia del buit','1,2 s: si et toquen, contraataca amb un tall mortal',7],['Fulles al vent','Tres talls d’aire que volen endavant',8]],ult:['Mil pètals','El temps s’atura. Quan embeina, tot cau'],theme:[0,1,5,7,12,7,5,1]},
nerea:{rar:'lleg',name:'Nerea',title:'La veu de les fondàries',color:'#4ab8ff',hp:205,base:11.5,speed:8.2,elem:'aigua',
 bio:'Al fons de la fossa no hi ha llum. Ella hi va aprendre a cantar.',plus:'Empeny, atrau i arrossega multituds',minus:'Necessita grups per brillar',
 combo:[['swingR',.36,.4,1,3.6,1.8],['swingL',.36,.4,1,3.6,1.8],['thrust',.36,.4,1.4,4.4,1,{knock:5}],['spinAtk',.55,.4,2,4.4,6.3,{heavy:1,knock:9}],['slam',.6,.55,2.6,4.6,3.2,{heavy:1,launch:8,ring:1}]],
 heavy:'Trident carregat: estocada amb guèiser',s:[['Onada','Un mur d’aigua ho arrossega tot endavant',6],['Remolí','Xucla els enemics cap al centre i els ofega',10],['Bombolla de marea','Cura i escuda tot l’equip',15]],ult:['Tsunami','L’oceà sencer passa per damunt del camp de batalla'],theme:[0,2,5,7,9,7,5,2]},
gravis:{rar:'epic',name:'Gravis',title:'L’explorador del buit',color:'#9a94ff',hp:195,base:11,speed:7.4,fly:15,elem:'gravetat',ranged:24,
 bio:'Va caure en un forat negre i en va sortir per l’altra banda. No explica què hi va veure.',plus:'Juga amb la gravetat com vol',minus:'Projectils lents',
 combo:[['castR',.34,.35,.95,24,.3,{shot:23}],['castL',.34,.35,.95,24,.3,{shot:23}],['cast2',.46,.4,1.9,24,.4,{shot:24}],['slam',.6,.5,2.3,5,6.3,{heavy:1,launch:7,ring:1}]],
 heavy:'Pes mort: esclafa l’objectiu amb deu vegades el seu pes',s:[['Pou gravitatori','Una esfera xucla els enemics cap a dins',8],['Gravetat zero','Tothom sura indefens i després cau de cop',11],['Pluja de meteors','Cinc meteorits cauen sobre els enemics',12]],ult:['Forat negre','S’empassa tot el camp de batalla i explota'],theme:[0,7,11,14,11,7,4,2]},
resso:{rar:'epic',name:'Ressò',title:'El so que no s’apaga',color:'#c8ff3a',hp:180,base:10,speed:8.8,elem:'so',ranged:18,
 bio:'El seu grup es va separar. L’últim acord encara ressona, i fa mal.',plus:'Accelera l’equip i carrega definitives',minus:'Abast mitjà',
 combo:[['swingR',.32,.35,1,3.2,1.8],['swingL',.32,.35,1,3.2,1.8],['cast2',.4,.4,1.5,18,.5,{shot:25}],['spinAtk',.45,.4,1.8,3.8,6.3],['slam',.6,.5,2.7,5,6.3,{heavy:1,launch:8,ring:1}]],
 heavy:'Power chord: con de so que ho fa volar tot',s:[['Riff','Tres ones de so cada cop més amples',5],['Baix profund','El terra vibra i llança tothom enlaire',9],['Bis!','L’equip pega i recarrega més ràpid durant 9 s',18]],ult:['Concert final','Un solo a tot volum amb focs i làsers'],theme:[0,3,5,6,7,10,12,10]},
anubar:{rar:'lleg',name:'Anubar',title:'El jutge de Khet',color:'#38ffc4',hp:235,base:12.5,speed:7.8,elem:'ànima',
 bio:'Pesa cada cor que troba. Fa segles que busca algú més lleuger que una ploma.',plus:'Roba vida i executa els ferits',minus:'Poc abast sense les ànimes',
 combo:[['swingR',.4,.4,1.05,3.7,1.9],['swingL',.4,.4,1.05,3.7,1.9],['upswing',.44,.4,1.4,3.5,1.4,{launch:9}],['spinAtk',.55,.4,2.2,4.4,6.3,{heavy:1,knock:8}],['slam',.65,.55,2.7,4.8,3.2,{heavy:1,knock:9,ring:1}]],
 heavy:'Sentència: tall enorme que cura segons el dany',s:[['Ànimes errants','Sis esperits persegueixen els enemics',6],['Tomba de sorra','La sorra s’empassa els enemics i els immobilitza',10],['Pes del cor','Fereix més com menys vida té l’objectiu',9]],ult:['Judici final','Una balança gegant: els culpables paguen'],theme:[0,1,4,5,7,8,7,4]},
};
export const PAIRS2={'kaede+noxar':'Dues ombres, un tall','ferrum+nexar':'Cadena de muntatge','nerea+nivia':'Banquisa','ferrum+solara':'Colada solar','gravis+arcan':'Doble horitzó','resso+voltar':'Alta tensió','sylva+vertex':'Lianes','anubar+arcan':'Llibre dels morts','nerea+voltar':'Tempesta marina','nivia+solara':'Xoc tèrmic','resso+vertex':'Corda i corda','ferrum+ragnor':'Pes pesant','aegis+anubar':'Judici de ferro','gravis+solara':'Estrella col·lapsada'};
for(const k of Object.keys(PAIRS2)){const s=k.split('+').sort().join('+');if(s!==k){PAIRS2[s]=PAIRS2[k];delete PAIRS2[k];}}
