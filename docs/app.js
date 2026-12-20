import {B,UNIT,sites,          config,requireOk} from './engine.js';
import {KEY,unpack,elapse,commit,fresh,updateMastery,exportSave,inspectSave,restoreSave,         } from './save.js';
import {rows as expected,ledger} from './ledger.js';
import {begin,submit,advance,items,visit,         } from './study.js';
import {labels} from './progression.js';
const rows                =[];
ledger(config(),'plain',true,rows);
const $=(id       )=>document.getElementById(id) ;
const paths                      ={
 save:'M5 3h11l4 4v14H4V3h1M8 3v6h8V3M8 21v-8h8v8',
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
const icon=(key       )=>'<svg class="ico" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
const equipment=[
 '<g transform="rotate(-12 28 28)"><rect x="12" y="9" width="32" height="39" rx="4" fill="#fff5d0"/><rect x="12" y="6" width="32" height="37" rx="4" fill="#6fc69c"/><path d="M19 6v37M10 15h6m-6 9h6m-6 10h6"/><path fill="#fff0af" d="M26 29q-3-12 12-13 1 15-12 13Z"/><path d="M24 33l9-11"/></g>',
 '<path d="M17 17l4-7h14l4 7" fill="#f2a052"/><rect x="6" y="16" width="44" height="30" rx="6" fill="#ffc86a"/><circle cx="28" cy="31" r="12" fill="#fff3c0"/><circle cx="28" cy="31" r="8" fill="#487771"/><path d="M12 22h3m11 6 2-1" stroke="#fff9e2"/>',
 '<path d="M16 46H42M26 33l-4 13m8-13 6 13M9 13a19 19 0 1029 26z" fill="#92c8e5"/><path d="M22 25 35 13M33 6q12 0 14 12M33 1q16 0 19 17"/><circle cx="35" cy="13" r="4" fill="#f19c48"/>',
 '<rect x="15" y="20" width="26" height="15" rx="7" fill="#f49a6f"/><path d="M16 25H8V14M1 14h15M40 25h8V14m-8 0h15M20 35l-4 9M36 35l4 9"/><circle cx="28" cy="29" r="5" fill="#fff3c0"/>',
 '<path d="M5 24q6-16 25-16 14 0 21 14-7 14-22 14Q12 36 5 24Z" fill="#b4a8dc"/><path d="M6 23h44M8 23l-5-8v16zM20 35l3 8h11l3-8M29 9q-12 14 0 26M29 9q14 14 0 26" fill="#f8e4b7"/>'
];
const art=(i       )=>'<div class="art a'+i+'"><svg viewBox="0 0 56 56" stroke="#25473d" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="none">'+equipment[i]+'</svg></div>';
const fmt=(n              )=>n.toLocaleString('en-US');
function short(n       ){
  for(const [v,s] of [[1000000000000n,'T'],[1000000000n,'B'],[1000000n,'M'],[10000n,'K']]         )
    if(n>=v)return (Number(n*100n/(s==='K'?1000n:v))/100).toLocaleString('en-US')+s;
  return fmt(n);
}
const elapsed=(seconds       )=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,Math.floor(seconds)%60].map(x=>String(x).padStart(2,'0')).join(':');
const delay=(sec       )=>sec>=86400?Math.ceil(sec/86400)+'d':sec>=3600?Math.ceil(sec/3600)+'h':sec>=60?Math.ceil(sec/60)+' min':Math.ceil(sec)+'s';
const btn=(key       ,label       ,disabled=false,classes='')=>'<button type="button" data-act="'+key+'" class="'+classes+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const bar=(n       ,d       )=>'<progress value="'+Math.min(n,d)+'" max="'+d+'"></progress>';
const tabs=['Station','Study','Dex','Atlas'],modes       =['kanaToName','nameToKana','kanaToRomaji'];
const modeLabels=['Kana → English','English → Kana','Kana → Romaji'];
let tab=0,qty=1,overlay='',ledgerIndex=0,tipTimer=0,blocked='',selected='',savedAt=0,bg=document.hidden;
let g     ;
try{const raw=localStorage.getItem(KEY);g=raw?unpack(raw):fresh();elapse(g,Date.now(),true);updateMastery(g);commit(g,localStorage)}
catch(e){blocked='Could not open the local save. '+String(e);g=fresh()}
const s=g.s,c=s.cfg,n=g.n,region=c.regions[s.meta.region],vocab=items(c,s.meta.region);
const word=(id       )=>n.words.find(w=>w.course===c.quiz.activeCourse&&w.item===id);
const now=()=>Math.floor(g.stamp/1000);
const tip=(msg       )=>{$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(tipTimer);tipTimer=window.setTimeout(()=>$('toast').classList.remove('show'),3100)};
function save(){
  if(blocked)return;
  try{commit(g,localStorage);s.events.length=0;savedAt=g.stamp}
  catch(e){blocked='Saving paused. '+String(e);render()}
}
function hero(){
  return '<section class="hero"><div class="scene"><div class="eyebrow">Region 01 &nbsp; / &nbsp; Day '+(Math.floor(s.now/86400000)+1)+'</div><h1>'+region.label+'</h1></div>'+
    '<div class="wallet"><div><small>'+icon('leaf')+' Research</small><strong title="'+fmt(s.rp)+' RP">'+short(s.rp)+' <em>RP</em></strong></div>'+
    '<div><small>'+icon('atlas')+' Data</small><strong>'+short(s.pd)+' <em>PD</em></strong></div>'+
    '<div><small>'+icon('star')+' Knowledge</small><strong>'+short(s.kp)+' <em>KP</em></strong></div></div>'+
    '<div class="rate"><span>'+icon('up')+' '+short(s.automated*(s.focusUntil>s.now?2n:1n)/UNIT)+' RP/s</span><span>'+icon('time')+' '+elapsed(s.now/1000)+'</span></div></section>';
}
function buyCount(i       ){
  const room=c.economy.maxUnitsPerRow-s.count[i];
  if(qty)return Math.min(room,qty);
  let q=room;
  while(q&&s.cost(i,q)>s.rp)q--;
  return Math.max(Math.min(room,1),q);
}
function row(i       ){
  const item=s.survey.generators[i],count=s.count[i],hired=s.managed[i],m=s.manual[i],owned=count>0;
  const locked=i>0&&(!s.managed[i-1]||s.count[i-1]<c.economy.previousRowManagedUnits);
  const q=buyCount(i),price=q?s.cost(i,q):0n;
  const next=s.survey.milestones.find(x=>x.units>count);
  const desc=locked?'Manage '+c.economy.previousRowManagedUnits+' '+s.survey.generators[i-1].label.toLowerCase()+'s':hired?short(s.row(i)/UNIT)+' RP/s · Managed':owned?fmt(B(item.cycleRP)*B(count)*s.mult(i))+' RP every '+item.cycleSec+'s':item.cycleRP+' RP every '+item.cycleSec+'s';
  const first=!owned&&i===0;
  const button=locked?'<span class="lock" aria-label="Locked">'+icon('lock')+'</span>':
    first?btn('start','Start survey<br><small>10 RP</small>'):
    q?btn('buy-'+i,(owned?'+ '+q:'Buy '+q)+'<br><small>'+short(price)+' RP</small>',!s.can(price)):'<b>Max</b>';
  return '<article class="row '+(locked?'locked':'')+'"><div class="line">'+art(i)+'<div class="grow"><h3>'+item.label+(owned?' <mark>×'+count+'</mark>':'')+'</h3><p>'+desc+'</p></div>'+button+'</div>'+
    (owned&&!hired?'<div class="split">'+btn('launch-'+i,m?'Surveying · '+Math.ceil((m.end-s.now)/1000)+'s':'Survey · '+item.cycleSec+'s',!!m,'soft')+btn('hire-'+i,'Hire · '+short(B(item.managerRP))+' RP'+(item.managerPD?' + '+item.managerPD+' PD':''),!!m||!s.can(B(item.managerRP),item.managerPD))+'</div>':'')+
    (m?bar(item.cycleSec*1000-m.end+s.now,item.cycleSec*1000):'')+
    (hired&&next?'<div class="milestone">'+bar(count,next.units)+'<small>'+count+' / '+next.units+' · +'+next.awardPD+' PD</small></div>':'')+'</article>';
}
function notice(){
  const o=s.receipt;
  if(!o||s.now>=o.expires)return '';
  return '<article class="note"><div class="eyebrow">Debrief · '+delay((o.expires-s.now)/1000)+' left</div><h3>Restore '+short(o.amount/UNIT)+' RP</h3><p>Full rate for the first '+delay(o.coveredMs/1000)+' of your trip. Already-paid RP is excluded.</p>'+
    btn('debrief','Debrief · '+o.costKP+' KP',s.kp<B(o.costKP))+'</article>';
}
function guide(){
  let line='Start your first survey. The notebook pays 5 RP after five seconds.';
  if(s.count[0]&&!s.managed[0])line=s.rp>=15n?'Hire the first manager to earn while you’re away.':'Finish three surveys and save 15 RP to hire your manager.';
  if(s.managed[0])line=s.count[0]<5?'Reach five notebooks to double their rate and earn 2 PD.':s.count[0]<10?'Ten managed notebooks unlock the camera trap.':'Open the Atlas to build facilities and file your habitat pages.';
  return '<div class="guide">'+icon('bolt')+'<div><b>'+(s.managed[0]?'Next objective':'Getting started')+'</b><p>'+line+'</p></div></div>';
}
function station(){
  return notice()+'<div class="section"><h2>Field Survey</h2><div class="seg">'+[1,5,0].map(q=>btn('qty-'+q,q?'×'+q:'Max',false,qty===q?'sel':'')).join('')+'</div></div>'+
    s.count.map((_,i)=>row(i)).join('')+'<p class="caption">Current balance · '+fmt(s.rp)+' RP</p>';
}
const summary=()=>visit(c,n,now(),s.meta.region);
const dueText=(count       )=>count+(count===1?' word due':' words due');
function visitStrip(){
  const v=summary();
  return btn('summary',icon('study')+'Visit summary<span>'+(v.pending==='resume'?'Resume round':v.due?dueText(v.due):'All caught up')+'</span>'+icon('next'),false,'visit');
}
function queueCard(){
  const v=summary();
  const title=v.caughtUp?'All caught up':v.due?dueText(v.due):'Finish your round';
  const action=v.pending==='resume'?'Resume '+(n.pending?.practice?'practice':'round'):v.due?'Review now':v.fresh?'Learn new names':'';
  const next=v.next===null?'':'<p>Next '+(v.due?'batch':'review')+' in '+delay(v.next-now())+'</p>';
  return '<article class="lesson queue"><div class="eyebrow">'+(v.caughtUp?icon('done')+' 0 words due':'Study · '+region.label)+'</div>'+
    '<h2>'+title+'</h2><p>'+v.fresh+' new available · '+v.seen+' / '+vocab.length+' seen</p>'+next+
    (action?btn(overlay==='return'?'review':'begin',action+icon('next'),false,'wide'):'')+'</article>';
}
function study(){
  const r=n.pending;
  if(!r){
    return '<h2>Study</h2>'+queueCard()+'<p>'+n.earned+' / '+c.quiz.kpDailyLimit+' KP today</p>'+bar(n.earned,c.quiz.kpDailyLimit)+
      '<h3 class="sub">Practice a reading</h3><p>Choose any mode. Practice leaves your schedule and KP unchanged.</p>'+
      modes.map((m,i)=>btn('practice-'+i,'<strong>' + ['カ','A','ā'][i]+'</strong>'+modeLabels[i]+icon('next'),false,'mode')).join('')+
      '<h3 class="sub">Spend knowledge</h3>'+notice()+offers();
  }
  if(r.preview)return '<h2>Meet the names</h2><p>Read each Japanese name and its pronunciation before the first question.</p>'+
    r.questions.map(q=>{const i=vocab.find(v=>v.id===q.id) ;return '<article class="row"><h2 lang="ja">'+i.kana+'</h2><b>'+i.meaning+' · '+i.romaji+'</b><p>'+i.hint+'</p></article>'}).join('')+btn('continue','Ready to review',false,'wide');
  const q=r.questions[r.at],i=vocab.find(x=>x.id===q.id) ,result=q.result;
  const input=q.mode==='kanaToRomaji';
  return '<div class="section"><h2>'+(r.practice?'Practice':'Review')+'</h2><small>'+(r.at+1)+' / '+r.questions.length+(r.practice?'':' · +'+r.paid+' KP')+'</small></div>'+
    '<article class="lesson question"><div class="eyebrow">'+modeLabels[modes.indexOf(q.mode)]+'</div><h1>'+ (q.mode==='nameToKana'?i.meaning:i.kana)+'</h1></article>'+
    (result!==undefined?'<article class="row feedback"><b>'+(result?'Correct!':'Let’s look again')+'</b><h2>'+i.kana+'</h2><strong>'+i.meaning+' · '+i.romaji+'</strong><p>'+i.hint+'</p>'+
    (!r.practice?'<p>Next review in '+delay(word(i.id) .due-now())+'</p>':'')+'</article>'+btn('continue',r.at+1===r.questions.length?'Finish round':'Next name',false,'wide'):
    (input?'<form id="typing"><input id="reading" aria-label="Romaji reading" autocomplete="off" placeholder="Type the sounds in romaji" spellcheck="false" autocapitalize="off"><p>Use doubled vowels for long sounds, for example aa for ā.</p><button class="wide">Check reading</button></form>':
    '<div class="choices">'+q.choices.map((x,j)=>btn('answer-'+j,x,false,'option')).join('')+'</div>')+
    btn('hint','Show answer',false,'textbtn'))+(r.practice?btn('leave','Leave practice',false,'textbtn'):'');
}
function offers(){
  const b=c.bonuses,t=s.tier;
  const a                                         =[
    ['focus','Focus','×2 output for '+delay(t?.focusSec??b.focus.durationSec),s.now<s.nextFocus],
    ['supplyDrop','Supply Drop','+'+short(s.automated*B(t?.supplySec??b.supplyDrop.baseSeconds)/UNIT)+' RP',s.now<s.nextSupply],
    ['dataCache','Data Cache','+'+(t?.cachePD??b.dataCache.awardPD)+' PD',s.now<s.nextCache],
    ['hatchAssist','Hatch Assist','Cut up to '+delay(t?.hatchSec??b.hatchAssist.reduceSec),s.hatchLeft<=0||s.assisted]];
  return a.map(([k,title,desc,off])=>'<article class="row line"><div class="grow"><b>'+title+'</b><p>'+desc+'</p></div>'+btn('offer-'+k,b[k].costKP+' KP',off||!s.managed.some(Boolean)||s.kp<B(b[k].costKP))+'</article>').join('');
}
function dex(){
  const stats=updateMastery(g);
  const i=vocab.find(x=>x.id===selected),w=i?word(i.id):undefined;
  return '<h2>Regional Dex</h2><article class="lesson"><div class="eyebrow">Greenbelt collection</div><h2>'+stats.mastered+' / '+vocab.length+' mastered</h2>'+bar(stats.mastered,vocab.length)+'<p>+'+stats.studyBps/100+'% automated RP · '+stats.gold+' Gold</p></article>'+
    (i&&w?'<article class="row"><div class="eyebrow">'+labels[w.rank]+' · Stage '+w.stage+'</div><h2>'+i.kana+'</h2><b>'+i.meaning+' · '+i.romaji+'</b><p>'+i.hint+'</p><p>Next review · '+(w.due<=now()?'Now':delay(w.due-now()))+'</p>'+
      (w.rank>=2?btn('partner-'+i.id,g.partner===i.id?'Current partner':'Choose partner',g.partner===i.id):'')+'</article>':'')+
    '<div class="dex">'+vocab.map(i=>{
      const w=word(i.id),rank=w?.rank??-1;
      return btn('dex-'+i.id,'<small>#'+i.id.slice(3)+'</small><strong>'+(rank<0?'?':i.kana[0])+'</strong><b>'+(rank<0?'Unseen':i.meaning)+'</b><small>'+(w?(g.partner===i.id?'Partner · ':'')+labels[w.rank]:'—')+'</small>',!w,'tile rank'+rank)
    }).join('')+'</div><p class="caption">Recognize the name, recall its kana, then type its sounds to master it.</p>';
}
const facility                             ={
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
function dialog(title       ,body       ){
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
  return dialog('Visit summary',(back?'<p>'+delay(back.duration/1000)+' away · Settled automatically</p><h3>+'+fmt(back.rp/UNIT)+' RP · +'+back.pd+' PD</h3>':'')+
    queueCard()+'<p>'+n.earned+' / '+c.quiz.kpDailyLimit+' KP earned today · '+fmt(s.kp)+' KP available</p>'+notice()+btn('close','Back to fieldwork',false,'wide soft'));
}
async function copyBackup(){
  const area=$('manual')                       ,status=$('copyStatus'),text=exportSave(g);
  area.hidden=true;
  try{await navigator.clipboard.writeText(text);status.textContent='Save copied. Store it somewhere safe.'}
  catch{area.hidden=false;area.value=text;area.focus();area.select();status.textContent='Clipboard unavailable. Copy the selected text below.'}
}
function render(){
  document.body.classList.toggle('studying',tab===1&&!!n.pending);
  if(blocked){$('app').innerHTML='<div class="dialog"><h2>Save paused</h2><p id="error"></p><button data-act="reload">Reload</button></div>';$('error').textContent=blocked;return}
  const partner=vocab.find(v=>v.id===g.partner);
  $('app').innerHTML='<div '+(overlay?'inert':'')+'><header><div class="brand"><img src="icon.svg" alt="">Kotoba Quest</div><div class="actions">'+
    btn('ledger',icon('history')+' Ledger',false,'plain')+btn('backup',icon('save')+' Save',false,'plain')+'</div></header>'+
    '<main><aside>'+hero()+(tab===0?visitStrip()+guide():'')+
    '<p class="save">'+icon('done')+' Saved locally'+(partner?' · '+partner.meaning+' is your partner':'')+'</p></aside><section class="content">'+[station,study,dex,atlas][tab]()+'</section></main>'+
    '<nav>'+tabs.map((t,i)=>btn('tab-'+i,icon(t.toLowerCase())+t,false,i===tab?'current':'')).join('')+'</nav></div>'+popup();
  if(overlay==='backup')($('paste')                       ).value=pasted;
  if(overlay)document.querySelector                   ('.dialog button')?.focus({preventScroll:true});
}
function act(action       ,input=''){
  if(action==='reload'){location.reload();return}
  if(blocked||bg)return;
  elapse(g,Date.now());
  const [k,arg]=action.split('-'),i=Number(arg);
  if(k==='copy'){save();if(!blocked)void copyBackup();return}
  if(k==='check'){
    pasted=($('paste')                       ).value;
    try{inspectSave(pasted);draft=pasted;overlay='restore'}
    catch(e){$('problem').textContent=(e         ).message;return}
  }else if(k==='restore'){
    restoreSave(draft,g,localStorage);bg=true;location.reload();return;
  }else if(k==='backup'||k==='back'){overlay='backup';draft=''}
  else if(k==='summary')overlay='return';
  else if(k==='review'){
    overlay='';delete g.recent;tab=1;begin(c,n,now(),s.meta.region);
  }
  else if(k==='trade'){offer=s.maxTrade;overlay='trade'}
  else if(k==='confirm'){
    overlay='';s.tradeMax(offer.price,offer.count);tip('Traded for '+fmt(offer.pd)+' PD');
  }
  else if(k==='tab'){tab=i;window.scrollTo(0,0)}
  else if(k==='qty')qty=i;
  else if(k==='start'){s.buy(0);s.launch(0)}
  else if(k==='buy')s.buy(i,buyCount(i));
  else if(k==='launch')s.launch(i);
  else if(k==='hire')s.hire(i);
  else if(k==='site')s.open(arg        );
  else if(k==='garden')s.target(i);
  else if(k==='nursery')s.hatch(i);
  else if(k==='analyze')s.analyze(B(arg));
  else if(k==='file')s.file(i);
  else if(k==='offer')s.redeem(arg                          );
  else if(k==='debrief'){s.redeem('debrief',s.receipt?.id);tip('Debrief credited');overlay='';delete g.recent}
  else if(k==='dex')selected=arg;
  else if(k==='partner'){requireOk((word(arg)?.rank??0)>=2,'Master this name first');g.partner=arg}
  else if(k==='ledger')overlay='ledger';
  else if(k==='next')ledgerIndex++;
  else if(k==='prev')ledgerIndex--;
  else if(k==='last')ledgerIndex=rows.length-1;
  else if(k==='close'){overlay='';pasted='';draft='';delete g.recent}
  else if(k==='begin'||k==='practice'){begin(c,n,now(),0,k==='practice'?modes[i]:undefined);window.scrollTo(0,0)}
  else if(k==='leave'&&n.pending?.practice)delete n.pending;
  else if(k==='continue'){
    const paid=n.pending .paid;advance(n);if(!n.pending)tip('Round complete · +'+paid+' KP');
  }else if(k==='answer'||k==='typed'||k==='hint'){
    const r=n.pending ,q=r.questions[r.at];
    if(k==='typed'&&!input.trim())return;
    s.kp+=B(submit(c,n,now(),k==='answer'?q.choices[i]:input,k==='hint'));updateMastery(g);
  }
  save();render();if(tab===1&&n.pending&&k!=='tab')window.scrollTo(0,0);
}
function safe(action       ,input=''){
  try{act(action,input)}catch(e){tip((e         ).message);render()}
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)safe('close')});
document.addEventListener('input',e=>{if((e.target           ).id==='paste')pasted=(e.target                       ).value});
document.addEventListener('click',e=>{const b=(e.target           ).closest                   ('button[data-act]');if(b&&!b.disabled)safe(b.dataset.act )});
document.addEventListener('submit',e=>{e.preventDefault();safe('typed',($('reading')                    ).value)});
function hide(){if(bg||blocked)return;elapse(g,Date.now());bg=true;save()}
function resume(){
  if(!bg||document.hidden||blocked)return;
  bg=false;elapse(g,Date.now(),true);if(g.recent&&!['restore','backup'].includes(overlay))overlay='return';save();render();
}
document.addEventListener('visibilitychange',()=>document.hidden?hide():resume());
window.addEventListener('pagehide',hide);window.addEventListener('pageshow',resume);
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&JSON.parse(e.newValue).revision>g.revision){blocked='The station changed in another tab. Reload to use that save.';render()}});
if(g.recent)overlay='return';
render();
window.setInterval(()=>{
  if(bg||blocked)return;
  elapse(g,Date.now());if(g.stamp-savedAt>=5000)save();
  if(!overlay&&!document.querySelector('#reading')&&!document.querySelector('button:active')&&
    !(document.activeElement instanceof HTMLButtonElement&&document.activeElement.matches(':focus-visible')))render();
},1000);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>tip('Offline cache unavailable. Keep this tab open.'));
