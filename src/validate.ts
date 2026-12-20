import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import schema from '../data/schema.json' with {type:'json'};
import {config,type Config,sites} from './engine.ts';
import {ascii,reading,norm} from './kana.ts';

// Offline checker for exactly the keywords in the distributed 2020-12 document.
// Use a full draft 2020-12 implementation for third-party schemas.
type Rule={type?:string,$ref?:string,properties?:Record<string,Rule>,required?:string[],
  additionalProperties?:boolean|Rule,minimum?:number,maximum?:number,exclusiveMinimum?:number,
  minLength?:number,pattern?:string,enum?:unknown[],const?:unknown,items?:Rule,minItems?:number};
export function shape(value:unknown){
  const errors:string[]=[];
  const defs:Record<string,Rule>=schema.$defs;
  function visit(v:unknown,r:Rule,path:string):void{
    const fail=(s:string)=>errors.push(path+' '+s);
    if(r.$ref)return visit(v,defs[r.$ref.split('/').at(-1)!],path);
    if('const'in r&&v!==r.const)fail('constant');
    if(r.enum&&!r.enum.includes(v))fail('enum');
    if(r.type==='object'){
      if(!v||typeof v!=='object'||Array.isArray(v)){fail('object');return}
      for(const k of r.required??[])if(!Object.hasOwn(v,k))fail('missing '+k);
      for(const [k,x] of Object.entries(v)){
        const p=r.properties&&Object.hasOwn(r.properties,k)?r.properties[k]:r.additionalProperties;
        if(p===false)fail('unknown '+k);
        else if(p&&p!==true)visit(x,p,path+'.'+k);
      }
    }else if(r.type==='array'){
      if(!Array.isArray(v)){fail('array');return}
      if(v.length<(r.minItems??0))fail('too few');
      if(r.items)v.forEach((x,i)=>visit(x,r.items!,path+'['+i+']'));
    }else if(r.type==='string'){
      if(typeof v!=='string'||v.length<(r.minLength??0)||r.pattern&&!new RegExp(r.pattern,'u').test(v))fail('string');
    }else if(r.type==='number'||r.type==='integer'){
      if(typeof v!=='number'||!Number.isFinite(v)||r.type==='integer'&&!Number.isSafeInteger(v)||
         v<(r.minimum??-Infinity)||v>(r.maximum??Infinity)||v<=(r.exclusiveMinimum??-Infinity))fail('number');
    }
  }
  visit(value,schema,'$');return errors;
}
export const distinct=(a:string[])=>new Set(a.map(norm)).size===a.length;
export function semantic(c:Config){
  const errors:string[]=[];
  const test=(ok:unknown,msg:string)=>{if(!ok)errors.push(msg)};
  const {economy:e,quiz:q,mastery:m,prestige:p,bonuses:b,template:t}=c;
  const ordered=(a:number[])=>a.every((x,i)=>i===0||x>a[i-1]);
  const {survey:s,camp,garden,nursery:n,lab:l,museum:u}=t.industries;
  const gens=s.generators,ms=s.milestones.map(x=>x.units);
  test(e.maxUnitsPerRow<=10000&&e.previousRowManagedUnits<=e.maxUnitsPerRow,'Row cap/gate');
  test(e.priceGrowth<=10&&/^\d+(\.\d{1,6})?$/.test(String(e.priceGrowth)),'Decimal growth');
  test(gens.map(x=>x.id).join()==='G1,G2,G3,G4,G5'&&gens[0].managerPD===0,'Bootstrap');
  test(gens.every(x=>x.cycleRP%x.cycleSec===0),'Whole row rate');
  test(ordered(ms)&&ms.at(-1)===e.maxUnitsPerRow,'Milestones');
  test(e.offline.reservoirSec<=e.baseOfflineSec&&camp.offlineCapSec>=e.baseOfflineSec&&camp.managedG5CapSec>=camp.offlineCapSec&&e.offline.rpCapSec>=86400,'Storage');
  test(e.offline.tailBps*3>=10000,'Production ratio above 3');
  test(Number.isInteger(2*garden.rowMultiplier)&&Number.isInteger(b.focus.multiplier),'Multipliers');
  test([camp,garden].every(x=>x.firstSiteRequires==='G3'&&x.secondSiteRequires==='G4'),'Pair gates');
  test(n.requiresManager==='G4'&&[...n.requiresAnySite].sort().join()==='camp,garden'&&n.maxTargetUnitsBeforeHatch<e.maxUnitsPerRow,'Nursery');
  test(l.requiresManager==='G5'&&[...l.requiresSites].sort().join()==='camp,garden,nursery'&&u.requiresSite==='lab','Sites');
  test(t.pagePD.length===gens.length&&ordered(t.pagePD),'Budget');
  test(s.clock.steadySec>=s.managedSecondsPerPD,'Clock');
  test(distinct(c.regions.map(x=>x.id)),'Region IDs');
  const active=q.courses.find(x=>x.id===q.activeCourse);
  for(const r of c.regions){
    test(!['constructor','__proto__','prototype'].includes(r.id)&&r.label.trim()&&r.volume.trim(),'Region name');
    test(r.startRP>=gens[0].baseRP*r.costScale,'Opening cost');
    test([r.goals,r.stretch,r.pages,r.rows].every(x=>x.length===gens.length)&&distinct(r.pages)&&distinct(r.rows),'Region shape');
    test(r.goals.every((v,i)=>v<r.stretch[i]&&r.stretch[i]<=e.maxUnitsPerRow),'Region goals');
    test(r.dex.length>=q.choiceCount&&distinct(r.dex)&&r.dex.every(id=>active?.items.some(a=>a.id===id)),'Dex membership');
    test([...gens.map(g=>g.baseRP*r.costScale),...gens.map(g=>g.cycleRP*r.yieldScale),
      ...sites.map(k=>t.industries[k].priceRP*r.costScale)].every(Number.isSafeInteger),'Unsafe region scaling');
    const earned=r.goals.reduce((a,v)=>a+s.orders.pageThresholdPD+s.milestones.filter(m=>m.units<=v).reduce((h,m)=>h+m.awardPD,0),e.startPD);
    test(earned>=gens.reduce((a,g)=>a+g.managerPD,0)+camp.pricePD+garden.pricePD+n.pricePD+l.pricePD,'Lab funding');
  }
  const tiers=c.bonusTiers;
  test(tiers.map(x=>x.requires).join()==='lab,museum','Tier order');
  test([b.debrief.restoreSec,...tiers.map(x=>x.restoreSec)].join()==='7200,14400,28800','Debrief coverage');
  test([b.debrief.answers,...tiers.map(x=>x.answers)].every(x=>[4,8,12,16].includes(x))&&b.debrief.minimumAwaySec===60,'Debrief requirements');
  test(b.focus.cooldownSec>=4*b.focus.durationSec&&b.dataCache.dailyLimit>0,'Bonus pacing');
  test(ordered([b.focus.durationSec,...tiers.map(x=>x.focusSec)])&&tiers.every(t=>t.focusSec<=b.focus.cooldownSec)&&b.hatchAssist.maxUsesPerHatch===1,'Focus/assist');
  test(q.dayBoundary==='Asia/Tokyo'&&q.roundSize===3&&q.choiceCount===4,'Session rules');
  test(q.initialNames>=q.roundSize&&c.regions.every(r=>q.initialNames<=r.dex.length),'Starting names must fit each regional roster');
  const delays=q.review.delayAfterSuccessSec;
  test(ordered(delays)&&q.review.retrySec<delays[0]&&q.review.dropStages<=delays.length,'Review timing');
  test(ordered([m.knownStage,m.masteredStage,m.goldStage])&&m.goldStage<=delays.length&&m.knownStage>=2&&m.fullDexBps<=10000,'Ranks');
  test(p.permitSec>=p.floorSec&&p.lessPerMasteredSec>0,'Permit bounds');
  test(distinct(p.grantOptions.map(x=>x.id))&&p.grantOptions.every(o=>[o.rpBps,o.offlineBps,o.discountBps].filter(Boolean).length===1),'Grants');
  test(p.grantOptions.reduce((a,x)=>a+(x.discountBps??0),0)<10000&&p.grantOptions.reduce((a,x)=>a+(x.offlineBps??0),e.offline.tailBps)<=10000,'Grant limits');
  for(let i=0;i<c.regions.length-1;i++){
    const costs=p.grantOptions.map(x=>x.costGP+i*x.stepGP),award=p.baseGP+i*p.awardStepGP;
    test(Math.max(...costs)<=award&&costs.reduce((a,b)=>a+b,0)>award+Math.floor(gens.length/p.stretchRowsPerGP),'Grant choice');
  }
  test(distinct(q.courses.map(x=>x.id))&&q.courses.some(x=>x.id===q.activeCourse),'Course IDs/active course');
  for(const course of q.courses){
    const items=course.items;
    test(distinct(course.rotation)&&course.rotation.length===3,'Three unique directions');
    test(items.length>=Math.max(q.choiceCount,q.roundSize),'Too few choices');
    for(const key of ['id','meaning','kana'] as const)test(distinct(items.map(i=>i[key])),course.id+' duplicate '+key);
    for(const i of items){
      test(i.hint.trim()&&i.meaning.trim(),i.id+' blank strings');
      if(course.id==='jpNames'){
        test(/^dex[0-9]{4,}$/.test(i.id)&&/^[ァ-ヺー・♀♂０-９0-9]+$/.test(i.kana),i.id+' species format');
        try{test(reading(i.kana)===i.romaji,i.id+' reading')}catch{errors.push(i.id+' unsupported kana')}
      }
      if(i.origin){
        const o=i.origin;
        test(o.note.trim()?o.source.startsWith('https://bulbapedia.bulbagarden.net/wiki/')&&o.source.endsWith('#Name_origin'):
          !o.source&&!o.parts.length,i.id+' incomplete origin');
      }
      const forms=[i.romaji,...i.aliases].map(norm),plain=ascii(i.romaji);
      test(distinct(forms)&&forms.includes(plain)&&forms.every(x=>x.length&&ascii(x)===plain),i.id+' aliases/length');
    }
  }
  return errors;
}
export function validate(v:unknown):asserts v is Config{
  const errs=shape(v);
  if(!errs.length)errs.push(...semantic(v as Config));
  if(errs.length)throw Error(errs.join('\n'));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const c:unknown=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):config();
  validate(c);console.log('Config OK · '+c.regions.length+' regions · '+c.quiz.courses[0].items.length+' items');
}
