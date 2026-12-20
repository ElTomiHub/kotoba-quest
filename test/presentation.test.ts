import test from 'node:test';
import assert from 'node:assert/strict';
import {config} from '../src/engine.ts';
import {openRound,layout,bank,drill} from '../src/presentation.ts';
import {items,begin,answer,advance,notebook,submit} from '../src/study.ts';
import {achievements,preview} from '../src/progression.ts';
import {fresh,pack,unpack} from '../src/save.ts';
import {mark} from '../src/marks.ts';
const c=config(),all=items(c);
const seed=(x:number)=>()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
test('Origins include real links, a blank entry and both components of the seed pun',()=>{
 const course=c.quiz.courses[0].items;
 assert.equal(course.filter(x=>x.origin.note).length,150);
 assert.equal(course[129].origin.note,'');
 assert.deepEqual(course[0].origin.parts.map(p=>p.jp),['不思議','種']);
 for(const w of course.filter(x=>x.origin.note))assert.match(w.origin.source,/^https:\/\/bulbapedia\.bulbagarden\.net\/wiki\/.+#Name_origin$/);
});
test('Random delivery keeps the legacy due queue, answer timers, clean directions and KP intact',()=>{
 const n=notebook(),baseline=notebook(),rng=seed(23);let last='';
 const layouts=new Set<string>();
 for(const at of [0,600,87000,346200,951000,2160600]){
   const r=openRound(c,n,at,0,last,undefined,rng)!;
   const other=begin(c,baseline,at,0,undefined,seed(at))!;
   assert.deepEqual(r.questions.map(q=>q.id).sort(),other.questions.map(q=>q.id).sort());
   if(r.preview)advance(n);if(other.preview)advance(baseline);
   for(const p of r.questions){
     const w=n.words.find(x=>x.item===p.id)!;
     const v=layout(p,w.stage);assert.notEqual(v,last);last=v;layouts.add(v);
     assert.ok(w.stage>=3||!['mark','recall'].includes(v));
     const item=all.find(x=>x.id===p.id)!;
     assert.equal(new Set(p.choices).size,4);assert.ok(p.choices.includes(answer(item,p.mode)));
     submit(c,n,at,answer(item,p.mode));assert.throws(()=>submit(c,n,at,'x'));
     assert.ok(w.wins.includes(c.quiz.courses[0].rotation.indexOf(p.mode)));
     assert.equal(w.due,at+c.quiz.review.delayAfterSuccessSec[w.stage-1]);advance(n);
   }
   for(const p of other.questions){
     submit(c,baseline,at,answer(all.find(i=>i.id===p.id)!,p.mode));advance(baseline);
   }
   assert.equal(n.earned,baseline.earned);assert.equal(n.introduced,baseline.introduced);
 }
 assert.ok(layouts.size>=5);
});
test('Seen prompts prefer untested skills, never expose a lone visual below stage 3 and resume verbatim',()=>{
 let third=0;
 for(let k=1;k<=100;k++){
   const n=notebook();n.words=all.slice(0,3).map(i=>({...preview('jpNames',i.id,0),stage:2,wins:[0,1]}));
   const r=openRound(c,n,0,0,'',undefined,seed(k))!;
   if(r.questions[0].mode==='kanaToRomaji')third++;
   assert.ok(r.questions.every(x=>!['mark','recall'].includes(x.variant!)));
   if(k===1){const g=fresh(0);g.n=n;assert.deepEqual(unpack(pack(g)).n.pending,r)}
 }
 assert.ok(third>65);
});
test('Spelling variants for ニドラン♂ remain valid for older clients, without accepting female endings',()=>{
 for(const value of ["nidoran'osu","nidoran’osu","nidoranosu",'nidoranmesu']){
   const n=notebook(),w=preview('jpNames','dex0032',0);w.mode=2;n.words=[w];n.introduced=6;n.day=0;
   const r=begin(c,n,0,1)!;
   assert.equal(submit(c,n,0,value),value==='nidoranmesu'?0:1);
   assert.equal(r.questions[0].result,value!=='nidoranmesu');
 }
});
test('Practice parts use seen names and run both ways without touching the game',()=>{
 const g=fresh(100);openRound(c,g.n,0,0,'',undefined,seed(6));
 const before=pack(g),v=all.filter(i=>g.n.words.some(w=>w.item===i.id)),parts=bank(v);
 for(const rev of [false,true]){
   const d=drill(parts,rev,'',seed(4))!;
   assert.ok(d.options.includes(d.target));assert.ok(d.options.length>=2);
   assert.equal(new Set(d.options.map(p=>p.en)).size,d.options.length);
   d.picked=d.options.indexOf(d.target);
 }
 assert.equal(before,pack(g));assert.equal(achievements(c,g.n.words).mastered,0);
});
test('Anonymous field marks carry neither the reading nor the answer',()=>{
 for(const i of all){const html=mark(i,'art',true);assert.ok(!html.includes(i.kana)&&!html.includes(i.meaning))}
});
test('Legacy reading questions reopen with four stable options, preserving answers and Debrief progress',()=>{
 const g=fresh(12345);
 g.s.buy(0);g.s.gain(15000000000000n);g.s.hire(0);g.s.settle(3600000,true);
 const r=openRound(c,g.n,3600,0,'',undefined,seed(4),g.s.receipt)!;
 advance(g.n);
 for(const [i,p] of r.questions.entries()){
   p.mode='kanaToRomaji';p.variant=['type','spaced','recall'][i];p.choices=[];
 }
 const first=r.questions[0];
 assert.equal(submit(c,g.n,3600,all.find(i=>i.id===first.id)!.romaji,false,g.s),0);
 advance(g.n);
 const old=pack(g),loaded=unpack(old),pending=loaded.n.pending!;
 assert.equal(pending.at,1);assert.equal(pending.questions[0].result,true);
 assert.deepEqual(loaded.s.receipt,g.s.receipt);assert.equal(loaded.s.receipt?.correct,1);
 assert.equal(loaded.s.raw,g.s.raw);assert.deepEqual(loaded.n.words,g.n.words);
 for(const p of pending.questions){
   assert.equal(new Set(p.choices).size,4);
   assert.ok(p.choices.includes(all.find(i=>i.id===p.id)!.romaji));
   assert.notEqual(layout(p,4),'type');
 }
 assert.deepEqual(unpack(pack(loaded)).n.pending,pending);
 assert.deepEqual(unpack(old).n.pending,pending);
 pending.questions[1].choices[0]='<b>invalid</b>';
 assert.throws(()=>unpack(pack(loaded)));
});
