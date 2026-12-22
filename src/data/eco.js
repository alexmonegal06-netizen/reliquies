// Els sis ecos: la història que lliga les sis regions. Cada un té dos capítols i, quan tots han parlat, l'epíleg a l'agulla.
const E=(r,h,L)=>L.map((c,k)=>({id:`eco${r}.${k}`,k:'open',kind:'eco',r,p:49+r,h,ch:k,title:c.t,sum:c.s,st:c.st.map((s,i)=>({...s,at:s.at===undefined?undefined:[].concat(s.at).map(n=>n===9?49+r:r*8+n),say:s.say&&[s.say[0],s.say[1],s.say[2]]})),fi:c.fi}));
export const HI=['Eco d’en Fulmin','Eco de la Nívia','Eco d’en Ferrum','Eco de l’Anubar','Eco de la Sylva','Eco del Gravis'];
export const ECO_H=['fulmin','nivia','ferrum','anubar','sylva','gravis'];
const C=['#ffe25a','#a8ecff','#ffb27a','#ffd27a','#7aff9a','#b48aff'];export const ECO_C=C;
const n=i=>HI[i];
export const ECO=[
 ...E(0,'fulmin',[
  {t:'El llum que falta',s:'Un eco crida des de Nova Àgora. No recorda el seu nom.',fi:'Ara ho recordo: aquella nit, algú va apagar la ciutat a posta. I jo hi vaig ser.',st:[{k:'act',at:[9,1],hold:3,w:[{runner:3}],t:'Torna el corrent als dos quadres',say:[n(0),'Soc el que queda d’un llamp. Encén els quadres i potser recordaré la resta.',C[0]]}]},
  {t:'Qui va tallar el corrent',s:'L’eco ja té nom. Vol saber qui va apagar la ciutat.',fi:'No era cap atac. Vam ser nosaltres sis: vam apagar les relíquies perquè la Corona no les trobés.',st:[{k:'kill',at:9,w:[{gunner:3},{commander:1,runner:3}],t:'Fes fora els que esborren les proves',say:[n(0),'Han vingut a esborrar el registre. Que no s’hi acostin!',C[0]]}]}]),
 ...E(1,'nivia',[
  {t:'Sota el gel',s:'Hi ha una veu congelada a la glacera. Repeteix una disculpa.',fi:'Vaig congelar la porta perquè ningú pogués seguir-nos. Ni els nostres.',st:[{k:'col',n:4,w:[{flyer:3}],t:'Recull els quatre fragments de la disculpa',say:[n(1),'Les meves paraules es van trencar en caure. Me les pots tornar?',C[1]]}]},
  {t:'La porta de l’hivern',s:'La Nívia vol tornar a obrir allò que va tancar.',fi:'Darrere la porta no hi havia un tresor. Hi havia el nostre jurament: dormir fins que algú ens necessités.',st:[{k:'gen',at:[9],hp:230,w:[{brute:1,gunner:2}],t:'Trenca el segell de glaç',say:[n(1),'El meu gel aguanta. Massa. Colpeja’l sense por.',C[1]]}]}]),
 ...E(2,'ferrum',[
  {t:'La campana que no toca',s:'A Eldravar hi ha una campana muda. Algú la vigila.',fi:'La vaig emmudir jo. Si hagués tocat aquella nit, la Corona ens hauria sentit marxar.',st:[{k:'def',at:9,time:35,hp:850,nm:'Campana muda',w:[{grunt:3},{runner:4}],t:'Protegeix la campana',say:[n(2),'La volen fondre. Una altra vegada no.',C[2]]}]},
  {t:'Foc de forja',s:'En Ferrum vol tornar a donar veu a la campana.',fi:'Sis cops de martell, sis herois adormits. I un setè cop, que no és meu. Qui més hi havia?',st:[{k:'act',at:[9,7],hold:3,w:[{grunt:2,brute:1}],t:'Encén les dues forges',say:[n(2),'Necessito calor de debò. Encén les forges.',C[2]]}]}]),
 ...E(3,'anubar',[
  {t:'El jutge sense balança',s:'Sota la sorra, algú encara pesa cors.',fi:'Vaig pesar els sis cors abans de dormir. Un pesava massa: portava una corona a dins.',st:[{k:'surv',at:9,time:35,w:[{runner:3},{gunner:2,grunt:1}],t:'Aguanta el judici de la sorra',say:[n(3),'Queda’t dret mentre la balança s’equilibra.',C[3]]}]},
  {t:'El cor que pesava massa',s:'L’Anubar sap que hi havia un setè. Vol trobar-ne el rastre.',fi:'El setè era en Zarvak. Abans de la corona, era un dels nostres. Ens va ajudar a amagar-les.',st:[{k:'kill',at:9,w:[{runner:5},{commander:1,brute:1}],t:'Venç els guardians del rastre',say:[n(3),'La veritat té guardes. Sempre en té.',C[3]]}]}]),
 ...E(4,'sylva',[
  {t:'Arrels que escolten',s:'La selva de Thalyx murmura un nom que no és seu.',fi:'La selva ho recorda tot. Recorda un home que plorava mentre ens adormíem.',st:[{k:'col',n:4,w:[{flyer:3}],t:'Recull les quatre llavors que parlen',say:[n(4),'Cada llavor guarda una frase. Porta-me-les totes.',C[4]]}]},
  {t:'L’última conversa',s:'Les llavors encaixen. Falta escoltar-les senceres.',fi:'Va prometre despertar-nos. Però es va quedar sol amb sis silencis, i la corona li va parlar.',st:[{k:'def',at:9,time:35,hp:850,nm:'Arbre de la memòria',w:[{flyer:4},{runner:3}],t:'Protegeix l’arbre mentre parla',say:[n(4),'Parla fluixet. Que ningú el faci callar.',C[4]]}]}]),
 ...E(5,'gravis',[
  {t:'El pes d’una promesa',s:'A Noctis, un eco aguanta dret un carrer sencer.',fi:'Era casa seva. La vaig aguantar tants anys com vaig poder.',st:[{k:'act',at:[9,7],hold:3,w:[{brute:1,grunt:2}],t:'Apuntala els dos murs',say:[n(5),'Aguanto aquest carrer des d’abans que tu nasquessis. Dona’m un cop de mà.',C[5]]}]},
  {t:'El carrer que no cau',s:'Venen a tombar l’última casa d’en Zarvak.',fi:'No el perdono. Però ara sé que no volia ser rei: volia tenir algú amb qui parlar.',st:[{k:'kill',at:9,w:[{grunt:4},{brute:2,runner:2}],t:'Defensa l’última casa',say:[n(5),'Si cau això, no quedarà res del que era abans. Quedeu-vos amb mi.',C[5]]}]}]),
 {id:'epileg',k:'open',kind:'epi',r:0,p:55,title:'La nit que van callar',sum:'Els sis ecos han parlat. T’esperen junts, a prop de l’agulla.',fi:'Ja ho sabeu tot. Ara sí: podem despertar.',st:[{k:'def',at:[55],time:50,hp:1300,nm:'Cercle dels sis',w:[{commander:1,runner:3},{brute:2,flyer:2},{giant:1,grunt:2}],t:'Protegeix el cercle mentre els sis recorden',say:['Els sis ecos','No volem que ens rescatis. Volem que ens escoltis fins al final.','#ffffff']}]},
 {id:'ocult',k:'open',kind:'ocult',r:0,p:54+2,title:'El Custodi dels segells',sum:'Els sis segells oberts han despertat allò que guardaven.',fi:'El Custodi inclina el cap. El que guardava ara és teu.',st:[{k:'boss',id:'custodi',at:[56],t:'Venç el Custodi dels segells',say:['El Custodi','Sis panys. Sis claus. I una sola pregunta: per què?','#ffd86a']}]},
];
export const LINES=[
 ['La meva àvia diu que abans hi havia un sol cel. Un de sol!','Demà obro la botiga. Encara que sigui sense sostre.','T’he vist caure de vint pisos i aixecar-te. Com ho fas?','Diuen que hi ha pilars que s’han de tocar en ordre. Jo no m’hi acosto.'],
 ['Fa menys fred des que heu vingut. O m’hi estic acostumant.','No trepitgeu gaire el llac. Ell també està cansat.','La reina del glaç no era dolenta. Tenia por.'],
 ['Avui les campanes han dit la veritat. Quin descans.','El meu fill vol ser heroi. Li he dit que primer sopi.','Hi ha una campana que no ha tocat mai. O això fa veure.'],
 ['La sorra canta quan ve tempesta. Escolteu-la.','Tinc aigua, dàtils i cap ganes de morir. Passeu, passeu.','A sota hi ha un jutge. No li feu preguntes que no vulgueu respondre.'],
 ['Els bolets us saluden. No, de debò: salteu-hi a sobre.','Aquesta nit la selva ha dormit. Jo també, per fi.','Si una flor et mira, saluda. És educació.'],
 ['Encara hi ha llum en una finestra. Cada nit.','Aquí ningú diu el seu nom. Però tots el recordem de petit.','No tot el que crema vol fer mal.']];
// segells amagats: quatre pilars amb 1-4 llums i una inscripció que diu en quin ordre s'han de despertar
export const SEAL=[
 {o:[1,2,3,4],t:'«De la primera llum a l’última, com qui aprèn a comptar.»'},
 {o:[4,3,2,1],t:'«El gel es fon al revés: comença per qui més brilla.»'},
 {o:[1,4,2,3],t:'«Comença pel més petit i busca sempre el més llunyà d’entre els que queden.»'},
 {o:[1,3,2,4],t:'«Primer els que no es poden repartir entre dos germans.»'},
 {o:[2,4,1,3],t:'«Primer els que sí que es poden repartir entre dos germans.»'},
 {o:[3,4,1,2],t:'«Tres va obrir la porta. Els altres el van seguir en cercle.»'}];
