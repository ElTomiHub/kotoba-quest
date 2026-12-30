import {UNIT,type Station} from './engine.ts';
import {answer,items,type Item,type Notebook} from './study.ts';
import {beats} from './kana.ts';
import {poke} from './marks.ts';
import {RUN,CHEST_TAPS,caughtIn,chestLeft,rarities,settled,today,type TermCard,type Card,type Path,type Trail,type Wild} from './trail.ts';
import {colorOf,rarityOf,readyToEvolve,candyOf} from './bond.ts';
import {goalList,heartRow,plain,ball,marked,compare,grass,pill,type Tools} from './parts.ts';
import {termById,ruby,type Term} from './cards.ts';
const tints:Record<string,string>={black:'#8d93a8',blue:'#5aa6e6',brown:'#c79a62',gray:'#9fb0b8',green:'#66c18c',pink:'#f0a0b8',purple:'#a98be0',red:'#ee8066',white:'#c9d6e2',yellow:'#f1c84e'};
const berry='<svg class="prop" viewBox="0 0 96 96" aria-hidden="true"><path d="M48 30c-26-8-38 14-28 36 7 15 19 20 28 20s21-5 28-20c10-22-2-44-28-36z" fill="#4f86d9" stroke="#17332e" stroke-width="4"/><path d="M48 31c-2-10 2-18 11-23M48 30c-9-9-19-9-25-5 5 8 14 11 25 5zM49 30c8-9 17-10 24-5-5 8-13 11-24 5z" fill="#66c18c" stroke="#17332e" stroke-width="4" stroke-linejoin="round"/><path d="M29 50c-2 8 1 15 5 20" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" fill="none"/></svg>';
const chestArt=(tier:number,open:boolean)=>{
  const c=['#c98a4b','#b9c6cf','#f1c13f'][tier];
  return '<svg class="prop chest" viewBox="0 0 112 96" aria-hidden="true" stroke="#17332e" stroke-width="4" stroke-linejoin="round">'+
    (open?'<path d="M14 44L24 10h64l10 34z" fill="'+c+'"/><path d="M22 44h68l-7 8H29z" fill="#fff3b5" stroke="none"/><path d="M28 40l8-22m20 20V14m28 26l-8-22" stroke="#fff3b5" stroke-width="6" stroke-linecap="round"/>':'<path d="M14 44q0-28 22-28h40q22 0 22 28z" fill="'+c+'"/>')+
    '<rect x="12" y="44" width="88" height="42" rx="6" fill="'+c+'"/><path d="M28 46v38M84 46v38" opacity=".35"/><rect x="46" y="38" width="20" height="22" rx="5" fill="#fffaf0"/><path d="M56 47v5" stroke-linecap="round"/></svg>';
};
const signs:Record<Path,{jp:string,reading:string,title:string,text:string}>={
  rare:{jp:'どうくつ',reading:'doukutsu',title:'Cave',text:'Rare Pokémon are three times as likely for 3 meetings'},
  new:{jp:'くさむら',reading:'kusamura',title:'Tall grass',text:'Look for Pokémon you have not caught for 3 meetings'},
  treasure:{jp:'たからもの',reading:'takaramono',title:'Treasure',text:'A silver or gold chest comes next'}};
function kanaLine(item:Item,aid:boolean){
  if(!aid)return '<h1 class="name" lang="ja">'+item.kana+'</h1>';
  return '<h1 class="name aided" lang="ja">'+beats(item.kana).map(b=>'<ruby>'+b.kana+'<rt>'+b.romaji+'</rt></ruby>').join('')+'</h1>';
}
function wildCard(card:Wild,all:Item[],ui:Tools,fresh:boolean){
  const find=(id:string)=>all.find(i=>i.id===id)!,item=find(card.id),tier=rarityOf(card.id);
  const badges='<div class="badges">'+pill(rarities[tier],'r'+tier)+(card.shiny?pill('✦ Shiny','shine'):'')+(card.first?pill('New','new'):'')+'</div>';
  const speaker=ui.btn('speak-'+item.id,ui.icon('audio')+'<span class="sr">Play Japanese pronunciation</span>',false,'speaker');
  if(card.result==='caught'){
    const praise={nice:'Caught!',great:'Great catch!',excellent:'Excellent catch!'}[card.quality!];
    const rewards=[pill('+'+ui.short(card.rp!/UNIT)+' RP','rp'),...card.misses.length?[]:[pill('+1 KP','kp')],...card.candy?[pill('+'+card.candy+' candy','candy')]:[],...card.chest?[pill('Return chest +'+ui.short(card.chest/UNIT)+' RP','chestPill')]:[]].join('');
    const progress=(card.heart?'<p class="learned heartUp">'+heartRow(card.heart)+' Closer friends</p>':'')+(card.after===undefined?'':'<p class="learned">'+(card.mastered?'★ Name mastered'+(card.unlocked?' · '+plain(all.find(i=>i.id===card.unlocked)?.meaning??'')+' joins your lessons':''):
      card.after>card.before!?'Memory '+card.before+'% → '+card.after+'%':'Review done')+'</p>');
    return '<article class="tcard caught'+(fresh?' play':'')+(card.shiny?' isShiny':'')+'" data-tier="'+tier+'">'+badges+
      '<div class="meadow"><i class="rays"></i>'+poke(item,{shiny:card.shiny})+(fresh?ball+'<i class="burst"></i>':'')+grass+'</div>'+
      '<div class="reveal"><p class="praise" role="status">'+praise+'</p><h1 class="name" lang="ja">'+item.kana+'</h1><div class="who"><b>'+plain(item.meaning)+' · '+item.romaji+'</b>'+speaker+'</div>'+
      '<div class="rewards">'+rewards+'</div>'+progress+'</div></article>';
  }
  if(card.result){
    const picked=card.misses.at(-1);
    return '<article class="tcard fled" data-tier="'+tier+'">'+badges+'<div class="meadow">'+poke(item,{shiny:card.shiny,classes:'faded'})+grass+'</div>'+
      '<div class="reveal"><p class="praise" role="status">It slipped away</p>'+(picked?compare(find(picked),item):'')+'<p>It will be back. Look at the marked characters.</p>'+speaker+'</div></article>';
  }
  const missed=card.misses.length>0,shadow=card.meet||card.mode==='kanaToRomaji';
  const hear=!!card.listen&&ui.voice&&!missed;
  const scene=card.mode==='nameToKana'?poke(item,{shiny:card.shiny}):shadow?poke(item,{shiny:card.shiny,moving:false,secret:true}):'<span class="rustle" aria-hidden="true"><i>！</i></span>';
  const cue=missed?(card.shield?'Your berry kept the combo. Try again':'Not quite. One more try'):card.meet?'First meeting. Sound it out':hear?'Listen. Who is it?':
    card.mode==='nameToKana'?'Which name is right?':card.mode==='kanaToRomaji'?'How do you read it?':'Who is it?';
  const prompt=card.mode==='nameToKana'?'<h1 class="name english">'+plain(item.meaning)+'</h1>':
    hear?ui.btn('speak-'+item.id,ui.icon('audio')+'<span class="sr">Play the name again</span>',false,'speaker bigSpeaker'):kanaLine(item,card.meet);
  const wrong=missed?find(card.misses.at(-1)!):undefined;
  const hint=wrong?'<p class="slip">'+(card.mode==='kanaToRomaji'?'<b>'+wrong.romaji+'</b> is <b lang="ja">'+marked(wrong.kana,item.kana)+'</b>':card.mode==='nameToKana'?
    '<b lang="ja">'+marked(wrong.kana,item.kana)+'</b> is '+plain(wrong.meaning):plain(wrong.meaning)+' is <b lang="ja">'+marked(wrong.kana,item.kana)+'</b>')+'</p>':'';
  return '<article class="tcard wild'+(card.shiny?' isShiny':'')+(missed?' again':'')+'" data-tier="'+tier+'">'+badges+
    '<div class="meadow">'+scene+grass+'</div><div class="ask"><p class="cue" role="status">'+cue+'</p><div class="who">'+prompt+
    (card.mode==='kanaToName'&&!hear?speaker:'')+'</div>'+hint+'</div>'+
    '<div class="choices">'+card.choices.map((id,i)=>{
      const text=answer(find(id),card.mode);
      return ui.btn('catch-'+i,card.mode==='nameToKana'?'<span lang="ja">'+text+'</span>':plain(text),card.misses.includes(id),'option');
    }).join('')+'</div></article>';
}
function termView(card:TermCard,ui:Tools){
  const term=termById.get(card.id) as Term,face=(t:Term)=>'<div class="playCard"><small>'+t.category+'</small><b lang="ja">'+ruby(t)+'</b><span>'+plain(t.meaning)+' · '+t.romaji+'</span></div>';
  const sentence='<p class="sentence" lang="ja">'+term.example.replace(term.written,'<mark>'+term.written+'</mark>')+'</p>';
  if(card.meet)return '<article class="tcard termCard"><div class="reveal"><p class="cue">A trainer shows you a card</p>'+face(term)+sentence+'<p>'+(card.result?'Added to your words. It returns soon.':'A new word from the Pokémon card game.')+'</p></div>'+(card.result?'':'<div class="deck">'+ui.btn('gotIt','Remember it',false,'wide')+'</div>')+'</article>';
  if(card.result)return '<article class="tcard termCard"><div class="reveal"><p class="praise" role="status">'+(card.result==='right'?'Well read!':'Not this time')+'</p>'+(card.picked?'<div class="versus">'+face(termById.get(card.picked) as Term)+face(term)+'</div>':face(term))+sentence+
    (card.result==='right'?'<div class="rewards">'+pill('+'+ui.short(card.rp!/UNIT)+' RP','rp')+pill('+1 KP','kp')+'</div>':'<p>The right card is on the right.</p>')+(card.after!==undefined&&card.after>card.before!?'<p class="learned">Memory '+card.before+'% → '+card.after+'%</p>':'')+'</div></article>';
  const gap=card.mode==='cloze',cue=gap?'Which word fits? · '+plain(term.meaning):card.mode==='kanaToName'?'What does the card say?':card.mode==='nameToKana'?'Find the word':'How do you read it?';
  const prompt=gap?'<p class="sentence big" lang="ja">'+term.pattern.replace('[]','<span class="gap">＿＿</span>')+'</p>':card.mode==='nameToKana'?'<h1 class="name english">'+plain(term.meaning)+'</h1>':'<h1 class="name" lang="ja">'+(card.mode==='kanaToName'?ruby(term):term.written)+'</h1>';
  return '<article class="tcard termCard"><div class="reveal"><p class="cue">A trainer asks you</p><div class="playCard ask"><small>'+cue+'</small>'+prompt+'</div></div><div class="choices">'+card.choices.map((id,i)=>{
    const t=termById.get(id) as Term;return ui.btn('term-'+i,card.mode==='kanaToName'?plain(t.meaning):'<span lang="ja">'+(card.mode==='kanaToRomaji'?t.reading:ruby(t))+'</span>',false,'option');
  }).join('')+'</div></article>';
}
function special(card:Exclude<Card,Wild|TermCard>,all:Item[],ui:Tools,fresh:boolean,berries:number){
  if(card.kind==='berry')return '<article class="tcard find">'+'<div class="meadow">'+berry+grass+'</div><div class="reveal"><h1 lang="ja" class="name">きのみ</h1><p class="who"><b>Berry · kinomi</b></p>'+
    '<p>'+(card.done?'In your bag: '+berries+' '+(berries===1?'berry':'berries')+'.':'It saves your combo after one wrong answer.')+'</p></div>'+(card.done?'':'<div class="deck">'+ui.btn('berry','Pick it up',false,'wide')+'</div>')+'</article>';
  if(card.kind==='chest'){
    const open=card.rp!==undefined,name=['Wooden','Silver','Golden'][card.tier];
    return '<article class="tcard find t'+card.tier+(open?' opened':'')+(fresh?' play':'')+'"><div class="meadow">'+ui.btn('chest','<span class="sr">Tap the chest</span><span class="shake'+card.taps+'">'+chestArt(card.tier,open)+'</span>',open,'chestTap')+grass+'</div>'+
      '<div class="reveal"><h1 lang="ja" class="name">たからばこ</h1><p class="who"><b>'+name+' treasure chest · takarabako</b></p>'+(open?'<div class="rewards">'+pill('+'+ui.short(card.rp!/UNIT)+' RP','rp')+pill('+'+[1,2,5][card.tier]+' KP','kp')+'</div>':
      '<p>Tap it '+(CHEST_TAPS-card.taps)+(card.taps?' more':'')+(CHEST_TAPS-card.taps===1?' time':' times')+' to open.</p>')+'</div></article>';
  }
  if(card.kind==='fork')return '<article class="tcard fork"><div class="reveal"><h1 lang="ja" class="name">わかれみち</h1><p class="who"><b>A fork in the path · wakaremichi</b></p></div>'+
    '<div class="paths">'+card.paths.map(p=>ui.btn('path-'+p,'<span lang="ja">'+signs[p].jp+'</span><b>'+signs[p].title+' · '+signs[p].reading+'</b><small>'+signs[p].text+'</small>',!!card.picked,'path'+(card.picked===p?' chosen':''))).join('')+'</div></article>';
  const item=all.find(i=>i.id===card.id)!;
  return '<article class="tcard story"><div class="meadow">'+poke(item)+grass+'</div><div class="reveal"><p class="cue">Why this name?</p><h1 class="name" lang="ja">'+item.kana+'</h1>'+
    '<div class="roots">'+item.origin.parts.slice(0,4).map(p=>'<div><b lang="ja">'+p.jp+'</b><small>'+(p.reading===p.jp?'':'<span lang="ja">'+p.reading+'</span> · ')+plain(p.en)+'</small></div>').join('')+'</div>'+
    '<p class="note">'+plain(item.origin.note)+'</p><a class="credit" href="'+item.origin.source+'" target="_blank" rel="noopener noreferrer">Bulbapedia · CC BY-NC-SA</a></div></article>';
}
function camp(t:Trail,s:Station,all:Item[],ui:Tools){
  const run=t.run!,day=today(t,ui.now),dex=all.map(i=>i.id),count=caughtIn(t,dex),fresh=run.haul.filter(h=>h.first).length;
  const find=(id:string)=>all.find(i=>i.id===id)!;
  const stat=(v:string,k:string)=>'<div><b>'+v+'</b><small>'+k+'</small></div>';
  return '<article class="tcard camp"><div class="campTop"><p class="cue">You reached camp</p><h1>'+(run.haul.length?run.haul.length+' caught'+(fresh?', '+fresh+' new':''):'A quiet walk')+'</h1></div>'+
    '<div class="haul">'+run.haul.map(h=>'<div class="'+(h.shiny?'shiny':h.first?'first':'')+'">'+poke(find(h.id),{shiny:h.shiny,moving:false})+'<small lang="ja">'+find(h.id).kana+'</small></div>').join('')+'</div>'+
    '<div class="campStats">'+stat(String(run.best),'Best combo')+stat('+'+ui.short(run.rp/UNIT),'RP')+stat('+'+run.kp,'KP')+'</div>'+
    (run.missed.length?'<div class="remember"><small>Worth another look</small>'+run.missed.slice(0,3).map(id=>'<p><b lang="ja">'+find(id).kana+'</b> '+plain(find(id).meaning)+'</p>').join('')+'</div>':'')+
    readyToEvolve(t,dex).slice(0,2).map(e=>'<div class="form ready">'+poke(find(e.from),{shiny:t.shiny.includes(e.from),moving:false,classes:'tiny'})+'<div class="grow"><b>'+plain(find(e.from).meaning)+' can evolve!</b><small>'+candyOf(t,e.from)+' candy</small></div>'+ui.btn('evolve-'+e.from+'-'+e.to,'Evolve')+'</div>').join('')+goalList(t.goals,ui)+
    '<div class="dexLine"><span>'+s.cfg.regions[s.meta.region].label+' Dex</span><b>'+count+' / '+dex.length+'</b><progress max="'+dex.length+'" value="'+count+'"></progress></div>'+
    '<p class="todayLine">Today: '+day.runs+(day.runs===1?' walk':' walks')+' · '+Math.max(1,Math.round(day.sec/60))+' min · '+day.read+' names read</p>'+
    (ui.backup?ui.btn('backup',ui.icon('save')+'Save a backup of your progress',false,'soft wide'):'')+
    '<div class="campDock">'+ui.btn('rest','Rest at the station',false,'soft')+ui.btn('newRun','Walk on '+ui.icon('next'),false,'')+'</div></article>';
}
export function trailView(t:Trail,s:Station,n:Notebook,ui:Tools,fresh:boolean){
  const run=t.run!,all=items(s.cfg,s.meta.region),card=run.card,ready=settled(card),chest=chestLeft(s);
  const tint=tints[card.kind==='wild'||card.kind==='story'?(card.kind==='wild'&&!card.result&&card.mode!=='nameToKana'?'green':colorOf(card.id)):card.kind==='chest'?'yellow':card.kind==='berry'?'blue':'green'];
  if(run.done)return '<div class="trail done" style="--tint:'+tints.yellow+'">'+camp(t,s,all,ui)+'</div>';
  const foot=ready?ui.btn('walk','<i class="chev" aria-hidden="true"></i>Swipe up',false,'plain walk'):card.kind==='wild'||card.kind==='term'&&!card.meet?ui.btn('walk',card.kind==='term'?'Skip':'Let it go',false,'plain walk quiet'):'';
  return '<div class="trail" style="--tint:'+tint+'"><div class="trailTop"><div class="dots" role="img" aria-label="Card '+(run.step+1)+' of '+RUN+'">'+Array.from({length:RUN},(_,i)=>'<i class="'+(i<run.step?'past':i===run.step?'here':'')+'"></i>').join('')+'</div>'+
    '<div class="trailStats"><span class="combo'+(run.combo>=3?' hot':'')+'">'+(run.combo?'Combo <b>'+run.combo+'</b>':'Combo starts with a clean catch')+'</span><span>'+
    (chest?'<span class="returnChest">Return chest · '+chest.left+' to go</span>':run.path?'<span lang="ja">'+signs[run.path].jp+'</span>':run.lure?'<span>Incense lit</span>':'')+
    (t.berries?'<span class="bag" title="Berries">'+berry.repeat(t.berries)+'<span class="sr">'+t.berries+' berries</span></span>':'')+'</span></div></div>'+
    '<div class="stage">'+(card.kind==='wild'?wildCard(card,all,ui,fresh):card.kind==='term'?termView(card,ui):special(card,all,ui,fresh,t.berries))+'</div><div class="trailFoot">'+foot+'</div></div>';
}
