import {cardConfig,courseBonus,terms,termById} from './cards.ts';
import {Station,B,UNIT,sum,fmtRP,config,requireOk,type Site,type Config} from './engine.ts';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {ledger} from './ledger.ts';
import {achievements} from './progression.ts';
import {openRound} from './presentation.ts';
import {notebook,begin,submit,advance,answer,items,tokyoDay,pauseDebrief} from './study.ts';
const H=3600000,D=24*H;
export const profiles={
  active:{hours:[0],minutes:960},twice:{hours:[0,12],minutes:5},three:{hours:[0,8,16],minutes:5},
  overnight:{hours:[0],minutes:5},scroll:{hours:[0,3,6,9,12,15],minutes:3}
};
export type Profile=keyof typeof profiles;
export type Plan='plain'|'study'|'debrief';
export const ratio=(x:bigint,y:bigint)=>y?Number((x*10000n+y/2n)/y)/1e4:null;
export const fmt=(ms:number)=>[Math.floor(ms/H),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(v=>String(v).padStart(2,'0')).join(':');
export const stringify=(x:unknown)=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?v.toString():v,2)+'\n';
export function probe(s:Station){
  const t=Object.assign(Object.create(Station.prototype) as Station,structuredClone(s));
  t.settle(s.now+8*H,true);
  const grant=t.lifetime-s.lifetime,bonus=t.receipt?.id===t.now?t.receipt.amount:0n;
  return {earned:fmtRP(s.lifetime),rp:fmtRP(grant),pd:t.pd-s.pd,multiple:ratio(grant,s.lifetime),
    effectiveRatio:ratio(s.automated*28800n,grant),debrief:fmtRP(bonus),restoredMultiple:ratio(grant+bonus,s.lifetime)};
}
function site(s:Station,k:Site){
  const x=s.ind[k];if(s.ready(k)&&s.can(B(x.priceRP),x.pricePD))s.open(k);
}
function grow(s:Station,i:number,n:number){
  let q=n-s.count[i];
  while(q>0&&!s.can(s.cost(i,q)))q--;
  if(q>0)s.buy(i,q);
  return s.count[i]>=n;
}
export function act(s:Station){
  if(!s.managed[0]){
    if(s.count[0]===0)s.buy(0);
    if(s.manual[0])return;
    if(!s.can(B(s.survey.generators[0].managerRP))){s.launch(0);return}
    s.hire(0);
  }
  // Buy a compact starter station first, then automate the next row.
  for(let i=1;i<s.count.length;i++){
    if(s.managed[i])continue;
    if(!grow(s,i-1,s.cfg.economy.previousRowManagedUnits))return;
    const g=s.survey.generators[i];
    if(!s.can(s.cost(i,1)+B(g.managerRP),g.managerPD)){
      // Fund manager PD from one-time milestones if needed.
      if(s.pd<B(g.managerPD)){
        for(let j=0;j<i;j++)if(s.count[j]<25){grow(s,j,25);break}
      }
      return;
    }
    s.buy(i);s.hire(i);
    if(i===1)grow(s,0,25);
  }
  for(const k of ['camp','garden','nursery'] as const)site(s,k);
  if(s.opened.has('garden')&&s.garden!==4&&s.canMove<=s.now)s.target(4);
  if(s.opened.has('nursery')&&!s.hatchLeft){
    const i=s.count.findLastIndex((_,j)=>s.eligible(j));if(i>=0)s.hatch(i);
  }
  for(const i of [4,3,1,2,0])if(!grow(s,i,s.goals[i]))return;
  for(const k of ['camp','garden','nursery','lab','museum'] as const)site(s,k);
  for(const i of [0,2,1,4,3])if(!grow(s,i,s.survey.orders.stretchUnits[i]))break;
  const pageCosts=s.ind.museum.pagePD;
  if(!s.opened.has('museum'))return;
  while(!s.bound){
    const i=s.pages.size;
    if(s.pd>=B(pageCosts[i])){s.file(i);continue}
    if(s.canAnalyze>s.now||!s.can(s.quote))break;
    s.analyze(s.quote);
  }
}
export function run(c:Config,who:Profile,plan:Plan='plain',opts:{trace?:boolean,fromLedger?:boolean,noClock?:boolean,minutes?:number,initial?:Station,clearQueue?:boolean,oneRound?:boolean,mixed?:boolean,omitCardBonus?:boolean,seed?:number}={}){
  const s=opts.initial??(opts.fromLedger?ledger(c):new Station(c)),n=notebook();
  const def=profiles[who],duration=(opts.minutes??def.minutes)*60000;
  const after=opts.fromLedger?1800000:0;
  const test=probe(ledger(c));
  const answers:number[]=[];
  const roster=items(c,s.meta.region);
  const cards=cardConfig(c);
  const byId=new Map([...roster,...terms].map(i=>[i.id,i]));
  let studyRules=c;
  let attention=opts.fromLedger?1500000:0,rounds=0,totalKP=0,visits=0,studyMs=0;
  let off=0n,extra=0n,claims=0,firstProbe:ReturnType<typeof probe>|undefined;
  const tiers=[0,0,0],pageAt:string[]=[],log:unknown[]=[];
  const k0=s.kp;let paused=false,kpSpent=0,seed=opts.seed??79;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  let lastVariant='',recoveries=0,practiceAnswers=0,focusUses=0,cacheUses=0;
  const spend=()=>{
    if(plan!=='debrief'||!s.managed.some(Boolean))return;
    const b=c.bonuses;
    if(s.cacheLeft()>0&&s.now>=s.nextCache&&s.kp>=B(b.dataCache.costKP)){
      s.redeem('dataCache');kpSpent+=b.dataCache.costKP;cacheUses++;
    }
    if(s.now>=s.nextFocus&&s.kp>=B(b.focus.costKP)){
      s.redeem('focus');kpSpent+=b.focus.costKP;focusUses++;
    }
  };
  for(let day=0;day<150&&!s.bound;day++){
    for(const hour of def.hours){
      if(s.bound)break;
      const startAt=after+day*D+hour*H;
      const prev=s.lifetime;
      if(s.now<startAt)s.settle(startAt,true);
      const away=s.lifetime-prev;off+=away;visits++;spend();
      let paidQuestions=0,visitAnswers=0;
      const queue=()=>{
        if(plan==='plain')return;
        if(n.pending?.debrief!==s.receipt?.id)pauseDebrief(n);
        if(opts.mixed)studyRules=(n.pending?termById.has(n.pending.questions[0].id):visits%2===0)?cards:c;
        const r=plan==='debrief'
          ?openRound(studyRules,n,s.now/1000,s.meta.region,lastVariant,undefined,rand,s.receipt??'practice')
          :begin(studyRules,n,s.now/1000,s.meta.region,undefined,()=>0.31);
        if(r?.preview)advance(n);
        if(r)rounds++;
      };
      queue();
      for(let t=0;t<=duration;){
        s.settle(startAt+t);
        const within=plan!=='debrief'||(opts.oneRound?visitAnswers:paidQuestions)<c.quiz.roundSize;
        if(n.pending&&within&&t>0&&t%10000===0){
          const p=n.pending.questions[n.pending.at],item=byId.get(p.id)!;
          const receipt=s.receipt;
          if(n.pending.practice)practiceAnswers++;
          lastVariant=p.variant??'';visitAnswers++;
          const k=submit(termById.has(p.id)?cards:c,n,s.now/1000,answer(item,p.mode),false,s);
          if(p.released!==undefined&&receipt){
            recoveries++;extra+=p.released;
            if(!s.receipt){tiers[[7200,14400,28800].indexOf(receipt.tierSec)]++;claims++}
          }else paidQuestions++;
          advance(n);
          const date=tokyoDay(s.now/1000);answers[date]=(answers[date]??0)+1;
          s.kp+=B(k);totalKP+=k;studyMs+=10000;
          const base=achievements(c,n.words,s.meta.region).studyBps;
          s.meta.studyBps=opts.omitCardBonus?base:courseBonus(base,n.words).combined;
        }
        spend();act(s);
        while(pageAt.length<s.pages.size)pageAt.push(fmt(s.now));
        if(opts.noClock&&!paused&&s.managed.every(Boolean)){
          s.survey.clock={introTicks:0,steadySec:1000000000};paused=true;
        }
        if(s.bound||t===duration){attention+=s.bound?Math.min(duration,t+15000):t;break}
        // Compare a fixed three-question visit against finishing the offer
        // and answering three additional KP questions. Neither extends a visit.
        if(plan==='debrief'&&t%10000===0&&duration-t>=10000&&!n.pending&&
          (opts.oneRound?visitAnswers:paidQuestions)<c.quiz.roundSize)queue();
        if(opts.clearQueue&&plan==='study'&&!n.pending&&t>0&&t%10000===0&&duration-t>=30000){
          const next=begin(studyRules,n,s.now/1000,s.meta.region,undefined,()=>0.31);
          if(next){if(next.preview)advance(n);rounds++}
        }
        const step=(s.now<15000||n.pending)?5000:s.opened.has('museum')&&s.count.every((v,i)=>v>=s.survey.orders.stretchUnits[i])?60000:15000;
        t=Math.min(duration,t+step);
      }
      if(!firstProbe)firstProbe=probe(s);
      if(opts.trace)log.push({visit:visits,at:fmt(s.now),awayRP:fmtRP(away),pd:s.pd,kp:s.kp,units:[...s.count],pages:s.pages.size,claims});
    }
  }
  requireOk(s.bound,'No completion '+who+' '+JSON.stringify(s.count)+' '+s.pd);
  const gross=sum(Object.values(s.pdIn));
  requireOk(gross+B(c.economy.startPD)===s.pdSpent+s.pd,'PD mismatch');
  requireOk(B(c.regions[s.meta.region].startRP)*UNIT+s.lifetime===s.spent*UNIT+s.raw,'RP mismatch');
  requireOk(k0+B(totalKP)===s.kp+B(kpSpent),'KP mismatch');
  const shares=Object.fromEntries(Object.entries(s.pdIn).map(([k,v])=>[k+'Pct',ratio(v*100n,gross)]));
  const daily=Array.from({length:tokyoDay(s.now/1000)+1},(_,i)=>answers[i]??0);
  const questionCount=daily.reduce((a,b)=>a+b,0);
  requireOk(questionCount*10000===studyMs,'Study time mismatch');
  const stats=achievements(c,n.words,s.meta.region);
  const progress=daily.map((_,day)=>{
    const by=(rank:number)=>n.words.filter(w=>w.dates[rank]!==undefined&&tokyoDay(w.dates[rank])<=day).length;
    return {seen:by(0),mastered:by(2),gold:by(3)};
  });
  return {profile:who,plan,tailPct:c.economy.offline.tailBps/100,ratio:+(10000/c.economy.offline.tailBps).toFixed(4),
    ...(opts.mixed?{cardMastered:courseBonus(stats.studyBps,n.words).count,combined:s.meta.studyBps}:{}),
    region:c.regions[s.meta.region].id,rosterSize:roster.length,seen:n.words.length,masteryBps:stats.studyBps,
    questionCount,quizMinPerDay:+(studyMs*D/(60000*s.now)).toFixed(4),peakTokyoDayMin:+(Math.max(...daily)/6).toFixed(4),
    tokyoDays:daily.length,dailyAnswers:daily,progress,
    finish:fmt(s.now),finishSec:s.now/1000,days:+(s.now/D).toFixed(4),visits,attentionMin:+(attention/60000).toFixed(2),
    studyMin:+(studyMs/60000).toFixed(2),nightMultiple:test.multiple,eightHourRatio:test.effectiveRatio,
    nightWithDebrief:test.restoredMultiple,firstVisitNight:firstProbe?.multiple,claims,claimedRP:fmtRP(extra),awayRP:fmtRP(off),
    recoveries,practiceAnswers,cacheUses,focusUses,studyRounds:rounds,kpEarned:totalKP,kpSpent,kpLeft:s.kp,mastered:stats.mastered,
    ...s.pdIn,...shares,pdSpent:s.pdSpent,pdLeft:s.pd,analyses:s.analyses,byTier:tiers,pageAt,probe:test,
    firstProbe,labAt:fmt(s.labAt!),pdAfterLab:s.afterLab,...(opts.trace?{log,events:s.events}:{})};
}
export function sweep(region=0){
  const out=[];
  for(const tail of [900,...Array.from({length:21},(_,i)=>1500+i*100),3334].sort((a,b)=>a-b)){
    const c=config();c.economy.offline.tailBps=tail;
    for(const p of Object.keys(profiles) as Profile[])
      for(const plan of ['plain','study','debrief'] as const)out.push(run(c,p,plan,{initial:new Station(c,{region})}));
  }
  return out;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const out=sweep(),selected=out.filter(r=>r.tailPct===config().economy.offline.tailBps/100);
  console.table(selected.map(({profile,plan,days,attentionMin,studyMin,quizMinPerDay,visits,claims,mastered,clockPct})=>
    ({profile,plan,days,attentionMin,studyMin,quizMinPerDay,visits,claims,mastered,clockPct})));
  if(process.argv.includes('--write')){
    const dest='reports/current';mkdirSync(dest,{recursive:true});
    const flatten=(list:typeof out)=>list.map(({log,events,byTier,pageAt,probe,firstProbe,dailyAnswers,progress,...r})=>({...r,baseClaims:byTier[0],labClaims:byTier[1],museumClaims:byTier[2]}));
    const table=flatten(out);
    const combined=[...table,...flatten(sweep(1))];
    writeFileSync(dest+'/regions.csv',[Object.keys(table[0]),...combined.map(r=>Object.values(r))].map(row=>row.join(',')).join('\n')+'\n');
    writeFileSync(dest+'/sweep.csv',[Object.keys(table[0]),...table.map(r=>Object.values(r))].map(row=>row.join(',')).join('\n')+'\n');
    writeFileSync(dest+'/results.json',stringify(out));
    writeFileSync(dest+'/traces.json',stringify(selected.map(r=>run(config(),r.profile,r.plan,{trace:true}))));
    const c=config();
    const compare=selected.map(x=>({...x,policy:'one'}));
    for(const i of [0,1])for(const p of Object.keys(profiles) as Profile[])for(const plan of ['plain','study','debrief'] as const){
      if(i===1)compare.push({...run(c,p,plan,{initial:new Station(c,{region:i})}),policy:'one'});
      // Clear only at short visits, a single 16-hour session would train continuously.
      if(p!=='active'&&plan!=='plain')compare.push({...run(c,p,plan,{initial:new Station(c,{region:i}),clearQueue:true}),policy:'queue'});
    }
    writeFileSync(dest+'/rosters.json',stringify(compare));
    const extra=flatten(compare.filter(r=>r.policy==='queue').map(({policy,...r})=>r));
    const full=[...combined.map(r=>({...r,roundPolicy:'one'})),...extra.map(r=>({...r,roundPolicy:'queue'}))];
    writeFileSync(dest+'/quiz.csv',[Object.keys(full[0]),...full.map(r=>Object.values(r))].map(row=>row.join(',')).join('\n')+'\n');
    const data=compare.flatMap(r=>r.dailyAnswers.map((a,i)=>[r.region,r.profile,r.plan,r.policy,i+1,a,(a/6).toFixed(4),
      r.progress[i].seen,r.progress[i].mastered,r.progress[i].gold,r.rosterSize]));
    writeFileSync(dest+'/daily.csv','region,profile,plan,roundPolicy,tokyoDay,answers,quizMin,seen,mastered,gold,rosterSize\n'+data.map(x=>x.join(',')).join('\n')+'\n');
  }
}
