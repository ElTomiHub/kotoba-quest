import test from 'node:test';
import assert from 'node:assert/strict';
import {config,Station,UNIT} from '../src/engine.ts';
import {fresh,pack,unpack,exportSave,inspectSave} from '../src/save.ts';
import {preview} from '../src/progression.ts';
import {begin,submit,askAgain,advance,items,answer} from '../src/study.ts';
import {goal} from '../src/goal.ts';
import {beats,reading} from '../src/kana.ts';
import {RUN,SHINY_SURE,trail,startRun,walk,answerWild,pickBerry,tapChest,pickPath,differing,type Wild,type Trail} from '../src/trail.ts';
const c=config(),names=items(c,0),T0=1_800_000_000;
function random(seed:number){return ()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const wild=(id:string,extra:Partial<Wild>={}):Wild=>({kind:'wild',id,shiny:false,first:true,meet:false,mode:'kanaToName',misses:[],
  choices:[id,...names.map(i=>i.id).filter(x=>x!==id).slice(0,3)],...extra});
function setup(){
  const g=fresh(T0*1000);g.trail=trail();startRun(c,g.n,g.trail,T0,0,random(3));
  return {g,s:g.s,n:g.n,t:g.trail as Trail};
}
test('A walk has twelve cards, always ends at camp and survives a save at every step',()=>{
  for(let seed=1;seed<=60;seed++){
    let g=fresh(T0*1000);const rand=random(seed);g.trail=trail();let sec=T0;
    for(let r=0;r<3;r++){
      startRun(c,g.n,g.trail!,sec,0,rand);let cards=0;
      while(!g.trail!.run!.done){
        g=unpack(pack(g));const t=g.trail!,k=t.run!.card;cards++;
        if(k.kind==='wild'){if(rand()<.2)answerWild(g.s,g.n,t,k.choices.find(x=>x!==k.id)!,1,sec);if(rand()<.9)answerWild(g.s,g.n,t,k.id,9000*rand(),sec)}
        else if(k.kind==='berry')pickBerry(t);
        else if(k.kind==='chest')while(!tapChest(g.s,t));
        else if(k.kind==='fork')pickPath(t,k.paths[1]);
        g=unpack(pack(g));sec+=9;walk(c,g.n,g.trail!,sec,0,rand);
      }
      assert.equal(cards,RUN);
    }
    assert.equal(g.trail!.runs,3);inspectSave(exportSave(g));
  }
});
test('A due word is reviewed once. Free encounters never touch the schedule',()=>{
  const {s,n,t}=setup(),id=names[0].id;n.words.push(preview('jpNames',id,T0-10));
  t.run!.card=wild(id,{mode:'kanaToRomaji'});
  assert.equal(answerWild(s,n,t,id,1000,T0),true);
  const w=n.words[0];assert.equal(w.stage,1);assert.deepEqual(w.wins,[2]);assert.equal(w.due,T0+600);
  const before=JSON.stringify(w);
  t.run!.card=wild(id);answerWild(s,n,t,id,1000,T0+5);
  t.run!.card=wild(id);answerWild(s,n,t,names[5].id===id?names[6].id:t.run!.card.choices[1],1000,T0+6);
  assert.equal(JSON.stringify(w),before);assert.equal(t.caught[id],2);
});
test('A miss on a due word lowers it, and the second try still catches',()=>{
  const {s,n,t}=setup(),id=names[0].id,w=preview('jpNames',id,T0-10);w.stage=2;n.words.push(w);
  const card=wild(id);t.run!.card=card;t.run!.combo=4;
  answerWild(s,n,t,card.choices[1],1000,T0);assert.equal(w.stage,1);assert.equal(t.run!.combo,0);
  assert.equal(answerWild(s,n,t,id,1000,T0),true);assert.equal(w.stage,1);assert.equal(s.kp,0n);assert.equal(t.caught[id],1);
  t.berries=1;t.run!.combo=3;const next=wild(names[8].id);t.run!.card=next;
  answerWild(s,n,t,next.choices[1],1000,T0);assert.equal(t.run!.combo,3);assert.equal(t.berries,0);
});
test('A paused Study round keeps its words',()=>{
  const {g,s,n,t}=setup();begin(c,n,T0,0,undefined,random(2));
  const id=n.pending!.questions[0].id;t.run!.card=wild(id);answerWild(s,n,t,id,1000,T0+1);
  assert.equal(n.words.find(w=>w.item===id)!.stage,0);
  advance(n);const p=n.pending!.questions[0];submit(c,n,T0+2,answer(names.find(i=>i.id===p.id)!,p.mode));unpack(pack(g));
});
test('First meetings join the six learning places and return a minute later',()=>{
  const {s,n,t}=setup();
  for(const item of names.slice(0,6)){t.run!.card=wild(item.id,{meet:true});answerWild(s,n,t,item.id,1000,T0)}
  assert.equal(n.words.length,6);assert.ok(n.words.every(w=>w.stage===0&&w.due===T0+60));
  t.run!.card=wild(names[20].id,{meet:true});answerWild(s,n,t,names[20].id,1000,T0);
  assert.equal(n.words.length,6);assert.equal(t.caught[names[20].id],1);
});
test('A shiny arrives by encounter 120 and waits for a third try',()=>{
  const {s,n,t}=setup();t.pity=SHINY_SURE-1;startRun(c,n,t,T0,0,()=>.999);
  assert.equal((t.run!.card as Wild).shiny,true);assert.equal(t.pity,0);
  const card=wild(names[3].id,{shiny:true});t.run!.card=card;
  answerWild(s,n,t,card.choices[1],1,T0);answerWild(s,n,t,card.choices[2],1,T0);assert.equal(card.result,undefined);
  answerWild(s,n,t,card.id,1,T0);assert.deepEqual(t.shiny,[card.id]);
});
test('Clean catches open the return chest. Damaged trails are refused',()=>{
  const {g,s,n,t}=setup();s.gain(100000n*UNIT);s.buy(0,10);s.hire(0);s.settle(8*3600*1000,true);
  g.stamp+=8*3600*1000;const chest=s.receipt!;let paid=0n;
  for(let i=0;i<chest.required;i++){const id=names[i+10].id;t.run!.card=wild(id);answerWild(s,n,t,id,1,T0);paid+=(t.run!.card as Wild).chest!}
  assert.equal(paid,chest.amount);assert.equal(s.receipt,undefined);
  const raw=pack(g);
  for(const [from,to] of [['"berries":0','"berries":9'],['"pathLeft":0','"pathLeft":"<b>"'],['"kind":"wild"','"kind":"boss"']])
    assert.throws(()=>unpack(raw.replace(from,to)),/Damaged/);
});
test('A missed question returns once, unpaid and unscored',()=>{
  const n=fresh(T0*1000).n;begin(c,n,T0,0,undefined,random(1));advance(n);
  const first=n.pending!.questions[0],bad=first.choices.find(x=>x!==answer(names.find(i=>i.id===first.id)!,first.mode))!;
  submit(c,n,T0,bad);askAgain(n);askAgain(fresh().n);assert.equal(first.picked,bad);
  assert.equal(n.pending!.questions.length,4);advance(n);
  for(let i=0;i<2;i++){const p=n.pending!.questions[n.pending!.at];submit(c,n,T0,answer(names.find(x=>x.id===p.id)!,p.mode));advance(n)}
  const last=n.pending!.questions[3],state=JSON.stringify(n.words);assert.equal(last.id,first.id);
  assert.equal(submit(c,n,T0,answer(names.find(x=>x.id===last.id)!,last.mode)),0);assert.equal(JSON.stringify(n.words),state);
  advance(n);assert.equal(n.pending,undefined);
});
test('The next goal follows real progress to the end of a region',()=>{
  const f=(n:bigint)=>String(n),s=new Station(c),titles=new Set<string>();
  assert.equal(goal(s,f).title,'Start your first survey');s.buy(0);
  assert.match(goal(s,f).title,/Hire a manager/);s.gain(10n**15n*UNIT);s.hire(0);assert.match(goal(s,f).title,/Reach 10/);
  s.pd=10000n;
  for(let i=0;i<5;i++){titles.add(goal(s,f).title);if(i)s.buy(i,1);if(!s.managed[i])s.hire(i);s.buy(i,99-Number(i===0))}
  for(const k of ['camp','garden','nursery','lab','museum'] as const){assert.match(goal(s,f).title,/^Build the/);s.open(k)}
  for(let i=0;i<5;i++){assert.match(goal(s,f).title,/^File the/);s.file(i)}
  assert.match(goal(s,f).title,/Bind/);assert.ok(titles.size>=2);
});
test('Reading aids rebuild every name, and marked characters differ',()=>{
  for(const r of [0,1,2])for(const i of items(c,r)){
    const parts=beats(i.kana);assert.equal(parts.map(p=>p.kana).join(''),i.kana.normalize('NFKC'));
    assert.equal(parts.map(p=>p.romaji).join('').replaceAll("'",''),reading(i.kana).replaceAll("'",''));
  }
  assert.deepEqual(differing('ゴルダック','コダック').filter(x=>x.diff).map(x=>x.ch),['ゴ','ル']);
  assert.ok(differing('ピッピ','ピッピ').every(x=>!x.diff));
});
