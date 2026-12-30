import {B,requireOk,tokyoDay,            } from './engine.js';
// Three small goals wait for as long as you need. A new set comes on a later day.
                                                                           
                                                                 
                                           
const choices                      =[['catch',[12,18]],['read',[20,30]],['combo',[4,6]],['meet',[3,5]],['walk',[2,3]],['great',[6,10]],['battle',[1]]];
export const kinds=choices.map(x=>x[0]);
export const goalText=(g     )=>({catch:'Catch '+g.need+' Pokémon',read:'Read '+g.need+' names',combo:'Reach a combo of '+g.need,meet:'Meet '+g.need+' new Pokémon',
  walk:'Finish '+g.need+' walks',great:'Make '+g.need+' great catches',battle:'Win a gym battle'})[g.k];
export function freshGoals(sec       ,left       ,canBattle        ,rand=Math.random)      {
  const pool=choices.filter(([k])=>(k!=='meet'||left>=5)&&(k!=='battle'||canBattle)),list       =[];
  while(list.length<3){
    const [[k,needs]]=pool.splice(Math.floor(rand()*pool.length),1);
    list.push({k,need:needs[Math.floor(rand()*needs.length)],have:0});
  }
  return {day:tokyoDay(sec),list};
}
export function bump(goals                ,k         ,value=1){
  for(const g of goals?.list??[])if(g.k===k&&!g.done)g.have=Math.min(g.need,k==='combo'?Math.max(g.have,value):g.have+value);
}
export const claimable=(goals       )=>goals?.list.filter(g=>!g.done&&g.have>=g.need).length??0;
export const allDone=(goals       )=>!!goals&&goals.list.every(g=>g.done);
export function claim(s        ,goals      ,i       ,pay       ){
  const g=goals.list[i];requireOk(g&&!g.done&&g.have>=g.need,'Goal not finished');
  g.done=true;const last=allDone(goals),kp=last?5:2;
  s.gain(pay*(last?2n:1n));s.kp+=B(kp);return {rp:pay*(last?2n:1n),kp,last};
}
