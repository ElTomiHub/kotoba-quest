import fixture from '../reference/rows.json' with {type:'json'};
import {Station,B,UNIT,requireOk,type Config} from './engine.ts';
export const rows=fixture.map(row=>({...row,values:row.values.map(v=>B(v))}));
export type Route='plain'|'study'|'airships'|'garden'|'currentStudy';
export function ledger(cfg:Config,route:Route='plain',check=true,frames?:typeof rows){
  const s=new Station(cfg);
  const study=route==='study'||route==='airships'||route==='currentStudy';
  const eq=(a:bigint,b:bigint,label:string)=>{
    if(check)requireOk(a===b,route+' '+s.now/1000+'s '+label+' expected '+b+' got '+a);
  };
  s.buy(0);
  for(let j=1;j<=3;j++){
    s.launch(0);s.settle(j*5000);eq(s.raw,5n*B(j)*UNIT,'manual');
  }
  s.hire(0);eq(s.raw,0n,'hire');eq(s.rate,UNIT,'rate');
  requireOk(rows.length===32,'Ledger input drift');
  for(const {sec,action,values:v} of rows){
    const prior=s.lifetime,paid=s.spent;
    if(study && sec===545){
      s.settle(510000);eq(s.lifetime,432400n*UNIT+sumTo(510)*UNIT,'Focus lift');
    }
    if(study && sec===900){s.settle(845000);s.kp+=4n}
    s.settle(sec*1000,sec===1575);
    // Archived regression only. There is no offer or action for this in live play.
    if(study&&sec===1575&&route!=='currentStudy'){
      requireOk(s.kp>=4n,'Historical KP');s.kp-=4n;s.gain(s.automated*300n);
    }
    const match=/G(\d) → (\d+)/.exec(action);
    if(match){
      const i=Number(match[1])-1;
      s.buy(i,Number(match[2])-s.count[i]);
      if(action.includes('hire'))s.hire(i);
    }else if(sec===390||sec===590){
      const garden=(sec===590)!==(route==='garden');
      s.open(garden?'garden':'camp');if(garden)s.target(2);
    }else if(sec===1000)s.open('nursery');
    else requireOk(sec===1800,'Unknown instruction '+action);
    if(study&&sec===210){s.kp+=4n;s.redeem('focus')}
    if(route==='airships'&&sec===1575)s.buy(4,2);
    if(route==='plain'){
      frames?.push({sec,action,values:[(s.lifetime-prior)/UNIT,s.spent-paid,s.rp,s.rate/UNIT,s.pd]});
      [s.lifetime-prior,s.spent-paid,s.raw,s.rate,s.pd].forEach((actual,i)=>
        eq(actual,v[i]*([0,2,3].includes(i)?UNIT:1n),['gain','spent','wallet','rate','PD'][i]));
    }
  }
  eq(s.pd,6n,'PD');eq(s.kp,route==='currentStudy'?5n:study?1n:0n,'KP');eq(B(s.hatchLeft),2800000n,'hatch ms');
  if(route!=='garden'){
    eq(s.raw,({plain:10050509n,study:19347909n,airships:12859072n,currentStudy:10482909n})[route]*UNIT,'closing RP');
    eq(s.rate,(route==='airships'?66750n:57150n)*UNIT,'closing rate');
  }
  return s;
}
// Independent sum of complete gain rows through 08:20 plus ten seconds at that recorded rate.
function sumTo(sec:number){
  const full=rows.filter(r=>r.sec<=sec),last=full.at(-1)!;
  return 15n+full.reduce((t,r)=>t+r.values[0],0n)+B(sec-last.sec)*last.values[3];
}
