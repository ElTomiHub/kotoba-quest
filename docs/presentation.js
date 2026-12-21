import {begin,items,answer,readingShuffle,                                                        } from './study.js';
import {CARD_ID,cardModes} from './cards.js';
import {           } from './engine.js';

export const variants                      ={
  kanaToName:['name','chooseMark'],
  nameToKana:['english','mark','both'],
  kanaToRomaji:['reading','recall'],cloze:['gap','sentence']
};
const modes=['kanaToName','nameToKana','kanaToRomaji']          ;
                    
const choice=   (xs    ,rand    )=>xs[Math.floor(rand()*xs.length)];
function mix   (xs    ,rand    ){
  for(let j=xs.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[xs[j],xs[k]]=[xs[k],xs[j]]}
  return xs;
}
function distance(a       ,b       ){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+Number(a[i-1]!==b[j-1]));
    row=next;
  }
  return row[b.length];
}
const alike=(a       ,b       )=>1-distance(a,b)/Math.max(a.length,b.length);
export function similarity(a     ,b     ){
  const letters=(s       )=>s.toLowerCase().replace(/[^a-z]/g,'');
  return Math.max(alike(a.kana,b.kana),alike(a.romaji,b.romaji),alike(letters(a.meaning),letters(b.meaning)))+
    (a.kana[0]===b.kana[0]?.12:0)+(a.kana.at(-1)===b.kana.at(-1)?.1:0);
}
export function candidates(item     ,all       ,count       ,rand    =Math.random){
  const ranked=all.filter(x=>x.id!==item.id).map(x=>({x,score:similarity(item,x),tie:rand()}))
    .sort((a,b)=>b.score-a.score||a.tie-b.tie);
  return mix([item,...mix(ranked.slice(0,Math.max(count-1,6)),rand).slice(0,count-1).map(r=>r.x)],rand);
}
// The queue, preview, unlocks and timing all come from begin. Only the
// prompt for each already selected item changes. Keep the simulator reproducible.
export function openRound(c       ,n         ,sec       ,region       ,previous       ,practice      ,rand    =Math.random,extra       ,listening=false){
  if(previous==='type')previous='reading'; // Last layout saved before tap-only reading.
  const existing=n.pending;
  const r=begin(c,n,sec,region,practice,rand,extra);if(!r||r===existing)return r;
  const all=items(c,region),course=c.quiz.courses.find(x=>x.id===c.quiz.activeCourse) ;
  for(const p of r.questions){
    const w=n.words.find(x=>x.course===course.id&&x.item===p.id);
    const stage=w?.stage??0;
    const cards=course.id===CARD_ID;
    const eligible=(m     )=>{
      const opts=cards?({kanaToName:['meaning','definition'],nameToKana:['written','term'],kanaToRomaji:['kana','pronunciation'],cloze:variants.cloze})[m]:[...variants[m]];
      if(!cards&&listening&&!practice&&m!=='kanaToRomaji')opts.push(m==='kanaToName'?'listenMark':'listenKana');
      return opts.filter(v=>v!==previous&&(stage>=3||!['mark','recall'].includes(v)));
    };
    const pool=(practice?[practice]:cards?cardModes          :modes).filter(m=>eligible(m).length);
    // An early, fixed reading drill alternates full and spaced kana.
    const weighted=pool.flatMap(m=>Array      (w?.wins.includes(course.rotation.indexOf(m))?1:9).fill(m));
    const mode=weighted.length?choice(weighted,rand):'kanaToRomaji';
    const available=eligible(mode);
    previous=available.length?choice(available,rand):'spaced';
    p.variant=previous;p.mode=mode;
    const item=all.find(x=>x.id===p.id) ;
    const order=mode==='kanaToRomaji'?readingShuffle(p.id,sec):rand;
    p.choices=candidates(item,all,c.quiz.choiceCount,order).map(x=>answer(x,mode));
  }
  return r;
}
export function layout(p       ,stage       ){
  if(p.variant&&['listenMark','listenKana','meaning','definition','written','term','kana','pronunciation','gap','sentence'].includes(p.variant))return p.variant;
  if(p.variant==='spaced'&&p.mode==='kanaToRomaji')return 'spaced';
  if(!p.variant||!variants[p.mode].includes(p.variant)||stage<3&&['recall','mark'].includes(p.variant))
    return variants[p.mode][0];
  return p.variant;
}
                                                 
export function bank(known       ){
  const seen=new Map             ();
  for(const x of known)for(const p of x.origin.parts)seen.set(p.jp+'|'+p.reading+'|'+p.en,p);
  return [...seen.values()].sort((a,b)=>a.reading.localeCompare(b.reading,'ja'));
}
export function drill(parts       ,reverse        ,previous='',rand    =Math.random){
  const possible=parts.filter(p=>p.jp!==previous);if(!possible.length)return;
  const target=choice(possible,rand),options=[target];
  for(const p of mix([...parts],rand)){
    if(!options.some(v=>v.jp===p.jp||v.en===p.en||v.reading===p.reading))options.push(p);
    if(options.length===4)break;
  }
  if(options.length<2)return;
  return {target,reverse,options:mix(options,rand),picked:-1};
}
