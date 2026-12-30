import test from 'node:test';
import assert from 'node:assert/strict';
import {config,Station,UNIT,B} from '../src/engine.ts';
import {fresh,pack,unpack,exportSave,inspectSave} from '../src/save.ts';
import {items} from '../src/study.ts';
import {preview} from '../src/progression.ts';
import {cardCourse,termById} from '../src/cards.ts';
import {trail,startRun,answerWild,answerTerm,meetTerm,walk,refreshGoals,options,type Trail,type Wild,type TermCard} from '../src/trail.ts';
import {applyCrew,assign,candyOf,crewBps,evolutions,evolve,family,hearts,nextForms,power,readyToEvolve,stageOf,typesOf} from '../src/bond.ts';
import {allDone,bump,claim,freshGoals,goalText} from '../src/goals.ts';
import {GYMS,badgeId,bestTeam,gym,gymState,matchup,nextTurn,solution,startBattle,swap,takeTurn,typeNames,TURN_MS} from '../src/gym.ts';
import {reading} from '../src/kana.ts';
const c=config(),T0=1_800_000_000,dex=c.regions[0].dex;
function random(seed:number){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function setup(){const g=fresh(T0*1000);g.trail=trail();startRun(c,g.n,g.trail,T0,0,random(4));return {g,s:g.s,n:g.n,t:g.trail as Trail}}
const wild=(id:string,x:Partial<Wild>={}):Wild=>({kind:'wild',id,shiny:false,first:true,meet:false,mode:'kanaToName',misses:[],choices:[id,...dex.filter(y=>y!==id).slice(0,3)],...x});
test('Catches give family candy, and only clean reads grow hearts',()=>{
  const {s,n,t}=setup(),id='dex0004';
  for(let i=0;i<3;i++){t.run!.card=wild(id);answerWild(s,n,t,id,1,T0)}
  assert.equal(hearts(t,id),2);assert.equal(candyOf(t,'dex0006'),15);assert.equal(family('dex0006'),id);
  const card=wild(id);t.run!.card=card;answerWild(s,n,t,card.choices[1],1,T0);answerWild(s,n,t,id,1,T0);
  assert.equal(t.bond[id],3);assert.equal(candyOf(t,id),20);
});
test('Evolution needs candy and hearts, spends once and keeps a shiny',()=>{
  const {g,t}=setup();t.caught.dex0004=1;t.bond.dex0004=2;t.candy.dex0004=40;t.shiny=['dex0004'];
  assert.throws(()=>evolve(t,'dex0004','dex0005',dex));t.bond.dex0004=3;
  assert.throws(()=>evolve(t,'dex0004','dex0006',dex));assert.equal(readyToEvolve(t,dex).length,1);
  evolve(t,'dex0004','dex0005',dex);assert.equal(t.candy.dex0004,28);assert.equal(t.caught.dex0005,1);assert.deepEqual(t.shiny,['dex0004','dex0005']);
  assert.equal(evolutions(t,'dex0005',dex)[0].cost,30);assert.equal(evolutions(t,'dex0005',dex)[0].ready,false);unpack(pack(g));
  assert.equal(nextForms('dex0133').length,5);assert.equal(evolutions(t,'dex0133',dex).length,3);
});
test('Crew raises only its own managed row. The wallet, label and save agree',()=>{
  const {g,s,t}=setup();s.gain(10n**6n*UNIT);s.buy(0,10);s.hire(0);s.buy(1,1);s.hire(1);const base=s.row(0),other=s.row(1);
  t.caught.dex0006=1;t.bond.dex0006=15;assign(s,t,0,'dex0006');
  assert.equal(s.crew[0],crewBps(t,'dex0006'));assert.equal(s.row(0),base*(10000n+B(s.crew[0]))/10000n);assert.equal(s.row(1),other);
  assign(s,t,1,'dex0006');assert.deepEqual(t.crew,['','dex0006','','','']);assert.equal(s.row(0),base);
  const raw=pack(g),again=unpack(raw.replace(/"crew":\[0,\d+,0,0,0\]/,'"crew":[9999,9999,0,0,0]'));
  assert.deepEqual(again.s.crew,s.crew);inspectSave(exportSave(g));
  assert.throws(()=>assign(s,t,0,'dex0001'));
});
test('A 0.4 save gains candy and hearts from past catches',()=>{
  const {g}=setup();const old=JSON.parse(pack(g));delete old.s.crew;for(const k of ['bond','candy','crew','badges','team','goals'])delete old.trail[k];
  old.trail.caught={dex0004:4,dex0005:1};const next=unpack(JSON.stringify(old));
  assert.equal(hearts(next.trail!,'dex0004'),2);assert.equal(candyOf(next.trail!,'dex0004'),25);assert.deepEqual(next.s.crew,[0,0,0,0,0]);
});
test('Goals wait, pay once and return on a later day',()=>{
  const {s,t}=setup();
  for(let i=0;i<80;i++){const x=freshGoals(T0,0,false,random(i));assert.equal(new Set(x.list.map(g=>g.k)).size,3);assert.ok(x.list.every(g=>g.k!=='meet'&&g.k!=='battle'&&goalText(g)))}
  const goals=refreshGoals(t,T0,70,true,random(2));assert.equal(refreshGoals(t,T0+86400*30,70,true),goals);
  assert.throws(()=>claim(s,goals,0,UNIT));
  for(const g of goals.list)bump(goals,g.k,100);
  const kp=s.kp;goals.list.forEach((_,i)=>claim(s,goals,i,UNIT));assert.equal(s.kp-kp,9n);assert.throws(()=>claim(s,goals,0,UNIT));
  assert.ok(allDone(goals));assert.equal(refreshGoals(t,T0+60,70,true),goals);assert.notEqual(refreshGoals(t,T0+86400,70,true),goals);
});
test('Every gym has real rivals, a fair gate and a finite battle',()=>{
  for(const region of [0,1,2])for(let k=0;k<GYMS;k++){
    const g=gym(c,region,k),t=trail();assert.equal(new Set(g.foes).size,k===4?4:3);assert.ok(g.foes.every(id=>c.regions[region].dex.includes(id)));
    for(const id of c.regions[region].dex.slice(0,g.need)){t.caught[id]=1;t.bond[id]=3}
    assert.equal(gymState(c,t,region,k,g.need).open,k===0);if(k)t.badges.push(badgeId(c,region,k-1));
    assert.equal(gymState(c,t,region,k,g.need).open,true);assert.equal(gymState(c,t,region,k,g.need-1).open,false);
    const rand=random(k+region*9),b=startBattle(c,t,region,k,bestTeam(t,g.foes),rand);let n=0;
    while(!b.over){assert.ok(n++<200);const q=b.question;assert.equal(new Set(q.choices).size,4);assert.ok((q.choices as string[]).includes(solution(q)));takeTurn(t,b,solution(q),2000);if(!b.over)nextTurn(c,t,b,rand)}
    assert.equal(b.over,'won');
  }
});
test('Speed, type and timeouts decide a turn',()=>{
  const t=trail();for(const id of dex.slice(0,30)){t.caught[id]=1;t.bond[id]=1}t.caught.dex0007=t.bond.dex0007=1;
  const go=(ms:number,right=true)=>{const b=startBattle(c,t,0,4,['dex0007','dex0004'],random(3));b.foes[0].id='dex0077';b.foes[0].hp=b.foes[0].max=999;return {b,turn:takeTurn(t,b,right?solution(b.question):'',ms)}};
  assert.ok(go(1000).turn.dealt>go(5000).turn.dealt&&go(5000).turn.dealt>go(9000).turn.dealt);
  assert.equal(go(1000).turn.taken,0);assert.ok(go(9000).turn.taken>0);assert.ok(go(9000).turn.taken<go(1000,false).turn.taken);
  assert.equal(go(TURN_MS+2000).turn.right,false);assert.equal(go(1000).turn.effect,1);
  assert.equal(matchup('dex0007','dex0004'),1);assert.equal(matchup('dex0004','dex0007'),-1);assert.ok(power(t,'dex0006')>power(t,'dex0004'));
  const {b}=go(1000);assert.throws(()=>takeTurn(t,b,'',1));nextTurn(c,t,b);swap(b,1);assert.equal(b.mine,1);
  for(const id of dex)assert.ok(typesOf(id).length&&stageOf(id)<3);
  for(const name of Object.values(typeNames))assert.ok(reading(name));
});
test('Card words are shown first, then reviewed by the normal rules',()=>{
  const {g,s,n,t}=setup(),id=cardCourse.items[0].id;
  t.run!.card={kind:'term',id,meet:true,mode:'kanaToName',choices:[]};unpack(pack(g));meetTerm(n,t,T0);
  const w=n.words.find(x=>x.item===id)!;assert.equal(w.due,T0+60);assert.equal(w.stage,0);unpack(pack(g));
  for(const mode of ['kanaToName','nameToKana','kanaToRomaji','cloze'] as const){
    const choices=options(termById.get(id)! as any,cardCourse.items as any,mode,random(1));assert.equal(choices.length,4);
    const card:TermCard={kind:'term',id,meet:false,mode,choices};t.run!.card=card;w.due=T0;const kp=s.kp;
    assert.equal(answerTerm(s,n,t,id,T0+100),true);assert.equal(s.kp,kp+1n);unpack(pack(g));
  }
  assert.equal(w.wins.length,4);assert.ok(w.rank>=2);
  const card:TermCard={kind:'term',id,meet:false,mode:'cloze',choices:[id,...cardCourse.items.slice(1,4).map(i=>i.id)]};t.run!.card=card;w.due=T0;const stage=w.stage;
  answerTerm(s,n,t,card.choices[1],T0+200);assert.equal(w.stage,stage-1);assert.equal(card.result,'wrong');
  let seen=0;const fresh2=setup();
  for(let seed=1;seed<60;seed++){startRun(c,fresh2.n,fresh2.t,T0,0,random(seed),false,true);const run=fresh2.t.run!;while(!run.done){if(run.card.kind==='term')seen++;
    if(run.card.kind==='berry')(run.card as any).done=true;if(run.card.kind==='chest')run.card.rp=0n;if(run.card.kind==='fork')run.card.picked=run.card.paths[0];if(run.card.kind==='term')run.card.result='met';
    walk(c,fresh2.n,fresh2.t,T0,0,random(seed+run.step),false,true)}}
  assert.ok(seen>15);
  n.words.push(preview('jpNames',dex[0],T0));applyCrew(s,t);
});
