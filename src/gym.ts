import chart from '../data/types.json' with {type:'json'};
import {requireOk,type Config} from './engine.ts';
import {items,type Mode} from './study.ts';
import {options,type Trail} from './trail.ts';
import {power,rarityOf,stageOf,typesOf,type PokeType} from './bond.ts';
// Gym battles. Each answer is one turn, and nothing here touches the review schedule.
export const typeNames:Record<PokeType,string>={normal:'ノーマル',fighting:'かくとう',flying:'ひこう',poison:'どく',ground:'じめん',rock:'いわ',bug:'むし',ghost:'ゴースト',steel:'はがね',
  fire:'ほのお',water:'みず',grass:'くさ',electric:'でんき',psychic:'エスパー',ice:'こおり',dragon:'ドラゴン',dark:'あく',fairy:'フェアリー'};
export const allTypes=Object.keys(typeNames) as PokeType[];
const eff=chart as unknown as Record<string,Record<string,number>>;
const against=(a:PokeType,id:string)=>typesOf(id).reduce((v,t)=>v*(eff[a]?.[t]??1),1);
// Use the attacker's best type. Immunity counts as weak so no match is hopeless.
export function matchup(from:string,to:string):-1|0|1{
  const best=Math.max(...typesOf(from).map(t=>against(t,to)));
  return best>1?1:best<1?-1:0;
}
type Place={jp:string,reading:string,types:PokeType[]};
const places:Place[][]=[[
  {jp:'そうげん',reading:'sougen',types:['grass','bug','normal']},{jp:'しっち',reading:'shicchi',types:['water','poison']},{jp:'どうくつ',reading:'doukutsu',types:['rock','ground','ghost','poison']},
  {jp:'こずえ',reading:'kozue',types:['flying','bug','electric']},{jp:'みね',reading:'mine',types:['fire','fighting','psychic','dragon']}],[
  {jp:'ひがた',reading:'higata',types:['ground','poison','normal']},{jp:'さんごしょう',reading:'sangoshou',types:['water']},{jp:'かいそう',reading:'kaisou',types:['grass','water','bug']},
  {jp:'かいりゅう',reading:'kairyuu',types:['electric','flying','water']},{jp:'かいこう',reading:'kaikou',types:['ice','psychic','ghost','dragon']}],[
  {jp:'はらっぱ',reading:'harappa',types:['grass','normal']},{jp:'もり',reading:'mori',types:['bug','grass','poison']},{jp:'みずうみ',reading:'mizuumi',types:['water','flying']},
  {jp:'こおりのみち',reading:'koori no michi',types:['ice','dark','steel']},{jp:'やま',reading:'yama',types:['rock','fire','dragon','steel']}]];
export const GYMS=5;
const shares=[.1,.25,.4,.55,.7];
export const badgeId=(c:Config,region:number,k:number)=>c.regions[region].id+'-'+k;
export function gym(c:Config,region:number,k:number){
  const r=c.regions[region],place=places[region][k],size=k===4?4:3;
  const strength=(id:string)=>rarityOf(id)*2+stageOf(id)*3;
  const fits=r.dex.filter(id=>rarityOf(id)<3&&typesOf(id).some(t=>place.types.includes(t))).sort((a,b)=>strength(a)-strength(b)||a.localeCompare(b));
  const top=.35+k*.16,foes=Array.from({length:size},(_,i)=>fits[Math.min(fits.length-1,Math.floor((fits.length-1)*Math.min(1,top*(i+1.6)/(size+.6))))]);
  return {k,...place,page:r.pages[k],need:Math.ceil(r.dex.length*shares[k]),foes:[...new Set([...foes,...[...fits].reverse()])].slice(0,size).sort((a,b)=>strength(a)-strength(b))};
}
export function gymState(c:Config,t:Trail,region:number,k:number,count:number){
  const won=t.badges.includes(badgeId(c,region,k)),earlier=k===0||t.badges.includes(badgeId(c,region,k-1));
  return {won,open:won||earlier&&count>=gym(c,region,k).need,earlier};
}
export type Fighter={id:string,hp:number,max:number};
export type Question={kind:'name',id:string,mode:Mode,choices:string[]}|{kind:'type',type:PokeType,toEnglish:boolean,choices:PokeType[]};
export type Turn={right:boolean,picked:string,dealt:number,taken:number,effect:-1|0|1,quality:'nice'|'great'|'excellent'|'miss',fell?:'foe'|'mine'};
export type Battle={region:number,k:number,foes:Fighter[],team:Fighter[],foe:number,mine:number,combo:number,best:number,question:Question,seen:string[],missed:string[],turn?:Turn,over?:'won'|'lost'};
type RNG=()=>number;
export const TURN_MS=12000;
export function bestTeam(t:Trail,foes:string[]){
  const score=(id:string)=>power(t,id)+foes.reduce((v,f)=>v+matchup(id,f)*3-matchup(f,id)*2,0);
  return Object.keys(t.caught).sort((a,b)=>score(b)-score(a)||a.localeCompare(b)).slice(0,3);
}
export function ask(c:Config,t:Trail,b:Pick<Battle,'region'|'seen'>,rand:RNG=Math.random):Question{
  if(rand()<.22){
    const type=allTypes[Math.floor(rand()*allTypes.length)],choices=[type];
    while(choices.length<4){const x=allTypes[Math.floor(rand()*allTypes.length)];if(!choices.includes(x))choices.splice(Math.floor(rand()*(choices.length+1)),0,x)}
    return {kind:'type',type,toEnglish:rand()<.7,choices};
  }
  const all=items(c,b.region),met=all.filter(i=>t.caught[i.id]),pool=met.filter(i=>!b.seen.slice(-6).includes(i.id));
  const from=pool.length?pool:met,item=from[Math.floor(rand()*from.length)];
  const mode=(['kanaToName','nameToKana','kanaToRomaji'] as Mode[])[Math.floor(rand()*3)];
  b.seen.push(item.id);return {kind:'name',id:item.id,mode,choices:options(item,all,mode,rand)};
}
export function startBattle(c:Config,t:Trail,region:number,k:number,team:string[],rand:RNG=Math.random):Battle{
  requireOk(team.length>0&&team.length<=3&&team.every(id=>t.caught[id])&&new Set(team).size===team.length,'Choose up to three Pokémon');
  const g=gym(c,region,k),scale=1+region*.22;
  const foes=g.foes.map((id,i)=>{const max=Math.round((36+k*11+i*8)*scale);return {id,hp:max,max}});
  const mine=team.map(id=>{const max=44+power(t,id)*2;return {id,hp:max,max}});
  const b={region,k,foes,team:mine,foe:0,mine:0,combo:0,best:0,seen:[] as string[],missed:[] as string[]};
  return {...b,question:ask(c,t,b,rand)};
}
export const solution=(q:Question)=>q.kind==='type'?q.type:q.id;
// A quick right answer hits hard. A slow one also lets the rival strike back.
export function takeTurn(t:Trail,b:Battle,picked:string,ms:number):Turn{
  requireOk(!b.over&&!b.turn,'Wait for the next turn');
  const q=b.question,foe=b.foes[b.foe],mine=b.team[b.mine],right=picked===solution(q)&&ms<=TURN_MS+500;
  const quality=!right?'miss':ms<3500?'excellent':ms<7000?'great':'nice',effect=matchup(mine.id,foe.id);
  const strike=(21+b.k*6.5+b.foe*2+b.region*3)*[.72,1,1.35][matchup(foe.id,mine.id)+1];
  let dealt=0,taken=0;
  if(right){
    b.combo++;b.best=Math.max(b.best,b.combo);
    dealt=Math.round(power(t,mine.id)*{nice:.9,great:1.15,excellent:1.4,miss:0}[quality]*[.7,1,1.5][effect+1]*(1+Math.min(b.combo-1,5)*.06));
    if(quality==='nice')taken=Math.round(strike/2);
  }else{b.combo=0;taken=Math.round(strike);if(q.kind==='name'&&!b.missed.includes(q.id))b.missed.push(q.id)}
  dealt=Math.min(dealt,foe.hp);foe.hp-=dealt;
  if(!foe.hp)taken=0;
  taken=Math.min(taken,mine.hp);mine.hp-=taken;
  b.turn={right,picked,dealt,taken,effect,quality,...(!foe.hp?{fell:'foe' as const}:!mine.hp?{fell:'mine' as const}:{})};
  if(b.foes.every(f=>!f.hp))b.over='won';
  else if(b.team.every(f=>!f.hp))b.over='lost';
  return b.turn;
}
export function nextTurn(c:Config,t:Trail,b:Battle,rand:RNG=Math.random){
  requireOk(b.turn&&!b.over,'No turn to finish');
  if(!b.foes[b.foe].hp)b.foe++;
  if(!b.team[b.mine].hp)b.mine=b.team.findIndex(f=>f.hp>0);
  delete b.turn;b.question=ask(c,t,b,rand);
}
export function swap(b:Battle,i:number){requireOk(!b.over&&!b.turn&&b.team[i]?.hp>0,'It needs a rest');b.mine=i}
