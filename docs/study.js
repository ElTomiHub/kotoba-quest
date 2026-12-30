import {                                    tokyoDay,requireOk} from './engine.js';
import {           preview, score, masteryPercent, reviewRecall} from './progression.js';
import {termById} from './cards.js';
import {norm} from './kana.js';
                                                                  
                                                                    
                                                                                                                                                                                     
                                                                                                                                                
                                                                                                                           
export const notebook=()         =>({day:-1,earned:0,introduced:0,words:[]});
export {tokyoDay};
                                                    
export function pauseDebrief(n         ){
  if(n.pending?.debrief===undefined)return;
  if(n.pending.practice)delete n.pending;
  else delete n.pending.debrief;
}
export function weakSample(words       ,count       ,rand=Math.random){
  const pool=[...words],chosen       =[];
  while(pool.length&&chosen.length<count){
    const weights=pool.map(w=>1+(6-w.stage)**2+3*Math.max(0,(w.course==='jpTCG'?4:3)-w.wins.length)+6*(4-(w.recall??4)));
    let draw=rand()*weights.reduce((a,b)=>a+b,0);
    const index=weights.findIndex(weight=>(draw-=weight)<0);
    chosen.push(pool.splice(index,1)[0]);
  }
  return chosen;
}
export function refresh(n         ,sec       ){
  const day=tokyoDay(sec);
  if(day>n.day){n.day=day;n.earned=0;n.introduced=0}
}
export function items(c       ,region=0){
  const all=c.quiz.courses.find(x=>x.id===c.quiz.activeCourse) .items;
  const map=new Map(all.map(x=>[x.id,x]));
  return c.regions[region].dex.map(id=>map.get(id) );
}
// Each first mastery frees one place permanently, including after a miss or Gold.
function places(c       ,n         ,local       ,region       ){
  const r=c.regions[region],learning=local.filter(w=>w.rank<2).length;
  return Math.max(0,Math.min(r.dex.length-local.length,c.quiz.initialNames+(n.carry?.[r.id]??0)-learning));
}
export function proposals(c       ,n         ,region=0){
  const r=c.regions[region],roster=new Set(r.dex);
  const local=n.words.filter(w=>w.course===c.quiz.activeCourse&&roster.has(w.item));
  const seen=new Set(local.map(w=>w.item));
  return r.dex.filter(id=>!seen.has(id)).slice(0,places(c,n,local,region));
}
// Field training revisits the chosen partner and the lowest live scores.
// Tie breaks vary so equally weak names get a turn.
function training(local       ,id       ,count       ,rand           ){
  const partner=local.find(w=>w.item===id);
  requireOk(partner&&partner.rank>=2,'Choose a mastered partner first');
  const others=shuffle(local.filter(w=>w!==partner),rand).sort((a,b)=>masteryPercent(a)-masteryPercent(b));
  return [partner,...others.slice(0,count-1)];
}
// Read-only visit counts. Merely checking the queue never previews an item or earns KP.
export function visit(c       ,n         ,sec       ,region=0){
  const roster=new Set(c.regions[region].dex);
  const local=n.words.filter(w=>w.course===c.quiz.activeCourse&&roster.has(w.item));
  const due=local.filter(w=>w.due<=sec).length;
  const fresh=places(c,n,local,region);
  const future=local.filter(w=>w.due>sec).map(w=>w.due);
  const next=future.length?Math.min(...future):null;
  const pending=n.pending?'resume':due?'review':fresh?'new':'done';
  return {due,fresh,next,pending,caughtUp:due===0&&(!n.pending||n.pending.practice),seen:local.length};
}
const shuffle=   (xs    ,rand           )=>{for(let i=xs.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];
}return xs};
export function answer(i     ,m     ){
  const t=termById.get(i.id);
  if(m==='kanaToName')return i.meaning;
  if(t)return m==='kanaToRomaji'?t.reading:t.written;
  return m==='nameToKana'?i.kana:i.romaji;
}
// Reading buttons have their own shuffle so drawing the extra choices never
// changes the sequence of scheduled directions or the seeded balance replay.
export function readingShuffle(id       ,sec       ){
  let seed=Math.floor(sec)>>>0;
  for(const ch of id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
// A shuffled deck lives only in memory. The pending prompt already stores
// its ID, so resuming it never redraws or writes a new notebook entry.
const guestDecks=new WeakMap                               ();
function guestName(n         ,region       ,ids         ,sec       ){
  let decks=guestDecks.get(n);
  if(!decks){decks=new Map();guestDecks.set(n,decks)}
  let deck=decks.get(region)?.filter(id=>ids.includes(id));
  if(!deck?.length)deck=shuffle([...ids],readingShuffle('guest'+region,sec));
  const id=deck.pop() ;decks.set(region,deck);return id;
}
export function begin(c       ,n         ,sec       ,region=0,practice      ,rand=Math.random,extra       ){
  refresh(n,sec);
  const offer=typeof extra==='object'&&'required' in extra?extra:undefined;
  const partner=typeof extra==='object'&&'partner' in extra?extra.partner:undefined;
  if(offer&&n.pending?.practice&&n.pending.debrief!==offer.id)delete n.pending;
  if(n.pending){if(offer)n.pending.debrief=offer.id;return n.pending}
  const remaining=offer?offer.required-offer.correct:Infinity;
  const limit=Math.min(c.quiz.roundSize,remaining);
  const q=c.quiz,all=items(c,region),course=q.courses.find(x=>x.id===q.activeCourse) ;
  const local=n.words.filter(w=>w.course===course.id&&all.some(i=>i.id===w.item));
  const unseen=all.filter(i=>!local.some(w=>w.item===i.id)).map(i=>i.id);
  // Start recovery with due reviews. If they would fill the whole offer,
  // leave its final share for a new name. The other reviews stay due.
  const reviewLimit=unseen.length&&remaining<=limit?limit-1:limit;
  const selected=local.filter(w=>w.due<=sec).sort((a,b)=>a.due-b.due||a.item.localeCompare(b.item)).slice(0,reviewLimit);
  const fresh=proposals(c,n,region);
  // Keep review answers out of new-name previews, even on a short round.
  const introduced=!practice&&!partner&&!selected.length&&fresh.length>0;
  if(introduced)for(const id of fresh.slice(0,limit)){
    const w=preview(course.id,id,sec);n.words.push(w);selected.push(w);n.introduced++;
  }
  const earnedPractice=!!extra&&!partner&&!selected.length&&!practice;
  const chosen=partner?training(local,partner,limit,rand):
    earnedPractice?weakSample(local,limit,rand):
    practice?shuffle([...local,...fresh.map(id=>preview(course.id,id,sec))],rand).slice(0,limit):selected;
  if(!chosen.length)return;
  if(practice&&course.id==='jpNames'&&fresh.length&&chosen.every(w=>!fresh.includes(w.item)))
    chosen[chosen.length-1]=preview(course.id,fresh[0],sec);
  const guests=(earnedPractice||!!practice)&&course.id==='jpNames'&&!fresh.length&&unseen.length>0;
  if(guests)chosen[chosen.length-1]=preview(course.id,guestName(n,region,unseen,sec),sec);
  const questions=shuffle(chosen,rand).map(w=>{
    const i=all.find(x=>x.id===w.item) ,mode=practice??course.rotation[w.mode]        ;
    const distractors=shuffle(all.filter(x=>x.id!==w.item),rand).sort((a,b)=>
      Math.abs(a.kana.length-i.kana.length)-Math.abs(b.kana.length-i.kana.length));
    const order=mode==='kanaToRomaji'?readingShuffle(i.id,sec):rand;
    const choices=shuffle([i,...distractors.slice(0,q.choiceCount-1)].map(x=>answer(x,mode)),order);
    return {id:w.item,mode,choices};
  });
  n.pending={questions,at:0,paid:0,practice:!!practice||!!partner||earnedPractice,preview:introduced||guests,...(partner?{partner}:{}),...(earnedPractice?{rewarded:true}:{}),...(offer?{debrief:offer.id}:{})};
  return n.pending;
}
// Persist the notebook and KP balance in the same save immediately after this call.
export function submit(c       ,n         ,sec       ,input       ,assisted=false,station         ){
  const r=n.pending;requireOk(r&&!r.preview,'Open a question');
  const p=r.questions[r.at];
  requireOk(p.result===undefined,'Answer already resolved');
  if(!norm(input)&&!assisted)return 0;
  refresh(n,sec);
  const course=c.quiz.courses.find(x=>x.id===c.quiz.activeCourse) ;
  const item=course.items.find(i=>i.id===p.id) ;
  if(!assisted&&p.choices.includes(input))p.picked=input;
  const valid=[answer(item,p.mode),...p.mode==='kanaToRomaji'?item.aliases:[]].map(norm);
  const value=norm(input).replaceAll('’',"'");
  const clean=!assisted&&(valid.includes(value)||(p.mode==='kanaToRomaji'&&item.kana==='ニドラン♂'&&value==='nidoranosu'));
  if(p.again||r.practice&&!r.rewarded&&!r.partner){p.result=clean;return 0}
  if(r.debrief!==undefined)requireOk(station?.receipt?.id===r.debrief,'Debrief is no longer active');
  const w=n.words.find(x=>x.course===course.id&&x.item===item.id);
  requireOk(w||r.practice&&!r.partner,'Unseen scheduled question');
  if(w)p.before=masteryPercent(w);
  // Guests earn the same first-try reward without a memory or due date.
  if(w&&r.practice){
    reviewRecall(w,clean);
    if(!clean&&!r.partner)w.due=Math.min(w.due,sec+c.quiz.review.retrySec);
  }else if(w){
    const learning=w.rank<2;
    const region=station?.meta.region??c.regions.findIndex(r=>r.dex.includes(w.item));
    const available=learning?proposals(c,n,region).length:0;
    w.mode=course.rotation.indexOf(p.mode);score(c,w,sec,clean);
    if(learning&&w.rank>=2){
      p.mastered=true;
      const unlocked=proposals(c,n,region)[available];
      if(unlocked)p.unlocked=unlocked;
    }
  }
  p.result=clean;
  if(r.partner)return 0;
  if(r.debrief!==undefined){
    p.released=clean?station .release(r.debrief):0n;
    if(!station .receipt)delete r.debrief;
    return 0;
  }
  const q=c.quiz,full=r.at===q.roundSize-1&&!r.questions.some(x=>x.released!==undefined);
  const paid=(clean?q.kpPerFirstTry:0)+(full?q.kpFullRound:0);
  n.earned+=paid;r.paid+=paid;return paid;
}
// Ask a missed word once more before the round ends. The second look is a
// lesson. It never pays, scores or moves a review.
export function askAgain(n         ,rand=Math.random){
  const r=n.pending,p=r?.questions[r.at];
  if(!r||!p||p.result!==false||p.again)return;
  r.questions.push({id:p.id,mode:p.mode,choices:shuffle([...p.choices],rand),again:true,...(p.variant?{variant:p.variant}:{})});
}
export function advance(n         ){
  const r=n.pending;requireOk(r,'No round');
  if(r.preview){r.preview=false;return}
  requireOk(r.questions[r.at].result!==undefined,'Unresolved');
  if(++r.at===r.questions.length)delete n.pending;
}
