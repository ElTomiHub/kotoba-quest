import {config,Station} from './engine.ts';
import {run} from './simulate.ts';
import {writeFileSync} from 'node:fs';

// The control keeps the exact course rotation but isolates the second multiplier.
const c=config();
const rows=c.regions.flatMap((r,region)=>[false,true].flatMap(oneRound=>
  ['names','mixed-control','mixed'].map(course=>{
    const result=run(c,'twice','debrief',{initial:new Station(c,{region}),oneRound,
      mixed:course!=='names',omitCardBonus:course==='mixed-control'});
    const {days,finishSec,kpEarned,quizMinPerDay,questionCount,mastered,masteryBps,cardMastered=0,combined=masteryBps}=result;
    return {region:r.label,policy:oneRound?'threeQuestions':'recover',course,days,finishSec,
      kpEarned,quizMinPerDay,questionCount,mastered,cardMastered,masteryBps,combinedBps:combined};
  })));
console.table(rows);
if(process.argv.includes('--write'))writeFileSync(new URL('../reports/courses.csv',import.meta.url),
 [Object.keys(rows[0]).join(','),...rows.map(row=>Object.values(row).join(','))].join('\n')+'\n');
