import {Station,config,requireOk,sites,sum,B,UNIT} from './engine.ts';
import {candidates} from './presentation.ts';
import {readingShuffle,notebook,refresh,pauseDebrief,items,answer,type Notebook} from './study.ts';
import {cardModes,CARD_ID,terms,termById,courseBonus} from './cards.ts';
import {applyCrew} from './bond.ts';
import {validTrail,upgradeTrail,type Trail} from './trail.ts';
import {type RecordBook,grantMenu,achievements} from './progression.ts';
export const KEY='kana.fieldwork.v3';
export type Game={trail?:Trail,atlas?:RecordBook,s:Station,n:Notebook,stamp:number,created:number,version:number,revision:number,partner?:string,
  recent?:{rp:bigint,pd:bigint,duration:number},seenAt?:number};
export function fresh(now=Date.now()):Game{
  return {s:new Station(config()),n:notebook(),stamp:now,created:now,version:3,revision:0};
}
export function pack(g:Game){
  const {cfg,prices,ind,events,...state}=g.s;
  return JSON.stringify({...g,s:state},(_,v)=>typeof v==='bigint'?{int:v.toString()}:v instanceof Set?{set:[...v]}:v);
}
const int=(x:unknown,max=Number.MAX_SAFE_INTEGER,min=0):x is number=>
  typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max;
const money=(x:unknown)=>typeof x==='bigint'&&x>=0n;
const check=(v:unknown)=>requireOk(v,'Damaged or incomplete save. Nothing was replaced.');
const keys=(x:object,allowed:string[])=>check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>allowed.includes(k)));
function decode(raw:string){
  check(typeof raw==='string'&&raw.length>0&&raw.length<=1000000);
  return JSON.parse(raw,(key,v)=>{
    check(!['__proto__','constructor','prototype'].includes(key));
    if(!v||typeof v!=='object'||Object.keys(v).length!==1)return v;
    if('int' in v){check(typeof v.int==='string'&&/^(0|[1-9][0-9]{0,119})$/.test(v.int));return B(v.int)}
    if('set' in v){check(Array.isArray(v.set)&&new Set(v.set).size===v.set.length);return new Set(v.set)}
    return v;
  });
}
function hydrate(x:Game):Game{
  requireOk(x?.version===3,'Unsupported save version. This build reads version 3.');
  keys(x,['trail','atlas','s','n','stamp','created','version','revision','partner','recent','seenAt']);
  check(int(x.stamp)&&int(x.created,x.stamp)&&int(x.revision)&&x.s&&x.n);
  const {s,n}=x,c=config(),q=c.quiz,region=s.meta?.region;
  check(int(region,c.regions.length-1));
  const itinerary=c.regions.slice(0,region+1);
  const atlas=x.atlas;
  let rp=0,discount=0,solar=0;
  if(atlas){
    keys(atlas,['index','gp','binds','grants']);
    check(atlas.index===region&&money(atlas.gp));
    keys(atlas.binds,itinerary.map(r=>r.id));keys(atlas.grants,itinerary.slice(1).map(r=>r.id));
    let balance=0n;
    for(const [i,r] of itinerary.entries()){
      if(i>0){
        const picks=atlas.grants[r.id],menu=grantMenu(c,i);
        check(Array.isArray(picks)&&picks.length===new Set(picks).size);
        for(const id of picks){
          const o=menu.find(m=>m.id===id);check(o);balance-=B(o!.price);
          if(i===region){rp+=o!.rpBps??0;discount+=o!.discountBps??0;solar+=o!.offlineBps??0}
        }
        check(balance>=0n);
      }
      const binding=atlas.binds[r.id];
      if(!binding){check(i===region);continue}
      const base=B(c.prestige.baseGP+i*c.prestige.awardStepGP);
      check(int(binding.at)&&money(binding.award)&&binding.award>=base&&binding.award<=base+B(Math.floor(5/c.prestige.stretchRowsPerGP)));
      balance+=binding.award;
    }
    check(balance===atlas.gp);
  }else check(region===0);
  keys(s.meta,['region','studyBps','grantBps','solarBps','discountBps']);
  check(int(s.meta.studyBps,2600)&&s.meta.grantBps===rp&&s.meta.solarBps===solar&&s.meta.discountBps===discount);
  const station=new Station(c,s.meta);
  const allowed=Object.keys(station).filter(k=>!['cfg','prices','ind','events'].includes(k));
  if(!Object.hasOwn(s,'cacheDay')&&!Object.hasOwn(s,'cacheUses')){s.cacheDay=-1;s.cacheUses=0}
  check(int(s.cacheDay,Number.MAX_SAFE_INTEGER,-1)&&int(s.cacheUses,c.bonuses.dataCache.dailyLimit)&&(s.cacheDay>=0||!s.cacheUses));
  if(!Object.hasOwn(s,'crew'))s.crew=[0,0,0,0,0];
  check(Array.isArray(s.crew)&&s.crew.length===5&&s.crew.every(v=>int(v,10000)));
  keys(s,allowed);
  check(allowed.every(k=>k==='receipt'||Object.hasOwn(s,k)));
  check([s.raw,s.lifetime,s.spent,s.pd,s.kp,s.pdSpent].every(money));
  const sources=Object.keys(station.pdIn) as (keyof typeof s.pdIn)[];
  keys(s.pdIn,sources);check(sources.every(k=>money(s.pdIn[k])));
  check([s.now,s.canMove,s.canAnalyze,s.hatchLeft,s.focusUntil,s.nextFocus,s.nextSupply,s.nextCache,s.creditedMs].every(v=>int(v)));
  check(int(s.analyses)||money(s.analyses));
  check(int(s.reservoir,c.economy.offline.reservoirSec*1000)&&int(s.tickMs,station.survey.clock.steadySec*1000-1));
  check(typeof s.assisted==='boolean'&&[s.labAt,s.managerAt].every(t=>t===null||int(t,s.now))&&(s.afterLab===null||money(s.afterLab)));
  check(s.opened instanceof Set&&[...s.opened].every(k=>sites.includes(k))&&
    s.pages instanceof Set&&[...s.pages].every(i=>int(i,4))&&s.paidOrders instanceof Set&&
    [...s.paidOrders].every(k=>typeof k==='string'&&/^G[1-5]@(page|stretch)$/.test(k)));
  check([s.count,s.managed,s.manual].every(a=>Array.isArray(a)&&a.length===5));
  check(s.count.every(v=>int(v,c.economy.maxUnitsPerRow))&&s.managed.every((v,i)=>typeof v==='boolean'&&(!v||s.count[i]>0)));
  check(s.manual.every((m,i)=>m===null||!s.managed[i]&&int(m.end)&&money(m.amount)));
  check(int(s.garden,4,-1)&&(s.garden===-1||s.opened.has('garden')&&s.managed[s.garden]));
  if(s.receipt!==undefined){
    const r=s.receipt;
    const legacy=r as typeof r & {expires?:number,costKP?:number};
    const matching=[c.bonuses.debrief,...c.bonusTiers].find(t=>t.restoreSec===r?.tierSec);
    check(r&&matching&&int(r.id,s.now)&&money(r.amount)&&r.amount>0n&&int(r.coveredMs,r.tierSec*1000)&&int(r.restoredMs,r.coveredMs));
    if(legacy.expires!==undefined){
      check(legacy.expires===r.id+600000&&legacy.costKP===matching!.answers&&!Object.hasOwn(r,'correct'));
      if(legacy.expires<=s.now)delete s.receipt;
      else {r.required=matching!.answers;r.correct=0;delete legacy.expires;delete legacy.costKP}
    }else check(r.required===matching!.answers&&int(r.correct,r.required-1));
  }
  if(x.recent!==undefined)check(x.recent&&money(x.recent.rp)&&money(x.recent.pd)&&int(x.recent.duration));
  const available=new Set(itinerary.flatMap(r=>r.dex));
  const all=items(c,region),ids=new Set(all.map(v=>v.id));
  const old=n as Notebook & {newLimit?:number};
  check(int(n.day,100000000,-1)&&int(n.earned)&&int(n.introduced,available.size+terms.length)&&Array.isArray(n.words));
  check(old.newLimit===undefined||int(old.newLimit,20,3));
  delete old.newLimit;
  check(n.words.length<=available.size+terms.length&&new Set(n.words.map(w=>w.item)).size===n.words.length);
  for(const w of n.words){
    check(w.recall===undefined||w.rank>=2&&int(w.recall,3));
    const card=w.course===CARD_ID,last=card?3:2;
    check((card?termById.has(w.item):w.course===q.activeCourse&&available.has(w.item))&&int(w.rank,3)&&int(w.stage,q.review.delayAfterSuccessSec.length)&&
      int(w.mode,last)&&int(w.due)&&Array.isArray(w.wins)&&w.wins.every(k=>int(k,last))&&new Set(w.wins).size===w.wins.length&&
      Array.isArray(w.dates)&&w.dates.length===w.rank+1&&w.dates.every(d=>int(d)));
  }
  // Preserve older, larger learning groups. Only the excess needs persisting.
  const regionId=c.regions[region].id;
  const overflow=n.words.filter(w=>ids.has(w.item)&&w.rank<2).length-q.initialNames;
  if(n.carry===undefined&&overflow>0)n.carry={[regionId]:overflow};
  if(n.carry!==undefined){
    keys(n.carry,itinerary.map(r=>r.id));
    for(const r of itinerary)if(Object.hasOwn(n.carry,r.id))check(int(n.carry[r.id],r.dex.length-q.initialNames,r.id===regionId?Math.max(1,overflow):1));
  }
  if(x.trail!==undefined)upgradeTrail(x.trail);
  if(x.trail!==undefined)check(validTrail(x.trail,c.regions[region].dex));
  if(x.partner!==undefined)check(ids.has(x.partner)&&n.words.some(w=>w.item===x.partner&&w.rank>=2));
  if(n.pending!==undefined){
    const r=n.pending;
    check(r&&typeof r.practice==='boolean'&&typeof r.preview==='boolean'&&int(r.paid,4)&&Array.isArray(r.questions)&&
      int(r.questions.length,q.roundSize*2,1)&&int(r.at,r.questions.length-1));
    const asked=r.questions.filter(p=>!p.again),ask=new Set(asked.map(p=>p.id));
    check(asked.length>0&&asked.length<=q.roundSize&&ask.size===asked.length&&
      r.questions.every((p,i)=>p.again===undefined||p.again===true&&i>=asked.length&&ask.has(p.id)));
    if(r.partner!==undefined)check(r.practice&&!r.rewarded&&!r.preview&&r.debrief===undefined&&r.paid===0&&
      n.words.some(w=>w.item===r.partner&&w.rank>=2)&&r.questions.some(p=>p.id===r.partner));
    check(r.rewarded===undefined||r.rewarded===true&&r.practice);
    check(r.debrief===undefined||r.debrief===s.receipt?.id&&(!r.practice||r.rewarded));
    const card=termById.has(r.questions[0].id),pool=card?terms:all;
    const validIds=new Set(pool.map(i=>i.id));
    const seen=new Set(n.words.map(w=>w.item));
    if(r.rewarded)check(r.questions.filter(p=>!seen.has(p.id)).length<=1);
    for(const [j,p] of r.questions.entries()){
      check(p.mastered===undefined||p.mastered===true&&p.result===true&&!r.practice&&n.words.some(w=>w.item===p.id&&w.rank>=2));
      check(p.before===undefined||p.result!==undefined&&int(p.before,100));
      check(p.unlocked===undefined||p.mastered&&validIds.has(p.unlocked));
      check(p.released===undefined||money(p.released)&&p.result!==undefined);
      check(p.picked===undefined||p.result!==undefined&&Array.isArray(p.choices)&&p.choices.includes(p.picked));
      check(p.variant===undefined||typeof p.variant==='string');
      check(validIds.has(p.id)&&(card?cardModes:['kanaToName','nameToKana','kanaToRomaji']).includes(p.mode)&&Array.isArray(p.choices)&&
        (r.practice&&!r.partner||seen.has(p.id)));
      check((p.result===undefined?j>=r.at:typeof p.result==='boolean'&&j<=r.at));
      const target=pool.find(v=>v.id===p.id)!;
      // Older backups used an empty option list for keyboard questions.
      if(!card&&p.mode==='kanaToRomaji'&&!p.choices.length){
        const order=readingShuffle(p.id,x.stamp/1000);
        p.choices=candidates(target,all,q.choiceCount,order).map(v=>v.romaji);
        if(p.variant==='type')p.variant='reading';
      }
      const valid=pool.map(v=>answer(v,p.mode));
      check(p.choices.length===q.choiceCount&&new Set(p.choices).size===q.choiceCount&&
        p.choices.every(v=>valid.includes(v))&&p.choices.includes(answer(target,p.mode)));
    }
  }
  x.s=Object.assign(station,s);if(x.trail)applyCrew(x.s,x.trail);return x;
}
export function unpack(raw:string):Game{return hydrate(decode(raw))}
export const BACKUP_VERSION=1;
export function exportSave(g:Game){
  return JSON.stringify({format:'kana-fieldwork',backupVersion:BACKUP_VERSION,
    balanceVersion:g.s.cfg.balanceVersion,game:JSON.parse(pack(g))});
}
export function inspectSave(raw:string):Game{
  let value;
  try{value=decode(raw.trim())}catch{throw Error('Paste the complete backup text. Nothing was replaced.')}
  if(value?.format==='kana-fieldwork'){
    requireOk(value.backupVersion===BACKUP_VERSION,'Unsupported backup version. Expected version 1.');
    requireOk(value.balanceVersion===config().balanceVersion||value.balanceVersion==='0.3.0','Incompatible economy version.');
    value=value.game;
  }else requireOk(value?.version===3&&value.s&&value.n,'Unrecognized backup or save version.');
  const g=hydrate(value),s=g.s;
  check(s.raw+s.spent*UNIT===B(s.cfg.regions[s.meta.region].startRP)*UNIT+s.lifetime);
  check(s.pd+s.pdSpent===sum(Object.values(s.pdIn))+B(s.cfg.economy.startPD));
  check(B(s.analyses)*B(s.ind.lab.awardPD)===s.pdIn.lab);
  return g;
}
// Validate a fresh copy again at confirmation. Reuse the destination tab's revision
// so stale previews cannot silently clobber progress written by another tab.
export function restoreSave(raw:string,current:Game,store:Pick<Storage,'setItem'|'getItem'>,wall=Date.now()){
  const next=inspectSave(raw);
  next.revision=current.revision;
  elapse(next,wall,true);
  updateMastery(next);
  commit(next,store);
  return next;
}
export function updateMastery(g:Game){
  const a=achievements(g.s.cfg,g.n.words,g.s.meta.region,g.partner);
  const bonus=courseBonus(a.studyBps,g.n.words);
  g.s.meta.studyBps=bonus.combined;return {...a,...bonus};
}
export function elapse(g:Game,wallMs:number,away=false){
  if(wallMs<=g.stamp)return;
  const s=g.s,dt=wallMs-g.stamp,before=s.lifetime,pd=s.pd;
  s.settle(s.now+dt,away);g.stamp=wallMs;
  if(g.n.pending?.debrief!==s.receipt?.id)pauseDebrief(g.n);
  refresh(g.n,Math.floor(g.stamp/1000));
  if(away&&dt>=60000)g.recent={rp:s.lifetime-before,pd:s.pd-pd,duration:dt};
}
export function commit(g:Game,store:Pick<Storage,'setItem'|'getItem'>){
  const prev=store.getItem(KEY);
  requireOk((prev?JSON.parse(prev).revision:0)===g.revision,'Newer save in another tab. Reload to continue.');
  const payload=pack({...g,revision:g.revision+1});
  store.setItem(KEY,payload);g.revision++;
}
