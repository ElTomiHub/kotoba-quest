// Integration tests against a disposable origin, a fresh browser context and a fixed wall clock.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {serve} from '../serve.mjs';
import {fresh,exportSave} from '../src/save.ts';
import {ledger} from '../src/ledger.ts';
import {UNIT,config} from '../src/engine.ts';
const {chromium}=createRequire(import.meta.url)('playwright');
const server=await serve(0),base='http://127.0.0.1:'+server.address().port+'/';
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
p.setDefaultTimeout(5000);
let clock=Date.UTC(2026,0,1,0);
const jump=async sec=>{clock+=sec*1000;await p.clock.setFixedTime(new Date(clock));};
const el=k=>p.locator('[data-act="'+k+'"]');
const click=async k=>el(k).first().click();
const snap=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')));
const fit=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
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
  await fit();
  await click('settings');await click('ledger');await click('last');
  assert.ok((await p.locator('.dialog').innerText()).includes('10,050,509'));
  await click('close');assert.equal((await snap()).s.raw.int,'10000000000000');
  await click('start');
  for(let i=0;i<3;i++){
    await jump(5);await p.waitForTimeout(1100);
    await click(i===2?'hire-0':'launch-0');
  }
  assert.equal((await snap()).s.managed[0],true);
  await ctx.setOffline(true);await p.reload();await p.waitForSelector('main');assert.equal((await snap()).s.managed[0],true);
  await p.goto('about:blank');await jump(28800);await p.goto(base+'#station');await p.waitForSelector('.arrival');
  const a=(await snap()).s;
  assert.equal(await p.locator('[role=dialog]').count(),0);
  assert.match(await p.innerText('.arrival'),/Welcome back/);
  await click('arrival');assert.match(await p.innerText('.trip'),/PD/);await click('dismissWelcome');
  assert.equal(a.raw.int,'10275000000000000');assert.equal(a.receipt.amount.int,'4485000000000000');
  assert.match(await p.innerText('.chipAction'),/Return chest · 4 clean catches/);
  await click('viewOffer');assert.match(await p.innerText('.returnChest'),/4 to go/);
  await click('tab-0');await click('dismiss');await p.reload();await p.waitForSelector('main');
  assert.equal(await el('viewOffer').count(),0);assert.equal(await el('arrival').count(),0);
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:840});
    for(let i=0;i<5;i++){await click('tab-'+i);await fit()}
  }
  await click('tab-0');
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
  await click('close');await click('buy-0');assert.notEqual((await snap()).s.raw.int,obj.game.s.raw.int);
  async function restore(text){
    await click('backup');await p.fill('#paste',text);await click('check');
    await p.waitForSelector('[data-act=restore]');await fit();
    await Promise.all([p.waitForEvent('load'),click('restore')]);await p.waitForSelector('main');
  }
  await restore(saved);assert.deepEqual((await snap()).n,obj.game.n);
  assert.equal((await snap()).s.count[0],obj.game.s.count[0]);
  const lab=fresh(clock);lab.s=ledger(config());lab.s.gain(10000000000n*UNIT);
  lab.s.buy(0,50);lab.s.open('lab');const offer=lab.s.maxTrade;
  await p.setViewportSize({width:320,height:780});
  await restore(exportSave(lab));await click('tab-3');await click('atlas-habitats');await fit();await click('trade');
  assert.match(await p.innerText('.dialog'),/18 analyses/);await fit();
  await click('close');assert.equal((await snap()).s.raw.int,String(lab.s.raw));
  await click('trade');await click('confirm');assert.ok(await el('trade').isDisabled());
  assert.equal((await snap()).s.pd.int,String(lab.s.pd+offer.pd));
  assert.equal((await snap()).s.raw.int,String(lab.s.raw-offer.total*UNIT));
  await p.reload();await p.waitForSelector('main');assert.equal((await snap()).s.analyses,18);
  await ctx.setOffline(false);
  await p.goto(pathToFileURL('Kotoba-Quest.html').href+'#station');
  await click('start');await click('tab-1');await click('lab-practice');await click('drill-twins');await click('choose-0');assert.equal(await p.locator('.isRight').count(),1);
  assert.deepEqual(errs,[]);
  console.log('Chrome OK · opening, manager, offline shell, 8h away, return chest, 5 tabs at 4 widths, clipboard, bad backups, restore, Fossil Lab trade, standalone');
} finally {await b.close();server.close()}
