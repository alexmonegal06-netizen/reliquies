// Coses del dia: relíquia gratis i cap errant. Si un dia no jugues no perds res: només en surt un de nou.
import {BOSSES} from '../data/enemies.js';
export const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0;};
export const giftReady=D=>D.day!==today();
export function takeGift(D){if(!giftReady(D))return false;D.day=today();D.rq++;return true;}
const E=[['skarn','Skarn, sense amo'],['goliath','Goliath-IX, fora de control'],['morvenna','Morvenna, la cendra que camina'],['azhkar','Azhkar, el que no dorm'],['queen','Thessa, la reina perduda'],['silenci','El Silenci, de passeig']];
// mateix cap i mateix lloc per a tothom durant tot el dia
export function errant(day=today()){const h=hash(day),[id,title]=E[h%E.length],r=1+(h>>>5)%5,p=r*8+6+((h>>>9)&1);return{id:'errant',k:'open',kind:'errant',r,p,title,sum:'Només és aquí avui. Demà n’hi haurà un altre, en un altre lloc.',st:[{k:'boss',id,at:[p],t:'Derrota '+(BOSSES[id]?.name||title)}]};}
export const streakK=n=>1+Math.min(5,n)*.15; // +15 % per activitat seguida, fins a +75 %
