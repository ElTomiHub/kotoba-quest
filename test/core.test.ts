import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Station,B,config,UNIT,prices,sum,regionData} from '../src/engine.ts';
import {rows,ledger} from '../src/ledger.ts';
import {achievements,book,bind,depart,preview,score,permit,grantMenu} from '../src/progression.ts';
import {begin,advance,submit,items,answer,notebook,refresh} from '../src/study.ts';
import {KEY,fresh,commit,elapse,pack,unpack} from '../src/save.ts';
import {run,probe,sweep,stringify,profiles} from '../src/simulate.ts';
import {compare} from '../src/compare.ts';
import {semantic,shape,validate} from '../src/validate.ts';
import {reading,ascii,norm} from '../src/kana.ts';
import {build,fetchSpecies} from '../src/import.ts';
import manifest from '../data/manifest.json' with {type:'json'};
import species from '../data/species.json' with {type:'json'};
import r3 from '../examples/region-3.json' with {type:'json'};
const H=3600000;
function one(){
  const s=new Station(config());s.buy(0);s.gain(15n*UNIT);s.hire(0);return s;
}
test('Appendix A exact byte hash and all 32 cells of every data column',()=>{
  const a=readFileSync('reference/appendix-a.md','utf8').replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(a).digest('hex'),'e6ddc2082cb5dd48264981aba237f02bb5480b670f65e5c604e372ebf58046e3');
  const lines=a.split('\n').filter(line=>/^\| \d\d:\d\d \|/.test(line)&&line.split('|').length===9);
  assert.equal(lines.length,32);
  const frames:typeof rows=[];const s=ledger(config(),'plain',true,frames);
  assert.deepEqual(frames,rows);
  for(const [i,line] of lines.entries()){
    const [time,action,...values]=line.split('|').slice(1,-1).map(x=>x.trim());
    const [m,t]=time.split(':').map(Number);
    assert.deepEqual({sec:60*m+t,action,values:values.map(x=>B(x.replaceAll(',','')))},rows[i]);
  }
  assert.deepEqual(s.count,[50,25,25,15,5]);assert.equal(s.spent,22730406n);
  assert.equal(s.lifetime,32780905n*UNIT);assert.equal(s.pd,6n);assert.equal(s.kp,0n);
});
test('Historical routes and v0.3 study delta are intentionally separate',()=>{
  assert.equal(ledger(config(),'study').rp,19347909n);
  assert.equal(ledger(config(),'airships').rp,12859072n);
  const s=ledger(config(),'currentStudy');assert.equal(s.rp,10482909n);assert.equal(s.kp,5n);assert.ok(!s.receipt);
});
test('Prices include per-unit ceilings, exact above 2^53, no illegal partial buy',()=>{
  const s=new Station(config());
  assert.deepEqual(s.prices[0].slice(0,7),[0n,10n,22n,36n,52n,70n,91n]);
  assert.equal(s.prices[4][100],15657499342719n);assert.ok(prices(2000000,1.15,200)[200]>2n**53n);
  assert.throws(()=>s.buy(0,5));assert.throws(()=>s.buy(1));assert.throws(()=>s.buy(0,101));assert.equal(s.rp,10n);
});
test('Manual payout survives suspend and is locked at launch',()=>{
  const s=new Station(config());s.buy(0);s.launch(0);s.gain(120n*UNIT);s.buy(0,4);assert.throws(()=>s.hire(0));
  const a=s.raw;s.settle(H,true);s.settle(H,true);s.settle(50,true);assert.equal(s.raw-a,5n*UNIT);assert.equal(s.now,H);
});
test('Huge wallets and fractional rate carry are independent of update cadence',()=>{
  const a=one(),b=one();
  for(const s of [a,b]){s.gain(2n**90n*UNIT);s.meta.studyBps=1666;s.kp=2n**61n;s.pd=2n**73n}
  for(let i=1;i<=2001;i++)a.settle(i);
  b.settle(2001);assert.equal(a.raw,b.raw);a.redeem('dataCache');assert.equal(a.kp,2n**61n-2n);assert.equal(a.pd,2n**73n+2n);
});
test('RP and PD storage separate. Camp upgrades and ledger tick boundary',()=>{
  const a=one();a.settle(36*H,true);assert.equal(a.rp,30435n);assert.equal(a.creditedMs,2*H);
  const s=ledger(config());assert.equal(s.capMs,24*H);
  s.settle(1815000);assert.equal(s.pd,7n);s.settle(3614999);assert.equal(s.pd,7n);s.settle(3615000);assert.equal(s.pd,8n);
});
test('35% production satisfies the bound, early returns cannot mint a reserve',()=>{
  const s=one();s.settle(300000,true);assert.equal(s.rp,300n);assert.equal(s.receipt,undefined);
  s.settle(600000,true);assert.equal(s.rp,405n);s.settle(750000);assert.equal(s.reservoir,300000);
  const p=probe(ledger(config()));assert.equal(p.multiple,17.9134);assert.equal(p.effectiveRatio,2.8029);
  assert.equal(p.rp,'587216250');assert.equal(p.debrief,'256317750');
  assert.equal(probe(new Station(config())).multiple,null);
});
test('Debrief restores only missing base and Focus. No PD or extra time',()=>{
  const s=one();s.kp=20n;s.opened.add('lab');s.ind.lab.autoRPPerSec=0;
  s.redeem('focus');s.settle(600000,true);
  assert.equal(s.raw,747n*UNIT);const o=s.receipt!,pd=s.pd;assert.equal(o.amount,273n*UNIT);
  s.buy(0);s.opened.add('museum');const before=s.raw;
  assert.equal(o.required,8);for(let i=1;i<=8;i++){s.release(o.id);assert.equal(s.raw-before,o.amount*B(i)/8n)}
  assert.equal(s.raw-before,273n*UNIT);assert.equal(s.pd,pd);assert.equal(s.now,600000);assert.equal(s.kp,17n);
  assert.throws(()=>s.release(o.id));assert.equal(s.kp,17n);
});
test('Debrief survives time and short breaks, never carries across another qualifying absence',()=>{
  const s=one();s.settle(H,true);const old=s.receipt!;
  s.release(old.id);s.settle(2*H);s.settle(s.now+59999,true);assert.equal(s.receipt,old);
  const saved=s.raw;s.settle(s.now+60000,true);assert.ok(s.raw>=saved);
  assert.equal(s.receipt,undefined);assert.throws(()=>s.release(old.id));
  s.settle(s.now+H,true);assert.equal(s.receipt!.correct,0);assert.equal(s.kp,0n);
});
test('Garden hatch pays crossing once and locks further claims',()=>{
  const s=ledger(config());s.kp=10n;s.gain(1000000000n*UNIT);s.buy(3,9);s.target(3);
  s.redeem('hatchAssist');assert.throws(()=>s.redeem('hatchAssist'));s.settle(s.now+s.hatchLeft);
  const before=s.pd;s.hatch(3);s.orders(3);assert.equal(s.row(3),90000n*UNIT);
  assert.equal(s.pd-before,17n);assert.throws(()=>s.hatch(3));
});
test('Updated Lab requires current price and no cooldown',()=>{
  const s=ledger(config());s.gain(10000000000n*UNIT);s.buy(0,50);s.open('lab');
  const q=s.quote;s.buy(4);assert.throws(()=>s.analyze(q));const pd=s.pd;
  s.analyze(s.quote);s.analyze(s.quote);assert.equal(s.pd-pd,24n);
});
test('Scheduled questions meet all three directions and preserve typing precision',()=>{
  const c=config(),n=notebook();
  for(const t of [0,600,87000]){
    const r=begin(c,n,t,0,undefined,()=>0.5)!;if(r.preview)advance(n);
    for(const q of r.questions){
      const i=items(c).find(x=>x.id===q.id)!;
      if(t===87000){assert.equal(q.mode,'kanaToRomaji');assert.equal(submit(c,n,t,''),0)}
      else assert.equal(new Set(q.choices).size,4);
      submit(c,n,t,t===87000?ascii(i.romaji):answer(i,q.mode));assert.equal(q.result,true);
      assert.throws(()=>submit(c,n,t,'retry'));advance(n);
    }
  }
  assert.equal(achievements(c,n.words).mastered,3);assert.equal(achievements(c,n.words).studyBps,78);
});
test('Practice and assisted results, Tokyo rollover and no duplicate KP',()=>{
  const c=config(),n=notebook();const r=begin(c,n,0,0,'kanaToRomaji')!;
  for(const q of r.questions){submit(c,n,0,'',true);advance(n)}
  assert.equal(n.earned,0);assert.equal(n.words.length,0);
  begin(c,n,0);advance(n);submit(c,n,0,'',true);
  assert.equal(n.words.find(w=>w.item===n.pending!.questions[0].id)!.due,120);
  advance(n);n.earned=15;const q=n.pending!.questions[1];
  assert.equal(submit(c,n,0,items(c).find(x=>x.id===q.id)!.meaning),1);assert.equal(n.earned,16);
  refresh(n,53999);assert.equal(n.earned,16);refresh(n,54000);assert.equal(n.earned,0);
  assert.ok(n.pending);assert.throws(()=>submit(c,n,54000,'reopen'));
});
test('Gold counts once. Region-specific share excludes unrelated entries and survives a miss',()=>{
  const c=config();const ws=items(c).map(i=>preview('jpNames',i.id,0));
  for(const w of ws)for(let j=0;j<6;j++)score(c,w,w.due,true);
  score(c,ws[0],ws[0].due,false);assert.equal(ws[0].rank,3);
  assert.equal(achievements(c,ws,0,ws[0].item).studyBps,2000);
  assert.equal(achievements(c,ws,1).studyBps,0);assert.equal(achievements(c,ws.slice(0,1)).studyBps,26);
  assert.equal(permit(c,0,0,ws),43200);assert.equal(permit(c,0,0,ws,1),129600);
  assert.throws(()=>achievements(c,[...ws,ws[0]]));assert.throws(()=>achievements(c,ws,1,ws[0].item));
});
test('Pack/restore retains timers, pending quiz, wallet, receipt and Set identity',()=>{
  const g=fresh(1);g.s=ledger(config());begin(g.s.cfg,g.n,0);
  elapse(g,8*H+1,true);const back=unpack(pack(g));
  assert.deepEqual(back.n,g.n);assert.deepEqual(back.s.opened,g.s.opened);assert.equal(back.s.raw,g.s.raw);
  const id=back.s.receipt!.id;back.s.kp=4n;while(back.s.receipt)back.s.release(id);const snapshot=unpack(pack(back));
  elapse(snapshot,8*H+1,true);assert.equal(snapshot.s.raw,back.s.raw);assert.equal(snapshot.s.receipt,undefined);
});
test('Reject stale tab and incompatible save, preserve last written revision',()=>{
  const g=fresh(1),m=new Map<string,string>();
  const store={getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)}};
  commit(g,store);const stale=unpack(m.get(KEY)!);commit(g,store);
  assert.throws(()=>commit(stale,store));assert.equal(unpack(m.get(KEY)!).revision,2);
  assert.throws(()=>unpack('{"version":2}'));
});
test('Course generation, signs, macrons, full-width digits and source language',async()=>{
  const c=config();assert.deepEqual(build(manifest,[...species].reverse()),c.quiz.courses[0]);
  assert.equal(reading('ニドラン♀'),'nidoranmesu');assert.equal(reading('ニドラン♂'),"nidoran'osu");
  assert.equal(reading('ポリゴン２'),'porigontsū');assert.equal(reading('ガーディ'),'gādi');
  assert.equal(norm(' ＧＡＡＤＩ '),'gaadi');assert.throws(()=>reading('ヌ？'));
  const s=await fetchSpecies(58,async()=>Response.json(species.find(x=>x.id===58)));assert.equal(s.id,58);
  assert.throws(()=>build(manifest,species.slice(1)));
});
test('Schema and semantic checks accept another region but reject invalid choices',()=>{
  const c=config();validate(c);c.regions.push(structuredClone(r3));validate(c);assert.equal(regionData(c,2).survey.generators[0].baseRP,1000);
  assert.ok(shape({...c,extra:true}).length>0);c.regions[2].dex[0]='bad';
  assert.deepEqual(shape(c),[]);assert.throws(()=>validate(c));
  const b=config();b.economy.offline.tailBps=3333;assert.ok(semantic(b).length);
  b.economy.offline.tailBps=3334;validate(b);b.prestige.grantOptions[0].costGP=10;assert.throws(()=>validate(b));
});
test('GP spend, permit, duplicate binding, invalid departure, reset and R3 by data',()=>{
  const c=config();c.regions.push(structuredClone(r3));const s=new Station(c);const a=book();
  assert.throws(()=>bind(s,a,0));run(c,'twice','plain',{initial:s});const t=s.now/1000;
  assert.equal(bind(s,a,t),7n);assert.equal(bind(s,a,t),0n);s.kp=12n;
  assert.throws(()=>depart(s,a,t,[],[]));const ready=t+129600;
  assert.throws(()=>depart(s,a,ready,[],['solar','instruments']));assert.equal(a.gp,7n);
  const two=depart(s,a,ready,[],['archives','solar']);assert.equal(two.kp,12n);assert.equal(two.rp,250n);
  assert.equal(a.gp,0n);assert.throws(()=>depart(s,a,ready,[],[]));
  run(c,'twice','plain',{initial:two});const t2=ready+two.now/1000;
  assert.equal(bind(two,a,t2),8n);assert.deepEqual(grantMenu(c,2).map(o=>o.price),[5,4,5]);
  const three=depart(two,a,t2+129600,[],['solar']);assert.equal(three.rp,2500n);
  run(c,'twice','plain',{initial:three});assert.ok(three.bound);bind(three,a,t2+129600+three.now/1000);
  assert.throws(()=>depart(three,a,t2+1e8,[],[]));
});
test('Short visits, realistic attention, auditable sources and no hidden mandatory ledger',()=>{
  const c=config();
  for(const who of Object.keys(profiles) as (keyof typeof profiles)[]){
    const r=run(c,who);assert.equal(r.pdSpent,1563n);
    assert.equal(sum([r.clock,r.lab,r.orders,r.milestones,r.cache]),r.pdSpent+r.pdLeft);
    assert.ok(r.attentionMin<=profiles[who].minutes*r.visits);
    if(who==='scroll'){assert.equal(r.days,14);assert.equal(r.attentionMin,252.25)}
    if(who==='twice'||who==='three'){assert.ok(r.days>=13&&r.days<=15);assert.ok(r.firstProbe!.effectiveRatio!<=3)}
  }
});
test('Debrief tiers and answer-count experiment, no-clock reachability and grant tradeoff',()=>{
  const r=compare();
  assert.deepEqual(r.tiers.map(x=>x.final),['1476000','1944000','2880000']);
  assert.ok(r.tuned.every(x=>x.clockStoppedAfterG5<30&&x.scaledDays>=x.flatDays));
  assert.ok(r.r2[4].activeDays<r.r2[5].activeDays&&r.r2[4].days>r.r2[5].days);
});
test('345 simulations cover the sweep, preserving all no-study timings and wallet totals',()=>{
  const results=sweep();assert.equal(results.length,345);
  const archive=JSON.parse(readFileSync('reports/results.json','utf8'));
  for(const [i,x] of results.entries()){
    if(x.plan==='plain'){
      const {recoveries,practiceAnswers,cacheUses,focusUses,...plain}=x;
      assert.deepEqual(JSON.parse(stringify(plain)),archive[i]);
    }
    assert.equal(x.kpLeft,B(x.kpEarned-x.kpSpent));assert.ok(x.cacheUses<=3*x.tokyoDays);
  }
});
