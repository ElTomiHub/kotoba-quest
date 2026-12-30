import {UNIT,type Station} from './engine.ts';
import {type Item} from './study.ts';
import {poke} from './marks.ts';
import {TRACK,caughtIn,rarities,type Trail} from './trail.ts';
import {colorOf,hearts,parent,rarityOf,readyToEvolve} from './bond.ts';
import {growth} from './gymview.ts';
import {grass,heartRow,pill,plain,type Tools} from './parts.ts';
import {nextPrize,prizeNeed,prizes} from './lab.ts';
export type Filter='all'|'caught'|'missing'|'grow'|'shiny';
export function dexList(t:Trail,dex:string[],filter:Filter){
  const grow=new Set(readyToEvolve(t,dex).map(e=>e.from));
  return dex.filter(id=>filter==='all'||(filter==='caught'?t.caught[id]:filter==='missing'?!t.caught[id]:filter==='grow'?grow.has(id):t.shiny.includes(id)));
}
export function dexView(s:Station,t:Trail,dex:string[],filter:Filter,ui:Tools,find:(id:string)=>Item){
  const region=s.cfg.regions[s.meta.region],count=caughtIn(t,dex),i=nextPrize(t,region.id),need=i<0?0:prizeNeed(dex.length,i),grow=new Set(readyToEvolve(t,dex).map(e=>e.from));
  const chips:[Filter,string][]=[['all','All'],['caught','Caught'],['missing','Missing'],['grow','Can evolve'],['shiny','Shiny']];
  const list=dexList(t,dex,filter);
  return '<section class="dexHead"><div class="line"><div class="dexCount"><b>'+count+'</b> / '+dex.length+'<small>'+region.label+'</small></div><div class="grow">'+
    (i<0?'<b>Dex complete!</b><small>Every reward is yours.</small>':'<b>'+(count>=need?'Reward ready':'Next reward at '+need)+'</b><progress max="'+need+'" value="'+Math.min(count,need)+'"></progress><small>'+prizes[i].kp+' KP'+(prizes[i].shiny?' and a shiny on the Trail':'')+'</small>')+'</div>'+
    (i>=0&&count>=need?ui.btn('dexPrize','Claim',false,'claim'):'')+'</div></section>'+
    '<div class="chips" role="group" aria-label="Filter">'+chips.map(([k,name])=>ui.btn('filter-'+k,name+(k==='grow'&&grow.size?' · '+grow.size:k==='shiny'&&t.shiny.length?' · '+dexList(t,dex,'shiny').length:''),false,k===filter?'on':'')).join('')+'</div>'+
    (list.length?'<div class="monGrid">'+list.map(id=>{
      const got=!!t.caught[id],item=find(id);
      return ui.btn('mon-'+id,poke(item,{shiny:t.shiny.includes(id),moving:false,secret:!got,classes:'cell'})+'<b>'+(got?plain(item.meaning):'？？？')+'</b>'+(got?heartRow(hearts(t,id)):'<small>'+rarities[rarityOf(id)]+'</small>')+
        (t.track===id?'<span class="flag">Tracking</span>':grow.has(id)?'<span class="flag up">Evolve</span>':''),false,'mon'+(got?' got':'')+(t.shiny.includes(id)?' shiny':''));
    }).join('')+'</div>':'<p class="lead">'+(filter==='grow'?'Nobody is ready yet. Clean catches earn hearts and candy.':filter==='shiny'?'No shiny Pokémon here yet.':filter==='caught'?'Your first catch is waiting on the Trail.':'You caught every one!')+'</p>');
}
export function monSheet(t:Trail,dex:string[],id:string,list:string[],memory:string,origin:string,ui:Tools,find:(id:string)=>Item){
  const item=find(id),got=!!t.caught[id],shiny=t.shiny.includes(id),at=list.indexOf(id),from=parent(id),tint={black:'#8d93a8',blue:'#5aa6e6',brown:'#c79a62',gray:'#9fb0b8',green:'#66c18c',pink:'#f0a0b8',purple:'#a98be0',red:'#ee8066',white:'#c9d6e2',yellow:'#f1c84e'}[colorOf(id)];
  const nav='<div class="monNav">'+ui.btn('mon-'+(list[at-1]??id),'‹<span class="sr">Previous</span>',at<=0,'plain')+'<small>#'+id.slice(4)+' · '+rarities[rarityOf(id)]+'</small>'+ui.btn('mon-'+(list[at+1]??id),'›<span class="sr">Next</span>',at<0||at>=list.length-1,'plain')+'</div>';
  const stage='<div class="monStage meadow" style="--tint:'+tint+';--card2:color-mix(in srgb,'+tint+' 26%,var(--card))">'+(shiny?'<div class="badges">'+pill('✦ Shiny','shine')+'</div>':'')+poke(item,{shiny,secret:!got})+grass+'</div>';
  if(!got){
    const near=from&&dex.includes(from),pct=Math.round(TRACK[rarityOf(id)]*100);
    return nav+stage+'<div class="monName"><h1 class="name" lang="ja">？？？</h1><p>'+(near?t.caught[from]?'Evolves from '+plain(find(from).meaning)+', or appears on the Trail.':'It has an earlier form that lives here too.':'Lives on the Trail.')+'</p></div>'+
      ui.btn('track-'+id,t.track===id?'Stop tracking':'Track this Pokémon',false,'wide'+(t.track===id?' soft':''))+'<p class="fine">Tracking gives it a '+pct+'% chance to take each free meeting. You can track one at a time.</p>';
  }
  return nav+stage+'<div class="monName"><h1 class="name" lang="ja">'+item.kana+'</h1><div class="who"><b>'+plain(item.meaning)+' · '+item.romaji+'</b>'+ui.btn('speak-'+id,ui.icon('audio')+'<span class="sr">Play Japanese pronunciation</span>',false,'speaker')+'</div><p>Caught '+t.caught[id]+(t.caught[id]===1?' time':' times')+'</p></div>'+
    growth(t,item,dex,ui,find)+'<p class="memory">'+ui.icon('study')+memory+'</p>'+origin+(shiny?'':'<div class="huntShiny">'+ui.btn('track-'+id,t.track===id?'Stop tracking':'Track it for more candy or a shiny',false,'soft wide')+'</div>');
}
export const prizeText=(p:{kp:number,rp:bigint,shiny?:boolean},short:(n:bigint)=>string)=>'+'+p.kp+' KP · +'+short(p.rp/UNIT)+' RP'+(p.shiny?' · Your next wild Pokémon is shiny!':'');
