import {type Config,type Offer,type Station,tokyoDay,requireOk} from './engine.ts';
import {type Word, preview, score} from './progression.ts';
import {norm} from './kana.ts';
export type Mode='kanaToName'|'nameToKana'|'kanaToRomaji';
export type Item=Config['quiz']['courses'][number]['items'][number];
export type Prompt={released?:bigint,variant?:string,id:string,mode:Mode,choices:string[],result?:boolean};
export type Round={rewarded?:boolean,debrief?:number,questions:Prompt[],at:number,paid:number,practice:boolean,preview:boolean};
export type Notebook={newLimit?:number,day:number,earned:number,introduced:number,words:Word[],pending?:Round};
export const notebook=():Notebook=>({day:-1,earned:0,introduced:0,words:[]});
export {tokyoDay};
export function setLimit(n:Notebook,value:number){
  requireOk(Number.isInteger(value)&&value>=3&&value<=20,'Choose 3–20 names');
  n.newLimit=value;
}
export function pauseDebrief(n:Notebook){
  if(n.pending?.debrief===undefined)return;
  if(n.pending.practice)delete n.pending;
  else delete n.pending.debrief;
}
export function weakSample(words:Word[],count:number,rand=Math.random){
  const pool=[...words],chosen:Word[]=[];
  while(pool.length&&chosen.length<count){
    const weights=pool.map(w=>1+(6-w.stage)**2+3*(3-w.wins.length));
    let draw=rand()*weights.reduce((a,b)=>a+b,0);
    const index=weights.findIndex(weight=>(draw-=weight)<0);
    chosen.push(pool.splice(index,1)[0]);
  }
  return chosen;
}
export function refresh(n:Notebook,sec:number){
  const day=tokyoDay(sec);
  if(day>n.day){n.day=day;n.earned=0;n.introduced=0}
}
export function items(c:Config,region=0){
  const all=c.quiz.courses.find(x=>x.id===c.quiz.activeCourse)!.items;
  const map=new Map(all.map(x=>[x.id,x]));
  return c.regions[region].dex.map(id=>map.get(id)!);
}
// Read-only visit counts. Merely checking the queue never previews an item or earns KP.
export function visit(c:Config,n:Notebook,sec:number,region=0){
  const roster=new Set(c.regions[region].dex);
  const local=n.words.filter(w=>w.course===c.quiz.activeCourse&&roster.has(w.item));
  const due=local.filter(w=>w.due<=sec).length;
  const introduced=tokyoDay(sec)>n.day?0:n.introduced;
  const fresh=Math.max(0,Math.min(roster.size-local.length,(n.newLimit??c.quiz.newItemsPerDay)-introduced));
  const future=local.filter(w=>w.due>sec).map(w=>w.due);
  const next=future.length?Math.min(...future):null;
  const pending=n.pending?'resume':due?'review':fresh?'new':'done';
  return {due,fresh,next,pending,caughtUp:due===0&&(!n.pending||n.pending.practice),seen:local.length};
}
const shuffle=<T>(xs:T[],rand:()=>number)=>{for(let i=xs.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];
}return xs};
export const answer=(i:Item,m:Mode)=>m==='kanaToName'?i.meaning:m==='nameToKana'?i.kana:i.romaji;
// Reading buttons have their own shuffle so drawing the extra choices never
// changes the sequence of scheduled directions or the seeded balance replay.
export function readingShuffle(id:string,sec:number){
  let seed=Math.floor(sec)>>>0;
  for(const ch of id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function begin(c:Config,n:Notebook,sec:number,region=0,practice?:Mode,rand=Math.random,extra?:'practice'|Offer){
  refresh(n,sec);
  const offer=typeof extra==='object'?extra:undefined;
  if(offer&&n.pending?.practice&&n.pending.debrief!==offer.id)delete n.pending;
  if(n.pending){if(offer)n.pending.debrief=offer.id;return n.pending}
  const limit=offer?Math.min(c.quiz.roundSize,offer.required-offer.correct):c.quiz.roundSize;
  const q=c.quiz,all=items(c,region),course=q.courses.find(x=>x.id===q.activeCourse)!;
  const local=n.words.filter(w=>w.course===course.id&&all.some(i=>i.id===w.item));
  const selected=local.filter(w=>w.due<=sec).sort((a,b)=>a.due-b.due||a.item.localeCompare(b.item)).slice(0,limit);
  let introduced=false;
  if(!practice&&(!offer||!selected.length))for(const item of all){
    if(n.introduced>=(n.newLimit??q.newItemsPerDay)||selected.length===limit)break;
    if(local.some(w=>w.item===item.id))continue;
    const w=preview(course.id,item.id,sec);n.words.push(w);selected.push(w);
    n.introduced++;introduced=true;
  }
  const earnedPractice=!!extra&&!selected.length&&!practice;
  const chosen=earnedPractice?weakSample(local,limit,rand):practice?shuffle([...all],rand).slice(0,q.roundSize).map(i=>preview(course.id,i.id,sec)):selected;
  if(!chosen.length)return;
  const questions=shuffle(chosen,rand).map(w=>{
    const i=all.find(x=>x.id===w.item)!,mode=practice??course.rotation[w.mode] as Mode;
    const distractors=shuffle(all.filter(x=>x.id!==w.item),rand).sort((a,b)=>
      Math.abs(a.kana.length-i.kana.length)-Math.abs(b.kana.length-i.kana.length));
    const order=mode==='kanaToRomaji'?readingShuffle(i.id,sec):rand;
    const choices=shuffle([i,...distractors.slice(0,q.choiceCount-1)].map(x=>answer(x,mode)),order);
    return {id:w.item,mode,choices};
  });
  n.pending={questions,at:0,paid:0,practice:!!practice||earnedPractice,preview:introduced,...(earnedPractice?{rewarded:true}:{}),...(offer?{debrief:offer.id}:{})};
  return n.pending;
}
// Persist the notebook and KP balance in the same save immediately after this call.
export function submit(c:Config,n:Notebook,sec:number,input:string,assisted=false,station?:Station){
  const r=n.pending;requireOk(r&&!r.preview,'Open a question');
  const p=r.questions[r.at];
  requireOk(p.result===undefined,'Answer already resolved');
  if(!norm(input)&&!assisted)return 0;
  refresh(n,sec);
  const course=c.quiz.courses.find(x=>x.id===c.quiz.activeCourse)!;
  const item=course.items.find(i=>i.id===p.id)!;
  const valid=[answer(item,p.mode),...p.mode==='kanaToRomaji'?item.aliases:[]].map(norm);
  const value=norm(input).replaceAll('’',"'");
  const clean=!assisted&&(valid.includes(value)||(p.mode==='kanaToRomaji'&&item.kana==='ニドラン♂'&&value==='nidoranosu'));
  if(r.practice&&!r.rewarded){p.result=clean;return 0}
  if(r.debrief!==undefined)requireOk(station?.receipt?.id===r.debrief,'Debrief is no longer active');
  const w=n.words.find(x=>x.course===course.id&&x.item===item.id)!;
  if(r.practice){
    if(!clean)w.due=Math.min(w.due,sec+c.quiz.review.retrySec);
  }else{
    w.mode=course.rotation.indexOf(p.mode);score(c,w,sec,clean);
  }
  p.result=clean;
  if(r.debrief!==undefined){
    p.released=clean?station!.release(r.debrief):0n;
    if(!station!.receipt)delete r.debrief;
    return 0;
  }
  const q=c.quiz,full=r.at===q.roundSize-1&&!r.questions.some(x=>x.released!==undefined);
  const paid=(clean?q.kpPerFirstTry:0)+(full?q.kpFullRound:0);
  n.earned+=paid;r.paid+=paid;return paid;
}
export function advance(n:Notebook){
  const r=n.pending;requireOk(r,'No round');
  if(r.preview){r.preview=false;return}
  requireOk(r.questions[r.at].result!==undefined,'Unresolved');
  if(++r.at===r.questions.length)delete n.pending;
}
