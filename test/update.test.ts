import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {config,UNIT,B} from '../src/engine.ts';
import {KEY,fresh,commit,exportSave,inspectSave,restoreSave,pack,unpack,elapse} from '../src/save.ts';
import {ledger} from '../src/ledger.ts';
import {visit,notebook,begin,advance,submit,answer,items} from '../src/study.ts';
import {achievements,preview,score} from '../src/progression.ts';
import {run} from '../src/simulate.ts';
const read=(file:string)=>JSON.parse(readFileSync(file,'utf8'));
function storage(){
  const data=new Map<string,string>();
  return {getItem:(key:string)=>data.get(key)??null,setItem:(key:string,val:string)=>{data.set(key,val)}};
}
function lab(){
  const s=ledger(config());s.gain(10000000000n*UNIT);s.buy(0,50);s.open('lab');return s;
}
test('Only requested settings and bonus rules differ from v0.3',()=>{
  const c=structuredClone(read('data/config.json'));
  delete c.quiz.courses[0].items;
  const johto=c.regions.pop();assert.equal(johto.id,'R3');
  for(const r of c.regions)delete r.dex;
  const baseline=read('reference/frozen.json');
  assert.equal(c.title,'Kotoba Quest');
  baseline.balanceVersion='0.3.2';delete baseline.quiz.kpDailyLimit;
  baseline.quiz.initialNames=baseline.quiz.newItemsPerDay;delete baseline.quiz.newItemsPerDay;
  baseline.bonuses.focus.cooldownSec=1200;baseline.bonuses.dataCache.dailyLimit=3;
  baseline.bonuses.debrief={minimumAwaySec:60,restoreSec:7200,answers:4};
  for(const t of baseline.bonusTiers){t.answers=t.debriefKP;delete t.debriefKP}
  assert.deepEqual(c,{...baseline,title:'Kotoba Quest'});
});
test('All Kanto and Johto names, unique regional membership, full share uses each denominator',()=>{
  const c=config(),course=read('data/course.json');
  assert.deepEqual(c.quiz.courses[0],course);
  const ids=Array.from({length:251},(_,i)=>'dex'+String(i+1).padStart(4,'0'));
  assert.deepEqual(c.quiz.courses[0].items.map(w=>w.id),ids);
  assert.deepEqual(c.regions.map(r=>r.dex.length),[76,75,100]);
  assert.deepEqual(c.regions.flatMap(r=>r.dex).sort(),ids);
  for(let i=0;i<2;i++){
    const ws=items(c,i).map(x=>preview(c.quiz.activeCourse,x.id,0));
    for(const w of ws)for(let k=0;k<3;k++)score(c,w,w.due,true);
    assert.equal(achievements(c,ws,i).studyBps,2000);
    assert.equal(achievements(c,ws.slice(0,12),i).studyBps,i===0?315:320);
    assert.equal(achievements(c,ws,1-i).studyBps,0);
  }
});
test('Visit count is read-only, includes due at boundary and distinguishes optional names, resume and caught-up',()=>{
  const c=config(),n=notebook(),blank=structuredClone(n);
  assert.deepEqual(visit(c,n,0),{due:0,fresh:6,next:null,seen:0,pending:'new',caughtUp:true});
  assert.deepEqual(n,blank);
  for(let i=0;i<2;i++){
    const r=begin(c,n,0)!;advance(n);assert.equal(visit(c,n,0).pending,'resume');
    for(const p of r.questions){submit(c,n,0,answer(items(c).find(x=>x.id===p.id)!,p.mode));advance(n)}
  }
  assert.deepEqual(visit(c,n,599),{due:0,fresh:0,next:600,pending:'done',caughtUp:true,seen:6});
  assert.equal(visit(c,n,600).due,6);assert.equal(visit(c,n,600).caughtUp,false);
  assert.equal(visit(c,n,600,1).due,0);
  assert.equal(visit(c,n,15*3600-1).fresh,0);assert.equal(visit(c,n,15*3600).fresh,0);
  assert.equal(n.introduced,6);
});
test('Trade max matches every single analysis down to fractional RP, counts and PD sources',()=>{
  const a=lab(),b=lab();a.gain(19n);b.gain(19n);
  const o=a.maxTrade;assert.deepEqual(o,{count:18n,price:525240000n,total:9454320000n,pd:216n});
  a.tradeMax(o.price,o.count);for(let i=0n;i<o.count;i++)b.analyze(o.price);
  assert.equal(pack({...fresh(0),s:a}),pack({...fresh(0),s:b}));
  assert.equal(a.maxTrade.count,0n);assert.equal(a.raw%UNIT,19n);
  assert.throws(()=>a.tradeMax(o.price,o.count));
  assert.equal(inspectSave(exportSave({...fresh(0),s:a})).s.pdIn.lab,o.pd);
});
test('Trade max is atomic for locked Lab and stale quotes, with no JS number overflow',()=>{
  const a=ledger(config());assert.equal(a.maxTrade.count,0n);assert.throws(()=>a.tradeMax(a.quote,1n));
  const s=lab(),o=s.maxTrade;s.gain(10n**34n*UNIT);
  const before=pack({...fresh(0),s});
  assert.throws(()=>s.tradeMax(o.price,o.count));assert.throws(()=>s.tradeMax(o.price+1n,s.maxTrade.count));
  assert.equal(pack({...fresh(0),s}),before);
  const large=s.maxTrade;s.tradeMax(large.price,large.count);
  assert.equal(B(s.analyses),large.count);assert.equal(s.pdIn.lab,large.count*12n);
  assert.equal(inspectSave(exportSave({...fresh(0),s})).s.analyses,large.count);
});
test('Backup restores partial rounds, earned KP, Sets and exactly one absence across reload',()=>{
  const g=fresh(1000),store=storage(),dest=fresh(0);g.s=lab();
  const r=begin(g.s.cfg,g.n,1)!;advance(g.n);
  const p=r.questions[0];g.s.kp+=B(submit(g.s.cfg,g.n,1,answer(items(g.s.cfg).find(x=>x.id===p.id)!,p.mode)));
  const raw=exportSave(g);assert.equal(pack(inspectSave(' '+raw+'\n')),pack(g));
  commit(dest,store);commit(dest,store);
  const now=1000+8*3600000,copy=restoreSave(raw,dest,store,now);
  assert.equal(copy.revision,3);assert.equal(copy.s.kp,1n);assert.ok(copy.s.opened.has('lab'));
  assert.deepEqual(copy.n.pending,g.n.pending);assert.equal(copy.recent?.duration,8*3600000);
  const back=unpack(store.getItem(KEY)!);elapse(back,now,true);
  assert.equal(copy.s.raw,back.s.raw);assert.equal(copy.s.pd,back.s.pd);assert.deepEqual(copy.s.receipt,back.s.receipt);
  assert.throws(()=>restoreSave(raw,dest,store,now),/another tab/);
});
test('Bad clipboard input, version mismatches, untrusted labels and failed writes leave the current save intact',()=>{
  const g=fresh(0),store=storage();commit(g,store);const before=store.getItem(KEY);
  const incoming=fresh(1);begin(incoming.s.cfg,incoming.n,0);
  const obj=JSON.parse(exportSave(incoming));
  const bad=['',']','{}',JSON.stringify({...obj,backupVersion:2}),JSON.stringify({...obj,balanceVersion:'0.4.0'}),
    JSON.stringify({...obj,game:{...obj.game,version:4}})];
  obj.game.s.raw.int='99';bad.push(JSON.stringify(obj));obj.game.s.raw.int='10000000000000';
  obj.game.s.cfg={};bad.push(JSON.stringify(obj));delete obj.game.s.cfg;
  obj.game.n.pending.questions[0].choices[0]='<b>unknown</b>';bad.push(JSON.stringify(obj));
  for(const text of bad){assert.throws(()=>restoreSave(text,g,store,1));assert.equal(store.getItem(KEY),before)}
  assert.throws(()=>restoreSave(exportSave(incoming),g,{...store,setItem(){throw Error('storage full')}},1));
  assert.equal(store.getItem(KEY),before);assert.equal(g.revision,1);
});
test('Migrate an unexpired v0.3 receipt while keeping its partial round and balances',()=>{
  const raw=readFileSync('reference/v3-save.json','utf8').trim();
  const expected=JSON.parse(raw),r=expected.s.receipt;
  expected.s.cacheDay=-1;expected.s.cacheUses=0;expected.s.crew=[0,0,0,0,0];
  r.required=r.costKP;r.correct=0;delete r.expires;delete r.costKP;
  assert.deepEqual(JSON.parse(pack(inspectSave(raw))),expected);
});
test('Raw v3 save settles old mastery once then uses the expanded denominator',()=>{
  const g=fresh(1000);g.s=ledger(config());
  const w=preview('jpNames',items(g.s.cfg)[0].id,0);for(let i=0;i<3;i++)score(g.s.cfg,w,w.due,true);
  g.n.words=[w];g.partner=w.item;g.s.meta.studyBps=166;
  const old=pack(g);elapse(g,61000,true);
  const next=restoreSave(old,fresh(),storage(),61000);
  assert.equal(next.s.raw,g.s.raw);assert.equal(next.s.meta.studyBps,26);assert.equal(next.partner,w.item);
});
test('690 sweep rows plus play patterns. Quiz time uses exact answers and elapsed time',()=>{
  const lines=readFileSync('reports/regions.csv','utf8').trim().split(/\r?\n/);
  const cols=lines.shift()!.split(','),rows=lines.map(x=>x.split(','));
  for(const region of ['R1','R2']){
    const subset=rows.filter(r=>r[cols.indexOf('region')]===region);
    assert.equal(subset.length,345);
    assert.equal(new Set(subset.map(r=>r.slice(0,3).join('/'))).size,345);
  }
  for(const row of rows){
    const number=(k:string)=>Number(row[cols.indexOf(k)]);
    const minutes=number('questionCount')/6;
    assert.equal(number('quizMinPerDay'),+(minutes*86400/number('finishSec')).toFixed(4));
    assert.ok(number('mastered')<=number('rosterSize'));
    assert.ok(minutes<=number('attentionMin')+0.01);
  }
  const one=run(config(),'twice','study'),many=run(config(),'twice','study',{clearQueue:true});
  assert.deepEqual([one.mastered,many.mastered,one.quizMinPerDay,many.quizMinPerDay],[21,54,1,2.6207]);
});
