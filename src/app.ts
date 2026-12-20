import {B,UNIT,released,type Offer,type Bonus,sites,type Site,config,requireOk} from './engine.ts';
import {KEY,unpack,elapse,commit,fresh,updateMastery,exportSave,inspectSave,restoreSave,type Game} from './save.ts';
import {rows as expected,ledger} from './ledger.ts';
import {answer,submit,advance,items,visit,pauseDebrief,proposals,type Extra,type Mode,type Prompt} from './study.ts';
import {openRound,layout,drill,bank} from './presentation.ts';
import {cycle,cycleLabel,hireTimes,rowRate} from './cycles.ts';
import {mark,installPack,spriteSource} from './marks.ts';
import {type Item} from './study.ts';
import {labels,masteryPercent} from './progression.ts';
const rows:typeof expected=[];
ledger(config(),'plain',true,rows);
const $=(id:string)=>document.getElementById(id)!;
const paths:Record<string,string>={
 save:'M5 3h11l4 4v14H4V3h1M8 3v6h8V3M8 21v-8h8v8',
 info:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 11v5M12 8v.4',
 settings:'M4 7h9m4 0h3M4 17h3m4 0h9M17 7a2 2 0 11-4 0 2 2 0 014 0M11 17a2 2 0 11-4 0 2 2 0 014 0',
 reading:'M4 6h16M4 12h16M4 18h8m3 0 2 2 4-5',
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
const tabs=['Station','Study','Dex','Atlas'],modes:Mode[]=['kanaToName','nameToKana','kanaToRomaji'];
const modeLabels=['Kana → English','English → Kana','Choose the romaji'];
let tab=0,qty=1,overlay='',ledgerIndex=0,tipTimer=0,blocked='',selected='',savedAt=0,bg=document.hidden;
let g:Game;
try{const raw=localStorage.getItem(KEY);g=raw?unpack(raw):fresh();elapse(g,Date.now(),true);updateMastery(g)}
catch(e){blocked='Could not open the local save. '+String(e);g=fresh()}
const s=g.s,c=s.cfg,n=g.n,region=c.regions[s.meta.region],vocab=items(c,s.meta.region);
const word=(id:string)=>n.words.find(w=>w.course===c.quiz.activeCourse&&w.item===id);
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
const byId=(id:string)=>vocab.find(i=>i.id===id)!;
const summary=()=>visit(c,n,now(),s.meta.region);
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
  welcomeTimer=window.setTimeout(()=>{if(!expanded){welcome=undefined;$('homecoming')?.replaceChildren()}},5000);
}
function arrival(){
  if(!welcome)return '';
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
  if(!o||pref('dismiss.'+receiptKey())||tab===1&&(panel==='offers'||panel==='review'&&n.pending?.debrief))return '';
  return '<div class="floatOffer">'+btn('viewOffer',recoveryLine(o),false,'chipAction')+closeBtn('dismiss','Dismiss Debrief chip')+'</div>';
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
  return '<div class="land"><div class="scene"><div class="eyebrow">Region 01 <span>·</span> Day '+(Math.floor(s.now/86400000)+1)+'</div><h1>'+region.label+'</h1></div></div>'+
    '<div class="stats"><strong>'+icon('up')+'<span id="rate">'+rateText()+'</span></strong>'+
    btn('info',icon('time')+'<span id="clock">'+clockText()+'</span>'+icon('info'),false,'plain clock')+'</div>'+
    (help?'<div class="explain" role="tooltip">'+(s.managed.some(Boolean)?'Clock running. ':'Paused until you hire a manager. ')+
    'Earn 1 PD every '+s.survey.managedSecondsPerPD/60+' minutes for the first '+s.survey.clock.introTicks+' ticks, then every '+s.survey.clock.steadySec/60+' minutes. Your current offline PD limit is '+delay(s.capMs/1000)+'.</div>':'');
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
  const steps=w.rank<2?'<p>Stage '+Math.min(w.stage,c.mastery.masteredStage)+' / '+c.mastery.masteredStage+' · '+w.wins.length+' / 3 question types correct</p>':'';
  return '<div class="mastery"><div><b>'+labels[w.rank]+'</b><span>Mastery '+(before!==undefined&&before!==pct?before+'% → ':'')+pct+'%</span></div>'+bar(pct,100)+steps+'</div>';
}
function progressNote(q:Prompt){
  if(q.before===undefined)return '';
  const prize=q.unlocked?'<div class="unlock">'+mark(byId(q.unlocked),'front')+'<div><b>'+byId(q.unlocked).meaning+' unlocked</b><p>Ready in Study after this round</p></div></div>':'';
  return meter(q.id,q.before)+prize+(q.mastered&&!g.partner?'<p>Choose '+byId(q.id).meaning+' as a field partner in the Dex.</p>':'');
}
function learningPath(){
  const next=proposals(c,n,s.meta.region),seen=vocab.filter(i=>word(i.id)).length;
  if(!next.length&&seen===vocab.length)return '<p class="partnerHelp">Every name in this region is in your notebook.</p>';
  const entry=next.length?byId(next[0]):undefined;
  return '<div class="learningPath">'+(entry?mark(entry,'front'):icon('study'))+'<div><b>'+
    (entry?'Next up · '+entry.meaning:'Unlock the next name')+'</b><p>'+
    (seen?'Reach stage 3 and get all three question types right in reviews. Each first mastery unlocks a name.':'Start with '+c.quiz.initialNames+' names. Each first mastery unlocks another.')+
    ' No daily limit.</p></div></div>';
}
function inlineQueue(){
  const v=summary(),resume=!!n.pending;
  const message=resume?'Resume round':v.fresh?v.fresh+(v.fresh===1?' new name':' new names')+' · about '+v.fresh*10+' s':v.due?dueText(v.due):'All caught up';
  const sub=!resume&&v.fresh?'<small>'+(v.due?dueText(v.due)+' first':'All caught up on reviews')+'</small>':'';
  return btn('summary',icon('study')+'<span>'+message+sub+'</span>'+icon('next'),false,'inlineQueue');
}
function station(){
  return '<div class="section"><h2>Field survey</h2><div class="seg">'+[1,5,0].map(q=>btn('qty-'+q,q?'×'+q:'Max',false,qty===q?'sel':'')).join('')+'</div></div>'+
    '<div id="rows">'+s.count.map((_,i)=>row(i)).join('')+'</div>'+(s.managed[0]?'<div class="phoneGuide">'+guide()+'</div>':'');
}
function decorate(){
  const buttons=[...document.querySelectorAll<HTMLButtonElement>('#rows button:not(:disabled)')];
  const priority=buttons.find(b=>b.dataset.act?.startsWith('hire'))??buttons.find(b=>/^(start|buy)/.test(b.dataset.act!));
  for(const b of buttons)b.classList.toggle('afford',b===priority);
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
function practiceParts(){
  if(!part)return '';
  const {target,reverse,options,picked}=part,answered=picked>=0;
  return '<div class="section"><h2>Word parts</h2>'+btn('leavePart','Exit',false,'plain')+'</div><p>Practice only · No KP or schedule changes</p>'+
    '<article class="lesson question"><div class="eyebrow">'+(reverse?'Which part fits?':'What does this part mean?')+'</div>'+
    (reverse?'<h1>'+target.en+'</h1>':'<h1 lang="ja">'+target.jp+'</h1>')+'</article>'+
    (answered?feedback(options[picked]===target)+'<article class="row"><h2 lang="ja">'+target.jp+'</h2><p>'+target.reading+' · '+target.en+'</p></article>'+btn('partNext','Next part',false,'wide'):
    '<div class="choices">'+options.map((p,i)=>btn('partAnswer-'+i,reverse?'<span lang="ja">'+p.jp+'</span>':p.en,false,'option')).join('')+'</div>');
}
function feedback(right:boolean){
  return '<div role="status" class="result '+(right?'right':'wrong')+'">'+(right?'✓ Correct':'✕ Try again next time')+'</div>';
}
function session(){
  const r=n.pending!;
  if(r.preview)return recoveryHeader()+'<div class="section"><h2>Meet the names</h2><small>'+r.questions.length+(r.questions.length===1?' name':' names')+'</small></div>'+
    r.questions.map(q=>vocabulary(byId(q.id))).join('')+'<div class="actionDock">'+btn('continue','Ready to review '+icon('next'),false,'wide')+(s.receipt&&!r.debrief?btn('panel-offers','Debrief available',false,'textbtn'):'')+'</div>';
  const q=r.questions[r.at],item=byId(q.id),variant=layout(q,word(q.id)?.stage??0);
  const recovering=!!r.debrief||q.released!==undefined;
  const title=recoveryHeader()+'<div class="section"><h2>'+(recovering?'Debrief':r.partner?'Partner training':r.practice?'Practice':'Review')+'</h2><small>'+(r.at+1)+' / '+r.questions.length+(recovering||r.practice&&!r.rewarded?'':' · +'+r.paid+' KP')+'</small></div>'+bar(r.at+1,r.questions.length);
  const leave=r.practice&&!recovering?btn('leave','Leave practice',false,'textbtn'):s.receipt&&!recovering?btn('panel-offers','Debrief available',false,'textbtn'):'';
  if(q.result!==undefined)return title+feedback(q.result)+(q.released===undefined?'':'<p class="earnedRP">'+(q.result?'+'+cycleLabel(q.released).slice(1)+' recovered'+(s.receipt?'':' · Debrief complete'):'No RP this time · Your progress is safe')+'</p>')+vocabulary(item)+progressNote(q)+
    (r.practice?'':'<p>Next review in '+delay(Math.max(0,word(item.id)!.due-now()))+'</p>')+
    '<div class="actionDock">'+btn('continue',r.debrief?'Continue Debrief':r.at+1===r.questions.length?'Finish round':'Next name',false,'wide')+leave+'</div>';
  const prompt=variant==='mark'||variant==='recall'?mark(item,'art',true):variant==='both'?mark(item,'art',true)+'<h1>'+item.meaning+'</h1>':
    variant==='english'?'<h1>'+item.meaning+'</h1>':'<h1 lang="ja" class="'+(variant==='spaced'?'spaced':'')+'">'+item.kana+'</h1>';
  const cue=variant==='chooseMark'?'Choose the Pokémon':q.mode==='kanaToRomaji'?'Choose the romaji reading':q.mode==='nameToKana'?'Choose the kana':'Choose the English name';
  return title+'<article class="lesson question" data-variant="'+variant+'"><p>'+cue+'</p>'+prompt+'</article>'+
    '<div class="choices '+(q.mode==='nameToKana'?'japanese':'')+'">'+q.choices.map((x,j)=>{
      const opt=vocab.find(i=>answer(i,q.mode)===x)!;
      const label=variant==='chooseMark'?mark(opt,'art',true):q.mode==='nameToKana'?'<span lang="ja">'+x+'</span>':x;
      return btn('answer-'+j,label,false,'option')
    }).join('')+'</div>'+btn('hint','Show answer',false,'textbtn')+leave;
}
function study(){
  if(panel==='review'&&n.pending)return session();
  if(part)return practiceParts();
  const v=summary(),nav='<div class="section"><h2>Study</h2><b class="earn">'+n.earned+' KP today</b></div>'+
    subnav(['review','practice','offers'],['Review','Practice','Offers'],panel,'panel')+
    (roundSummary?'<p class="earn" role="status">'+roundSummary+'</p>':'');
  if(panel==='offers')return nav+'<div id="offers">'+notice()+offers()+'</div>';
  const extra=!v.due&&!v.fresh&&v.seen&&!n.pending?btn('extra','Practice round · Earn KP',false,'wide')+'<p class="extraHint">Practice favors weaker names. A miss can bring a review forward. Mastered names can gain or lose 25 points.</p>':'';
  if(panel==='practice')return nav+extra+partner()+'<p>Free drills · No KP or review changes</p>'+
    modes.map((m,i)=>btn('practice-'+i,icon(i===0?'study':i===1?'dex':'reading')+modeLabels[i]+icon('next'),!!n.pending,'mode')).join('')+
    btn('parts',icon('leaf')+'Word parts'+icon('next'),partList().length<2,'mode')+
    (partList().length<2?'<p>Meet names to collect at least two parts.</p>':'')+
    (n.pending?btn('panel-review','Resume your unfinished round',false,'wide'):'');
  return nav+'<article class="lesson"><div class="eyebrow">Greenbelt · '+v.seen+' / '+vocab.length+' seen</div><h2>'+dueText(v.due)+'</h2>'+
    (v.next!==null?'<p>Next '+(v.due?'batch':'review')+' in '+delay(v.next-now())+'</p>':'')+
    '<div class="quiet">'+(v.fresh?v.fresh+' new '+(v.fresh===1?'name':'names')+' · about '+v.fresh*10+' s':'')+(!v.due?(v.fresh?' · All caught up on reviews':'All caught up'):'')+'</div>'+
    learningPath()+(v.due||v.fresh?btn('begin',v.due?'Review now':v.fresh===1?'Learn new name':'Learn new names',false,'wide'):extra)+'</article>'+
    btn('panel-practice',icon('study')+'Free practice'+icon('next'),false,'mode')+
    (hasOffer()?btn('panel-offers',icon('star')+'Debrief available'+icon('next'),false,'mode purple'):'');
}
function buyCount(i:number){
  const room=c.economy.maxUnitsPerRow-s.count[i];
  if(qty)return Math.min(room,qty);
  let q=room;
  while(q&&s.cost(i,q)>s.rp)q--;
  return Math.max(Math.min(room,1),q);
}
function cycleBar(i:number){
  const x=cycle(s,i,hires[i]??0),owned=!!s.count[i],manual=owned&&!s.managed[i];
  const label=cycleLabel(owned?x.amount:B(s.survey.generators[i].cycleRP)*UNIT);
  const text='<span class="fill" style="width:'+100*x.phase/x.period+'%"></span><span class="yield">'+label+
    (owned?'':' / unit')+'</span>'+(manual&&!x.active?'<b class="tap">Tap</b>':'')+
    '<span class="seconds">'+x.remaining+'s</span>';
  const classes='cycle'+(owned?'':' previewCycle')+(x.period<5000?' fast':'');
  return manual?btn('launch-'+i,text,x.active,classes):'<div class="'+classes+'">'+text+'</div>';
}
function row(i:number){
  const item=s.survey.generators[i],count=s.count[i],hired=s.managed[i],m=s.manual[i],owned=count>0;
  const locked=i>0&&(!s.managed[i-1]||s.count[i-1]<c.economy.previousRowManagedUnits);
  const q=buyCount(i),price=q?s.cost(i,q):0n;
  const next=s.survey.milestones.find(x=>x.units>count);
  const desc=locked?'Manage '+c.economy.previousRowManagedUnits+' '+s.survey.generators[i-1].label.toLowerCase()+'s':
    hired?cycleLabel(rowRate(s,i)).slice(1)+'/s · Managed':m?'Surveying':owned?'Manual survey':'Manual · '+item.cycleSec+'s';
  const first=!owned&&i===0;
  const button=locked?'<span class="lock" aria-label="Locked">'+icon('lock')+'</span>':
    first?btn('start','Start survey<br><small>'+fmt(B(item.baseRP))+' RP</small>'):
    q?btn('buy-'+i,(owned?'+ '+q:'Buy '+q)+'<br><small>'+short(price)+' RP</small>',!s.can(price)):'<b>Max</b>';
  const hire=owned&&!hired?btn('hire-'+i,'Hire manager · '+short(B(item.managerRP))+' RP'+(item.managerPD?' + '+item.managerPD+' PD':''),!!m||!s.can(B(item.managerRP),item.managerPD),'wide soft hire'):'';
  const milestone=next?bar(count,next.units)+'<small>'+count+' / '+next.units+' · ×'+next.multiplier+' · +'+next.awardPD+' PD</small>':
    bar(1,1)+'<small>'+count+' owned · ×'+fmt(s.mult(i))+' · Complete</small>';
  return '<article data-row="'+i+'" class="row generator g'+i+(locked?' locked':'')+'"><div class="line"><div class="level">'+art(i)+
    '<b aria-label="'+count+' units owned">'+count+'</b></div><div class="grow"><h3>'+item.label+'</h3><p>'+desc+'</p></div>'+button+'</div>'+
    '<div class="track">'+cycleBar(i)+'</div><div class="milestone">'+milestone+'</div>'+hire+'</article>';
}
function notice(){
  const o=s.receipt;if(!o)return '';
  return '<article class="note"><div class="eyebrow">Debrief · '+delay(o.tierSec)+' coverage</div><h3>'+recoveryLine(o)+'</h3>'+
    '<p>About '+timer((o.required-o.correct)*10)+' to finish at 10 seconds per answer.</p><p>Each correct first try restores 1/'+o.required+' of the original pool instead of earning KP. Due reviews come first, then new names and practice.</p>'+
    '<p>Keep every payout. The remaining offer lasts until your next break of at least a minute.</p>'+
    btn('debrief',o.correct?'Resume Debrief':'Start Debrief')+'</article>';
}
function guide(){
  let line='Start your first survey. The notebook pays 5 RP after five seconds.';
  if(s.count[0]&&!s.managed[0])line=s.rp>=15n?'Hire the first manager to earn while you’re away.':'Finish three surveys and save 15 RP to hire your manager.';
  if(s.managed[0])line=s.count[0]<5?'Reach five notebooks to double their rate and earn 2 PD.':s.count[0]<10?'Ten managed notebooks unlock the camera trap.':'Open the Atlas to build facilities and file your habitat pages.';
  return '<div class="guide">'+icon('bolt')+'<div><b>'+(s.managed[0]?'Next objective':'Getting started')+'</b><p>'+line+'</p></div></div>';
}
function offers(){
  const b=c.bonuses,t=s.tier;
  const left=s.cacheLeft(now()),wait=(ms:number)=>ms>s.now?' · '+timer(Math.ceil((ms-s.now)/1000)):'';
  const a:[Bonus,string,string,boolean][]=[
    ['focus','Focus','×2 output for '+delay(t?.focusSec??b.focus.durationSec)+wait(s.nextFocus),s.now<s.nextFocus],
    ['supplyDrop','Supply Drop','+'+short(s.automated*B(t?.supplySec??b.supplyDrop.baseSeconds)/UNIT)+' RP',s.now<s.nextSupply],
    ['dataCache','Data Cache','+'+(t?.cachePD??b.dataCache.awardPD)+' PD · '+left+' left today'+(left?wait(s.nextCache):''),!left||s.now<s.nextCache],
    ['hatchAssist','Hatch Assist','Cut up to '+delay(t?.hatchSec??b.hatchAssist.reduceSec),s.hatchLeft<=0||s.assisted]];
  return a.map(([k,title,desc,off])=>'<article class="row line"><div class="grow"><b>'+title+'</b><p>'+desc+'</p></div>'+btn('offer-'+k,b[k].costKP+' KP',off||!s.managed.some(Boolean)||s.kp<B(b[k].costKP))+'</article>').join('');
}
function dex(){
  const stats=updateMastery(g),parts=partList(),current=vocab.find(x=>x.id===selected);
  const header='<div class="section"><h2>Regional Dex</h2><b>'+stats.mastered+' / '+vocab.length+'</b></div>'+
    subnav(['dex','bank'],['Collection','Word bank · '+parts.length],collection,'collection');
  if(collection==='bank')return header+(parts.length?btn('parts','Practice word parts',parts.length<2,'wide'):'<p>Meet new names in Study to collect word parts here.</p>')+
    parts.map((p,j)=>'<article class="row bank"><h2 lang="ja">'+p.jp+'</h2><div>'+(p.reading===p.jp?'':'<span lang="ja">'+p.reading+'</span>')+'<p>'+p.en+'</p></div>'+
      btn('fromBank-'+j,'Source',false,'plain')+'</article>').join('');
  const live=vocab.reduce((sum,i)=>sum+(word(i.id)?masteryPercent(word(i.id)!):0),0)/vocab.length;
  const next=proposals(c,n,s.meta.region);
  return header+'<article class="lesson dexStats"><div class="section"><b>Regional mastery</b><strong>'+live.toFixed(1)+'%</strong></div>'+bar(live,100)+
    '<p>'+stats.mastered+' mastered · '+stats.gold+' Gold · +'+stats.studyBps/100+'% RP</p>'+
    '<details><summary>How mastery works</summary><p>Get all three question types right on scheduled reviews and reach stage 3. Each first mastery unlocks a new name.</p><p>After that, a miss or reveal costs 25 points. A correct answer restores 25. Your badge, unlocked names and RP bonus are permanent. Regional mastery averages every name, including unseen ones.</p></details></article>'+
    (!stats.mastered||(!current&&g.partner)?partner():'')+
    (!current&&stats.mastered&&!g.partner?'<p class="partnerHelp">Tap any Mastered or Gold name to choose a field partner and train together.</p>':'')+
    (current&&word(current.id)?'<section id="entry">'+vocabulary(current)+
    meter(current.id)+'<p>'+(word(current.id)!.due<=now()?'Due now':'Review in '+delay(word(current.id)!.due-now()))+'</p>'+
    (word(current.id)!.rank>=2?
      (g.partner===current.id?partner()+'<p class="partnerHelp">Choose another Mastered or Gold name below to switch partners.</p>':
      '<p class="partnerHelp">Train with '+current.meaning+' and up to two of your weakest names. Practice can restore lost mastery. No KP or review changes.</p>'+
      btn('partner-'+current.id,g.partner?'Switch to '+current.meaning:'Choose partner',false,'wide')):'')+'</section>':'')+
    '<div class="dex">'+vocab.map(i=>{
      const w=word(i.id),rank=w?.rank??-1;
      return btn('dex-'+i.id,mark(i,'art',false,rank<1)+'<b>'+(rank<0?(next.includes(i.id)?'Ready':'Unseen'):i.meaning)+'</b><small>'+(w?(g.partner===i.id?'★ ':'')+labels[w.rank]+' · '+masteryPercent(w)+'%':next.includes(i.id)?'In Study':'—')+'</small>',!w,'tile rank'+rank)
    }).join('')+'</div>';
}
const facility:Record<Site,[string,string]>={
  camp:['Ranger Camp','Extend data storage to 8h, then 24h with managed G5.'],
  garden:['Berry Garden','Boost one managed row by 50%.'],
  nursery:['Nursery','Hatch a free unit on a managed row below 25.'],
  lab:['Fossil Lab','Trade stored RP for 12 PD per analysis.'],
  museum:['Field Museum','File five pages to bind your volume.']};
function atlas(){
  return '<div class="section"><h2>Habitat Atlas</h2><b>'+s.pages.size+' / 5</b></div>'+
    '<p>'+ (s.bound?'Volume complete · '+region.volume:'Build your facilities, then file each habitat page.')+'</p>'+
    sites.map(k=>{
      const [title,desc]=facility[k],o=s.opened.has(k),x=s.ind[k];
      const choices=k==='garden'||k==='nursery'?s.count.map((_,i)=>btn(k+'-'+i,'G'+(i+1)+(k==='garden'&&s.garden===i?' ✓':''),k==='garden'?!s.managed[i]||s.canMove>s.now||s.garden===i:!s.eligible(i)||s.hatchLeft>0,'mini')).join(''):'';
      const gate=k==='camp'||k==='garden'?'Manage '+(s.opened.has('camp')||s.opened.has('garden')?'G4':'G3'):k==='nursery'?'Manage G4 and build Camp or Garden':k==='lab'?'Manage G5 and build all three earlier sites':'Build Lab and reach 10 G5';
      return '<article class="row"><div class="section"><h3>'+title+'</h3>'+(o?icon('done'):'')+'</div><p>'+desc+'</p>'+
      (!o?btn('site-'+k,s.ready(k)?short(B(x.priceRP))+' RP + '+x.pricePD+' PD':gate,!s.ready(k)||!s.can(B(x.priceRP),x.pricePD),'wide'):
      (k==='lab'?'<div class="split lab">'+btn('analyze-'+s.quote,'Analyze · '+short(s.quote)+' RP',!s.maxTrade.count,'soft')+
        btn('trade','Trade max · '+fmt(s.maxTrade.count),!s.maxTrade.count)+'</div>':
      k==='museum'?region.pages.map((p,i)=>btn('file-'+i,p+' · G'+(i+1)+' ×'+s.goals[i]+' · '+(s.pages.has(i)?'Filed':s.ind.museum.pagePD[i]+' PD'),s.pages.has(i)||s.count[i]<s.goals[i]||s.pd<B(s.ind.museum.pagePD[i]),'wide')).join(''):
      '<div class="group">'+choices+'</div>'+(k==='nursery'?'<p>'+(s.finishedHatch?'Complete':s.hatchLeft?'Hatch in '+delay(s.hatchLeft/1000):'Ready to claim')+'</p>':'')))+'</article>'
    }).join('');
}
let pasted='',draft='',offer=s.maxTrade;
function dialog(title:string,body:string){
  return '<div class="veil"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="title"><div class="section"><h2 id="title">'+title+'</h2>'+
    btn('close',icon('close')+'<span class="sr">Close</span>',false,'plain')+'</div>'+body+'</section></div>';
}
function popup(){
  if(!overlay)return '';
  const r=rows[ledgerIndex],v=r.values,back=g.recent;
  if(overlay==='ledger')return dialog('Opening ledger','<p>Replay the original no-study route. Your live save keeps running separately.</p>'+
    '<p>At 00:00 buy a notebook. Survey three times, then hire at 00:15.</p>'+
    '<div class="lesson"><div class="eyebrow">'+elapsed(r.sec).slice(3)+' · '+(ledgerIndex+1)+' / '+rows.length+'</div><h3>'+r.action+'</h3><h2>'+fmt(v[2])+' RP</h2><p>+'+fmt(v[0])+' earned · '+fmt(v[1])+' spent</p><p>'+fmt(v[3])+' RP/s · '+v[4]+' PD</p></div>'+
    '<div class="split">'+btn('prev','Previous',ledgerIndex===0,'soft')+btn('next','Next entry',ledgerIndex===rows.length-1)+'</div>'+btn('last','Jump to 30:00',false,'textbtn'));
  if(overlay==='backup')return dialog('Save & restore','<p>Keep a copy of your station, study progress and current round. Save version 3 · economy '+c.balanceVersion+'</p>'+
    btn('copy','Copy save to clipboard',false,'wide')+'<p id="copyStatus" role="status"></p><textarea readonly hidden aria-label="Copy this save" id="manual"></textarea>'+
    '<label for="paste">Restore a backup</label><textarea id="paste" placeholder="Paste your save here" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="1000000"></textarea>'+
    '<p class="warning" id="problem" role="alert"></p>'+btn('check','Check backup',false,'wide soft'));
  if(overlay==='restore'){
    const data=inspectSave(draft);
    return dialog('Restore this save?', '<p>Greenbelt · '+new Date(data.stamp).toLocaleString()+'</p><article class="lesson"><div class="eyebrow">Saved balance</div>'+
      '<h2>'+fmt(data.s.rp)+' RP</h2><p>'+fmt(data.s.pd)+' PD · '+fmt(data.s.kp)+' KP · '+data.n.words.length+' seen</p></article>'+
      '<p>This replaces progress on this device. Time away will be credited once, starting from the backup.</p>'+
      '<div class="split">'+btn('back','Cancel',false,'soft')+btn('restore','Replace save')+'</div>');
  }
  if(overlay==='trade')return dialog('Trade max','<p>'+fmt(offer.count)+(offer.count===1n?' analysis':' analyses')+' at '+fmt(offer.price)+' RP each</p>'+
    '<article class="lesson"><div class="eyebrow">Fossil Lab</div><h2>+'+fmt(offer.pd)+' PD</h2><p>Spend '+fmt(offer.total)+' RP · '+fmt(s.rp-offer.total)+' RP left at quote</p></article>'+
    '<div class="split">'+btn('close','Cancel',false,'soft')+btn('confirm','Confirm trade')+'</div>');
  return dialog('Settings','<p>Theme follows your device automatically.</p>'+
    '<p>Each first mastery unlocks another name in Study. No daily limit.</p>'+
    btn('toggleWelcome','Welcome-back toast <b>'+(quiet?'Off':'On')+'</b>',false,'wide soft')+
    '<div class="spriteConfig"><b>Pokémon sprites</b><p>'+spriteSource()+'</p><label class="importPack">Load PKMN.NETSR4.zip<input type="file" accept=".zip" id="spritePack"></label><p id="spriteStatus" role="status">Optional · Install the full pack offline on this device.</p></div>'+
    btn('backup',icon('save')+' Save & restore',false,'mode')+btn('ledger',icon('history')+' Opening ledger',false,'mode')+
    '<p>Word origins adapted from Bulbapedia contributors · <a href="https://creativecommons.org/licenses/by-nc-sa/2.5/" target="_blank" rel="noopener">CC BY-NC-SA 2.5</a></p>');
}
async function copyBackup(){
  const area=$('manual') as HTMLTextAreaElement,status=$('copyStatus'),text=exportSave(g);
  area.hidden=true;
  try{await navigator.clipboard.writeText(text);status.textContent='Save copied. Store it somewhere safe.'}
  catch{area.hidden=false;area.value=text;area.focus();area.select();status.textContent='Clipboard unavailable. Copy the selected text below.'}
}
function render(){
  const active=tab===1&&(panel==='review'&&n.pending||part);
  document.body.classList.toggle('studying',!!active);
  if(blocked){$('app').innerHTML='<div class="dialog"><h2>Save paused</h2><p id="error"></p><button data-act="reload">Reload</button></div>';$('error').textContent=blocked;return}
  const toast=arrival(),float=debrief();
  const nav=tabs.map((t,i)=>btn('tab-'+i,icon(t.toLowerCase())+t+(i===1?'<span id="due"></span>':''),false,i===tab?'current':'')).join('');
  $('app').innerHTML='<div class="shell" '+(overlay?'inert':'')+'><header><div class="head"><div class="brand"><img src="icon.svg" alt="Kotoba Quest emblem"><span>Kotoba Quest</span></div>'+
    '<div id="wallet">'+wallet()+'</div><div class="tools">'+btn('ledger',icon('history')+'<span>Ledger</span>',false,'plain')+btn('backup',icon('save')+'<span>Save</span>',false,'plain')+btn('settings',icon('settings')+'<span class="sr">Settings</span>',false,'plain')+'</div></div><div id="homecoming" aria-live="polite">'+toast+'</div></header>'+
    '<main><aside>'+hero()+(tab===0?'<div id="inline">'+inlineQueue()+'</div>'+partner(true)+(s.managed[0]?'<div class="desktopGuide">'+guide()+'</div>':guide()):'')+
    '</aside>'+
    '<section class="content">'+[station,study,dex,atlas][tab]()+'</section></main>'+
    '<div id="float">'+float+'</div><nav>'+nav+'</nav></div>'+popup();
  document.body.classList.toggle('floating',!!float);
  if(overlay==='backup')($('paste') as HTMLTextAreaElement).value=pasted;
  if(overlay)document.querySelector<HTMLButtonElement>('.dialog button')?.focus({preventScroll:true});
  if(tab===1&&panel==='review'&&n.pending&&!n.pending.preview){
    const r=n.pending,p=r.questions[r.at];lastVariant=layout(p,word(p.id)?.stage??0);pref('last',lastVariant);
  }
  decorate();refreshCounters();
  if(tab!==0||overlay)endings.length=0;else paintCycles();
}
function refreshCounters(){
  if(blocked)return;
  const due=summary().due;
  $('due').textContent=due?String(due):'';
  $('clock').textContent=clockText();$('rate').textContent=rateText();
  const temp=document.createElement('div');temp.innerHTML=wallet();
  if($('wallet').textContent!==temp.textContent)$('wallet').innerHTML=temp.innerHTML;
}
function burst(amount:bigint){
  if(amount<=0n||document.hidden||tab!==0||overlay)return;
  const span=document.createElement('span');span.textContent='+'+short(amount)+' RP';$('effects').appendChild(span);
  setTimeout(()=>span.remove(),1150);
}
function openStudy(mode?:Mode,extra?:Extra){
  $('toast').classList.remove('show');tab=1;panel='review';part=undefined;openRound(c,n,now(),s.meta.region,lastVariant,mode,Math.random,extra);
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
      if(secs.textContent!==text)secs.textContent=text;
    }
  }
}
function animateStation(){
  if(bg||blocked||tab!==0||overlay)return;
  const time=s.now+Math.max(0,Date.now()-g.stamp);
  if(s.manual.some(m=>m&&m.end<=time))liveTick();
  else paintCycles();
}
function refreshRows(){
  const list=$('rows');
  for(let i=0;i<s.count.length;i++){
    const node=list.children[i];
    const launch=node.querySelector<HTMLButtonElement>('[data-act^="launch"]');
    // Only reconstruct a card on a manual state transition. Continuous
    // progress and price updates must preserve focus and floating feedback.
    if(launch&&launch.disabled!==!!s.manual[i]){node.outerHTML=row(i);continue}
    const buy=node.querySelector<HTMLButtonElement>('[data-act^="buy"]');
    if(buy){
      const q=buyCount(i),price=s.cost(i,q);
      buy.disabled=!s.can(price);
      if(!qty){
        const html=(s.count[i]?'+ ':'Buy ')+q+'<br><small>'+short(price)+' RP</small>';
        if(buy.innerHTML!==html)buy.innerHTML=html;
      }
    }
    const hire=node.querySelector<HTMLButtonElement>('.hire'),item=s.survey.generators[i];
    if(hire)hire.disabled=!!s.manual[i]||!s.can(B(item.managerRP),item.managerPD);
    if(s.managed[i]){
      const label=node.querySelector('.yield')!,text=cycleLabel(cycle(s,i,hires[i]??0).amount);
      if(label.textContent!==text){
        label.textContent=text;
        node.querySelector('.grow p')!.textContent=cycleLabel(rowRate(s,i)).slice(1)+'/s · Managed';
      }
    }
  }
  paintCycles();decorate();
}
function liveTick(){
  if(bg||blocked)return;
  const previous=summary();
  elapse(g,Date.now());if(g.stamp-savedAt>=5000)save();
  if(blocked)return;
  refreshCounters();
  if(overlay||document.querySelector('button:active'))return;
  if(tab===0){
    refreshRows();
    if(previous.due!==summary().due||previous.fresh!==summary().fresh)$('inline').innerHTML=inlineQueue();
  }else if(tab===1&&!part&&!n.pending&&panel==='review'&&(previous.due!==summary().due||previous.fresh!==summary().fresh))render();
  else if(tab===3||tab===1&&panel==='offers'){
    if(!document.querySelector('button:focus-visible')&&(tab===3||s.now%5000<1000))render();
  }
}
function act(action:string){
  if(action==='reload'){location.reload();return}
  if(blocked||bg)return;
  elapse(g,Date.now());const before=s.rp;
  const [k,arg]=action.split('-'),i=Number(arg);
  roundSummary='';
  if(k==='copy'){save();if(!blocked)void copyBackup();return}
  if(k==='check'){
    pasted=($('paste') as HTMLTextAreaElement).value;
    try{inspectSave(pasted);draft=pasted;overlay='restore'}
    catch(e){$('problem').textContent=(e as Error).message;return}
  }else if(k==='restore'){
    restoreSave(draft,g,localStorage);bg=true;location.reload();return;
  }else if(k==='backup'||k==='back'){overlay='backup';draft=''}
  else if(k==='arrival'){expanded=true;clearTimeout(welcomeTimer);$('homecoming').innerHTML=arrival();return}
  else if(k==='dismissWelcome'){welcome=undefined;$('homecoming').replaceChildren();return}
  else if(k==='dismiss'){pref('dismiss.'+receiptKey(),'1');$('float').replaceChildren();document.body.classList.remove('floating');return}
  else if(k==='settings')overlay='settings';
  else if(k==='toggleWelcome'){quiet=!quiet;pref('welcome',quiet?'off':'on');if(quiet)welcome=undefined}
  else if(k==='summary'){tab=1;part=undefined;panel='review';window.scrollTo(0,0)}
  else if(k==='info')help=!help;
  else if(k==='viewOffer'){tab=1;panel='offers';part=undefined;window.scrollTo(0,0)}
  else if(k==='panel'){panel=arg;part=undefined}
  else if(k==='collection'){collection=arg;selected=''}
  else if(k==='showPartner'){tab=2;collection='dex';selected=g.partner??vocab.find(i=>(word(i.id)?.rank??0)>=2)!.id;window.scrollTo(0,0)}
  else if(k==='train'){
    requireOk(g.partner&&!n.pending,'Finish your current round first');
    openStudy(undefined,{partner:g.partner});window.scrollTo(0,0);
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
  else if(k==='file')s.file(i);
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
  else if(k==='begin'||k==='practice'){openStudy(k==='practice'?modes[i]:undefined);window.scrollTo(0,0)}
  else if(k==='leave'&&n.pending?.practice){delete n.pending;panel='practice'}
  else if(k==='continue'){
    const round=n.pending!,recover=round.debrief,wasRecovery=round.questions[round.at].released!==undefined;
    advance(n);
    if(!n.pending){
      if(recover&&s.receipt)openStudy(undefined,s.receipt);
      else if(wasRecovery){panel='review';roundSummary='Debrief complete'}
      else if(round.partner){panel='practice';roundSummary='Training complete · '+round.questions.filter(q=>q.result).length+' / '+round.questions.length+' correct'}
      else if(round.practice&&!round.rewarded){panel='practice';roundSummary='Practice complete'}
      else roundSummary='Round complete · +'+round.paid+' KP';
    }
  }else if(k==='answer'||k==='hint'){
    const r=n.pending!,q=r.questions[r.at];
    s.kp+=B(submit(c,n,now(),k==='answer'?q.choices[i]:'',k==='hint',s));updateMastery(g);
  }
  save();render();
  if(['start','buy','hire'].includes(k))document.querySelector('[data-row="'+(k==='start'?0:i)+'"]')?.classList.add('bought');
  if(['dex','fromBank','showPartner','partner'].includes(k))$('entry')?.scrollIntoView({block:'nearest'});
  if(k==='fromBank')$('entry')?.querySelector('details')?.setAttribute('open','');
  if(s.rp>before)burst(s.rp-before);
  if(tab===1&&n.pending&&k!=='tab')window.scrollTo(0,0);
}
function safe(action:string){
  try{act(action)}catch(e){tip((e as Error).message);render()}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)safe('close')});
document.addEventListener('input',e=>{if((e.target as Element).id==='paste')pasted=(e.target as HTMLTextAreaElement).value});
document.addEventListener('click',e=>{const b=(e.target as Element).closest<HTMLButtonElement>('button[data-act]');if(b&&!b.disabled)safe(b.dataset.act!)});
document.addEventListener('change',async e=>{
  const input=e.target as HTMLInputElement;
  if(input.id!=='spritePack'||!input.files?.length)return;
  const status=$('spriteStatus');status.textContent='Checking front sprites…';
  try{await installPack(input.files[0]);render();tip('151 sprites installed')}
  catch{status.textContent='Could not install this pack. Choose the original PKMN.NETSR4.zip.'}
});
function hide(){if(bg||blocked)return;elapse(g,Date.now());bg=true;endings.length=0;save()}
function resume(){
  if(!bg||document.hidden||blocked)return;
  bg=false;elapse(g,Date.now(),true);showReturn();save();render();
}
document.addEventListener('visibilitychange',()=>document.hidden?hide():resume());
window.addEventListener('pagehide',hide);window.addEventListener('pageshow',resume);

window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&JSON.parse(e.newValue).revision>g.revision){blocked='The station changed in another tab. Reload to use that save.';render()}});
document.addEventListener('error',e=>{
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
window.addEventListener('storage',e=>{if(e.key===prefKey+'dismiss.'+receiptKey()&&e.newValue){$('float').replaceChildren();document.body.classList.remove('floating')}});
showReturn();
if(!blocked)save();
render();window.setInterval(liveTick,1000);window.setInterval(animateStation,100);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>tip('Offline cache unavailable. Keep this tab open.'));
