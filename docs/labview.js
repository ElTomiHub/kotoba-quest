import {            } from './engine.js';
import {          } from './trail.js';
import {pill,plain,          } from './parts.js';
import {boostKinds,boosts,describe,upgradeKinds,upgrades} from './lab.js';
import {drillKinds,exercises,finished,                         } from './drill.js';
                                                   
// Live numbers are filled in by refreshLab, so a tick never rebuilds a button under a finger.
export function labView(s        ,t      ,pane        ,best                      ,can                      ,ui      ){
  const head='<div class="section"><h2>Lab</h2><span class="kpBig">'+ui.icon('star')+'<b id="labKP"></b> KP</span></div><div class="subnav">'+
    ([['boosts','Boosts'],['upgrades','Upgrades'],['practice','Practice']]         ).map(([k,name])=>ui.btn('lab-'+k,name,false,k===pane?'sel':'')).join('')+'</div>';
  if(pane==='boosts')return head+'<p class="lead">Each purchase doubles the price. It drops back with time.</p><div class="boostGrid">'+boostKinds.map(k=>
    '<article class="boost k-'+k+'" data-boost="'+k+'"><div class="boostIcon">'+ui.icon(boosts[k].icon)+'</div><h3>'+boosts[k].title+'</h3><p class="effect">'+describe(s,k,ui.short)+'</p>'+
      ui.btn('boost-'+k,'',true,'buyBoost')+'<small class="state"></small></article>').join('')+'</div>';
  if(pane==='upgrades')return head+'<p class="lead">These last forever and travel with you.</p>'+upgradeKinds.map(k=>{
    const u=upgrades[k],level=t.lab[k]??0,cost=u.costs[level];
    return '<article class="row upgrade" data-upgrade="'+k+'"><div class="boostIcon">'+ui.icon(u.icon)+'</div><div class="grow"><h3>'+u.title+'</h3><p>'+(cost?u.text[level]+' → <b>'+u.text[level+1]+'</b>':u.text[level])+'</p><div class="pips" role="img" aria-label="Level '+level+' of '+u.costs.length+'">'+
      u.costs.map((_,i)=>'<i class="'+(i<level?'on':'')+'"></i>').join('')+'</div></div>'+(cost?ui.btn('upgrade-'+k,cost+' KP',true,''):'<span class="maxed">'+ui.icon('done')+'Max</span>')+'</article>';
  }).join('');
  return head+'<p class="lead">Ten quick questions, as often as you like. Practice is free and never changes your reviews.</p><div class="drillGrid">'+drillKinds.map(k=>{
    const why=can(k),top=best(k);
    return ui.btn('drill-'+k,'<span lang="ja">'+exercises[k].jp+'</span><b>'+exercises[k].title+'</b><small>'+(why||exercises[k].text)+'</small>'+(top?'<em>'+(top>=10?'★ Perfect':'Best '+top+' / 10')+'</em>':''),!!why,'drillCard');
  }).join('')+'</div>';
}
export function drillView(d      ,ui      ){
  const x=exercises[d.kind];
  if(finished(d)){
    const missed=d.list.filter(q=>q.again);
    return '<div class="trail done" style="--tint:#5aa6e6"><article class="tcard camp"><div class="campTop"><p class="cue">'+x.title+'</p><h1>'+d.score+' / '+d.size+'</h1><p lang="ja" class="cheer">'+(d.score===d.size?'かんぺき！':d.score>=d.size*.7?'いいね！':'もういちど！')+'</p></div>'+
      (missed.length?'<div class="remember"><small>Worth another look</small>'+missed.slice(0,6).map(q=>'<p>'+plain(q.note)+'</p>').join('')+'</div>':'<div class="rewards">'+pill('Nothing missed','kp')+'</div>')+
      '<div class="campDock">'+ui.btn('endDrill','Back to the Lab',false,'soft')+ui.btn('drill-'+d.kind,'Go again')+'</div></article></div>';
  }
  const q=d.list[d.at],done=d.picked!==undefined,right=d.picked===q.right;
  return '<div class="trail drill" style="--tint:#5aa6e6"><div class="trailTop"><div class="trailStats"><span>'+x.title+'</span><span>'+(q.again?'Once more':(d.at+1)+' / '+d.size)+'</span>'+ui.btn('endDrill',ui.icon('close')+'<span class="sr">Leave the exercise</span>',false,'plain')+'</div><progress max="'+d.list.length+'" value="'+(d.at+(done?1:0))+'"></progress></div>'+
    '<div class="stage"><article class="tcard ask10"><div class="reveal"><p class="cue" role="status">'+(done?(right?'Right!':'Not this time'):q.cue)+'</p>'+
    (q.say&&!done?ui.btn('speak-'+q.say,ui.icon('audio')+'<span class="sr">Play it again</span>',false,'speaker bigSpeaker'):q.big?'<h1 class="name'+(q.big.length>12&&q.ja?' long':'')+(q.ja?'" lang="ja"':' english"')+'>'+plain(q.big)+'</h1>':'')+
    '<p class="drillNote">'+(done?plain(q.note):'')+'</p></div><div class="choices">'+q.choices.map((v,i)=>ui.btn('choose-'+i,q.jaChoices?'<span lang="ja">'+plain(v)+'</span>':plain(v),done,'option'+(done?i===q.right?' isRight':i===d.picked?' isWrong':'':''))).join('')+'</div></article></div>'+
    '<div class="trailFoot">'+(done?ui.btn('nextAsk',(d.at+1>=d.list.length?'See result ':'Next ')+ui.icon('next'),false,'wide'):'')+'</div></div>';
}
