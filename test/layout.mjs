// Real Chromium frames, synthetic time and saves, no production storage.
import {createRequire} from 'node:module';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {serve} from '../serve.mjs';
import {fresh,pack} from '../src/save.ts';
import {UNIT} from '../src/engine.ts';
import {items,answer} from '../src/study.ts';
import {termById} from '../src/cards.ts';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2],sprites=process.argv[3]?readFileSync(process.argv[3],'utf8'):null;
if(out)mkdirSync(out,{recursive:true});
const server=await serve(0),base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});
const now=Date.UTC(2026,11,20),g=fresh(now),s=g.s;
s.buy(0);s.gain(1_000_000n*UNIT);s.hire(0);s.buy(0,8);
const vocab=items(s.cfg);
async function check(width,height,theme){
 const context=await browser.newContext({viewport:{width,height},colorScheme:theme});
 const p=await context.newPage(),errors=[];
 p.setDefaultTimeout(3500);
 p.on('pageerror',e=>errors.push(String(e)));
 const fixed=ms=>p.clock.setFixedTime(new Date(now+ms));
 await fixed(0);
 await p.addInitScript(([value,images])=>{
   if(!localStorage.getItem('kana.fieldwork.v3'))localStorage.setItem('kana.fieldwork.v3',value);
   if(images)localStorage.setItem('kotoba.quest.bw.151',images);
   let seed=20;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   window.shifts=[];
   window.observer=new PerformanceObserver(list=>{
     for(const e of list.getEntries())window.shifts.push({value:e.value,input:e.hadRecentInput,
       nodes:e.sources.map(x=>x.node?.className||x.node?.nodeName)});
   });
   window.observer.observe({type:'layout-shift',buffered:true});
   window.spoken=[];
   Object.defineProperty(window,'speechSynthesis',{value:{
     getVoices:()=>window.voice?[{lang:'ja-JP'}]:[],cancel(){},addEventListener(){},
     speak(u){window.spoken.push([u.lang,u.rate,u.text])}
   }});
   window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
 },[pack(g),sprites]);
 const el=key=>p.locator('[data-act="'+key+'"]').first(),click=async key=>{if(key==='tab-1'&&!await el(key).count())await el('tab-2').click();await el(key).click()};
 const frame=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')).n.pending);
 const shot=async label=>{
   if(out&&width===360)await p.screenshot({path:out+'/Study-'+label+'-'+theme+'.png'});
 };
 const fits=async()=>{
   await frame();
   const errors=await p.evaluate(()=>{
     const d=document.scrollingElement,issues=[];
     if(d.scrollHeight>innerHeight||d.scrollWidth>innerWidth||scrollY)issues.push(['document',d.scrollWidth,d.scrollHeight,scrollY]);
     for(const node of document.querySelectorAll('.quizScreen,.choices,.option,.studyName,.identity,.question,.actionDock,.answerBody,.quizFoot')){
       const b=node.getBoundingClientRect();
       if(b.left<-.1||b.right>innerWidth+.1||b.top<-.1||b.bottom>innerHeight+.1||
          node.scrollHeight>node.clientHeight+2||node.scrollWidth>node.clientWidth+2)
         issues.push([node.className,Math.round(b.y),node.clientHeight,node.scrollHeight,node.clientWidth,node.scrollWidth]);
     }
     return issues;
   });
   assert.deepEqual(errors,[],width+' '+theme+' '+JSON.stringify(errors));
 };
 const measure=()=>p.evaluate(()=>[scrollY,...Array.from(document.querySelectorAll('.generator'),x=>{
   const b=x.getBoundingClientRect();return [b.y,b.height,b.width]})]);
 try{
   await p.goto(base+'#station');
   assert.ok(await p.evaluate(()=>PerformanceObserver.supportedEntryTypes.includes('layout-shift')));
   await el('buy-0').evaluate(node=>{
     node.scrollIntoView({block:'center',behavior:'instant'});node.focus({preventScroll:true});
     window.target=node;window.rows=[...document.querySelectorAll('.generator')];
   });
   await p.waitForTimeout(650);
   const before=await measure();
   assert.equal(before.length,6);
   assert.equal(new Set(before.slice(1).map(r=>r[1])).size,1);
   assert.ok(await el('buy-1').isDisabled());
   await click('buy-0');
   assert.ok(await el('buy-1').isEnabled());
   await p.waitForTimeout(610);
   assert.deepEqual(await measure(),before);
   const intact=()=>p.evaluate(()=>document.activeElement===window.target&&window.rows.every(row=>row.isConnected));
   assert.ok(await intact());
   await click('buy-1');await click('launch-1');
   await el('buy-1').evaluate(node=>{window.target=node;node.focus({preventScroll:true})});
   await fixed(13000);
   await p.waitForTimeout(740);
   const stationary=await measure();
   await p.evaluate(()=>{
     Object.defineProperty(document,'hidden',{configurable:true,value:true});
     document.dispatchEvent(new Event('visibilitychange'));
   });
   await fixed(28813000);
   await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
   await frame();
   for(const id of ['#homecoming','.floatOffer']){
     assert.equal(await p.locator(id).evaluate(x=>getComputedStyle(x).position),'fixed');
   }
   assert.ok(await el('arrival').isVisible()&&await el('dismiss').isVisible());
   assert.deepEqual(await measure(),stationary);assert.ok(await intact());
   await el('buy-1').press('Enter');
   assert.ok(await el('arrival').isVisible());
   await click('dismiss');await click('arrival');await click('dismissWelcome');
   await click('settings');
   assert.match(await el('toggleListen').innerText(),/Off/i);
   await click('toggleListen');assert.match(await el('toggleListen').innerText(),/On/i);
   await click('toggleListen');await click('close');
   await click('tab-1');await click('begin');await fits();await shot('Preview');
   await p.locator('.speaker').first().click();
   assert.match(await p.innerText('#toast'),/No Japanese voice/);
   await p.evaluate(()=>window.voice=true);
   await p.locator('.speaker').first().click();
   assert.deepEqual(await p.evaluate(()=>window.spoken[0].slice(0,2)),['ja-JP',.85]);
   await p.locator('summary').first().click();
   assert.ok(await p.evaluate(()=>document.scrollingElement.scrollHeight<=innerHeight));
   await p.locator('summary').first().click();
   await click('continue');
   for(const cards of [false,true]){
     if(cards){
       await p.selectOption('#course','cards');await click('begin');await fits();
       assert.ok(await p.locator('ruby rt').count());
       await click('continue');
     }
     for(let j=0;j<3;j++){
       await fits();
       const r=await snapshot(),q=r.questions[j],item=cards?termById.get(q.id):vocab.find(i=>i.id===q.id);
       if(!cards&&j===0){
         await p.waitForTimeout(650);await p.waitForFunction(()=>getComputedStyle(document.querySelector('#toast')).opacity==='0');await shot('Prompt');
         // A reading question must not offer its own answer as audio.
         if(q.mode==='kanaToRomaji')assert.equal(await p.locator('.question .speaker').count(),0);
         else{await p.locator('.speaker').click();assert.equal(await p.evaluate(()=>window.spoken.at(-1)[2]),item.kana)}
       }
       const index=q.choices.indexOf(answer(item,q.mode));
       await click('answer-'+(j===1?(index+1)%4:index));await fits();
       assert.equal((await snapshot()).questions[j].result,j!==1);
       if(j===0&&!cards){
         await p.waitForTimeout(620);await shot('Feedback');
         await p.locator('summary').first().click();await p.locator('summary').first().click();
       }
       await click('continue');
     }
     // The missed second question returns once before the round ends.
     const again=(await snapshot()).questions[3];assert.equal(again.again,true);await fits();
     const missed=cards?termById.get(again.id):vocab.find(i=>i.id===again.id);
     await click('answer-'+again.choices.indexOf(answer(missed,again.mode)));await fits();await click('continue');
   }
   await click('tab-2');await click('collection-cards');
   assert.equal(await p.locator('.termEntry').count(),3);
   await p.waitForTimeout(630);
   const shifts=await p.evaluate(()=>window.shifts.filter(e=>!e.input));
   // Sum all eligible shifts, stricter than the largest CLS session window.
   const total=shifts.reduce((t,e)=>t+e.value,0);
   console.log(width,height,theme,'CLS',total.toFixed(6));
   assert.ok(total<=.02,JSON.stringify(shifts));assert.deepEqual(errors,[]);
 }catch(e){
   if(out)await p.screenshot({path:out+'/check.png'});
   console.error(width,theme,errors,await p.evaluate(()=>window.shifts?.filter(e=>!e.input).slice(-4)));
   throw e;
 }finally{await context.close()}
}
try{
 for(const [w,h] of [[360,640],[320,568],[390,844],[1280,900]])
   for(const theme of ['light','dark'])await check(w,h,theme);
}finally{await browser.close();server.close()}
