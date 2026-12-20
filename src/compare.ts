import {config,Station,B,UNIT,fmtRP} from './engine.ts';
import {fileURLToPath} from 'node:url';
import {writeFileSync,mkdirSync} from 'node:fs';
import {run,stringify,probe,type Profile} from './simulate.ts';
import {ledger} from './ledger.ts';
import {bind,book,depart,grantMenu} from './progression.ts';
import {validate} from './validate.ts';
import r3 from '../examples/region-3.json' with {type:'json'};

export function compare(){
  const c=config();validate(c);
  const tuned=(['twice','three','scroll'] as Profile[]).map(profile=>{
    const flat=config();flat.bonusTiers.forEach(t=>t.answers=4);
    return {profile,scaledDays:run(c,profile,'debrief').days,flatDays:run(flat,profile,'debrief').days,
      clockStoppedAfterG5:run(config(),profile,'plain',{noClock:true}).days,
      afterForcedLedgerDays:run(c,profile,'plain',{fromLedger:true}).days,
      short3:run(c,profile,'plain',{minutes:3}).days};
  });
  const tiers=[0,1,2].map(i=>{
    // Synthetic constant-rate fixture, independent of the cost of unlocking tiers.
    const sample=config();sample.template.industries.survey.generators[0].cycleRP=500;
    const s=new Station(sample);s.buy(0);s.gain(15n*UNIT);s.hire(0);
    if(i>=1){s.ind.lab.autoRPPerSec=0;s.opened.add('lab')}
    if(i>=2){s.ind.museum.autoRPPerSec=0;s.opened.add('museum')}
    const before=s.raw;s.settle(28800000,true);
    const receipt=s.receipt!,base=s.raw-before;
    while(s.receipt)s.release(receipt.id);
    return {tier:['station','lab','museum'][i],rate:100,hours:receipt.tierSec/3600,answers:receipt.required,
      base:fmtRP(base),extra:fmtRP(receipt.amount),final:fmtRP(s.raw-before)};
  });
  const extended=config();extended.regions.push(structuredClone(r3));validate(extended);
  const s=new Station(extended);run(extended,'twice','plain',{initial:s});
  const a=book(),at=s.now/1000;bind(s,a,at);
  const options=[[],['archives'],['instruments'],['solar'],['instruments','archives'],['solar','archives']];
  const r2=options.map(grants=>{
    const obj=structuredClone(a),station=depart(s,obj,at+extended.prestige.permitSec,[],grants);
    const before=obj.gp,result=run(extended,'twice','plain',{initial:station});
    const active=depart(s,structuredClone(a),at+extended.prestige.permitSec,[],grants);
    const activeDays=run(extended,'active','plain',{initial:active}).days;
    const time2=at+extended.prestige.permitSec+result.finishSec;
    const award=bind(station,obj,time2);
    const next=depart(station,obj,time2+extended.prestige.permitSec,[],[]);
    const test=run(extended,'twice','plain',{initial:next});
    return {grants,gpCarried:before,days:result.days,activeDays,spentPD:result.pdSpent,award,r3NoGrantsDays:test.days};
  });
  return {tuned,tiers,r2,r3Options:grantMenu(extended,2),opening:probe(ledger(c))};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=compare();console.log(stringify(report));
  if(process.argv.includes('--write')){mkdirSync('reports/current',{recursive:true});writeFileSync('reports/current/compare.json',stringify(report))}
}
