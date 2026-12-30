import {B,UNIT,requireOk,            } from './engine.js';
import {income,maxBerries,          } from './trail.js';
// Everything KP can buy. A boost is never on a hard cooldown. Each purchase raises
// its price, and the price steps back down with time.
                                                                          
export const boosts                                                                        ={
  incense:{title:'Lucky incense',base:6,dropSec:7200,icon:'star'},
  basket:{title:'Berry basket',base:4,dropSec:3600,icon:'leaf'},
  focus:{title:'Focus',base:3,dropSec:2700,icon:'bolt'},
  supply:{title:'Supply drop',base:2,dropSec:1800,icon:'plus'},
  cache:{title:'Data cache',base:4,dropSec:14400,icon:'atlas'},
  hatch:{title:'Hatch assist',base:3,dropSec:3600,icon:'time'}};
export const boostKinds=Object.keys(boosts)               ;
                                                                 
const MAX_STEP=9;
// Whole steps used up, and seconds until the next step down.
export function step(t      ,k          ,sec       ){
  const u=t.boosts[k];if(!u)return {n:0,at:sec,drop:0};
  const period=boosts[k].dropSec,passed=Math.max(0,Math.floor((sec-u.at)/period)),n=Math.max(0,u.n-passed);
  return n?{n,at:u.at+passed*period,drop:period-Math.max(0,sec-u.at)%period}:{n:0,at:sec,drop:0};
}
export const price=(t      ,k          ,sec       )=>boosts[k].base*2**step(t,k,sec).n;
const strength=(s        )=>s.opened.has('museum')?3:s.opened.has('lab')?2:1;
export const effect={
  focus:(s        )=>s.tier?.focusSec??s.cfg.bonuses.focus.durationSec,
  supply:(s        )=>300*strength(s),
  cache:(s        )=>s.tier?.cachePD??s.cfg.bonuses.dataCache.awardPD,
  hatch:(s        )=>s.tier?.hatchSec??s.cfg.bonuses.hatchAssist.reduceSec};
export function describe(s        ,k          ,short                   ){
  const min=(sec       )=>Math.round(sec/60)+' min';
  return {incense:'Rare Pokémon are 3 times as likely for your next walk',basket:'Fill your bag with berries',
    focus:'Double station income for '+min(effect.focus(s)),supply:'+'+short(s.automated*B(effect.supply(s))/UNIT)+' RP now',
    cache:'+'+effect.cache(s)+' PD now',hatch:'Hatch '+min(effect.hatch(s))+' sooner'}[k];
}
// The reason comes back as words, so a closed button can always explain itself.
export function blocked(s        ,t      ,k          )       {
  if(k==='incense')return t.lure?'Lit for your next walk':'';
  if(k==='basket')return t.berries>=maxBerries(t)?'Your bag is full':'';
  if(k==='focus'||k==='supply')return s.automated>0n?'':'Hire a manager at the Station first';
  if(k==='hatch')return !s.opened.has('nursery')?'Build the Nursery in the Atlas first':s.finishedHatch?'Every hatch is complete':s.hatchLeft<=0?'A hatch is ready to claim in the Atlas':'';
  return '';
}
export function buyBoost(s        ,t      ,k          ,sec       ){
  requireOk(Object.hasOwn(boosts,k),'Unknown boost');
  const why=blocked(s,t,k);requireOk(!why,why);
  const cost=B(price(t,k,sec));requireOk(s.kp>=cost,'Catch more Pokémon to earn KP');
  const now=step(t,k,sec);t.boosts[k]={n:Math.min(MAX_STEP,now.n+1),at:now.at};s.kp-=cost;
  if(k==='incense')t.lure=true;
  else if(k==='basket')t.berries=maxBerries(t);
  else if(k==='focus')s.focusUntil=Math.max(s.now,s.focusUntil)+effect.focus(s)*1000;
  else if(k==='supply')s.gain(s.automated*B(effect.supply(s)));
  else if(k==='cache')s.grant('cache',effect.cache(s));
  else s.hatchLeft=Math.max(0,s.hatchLeft-effect.hatch(s)*1000);
}
// Lasting upgrades. Their effects are read by the Trail and gym rules.
                                                            
export const upgrades                                                                            ={
  charm:{title:'Shiny charm',costs:[40,80,160,320],text:['1 in 60 shiny','1 in 52 shiny','1 in 45 shiny','1 in 38 shiny','1 in 32 shiny'],icon:'star'},
  jar:{title:'Candy jar',costs:[30,75,150],text:['No extra candy','+1 candy per catch','+2 candy per catch','+3 candy per catch'],icon:'plus'},
  coach:{title:'Battle coach',costs:[30,60,120,240],text:['No extra power','+2 power','+4 power','+6 power','+8 power'],icon:'gym'},
  kit:{title:'Field kit',costs:[20,40,80,160,320],text:['Normal Trail RP','+20% Trail RP','+40% Trail RP','+60% Trail RP','+80% Trail RP','+100% Trail RP'],icon:'leaf'},
  pouch:{title:'Berry pouch',costs:[25,50,100],text:['Carry 3 berries','Carry 4 berries','Carry 5 berries','Carry 6 berries'],icon:'atlas'}};
export const upgradeKinds=Object.keys(upgrades)                 ;
export function buyUpgrade(s        ,t      ,k            ){
  requireOk(Object.hasOwn(upgrades,k),'Unknown upgrade');
  const level=t.lab[k]??0,cost=upgrades[k].costs[level];
  requireOk(cost,'Already at the top level');requireOk(s.kp>=B(cost),'Catch more Pokémon to earn KP');
  s.kp-=B(cost);t.lab[k]=level+1;
}
// Dex rewards for filling a region. Two of them make the next wild Pokémon shiny.
export const prizes=[{share:.15,kp:10},{share:.3,kp:15},{share:.5,kp:25,shiny:true},{share:.7,kp:40},{share:.85,kp:60},{share:1,kp:120,shiny:true}];
export const prizeNeed=(size       ,i       )=>Math.ceil(size*prizes[i].share);
export const prizeKey=(region       ,i       )=>region+'-'+i;
export const nextPrize=(t      ,region       )=>prizes.findIndex((_,i)=>!t.prizes.includes(prizeKey(region,i)));
export function claimPrize(s        ,t      ,region       ,size       ,count       ){
  const i=nextPrize(t,region);requireOk(i>=0&&count>=prizeNeed(size,i),'Catch more Pokémon first');
  t.prizes.push(prizeKey(region,i));s.kp+=B(prizes[i].kp);
  if(prizes[i].shiny)t.sparkle=true;
  const rp=income(s,600);s.gain(rp);return {...prizes[i],rp};
}
