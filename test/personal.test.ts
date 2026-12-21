import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {config,Station,UNIT} from '../src/engine.ts';
import {items,visit,submit,advance,answer,pauseDebrief,weakSample} from '../src/study.ts';
import {fresh,exportSave,inspectSave,elapse,type Game} from '../src/save.ts';
import {openRound} from '../src/presentation.ts';
import {personalSweep} from '../src/personal.ts';

function answerOne(g:Game,correct=true){
 const {n,s}=g,q=n.pending!,t=g.stamp/1000;
 if(q.preview)advance(n);
 const p=q.questions[q.at],v=items(s.cfg).find(x=>x.id===p.id)!;
 const reward=submit(s.cfg,n,t,correct?answer(v,p.mode):'wrong',false,s);
 s.kp+=BigInt(reward);
 assert.throws(()=>submit(s.cfg,n,t,'second',false,s));
 advance(n);return p;
}
function managed(){
 const g=fresh(0),s=g.s;
 s.buy(0);s.gain(15n*UNIT);s.hire(0);return g;
}
test('A new region offers six starters once, independently of midnight or a retired setting',()=>{
 const g=fresh(0),{n,s}=g,c=s.cfg;
 assert.equal(visit(c,n,0).fresh,6);
 while(visit(c,n,0).fresh){openRound(c,n,0,0,'');while(n.pending)answerOne(g)}
 assert.equal(n.introduced,6);assert.equal(n.earned,8);
 assert.equal(visit(c,n,600).due,6);assert.equal(visit(c,n,54000).fresh,0);
 const old=JSON.parse(exportSave(g));old.game.n.newLimit=20;
 const migrated=inspectSave(JSON.stringify(old));
 assert.equal(visit(c,migrated.n,86400).fresh,0);assert.equal(migrated.s.kp,8n);
});
test('Repeatable practice rotates guests, has uncapped KP and never grants clean wins, stages or mastery',()=>{
 const g=fresh(0),{n,s}=g;s.cfg.quiz.initialNames=3;s.kp=2n**89n;
 const start=()=>openRound(s.cfg,n,0,0,'',undefined,Math.random,'practice')!;
 const initial=start();assert.ok(!initial.practice);while(n.pending)answerOne(g);
 const seen=structuredClone(n.words);
 for(let i=0;i<8;i++){
   const round=start();assert.ok(round.rewarded&&round.practice);
   assert.equal(new Set(round.questions.map(q=>q.id)).size,3);
   while(n.pending)answerOne(g);
 }
 assert.deepEqual(n.words,seen);assert.equal(n.earned,36);
 assert.equal(inspectSave(exportSave(g)).s.kp,2n**89n+36n);
 const check=start();if(!seen.some(w=>w.item===check.questions[0].id))answerOne(g);
 const miss=answerOne(g,false);const w=n.words.find(x=>x.item===miss.id)!;
 assert.equal(w.due,120);assert.deepEqual({...w,due:600},seen.find(v=>v.item===miss.id));
 const weak=seen[0],strong={...seen[1],stage:6,wins:[0,1,2]};
 assert.ok(Array.from({length:100},(_,i)=>weakSample([weak,strong],1,()=>i/100)[0]).filter(x=>x===weak).length>90);
});
test('Debrief orders reviews, introductions and weak practice, with no KP, including a 12-answer tier',()=>{
 const g=managed(),{n,s}=g;s.cfg.quiz.initialNames=5;
 openRound(s.cfg,n,0,0,'');while(n.pending)answerOne(g);
 const kp=s.kp,earned=n.earned;s.cfg.bonuses.debrief.answers=12;
 elapse(g,8*3600000,true);const receipt=s.receipt!,before=s.raw;
 assert.equal(receipt.amount,4485n*UNIT);
 for(const [idx,expected] of [3,2,3,3,1].entries()){
   const r=openRound(s.cfg,n,28800,0,'',undefined,Math.random,receipt)!;
   assert.equal(r.questions.length,expected);assert.equal(r.preview,idx>=1);assert.equal(r.practice,idx>=2);
   while(n.pending){
     const p=answerOne(g);assert.ok(p.released);assert.equal(s.kp,kp);assert.equal(n.earned,earned);
     assert.equal(s.raw-before,receipt.amount*BigInt(receipt.correct)/12n);
   }
 }
 assert.equal(s.receipt,undefined);assert.equal(s.raw-before,receipt.amount);assert.equal(n.words.length,5);
});
test('Pausing, restoring, missing and replacing a Debrief cannot repeat payment or lose earned RP',()=>{
 const g=managed();elapse(g,3600000,true);
 const {n,s}=g;openRound(s.cfg,n,3600,0,'',undefined,Math.random,s.receipt);
 const a=answerOne(g,false);assert.equal(a.released,0n);assert.equal(s.receipt!.correct,0);
 answerOne(g);const paid=s.raw;pauseDebrief(n);
 const back=inspectSave(exportSave(g));assert.equal(back.s.receipt!.correct,1);
 elapse(back,3600000+59000,true);assert.equal(back.s.receipt!.correct,1);
 elapse(back,3600000+119000,true);assert.ok(back.s.raw>=paid);
 assert.equal(back.s.receipt!.correct,0);assert.equal(back.s.kp,0n);
});
test('Data Cache pays at most three times each Tokyo day and preserves cooldown across midnight and restore',()=>{
 const g=managed(),s=g.s;s.kp=100n;
 for(let i=0;i<3;i++){elapse(g,(12+i)*3600000+1000);s.redeem('dataCache',g.stamp/1000)}
 const next=inspectSave(exportSave(g)).s;
 assert.equal(next.cacheLeft(53999),0);assert.equal(next.cacheLeft(54000),3);
 next.settle(54000000);assert.throws(()=>next.redeem('dataCache'));
 next.settle(54001000);assert.throws(()=>next.redeem('dataCache',53999));
 assert.equal(next.kp,94n);assert.equal(next.pdIn.cache,6n);next.redeem('dataCache');
 assert.equal(next.pdIn.cache,8n);assert.equal(next.cacheUses,1);
});
test('Focus cannot exceed 25% sustained uptime at any tier',()=>{
 for(const tier of [undefined,'lab','museum'] as const){
   const s=managed().s;s.kp=20n;if(tier)s.opened.add(tier);
   s.redeem('focus');assert.equal(s.nextFocus,4*s.focusUntil);
   s.settle(s.nextFocus-1);assert.throws(()=>s.redeem('focus'));s.settle(s.nextFocus);s.redeem('focus');
 }
});
test('35% report reproduces both policies and marks every finish-time change over 10%',()=>{
 const rows=personalSweep();assert.equal(rows.length,10);
 for(const r of rows){assert.equal(r.flag,Math.abs(r.changePct)>10?'YES':'no');assert.equal(r.kpEarned,r.kpSpent+Number(r.kpLeft))}
 const csv=[Object.keys(rows[0]),...rows.map(x=>Object.values(x))].map(r=>r.join(',')).join('\n');
 assert.equal(csv,readFileSync('reports/personal-35.csv','utf8').trim().replaceAll('\r',''));
});
