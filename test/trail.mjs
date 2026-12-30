// Plays the Trail in Chrome with real drags, on small and large screens.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {serve} from '../serve.mjs';
import {fresh,pack} from '../src/save.ts';
import {trail,startRun} from '../src/trail.ts';
import {config,UNIT} from '../src/engine.ts';
import {cardCourse} from '../src/cards.ts';
import {preview} from '../src/progression.ts';
import {items} from '../src/study.ts';
import {typeNames} from '../src/gym.ts';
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
  const click=async k=>{const el=x=>p.locator('[data-act="'+x+'"]');if(k==='tab-1'&&!await el(k).count())await el('tab-2').click();await el(k).click()};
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
      else if(k.kind==='term')await click(k.meet?'gotIt':'term-'+k.choices.indexOf(k.id));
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
  // Evolution, crew, card questions and a full gym battle, from a prepared save.
  for(const [width,height] of [[320,568],[390,844]]){
    const {x,p,snap,click}=await open({viewport:{width,height},serviceWorkers:'block'});
    const g=fresh(Date.now()),t=g.trail=trail(),c=config(),dex=c.regions[0].dex;
    for(const id of dex.slice(0,30)){t.caught[id]=2;t.bond[id]=4;t.candy[id]=40}
    t.caught.dex0004=2;t.bond.dex0004=4;t.candy.dex0004=40;
    g.s.gain(10n**9n*UNIT);g.s.kp=50n;g.s.buy(0,10);g.s.hire(0);startRun(c,g.n,t,Date.now()/1000|0,0);
    const term=cardCourse.items[3],w=preview('jpTCG',term.id,Date.now()/1000-500|0);g.n.words.push(w);
    t.run.card={kind:'term',id:term.id,meet:false,mode:'cloze',choices:cardCourse.items.slice(1,5).map(i=>i.id)};
    await p.goto(base+'icon.svg');await p.evaluate(v=>localStorage.setItem('kana.fieldwork.v3',v),pack(g));
    await p.goto(base);await p.waitForSelector('.termCard');
    const fits=async()=>{
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const boxes=await Promise.all((await p.locator('.option').all()).map(o=>o.boundingBox()));
      assert.ok(boxes.every(r=>r.height>=43&&r.y+r.height<=height+.5),JSON.stringify(boxes));
      assert.equal(await p.evaluate(()=>{const r=document.querySelector('.termCard .reveal');return !!r&&r.scrollHeight>r.clientHeight+2}),false);
    };
    await fits();await click('term-0');assert.equal(await p.locator('.versus .playCard').count(),2);await fits();
    assert.equal((await snap()).n.words[0].stage,0);
    await click('tab-2');await click('dex-dex0004');await click('treat-dex0004');assert.equal((await snap()).trail.candy.dex0004,43);
    await click('evolve-dex0004-dex0005');await fits();
    const names=await p.locator('.option').allInnerTexts();await click('become-'+names.findIndex(v=>v!=='Charmeleon'));await fits();
    assert.equal((await snap()).trail.caught.dex0005??0,t.caught.dex0005??0);
    await click('become-'+names.indexOf('Charmeleon'));await click('evoDone');assert.equal((await snap()).trail.candy.dex0004,31);
    assert.match(await p.innerText('#entry'),/Charmeleon/);
    await click('tab-0');await click('crew-0');await click('send-0-dex0004');assert.ok((await snap()).s.crew[0]>0);
    await click('tab-5');await click('gym-0');const team=await p.locator('.pick.on').count();assert.equal(team,3);await click('fight');
    const meaning=new Map(items(c,0).flatMap(i=>[[i.kana,i],[i.meaning,i]])),kinds=new Map(Object.entries(typeNames).map(([k,v])=>[v,k]));
    for(let turn=0;!await p.locator('.battleEnd').count();turn++){
      assert.ok(turn<60);await p.waitForSelector('.option:not(:disabled),.battleEnd');if(await p.locator('.battleEnd').count())break;
      await fits();
      const cue=await p.innerText('.duel .cue'),name=await p.innerText('.duel .name'),options=await p.locator('.option').allInnerTexts();
      const item=meaning.get(name),type=kinds.get(name)??name.toLowerCase();
      const right=options.findIndex(o=>/type/i.test(cue)?o.toLowerCase()===type||o===typeNames[type]:[item.kana,item.meaning,item.romaji].includes(o)&&o!==name);
      await click('hit-'+(turn===1?(right+1)%4:right));
      if(turn===1)assert.equal(await p.locator('.isWrong').count(),1);
      if(turn===0){await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})}
    }
    assert.match(await p.innerText('.battleEnd'),/badge/);assert.deepEqual((await snap()).trail.badges,['R1-0']);
    await click('leaveGym');assert.equal(await p.locator('.gymRow.won').count(),1);await x.close();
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
  assert.deepEqual(errors,[]);console.log('Trail OK · 3 screens, drags, reload, miss, chest, berry, fork, camp, station, Dex, card words, evolution, crew, gym battle, backup file, picture recovery');
}finally{await b.close();server.close()}
