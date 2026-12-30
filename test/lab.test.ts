import test from 'node:test';
import assert from 'node:assert/strict';
import {config,Station,UNIT} from '../src/engine.ts';
import {fresh,pack,unpack,exportSave,inspectSave} from '../src/save.ts';
import {items} from '../src/study.ts';
import {cardCourse} from '../src/cards.ts';
import {reading} from '../src/kana.ts';
import {trail,startRun,encounter,shinyOdds,maxBerries,answerWild,type Trail,type Wild} from '../src/trail.ts';
import {power} from '../src/bond.ts';
import {blocked,boostKinds,boosts,buyBoost,buyUpgrade,claimPrize,describe,nextPrize,price,prizes,step,upgradeKinds,upgrades} from '../src/lab.ts';
import {advanceDrill,canDrill,drillKinds,finished,pick,startDrill,twins} from '../src/drill.ts';
const c=config(),T0=1_800_000_000,all=items(c,0),dex=c.regions[0].dex;
function random(seed:number){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function setup(){const g=fresh(T0*1000),t=g.trail=trail() as Trail;g.s.gain(100000n*UNIT);g.s.buy(0,10);g.s.hire(0);g.s.kp=10000n;return {g,s:g.s,t}}
test('Prices double with each purchase and step back with time',()=>{
  const {g,s,t}=setup();assert.equal(price(t,'focus',T0),3);
  buyBoost(s,t,'focus',T0);buyBoost(s,t,'focus',T0);buyBoost(s,t,'focus',T0);
  assert.equal(10000n-s.kp,21n);assert.equal(price(t,'focus',T0),24);assert.equal(s.focusUntil-s.now,900000);
  const wait=boosts.focus.dropSec;assert.equal(step(t,'focus',T0+100).drop,wait-100);
  assert.equal(price(t,'focus',T0+wait-1),24);assert.equal(price(t,'focus',T0+wait),12);assert.equal(price(t,'focus',T0+wait*9),3);
  // A purchase keeps the time already waited toward the next step.
  buyBoost(s,t,'focus',T0+wait+600);assert.equal(price(t,'focus',T0+wait+600),24);assert.equal(step(t,'focus',T0+wait+600).drop,wait-600);
  inspectSave(exportSave(g));
});
test('Every closed boost gives a reason, and open ones do what they say',()=>{
  const empty=new Station(c),t0=trail();for(const k of ['focus','supply','hatch'] as const)assert.ok(blocked(empty,t0,k));
  const {g,s,t}=setup(),raw=s.raw,rate=s.automated;
  buyBoost(s,t,'supply',T0);assert.equal(s.raw-raw,rate*300n);const pd=s.pd;buyBoost(s,t,'cache',T0);assert.equal(s.pd-pd,2n);
  buyBoost(s,t,'basket',T0);assert.equal(t.berries,3);assert.match(blocked(s,t,'basket'),/full/);
  buyBoost(s,t,'incense',T0);assert.throws(()=>buyBoost(s,t,'incense',T0),/Lit/);startRun(c,g.n,t,T0,0,random(1));assert.equal(t.run!.lure,true);assert.equal(t.lure,undefined);
  assert.match(blocked(s,t,'hatch'),/Nursery/);s.kp=0n;assert.throws(()=>buyBoost(s,t,'supply',T0),/Catch more/);
  for(const k of boostKinds)assert.ok(describe(s,k,String).length>4);inspectSave(exportSave(g));
});
test('Upgrades stop at their top level and change the rules they name',()=>{
  const {g,s,t}=setup(),id=dex[0];t.caught[id]=1;const p=power(t,id);
  for(const k of upgradeKinds){for(const _ of upgrades[k].costs)buyUpgrade(s,t,k);assert.throws(()=>buyUpgrade(s,t,k),/top level/);assert.equal(upgrades[k].text.length,upgrades[k].costs.length+1)}
  assert.equal(shinyOdds(t),32);assert.equal(maxBerries(t),6);assert.equal(power(t,id),p+8);t.berries=6;unpack(pack(g));
  assert.throws(()=>unpack(pack(g).replace('"charm":4','"charm":9')),/Damaged/);
});
test('Dex rewards pay in order, and two make the next Pokémon shiny',()=>{
  const {g,s,t}=setup();assert.throws(()=>claimPrize(s,t,'R1',76,5));
  for(let i=0;i<prizes.length;i++)claimPrize(s,t,'R1',76,76);assert.equal(nextPrize(t,'R1'),-1);assert.equal(nextPrize(t,'R2'),0);assert.equal(t.sparkle,true);
  startRun(c,g.n,t,T0,0,()=>.99);assert.equal((t.run!.card as Wild).shiny,true);assert.equal(t.sparkle,undefined);inspectSave(exportSave(g));
});
test('Tracking favors one Pokémon only when no review is waiting',()=>{
  const g=fresh(T0*1000),t=trail(),id='dex0015';t.track=id;let hits=0,base=0;
  for(const d of dex)t.caught[d]=1;g.n.words=[];
  const run=()=>({step:0,combo:0,best:0,seen:[],haul:[],missed:[],rp:0n,kp:0,read:0,pathLeft:0} as any),rand=random(9);
  for(const d of dex.slice(0,6))g.n.words.push({course:'jpNames',item:d,stage:1,mode:0,due:T0+9999,wins:[0],rank:0,dates:[T0]});
  for(let i=0;i<3000;i++){if(encounter(c,g.n,t,run(),T0,0,rand).id===id)hits++;const other=trail();other.caught=t.caught;if(encounter(c,g.n,other,run(),T0,0,rand).id===id)base++}
  assert.ok(hits>base*5&&hits/3000<.35,hits+' '+base);
});
test('Exercises always have one right answer and never touch the save',()=>{
  const {g}=setup(),before=pack(g),met=all.slice(0,20);
  for(const kind of drillKinds)for(let seed=1;seed<40;seed++){
    const rand=random(seed),d=startDrill(kind,all,seed%5?met:[...all.slice(0,8)],met,seed%2?cardCourse.items.slice(0,9).map(i=>i.id):[],rand);assert.equal(d.list.length,10);
    for(const q of d.list){assert.equal(q.choices.length,4,kind+q.big);assert.equal(new Set(q.choices).size,4);assert.ok(q.choices[q.right]&&q.note)}
    let n=0;while(!finished(d)){n++;pick(d,n===2?(d.list[d.at].right+1)%4:d.list[d.at].right);assert.throws(()=>pick(d,0));advanceDrill(d)}
    assert.equal(n,11);assert.equal(d.score,9);
  }
  for(const set of twins)assert.equal(new Set([...set].map(reading)).size,4,set);
  assert.equal(canDrill('roots',[]),false);assert.equal(pack(g),before);
});
test('A tracked 0.5 save opens, and the kit raises Trail pay',()=>{
  const {g,s,t}=setup();startRun(c,g.n,t,T0,0,random(2));const old=JSON.parse(pack(g));for(const k of ['lab','boosts','prizes'])delete old.trail[k];
  assert.deepEqual(unpack(JSON.stringify(old)).trail!.lab,{});
  const card=():Wild=>({kind:'wild',id:dex[1],shiny:false,first:false,meet:false,mode:'kanaToName',misses:[],choices:dex.slice(0,4)});
  t.run!.card=card();answerWild(s,g.n,t,dex[1],1,T0);const plain=(t.run!.card as Wild).rp!;t.lab.kit=5;t.lab.jar=3;t.run!.card=card();answerWild(s,g.n,t,dex[1],1,T0);
  assert.equal((t.run!.card as Wild).rp,plain*2n);
});
