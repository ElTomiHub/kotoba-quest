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
 updateMastery(g);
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
const click=(p,key)=>p.locator('[data-act="'+key+'"]').first().click();
const snap=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')));
async function shot(p,file){
 await p.evaluate(()=>document.fonts.ready);
 if(spritePack)await p.evaluate(async()=>Promise.all([...document.querySelectorAll('.mark img')].map(el=>{el.loading='eager';return el.decode()})));
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow on '+file);
 assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('button,summary')).filter(el=>{
   const {width,height}=el.getBoundingClientRect();return width&&height&&(width<43.99||height<43.99)
 }).map(el=>el.textContent)),[],'Small target on '+file);
 assert.equal(await p.locator('img:not([alt])').count(),0);
 assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('[lang=ja]')).every(el=>parseFloat(getComputedStyle(el).fontSize)>=10)));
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
   await src.reload();await click(src,'tab-2');await src.waitForSelector('.mon .poke.on img');
   assert.ok(await src.locator('.mon img').first().evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
   await click(src,'settings');await shot(src,'Settings');
   await src.context().close();
 }
 for(const width of [390,1280])for(const theme of ['light','dark']){
   const p=await setup(width,width===390?844:900,theme);
   await shot(p,'Station-'+width+'-'+theme);
   if(width===390){
     for(const [key,name] of [['tab-1','Lab'],['lab-upgrades','Upgrades'],['lab-practice','Practice'],['tab-2','Dex'],['tab-3','Atlas'],['atlas-habitats','Habitats']]){await click(p,key);await shot(p,name+'-'+theme)}
   }
   await p.context().close();
 }
 // The return message must allow a choice underneath and never steal focus.
 const off=await setup(390,844,'light',pack(fresh(time-60000)));
 assert.equal(await off.locator('.arrival').count(),1);
 await click(off,'tab-1');await click(off,'lab-practice');await click(off,'drill-types');await click(off,'choose-0');
 await off.locator('[data-act="nextAsk"]').focus();
 await off.waitForSelector('.arrival',{state:'detached',timeout:6500});
 assert.ok(await off.locator('[data-act="nextAsk"]:focus').count());await click(off,'endDrill');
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
 assert.deepEqual(errors,[]);console.log('Views OK · 5 tabs in both themes, target sizes, return message, manual and managed cycles');
}finally{await b.close();server.close()}
