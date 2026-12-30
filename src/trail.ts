import {B,UNIT,released,requireOk,tokyoDay,type Config,type Station} from './engine.ts';
import {answer,items,proposals,type Item,type Mode,type Notebook} from './study.ts';
import {preview,score,masteryPercent} from './progression.ts';
import {similarity} from './presentation.ts';
import {cardConfig,cardModes,terms,termById} from './cards.ts';
import {rarityOf,known,parent,family,candyFor,applyCrew,hearts,type Growth} from './bond.ts';
import {bump,freshGoals,allDone,kinds,type Goals} from './goals.ts';

// The Trail is an endless walk in short runs. Each card is saved before it is
// shown, so closing the app never loses or rerolls an encounter.
export const RUN=12;
export const SHINY_ODDS=60;
// The Shiny charm from the Lab improves this step by step.
export const shinyOdds=(t:Trail)=>[60,52,45,38,32][t.lab.charm??0];
export const maxBerries=(t:Trail)=>MAX_BERRIES+(t.lab.pouch??0);
// Chance for a tracked Pokémon to take a free meeting, by rarity.
export const TRACK=[.3,.22,.14,.05];
export const SHINY_SURE=120;
export const MAX_BERRIES=3;
export const rarities=['Common','Uncommon','Rare','Legendary'] as const;
export const weights=[64,27,8,1];
export type Quality='nice'|'great'|'excellent';
export type Wild={kind:'wild',id:string,shiny:boolean,first:boolean,meet:boolean,mode:Mode,choices:string[],misses:string[],listen?:true,
  shield?:true,result?:'caught'|'fled'|'left',quality?:Quality,rp?:bigint,chest?:bigint,before?:number,after?:number,mastered?:true,unlocked?:string,candy?:number,heart?:number};
// A word from the card game, reviewed on the road.
export type TermCard={kind:'term',id:string,meet:boolean,mode:Mode,choices:string[],picked?:string,result?:'right'|'wrong'|'met',rp?:bigint,before?:number,after?:number};
export type Path='rare'|'new'|'treasure';
export type Card=Wild|TermCard|{kind:'berry',done?:true}|{kind:'story',id:string}|{kind:'chest',tier:number,taps:number,rp?:bigint}|
  {kind:'fork',paths:[Path,Path],picked?:Path};
export type Haul={id:string,shiny:boolean,first:boolean};
export type Run={step:number,card:Card,combo:number,best:number,seen:string[],haul:Haul[],missed:string[],rp:bigint,kp:number,read:number,
  lure?:true,path?:Path,pathLeft:number,done?:true};
export type Day={day:number,runs:number,sec:number,read:number};
export type Trail=Growth&{badges:string[],team:string[],goals?:Goals,boosts:Record<string,{n:number,at:number}>,prizes:string[],track?:string,lure?:true,sparkle?:true,pity:number,berries:number,runs:number,best:number,run?:Run,log:Day[],last:string[]};
export const trail=():Trail=>({caught:{},shiny:[],bond:{},candy:{},crew:['','','','',''],badges:[],team:[],lab:{},boosts:{},prizes:[],pity:0,berries:0,runs:0,best:0,log:[],last:[]});
// Trails from 0.4 knew only what was caught. Past catches count as clean reads and candy.
export function upgradeTrail(t:Trail){
  if(!t||typeof t!=='object'||!t.caught||typeof t.caught!=='object')return;
  if(!t.bond)t.bond={...t.caught};
  if(!t.candy){t.candy={};for(const [id,n] of Object.entries(t.caught))if(known(id))t.candy[family(id)]=(t.candy[family(id)]??0)+n*candyFor(id,false)}
  t.crew??=['','','','',''];t.badges??=[];t.team??=[];t.lab??={};t.boosts??={};t.prizes??=[];
}
// A finished set is replaced on a later day. An unfinished one stays.
export function refreshGoals(t:Trail,sec:number,left:number,canBattle:boolean,rand:RNG=Math.random){
  if(!t.goals||allDone(t.goals)&&tokyoDay(sec)>t.goals.day)t.goals=freshGoals(sec,left,canBattle,rand);
  return t.goals;
}
type RNG=()=>number;
const shuffle=<T>(xs:T[],rand:RNG)=>{for(let i=xs.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs};
function weighted<T>(xs:T[],weight:(x:T)=>number,rand:RNG){
  let draw=rand()*xs.reduce((a,x)=>a+weight(x),0);
  for(const x of xs)if((draw-=weight(x))<0)return x;
  return xs[xs.length-1];
}
// Four answers that differ on screen. The nearest names make the best decoys.
export function options(item:Item,all:Item[],mode:Mode,rand:RNG){
  const used=new Set([answer(item,mode)]),near:Item[]=[];
  const ranked=all.filter(x=>x.id!==item.id).map(x=>({x,s:similarity(item,x)+rand()*.02})).sort((a,b)=>b.s-a.s);
  for(const {x} of ranked){
    if(used.has(answer(x,mode)))continue;
    used.add(answer(x,mode));near.push(x);if(near.length===6)break;
  }
  return shuffle([item,...shuffle(near,rand).slice(0,3)],rand).map(x=>x.id);
}
// Words in a paused Study round stay with that round.
const reserved=(n:Notebook)=>new Set(n.pending?.questions.map(q=>q.id)??[]);
export function encounter(c:Config,n:Notebook,t:Trail,run:Run,sec:number,region:number,rand:RNG=Math.random,listening=false):Wild{
  const all=items(c,region),held=reserved(n),recent=run.seen.slice(-2);
  const word=(id:string)=>n.words.find(w=>w.item===id);
  const due=all.filter(i=>!held.has(i.id)&&!recent.includes(i.id)&&(word(i.id)?.due??Infinity)<=sec)
    .sort((a,b)=>word(a.id)!.due-word(b.id)!.due);
  const fresh=proposals(c,n,region).filter(id=>!run.seen.includes(id)&&!held.has(id));
  let pick:Item|undefined;
  const wanted=t.track&&!run.seen.includes(t.track)?all.find(i=>i.id===t.track):undefined;
  const hunting=!!run.path&&run.path!=='treasure';
  if(due.length&&rand()<(hunting?.45:.75))pick=due[0];
  else if(fresh.length&&rand()<(hunting?.2:.5))pick=all.find(i=>i.id===fresh[0]);
  if(!pick&&wanted&&rand()<TRACK[rarityOf(wanted.id)])pick=wanted;
  if(!pick){
    let pool=all.filter(i=>!run.seen.includes(i.id));
    if(run.path==='new'){const unseen=pool.filter(i=>!t.caught[i.id]);if(unseen.length)pool=unseen}
    const luck=(1+Math.min(run.combo,10)*.15)*(run.path==='rare'||run.lure?3:1)*(run.step===RUN-1?2.5:1);
    // Pick a tier first. Otherwise a region with many rare names has no commons.
    const tiers=[0,1,2,3].filter(r=>pool.some(i=>rarityOf(i.id)===r));
    const tier=weighted(tiers,r=>weights[r]*(r>=2?luck:1),rand);
    pick=weighted(pool.filter(i=>rarityOf(i.id)===tier),i=>parent(i.id)&&all.some(x=>x.id===parent(i.id))?.3:1,rand);
  }
  const w=word(pick.id),meet=!w&&!t.caught[pick.id];
  const modes:Mode[]=['kanaToName','nameToKana','kanaToRomaji'];
  const mode=meet?'kanaToName':weighted(modes,m=>w?.wins.includes(modes.indexOf(m))?1:w&&w.due<=sec?9:1,rand);
  const shiny=++t.pity>=SHINY_SURE||rand()<1/shinyOdds(t)||!!t.sparkle;
  if(shiny){t.pity=0;delete t.sparkle}
  run.seen.push(pick.id);
  if(run.pathLeft&&!--run.pathLeft)delete run.path;
  return {kind:'wild',id:pick.id,shiny,first:!t.caught[pick.id],meet,mode,choices:options(pick,all,mode,rand),misses:[],
    ...(listening&&!meet&&mode==='kanaToName'&&rand()<.5?{listen:true as const}:{})};
}
// Card words follow the same review rules as Study. A new one is shown first and asked later.
function termCard(c:Config,n:Notebook,run:Run,sec:number,rand:RNG):TermCard|undefined{
  const held=reserved(n),rules=cardConfig(c),word=(id:string)=>n.words.find(w=>w.item===id);
  const due=terms.filter(t=>!held.has(t.id)&&!run.seen.includes(t.id)&&(word(t.id)?.due??Infinity)<=sec).sort((a,b)=>word(a.id)!.due-word(b.id)!.due)[0];
  const fresh=proposals(rules,n).find(id=>!held.has(id)&&!run.seen.includes(id));
  if(due&&rand()<.8){
    const w=word(due.id)!,mode=weighted(cardModes as Mode[],m=>w.wins.includes(cardModes.indexOf(m))?1:9,rand);
    run.seen.push(due.id);
    return {kind:'term',id:due.id,meet:false,mode,choices:options(due as Item,terms as Item[],mode,rand)};
  }
  if(fresh&&rand()<.4){run.seen.push(fresh);return {kind:'term',id:fresh,meet:true,mode:'kanaToName',choices:[]}}
}
export function meetTerm(n:Notebook,t:Trail,sec:number){
  const card=t.run?.card;requireOk(card?.kind==='term'&&card.meet&&!card.result,'No new word here');
  if(!n.words.some(w=>w.item===card.id)){const w=preview('jpTCG',card.id,sec);w.due=sec+60;n.words.push(w);n.introduced++}
  card.result='met';
}
export function answerTerm(s:Station,n:Notebook,t:Trail,id:string,sec:number){
  const run=t.run,card=run?.card;
  requireOk(run&&card?.kind==='term'&&!card.meet&&!card.result&&card.choices.includes(id),'No question here');
  const right=id===card.id,w=n.words.find(x=>x.item===card.id);
  if(w&&w.due<=sec&&!reserved(n).has(w.item)){
    card.before=masteryPercent(w);w.mode=cardModes.indexOf(card.mode);score(cardConfig(s.cfg),w,sec,right);card.after=masteryPercent(w);
  }
  run.read++;today(t,sec).read++;bump(t.goals,'read');
  if(right){card.result='right';card.rp=wages(s,t,25);s.gain(card.rp);run.rp+=card.rp;s.kp++;run.kp++}
  else{card.result='wrong';card.picked=id}
  return right;
}
const specials=[3,6,9]; // Zero-based steps. The other nine cards are Pokémon.
function next(c:Config,n:Notebook,t:Trail,run:Run,sec:number,region:number,rand:RNG,listening:boolean,words:boolean):Card{
  const slot=specials.indexOf(run.step);
  if(run.path==='treasure'){delete run.path;run.pathLeft=0;return {kind:'chest',tier:weighted([1,2],x=>x===1?3:1,rand),taps:0}}
  if(slot===1)return {kind:'fork',paths:shuffle(['rare','new','treasure'] as Path[],rand).slice(0,2) as [Path,Path]};
  if(slot>=0){
    const term=words&&termCard(c,n,run,sec,rand);if(term)return term;
    const all=items(c,region),known=run.haul.filter(h=>all.find(i=>i.id===h.id)?.origin.note&&!t.last.includes(h.id));
    const bag:string[]=['chest',...t.berries<maxBerries(t)?['berry','berry']:[],...known.length?['story','story']:[]];
    const kind=bag[Math.floor(rand()*bag.length)];
    if(kind==='berry')return {kind};
    if(kind==='story'){
      const id=known[known.length-1].id;t.last=[...t.last,id].slice(-20);
      return {kind,id};
    }
    return {kind:'chest',tier:weighted([0,1,2],x=>[70,25,5][x],rand),taps:0};
  }
  return encounter(c,n,t,run,sec,region,rand,listening);
}
export function startRun(c:Config,n:Notebook,t:Trail,sec:number,region:number,rand:RNG=Math.random,listening=false,words=false){
  const run={step:0,combo:0,best:0,seen:[],haul:[],missed:[],rp:0n,kp:0,read:0,pathLeft:0} as unknown as Run;
  if(t.lure){delete t.lure;run.lure=true}
  run.card=next(c,n,t,run,sec,region,rand,listening,words);
  t.run=run;return run;
}
export function settled(card:Card){
  return card.kind==='wild'||card.kind==='term'?!!card.result:card.kind==='berry'?!!card.done:card.kind==='chest'?card.rp!==undefined:card.kind==='fork'?!!card.picked:true;
}
export function today(t:Trail,sec:number):Day{
  const day=tokyoDay(sec);
  let entry=t.log.at(-1);
  if(entry?.day!==day){entry={day,runs:0,sec:0,read:0};t.log.push(entry);t.log=t.log.slice(-60)}
  return entry;
}
// Swiping past an unanswered Pokémon lets it go. It costs nothing but the card.
export function walk(c:Config,n:Notebook,t:Trail,sec:number,region:number,rand:RNG=Math.random,listening=false,words=false){
  const run=t.run;requireOk(run&&!run.done,'Start a walk first');
  const card=run.card;
  requireOk(settled(card)||card.kind==='wild'||card.kind==='term','Finish this card first');
  if(++run.step>=RUN){
    if(card.kind==='wild')card.result??='left';
    run.done=true;t.runs++;t.best=Math.max(t.best,run.best);today(t,sec).runs++;bump(t.goals,'walk');return;
  }
  run.card=next(c,n,t,run,sec,region,rand,listening,words);
}
// A run's income follows the station so rewards stay useful in later regions.
export function income(s:Station,seconds:number){
  const floor=B(seconds)*UNIT*B(s.cfg.regions[s.meta.region].yieldScale);
  const earned=s.automated*B(seconds);
  return earned>floor?earned:floor;
}
const wages=(s:Station,t:Trail,seconds:number)=>income(s,seconds)*(10n+2n*B(t.lab.kit??0))/10n;
export const caughtIn=(t:Trail,dex:string[])=>dex.filter(id=>t.caught[id]).length;
export function catchQuality(ms:number):Quality{return ms<3000?'excellent':ms<6000?'great':'nice'}
export function answerWild(s:Station,n:Notebook,t:Trail,id:string,ms:number,sec:number){
  const c=s.cfg,run=t.run,card=run?.card;
  requireOk(run&&card?.kind==='wild'&&!card.result,'Nothing to catch');
  requireOk(card.choices.includes(id)&&!card.misses.includes(id),'Pick another answer');
  const right=id===card.id,first=!card.misses.length,region=s.meta.region;
  const w=n.words.find(x=>x.item===card.id&&x.course===c.quiz.activeCourse);
  if(first){
    // Only a due word counts as a review, and only its first try. Anything
    // else is a free encounter that leaves the schedule and mastery alone.
    if(w&&w.due<=sec&&!reserved(n).has(w.item)){
      const learning=w.rank<2,open=learning?proposals(c,n,region).length:0;
      card.before=masteryPercent(w);
      w.mode=(['kanaToName','nameToKana','kanaToRomaji'] as Mode[]).indexOf(card.mode);
      score(c,w,sec,right);card.after=masteryPercent(w);
      if(learning&&w.rank>=2){
        card.mastered=true;
        const unlocked=proposals(c,n,region)[open];if(unlocked)card.unlocked=unlocked;
      }
    }else if(!w&&proposals(c,n,region).includes(card.id)){
      // A first meeting shows the reading, so it is a lesson and not a test.
      // The name returns on its own a minute later as the first real review.
      const entry=preview(c.quiz.activeCourse,card.id,sec);entry.due=sec+60;n.words.push(entry);n.introduced++;
    }
  }
  run.read++;today(t,sec).read++;bump(t.goals,'read');
  if(!right){
    card.misses.push(id);
    if(!run.missed.includes(card.id))run.missed.push(card.id);
    // A shiny waits for one more try. Two misses end any other meeting.
    if(card.misses.length>(card.shiny?2:1))card.result='fled';
    else if(t.berries){t.berries--;card.shield=true}
    else run.combo=0;
    return false;
  }
  card.result='caught';card.quality=first?catchQuality(ms):'nice';
  if(first){run.combo++;run.best=Math.max(run.best,run.combo)}
  bump(t.goals,'catch');bump(t.goals,'combo',run.combo);
  if(card.first)bump(t.goals,'meet');
  if(card.quality!=='nice')bump(t.goals,'great');
  t.caught[card.id]=(t.caught[card.id]??0)+1;
  card.candy=candyFor(card.id,card.shiny)+(t.lab.jar??0);t.candy[family(card.id)]=(t.candy[family(card.id)]??0)+card.candy;
  const love=hearts(t,card.id);
  if(first){t.bond[card.id]=(t.bond[card.id]??0)+1;if(t.crew.includes(card.id))applyCrew(s,t)}
  if(hearts(t,card.id)>love)card.heart=hearts(t,card.id);
  if(card.shiny&&!t.shiny.includes(card.id))t.shiny.push(card.id);
  run.haul.push({id:card.id,shiny:card.shiny,first:card.first});
  const seconds={nice:12,great:18,excellent:25}[card.quality]*[1,1.5,3,8][rarityOf(card.id)]*(card.shiny?5:1);
  card.rp=wages(s,t,Math.round(seconds));s.gain(card.rp);run.rp+=card.rp;
  if(first){
    s.kp++;run.kp++;
    // Reading on the Trail also opens the chest left from time away.
    if(s.receipt){card.chest=s.release(s.receipt.id);run.rp+=card.chest}
  }
  return true;
}
export function pickBerry(t:Trail){
  const card=t.run?.card;requireOk(card?.kind==='berry'&&!card.done,'No berry here');
  card.done=true;t.berries=Math.min(maxBerries(t),t.berries+1);
}
export const CHEST_TAPS=3;
export function tapChest(s:Station,t:Trail){
  const run=t.run,card=run?.card;requireOk(run&&card?.kind==='chest'&&card.rp===undefined,'No chest here');
  if(++card.taps<CHEST_TAPS)return false;
  card.rp=wages(s,t,[60,180,600][card.tier]);s.gain(card.rp);run.rp+=card.rp;
  const kp=[1,2,5][card.tier];s.kp+=B(kp);run.kp+=kp;return true;
}
export function pickPath(t:Trail,path:Path){
  const run=t.run,card=run?.card;requireOk(run&&card?.kind==='fork'&&!card.picked&&card.paths.includes(path),'No fork here');
  card.picked=path;run.pathLeft=path==='treasure'?1:3;run.path=path;
}
export const chestLeft=(s:Station)=>s.receipt?{left:s.receipt.required-s.receipt.correct,rp:s.receipt.amount-released(s.receipt)}:undefined;

// Mark the characters of a that have no partner in b, in order.
export function differing(a:string,b:string){
  const table=Array.from({length:a.length+1},()=>Array<number>(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
    table[i][j]=a[i]===b[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
  const out:{ch:string,diff:boolean}[]=[];
  for(let i=0,j=0;i<a.length;){
    if(j<b.length&&a[i]===b[j]&&table[i][j]===table[i+1][j+1]+1){out.push({ch:a[i],diff:false});i++;j++}
    else if(j<b.length&&table[i][j+1]>table[i+1][j])j++;
    else out.push({ch:a[i++],diff:true});
  }
  return out;
}
// Saves are editable text, so check every field that reaches the page.
export function validTrail(t:Trail,regionDex:string[]){
  const int=(x:unknown,max=Number.MAX_SAFE_INTEGER,min=0)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max;
  const real=known,here=(id:unknown)=>regionDex.includes(id as string);
  const list=(x:unknown,ok:(v:any)=>boolean,max=300)=>Array.isArray(x)&&x.length<=max&&x.every(ok);
  const money=(x:unknown)=>x===undefined||typeof x==='bigint'&&x>=0n;
  const flag=(x:unknown)=>x===undefined||x===true,paths=['rare','new','treasure'];
  if(!t||typeof t!=='object'||!t.caught||typeof t.caught!=='object')return false;
  if(!Object.entries(t.caught).every(([k,v])=>real(k)&&int(v,1e9,1)))return false;
  const counts=(o:unknown)=>!!o&&typeof o==='object'&&Object.entries(o).every(([k,v])=>real(k)&&int(v,1e9));
  if(!counts(t.bond)||!counts(t.candy)||!list(t.crew,x=>x===''||real(x)&&!!t.caught[x],5)||t.crew.length!==5||
    !list(t.badges,x=>typeof x==='string'&&/^R[1-3]-[0-4]$/.test(x),15)||!list(t.team,x=>real(x)&&!!t.caught[x],3))return false;
  if(!t.lab||!Object.entries(t.lab).every(([k,v])=>['charm','jar','coach','kit','pouch'].includes(k)&&int(v,({charm:4,jar:3,coach:4,kit:5,pouch:3} as Record<string,number>)[k])))return false;
  if(!t.boosts||!Object.entries(t.boosts).every(([k,v])=>['focus','supply','cache','hatch','incense','basket'].includes(k)&&v&&int(v.n,9)&&int(v.at)))return false;
  if(!list(t.prizes,x=>typeof x==='string'&&/^R[1-3]-[0-5]$/.test(x),18)||t.track!==undefined&&!real(t.track)||!flag(t.lure)||!flag(t.sparkle))return false;
  if(t.goals!==undefined&&!(t.goals&&int(t.goals.day)&&list(t.goals.list,g=>g&&kinds.includes(g.k)&&int(g.need,100,1)&&int(g.have,g.need)&&flag(g.done),3)&&t.goals.list.length===3))return false;
  if(!list(t.shiny,real)||!list(t.last,real,20)||!int(t.pity,SHINY_SURE)||!int(t.berries,MAX_BERRIES+3)||!int(t.runs)||!int(t.best))return false;
  if(!list(t.log,d=>d&&[d.day,d.runs,d.sec,d.read].every(v=>int(v)),60))return false;
  const r=t.run;if(r===undefined)return true;
  if(!r||!int(r.step,RUN)||![r.combo,r.best,r.kp,r.read].every(v=>int(v))||!int(r.pathLeft,3)||typeof r.rp!=='bigint'||r.rp<0n||!flag(r.done)||!flag(r.lure))return false;
  if((r.step===RUN)!==!!r.done||r.path!==undefined&&!paths.includes(r.path))return false;
  if(!list(r.seen,x=>here(x)||termById.has(x))||!list(r.missed,here)||!list(r.haul,h=>h&&here(h.id)&&typeof h.shiny==='boolean'&&typeof h.first==='boolean'))return false;
  const k=r.card;if(!k)return false;
  if(k.kind==='berry')return flag(k.done);
  if(k.kind==='story')return here(k.id);
  if(k.kind==='chest')return int(k.tier,2)&&int(k.taps,CHEST_TAPS)&&money(k.rp);
  if(k.kind==='fork')return list(k.paths,p=>paths.includes(p),2)&&k.paths.length===2&&(k.picked===undefined||k.paths.includes(k.picked));
  if(k.kind==='term')return termById.has(k.id)&&typeof k.meet==='boolean'&&cardModes.includes(k.mode)&&list(k.choices,x=>termById.has(x),4)&&
    (k.meet?!k.choices.length:new Set(k.choices).size===4&&k.choices.includes(k.id))&&(k.picked===undefined||k.choices.includes(k.picked))&&
    (k.result===undefined||['right','wrong','met'].includes(k.result))&&money(k.rp)&&[k.before,k.after].every(v=>v===undefined||int(v,100));
  return k.kind==='wild'&&here(k.id)&&typeof k.shiny==='boolean'&&typeof k.first==='boolean'&&typeof k.meet==='boolean'&&
    ['kanaToName','nameToKana','kanaToRomaji'].includes(k.mode)&&list(k.choices,here,4)&&new Set(k.choices).size===4&&k.choices.includes(k.id)&&
    list(k.misses,x=>k.choices.includes(x)&&x!==k.id,3)&&(k.result===undefined||['caught','fled','left'].includes(k.result))&&
    (k.quality===undefined||['nice','great','excellent'].includes(k.quality))&&money(k.rp)&&money(k.chest)&&flag(k.listen)&&flag(k.shield)&&flag(k.mastered)&&
    [k.before,k.after,k.candy,k.heart].every(v=>v===undefined||int(v,100))&&(k.unlocked===undefined||real(k.unlocked));
}
