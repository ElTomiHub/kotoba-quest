import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fresh,exportSave,inspectSave,updateMastery,type Game} from '../src/save.ts';
import {masteryPercent,preview,score} from '../src/progression.ts';
import {begin,items,answer,advance,submit,visit,proposals,weakSample} from '../src/study.ts';
import {openRound} from '../src/presentation.ts';

const now=10_000_000;
function fixture(stages:number[]){
  const g=fresh(now*1000),c=g.s.cfg,all=items(c);
  g.n.words=stages.map((stage,i)=>{
    const w=preview(c.quiz.activeCourse,all[i].id,0);
    for(let j=0;j<stage;j++)score(c,w,w.due,true);
    w.due=now+600;
    return w;
  });
  updateMastery(g);return g;
}
function respond(g:Game,right=true){
  const {n,s}=g,r=n.pending!;
  if(r.preview)advance(n);
  const q=r.questions[r.at],i=items(s.cfg).find(i=>i.id===q.id)!;
  s.kp+=BigInt(submit(s.cfg,n,g.stamp/1000,right?answer(i,q.mode):'wrong',false,s));
  updateMastery(g);return q;
}
test('One new proposal per first mastery, preserved after reload, never repeated by recovery or Gold',()=>{
  const g=fixture([2,2,2,2,2,2]),{n,s}=g,c=s.cfg,all=items(c);
  const w=n.words[0];w.due=now;
  assert.deepEqual(proposals(c,n),[]);assert.equal(masteryPercent(w),67);
  const r=begin(c,n,now)!;assert.equal(r.questions.length,1);
  const q=respond(g);
  assert.ok(q.mastered);assert.equal(q.unlocked,all[6].id);assert.equal(masteryPercent(w),100);
  assert.throws(()=>respond(g));assert.equal(visit(c,n,now).fresh,1);
  const restored=inspectSave(exportSave(g));
  assert.equal(restored.n.pending!.questions[0].unlocked,all[6].id);
  advance(restored.n);assert.deepEqual(proposals(c,restored.n),[all[6].id]);
  assert.equal(begin(c,restored.n,now)!.questions[0].id,all[6].id);
  assert.equal(proposals(c,restored.n).length,0);
  advance(n);g.partner=w.item;
  const bonus=updateMastery(g).studyBps;
  for(const correct of [false,true,true,true,true]){
    g.stamp=w.due*1000;
    for(const other of n.words.slice(1))other.due=w.due+100;
    begin(c,n,w.due);assert.equal(respond(g,correct).unlocked,undefined);advance(n);
    assert.equal(masteryPercent(w),correct?100:75);
    assert.deepEqual(proposals(c,n),[all[6].id]);
    assert.equal(updateMastery(g).studyBps,bonus);
  }
  assert.equal(w.rank,3);assert.equal(g.partner,w.item);
});
test('More than 20 same-day unlocks on a legacy save with a large study group survive export',()=>{
  const old=fixture(Array(24).fill(2));for(const w of old.n.words)w.due=now;
  const raw=JSON.parse(exportSave(old));raw.game.n.newLimit=3;
  const g=inspectSave(JSON.stringify(raw)),{s,n}=g,c=s.cfg;
  assert.equal(visit(c,n,now).fresh,0);
  for(let k=0;k<8;k++){
    const r=begin(c,n,now)!;assert.ok(!r.preview);
    while(n.pending){assert.ok(respond(g).unlocked);advance(n)}
    assert.equal(visit(c,n,now).fresh,(k+1)*3);
  }
  assert.equal(visit(c,n,now,1).fresh,6);
  while(visit(c,n,now).fresh){begin(c,n,now);while(n.pending){respond(g);advance(n)}}
  const back=inspectSave(exportSave(g));
  assert.equal(back.n.introduced,24);assert.equal(back.n.words.length,48);
  assert.equal(visit(c,back.n,now+86400).fresh,0);
});
test('Last available name can visit a drill and is permanently unlocked just once',()=>{
  const g=fixture([2,2,...Array(69).fill(3),0,0,0,0]),{n,s}=g,c=s.cfg;
  const last=items(c).at(-1)!.id;
  assert.equal(n.words.length,75);
  const drill=begin(c,n,now,0,'kanaToName',()=>0)!;
  assert.equal(drill.questions.filter(p=>p.id===last).length,1);assert.equal(visit(c,n,now).fresh,0);delete n.pending;
  n.words[0].due=now;n.words[1].due=now;
  begin(c,n,now);assert.equal(respond(g).unlocked,last);advance(n);
  assert.equal(respond(g).unlocked,undefined);advance(n);
  assert.deepEqual(proposals(c,n),[last]);begin(c,n,now);respond(g);advance(n);
  assert.deepEqual(proposals(c,n),[]);
});
test('Partner training includes a mastered partner and two weakest names. No rewards or schedule edits',()=>{
  const g=fixture([6,3,1,0,2]),{s,n}=g,c=s.cfg;
  const [strong,other,low,lowest]=n.words;
  const train=(partner:string)=>openRound(c,n,now,0,'',undefined,()=>0.1,{partner})!;
  assert.throws(()=>train(low.item));
  g.partner=strong.item;
  const before=structuredClone(n.words),r=train(g.partner);
  assert.deepEqual(new Set(r.questions.map(q=>q.id)),new Set([strong.item,low.item,lowest.item]));
  while(n.pending){respond(g,false);advance(n)}
  assert.equal(masteryPercent(strong),75);assert.equal(strong.rank,3);
  assert.equal(s.kp,0n);assert.equal(n.earned,0);assert.equal(n.introduced,0);
  assert.deepEqual(n.words,[{...before[0],recall:3},...before.slice(1)]);
  train(g.partner);
  const back=inspectSave(exportSave(g));assert.equal(back.n.pending!.partner,strong.item);
  while(back.n.pending){respond(back);advance(back.n)}
  assert.deepEqual(back.n.words,before);assert.equal(back.s.kp,0n);
  assert.equal(other.rank,2);
});
test('Mastered names return in KP practice. Recall is bounded and affects selection without changing the badge',()=>{
  const g=fixture([6,...Array(75).fill(6)]),{n,s}=g,c=s.cfg;
  const w=n.words[0],other=n.words[1];g.partner=w.item;
  const start=()=>openRound(c,n,now,0,'',undefined,()=>0,'practice')!;
  for(let i=0;i<5;i++){
    const r=start();assert.ok(r.rewarded&&r.questions.some(q=>q.id===w.item));
    while(n.pending){respond(g,r.questions[r.at].id!==w.item);advance(n)}
  }
  assert.equal(masteryPercent(w),0);assert.equal(w.stage,6);assert.equal(w.rank,3);
  assert.equal(w.due,now+120);assert.equal(weakSample([other,w],1,()=>0.2)[0],w);
  start();while(n.pending){respond(g);advance(n)}
  assert.equal(masteryPercent(w),25);assert.equal(s.meta.studyBps,2000);
  assert.equal(inspectSave(exportSave(g)).n.words[0].recall,1);
  const bad=JSON.parse(exportSave(g));bad.game.n.words[0].recall=-1;
  assert.throws(()=>inspectSave(JSON.stringify(bad)));
});
