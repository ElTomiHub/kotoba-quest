import {B,sites,                      } from './engine.js';
import {permit,                         } from './progression.js';
// The one next thing worth doing at the station, with live progress.
                                                        
export const siteNames                    ={camp:'Ranger Camp',garden:'Berry Garden',nursery:'Nursery',lab:'Fossil Lab',museum:'Field Museum'};
const ratio=(have       ,need       )=>need<=0n?1:Math.min(1,Number(have*1000n/need)/1000);
export function goal(s        ,fmt                   ,atlas            ,now=0,words       =[])     {
  const g=s.survey.generators,start=s.count[0];
  if(!start)return {title:'Start your first survey',text:'The notebook pays '+g[0].cycleRP+' RP every five seconds.',part:0};
  const pay=(title       ,rp       ,pd=0)                   =>({title,cost:rp,part:Math.min(ratio(s.rp,rp),pd?ratio(s.pd,B(pd)):1),
    text:fmt(s.rp<rp?s.rp:rp)+' / '+fmt(rp)+' RP'+(pd?' · '+fmt(s.pd<B(pd)?s.pd:B(pd))+' / '+pd+' PD':'')});
  const options                       =[];
  const need=s.cfg.economy.previousRowManagedUnits;
  for(let i=0;i<g.length;i++){
    if(!s.count[i]){
      const have=s.count[i-1];
      if(have<need)options.push({title:'Reach '+need+' × '+g[i-1].label,text:have+' / '+need+' to unlock the '+g[i].label.toLowerCase(),part:have/need,cost:s.cost(i-1,need-have)});
      else options.push(pay('Buy your first '+g[i].label.toLowerCase(),s.cost(i,1)));
      break;
    }
    if(!s.managed[i]){options.push(pay('Hire a manager for the '+g[i].label.toLowerCase(),B(g[i].managerRP),g[i].managerPD));break}
  }
  for(const k of sites)if(s.ready(k))options.push(pay('Build the '+siteNames[k],B(s.ind[k].priceRP),s.ind[k].pricePD));
  if(options.length){
    const {cost,...best}=options.reduce((a,b)=>b.cost<a.cost?b:a);return best;
  }
  if(!s.opened.has('museum')){
    const goal=s.ind.museum.requiresG5Units;
    return {title:'Reach '+goal+' × '+g[4].label,text:s.count[4]+' / '+goal+' to open the Field Museum',part:s.count[4]/goal};
  }
  const pages=s.cfg.regions[s.meta.region].pages;
  const open=pages.map((p,i)=>({p,i,units:Math.min(1,s.count[i]/s.goals[i]),pd:ratio(s.pd,B(s.ind.museum.pagePD[i]))})).filter(x=>!s.pages.has(x.i))
    .sort((a,b)=>Math.min(b.units,b.pd)-Math.min(a.units,a.pd))[0];
  if(open){
    const short=open.units<1;
    return {title:'File the '+open.p+' page',part:Math.min(open.units,open.pd),
      text:short?s.count[open.i]+' / '+s.goals[open.i]+' × '+g[open.i].label:fmt(s.pd)+' / '+s.ind.museum.pagePD[open.i]+' PD'};
  }
  const bind=atlas?.binds[s.cfg.regions[s.meta.region].id],next=s.cfg.regions[s.meta.region+1];
  if(!next)return {title:'Every habitat page is filed',text:'Keep walking the Trail to complete your Dex.',part:1};
  if(!bind)return {title:'Bind your finished volume',text:'Open the Atlas to start your travel permit.',part:1};
  const left=permit(s.cfg,bind.at,now,words,s.meta.region);
  return left?{title:'Travel permit for '+next.label,text:'Ready in '+Math.ceil(left/3600)+' h. Mastered names shorten the wait.',part:1-left/s.cfg.prestige.permitSec}:
    {title:'Depart for '+next.label,text:'Your permit is ready in the Atlas.',part:1};
}
