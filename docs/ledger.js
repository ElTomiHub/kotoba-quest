const fixture=[{"sec":30,"action":"G1 → 2","values":[15,12,3,2,0]},{"sec":45,"action":"G1 → 4","values":[30,30,3,4,0]},{"sec":50,"action":"G1 → 5 · first milestone","values":[20,18,5,10,2]},{"sec":65,"action":"G1 → 10 · G2 opens","values":[150,139,16,40,5]},{"sec":80,"action":"G2 → 1 + hire","values":[600,450,166,45,4]},{"sec":95,"action":"G1 → 15","values":[675,275,566,65,4]},{"sec":110,"action":"G1 → 20","values":[975,551,990,85,4]},{"sec":125,"action":"G1 → 25","values":[1275,1106,1159,205,9]},{"sec":135,"action":"G2 → 5","values":[2050,1724,1485,250,11]},{"sec":155,"action":"G2 → 10 · G3 opens","values":[5000,4071,2414,400,14]},{"sec":180,"action":"G3 → 1 + hire · offer study","values":[10000,9000,3414,440,11]},{"sec":210,"action":"G1 → 35","values":[13200,6689,9925,520,12]},{"sec":240,"action":"G1 → 40","values":[15600,8982,16543,560,12]},{"sec":285,"action":"G3 → 5","values":[25200,34456,7287,920,14]},{"sec":330,"action":"G1 → 45","values":[41400,18062,30625,960,14]},{"sec":375,"action":"G1 → 50","values":[43200,36329,37496,1800,23]},{"sec":390,"action":"Open Camp · 8 h cap","values":[27000,30000,34496,1900,15]},{"sec":425,"action":"G2 → 15","values":[66500,8185,92811,2000,15]},{"sec":465,"action":"G2 → 25","values":[80000,49569,123242,2700,20]},{"sec":500,"action":"G3 → 10 · G4 opens","values":[94500,81372,136370,3900,23]},{"sec":545,"action":"G4 → 1 + hire","values":[175500,180000,131870,4200,17]},{"sec":590,"action":"Open Garden · focus G3","values":[189000,30000,290870,5100,10]},{"sec":660,"action":"G3 → 15","values":[357000,163663,484207,6300,10]},{"sec":720,"action":"G3 → 20","values":[378000,329181,533026,7500,10]},{"sec":805,"action":"G3 → 25","values":[637500,662100,508426,14700,16]},{"sec":900,"action":"G4 → 5","values":[1396500,689086,1215840,17400,18]},{"sec":1000,"action":"Open Nursery · start hatch","values":[1740000,1000000,1955840,18150,7]},{"sec":1120,"action":"G4 → 10 · G5 opens","values":[2178000,1627363,2506477,27150,11]},{"sec":1275,"action":"G5 → 1 + hire · close app","values":[4208250,3000000,3714727,29550,2]},{"sec":1575,"action":"Return · G5 → 5","values":[8865000,11484763,1094964,51150,5]},{"sec":1680,"action":"G4 → 15","values":[5370750,3273205,3192509,57150,6]},{"sec":1800,"action":"Read summary · keep saving","values":[6858000,0,10050509,57150,6]}];
import {Station,B,UNIT,requireOk,           } from './engine.js';
export const rows=fixture.map(row=>({...row,values:row.values.map(v=>B(v))}));
                                                                     
export function ledger(cfg       ,route      ='plain',check=true,frames             ){
  const s=new Station(cfg);
  const study=route==='study'||route==='airships'||route==='currentStudy';
  const eq=(a       ,b       ,label       )=>{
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
function sumTo(sec       ){
  const full=rows.filter(r=>r.sec<=sec),last=full.at(-1) ;
  return 15n+full.reduce((t,r)=>t+r.values[0],0n)+B(sec-last.sec)*last.values[3];
}
