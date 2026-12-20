import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {config,requireOk} from './engine.ts';
import {profiles,run,type Profile} from './simulate.ts';

export function personalSweep(){
  const before=JSON.parse(readFileSync(new URL('../reference/previous-35.json',import.meta.url),'utf8'));
  const c=config();
  requireOk(c.economy.offline.tailBps===3500,'Expected 35%');
  return ['recover','threeQuestions'].flatMap(policy=>(Object.keys(profiles) as Profile[]).map(profile=>{
    const previous=before.find((x:any)=>x.profile===profile&&x.plan==='debrief');
    const x=run(c,profile,'debrief',{oneRound:policy==='threeQuestions'});
    const delta=100*(x.finishSec-previous.finishSec)/previous.finishSec;
    return {policy,profile,tailPct:x.tailPct,previousDays:previous.days,days:x.days,finishSec:x.finishSec,
      changePct:+delta.toFixed(3),flag:Math.abs(delta)>10?'YES':'no',kpEarned:x.kpEarned,
      cachePD:Number(x.cache),quizMinPerDay:x.quizMinPerDay,answers:x.questionCount,debriefAnswers:x.recoveries,
      practiceAnswers:x.practiceAnswers,completePools:x.claims,cacheUses:x.cacheUses,focusUses:x.focusUses,kpSpent:x.kpSpent,
      kpLeft:String(x.kpLeft),visits:x.visits,attentionMin:x.attentionMin};
  }));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const rows=personalSweep();
 console.table(rows.map(({policy,profile,days,changePct,flag,kpEarned,cachePD,quizMinPerDay,cacheUses,focusUses,practiceAnswers})=>
   ({policy,profile,days,changePct,flag,kpEarned,cachePD,quizMinPerDay,cacheUses,focusUses,practiceAnswers})));
 if(process.argv.includes('--write'))writeFileSync('reports/personal-35.csv',[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(row=>row.join(',')).join('\n')+'\n');
}
