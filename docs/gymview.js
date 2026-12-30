import {UNIT,           } from './engine.js';
import {answer,items,         } from './study.js';
import {poke} from './marks.js';
import {beats,reading} from './kana.js';
import {goalList,heartRow,typePill,english,grass,pill,plain,          } from './parts.js';
import {          } from './trail.js';
import {TREAT_CANDY,TREAT_KP,candyOf,evolutions,EVOLVE_HEARTS,hearts,HEARTS,power,crewBps,typesOf,nextForms,             } from './bond.js';
import {GYMS,TURN_MS,gym,gymState,matchup,solution,typeNames,                        } from './gym.js';
export function gymList(c       ,t      ,region       ,count       ,ui      ,find                  ){
  let next=true;
  return '<div class="section"><h2>Gyms</h2><b>'+t.badges.filter(b=>b.startsWith(c.regions[region].id+'-')).length+' / '+GYMS+' badges</b></div>'+goalList(t.goals,ui)+
    Array.from({length:GYMS},(_,k)=>{
      const g=gym(c,region,k),st=gymState(c,t,region,k,count),here=!st.won&&next;if(!st.won)next=false;
      return '<article class="row gymRow'+(st.won?' won':'')+(here?' here':'')+'"><div class="badge b'+k+'">'+(st.won?ui.icon('star'):k+1)+'</div><div class="grow"><h3>'+g.page+' Gym</h3><p><span lang="ja">'+g.jp+'</span> · '+g.reading+'</p>'+
        (here||st.won?'<div class="foes">'+g.foes.map(id=>poke(find(id),{moving:false,secret:!t.caught[id]&&!st.won,classes:'tiny'})).join('')+'</div>':'')+
        (here&&!st.open?'<p>Catch '+g.need+' in this region · '+count+' / '+g.need+'</p><progress max="'+g.need+'" value="'+Math.min(count,g.need)+'"></progress>':'')+'</div>'+
        (st.open?ui.btn('gym-'+k,st.won?'Rematch':'Challenge',false,st.won?'soft':''):ui.icon('lock'))+'</article>';
    }).join('');
}
export function teamPicker(c       ,t      ,region       ,k       ,team         ,list         ,ui      ,find                  ){
  const g=gym(c,region,k);
  return '<p>Your answers are your attacks. Read fast to hit hard. A miss, or a slow answer, lets the rival strike.</p><div class="rivals"><small>Rivals</small>'+g.foes.map(id=>'<div>'+poke(find(id),{moving:false,secret:!t.caught[id],classes:'tiny'})+typesOf(id).map(x=>typePill(x)).join('')+'</div>').join('')+'</div>'+
    '<div class="section"><h3>Your team · '+team.length+' / 3</h3>'+ui.btn('bestTeam','Best match',false,'plain')+'</div><div class="picks">'+list.map(id=>{
      const edge=g.foes.reduce((v,f)=>v+matchup(id,f),0);
      return ui.btn('pick-'+id,poke(find(id),{shiny:t.shiny.includes(id),moving:false,classes:'tiny'})+'<b>'+plain(find(id).meaning)+'</b><span>'+typesOf(id).map(x=>typePill(x)).join('')+'</span><small>Power '+power(t,id)+(edge>0?' · Good match':edge<0?' · Weak here':'')+'</small>',false,'pick'+(team.includes(id)?' on':''));
    }).join('')+'</div><div class="dialogDock">'+ui.btn('fight','Start battle',!team.length,'wide')+'</div>';
}
const hpBar=(f        ,before       )=>'<div class="hp" role="img" aria-label="'+f.hp+' of '+f.max+' health"><i style="--from:'+100*before/f.max+'%;--to:'+100*f.hp/f.max+'%" class="'+(f.hp*4<f.max?'low':f.hp*2<f.max?'mid':'')+'"></i></div>';
export function battleView(c       ,t      ,b       ,ui      ,find                  ,fresh        ){
  const foe=b.foes[b.foe],mine=b.team[b.mine],turn=b.turn,g=gym(c,b.region,b.k),q=b.question,all=items(c,b.region),side=(f        ,who             ,hurt       )=>
    '<div class="fighter '+who+(turn&&fresh?(hurt?' hurt':'')+((who==='foe'?turn.taken:turn.dealt)?' strike':''):'')+(f.hp?'':' down')+'"><div class="plate"><b><span lang="ja">'+find(f.id).kana+'</span></b><span>'+typesOf(f.id).map(x=>typePill(x)).join('')+'</span>'+hpBar(f,f.hp+hurt)+'</div>'+
    poke(find(f.id),{shiny:who==='mine'&&t.shiny.includes(f.id)})+(hurt&&fresh?'<em class="damage">−'+hurt+'</em>':'')+'</div>';
  if(b.over)return '<div class="trail done battleEnd" style="--tint:'+(b.over==='won'?'#f1c84e':'#8d93a8')+'"><article class="tcard camp"><div class="campTop"><p class="cue">'+g.page+' Gym</p><h1>'+(b.over==='won'?'You won the badge!':'Your team needs a rest')+'</h1>'+
    '<p lang="ja" class="cheer">'+(b.over==='won'?'やったね！':'おしい！')+'</p></div><div class="haul">'+b.team.map(f=>'<div class="'+(f.hp?'first':'')+'">'+poke(find(f.id),{shiny:t.shiny.includes(f.id),moving:false})+'<small lang="ja">'+find(f.id).kana+'</small></div>').join('')+'</div>'+
    (b.over==='won'&&ui.prize?'<div class="rewards">'+ui.prize.map(x=>pill(x,'kp')).join('')+'</div>':'<p>Nothing is lost. Clean catches on the Trail grow hearts, and each heart adds power.</p>')+
    '<p>Best combo '+b.best+'</p>'+(b.missed.length?'<div class="remember"><small>Worth another look</small>'+b.missed.slice(0,4).map(id=>'<p><b lang="ja">'+find(id).kana+'</b> '+plain(find(id).meaning)+' · '+find(id).romaji+'</p>').join('')+'</div>':'')+
    '<div class="campDock">'+ui.btn('leaveGym','Back to gyms',false,'soft')+(b.over==='won'?ui.btn('toTrail','Back to the Trail'):ui.btn('gym-'+b.k,'Try again'))+'</div></article></div>';
  let cue='',prompt='',choices         =[];
  if(q.kind==='type'){
    cue=q.toEnglish?'Which type is this?':'Choose the Japanese type';prompt=q.toEnglish?'<h1 class="name" lang="ja">'+typeNames[q.type]+'</h1>':'<h1 class="name english">'+english(q.type)+'</h1>';
    choices=q.choices.map(x=>q.toEnglish?english(x):'<span lang="ja">'+typeNames[x]+'</span>');
  }else{
    const item=find(q.id);cue=q.mode==='kanaToName'?'Who is it?':q.mode==='nameToKana'?'Which name is right?':'How do you read it?';
    prompt=q.mode==='nameToKana'?'<h1 class="name english">'+plain(item.meaning)+'</h1>':'<h1 class="name" lang="ja">'+item.kana+'</h1>';
    choices=q.choices.map(x=>{const v=answer(find(x),q.mode);return q.mode==='nameToKana'?'<span lang="ja">'+v+'</span>':plain(v)});
  }
  const right=solution(q),effect=turn?.right&&turn.effect===1?'<span lang="ja">ばつぐん！</span> Super effective':turn?.right&&turn.effect===-1?'<span lang="ja">いまひとつ</span> Not very effective':'';
  const words=!turn?cue:turn.right?{nice:'Hit!',great:'Great hit!',excellent:'Excellent hit!',miss:''}[turn.quality]:turn.picked?'Missed':'Too slow';
  const note=!turn?'':turn.right?effect:q.kind==='type'?'<span lang="ja">'+typeNames[q.type]+'</span> · '+reading(typeNames[q.type])+' · '+english(q.type):plain(find(q.id).meaning)+' · <span lang="ja">'+find(q.id).kana+'</span> · '+find(q.id).romaji;
  const edge=matchup(mine.id,foe.id);
  return '<div class="trail battle"><div class="trailTop"><div class="trailStats"><span>'+g.page+' Gym · '+(b.foe+1)+' / '+b.foes.length+'</span><span class="combo'+(b.combo>=3?' hot':'')+'">'+(b.combo?'Combo <b>'+b.combo+'</b>':'')+'</span>'+ui.btn('flee',ui.icon('close')+'<span class="sr">Leave the battle</span>',false,'plain')+'</div></div>'+
    '<div class="arena">'+side(foe,'foe',turn?.dealt??0)+side(mine,'mine',turn?.taken??0)+grass+'</div>'+
    '<div class="bench">'+b.team.map((f,i)=>ui.btn('swap-'+i,poke(find(f.id),{shiny:t.shiny.includes(f.id),moving:false,classes:'tiny'})+'<span class="sr">'+plain(find(f.id).meaning)+'</span>',!f.hp||!!turn||i===b.mine,i===b.mine?'on':'')).join('')+
    '<small>'+(edge>0?'Good match':edge<0?'Weak match. Tap a teammate to swap':'Even match')+'</small></div>'+
    '<div class="duel"><p class="cue" role="status">'+words+'</p>'+prompt+'<p class="note">'+note+'</p>'+(turn?'':'<div class="fuse" style="--ms:'+TURN_MS+'ms"><i></i></div>')+
    '<div class="choices">'+choices.map((x,i)=>ui.btn('hit-'+i,x,!!turn,'option'+(turn?(q.choices[i]===right?' isRight':q.choices[i]===turn.picked?' isWrong':''):''))).join('')+'</div></div></div>';
}
                                                                                                
export function evolveView(t      ,e    ,ui      ,find                  ,fresh        ){
  const a=find(e.from),z=find(e.to),shiny=t.shiny.includes(e.from),miss=e.misses.at(-1);
  if(e.done)return '<div class="trail" style="--tint:#f1c84e"><div class="trailTop"></div><div class="stage"><article class="tcard caught evolved'+(fresh?' play':'')+'" data-tier="3"><div class="meadow"><i class="rays"></i>'+poke(z,{shiny})+(fresh?'<i class="burst"></i>':'')+grass+'</div><div class="reveal"><p class="praise" lang="ja">おめでとう！</p>'+
    '<h1 class="name" lang="ja">'+z.kana+'</h1><div class="who"><b>'+plain(z.meaning)+' · '+z.romaji+'</b>'+ui.btn('speak-'+z.id,ui.icon('audio')+'<span class="sr">Play Japanese pronunciation</span>',false,'speaker')+'</div><div class="rewards">'+pill(a.kana+' → '+z.kana)+pill('Power '+power(t,z.id),'kp')+'</div></div></article></div><div class="trailFoot">'+ui.btn('evoDone','Continue '+ui.icon('next'),false,'wide')+'</div></div>';
  return '<div class="trail" style="--tint:#a98be0"><div class="trailTop"></div><div class="stage"><article class="tcard evolving"><div class="meadow">'+poke(a,{shiny,moving:false,classes:'before'})+poke(z,{shiny,moving:false,secret:true,classes:'after'})+grass+'</div>'+
    '<div class="ask"><p class="cue" role="status">'+(miss?'Not that one. Read it again':'What is '+plain(a.meaning)+' becoming?')+'</p><h1 class="name aided" lang="ja">'+beats(z.kana).map(x=>'<ruby>'+x.kana+'<rt>'+x.romaji+'</rt></ruby>').join('')+'</h1>'+(miss?'<p class="slip">'+plain(find(miss).meaning)+' is <b lang="ja">'+find(miss).kana+'</b></p>':'')+'</div>'+
    '<div class="choices">'+e.choices.map((id,i)=>ui.btn('become-'+i,plain(find(id).meaning),e.misses.includes(id),'option')).join('')+'</div></article></div><div class="trailFoot">'+ui.btn('evoDone','Not now',false,'plain walk quiet')+'</div></div>';
}
// The Dex entry shows how a Pokémon grows and what it still needs.
export function growth(t      ,item     ,dex         ,ui      ,find                  ){
  if(!t.caught[item.id])return '';
  const h=hearts(t,item.id),reads=t.bond[item.id]??0,goal=HEARTS[h],forms=evolutions(t,item.id,dex),job=t.crew.indexOf(item.id);
  return '<div class="growth"><div class="line"><span>'+typesOf(item.id).map(x=>typePill(x,true)).join(' ')+'</span><b>Power '+power(t,item.id)+'</b></div>'+
    '<div class="line">'+heartRow(h)+'<small>'+(goal?(goal-reads)+' clean '+(goal-reads===1?'read':'reads')+' to the next heart':'Best friends')+'</small></div>'+
    '<div class="line"><p>'+candyOf(t,item.id)+' family candy · Station bonus +'+crewBps(t,item.id)/100+'%'+(job>=0?' · Working on G'+(job+1):'')+'</p>'+(nextForms(item.id).length?ui.btn('treat-'+item.id,'+'+TREAT_CANDY+' candy · '+TREAT_KP+' KP',false,'soft treat'):'')+'</div>'+
    forms.map(e=>'<div class="form">'+poke(find(e.to),{moving:false,secret:!t.caught[e.to],classes:'tiny'})+'<div class="grow"><b>'+(t.caught[e.to]?plain(find(e.to).meaning):'？？？')+'</b><small>'+Math.min(e.candy,e.cost)+' / '+e.cost+' candy · '+Math.min(e.hearts,EVOLVE_HEARTS)+' / '+EVOLVE_HEARTS+' hearts</small></div>'+ui.btn('evolve-'+e.from+'-'+e.to,'Evolve',!e.ready,'')+'</div>').join('')+
    (!forms.length&&nextForms(item.id).length?'<p>Its next form lives in another region.</p>':'')+'</div>';
}
export function crewPicker(t      ,row       ,label       ,list         ,ui      ,find                  ){
  return '<p>The Pokémon working here raises the income of this equipment. More hearts mean a bigger bonus.</p>'+(t.crew[row]?ui.btn('send-'+row+'-none','Give '+plain(find(t.crew[row]).meaning)+' a break',false,'soft wide'):'')+
    '<div class="picks">'+list.map(id=>ui.btn('send-'+row+'-'+id,poke(find(id),{shiny:t.shiny.includes(id),moving:false,classes:'tiny'})+'<b>'+plain(find(id).meaning)+'</b>'+heartRow(hearts(t,id))+'<small>+'+crewBps(t,id)/100+'%'+(t.crew.includes(id)?' · On G'+(t.crew.indexOf(id)+1):'')+'</small>',false,'pick'+(t.crew[row]===id?' on':''))).join('')+'</div>';
}
