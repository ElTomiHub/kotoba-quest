import {B,UNIT,released,type Offer,type Bonus,sites,type Site,config,requireOk} from './engine.ts';
import {KEY,unpack,elapse,commit,fresh,updateMastery,exportSave,inspectSave,restoreSave,type Game} from './save.ts';
import {rows as expected,ledger} from './ledger.ts';
import {answer,submit,advance,askAgain,items,visit,pauseDebrief,proposals,type Extra,type Mode,type Prompt} from './study.ts';
import {openRound,layout,drill,bank} from './presentation.ts';
import {cycle,cycleLabel,hireTimes,rowRate} from './cycles.ts';
import {mark,poke,pokeSources,installPack,spriteSource} from './marks.ts';
import {type Item} from './study.ts';
import {cardConfig,cardCourse,terms,termById,ruby,type Term} from './cards.ts';
import {startRun,walk as walkOn,answerWild,pickBerry,tapChest,pickPath,settled,today,trail,caughtIn,income,options,meetTerm,answerTerm,refreshGoals,RUN,SHINY_ODDS,SHINY_SURE,weights,type Path} from './trail.ts';
import {trailView} from './trailview.ts';
import {compare,type Tools} from './parts.ts';
import {TREAT_KP,TREAT_CANDY,applyCrew,assign,byPower,evolve,evolutions,family,readyToEvolve} from './bond.ts';
import {claim,claimable} from './goals.ts';
import {GYMS,TURN_MS,badgeId,bestTeam,gym,gymState,nextTurn,startBattle,swap,takeTurn,type Battle} from './gym.ts';
import {battleView,crewPicker,evolveView,growth,gymList,teamPicker,type Evo} from './gymview.ts';
import {goal} from './goal.ts';
import {play,wake,feelSettings,canBuzz,CATCH_MS} from './feel.ts';
import {labels,masteryPercent,bind,book,depart,permit,grantMenu} from './progression.ts';
const rows:typeof expected=[];
ledger(config(),'plain',true,rows);
const $=(id:string)=>document.getElementById(id)!;
const paths:Record<string,string>={
 audio:'M3 9h4l5-4v14l-5-4H3zM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14',
 save:'M5 3h11l4 4v14H4V3h1M8 3v6h8V3M8 21v-8h8v8',
 info:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 11v5M12 8v.4',
 settings:'M4 7h9m4 0h3M4 17h3m4 0h9M17 7a2 2 0 11-4 0 2 2 0 014 0M11 17a2 2 0 11-4 0 2 2 0 014 0',
 reading:'M4 6h16M4 12h16M4 18h8m3 0 2 2 4-5',
 gym:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z',
 trail:'M4 21c0-5 14-5 14-10S8 7 8 3M4 21h4M15 3l3 3-3 3',
 station:'M3 20h18M5 20V10l7-6 7 6v10M2 12l10-9 10 9M10 20v-6h4v6',
 study:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14',
 dex:'M4 5a2 2 0 012-2h14v18H6a2 2 0 01-2-2zM8 3v18M11 15c6 0 6-4 6-7-4 0-7 2-6 7z',
 atlas:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
 history:'M3 12a9 9 0 109-9 9 9 0 00-8 5M3 3v6h6M12 7v6l4 2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 118 0v3',
 done:'M4 12l5 5L20 6',next:'M8 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',
 time:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 6v6l4 2',
 leaf:'M5 19C-2 5 13 4 21 3c0 12-3 20-16 16ZM3 22l12-12',
 star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
 plus:'M12 5v14M5 12h14',up:'M4 17l6-6 4 4 7-9m-6 0h6v6',
};
const icon=(key:string)=>'<svg class="ico" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
const equipment=[
 '<g transform="rotate(-12 28 28)"><rect x="12" y="9" width="32" height="39" rx="4" fill="#fff5d0"/><rect x="12" y="6" width="32" height="37" rx="4" fill="#6fc69c"/><path d="M19 6v37M10 15h6m-6 9h6m-6 10h6"/><path fill="#fff0af" d="M26 29q-3-12 12-13 1 15-12 13Z"/><path d="M24 33l9-11"/></g>',
 '<path d="M17 17l4-7h14l4 7" fill="#f2a052"/><rect x="6" y="16" width="44" height="30" rx="6" fill="#ffc86a"/><circle cx="28" cy="31" r="12" fill="#fff3c0"/><circle cx="28" cy="31" r="8" fill="#487771"/><path d="M12 22h3m11 6 2-1" stroke="#fff9e2"/>',
 '<path d="M16 46H42M26 33l-4 13m8-13 6 13M9 13a19 19 0 1029 26z" fill="#92c8e5"/><path d="M22 25 35 13M33 6q12 0 14 12M33 1q16 0 19 17"/><circle cx="35" cy="13" r="4" fill="#f19c48"/>',
 '<rect x="15" y="20" width="26" height="15" rx="7" fill="#f49a6f"/><path d="M16 25H8V14M1 14h15M40 25h8V14m-8 0h15M20 35l-4 9M36 35l4 9"/><circle cx="28" cy="29" r="5" fill="#fff3c0"/>',
 '<path d="M5 24q6-16 25-16 14 0 21 14-7 14-22 14Q12 36 5 24Z" fill="#b4a8dc"/><path d="M6 23h44M8 23l-5-8v16zM20 35l3 8h11l3-8M29 9q-12 14 0 26M29 9q14 14 0 26" fill="#f8e4b7"/>'
];
const art=(i:number)=>'<div class="art a'+i+'"><svg viewBox="0 0 56 56" stroke="#25473d" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="none">'+equipment[i]+'</svg></div>';
const fmt=(n:bigint|number)=>n.toLocaleString('en-US');
function short(n:bigint){
  for(const [v,s] of [[1000000000000n,'T'],[1000000000n,'B'],[1000000n,'M'],[10000n,'K']] as const)
    if(n>=v)return (Number(n*100n/(s==='K'?1000n:v))/100).toLocaleString('en-US')+s;
  return fmt(n);
}
const elapsed=(seconds:number)=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,Math.floor(seconds)%60].map(x=>String(x).padStart(2,'0')).join(':');
const delay=(sec:number)=>sec>=86400?Math.ceil(sec/86400)+'d':sec>=3600?Math.ceil(sec/3600)+'h':sec>=60?Math.ceil(sec/60)+' min':Math.ceil(sec)+'s';
const btn=(key:string,label:string,disabled=false,classes='')=>'<button type="button" data-act="'+key+'" class="'+classes+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const bar=(n:number,d:number)=>'<progress value="'+Math.min(n,d)+'" max="'+d+'"></progress>';
const tabs=['Station','Study','Dex','Atlas','Trail','Gym'],order=[4,5,0,2,3],TRAIL=4,GYM=5,modes:Mode[]=['kanaToName','nameToKana','kanaToRomaji'];
const modeLabels=['Kana → English','English → Kana','Choose the romaji'];
// The game opens on a playable card. Add #station to the address to start at the station.
let tab=location.hash==='#station'?0:TRAIL,qty=1,overlay='',ledgerIndex=0,tipTimer=0,blocked='',selected='',savedAt=0,bg=document.hidden;
let g:Game;
try{const raw=localStorage.getItem(KEY);g=raw?unpack(raw):fresh();elapse(g,Date.now(),true);updateMastery(g)}
catch(e){blocked='Could not open the local save. '+String(e);g=fresh()}
const s=g.s,c=s.cfg,n=g.n,region=c.regions[s.meta.region],vocab=items(c,s.meta.region);
const word=(id:string)=>n.words.find(w=>w.item===id);
const now=()=>Math.floor(g.stamp/1000);
const tip=(msg:string)=>{$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(tipTimer);tipTimer=window.setTimeout(()=>$('toast').classList.remove('show'),3100)};
function save(){
  if(blocked)return;
  try{commit(g,localStorage);const times=JSON.stringify(hires);if(pref(hireKey)!==times)pref(hireKey,times);s.events.length=0;savedAt=g.stamp}
  catch(e){blocked='Saving paused. '+String(e);render()}
}
const prefKey='kotoba.quest.ui.';
function pref(key:string,val?:string){
  try{if(val!==undefined)localStorage.setItem(prefKey+key,val);return localStorage.getItem(prefKey+key)??''}catch{return ''}
}
const hireKey='hires.'+g.created+'.'+s.meta.region,hires=hireTimes(s,pref(hireKey));
const byId=(id:string)=>termById.get(id)??vocab.find(i=>i.id===id)!;
const cardRules=cardConfig(c);
let cardStudy=n.pending?termById.has(n.pending.questions[0].id):pref('course')==='cards';
const courseRules=()=>cardStudy?cardRules:c;
const summary=()=>visit(courseRules(),n,now(),s.meta.region);
const dueTotal=()=>visit(c,n,now(),s.meta.region).due+visit(cardRules,n,now(),s.meta.region).due;
let listening=pref('listen')==='on';
function japaneseVoice(){
  return window.speechSynthesis?.getVoices().find(v=>/^ja([-_]|$)/i.test(v.lang));
}
let soundOn=pref('sound')!=='off',buzzOn=pref('buzz')!=='off';
feelSettings(soundOn,buzzOn);
let justWon=false,entering=false,moving=false,shownAt=0,lastTouch=0,voiceTimer=0,primed=false;
const road=()=>g.trail??=trail();
// A battle or an evolution takes the whole screen over any tab.
let evo:Evo|undefined,fight:Battle|undefined,turns=0,turnAt=0,fuse=0,prize:string[]|undefined,crewRow=0,gymAt=0,picks:string[]=[];
let wordsOn=pref('terms')!=='off';
const anyName=new Map(c.quiz.courses.find(x=>x.id===c.quiz.activeCourse)!.items.map(i=>[i.id,i as Item]));
const find=(id:string)=>anyName.get(id)!;
const dexIds=vocab.map(i=>i.id),caughtHere=()=>caughtIn(road(),dexIds);
const gymOpen=(k:number)=>gymState(c,road(),s.meta.region,k,caughtHere());
const nextGym=()=>Array.from({length:GYMS},(_,k)=>k).find(k=>!gymOpen(k).won);
const walking=()=>tab===TRAIL&&!overlay&&!evo&&!fight;
function tend(){
  const t=road(),k=nextGym();
  refreshGoals(t,now(),dexIds.length-caughtHere(),k===undefined||gymOpen(k).open);
  if(tab===TRAIL)ready();
}
const canHear=()=>listening&&!!japaneseVoice();
// Walking reads one card at a time. Each is saved before it appears.
function ready(){
  const t=road();
  if(!t.run)startRun(c,n,t,now(),s.meta.region,Math.random,canHear(),wordsOn);
  return t;
}
const week=7*86400000;
const needsBackup=()=>Object.keys(g.trail?.caught??{}).length>=10&&Date.now()-Math.max(Number(pref('backupAt')),g.created)>week;
const tools=():Tools=>({btn,icon,short,voice:canHear(),backup:needsBackup(),now:now(),prize});
// Count only attentive time: a card left open adds at most twenty seconds.
function touchTrail(){
  const time=Date.now();
  if(lastTouch)today(road(),now()).sec+=Math.min(20,Math.max(0,Math.round((time-lastTouch)/1000)));
  lastTouch=time;
}
function firstTap(){
  wake();
  if(primed)return;
  primed=true;
  void navigator.storage?.persist?.().catch(()=>false);
  // Some phones only allow speech that begins with a tap. A silent word unlocks it.
  if(soundOn&&japaneseVoice())try{const u=new SpeechSynthesisUtterance('あ');u.volume=0;speechSynthesis.speak(u)}catch{}
}
function preload(){
  const card=g.trail?.run?.card;if(card?.kind!=='wild'||card.result)return;
  const img=new Image();img.crossOrigin='anonymous';img.src=pokeSources(card.id,card.shiny,true)[0];
}
function speaker(id:string){
  return btn('speak-'+id,icon('audio')+'<span class="sr">Play Japanese pronunciation</span>',false,'speaker');
}
function fallbackSpeech(){
  const backup=document.querySelector<HTMLElement>('.listenBackup');
  if(backup)backup.hidden=false;
  tip('No Japanese voice available. Install a Japanese voice on this device.');
}
function say(id:string){
  const voice=japaneseVoice(),item=byId(id);
  if(!voice||!window.SpeechSynthesisUtterance){fallbackSpeech();return}
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(item.kana.replace('♀','メス').replace('♂','オス'));
    u.voice=voice;u.lang='ja-JP';u.rate=0.85;
    u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fallbackSpeech()};
    speechSynthesis.speak(u);
  }catch{fallbackSpeech()}
}
function coursePicker(){
  return '<div class="coursePicker"><label for="course">Course</label><select id="course" '+(n.pending?'disabled':'')+'>'+
    '<option value="names">Pokémon names</option><option value="cards" '+(cardStudy?'selected':'')+'>'+cardCourse.label+'</option></select></div>'+
    (n.pending?'<p>Finish your current round to switch courses.</p>':'');
}
function cardFace(t:Term){
  return '<article class="vocabulary studyName termFace"><div class="identity"><div><h2>'+ruby(t)+'</h2><b>'+t.meaning+' · '+t.romaji+'</b></div>'+speaker(t.id)+'</div>'+
    '<details class="origin"><summary>'+icon('study')+'Example · '+t.category+icon('next')+'</summary><p class="sentence">'+t.example.replace(t.written,ruby(t))+'</p>'+
    '<p class="credit"><a href="'+t.source+'" target="_blank" rel="noopener">Official Japanese rules ↗</a></p></details></article>';
}
function cardPrompt(q:Prompt,t:Term,foot:string){
  const gap=q.mode==='cloze',reading=q.mode==='kanaToRomaji',meaning=q.mode==='kanaToName';
  const cue=gap?'Fill the gap · '+t.meaning:reading?'Choose the reading':meaning?'Choose the meaning':'Choose the written term';
  const content=gap?t.pattern.replace('[]','<span class="gap">＿</span>'):meaning?ruby(t):reading?t.written:t.meaning;
  const v=layout(q,0);
  return '<div class="quizScreen promptScreen termScreen"><article class="lesson question" data-variant="'+v+'"><p>'+cue+'</p>'+
    (['definition','term','sentence','pronunciation'].includes(v)?'<small>'+t.category+'</small>':'')+
    '<h1 class="'+(gap?'sentence':'termText')+'">'+content+'</h1></article>'+
    '<div class="choices">'+q.choices.map((x,i)=>{
      const opt=!reading&&!meaning?terms.find(y=>y.written===x):undefined;
      return btn('answer-'+i,opt?ruby(opt):safeText(x),false,'option');
    }).join('')+'</div>'+foot+'</div>';
}
function cardDex(){
  const stats=updateMastery(g),learned=terms.filter(t=>word(t.id));
  return '<article class="lesson"><h3>Card terms · '+learned.length+' / '+terms.length+'</h3>'+bar(stats.count,terms.length)+
    '<p>'+stats.count+' mastered · +'+stats.cards/100+'% RP, capped at 5% after Pokémon mastery.</p>'+
    '<p>Combined study bonus · +'+stats.combined/100+'% RP (max 26%)</p></article>'+
    (learned.length?learned.map(t=>'<article class="row termEntry"><div class="section"><h2>'+ruby(t)+'</h2>'+speaker(t.id)+'</div>'+
      '<b>'+t.meaning+' · '+t.romaji+'</b><p>'+t.category+' · '+labels[word(t.id)!.rank]+'</p>'+
      '<p class="sentence">'+t.example.replace(t.written,ruby(t))+'</p><a href="'+t.source+'" target="_blank" rel="noopener">Official rules ↗</a></article>').join(''):
      '<p>Choose Pokémon TCG under Study to start collecting terms.</p>');
}

const dueText=(count:number)=>count+(count===1?' word due':' words due');
const timer=(sec:number)=>Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
let welcome:Game['recent'],expanded=false,welcomeTimer=0,quiet=pref('welcome')==='off';
let roundSummary='',panel='review',collection='dex',part:ReturnType<typeof drill>,lastVariant=pref('last');
let help=false;
const safeText=(t:string)=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const closeBtn=(a:string,name:string)=>btn(a,icon('close')+'<span class="sr">'+name+'</span>',false,'plain');
function showReturn(){
  const back=g.recent;delete g.recent;
  if(!back||quiet||back.duration<60000)return;
  welcome=back;expanded=false;clearTimeout(welcomeTimer);
  welcomeTimer=window.setTimeout(()=>{if(!expanded){welcome=undefined;if(!blocked)updateFragment($('homecoming'),'')}},5000);
}
function arrival(){
  if(!welcome||tab===TRAIL||evo||fight)return '';
  const w=welcome;
  return '<section class="arrival">'+btn('arrival',icon('leaf')+'Welcome back · +'+fmt(w.rp/UNIT)+' RP'+icon('next'),false,'arrivalMain')+
    (expanded?'<div class="trip"><p>'+delay(w.duration/1000)+' away · +'+fmt(w.pd)+' PD · '+dueText(summary().due)+'</p>'+closeBtn('dismissWelcome','Dismiss welcome')+'</div>':'')+'</section>';
}
const hasOffer=()=>s.receipt;
const receiptKey=()=>g.created+'-'+s.receipt?.id;
function recoveryLine(o:Offer){
  const remaining=o.amount-released(o);
  return '<span class="recoverLabel">Recover '+(remaining<UNIT?'&lt;1':short(remaining/UNIT))+' RP · '+o.correct+' of '+o.required+
    '<span class="segments" aria-hidden="true">'+Array.from({length:o.required},(_,i)=>'<i class="'+(i<o.correct?'on':'')+'"></i>').join('')+'</span></span>';
}
function debrief(){
  const o=hasOffer();
  if(!o||tab===TRAIL||evo||fight||pref('dismiss.'+receiptKey())||tab===1&&(panel==='offers'||panel==='review'&&n.pending||part))return '';
  return '<div class="floatOffer">'+btn('viewOffer',icon('star')+'<span>Return chest · '+(o.required-o.correct)+' clean '+(o.required-o.correct===1?'catch':'catches')+' to open</span>'+icon('next'),false,'chipAction')+closeBtn('dismiss','Hide the return chest')+'</div>';
}
function recoveryHeader(){
  return n.pending?.debrief&&s.receipt?'<div class="recoverHead">'+recoveryLine(s.receipt)+btn('pause','Stop',false,'plain')+'</div>':'';
}
function clockText(){
  const survey=s.survey,period=s.pdIn.clock<B(survey.clock.introTicks)?survey.managedSecondsPerPD:survey.clock.steadySec;
  return 'Next PD in '+timer(Math.max(0,Math.ceil(period-s.tickMs/1000)));
}
function wallet(){
  return [['rp','leaf',s.rp],['pd','atlas',s.pd],['kp','star',s.kp]].map(([k,ic,v])=>
    '<div class="resource '+k+'" title="'+fmt(v as bigint)+' '+String(k).toUpperCase()+'">'+icon(String(ic))+
    '<b>'+short(v as bigint)+'</b><small>'+String(k).toUpperCase()+'</small></div>').join('');
}
function hero(){
  return '<div class="land"><div class="scene"><div class="eyebrow">Region '+String(s.meta.region+1).padStart(2,'0')+' <span>·</span> Day <span id="day"></span></div><h1>'+region.label+'</h1><div id="walkers" aria-hidden="true"></div></div></div>'+
    '<div class="stats"><strong>'+icon('up')+'<span id="rate">'+rateText()+'</span></strong>'+
    btn('info',icon('time')+'<span id="clock">'+clockText()+'</span>'+icon('info'),false,'plain clock')+'</div>'+
    '<div id="clockHelp" class="explain" role="tooltip" hidden></div>';
}
// The latest arrivals and one shiny keep the cabin company.
function walkers(){
  const t=g.trail;if(!t)return '';
  const here=Object.keys(t.caught).filter(id=>vocab.some(i=>i.id===id)),sparkly=t.shiny.filter(id=>here.includes(id)).at(-1);
  const recent=[...new Set([...(t.run?.haul??[]).map(h=>h.id).reverse(),...here.reverse()])].filter(id=>id!==sparkly&&here.includes(id));
  return [...sparkly?[sparkly]:[],...recent].slice(0,4).map((id,i)=>poke(byId(id) as Item,{shiny:t.shiny.includes(id),classes:'walker w'+i})).join('');
}
function rateText(){
  const rate=s.automated*(s.focusUntil>s.now?B(c.bonuses.focus.multiplier):1n);
  return rate<10000n*UNIT?cycleLabel(rate).slice(1)+'/s':short(rate/UNIT)+' RP/s';
}
function partner(compact=false){
  const eligible=vocab.find(i=>(word(i.id)?.rank??0)>=2);
  if(!eligible)return compact?'':'<p class="partnerHelp">Master your first name to choose a field partner for short training rounds.</p>';
  const details='Practice your partner’s name and up to two you find hardest. For Mastered and Gold names, a hit restores 25 points and a miss costs 25. No KP or review changes.';
  if(!g.partner)return btn('showPartner',icon('star')+'<span><b>Choose a field partner</b><small>Train together on your weakest names</small></span>'+icon('next'),false,'partner');
  const item=byId(g.partner),pct=masteryPercent(word(item.id)!);
  return '<section class="buddy">'+
    btn('showPartner',mark(item,'front')+'<span><small>Field partner · '+pct+'%</small><b>'+item.meaning+'</b></span>'+icon('next'),false,'partner')+
    (compact?'':'<p>'+details+'</p>')+
    (n.pending?btn('summary','Resume round',false,'soft'):btn('train','Train together',false,'soft'))+'</section>';
}
function meter(id:string,before?:number){
  const w=word(id)!,pct=masteryPercent(w);
  const target=termById.has(id)?4:c.mastery.masteredStage;
  const steps=w.rank<2?'<p>Stage '+Math.min(w.stage,target)+' / '+target+' · '+w.wins.length+' / '+(termById.has(id)?4:3)+' question types correct</p>':'';
  return '<div class="mastery"><div><b>'+labels[w.rank]+'</b><span>Mastery '+(before!==undefined&&before!==pct?before+'% → ':'')+pct+'%</span></div>'+bar(pct,100)+steps+'</div>';
}
function progressNote(q:Prompt){
  if(q.before===undefined)return '';
  if(termById.has(q.id))return meter(q.id,q.before)+(q.unlocked?'<p>Term unlocked · '+termById.get(q.unlocked)!.written+'</p>':'');
  const prize=q.unlocked?'<div class="unlock">'+mark(byId(q.unlocked),'front')+'<div><b>'+byId(q.unlocked).meaning+' unlocked</b><p>Ready in Study after this round</p></div></div>':'';
  return meter(q.id,q.before)+prize+(q.mastered&&!g.partner?'<p>Choose '+byId(q.id).meaning+' as a field partner in the Dex.</p>':'');
}
function learningPath(){
  if(cardStudy){
    const next=proposals(cardRules,n,s.meta.region),stats=updateMastery(g);
    return '<div class="learningPath"><div><b>'+(next.length?'Next term · '+termById.get(next[0])!.written:'Card mastery · '+stats.count+' / '+terms.length)+'</b><p>Complete all four question types in reviews. Card mastery adds up to 5% after Pokémon mastery. Combined cap 26%.</p></div></div>';
  }
  const next=proposals(c,n,s.meta.region),seen=vocab.filter(i=>word(i.id)).length;
  if(!next.length&&seen===vocab.length)return '<p class="partnerHelp">Every name in this region is in your notebook.</p>';
  const entry=next.length?byId(next[0]):undefined;
  return '<div class="learningPath">'+(entry?mark(entry,'front'):icon('study'))+'<div><b>'+
    (entry?'Next up · '+entry.meaning:'Unlock the next name')+'</b><p>'+
    (seen?'Reach stage 3 and get all three question types right in reviews. Each first mastery unlocks a name.':'Start with '+c.quiz.initialNames+' names. Each first mastery unlocks another.')+
    ' No daily limit.</p></div></div>';
}
function inlineQueue(){
  return btn(n.pending?'summary':'tab-4',icon(n.pending?'study':'trail')+'<span><b id="queueText"></b><small id="queueSub"></small></span>'+icon('next'),false,'inlineQueue');
}
function station(){
  return '<div class="section"><h2>Field survey</h2><div class="seg">'+[1,5,0].map(q=>btn('qty-'+q,q?'×'+q:'Max')).join('')+'</div></div>'+
    '<div id="rows">'+s.count.map((_,i)=>row(i)).join('')+'</div><div class="section boosts"><h2>Boosts</h2><small>Spend KP from the Trail</small></div><div id="offers">'+offers()+'</div>';
}
function decorate(){
  const buttons=[...document.querySelectorAll<HTMLButtonElement>('#rows button:not(:disabled):not([aria-disabled=true])')];
  const priority=buttons.find(b=>b.dataset.act?.startsWith('hire'))??buttons.find(b=>/^(start|buy)/.test(b.dataset.act!));
  for(const b of document.querySelectorAll('#rows button'))b.classList.toggle('afford',b===priority);
}
// Keep the element (including its text node) under the user's finger or keyboard.
function label(el:Element,value:string){
  if(el.textContent===value)return;
  if(el.childNodes.length===1&&el.firstChild?.nodeType===Node.TEXT_NODE)el.firstChild.nodeValue=value;
  else el.textContent=value;
}
function unavailable(b:HTMLButtonElement,off:boolean){
  // Native disabled blurs a focused control. While focused, expose its state
  // to assistive technology and guard activation. Restore native on blur.
  if(off&&b===document.activeElement){
    if(!b.hasAttribute('aria-disabled'))b.setAttribute('aria-disabled','true');
  }else{
    if(b.disabled!==off)b.disabled=off;
    b.removeAttribute('aria-disabled');
  }
}
document.addEventListener('focusout',ev=>{
  const b=ev.target;
  if(b instanceof HTMLButtonElement&&b.getAttribute('aria-disabled')==='true'){
    b.disabled=true;b.removeAttribute('aria-disabled');
  }
});
const control=(key:string)=>document.querySelector<HTMLButtonElement>('[data-act="'+key+'"]')!;
function setBar(p:HTMLProgressElement,value:number,max:number){
  if(p.max!==max)p.max=max;
  if(p.value!==value)p.value=value;
}
const partList=()=>bank(vocab.filter(x=>word(x.id)));
function origin(item:Item){
  const o=item.origin;if(!o?.note)return '';
  return '<details class="origin"><summary>'+icon('study')+'Name origin'+icon('next')+'</summary><p>'+safeText(o.note)+'</p>'+
    o.parts.map(p=>'<div class="piece"><b lang="ja">'+p.jp+'</b>'+(p.reading===p.jp?'':'<span lang="ja">'+p.reading+'</span>')+'<span>'+p.en+'</span></div>').join('')+
    '<p class="credit">Adapted from <a href="'+o.source+'" target="_blank" rel="noopener noreferrer">Bulbapedia contributors</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/2.5/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 2.5</a></p></details>';
}
function vocabulary(item:Item){
  return '<article class="row vocabulary"><div class="line">'+mark(item,'front')+'<div class="grow"><h2 lang="ja">'+item.kana+'</h2>'+
    '<b>'+item.meaning+' · '+item.romaji+'</b></div></div><p>'+item.hint+'</p>'+origin(item)+'</article>';
}
function subnav(keys:string[],labels:string[],selected:string,action:string){
  return '<div class="subnav">'+keys.map((k,i)=>btn(action+'-'+k,labels[i],false,k===selected?'sel':'')).join('')+'</div>';
}
// All quiz phases share one viewport, one header and the same thumb area.
function quizCard(item:Item){
  const term=termById.get(item.id);if(term)return cardFace(term);
  const more=origin(item).replace('</summary>','</summary><p class="hint">'+safeText(item.hint)+'</p>');
  return '<article class="vocabulary studyName"><div class="identity">'+mark(item,'front')+
    '<div><h2 lang="ja">'+item.kana+'</h2><b>'+item.meaning+' · '+item.romaji+'</b></div>'+speaker(item.id)+'</div>'+
    (more||'<details class="origin"><summary>Reading tip'+icon('next')+'</summary><p>'+safeText(item.hint)+'</p></details>')+'</article>';
}
function practiceParts(){
  if(!part)return '';
  const {target,reverse,options,picked}=part,answered=picked>=0;
  return '<div class="quizScreen partsScreen">'+(answered?
    '<div class="answerBody">'+feedback(options[picked]===target)+'<article class="row"><h2 lang="ja">'+target.jp+'</h2><p>'+target.reading+' · '+target.en+'</p></article></div>'+
    '<div class="actionDock">'+btn('partNext','Next part '+icon('next'),false,'wide')+'</div>':
    '<article class="lesson question"><div class="eyebrow">'+(reverse?'Which part fits?':'What does this part mean?')+'</div>'+
    (reverse?'<h1>'+target.en+'</h1>':'<h1 lang="ja">'+target.jp+'</h1>')+'</article>'+
    '<div class="choices">'+options.map((p,i)=>btn('partAnswer-'+i,reverse?'<span lang="ja">'+p.jp+'</span>':p.en,false,'option')).join('')+'</div>')+
    '<div class="quizFoot">'+btn('leavePart','Exit practice',false,'plain')+'</div></div>';
}
function feedback(right:boolean){
  return '<div role="status" class="result '+(right?'right':'wrong')+'">'+(right?'✓ Correct':'✕ Not this time')+'</div>';
}
// Put the picked answer beside the right one. The marked characters are the lesson.
function slip(q:Prompt){
  if(q.result!==false||q.picked===undefined)return '';
  const term=termById.get(q.id),find=(x:{id:string})=>answer(x as Item,q.mode)===q.picked;
  if(term){
    const other=terms.find(t=>find(t));
    return other?'<p class="slip">You picked <b lang="ja">'+other.written+'</b> · '+other.reading+' · '+other.meaning+'</p>':'';
  }
  const other=vocab.find(find);
  return other?compare(other,byId(q.id) as Item):'';
}
function quizHeading(){
  const r=n.pending;
  if(part||!r)return '<strong>Word parts</strong><small>Free practice</small>';
  const guest=r.preview&&r.practice,paid=r.questions[r.at].released!==undefined;
  const title=r.questions[r.at].again?'Once more':guest?'Guest Pokémon':r.preview?(cardStudy?'Card terms':'Meet the names'):r.debrief||paid?'Debrief':r.partner?'Partner training':r.practice?'Practice':'Review';
  const count=r.questions.length;
  return '<div><strong>'+title+'</strong><small>'+(r.preview?(guest?'1 new':count+(cardStudy?(count===1?' term':' terms'):(count===1?' name':' names'))):(r.at+1)+' / '+count)+'</small></div>'+bar(r.preview?0:r.at+1,count);
}
// Keep small kana with the syllable before them when a long choice wraps.
function kanaChoice(x:string){
  const split=x.length<4?x.length:/[ァィゥェォュャョー]/.test(x[2])?3:2;
  return '<span lang="ja"><span>'+x.slice(0,split)+'</span><span>'+x.slice(split)+'</span></span>';
}
function session(){
  const r=n.pending!,q=r.questions[r.at],item=byId(q.id);
  const recovering=!!r.debrief||q.released!==undefined;
  const leave=r.practice&&!recovering?btn('leave','Leave practice',false,'plain'):s.receipt&&!recovering?btn('panel-offers','Debrief available',false,'plain'):'';
  const foot='<div class="quizFoot">'+(r.debrief?recoveryHeader():leave||'<span>+'+r.paid+' KP this round</span>')+'</div>';
  if(r.preview){
    const cards=r.practice?r.questions.filter(p=>!word(p.id)):r.questions;
    return '<div class="quizScreen previewScreen"><div class="previewCards count'+cards.length+'">'+
      cards.map(p=>quizCard(byId(p.id))).join('')+'</div>'+
      (r.practice?'<p class="guestNote">Meet this guest for one round. Your review schedule stays the same.</p>':'')+
      '<div class="actionDock">'+btn('continue','Ready to review '+icon('next'),false,'wide')+'</div>'+foot+'</div>';
  }
  if(q.result!==undefined){
    const reward=q.released===undefined?'':'<p class="earnedRP">'+(q.result?'+'+cycleLabel(q.released).slice(1)+' recovered'+(s.receipt?'':' · Complete'):'No RP this time · Your progress is safe')+'</p>';
    const info=!word(item.id)?'<p>Guest Pokémon · No review scheduled</p>':r.practice?'':'<p>Next review in '+delay(Math.max(0,word(item.id)!.due-now()))+'</p>';
    return '<div class="quizScreen feedbackScreen"><div class="answerBody">'+feedback(q.result)+slip(q)+(q.picked!==undefined&&q.result===false&&!termById.has(item.id)?'':quizCard(item))+(q.again?'':reward+progressNote(q)+info)+(q.result===false&&!q.again?'<p>You will see it once more this round.</p>':'')+'</div>'+
      '<div class="actionDock">'+btn('continue',(r.debrief?'Continue Debrief':r.at+1===r.questions.length?'Finish round':'Next')+' '+icon('next'),false,'wide')+'</div>'+foot+'</div>';
  }
  const term=termById.get(item.id);
  if(term)return cardPrompt(q,term,'<div class="quizFoot">'+btn('hint','Show answer',false,'plain')+(r.debrief?btn('pause','Stop Debrief',false,'plain'):leave)+'</div>');
  const variant=layout(q,word(q.id)?.stage??0),hear=variant==='listenMark'||variant==='listenKana';
  const canListen=hear&&listening&&!!japaneseVoice();
  const backup=variant==='listenMark'?'<h1 lang="ja">'+item.kana+'</h1>':'<h1>'+item.meaning+'</h1>';
  const prompt=hear?'<div class="listenBackup" '+(canListen?'hidden':'')+'>'+backup+'</div>':variant==='mark'||variant==='recall'?mark(item,'art',true):variant==='both'?mark(item,'art',true)+'<h1>'+item.meaning+'</h1>':
    variant==='english'?'<h1>'+item.meaning+'</h1>':'<h1 lang="ja" class="'+(variant==='spaced'?'spaced':'')+'">'+item.kana+'</h1>';
  const cue=canListen?(variant==='listenMark'?'Listen and choose the Pokémon':'Listen and choose the kana'):variant==='chooseMark'||variant==='listenMark'?'Choose the Pokémon':q.mode==='kanaToRomaji'?'Choose the romaji reading':q.mode==='nameToKana'?'Choose the kana':'Choose the English name';
  return '<div class="quizScreen promptScreen"><article class="lesson question" data-variant="'+variant+'"><p>'+cue+'</p>'+prompt+(q.mode==='kanaToRomaji'?'':speaker(item.id))+'</article>'+
    '<div class="choices">'+q.choices.map((x,j)=>{
      const opt=vocab.find(i=>answer(i,q.mode)===x)!;
      const option=variant==='chooseMark'||variant==='listenMark'?mark(opt,'art',true):q.mode==='nameToKana'?kanaChoice(x):x;
      return btn('answer-'+j,option,false,'option');
    }).join('')+'</div><div class="quizFoot">'+btn('hint','Show answer',false,'plain')+
    (r.debrief?btn('pause','Stop Debrief',false,'plain'):leave||'<span>+'+r.paid+' KP this round</span>')+'</div></div>';
}
function study(){
  if(panel==='review'&&n.pending)return session();
  if(part)return practiceParts();
  const v=summary(),nav='<div class="section"><h2>Practice room</h2><b class="earn" id="today"></b></div>'+
    coursePicker()+subnav(['review','practice','offers'],['Review','Practice','Offers'],panel==='break'?'review':panel,'panel')+
    '<p class="earn studyStatus" role="status">'+roundSummary+'</p>';
  if(panel==='offers')return nav+'<div id="offers">'+notice()+offers()+'</div>';
  const extra=btn('extra','Practice round · Earn KP',true,'wide')+(cardStudy?'<p class="extraHint">Practice card terms already in your notebook.</p>':
    '<p class="extraHint">Review weaker names and meet a guest Pokémon. A miss on a studied name can bring a review forward.</p>');
  if(panel==='practice'&&cardStudy)return nav+extra+'<p>Free drills · No KP or review changes</p>'+['Written → meaning','Meaning → written','Written → reading','Fill the gap'].map((v,i)=>btn('practice-'+i,v,!!n.pending,'mode')).join('')+btn('panel-review','Resume your unfinished round',!n.pending,'wide');
  if(panel==='practice')return nav+extra+partner()+'<p>Free drills · No KP or review changes</p>'+
    modes.map((m,i)=>btn('practice-'+i,icon(i===0?'study':i===1?'dex':'reading')+modeLabels[i]+icon('next'),!!n.pending,'mode')).join('')+
    btn('parts',icon('leaf')+'Word parts'+icon('next'),partList().length<2,'mode')+
    '<p class="partHint">'+(partList().length<2?'Meet names to collect at least two parts.':'Practice the parts of names in your Dex.')+'</p>'+
    btn('panel-review','Resume your unfinished round',!n.pending,'wide');
  return nav+'<article class="lesson reviewCard"><div class="eyebrow">'+(cardStudy?'Card terms':region.label)+' · '+v.seen+' / '+(cardStudy?terms.length:vocab.length)+' seen</div><h2 id="dueTitle"></h2>'+
    '<p id="nextReview"></p><div class="quiet" id="studyQueue"></div>'+learningPath()+
    btn('begin','Review now',true,'wide')+extra+'</article>'+
    btn('panel-practice',icon('study')+'Free practice'+icon('next'),false,'mode')+
    btn('panel-offers',icon('star')+'<span>Debrief</span>'+icon('next'),true,'mode purple');
}
function refreshStudy(){
  if(!$('today'))return;
  label($('today'),n.earned+' KP today');
  if(panel==='offers'){refreshOffers();return}
  const v=summary(),noun=cardStudy?'term':'name';
  unavailable(control('extra'),!!(v.due||v.fresh||!v.seen||n.pending));
  if(panel==='practice')return;
  label($('dueTitle'),dueText(v.due));
  label($('nextReview'),v.next!==null?'Next '+(v.due?'batch':'review')+' in '+delay(v.next-now()):v.due?'Ready to review':'Start a round to schedule reviews');
  label($('studyQueue'),(v.fresh?v.fresh+' new '+(v.fresh===1?noun:noun+'s')+' · about '+v.fresh*10+' s':'')+(!v.due?(v.fresh?' · All caught up on reviews':'All caught up'):''));
  const b=control('begin'),offer=document.querySelector<HTMLButtonElement>('.mode.purple')!;
  label(b,n.pending?'Resume round':v.due?'Review now':v.fresh===1?'Learn new '+noun:v.fresh?'Learn new '+noun+'s':'All reviews complete');
  unavailable(b,!n.pending&&!v.due&&!v.fresh);
  label(offer.querySelector('span')!,s.receipt?'Debrief available':'No Debrief available');
  unavailable(offer,!s.receipt);
}
function buyCount(i:number){
  const room=c.economy.maxUnitsPerRow-s.count[i];
  if(qty)return Math.min(room,qty);
  let q=room;
  while(q&&s.cost(i,q)>s.rp)q--;
  return Math.max(Math.min(room,1),q);
}
function row(i:number){
  const item=s.survey.generators[i],manager='Hire manager · '+short(B(item.managerRP))+' RP'+(item.managerPD?' + '+item.managerPD+' PD':'');
  return '<article data-row="'+i+'" class="row generator g'+i+'"><div class="line">'+btn('crew-'+i,art(i)+'<span class="worker"></span><b></b><span class="sr">Choose a Pokémon to work here</span>',true,'level')+'<div class="grow"><h3>'+item.label+'</h3><p></p></div>'+
    btn('buy-'+i,'<span></span><small></small>',true,'purchase')+'</div>'+
    '<div class="track">'+btn('launch-'+i,'<span class="fill"></span><span class="yield"></span><b class="tap">Tap</b><span class="seconds"></span>',true,'cycle'+(item.cycleSec<5?' fast':''))+'</div>'+
    '<div class="milestone">'+bar(0,1)+'<small></small></div>'+btn('hire-'+i,manager,true,'wide soft hire')+'</article>';
}
function guide(){
  return '<div class="guide">'+icon('bolt')+'<div class="grow"><b></b><p></p>'+bar(0,100)+'</div></div>';
}
function refreshStation(){
  const v=summary(),q=$('queueText'),resume=!!n.pending;
  const words=dueTotal();
  label(q,resume?'Resume round':words?words+(words===1?' word is':' words are')+' waiting on the Trail':'Walk the Trail');
  label($('queueSub'),resume?'Continue in the practice room':words?'Catch them before you forget':v.next?'Next review in '+delay(v.next-now()):'New Pokémon are out there');
  const guide=document.querySelector('.guide')!;
  const target=goal(s,short,g.atlas,now(),n.words);
  label(guide.querySelector('b')!,target.title);label(guide.querySelector('p')!,target.text);
  setBar(guide.querySelector('progress')!,Math.round(target.part*100),100);
  for(const size of [1,5,0])control('qty-'+size).classList.toggle('sel',size===qty);
  const list=$('rows');
  for(let i=0;i<s.count.length;i++){
    const node=list.children[i],item=s.survey.generators[i],count=s.count[i],owned=count>0,hired=s.managed[i],m=s.manual[i];
    const locked=i>0&&(!s.managed[i-1]||s.count[i-1]<c.economy.previousRowManagedUnits);
    node.classList.toggle('locked',locked);
    const badge=node.querySelector('.level b')!;
    label(badge,String(count));badge.setAttribute('aria-label',count+' units owned');
    label(node.querySelector('.grow p')!,locked?'Manage '+c.economy.previousRowManagedUnits+' '+s.survey.generators[i-1].label.toLowerCase()+'s':
      hired?cycleLabel(rowRate(s,i)).slice(1)+'/s'+(s.crew[i]?' · +'+s.crew[i]/100+'%':' · Managed'):m?'Surveying':owned?'Manual survey':'Manual · '+item.cycleSec+'s');
    const buy=node.querySelector<HTMLButtonElement>('.purchase')!,first=!owned&&i===0,units=first?1:buyCount(i),price=units?s.cost(i,units):0n;
    const key=first?'start':'buy-'+i;
    if(buy.dataset.act!==key)buy.dataset.act=key;
    label(buy.querySelector('span')!,locked?'Locked':first?'Start survey':!units?'Max':(owned?'+ ':'Buy ')+units);
    label(buy.querySelector('small')!,units?short(price)+' RP':'Owned');
    unavailable(buy,locked||!units||!s.can(price));
    const post=node.querySelector<HTMLButtonElement>('.level')!,worker=g.trail?.crew[i];
    unavailable(post,!hired||!Object.keys(g.trail?.caught??{}).length);
    updateFragment(post.querySelector('.worker')!,worker?poke(find(worker),{shiny:road().shiny.includes(worker),moving:false,classes:'tiny'}):hired?'<i>+</i>':'');
    const hire=node.querySelector<HTMLButtonElement>('.hire')!;
    if(hired)label(hire,'✓ Manager hired');
    unavailable(hire,!owned||hired||!!m||!s.can(B(item.managerRP),item.managerPD));
    const x=cycle(s,i,hires[i]??0),track=node.querySelector<HTMLButtonElement>('.cycle')!;
    track.classList.toggle('previewCycle',!owned);
    track.classList.toggle('idle',owned&&!x.active);
    unavailable(track,!owned||x.active);
    label(track.querySelector('.yield')!,cycleLabel(owned?x.amount:B(item.cycleRP)*UNIT)+(owned?'':' / unit'));
    if(!x.active){
      track.querySelector<HTMLElement>('.fill')!.style.width='0%';
      label(track.querySelector('.seconds')!,x.remaining+'s');
    }
    const next=s.survey.milestones.find(x=>x.units>count);
    setBar(node.querySelector('progress')!,count,next?.units??count);
    label(node.querySelector('.milestone small')!,next?count+' / '+next.units+' · ×'+next.multiplier+' · +'+next.awardPD+' PD':count+' owned · ×'+fmt(s.mult(i))+' · Complete');
  }
  paintCycles();decorate();refreshBoosts();
}
function notice(){
  return '<article class="note"><div class="eyebrow" id="offerTitle"></div><h3 id="recovery"></h3><p id="estimate"></p>'+
    '<p>Each correct first try restores one share of RP. Reviews come first. Look for a new name or a guest before you finish.</p>'+
    '<p>Keep every payout. The remaining offer lasts until your next break of at least a minute.</p>'+
    btn('debrief','Start Debrief',true)+'</article>';
}
function offers(){
  return ['focus','supplyDrop','dataCache','hatchAssist'].map(k=>'<article class="row line bonus"><div class="grow"><b></b><p></p></div>'+btn('offer-'+k,'KP',true)+'</article>').join('');
}
function refreshOffers(){
  refreshBoosts();
  const o=s.receipt,action=control('debrief');
  label($('offerTitle'),o?'Debrief · '+delay(o.tierSec)+' coverage':'Debrief');
  updateFragment($('recovery'),o?recoveryLine(o):'<span class="recoverLabel">No RP to recover</span>');
  label($('estimate'),o?'About '+timer((o.required-o.correct)*10)+' to finish at 10 seconds per answer.':'Return after an absence with reduced earnings to recover RP.');
  label(action,o?.correct?'Resume Debrief':'Start Debrief');unavailable(action,!o);
}
function refreshBoosts(){
  const b=c.bonuses,t=s.tier;
  const left=s.cacheLeft(now()),wait=(ms:number)=>ms>s.now?' · '+timer(Math.ceil((ms-s.now)/1000)):'';
  const a:[Bonus,string,string,boolean][]=[
    ['focus','Focus','×2 output for '+delay(t?.focusSec??b.focus.durationSec)+wait(s.nextFocus),s.now<s.nextFocus],
    ['supplyDrop','Supply Drop','+'+short(s.automated*B(t?.supplySec??b.supplyDrop.baseSeconds)/UNIT)+' RP',s.now<s.nextSupply],
    ['dataCache','Data Cache','+'+(t?.cachePD??b.dataCache.awardPD)+' PD · '+left+' left today'+(left?wait(s.nextCache):''),!left||s.now<s.nextCache],
    ['hatchAssist','Hatch Assist','Cut up to '+delay(t?.hatchSec??b.hatchAssist.reduceSec),s.hatchLeft<=0||s.assisted]];
  for(const [key,title,desc,off] of a){
    const button=control('offer-'+key),row=button.parentElement!;
    label(row.querySelector('b')!,title);label(row.querySelector('p')!,desc);
    label(button,b[key].costKP+' KP');unavailable(button,off||!s.managed.some(Boolean)||s.kp<B(b[key].costKP));
  }
}
function owned(item:Item){
  const t=road(),times=t.caught[item.id]??0;if(!times)return '';
  return '<div class="owned">'+poke(item,{shiny:t.shiny.includes(item.id)})+'<p>Caught '+times+(times===1?' time':' times')+(t.shiny.includes(item.id)?' · ✦ Shiny':'')+'</p></div>'+growth(t,item,dexIds,tools(),find);
}
function dex(){
  const stats=updateMastery(g),parts=partList(),current=vocab.find(x=>x.id===selected);
  const header='<div class="section"><h2>Regional Dex</h2><b>'+caughtIn(road(),vocab.map(i=>i.id))+' / '+vocab.length+' caught</b></div>'+btn('tab-1',icon('study')+'<span>Practice room</span>'+icon('next'),false,'mode practiceLink')+
    subnav(['dex','bank','cards'],['Collection','Word bank · '+parts.length,'Card terms'],collection,'collection');
  if(collection==='cards')return header+cardDex();
  if(collection==='bank')return header+(parts.length?btn('parts','Practice word parts',parts.length<2,'wide'):'<p>Meet new names in Study to collect word parts here.</p>')+
    parts.map((p,j)=>'<article class="row bank"><h2 lang="ja">'+p.jp+'</h2><div>'+(p.reading===p.jp?'':'<span lang="ja">'+p.reading+'</span>')+'<p>'+p.en+'</p></div>'+
      btn('fromBank-'+j,'Source',false,'plain')+'</article>').join('');
  const live=vocab.reduce((sum,i)=>sum+(word(i.id)?masteryPercent(word(i.id)!):0),0)/vocab.length;
  const next=proposals(c,n,s.meta.region),grown=new Set(readyToEvolve(road(),dexIds).map(e=>e.from));
  return header+'<article class="lesson dexStats"><div class="section"><b>Regional mastery</b><strong>'+live.toFixed(1)+'%</strong></div>'+bar(live,100)+
    '<p>'+stats.mastered+' mastered · '+stats.gold+' Gold · +'+stats.studyBps/100+'% RP</p><p>Card terms +'+stats.cards/100+'% · Combined +'+stats.combined/100+'% RP</p>'+
    '<details><summary>How mastery works</summary><p>Get all three question types right on scheduled reviews and reach stage 3. Each first mastery unlocks a new name.</p><p>After that, a miss or reveal costs 25 points. A correct answer restores 25. Your badge, unlocked names and RP bonus are permanent. Regional mastery averages every name, including unseen ones.</p></details></article>'+
    (current&&!word(current.id)&&road().caught[current.id]?'<section id="entry">'+owned(current)+vocabulary(current)+'<p class="partnerHelp">Caught on the Trail. Its name joins your reviews when a learning place opens.</p></section>':'')+
    (current&&word(current.id)?'<section id="entry">'+owned(current)+vocabulary(current)+
    meter(current.id)+'<p>'+(word(current.id)!.due<=now()?'Due now':'Review in '+delay(word(current.id)!.due-now()))+'</p>'+
    (word(current.id)!.rank>=2?
      (g.partner===current.id?partner()+'<p class="partnerHelp">Choose another Mastered or Gold name below to switch partners.</p>':
      '<p class="partnerHelp">Train with '+current.meaning+' and up to two of your weakest names. Practice can restore lost mastery. No KP or review changes.</p>'+
      btn('partner-'+current.id,g.partner?'Switch to '+current.meaning:'Choose partner',false,'wide')):'')+'</section>':'')+
    '<div class="dex">'+vocab.map(i=>{
      const w=word(i.id),rank=w?.rank??-1,times=road().caught[i.id]??0,shiny=road().shiny.includes(i.id);
      return btn('dex-'+i.id,(shiny?poke(i,{shiny,moving:false,classes:'mini'}):mark(i,'art',false,!times&&rank<1))+'<b>'+(rank<0&&!times?(next.includes(i.id)?'Ready':'Unseen'):i.meaning)+'</b><small>'+(w?(g.partner===i.id?'★ ':'')+labels[w.rank]+' · '+masteryPercent(w)+'%':times?'Caught ×'+times:next.includes(i.id)?'In Study':'—')+'</small>',!w&&!times,'tile rank'+rank+(times?' got':'')+(grown.has(i.id)?' canGrow':'')+(shiny?' shiny':''))
    }).join('')+'</div>';
}
const facility:Record<Site,[string,string]>={
  camp:['Ranger Camp','Extend data storage to 8h, then 24h with managed G5.'],
  garden:['Berry Garden','Boost one managed row by 50%.'],
  nursery:['Nursery','Hatch a free unit on a managed row below 25.'],
  lab:['Fossil Lab','Trade stored RP for 12 PD per analysis.'],
  museum:['Field Museum','File five pages to bind your volume.']};
const nextRegion=c.regions[s.meta.region+1];
const pickedGrants=new Set<string>();
function itinerary(){
  if(!nextRegion)return '<article class="row"><h3>'+region.label+' · Final volume</h3></article>';
  return '<article class="row itinerary"><h3>Next region · '+nextRegion.label+'</h3><p id="permit"></p>'+
    '<p>Each mastered Pokémon saves 2 hours. Gold saves one more. Minimum wait 12 hours.</p>'+
    '<div id="gp"></div>'+grantMenu(c,s.meta.region+1).map(o=>btn('grant-'+o.id,'',true,'wide soft')).join('')+
    btn('travel','Depart for '+nextRegion.label,true,'wide')+'</article>';
}
function refreshPermit(){
  if(!nextRegion)return;
  const a=g.atlas,b=a?.binds[region.id],seconds=b?permit(c,b.at,now(),n.words,s.meta.region):0;
  const menu=grantMenu(c,s.meta.region+1),spent=menu.filter(o=>pickedGrants.has(o.id)).reduce((v,o)=>v+o.price,0);
  const budget=(a?.gp??0n)-B(spent);
  label($('gp'),fmt(budget)+' GP left · Optional grants');
  label($('permit'),!s.bound?'File all five pages to start your permit.':!b?'Bind this volume to start your permit.':seconds?'Permit ready in '+elapsed(seconds):n.pending?'Finish the current round before departure.':'Permit ready. Choose grants or keep your GP.');
  for(const o of menu){
    const button=control('grant-'+o.id),chosen=pickedGrants.has(o.id);
    label(button,(chosen?'✓ ':'')+(o.rpBps?'RP +'+o.rpBps/100+'%':o.offlineBps?'Offline +'+o.offlineBps/100+' points':'Page costs −'+o.discountBps!/100+'%')+' · '+o.price+' GP');
    button.setAttribute('aria-pressed',String(chosen));unavailable(button,!b||!chosen&&budget<B(o.price));
  }
  const travel=control('travel');
  label(travel,s.bound&&!b?'Bind volume':'Depart for '+nextRegion.label);
  unavailable(travel,!s.bound||!!b&&(!!seconds||!!n.pending));
}
function atlas(){
  return '<div class="section"><h2>Habitat Atlas</h2><b id="pageCount"></b></div><p id="volumeGoal"></p>'+
    sites.map(k=>{
      const [title,desc]=facility[k];
      const group=k==='garden'||k==='nursery'?'<div class="group">'+s.count.map((_,i)=>btn(k+'-'+i,'G'+(i+1),true,'mini')).join('')+'</div>':'';
      const actions=k==='lab'?'<div class="split lab">'+btn('analyze-'+s.quote,'Analyze',true,'soft')+btn('trade','Trade max',true)+'</div>':
        k==='museum'?region.pages.map((_,i)=>btn('file-'+i,'File page',true,'wide page')).join(''):group;
      return '<article class="row site"><div class="section"><h3>'+title+'</h3><span id="built-'+k+'">'+icon('done')+'</span></div><p>'+desc+'</p>'+
        btn('site-'+k,'Build',true,'wide build')+actions+(k==='nursery'?'<p id="hatch"></p>':'')+'</article>';
    }).join('')+itinerary();
}
function refreshAtlas(){
  refreshPermit();
  label($('pageCount'),s.pages.size+' / 5');
  label($('volumeGoal'),s.bound?'Volume complete · '+region.volume:'Build your facilities, then file each habitat page.');
  for(const k of sites){
    const o=s.opened.has(k),x=s.ind[k],b=control('site-'+k);
    const gate=k==='camp'||k==='garden'?'Manage '+(s.opened.has('camp')||s.opened.has('garden')?'G4':'G3'):k==='nursery'?'Manage G4 and build Camp or Garden':k==='lab'?'Manage G5 and build all three earlier sites':'Build Lab and reach 10 G5';
    $('built-'+k).style.visibility=o?'visible':'hidden';
    label(b,o?'Built':s.ready(k)?short(B(x.priceRP))+' RP + '+x.pricePD+' PD':gate);
    unavailable(b,o||!s.ready(k)||!s.can(B(x.priceRP),x.pricePD));
    if(k==='garden'||k==='nursery')s.count.forEach((_,i)=>{
      const button=control(k+'-'+i);
      label(button,'G'+(i+1)+(k==='garden'&&s.garden===i?' ✓':''));
      unavailable(button,!o||(k==='garden'?!s.managed[i]||s.canMove>s.now||s.garden===i:!s.eligible(i)||s.hatchLeft>0));
    });
  }
  label($('hatch'),!s.opened.has('nursery')?'Build the Nursery to hatch':s.finishedHatch?'Complete':s.hatchLeft?'Hatch in '+delay(s.hatchLeft/1000):'Ready to claim');
  const a=document.querySelector<HTMLButtonElement>('.lab button')!,trade=control('trade'),count=s.maxTrade.count;
  if(a.dataset.act!=='analyze-'+s.quote)a.dataset.act='analyze-'+s.quote;
  label(a,'Analyze · '+short(s.quote)+' RP');label(trade,'Trade max · '+fmt(count));
  unavailable(a,!s.opened.has('lab')||!count);unavailable(trade,!s.opened.has('lab')||!count);
  region.pages.forEach((p,i)=>{
    const button=control('file-'+i);
    label(button,p+' · G'+(i+1)+' ×'+s.goals[i]+' · '+(s.pages.has(i)?'Filed':s.ind.museum.pagePD[i]+' PD'));
    unavailable(button,!s.opened.has('museum')||s.pages.has(i)||s.count[i]<s.goals[i]||s.pd<B(s.ind.museum.pagePD[i]));
  });
}
let pasted='',draft='',offer=s.maxTrade;
function dialog(title:string,body:string){
  return '<div class="veil"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="title"><div class="section"><h2 id="title">'+title+'</h2>'+
    btn('close',icon('close')+'<span class="sr">Close</span>',false,'plain')+'</div>'+body+'</section></div>';
}
function popup(){
  if(!overlay)return '';
  const r=rows[ledgerIndex],v=r.values,back=g.recent;
  if(overlay==='crew')return dialog(s.survey.generators[crewRow].label+' crew',crewPicker(road(),crewRow,'',byPower(road()).slice(0,80),tools(),find)||'');
  if(overlay==='team')return dialog(c.regions[s.meta.region].pages[gymAt]+' Gym',teamPicker(c,road(),s.meta.region,gymAt,picks,byPower(road()).slice(0,80),tools(),find));
  if(overlay==='travel')return dialog('Depart for '+nextRegion.label+'?', '<p>This starts the next station with fresh RP, PD and facilities. You keep your notebook, KP and unspent GP. Your current partner stays in this region.</p>'+btn('depart','Start '+nextRegion.label,false,'wide'));
  if(overlay==='ledger')return dialog('Opening ledger','<p>Replay the original no-study route. Your live save keeps running separately.</p>'+
    '<p>At 00:00 buy a notebook. Survey three times, then hire at 00:15.</p>'+
    '<div class="lesson"><div class="eyebrow">'+elapsed(r.sec).slice(3)+' · '+(ledgerIndex+1)+' / '+rows.length+'</div><h3>'+r.action+'</h3><h2>'+fmt(v[2])+' RP</h2><p>+'+fmt(v[0])+' earned · '+fmt(v[1])+' spent</p><p>'+fmt(v[3])+' RP/s · '+v[4]+' PD</p></div>'+
    '<div class="split">'+btn('prev','Previous',ledgerIndex===0,'soft')+btn('next','Next entry',ledgerIndex===rows.length-1)+'</div>'+btn('last','Jump to 30:00',false,'textbtn'));
  if(overlay==='backup')return dialog('Save & restore','<p>Keep a copy of your station, study progress and current round. Save version 3 · economy '+c.balanceVersion+'</p>'+
    btn('download',icon('save')+'Save a backup file',false,'wide')+btn('copy','Copy save to clipboard',false,'wide soft')+'<p id="copyStatus" role="status"></p><textarea readonly hidden aria-label="Copy this save" id="manual"></textarea>'+
    '<label class="importPack">Open a backup file<input type="file" accept=".json,application/json,text/plain" id="backupFile"></label><label for="paste">Or paste a backup</label><textarea id="paste" placeholder="Paste your save here" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="1000000"></textarea>'+
    '<p class="warning" id="problem" role="alert"></p>'+btn('check','Check backup',false,'wide soft'));
  if(overlay==='restore'){
    const data=inspectSave(draft);
    return dialog('Restore this save?', '<p>'+c.regions[data.s.meta.region].label+' · '+new Date(data.stamp).toLocaleString()+'</p><article class="lesson"><div class="eyebrow">Saved balance</div>'+
      '<h2>'+fmt(data.s.rp)+' RP</h2><p>'+fmt(data.s.pd)+' PD · '+fmt(data.s.kp)+' KP · '+data.n.words.length+' seen</p></article>'+
      '<p>This replaces progress on this device. Time away will be credited once, starting from the backup.</p>'+
      '<div class="split">'+btn('back','Cancel',false,'soft')+btn('restore','Replace save')+'</div>');
  }
  if(overlay==='trade')return dialog('Trade max','<p>'+fmt(offer.count)+(offer.count===1n?' analysis':' analyses')+' at '+fmt(offer.price)+' RP each</p>'+
    '<article class="lesson"><div class="eyebrow">Fossil Lab</div><h2>+'+fmt(offer.pd)+' PD</h2><p>Spend '+fmt(offer.total)+' RP · '+fmt(s.rp-offer.total)+' RP left at quote</p></article>'+
    '<div class="split">'+btn('close','Cancel',false,'soft')+btn('confirm','Confirm trade')+'</div>');
  const log=(g.trail?.log??[]).filter(d=>d.runs||d.read).slice(-14).reverse();
  return dialog('Settings','<p>Theme follows your device automatically.</p>'+
    btn('toggleSound','Sound <b>'+(soundOn?'On':'Off')+'</b>',false,'wide soft')+
    (canBuzz()?btn('toggleBuzz','Vibration <b>'+(buzzOn?'On':'Off')+'</b>',false,'wide soft'):'')+
    '<details class="origin"><summary>'+icon('history')+'Your last walks'+icon('next')+'</summary>'+(log.length?log.map(d=>'<p>'+new Date((d.day*86400-9*3600)*1000).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Tokyo'})+' · '+d.runs+(d.runs===1?' walk':' walks')+' · '+Math.round(d.sec/60)+' min · '+d.read+' names read</p>').join(''):'<p>Your daily walks, minutes and names read will appear here. They stay on this device.</p>')+'</details>'+
    '<details class="origin"><summary>'+icon('star')+'How the odds work'+icon('next')+'</summary><p>Every meeting has a 1 in '+SHINY_ODDS+' chance to be shiny. If '+(SHINY_SURE-1)+' pass without one, the next is certain. Common, uncommon, rare and legendary start at '+weights.slice(0,3).join(', ')+' and '+weights[3]+' in 100. A combo of 10 makes the last two 2.5 times as likely to be drawn, and the cave triples them. Within a group, a Pokémon whose earlier form also lives here appears 30% as often, so evolving is the quicker way. Reviews that are due come first, whatever their rarity.</p></details>'+
    '<p>Each first mastery unlocks another name in Study. No daily limit.</p>'+
    btn('toggleListen','Listen and choose <b>'+(listening?'On':'Off')+'</b>',false,'wide soft')+
    '<p id="voiceHint">'+(japaneseVoice()?'Japanese voice ready · Pokémon names':'No Japanese voice available. Install a Japanese voice to use listening questions.')+'</p>'+
    btn('toggleTerms','Card game words on the Trail <b>'+(wordsOn?'On':'Off')+'</b>',false,'wide soft')+
    btn('toggleWelcome','Welcome-back toast <b>'+(quiet?'Off':'On')+'</b>',false,'wide soft')+
    '<div class="spriteConfig"><b>Pokémon sprites</b><p>'+spriteSource()+'</p><label class="importPack">Load PKMN.NETSR4.zip<input type="file" accept=".zip" id="spritePack"></label><p id="spriteStatus" role="status">Optional · Install the full pack offline on this device.</p></div>'+
    btn('backup',icon('save')+' Save & restore',false,'mode')+btn('ledger',icon('history')+' Opening ledger',false,'mode')+
    '<p>Word origins adapted from Bulbapedia contributors · <a href="https://creativecommons.org/licenses/by-nc-sa/2.5/" target="_blank" rel="noopener">CC BY-NC-SA 2.5</a></p>');
}
function downloadBackup(){
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([exportSave(g)],{type:'application/json'}));
  link.href=url;link.download='kotoba-quest-'+new Date().toISOString().slice(0,10)+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  pref('backupAt',String(Date.now()));$('copyStatus').textContent='Backup file saved to your downloads.';
}
async function copyBackup(){
  const area=$('manual') as HTMLTextAreaElement,status=$('copyStatus'),text=exportSave(g);
  area.hidden=true;
  try{await navigator.clipboard.writeText(text);pref('backupAt',String(Date.now()));status.textContent='Save copied. Store it somewhere safe.'}
  catch{area.hidden=false;area.value=text;area.focus();area.select();status.textContent='Clipboard unavailable. Copy the selected text below.'}
}
// The shell, header, nav and live controls stay mounted. Only explicit
// navigation, a new question or a user-opened overlay changes the view.
let mounted='',openDialog='',lastDialog='',dialogTrigger:HTMLElement|null=null;
const fragments=new WeakMap<Element,string>();
function updateFragment(node:Element,markup:string){
  if(fragments.get(node)===markup)return;
  node.innerHTML=markup;fragments.set(node,markup);
}
function shell(){
  const nav=order.map(i=>[tabs[i],i] as const).map(([t,i])=>btn('tab-'+i,icon(t.toLowerCase())+t+(i===TRAIL?'<span id="due"></span>':i===GYM?'<span id="gymDot"></span>':''))).join('');
  $('app').innerHTML='<div class="shell" id="shell"><header><div class="head"><div class="brand"><img src="icon.svg" width="30" height="30" alt="Kotoba Quest emblem"><span>Kotoba Quest</span></div>'+
    '<div id="quizTitle"></div><div id="wallet">'+wallet()+'</div><div class="tools">'+btn('ledger',icon('history')+'<span>Ledger</span>',false,'plain')+btn('backup',icon('save')+'<span>Save</span>',false,'plain')+btn('settings',icon('settings')+'<span class="sr">Settings</span>',false,'plain')+closeBtn('exitQuiz','Close study')+'</div></div></header>'+
    '<div id="homecoming" aria-live="polite"></div><main><aside>'+hero()+'<div id="stationInfo"></div></aside>'+
    '<section class="content" id="content"></section></main>'+
    '<div id="float"></div><nav>'+nav+'</nav></div><div id="modal"></div>';
}
function paintOverlay(){
  const html=popup();
  if(html===lastDialog)return;
  const scroll=document.querySelector('.dialog')?.scrollTop??0,held=openDialog===overlay,focus=(document.activeElement as HTMLElement|null)?.dataset.act;
  if(!lastDialog&&overlay)dialogTrigger=document.activeElement as HTMLElement;
  $('shell').inert=!!overlay;
  $('modal').innerHTML=html;lastDialog=html;
  if(overlay==='backup')($('paste') as HTMLTextAreaElement).value=pasted;
  openDialog=overlay;
  if(overlay&&held){document.querySelector('.dialog')!.scrollTop=scroll;document.querySelector<HTMLElement>('.dialog [data-act="'+focus+'"]')?.focus({preventScroll:true})}
  else if(overlay)document.querySelector<HTMLButtonElement>('.dialog button')?.focus({preventScroll:true});
  else if(dialogTrigger?.isConnected){dialogTrigger.focus({preventScroll:true});dialogTrigger=null}
}
function floaters(){
  updateFragment($('homecoming'),arrival());
  const chip=debrief();
  updateFragment($('float'),chip);
  document.body.classList.toggle('floating',!!chip);
}
function render(){
  if(blocked){$('app').innerHTML='<div class="dialog"><h2>Save paused</h2><p id="error"></p><button data-act="reload">Reload</button></div>';$('error').textContent=blocked;return}
  if(!$('shell'))shell();
  tend();
  const scene=!!(evo||fight);
  document.body.classList.toggle('trailing',tab===TRAIL||scene);document.body.classList.toggle('scening',scene);
  const r=n.pending,active=!scene&&tab===1&&(panel==='review'&&!!r||!!part);
  document.body.classList.toggle('studying',active);
  const key=evo?'evo/'+evo.to+evo.misses.length+!!evo.done:fight?['fight',turns,!!fight.turn,fight.mine,fight.over].join('/'):tab===GYM?'gym/'+JSON.stringify([road().goals,road().badges,caughtHere()]):tab===1?part?'parts/'+part.target.jp+'/'+part.reverse+'/'+part.picked:
    active&&r?['quiz',r.questions[0].id,r.at,r.preview,r.questions[r.at].result,r.debrief,!!s.receipt].join('/'):'study/'+panel+'/'+cardStudy:
    tab===TRAIL?trailKey():tab===2?'dex/'+collection+'/'+selected+'/'+g.partner:String(tab);
  if(mounted!==key){
    const changedTab=mounted==='0'||tab===0;
    mounted=key;
    if(changedTab){
      $('stationInfo').innerHTML=tab===0?'<div id="inline">'+inlineQueue()+'</div>'+guide():'';
    }
    for(const i of order)control('tab-'+i).classList.toggle('current',i===(tab===1?2:tab));
    $('quizTitle').innerHTML=active?quizHeading():'';
    const keyboard=document.activeElement?.matches(':focus-visible');
    $('content').innerHTML=evo?evolveView(road(),evo,tools(),find,justWon):fight?battleView(c,road(),fight,tools(),find,justWon):tab===GYM?gymList(c,road(),s.meta.region,caughtHere(),tools(),find):tab===TRAIL?trailView(road(),s,n,tools(),justWon):[station,study,dex,atlas][tab]();
    if(scene)justWon=false;
    else if(tab===TRAIL)trailShown(!!keyboard);
    if(active&&r&&!r.preview&&!part){
      const p=r.questions[r.at];lastVariant=layout(p,word(p.id)?.stage??0);pref('last',lastVariant);
      if(lastVariant.startsWith('listen')&&p.result===undefined&&listening)say(p.id);
    }
    if(active){
      const target=$('content').querySelector<HTMLElement>('[data-act=continue],[data-act=partNext],.option');
      if(keyboard)target?.focus({preventScroll:true});
    }
  }
  $('clockHelp').hidden=!help;
  control('info').setAttribute('aria-expanded',String(help));
  if(tab!==TRAIL&&!scene)updateFragment($('walkers'),walkers());
  floaters();paintOverlay();refreshView();
}
function refreshCounters(){
  const due=dueTotal(),open=nextGym();
  $('gymDot').hidden=!(claimable(g.trail?.goals)||open!==undefined&&gymOpen(open).open);
  label($('due'),due?String(due):'');
  label($('clock'),clockText());label($('rate'),rateText());
  if(help)label($('clockHelp'),(s.managed.some(Boolean)?'Clock running. ':'Paused until you hire a manager. ')+
    'Earn 1 PD every '+s.survey.managedSecondsPerPD/60+' minutes for the first '+s.survey.clock.introTicks+' ticks, then every '+s.survey.clock.steadySec/60+' minutes. Your current offline PD limit is '+delay(s.capMs/1000)+'.');
  label($('day'),String(Math.floor(s.now/86400000)+1));
  for(const [k,v] of [['rp',s.rp],['pd',s.pd],['kp',s.kp]] as const){
    const chip=document.querySelector<HTMLElement>('#wallet .'+k)!;
    label(chip.querySelector('b')!,short(v));
    const title=fmt(v)+' '+k.toUpperCase();if(chip.title!==title)chip.title=title;
  }
}
function refreshView(){
  if(blocked)return;
  refreshCounters();
  if(tab!==0||overlay||evo||fight)endings.length=0;
  if(evo||fight)return;
  if(tab===0)refreshStation();
  else if(tab===1)refreshStudy();
  else if(tab===3)refreshAtlas();
}
function burst(amount:bigint){
  if(amount<=0n||document.hidden||tab!==0||overlay)return;
  const span=document.createElement('span');span.textContent='+'+short(amount)+' RP';$('effects').appendChild(span);
  setTimeout(()=>span.remove(),1150);
}
function trailKey(){
  const t=road(),r=t.run!,k=r.card;
  return ['trail',t.runs,r.step,!!r.done,k.kind,k.kind==='wild'?k.misses.length+(k.result??''):k.kind==='term'?k.result??'':k.kind==='chest'?k.taps:settled(k),needsBackup(),r.done?JSON.stringify([t.goals,t.candy]):''].join('/');
}
function trailShown(keyboard:boolean){
  const view=document.querySelector<HTMLElement>('.trail')!,card=road().run!.card;
  if(entering){view.classList.add('enter');shownAt=performance.now()}
  if(!shownAt)shownAt=performance.now();
  if(card.kind==='wild'&&!card.result&&card.listen&&!card.misses.length&&canHear())say(card.id);
  if(justWon&&card.kind==='wild'&&card.result==='caught'&&soundOn&&japaneseVoice())voiceTimer=window.setTimeout(()=>{if(tab===TRAIL&&!overlay&&!bg)say(card.id)},CATCH_MS+250);
  if(keyboard)view.querySelector<HTMLElement>('.option:not(:disabled),[data-act=newRun],[data-act=walk]')?.focus({preventScroll:true});
  justWon=entering=false;preload();
}
function lightFuse(){
  clearTimeout(fuse);if(!fight||fight.over||fight.turn)return;
  turnAt=performance.now();fuse=window.setTimeout(()=>{if(fight&&!fight.turn&&!bg)safe('hit-late')},TURN_MS+120);
}
// Pay a badge once. A rematch earns a small thank-you.
function winGym(b:Battle){
  const t=road(),id=badgeId(c,b.region,b.k),first=!t.badges.includes(id),rp=income(s,first?900:120),kp=first?5:2;
  s.gain(rp);s.kp+=B(kp);prize=['+'+short(rp/UNIT)+' RP','+'+kp+' KP'];
  for(const g of t.goals?.list??[])if(g.k==='battle'&&!g.done)g.have=Math.min(g.need,g.have+1);
  if(!first)return;
  t.badges.push(id);s.grant('orders',12);
  const ace=b.foes.at(-1)!.id;t.candy[family(ace)]=(t.candy[family(ace)]??0)+10;
  prize.push('+12 PD','+10 '+find(ace).meaning+' candy');
}
// Growing, crew, goals and gyms. Returns false for every other action.
function growAct(k:string,arg:string,rest=''){
  const t=road(),i=Number(arg);
  if(k==='claim'){
    const paid=claim(s,t.goals!,i,income(s,240));play('chest');tip('+'+short(paid.rp/UNIT)+' RP · +'+paid.kp+' KP'+(paid.last?' · All goals done!':''));
  }else if(k==='evolve'){
    const pick=find(rest),pool=c.regions[s.meta.region].dex.map(find);
    requireOk(readyOr(arg,rest),'It needs more candy or hearts');
    evo={from:arg,to:rest,choices:options(pick,pool.filter(x=>x.id!==arg),'kanaToName',Math.random),misses:[],back:tab};play('step');
  }else if(k==='become'&&evo&&!evo.done){
    const id=evo.choices[i];
    if(id===evo.to){evolve(t,evo.from,evo.to,dexIds);evo.done=true;justWon=true;play('evolve');applyCrew(s,t);
      const to=evo.to;if(soundOn&&japaneseVoice())voiceTimer=window.setTimeout(()=>say(to),900)}
    else{evo.misses.push(id);play('miss')}
  }else if(k==='evoDone'&&evo){
    if(evo.done&&tab===2)selected=evo.to;evo=undefined;
  }else if(k==='treat'){
    requireOk(s.kp>=B(TREAT_KP),'A treat costs '+TREAT_KP+' KP');
    s.kp-=B(TREAT_KP);t.candy[family(arg)]=(t.candy[family(arg)]??0)+TREAT_CANDY;play('berry');tip('+'+TREAT_CANDY+' candy');mounted='';
  }else if(k==='crew'){crewRow=i;overlay='crew'}
  else if(k==='send'){assign(s,t,i,rest==='none'?'':rest);overlay='';play('berry')}
  else if(k==='gym'){
    requireOk(gymOpen(i).open,'Catch more Pokémon first');
    fight=undefined;tab=GYM;gymAt=i;picks=t.team.filter(id=>t.caught[id]);if(!picks.length)picks=bestTeam(t,gym(c,s.meta.region,i).foes);overlay='team';
  }else if(k==='pick'){picks=picks.includes(arg)?picks.filter(x=>x!==arg):[...picks,arg].slice(-3)}
  else if(k==='bestTeam')picks=bestTeam(t,gym(c,s.meta.region,gymAt).foes);
  else if(k==='fight'){
    t.team=[...picks];fight=startBattle(c,t,s.meta.region,gymAt,picks);overlay='';prize=undefined;turns=0;play('step');lightFuse();
  }else if(k==='hit'&&fight&&!fight.turn&&!fight.over){
    clearTimeout(fuse);
    const turn=takeTurn(t,fight,arg==='late'?'':String(fight.question.choices[i]),arg==='late'?TURN_MS+9999:performance.now()-turnAt);
    justWon=true;today(t,now()).read++;for(const g of t.goals?.list??[])if(g.k==='read'&&!g.done)g.have=Math.min(g.need,g.have+1);
    if(fight.over==='won')winGym(fight);
    play(fight.over==='won'?'win':turn.fell==='foe'?'ko':turn.right?'hit':'hurt',fight.combo);
    if(!fight.over)fuse=window.setTimeout(()=>safe('turn'),turn.fell?1350:turn.right?850:1900);
  }else if(k==='turn'&&fight?.turn&&!fight.over){nextTurn(c,t,fight);turns++;lightFuse()}
  else if(k==='swap'&&fight){swap(fight,i);play('tap')}
  else if(k==='flee'||k==='leaveGym'||k==='toTrail'){clearTimeout(fuse);fight=undefined;prize=undefined;if(k==='toTrail')tab=TRAIL}
  else return false;
  return true;
}
const readyOr=(from:string,to:string)=>evolutions(road(),from,dexIds).some(e=>e.to===to&&e.ready);
function trailAct(k:string,arg:string){
  const t=road(),card=t.run?.card;
  if(k==='catch'&&card?.kind==='wild'){
    const right=answerWild(s,n,t,card.choices[Number(arg)],performance.now()-shownAt,now());
    updateMastery(g);justWon=right;
    play(right?(card.shiny?'shiny':'catch'):card.result?'fled':'miss',t.run!.combo);
  }else if(k==='walk'){
    walkOn(c,n,t,now(),s.meta.region,Math.random,canHear(),wordsOn);entering=true;play(t.run!.done?'camp':'step');
  }else if(k==='newRun'){startRun(c,n,t,now(),s.meta.region,Math.random,canHear(),wordsOn);entering=true;play('step')}
  else if(k==='gotIt'){meetTerm(n,t,now());play('berry')}
  else if(k==='term'&&card?.kind==='term'){
    const right=answerTerm(s,n,t,card.choices[Number(arg)],now());updateMastery(g);play(right?'berry':'miss');
  }
  else if(k==='berry'){pickBerry(t);play('berry')}
  else if(k==='chest'){justWon=tapChest(s,t);play(justWon?'chest':'tap')}
  else if(k==='path'){pickPath(t,arg as Path);play('berry')}
  else if(k==='rest'){tab=0;window.scrollTo(0,0)}
  else return false;
  return true;
}
// Slide the old card out before the next one is drawn.
function stepOn(){
  const run=g.trail?.run;
  if(moving||blocked||!walking()||!run)return;
  if(!run.done&&!settled(run.card)&&run.card.kind!=='wild'&&!(run.card.kind==='term'&&!run.card.meet))return nudge();
  const view=document.querySelector<HTMLElement>('.trail');
  moving=true;view?.style.removeProperty('--drag');view?.classList.add('leave');
  setTimeout(()=>{moving=false;if(walking())safe(run.done?'newRun':'walk')},matchMedia('(prefers-reduced-motion:reduce)').matches?0:170);
}
function nudge(){
  const view=document.querySelector<HTMLElement>('.trail');if(!view)return;
  view.style.removeProperty('--drag');view.classList.remove('nudge');void view.offsetWidth;view.classList.add('nudge');
}
let grip:{id:number,x:number,y:number,moved:boolean}|undefined,ateClick=0,wheelAt=0;
document.addEventListener('pointerdown',e=>{
  const card=(e.target as Element).closest?.('.trail');
  if(!card||!walking()||moving||!e.isPrimary||(e.target as Element).closest('.camp'))return;
  grip={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
});
document.addEventListener('pointermove',e=>{
  if(!grip||e.pointerId!==grip.id)return;
  const dy=e.clientY-grip.y;
  if(!grip.moved&&Math.abs(dy)<10)return;
  grip.moved=true;
  document.querySelector<HTMLElement>('.trail')?.style.setProperty('--drag',(dy<0?dy:dy*.2)+'px');
});
function letGo(e:PointerEvent){
  if(!grip||e.pointerId!==grip.id)return;
  const {moved,y,x}=grip,dy=e.clientY-y;grip=undefined;
  if(!moved)return;
  ateClick=performance.now();
  if(e.type==='pointerup'&&dy<-56&&Math.abs(dy)>Math.abs(e.clientX-x))stepOn();
  else document.querySelector<HTMLElement>('.trail')?.style.removeProperty('--drag');
}
// A mouse would otherwise pick up the picture or link under it.
document.addEventListener('dragstart',e=>{if((e.target as Element).closest?.('.trail'))e.preventDefault()});
document.addEventListener('pointerup',letGo);document.addEventListener('pointercancel',letGo);
document.addEventListener('wheel',e=>{
  if(!walking()||e.deltaY<24||(e.target as Element).closest?.('.camp'))return;
  const time=performance.now(),quiet=time-wheelAt>220;wheelAt=time;
  if(quiet)stepOn();
},{passive:true});
document.addEventListener('keydown',e=>{
  if(overlay||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  if(/^[1-4]$/.test(e.key))document.querySelectorAll<HTMLButtonElement>('.trail .option')[Number(e.key)-1]?.click();
  else if(walking()&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();stepOn()}
});
function openStudy(mode?:Mode,extra?:Extra){
  $('toast').classList.remove('show');tab=1;panel='review';part=undefined;openRound(courseRules(),n,now(),s.meta.region,lastVariant,mode,Math.random,extra,listening&&!!japaneseVoice());
}
// A display clock follows the same monotonic timeline as elapse. It never
// touches the wallet. Skip cycles that completed while the station was hidden.
const endings:(ReturnType<typeof cycle>|undefined)[]=[];
function paintCycles(){
  if(bg||blocked||tab!==0||overlay)return;
  const time=s.now+Math.max(0,Date.now()-g.stamp);
  const list=$('rows');
  if(!list)return;
  for(let i=0;i<s.count.length;i++){
    if(!s.count[i])continue;
    const node=list.children[i],track=node.querySelector<HTMLElement>('.track')!;
    const x=cycle(s,i,hires[i]??0,time),last=endings[i];
    if(last?.end!==undefined&&time>=last.end){
      const tag=document.createElement('span');tag.className='cycleGain';
      tag.textContent=cycleLabel(last.amount).replace(' RP','');
      track.appendChild(tag);setTimeout(()=>tag.remove(),1150);
    }
    endings[i]=x;
    if(x.active){
      track.querySelector<HTMLElement>('.fill')!.style.width=100*x.phase/x.period+'%';
      const secs=track.querySelector('.seconds')!,text=x.remaining+'s';
      label(secs,text);
    }
  }
}
function animateStation(){
  if(bg||blocked||tab!==0||overlay)return;
  const time=s.now+Math.max(0,Date.now()-g.stamp);
  if(s.manual.some(m=>m&&m.end<=time))liveTick();
  else paintCycles();
}
function liveTick(){
  if(bg||blocked)return;
  elapse(g,Date.now());if(g.stamp-savedAt>=5000)save();
  refreshView();
}
function act(action:string){
  if(action==='reload'){location.reload();return}
  if(blocked||bg)return;
  if(walking()||fight)touchTrail();
  if(action.startsWith('speak-')){say(action.slice(6));return}
  window.speechSynthesis?.cancel();clearTimeout(voiceTimer);
  elapse(g,Date.now());const before=s.rp;
  const [k,arg]=action.split('-'),i=Number(arg);
  if(!overlay&&['panel','tab','summary','begin','practice','train','extra','debrief','parts'].includes(k))roundSummary='';
  if(k!=='info')help=false;
  if(k==='download'){save();if(!blocked)downloadBackup();return}
  if(k==='copy'){save();if(!blocked)void copyBackup();return}
  if(k==='check'){
    pasted=($('paste') as HTMLTextAreaElement).value;
    try{inspectSave(pasted);draft=pasted;overlay='restore'}
    catch(e){$('problem').textContent=(e as Error).message;return}
  }else if(k==='restore'){
    restoreSave(draft,g,localStorage);bg=true;location.reload();return;
  }else if(k==='backup'||k==='back'){overlay='backup';draft=''}
  else if(k==='arrival'){expanded=true;clearTimeout(welcomeTimer);updateFragment($('homecoming'),arrival());return}
  else if(k==='dismissWelcome'){welcome=undefined;updateFragment($('homecoming'),'');return}
  else if(k==='dismiss'){pref('dismiss.'+receiptKey(),'1');updateFragment($('float'),'');document.body.classList.remove('floating');return}
  else if(k==='exitQuiz'){panel=part?'practice':'break';part=undefined}
  else if(k==='settings')overlay='settings';
  else if(k==='toggleSound'){soundOn=!soundOn;pref('sound',soundOn?'on':'off');feelSettings(soundOn,buzzOn);wake();play('berry')}
  else if(k==='toggleBuzz'){buzzOn=!buzzOn;pref('buzz',buzzOn?'on':'off');feelSettings(soundOn,buzzOn);play('tap')}
  else if(growAct(k,arg,action.split('-')[2])){}
  else if(walking()&&trailAct(k,arg)){}
  else if(k==='toggleListen'){listening=!listening;pref('listen',listening?'on':'off')}
  else if(k==='toggleWelcome'){quiet=!quiet;pref('welcome',quiet?'off':'on');if(quiet)welcome=undefined}
  else if(k==='summary'){tab=1;part=undefined;panel='review';window.scrollTo(0,0)}
  else if(k==='info')help=!help;
  else if(k==='viewOffer'){tab=TRAIL}
  else if(k==='toggleTerms'){wordsOn=!wordsOn;pref('terms',wordsOn?'on':'off')}
  else if(k==='panel'){panel=arg;part=undefined}
  else if(k==='collection'){collection=arg;selected=''}
  else if(k==='showPartner'){tab=2;collection='dex';selected=g.partner??vocab.find(i=>(word(i.id)?.rank??0)>=2)!.id;window.scrollTo(0,0)}
  else if(k==='train'){
    requireOk(g.partner&&!n.pending,'Finish your current round first');
    cardStudy=false;pref('course','names');openStudy(undefined,{partner:g.partner});window.scrollTo(0,0);
  }
  else if(k==='fromBank'){
    const target=partList()[i];selected=vocab.find(item=>word(item.id)&&item.origin.parts.some(p=>p.jp===target.jp&&p.en===target.en))!.id;
    collection='dex';
  }
  else if(k==='parts'||k==='partNext'){
    tab=1;panel='practice';part=drill(partList(),part?!part.reverse:false,part?.target.jp);window.scrollTo(0,0);
  }
  else if(k==='partAnswer'&&part&&part.picked===-1)part.picked=i;
  else if(k==='leavePart'){part=undefined}
  else if(k==='trade'){offer=s.maxTrade;overlay='trade'}
  else if(k==='confirm'){
    overlay='';s.tradeMax(offer.price,offer.count);tip('Traded for '+fmt(offer.pd)+' PD');
  }
  else if(k==='tab'){tab=i;part=undefined;panel='review';window.scrollTo(0,0)}
  else if(k==='qty')qty=i;
  else if(k==='start'){s.buy(0);s.launch(0)}
  else if(k==='buy')s.buy(i,buyCount(i));
  else if(k==='launch')s.launch(i);
  else if(k==='hire'){s.hire(i);hires[i]=s.now}
  else if(k==='site')s.open(arg as Site);
  else if(k==='garden')s.target(i);
  else if(k==='nursery')s.hatch(i);
  else if(k==='analyze')s.analyze(B(arg));
  else if(k==='file'){s.file(i);if(s.bound)bind(s,g.atlas??=book(),now())}
  else if(k==='grant'){if(pickedGrants.has(arg))pickedGrants.delete(arg);else pickedGrants.add(arg)}
  else if(k==='travel'){
    if(!g.atlas?.binds[region.id])bind(s,g.atlas??=book(),now());
    else overlay='travel';
  }
  else if(k==='depart'){
    requireOk(overlay==='travel'&&g.atlas&&!n.pending,'Finish your round first');
    g.s=depart(s,g.atlas,now(),n.words,[...pickedGrants]);delete g.partner;delete g.trail?.run;if(g.trail)applyCrew(g.s,g.trail);
    updateMastery(g);commit(g,localStorage);bg=true;location.reload();return;
  }
  else if(k==='offer')s.redeem(arg as Bonus,now());
  else if(k==='debrief'){requireOk(s.receipt,'No Debrief available');openStudy(undefined,s.receipt);window.scrollTo(0,0)}
  else if(k==='pause'){pauseDebrief(n);panel='offers';window.scrollTo(0,0)}
  else if(k==='extra'){openStudy(undefined,'practice');window.scrollTo(0,0)}
  else if(k==='dex')selected=arg;
  else if(k==='partner'){requireOk((word(arg)?.rank??0)>=2,'Master this name first');g.partner=arg}
  else if(k==='ledger')overlay='ledger';
  else if(k==='next')ledgerIndex++;
  else if(k==='prev')ledgerIndex--;
  else if(k==='last')ledgerIndex=rows.length-1;
  else if(k==='close'){overlay='';pasted='';draft='';delete g.recent}
  else if(k==='begin'||k==='practice'){openStudy(k==='practice'?(i===3?'cloze':modes[i]):undefined);window.scrollTo(0,0)}
  else if(k==='leave'&&n.pending?.practice){delete n.pending;panel='practice'}
  else if(k==='continue'){
    const round=n.pending!,recover=round.debrief,wasRecovery=round.questions.some(q=>q.released!==undefined);
    advance(n);
    if(!n.pending){
      if(recover&&s.receipt)openStudy(undefined,s.receipt);
      else if(wasRecovery){panel='review';roundSummary='Debrief complete'}
      else if(round.partner){panel='practice';roundSummary='Training complete · '+round.questions.filter(q=>q.result&&!q.again).length+' / '+round.questions.filter(q=>!q.again).length+' correct'}
      else if(round.practice&&!round.rewarded){panel='practice';roundSummary='Practice complete'}
      else roundSummary='Round complete · +'+round.paid+' KP';
    }
  }else if(k==='answer'||k==='hint'){
    const r=n.pending!,q=r.questions[r.at];
    s.kp+=B(submit(courseRules(),n,now(),k==='answer'?q.choices[i]:'',k==='hint',s));askAgain(n);updateMastery(g);
    play(q.result?'berry':'miss');
  }
  tend();
  save();render();
  if(['start','buy','hire'].includes(k)){
    const node=$('rows').children[k==='start'?0:i];
    node.classList.add('bought');setTimeout(()=>node.classList.remove('bought'),360);
  }
  if(['dex','fromBank','showPartner','partner'].includes(k))$('entry')?.scrollIntoView({block:'nearest'});
  if(k==='fromBank')$('entry')?.querySelector('details')?.setAttribute('open','');
  if(['buy','hire','start'].includes(k))play('tap');
  else if(k==='site'||k==='file')play('chest');
  if(s.rp>before)burst(s.rp-before);

}
document.addEventListener('pointerup',firstTap);document.addEventListener('keydown',firstTap);
function safe(action:string){
  try{act(action)}catch(e){tip((e as Error).message);render()}
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const note=document.querySelector<HTMLDetailsElement>('.quizScreen details[open]');
  if(overlay)safe('close');
  else if(note)note.open=false;
  else if(help)safe('info');
  else if(document.body.classList.contains('studying'))safe('exitQuiz');
});
// Only the backup editor currently invokes a keyboard. Keep focused fields
// and their action row inside the visible viewport on mobile browsers.
function fitKeyboard(){
  const v=window.visualViewport;
  const typing=document.activeElement?.matches('textarea,input:not([type=file])');
  const style=document.documentElement.style;
  if(v&&typing){
    style.setProperty('--visibleHeight',v.height+'px');style.setProperty('--visibleTop',v.offsetTop+'px');
  }else{style.removeProperty('--visibleHeight');style.removeProperty('--visibleTop')}
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
document.addEventListener('focusin',fitKeyboard);
document.addEventListener('focusout',fitKeyboard);
document.addEventListener('input',e=>{if((e.target as Element).id==='paste')pasted=(e.target as HTMLTextAreaElement).value});
document.addEventListener('click',e=>{if(performance.now()-ateClick<60)return;const b=(e.target as Element).closest<HTMLButtonElement>('button[data-act]');if(b?.dataset.act==='walk'||b?.dataset.act==='newRun'){stepOn();return}if(b&&!b.disabled&&!b.hasAttribute('aria-disabled'))safe(b.dataset.act!)});
document.addEventListener('change',async e=>{
  const input=e.target as HTMLInputElement;
  if(input.id==='course'&&!n.pending){cardStudy=input.value==='cards';pref('course',input.value);roundSummary='';render();$('course')?.focus({preventScroll:true});return}
  if(input.id==='backupFile'&&input.files?.length){
    try{
      const file=input.files[0];if(file.size>1000000)throw Error('This file is too large to be a backup.');
      pasted=await file.text();inspectSave(pasted);draft=pasted;overlay='restore';render();
    }catch(err){$('problem').textContent=(err as Error).message}
    return;
  }
  if(input.id!=='spritePack'||!input.files?.length)return;
  const status=$('spriteStatus');status.textContent='Checking front sprites…';
  try{await installPack(input.files[0]);mounted='';lastDialog='';render();tip('Sprites installed')}
  catch{status.textContent='Could not install this pack. Choose the original PKMN.NETSR4.zip.'}
});
function hide(){if(bg||blocked)return;lastTouch=0;clearTimeout(voiceTimer);clearTimeout(fuse);elapse(g,Date.now());bg=true;endings.length=0;save()}
function resume(){
  if(!bg||document.hidden||blocked)return;
  bg=false;elapse(g,Date.now(),true);showReturn();tend();save();
  // A battle waits while you are away, with a fresh clock on the same question.
  if(fight?.turn&&!fight.over){nextTurn(c,road(),fight);turns++}
  if(fight){mounted='';lightFuse()}
  render();
}
document.addEventListener('visibilitychange',()=>document.hidden?hide():resume());
window.addEventListener('pagehide',hide);window.addEventListener('pageshow',resume);

window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&JSON.parse(e.newValue).revision>g.revision){blocked='The station changed in another tab. Reload to use that save.';render()}});
document.addEventListener('load',e=>{
  // Sprites vary from 30 to 110 pixels. Scale them by whole pixels, not to one size.
  const img=e.target;
  if(!(img instanceof HTMLImageElement)||!img.parentElement?.classList.contains('poke'))return;
  img.style.setProperty('--w',String(img.naturalWidth));img.parentElement.classList.add('on');
},true);
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement&&e.target.parentElement?.classList.contains('poke')){
    const img=e.target,[next,...rest]=(img.dataset.next??'').split(' ').filter(Boolean);
    if(next){img.dataset.next=rest.join(' ');img.src=next;return}
    img.hidden=true;(img.nextElementSibling as HTMLElement).hidden=false;return;
  }
  if(e.target instanceof HTMLImageElement&&e.target.closest('.mark')){
    const upstream='https://raw.githubusercontent.com/PokeAPI/sprites/master/';
    if(e.target.src.startsWith(upstream)&&navigator.onLine){
      e.target.src=e.target.src.replace(upstream,'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/');return;
    }
    e.target.hidden=true;const sibling=e.target.nextElementSibling as HTMLElement;
    if(sibling)sibling.hidden=false;
  }
},true);
window.addEventListener('scroll',()=>{if(scrollY>56||scrollY<8)document.body.classList.toggle('scrolled',scrollY>56)},{passive:true});
window.addEventListener('storage',e=>{if(e.key===prefKey+'dismiss.'+receiptKey()&&e.newValue){updateFragment($('float'),'');document.body.classList.remove('floating')}});
window.speechSynthesis?.addEventListener('voiceschanged',()=>{
  if($('voiceHint')&&japaneseVoice())label($('voiceHint'),'Japanese voice ready · Pokémon names');
});
showReturn();
if(!blocked){tend();save()}
render();window.setInterval(liveTick,1000);window.setInterval(animateStation,100);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>tip('Offline cache unavailable. Keep this tab open.'));
