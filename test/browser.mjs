// Integration tests against a disposable origin, a fresh browser context and a fixed wall clock.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {serve} from '../serve.mjs';
import {readFileSync} from 'node:fs';
import {fresh,exportSave} from '../src/save.ts';
import {ledger} from '../src/ledger.ts';
import {UNIT,config} from '../src/engine.ts';
const {chromium}=createRequire(import.meta.url)('playwright');
const course=JSON.parse(readFileSync('data/course.json','utf8')).items;
const server=await serve(0),base='http://127.0.0.1:'+server.address().port+'/';
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
p.setDefaultTimeout(5000);
let clock=Date.UTC(2026,0,1,0);
const jump=async sec=>{clock+=sec*1000;await p.clock.setFixedTime(new Date(clock));};
const el=k=>p.locator('[data-act="'+k+'"]');
// The practice room opens from the Dex.
const click=async k=>{if(k==='tab-1'&&!await el(k).count())await el('tab-2').click();await el(k).first().click()};
const snap=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')));
const fit=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
async function correct(){
  const {n}=await snap(),q=n.pending.questions[n.pending.at];
  const item=course.find(i=>i.id===q.id);
  assert.equal(await p.locator('.content input,.content textarea').count(),0);
  assert.equal(await p.locator('[data-act^="answer-"]').count(),4);
  const choice=q.mode==='nameToKana'?item.kana:q.mode==='kanaToRomaji'?item.romaji:item.meaning;
  await click('answer-'+q.choices.indexOf(choice));
  assert.equal((await snap()).n.pending.questions[n.pending.at].result,true);
}
try{
  // Keep even test data off the user's system clipboard.
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(text){
      if(window.denyCopy)throw new Error('denied');
      window.testClipboard=text;
    }}});
  });
  await p.clock.install({time:new Date(clock)});await jump(0);
  await p.goto(base+'#station');await p.waitForSelector('[data-act=start]');
  assert.equal(await p.title(),'Kotoba Quest');
  assert.equal(await p.locator('.brand').innerText(),'Kotoba Quest');
  await p.evaluate(async()=>{await navigator.serviceWorker.ready});
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await fit();await click('tab-1');
  assert.equal(await p.locator('.dialog').count(),0);assert.match(await p.locator('.content').innerText(),/All caught up/);
  assert.match(await p.locator('.content').innerText(),/0 WORDS DUE/i);
  await click('tab-0');await click('ledger');await click('last');
  assert.ok((await p.locator('.dialog').innerText()).includes('10,050,509'));
  await click('close');assert.equal((await snap()).s.raw.int,'10000000000000');
  await click('start');
  for(let i=0;i<3;i++){
    await jump(5);await p.waitForTimeout(1100);
    await click(i===2?'hire-0':'launch-0');
  }
  assert.equal((await snap()).s.managed[0],true);
  await click('tab-1');await click('begin');await click('continue');
  await correct();
  const last=await snap();assert.equal(last.s.kp.int,'1');
  await ctx.setOffline(true);await p.reload();await click('tab-1');
  assert.deepEqual((await snap()).n.pending,last.n.pending);
  await click('continue');
  for(let j=0;j<2;j++){await correct();await click('continue')}
  assert.equal((await snap()).s.kp.int,'4');
  await click('panel-practice');
  for(const j of [0,1,2]){
    await click('practice-'+j);await correct();await click('leave');
    assert.equal((await snap()).s.kp.int,'4');await fit();
  }
  await p.goto('about:blank');await jump(28800);await p.goto(base+'#station');await p.waitForSelector('.arrival');
  const a=(await snap()).s;
  assert.equal(await p.locator('[role=dialog]').count(),0);
  assert.match(await p.innerText('.arrival'),/Welcome back/);
  assert.equal(await p.innerText('#due'),'3');
  await click('tab-1');assert.ok(await el('begin').isVisible());
  assert.match(await p.locator('.content').innerText(),/3 words due/);
  await click('arrival');assert.match(await p.innerText('.trip'),/3 words due/);
  await click('dismissWelcome');await click('dismiss');assert.equal(await el('viewOffer').count(),0);
  await click('tab-0');await p.reload();await p.waitForSelector('main');
  assert.equal(await el('viewOffer').count(),0);assert.equal(await el('arrival').count(),0);
  await click('tab-1');await click('panel-offers');
  assert.equal(a.raw.int,'10275000000000000');
  assert.equal(a.receipt.amount.int,'4485000000000000');
  await click('debrief');await correct();
  const first=await snap();assert.equal(first.s.receipt.correct,1);
  assert.equal(first.s.kp.int,'4');assert.equal(first.s.raw.int,'11396250000000000');
  await click('pause');await click('tab-0');await p.reload();await p.waitForSelector('main');
  assert.equal((await snap()).s.receipt.correct,1);
  await click('tab-1');await click('continue');
  // Dismissed chips stay hidden. A paused scheduled round is resumable.
  await click('panel-offers');await click('debrief');
  for(let j=0;j<3;j++){
    if((await snap()).n.pending.preview)await click('continue');
    await correct();await click('continue');
  }
  const after=await snap();assert.equal(after.s.kp.int,'4');assert.equal(after.s.raw.int,'14760000000000000');
  await p.reload();await p.waitForSelector('main');
  assert.equal((await snap()).s.raw.int,after.s.raw.int);assert.equal(await el('debrief').count(),0);
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:840});
    for(let i=0;i<4;i++){await click('tab-'+i);await fit()}
  }
  await click('tab-1');await click('begin');if((await snap()).n.pending.preview)await click('continue');await correct();await click('continue');
  assert.ok((await snap()).n.pending.questions[0].variant);
  await click('backup');await click('copy');
  const saved=await p.evaluate(()=>window.testClipboard);
  const obj=JSON.parse(saved);assert.equal(obj.backupVersion,1);
  await p.evaluate(()=>window.denyCopy=true);await click('copy');
  const manual=JSON.parse(await p.inputValue('#manual'));
  assert.deepEqual(manual.game.n,obj.game.n);assert.deepEqual(manual.game.s,obj.game.s);
  assert.equal(manual.game.revision,obj.game.revision+1);
  await p.fill('#paste',JSON.stringify({...obj,backupVersion:99}));await click('check');
  assert.match(await p.innerText('#problem'),/Unsupported backup version/);
  await p.fill('#paste','incomplete');await click('check');
  assert.match(await p.innerText('#problem'),/Nothing was replaced/);
  assert.deepEqual((await snap()).n,obj.game.n);
  await click('close');await correct();assert.notDeepEqual((await snap()).n,obj.game.n);
  async function restore(text){
    await click('backup');await p.fill('#paste',text);await click('check');
    await p.waitForSelector('[data-act=restore]');await fit();
    await Promise.all([p.waitForEvent('load'),click('restore')]);await p.waitForSelector('main');
  }
  await restore(saved);assert.deepEqual((await snap()).n,obj.game.n);
  await click('summary');
  assert.equal(await p.locator('[data-act="answer-0"]').count(),1);
  const lab=fresh(clock);lab.s=ledger(config());lab.s.gain(10000000000n*UNIT);
  lab.s.buy(0,50);lab.s.open('lab');const offer=lab.s.maxTrade;
  await p.setViewportSize({width:320,height:780});
  await restore(exportSave(lab));await click('tab-3');await fit();await click('trade');
  assert.match(await p.innerText('.dialog'),/18 analyses/);await fit();
  await click('close');assert.equal((await snap()).s.raw.int,String(lab.s.raw));
  await click('trade');await click('confirm');assert.ok(await el('trade').isDisabled());
  assert.equal((await snap()).s.pd.int,String(lab.s.pd+offer.pd));
  assert.equal((await snap()).s.raw.int,String(lab.s.raw-offer.total*UNIT));
  await p.reload();await p.waitForSelector('main');assert.equal((await snap()).s.analyses,18);
  await ctx.setOffline(false);
  await p.goto(pathToFileURL('Kotoba-Quest.html').href+'#station');
  await click('start');await click('tab-1');await click('panel-practice');await click('practice-2');await correct();
  assert.deepEqual(errs,[]);
  console.log('Chrome OK · ledger, manual to hire, all 3 tap-only modes, resume, offline shell, 8h, Debrief, summary, clipboard stub + denial, invalid version, offline restore, Lab cancel + confirm, 4 widths, standalone');
} finally {await b.close();server.close()}
