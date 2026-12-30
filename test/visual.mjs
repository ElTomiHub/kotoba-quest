// Deterministic QA captures use synthetic data on a disposable origin only.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {serve} from '../serve.mjs';
import {fresh,pack,updateMastery} from '../src/save.ts';
import {preview,score} from '../src/progression.ts';
import {items,answer} from '../src/study.ts';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=resolve(process.argv[2]??'captures');
mkdirSync(out,{recursive:true});
const server=await serve(0),base='http://127.0.0.1:'+server.address().port+'/';
const b=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
const time=Date.UTC(2026,11,20,0,0,0),errors=[];
const g=fresh(time-8*86400000),s=g.s;
s.buy(0);for(let i=1;i<=3;i++){s.launch(0);s.settle(i*5000)}s.hire(0);
const until=sec=>s.settle(sec*1000);
until(160);s.buy(0,6);until(198);s.buy(0,3);until(208);s.buy(1);until(274);
g.stamp=time;g.n.day=Math.floor((time/1000+32400)/86400);
const vocab=items(s.cfg);
function mature(count){
 g.n.words=vocab.slice(0,count).map((item,i)=>{
   const w=preview('jpNames',item.id,time/1000-7*86400);
   for(let k=0;k<3;k++)score(s.cfg,w,w.due,true);
   w.due=time/1000-3600+i;return w;
 });
 g.partner=g.n.words[0].item;updateMastery(g);
}
mature(3);s.kp=8n;
let spritePack;
async function setup(width,height,theme,save=pack(g)){
 const ctx=await b.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce'});
 const p=await ctx.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(String(e)));
 await p.clock.setFixedTime(new Date(time));
 await p.addInitScript(([val,pack])=>{
   if(pack)localStorage.setItem("kotoba.quest.bw.151",pack);
   let seed=79;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   window.reseed=()=>{seed=79}; // Goals draw from the same source when the game opens.
   if(!localStorage.getItem('kana.fieldwork.v3'))localStorage.setItem('kana.fieldwork.v3',val);
 },[save,spritePack]);
 await p.goto(base+'#station');await p.waitForSelector('main');return p;
}
// The practice room opens from the Dex.
const click=async(p,key)=>{const el=k=>p.locator('[data-act="'+k+'"]').first();if(key==='tab-1'&&!await el(key).count())await el('tab-2').click();await el(key).click()};
const snap=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')));
async function shot(p,file){
 await p.evaluate(()=>document.fonts.ready);
 if(spritePack)await p.evaluate(async()=>Promise.all([...document.querySelectorAll('.mark img')].map(el=>{el.loading='eager';return el.decode()})));
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow on '+file);
 assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('button,summary')).filter(el=>{
   const {width,height}=el.getBoundingClientRect();return width&&height&&(width<43.99||height<43.99)
 }).map(el=>el.textContent)),[],'Small target on '+file);
 assert.equal(await p.locator('img:not([alt])').count(),0);
 assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('[lang=ja]')).every(el=>parseFloat(getComputedStyle(el).fontSize)>=40)));
 await p.screenshot({path:resolve(out,file+'.png'),animations:'disabled'});
}
try{
 if(process.argv[3]){
   const src=await setup(390,844,'light');
   await click(src,'settings');await src.setInputFiles('#spritePack',process.argv[3]);
   await src.getByText('Local pack · 251 sprites').waitFor({timeout:15000});
   spritePack=await src.evaluate(()=>localStorage.getItem('kotoba.quest.bw.151'));
   assert.equal(Object.keys(JSON.parse(spritePack)).length,251);
   assert.equal(await src.locator('#nameLimit').count(),0);
   await src.evaluate(async()=>{await navigator.serviceWorker.ready});await src.context().setOffline(true);
   await src.reload();await click(src,'tab-1');await click(src,'panel-practice');await src.waitForSelector('.partner img');
   assert.ok(await src.locator('.partner img').evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
   await click(src,'settings');assert.match(await src.innerText('.dialog'),/No daily limit/);await shot(src,'Settings');
   await src.context().close();
 }
 for(const width of [390,1280])for(const theme of ['light','dark']){
   const p=await setup(width,width===390?844:900,theme);
   await shot(p,'Station-'+width+'-'+theme);
   if(width===390){
     await click(p,'tab-2');await shot(p,'Dex-'+theme);
     await click(p,'collection-bank');await shot(p,'Bank-'+theme);
     await click(p,'parts');const prev=await snap(p);await click(p,'partAnswer-0');await click(p,'partNext');
     assert.equal(await p.locator('.question p,.question .eyebrow').first().innerText().then(t=>t.toLowerCase().includes('which part')),true);
     assert.deepEqual((await snap(p)).n,prev.n);assert.equal((await snap(p)).s.kp.int,prev.s.kp.int);
   }
   await p.context().close();
 }
 // The return message must allow a choice underneath and never steal focus.
 const off=await setup(390,844,'light',pack(fresh(time-60000)));
 assert.equal(await off.locator('.arrival').count(),1);
 await click(off,'tab-1');await click(off,'panel-practice');await click(off,'practice-2');
 assert.equal(await off.locator('.content input,.content textarea').count(),0);
 assert.equal(await off.locator('[data-act^="answer-"]').count(),4);
 assert.equal(await off.locator('.arrival').count(),1);
 await click(off,'answer-0');assert.equal(await off.locator('.result').count(),1);
 await off.locator('[data-act="continue"]').focus();
 await off.waitForSelector('.arrival',{state:'detached',timeout:6500});
 assert.ok(await off.locator('[data-act="continue"]:focus').count());
 await click(off,'settings');await click(off,'toggleWelcome');await click(off,'close');
 await off.goto(base+'manifest.webmanifest');
 await off.clock.setFixedTime(new Date(time+61000));await off.goto(base+'#station');await off.waitForSelector('main');
 assert.equal(await off.locator('.arrival').count(),0);
 await off.context().close();
 // Test the actual rows and phase after a reload at a non-integral hire time.
 const live=await setup(390,844,'light');
 await click(live,'launch-1');
 await live.clock.setFixedTime(new Date(time+3700));
 await live.waitForFunction(()=>document.querySelector('.g1 .seconds').textContent==='7s');
 await shot(live,'Manual-cycle');
 await live.clock.setFixedTime(new Date(time+10000));
 await live.waitForSelector('.g1 .cycleGain');
 assert.equal(await live.innerText('.g1 .cycleGain'),'+50');
 assert.equal(await live.locator('.g1 .cycleGain').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.equal(await live.innerText('.g1 .tap'),'Tap');
 await live.clock.setFixedTime(new Date(time+11873));await click(live,'hire-1');
 await live.goto(base+'manifest.webmanifest');
 await live.clock.setFixedTime(new Date(time+11873+21850));await live.goto(base+'#station');
 await live.waitForSelector('.g1 .fill');
 assert.equal(await live.locator('.g1 .fill').evaluate(el=>el.style.width),'18.5%');
 assert.equal(await live.innerText('.g1 .seconds'),'9s');
 await live.clock.setFixedTime(new Date(time+11873+30000));
 await live.waitForSelector('.g1 .cycleGain');
 assert.equal(await live.innerText('.g1 .cycleGain'),'+50.39');
 await shot(live,'Managed-payout');
 await live.context().close();
 const newcomer=await setup(390,844,'light',pack(fresh(time)));
 await click(newcomer,'tab-1');await click(newcomer,'begin');
 assert.equal(await newcomer.locator('details[open]').count(),0);
 await newcomer.locator('summary').first().click();await shot(newcomer,'Preview-origin');
 await newcomer.context().close();
 const back=await setup(390,844,'dark',pack({...g,stamp:time-28800000}));
 await shot(back,'Return');await click(back,'viewOffer');assert.match(await back.innerText('.returnChest'),/Return chest/);
 await click(back,'tab-1');await click(back,'panel-offers');await shot(back,'Offers');
 await click(back,'debrief');const card=(await snap(back)).n.pending.questions[0];
 const name=vocab.find(v=>v.id===card.id);
 assert.equal(await back.locator('.content input,.content textarea').count(),0);
 await click(back,'answer-'+card.choices.indexOf(answer(name,card.mode)));
 assert.equal((await snap(back)).s.receipt.correct,1);await shot(back,'Debrief-answer');
 await click(back,'exitQuiz');await click(back,'tab-0');await shot(back,'Recovery');
 await back.context().close();
 // First mastery offers the next name. The partner round is playable after reload.
 const unlocked=fresh(time),first=vocab[0];
 unlocked.n.words=vocab.slice(0,6).map((item,j)=>{
   const w=preview('jpNames',item.id,time/1000-90000);
   if(!j)for(let k=0;k<2;k++)score(s.cfg,w,w.due,true);
   w.due=time/1000+(j?3600:0);return w;
 });
 const buddy=await setup(390,844,'light',pack(unlocked));
 await click(buddy,'tab-1');await buddy.evaluate(()=>window.reseed());await click(buddy,'begin');
 const firstQ=(await snap(buddy)).n.pending.questions[0];
 assert.equal(firstQ.mode,'kanaToRomaji');
 await click(buddy,'answer-'+firstQ.choices.indexOf(first.romaji));
 assert.match(await buddy.innerText('.unlock'),/Squirtle unlocked/);
 await shot(buddy,'Unlock');await click(buddy,'continue');
 assert.match(await buddy.innerText('.learningPath'),/Squirtle/);
 assert.match(await buddy.innerText('.content [role=status]'),/Round complete/);
 assert.equal(await buddy.locator('#toast.show').count(),0);
 await shot(buddy,'Study');
 await click(buddy,'tab-2');await click(buddy,'dex-'+first.id);
 await click(buddy,'partner-'+first.id);await shot(buddy,'Partner');
 await click(buddy,'tab-1');await click(buddy,'panel-practice');await click(buddy,'train');
 const started=await snap(buddy);
 assert.equal(started.n.pending.partner,first.id);
 for(let j=0;j<3;j++){
   const q=started.n.pending.questions[j];
   await click(buddy,'hint');
   if(q.id===first.id){
     assert.match(await buddy.innerText('.mastery'),/100% → 75%/);
     await buddy.reload();await click(buddy,'tab-1');
     assert.match(await buddy.innerText('.mastery'),/100% → 75%/);
   }
   await click(buddy,'continue');
 }
 // All three came back once. The second look leaves mastery alone.
 for(let j=0;j<3;j++){await click(buddy,'hint');await click(buddy,'continue')}
 const done=await snap(buddy);
 assert.equal(done.n.words[0].recall,3);assert.equal(done.s.kp.int,started.s.kp.int);
 assert.deepEqual(done.n.words.map(w=>w.due),started.n.words.map(w=>w.due));
 assert.match(await buddy.innerText('.content [role=status]'),/Training complete/);
 await shot(buddy,'Practice');await click(buddy,'tab-1');await click(buddy,'begin');
 assert.match(await buddy.innerText('.vocabulary'),/Squirtle/);
 await buddy.context().close();
 mature(42);
 const p=await setup(390,844,'light');await click(p,'tab-1');
 const examples=[],session=[];let previous='';
 for(let j=0;j<42&&examples.length<7;j++){
   if(!(await snap(p)).n.pending)await click(p,'begin');
   const r=(await snap(p)).n.pending,q=r.questions[r.at],item=vocab.find(x=>x.id===q.id),variant=q.variant;
   assert.notEqual(variant,previous);previous=variant;
   assert.equal(await p.locator('.question').getAttribute('data-variant'),variant);
   const entry={index:j+1,variant,id:q.id,mode:q.mode};
   session.push(entry);
   if(!examples.some(v=>v.variant===variant)){
     const file='Quiz-'+String(j+1).padStart(2,'0')+'-'+variant;await shot(p,file);
     examples.push({...entry,file});
   }
   assert.equal(await p.locator('.content input,.content textarea').count(),0);
   assert.equal(await p.locator('[data-act^="answer-"]').count(),4);
   await click(p,'answer-'+q.choices.indexOf(answer(item,q.mode)));
   assert.match(await p.innerText('.result'),/✓ Correct/);
   if(j===0){await p.locator('summary').first().click();await shot(p,'Feedback')}
   await click(p,'continue');
 }
 assert.ok(examples.length>=5);
 writeFileSync(resolve(out,'session.json'),JSON.stringify({session,examples},null,2));
 assert.deepEqual(errors,[]);console.log('Verified',examples.length,'variants in',session.length,'scheduled questions',examples.map(x=>x.variant).join(', '));
}finally{await b.close();server.close()}
