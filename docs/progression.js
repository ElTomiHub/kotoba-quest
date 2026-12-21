import {B,requireOk,Station,           } from './engine.js';
                  
                                                                              
                                            
  
export const labels=['Seen','Known','Mastered','Gold']         ;
export function preview(course       ,item       ,now       )     {
  return {course,item,stage:0,mode:0,due:now,wins:[],rank:0,dates:[now]};
}
// Ranks record achievements. This live meter can also fall after Mastered or Gold.
export function masteryPercent(w     ){
  const directions=w.course==='jpTCG'?4:3;
  return w.rank>=2?(w.recall??4)*25:Math.round(100*Math.min(directions-1,w.stage,w.wins.length)/directions);
}
export function reviewRecall(w     ,clean        ){
  if(w.rank<2)return;
  const next=Math.max(0,Math.min(4,(w.recall??4)+(clean?1:-1)));
  if(next===4)delete w.recall;
  else w.recall=next;
}
// The caller commits only the first result of a scheduled, unique prompt.
// An assisted first try is a miss. Never call this from practice or a correction.
export function score(c       ,w     ,now       ,clean        ){
  requireOk(now>=w.due,'Not due');
  const course=c.quiz.courses.find(q=>q.id===w.course);
  requireOk(course?.items.some(x=>x.id===w.item),'Unknown word');
  const rev=c.quiz.review,m=c.mastery;
  reviewRecall(w,clean);
  if(!clean){
    w.stage=Math.max(0,w.stage-rev.dropStages);w.due=now+rev.retrySec;return;
  }
  if(!w.wins.includes(w.mode))w.wins.push(w.mode);
  w.stage=Math.min(rev.delayAfterSuccessSec.length,w.stage+1);
  w.mode=(w.mode+1)%course.rotation.length;w.due=now+rev.delayAfterSuccessSec[w.stage-1];
  const both=w.wins.length>=2,all=w.wins.length===course.rotation.length;
  const newRank=all&&w.stage>=m.goldStage?3:all&&w.stage>=m.masteredStage?2:both&&w.stage>=m.knownStage?1:0;
  if(newRank>w.rank){while(w.dates.length<=newRank)w.dates.push(now);w.rank=newRank}
}
export function achievements(c       ,words       ,region=0,partner        ){
  const dex=new Set(c.regions[region].dex),ids=new Set        ();
  let mastered=0,gold=0,active=false;
  for(const w of words){
    if(w.course!==c.quiz.activeCourse||!dex.has(w.item))continue;
    requireOk(!ids.has(w.item),'Duplicate word');ids.add(w.item);
    if(w.rank>=2){mastered++;if(w.rank===3)gold++;if(w.item===partner)active=true}
  }
  requireOk(!partner||active,'Partner locked');
  return {mastered,gold,studyBps:Math.floor(c.mastery.fullDexBps*mastered/dex.size)};
}
export function permit(c       ,boundAt       ,now       ,words       ,region=0){
  const p=c.prestige,{mastered,gold}=achievements(c,words,region);
  const duration=Math.max(p.floorSec,p.permitSec-mastered*p.lessPerMasteredSec-gold*p.lessPerGoldSec);
  return Math.max(0,duration-Math.max(0,now-boundAt));
}
                                                                                                                             
export const book=()           =>({gp:0n,binds:{},grants:{},index:0});
export function bind(s        ,a           ,now       ){
  const id=s.cfg.regions[a.index].id;
  requireOk(s.bound&&s.meta.region===a.index,'Incomplete atlas or stale station');
  if(a.binds[id])return 0n;
  const p=s.cfg.prestige;
  const count=s.count.filter((n,i)=>n>=s.survey.orders.stretchUnits[i]).length;
  const award=B(p.baseGP+a.index*p.awardStepGP+Math.floor(count/p.stretchRowsPerGP));
  a.binds[id]={at:now,award};a.gp+=award;return award;
}
export function grantMenu(c       ,destinationIndex       ){
  requireOk(destinationIndex>0&&c.regions[destinationIndex],'Invalid destination');
  return c.prestige.grantOptions.map(o=>({...o,price:o.costGP+o.stepGP*(destinationIndex-1)}));
}
export function depart(s        ,a           ,now       ,words       ,grants         ){
  const c=s.cfg,i=a.index,nextIndex=i+1,r=c.regions[nextIndex],b=a.binds[c.regions[i].id];
  requireOk(s.bound&&s.meta.region===i&&b&&r&&!a.grants[r.id],'No next region');
  requireOk(permit(c,b.at,now,words,i)===0,'Permit pending');
  const stats=achievements(c,words,nextIndex);
  requireOk(new Set(grants).size===grants.length,'Duplicate grant');
  let total=0n,grantBps=0,discountBps=0,solarBps=0;
  const menu=grantMenu(c,nextIndex);
  for(const id of grants){
    const option=menu.find(x=>x.id===id);
    requireOk(option,'Unknown grant');total+=B(option.price);
    grantBps+=option.rpBps??0;discountBps+=option.discountBps??0;solarBps+=option.offlineBps??0;
  }
  requireOk(total<=a.gp,'Grant budget');
  const next=new Station(c,{region:nextIndex,studyBps:stats.studyBps,grantBps,discountBps,solarBps});
  next.kp=s.kp;
  a.gp-=total;a.grants[r.id]=[...grants];a.index=nextIndex;
  return next;
}
