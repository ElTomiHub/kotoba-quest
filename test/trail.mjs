// Plays the Trail in Chrome with real drags, on small and large screens.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {serve} from '../serve.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const png=readFileSync('web/icon-192.png');
const server=await serve(0),base='http://127.0.0.1:'+server.address().port+'/';
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
const errors=[];
async function open(options,bad=()=>false){
  const x=await b.newContext(options),hits={count:0};
  for(const host of ['raw.githubusercontent.com','cdn.jsdelivr.net'])await x.route('https://'+host+'/**',r=>{
    hits.count++;return bad()?r.fulfill({status:429,body:'busy',headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:200,body:png,headers:{'content-type':'image/png','access-control-allow-origin':'*'}});
  });
  const p=await x.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(String(e)));
  const snap=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kana.fieldwork.v3')));
  const click=k=>p.locator('[data-act="'+k+'"]').click();
  const swipe=async()=>{
    const r=await p.locator('.stage').boundingBox(),cx=r.x+r.width/2,y=r.y+r.height*.72;
    await p.mouse.move(cx,y);await p.mouse.down();await p.mouse.move(cx,y-40);await p.mouse.move(cx,y-130);await p.mouse.up();
    await p.waitForTimeout(260);
  };
  return {x,p,snap,click,swipe,hits};
}
try{
  for(const [width,height] of [[320,568],[390,844],[1280,800]]){
    const {x,p,snap,click,swipe}=await open({viewport:{width,height},serviceWorkers:'block'});
    await p.goto(base);await p.waitForSelector('.trail');
    let meetings=0;
    for(let cards=0;;cards++){
      const run=(await snap()).trail.run,k=run.card;if(run.done)break;
      assert.ok(cards<13);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(k.kind==='wild'){
        for(const box of await p.locator('.option').all()){
          const r=await box.boundingBox();assert.ok(r.height>=44&&r.y+r.height<=height,'Answers fit at '+width);
        }
        if(k.mode==='kanaToRomaji')assert.equal(await p.locator('.ask .speaker').count(),0);
        const right=k.choices.indexOf(k.id);
        if(++meetings===2){await click('catch-'+(right+1)%4);assert.equal(await p.locator('.slip').count(),1);assert.equal(await p.locator('.option:disabled').count(),1)}
        await click('catch-'+right);assert.equal((await snap()).trail.run.card.result,'caught');
        if(meetings===1){await p.reload();await p.waitForSelector('.caught');assert.equal((await snap()).trail.run.step,run.step)}
      }else if(k.kind==='chest')for(let i=0;i<3;i++)await click('chest');
      else if(k.kind==='berry'){await swipe();assert.equal((await snap()).trail.run.step,run.step);await p.waitForTimeout(320);await click('berry')}
      else if(k.kind==='fork')await click('path-'+k.paths[0]);
      await swipe();
      const after=(await snap()).trail.run;assert.ok(after.done||after.step===run.step+1,'One swipe moves one card: '+k.kind);
    }
    assert.ok(await p.locator('.haul>div').count()>=7);
    await click('rest');assert.ok(await p.locator('#walkers .walker').count()>=3);
    await click('tab-2');assert.ok(await p.locator('.tile.got').count()>=7);
    await click('tab-4');await click('newRun');await p.waitForSelector('.trail:not(.done)');
    if(width===390){
      await click('tab-0');await click('backup');
      const [file]=await Promise.all([p.waitForEvent('download'),click('download')]),path=await file.path(),saved=await snap();
      await p.evaluate(()=>localStorage.clear());await p.goto('about:blank');await p.goto(base);await p.waitForSelector('.trail');
      await click('tab-0');await click('backup');await p.setInputFiles('#backupFile',path);
      await Promise.all([p.waitForEvent('load'),click('restore')]);await p.waitForSelector('.trail');
      assert.deepEqual((await snap()).trail.caught,saved.trail.caught);
    }
    await x.close();
  }
  // Pictures must recover after the picture site was briefly unavailable.
  let busy=true;
  const {x,p,click}=await open({viewport:{width:390,height:844}},()=>busy);
  await p.goto(base);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await click('tab-1');await click('begin');await p.waitForTimeout(900);
  const shown=()=>p.evaluate(()=>[...document.querySelectorAll('.previewCards img')].filter(i=>i.naturalWidth>0).length);
  assert.equal(await shown(),0);busy=false;await p.reload();await click('tab-1');await p.waitForTimeout(900);
  assert.equal(await shown(),3);await x.close();
  assert.deepEqual(errors,[]);console.log('Trail OK · 3 screens, drags, reload, miss, chest, berry, fork, camp, station, Dex, backup file, picture recovery');
}finally{await b.close();server.close()}
