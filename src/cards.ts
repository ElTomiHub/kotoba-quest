import list from '../data/cards.json' with {type:'json'};
import {type Config} from './engine.ts';
import {type Word} from './progression.ts';

export type Term=typeof list[number];
export const CARD_ID='jpTCG',CARD_CAP=500;
export const cardModes=['kanaToName','nameToKana','kanaToRomaji','cloze'];
export const terms=list.map(t=>({...t,kana:t.reading,hint:t.example,aliases:[] as string[],origin:{note:'',parts:[],source:''}}));
export const termById=new Map(terms.map(t=>[t.id,t]));
export const cardCourse={id:CARD_ID,label:'Pokémon TCG (Japanese rules and card text)',rotation:cardModes,items:terms};
// Use the same queue and station. Card knowledge follows the player across regions.
export function cardConfig(c:Config):Config{
  return {...c,quiz:{...c.quiz,activeCourse:CARD_ID,courses:[cardCourse]},
    regions:c.regions.map(r=>({...r,id:CARD_ID,dex:terms.map(t=>t.id)}))};
}
export function courseBonus(base:number,words:Word[]){
  const count=words.filter(w=>w.course===CARD_ID&&w.rank>=2&&termById.has(w.item)).length;
  const cards=Math.floor(CARD_CAP*Math.min(1,count/terms.length));
  return {cards,count,combined:base+Math.floor((10000+base)*cards/10000)};
}
export function ruby(t:Term){
  return /[一-龯]/u.test(t.written)?'<ruby>'+t.written+'<rt>'+t.reading+'</rt></ruby>':t.written;
}
