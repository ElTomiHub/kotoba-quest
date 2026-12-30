import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {config,UNIT} from '../src/engine.ts';
import {cardConfig,terms,termById,courseBonus,CARD_ID,ruby} from '../src/cards.ts';
import {openRound} from '../src/presentation.ts';
import {bind,book,depart,preview,score,masteryPercent} from '../src/progression.ts';
import {answer,advance,submit,items,notebook,proposals,type Mode} from '../src/study.ts';
import {inspectSave,exportSave,pack,unpack,fresh} from '../src/save.ts';

const c=config(),cards=cardConfig(c);
const read=(path:string)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Every term has a unique prompt, an original cloze and the same source in the table',()=>{
  const table=read('reference/card-terms.md');
  assert.equal(terms.length,69);
  for(const field of ['written','meaning','reading','id'] as const)
    assert.equal(new Set(terms.map(t=>t[field])).size,terms.length);
  assert.equal(new Set(terms.map(t=>t.category)).size,5);
  for(const t of terms){
    assert.equal(t.pattern.split('[]').length,2);
    assert.equal(t.pattern.replace('[]',t.written),t.example);
    assert.ok(!t.pattern.includes(t.written),t.id);
    assert.match(t.source,/^https:\/\/www\.pokemon-card\.com\/(howtoplay\/index\.html|assets\/document\/advanced_manual\.pdf#page=\d+)$/);
    const row=table.split('\n').find(l=>l.includes('| '+t.written+' | '+t.reading+' |'));
    assert.ok(row?.includes(t.source)&&row.includes(t.meaning)&&row.includes(t.romaji)&&row.includes(t.example),t.id);
    if(/[一-龯]/u.test(t.written))assert.ok(ruby(t).includes('<rt>'+t.reading+'</rt>'));
  }
});

test('Four TCG directions use their respective fields, survive backup and accept the matching choice',()=>{
  const fields={kanaToName:'meaning',nameToKana:'written',kanaToRomaji:'reading',cloze:'written'} as const;
  for(const mode of Object.keys(fields) as Mode[]){
    const g=fresh(0),r=openRound(cards,g.n,0,0,'',mode,()=>.31)!;
    assert.deepEqual(inspectSave(exportSave(g)).n,g.n);
    assert.equal(r.preview,false);
    for(const [index,q] of r.questions.entries()){
      assert.equal(q.mode,mode);
      if(index)assert.notEqual(q.variant,r.questions[index-1].variant);
      const expected=termById.get(q.id)![fields[mode]];
      assert.equal(new Set(q.choices).size,4);
      assert.ok(q.choices.includes(expected));
      assert.ok(q.choices.every(x=>terms.some(t=>t[fields[mode]]===x)));
      assert.equal(submit(cards,g.n,0,expected),0);assert.equal(q.result,true);
      advance(g.n);
    }
    assert.deepEqual(g.n.words,[]);
  }
});

test('Mastery uses four clean directions for a term and compounds only after regional mastery',()=>{
  const w=preview(CARD_ID,terms[0].id,0);
  for(let i=1;i<=4;i++){score(cards,w,w.due,true);assert.equal(masteryPercent(w),25*i)}
  assert.equal(w.rank,2);
  const all=terms.map(t=>({...w,item:t.id}));
  assert.deepEqual(courseBonus(2000,all),{cards:500,count:69,combined:2600});
  assert.deepEqual(courseBonus(2000,[w]),{cards:7,count:1,combined:2008});
  assert.equal(courseBonus(2000,[]).combined,2000);
  const n=notebook();n.words=[w];
  assert.deepEqual(proposals(c,n),proposals(c,notebook()));
  const r=openRound(cards,n,w.due,0,'',undefined,()=>.2)!;
  assert.equal(r.questions[0].id,w.item);
});

test('A pre-course version 3 save with a live offer, wallets and a quiz resumes unchanged',()=>{
  const prior=JSON.parse(read('reference/v3-save.json'));
  // Use the pre-course recovery representation, after the previous KP migration.
  prior.s.cacheDay=-1;prior.s.cacheUses=0;prior.s.crew=[0,0,0,0,0];
  const o=prior.s.receipt;o.correct=0;o.required=o.costKP;delete o.costKP;delete o.expires;
  const raw=JSON.stringify(prior),g=inspectSave(raw);
  assert.deepEqual(JSON.parse(pack(g)),prior);
  assert.deepEqual(JSON.parse(exportSave(g)).game,prior);
  assert.deepEqual(unpack(raw).n,g.n);
  assert.equal(openRound(c,g.n,0,0,''),g.n.pending);
});

test('Guests rotate in practice and the final recovery share includes an unseen name even with a backlog',()=>{
  const g=fresh(0),{s,n}=g,roster=items(c);
  n.words=roster.slice(0,6).map(i=>preview('jpNames',i.id,100));
  const before=structuredClone(n.words);
  const guests=new Set();
  for(let i=0;i<4;i++){
    const r=openRound(c,n,0,0,'',undefined,()=>.25,'practice')!;
    assert.ok(r.preview&&r.rewarded);
    assert.deepEqual(inspectSave(exportSave(g)).n,n);
    advance(n);
    for(const q of r.questions){
      if(!n.words.some(w=>w.item===q.id))guests.add(q.id);
      submit(c,n,0,answer(roster.find(t=>t.id===q.id)!,q.mode));advance(n);
    }
  }
  assert.equal(guests.size,4);assert.deepEqual(n.words,before);
  s.buy(0);s.gain(15n*UNIT);s.hire(0);s.settle(28800000,true);
  const offer=s.receipt!,seen=n.words.map(w=>w.item),startKP=n.earned;
  let newCount=0;
  while(s.receipt){
    const r=openRound(c,n,28800,0,'',undefined,()=>.25,offer)!;
    if(r.preview)advance(n);
    for(const q of r.questions){
      if(!seen.includes(q.id))newCount++;
      submit(c,n,28800,answer(roster.find(t=>t.id===q.id)!,q.mode),false,s);
      advance(n);
    }
  }
  assert.equal(newCount,1);assert.equal(n.earned,startKP);
  assert.equal(n.words.length,6);assert.equal(offer.correct,offer.required);
});

test('Voice questions require opt-in and never repeat the same presentation',()=>{
  for(const enabled of [false,true]){
    let seed=36;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const heard=new Set();let prior='';
    for(let k=0;k<45;k++){
      const r=openRound(c,notebook(),0,0,prior,undefined,rand,undefined,enabled)!;
      for(const q of r.questions){
        assert.notEqual(q.variant,prior);prior=q.variant!;
        if(prior.startsWith('listen'))heard.add(prior);
      }
    }
    assert.deepEqual(heard,new Set(enabled?['listenMark','listenKana']:[]));
  }
});

test('The third volume uses the permit, preserves KP and saves all 100 Johto names',()=>{
  const g=fresh(0),a=g.atlas=book();g.s.kp=17n;
  for(let i=0;i<2;i++){
    g.s.pages=new Set([0,1,2,3,4]);const at=i*c.prestige.permitSec;
    bind(g.s,a,at);
    assert.throws(()=>depart(g.s,a,at,[],[]),/Permit pending/);
    g.s=depart(g.s,a,at+c.prestige.permitSec,[],[]);
    assert.equal(inspectSave(exportSave(g)).s.meta.region,i+1);
  }
  assert.equal(g.s.kp,17n);assert.equal(c.regions[2].label,'Johto');
  const roster=items(c,2);
  assert.deepEqual(roster.map(t=>+t.id.slice(3)).sort((a,b)=>a-b),Array.from({length:100},(_,i)=>i+152));
  assert.ok(roster.every(t=>t.origin.note&&t.origin.source.endsWith('#Name_origin')));
});
