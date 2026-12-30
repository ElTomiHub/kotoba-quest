import {         } from './study.js';
import {differing} from './trail.js';
import {goalText,allDone,          } from './goals.js';
import {HEARTS,             } from './bond.js';
import {typeNames} from './gym.js';
// Small pieces shared by the Trail, gym and Dex screens.
                                                                                                                                                                                                
                             
export const plain=(t       )=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const ball='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#fffaf0"/><path d="M4 32a28 28 0 0156 0z" fill="#e4572e"/><path d="M4 32h56" stroke="#17332e" stroke-width="5"/><circle cx="32" cy="32" r="28" fill="none" stroke="#17332e" stroke-width="4"/><circle cx="32" cy="32" r="8.5" fill="#fffaf0" stroke="#17332e" stroke-width="4"/></svg>';
export const marked=(a       ,b       )=>differing(a,b).map(x=>x.diff?'<mark>'+x.ch+'</mark>':x.ch).join('');
export function compare(picked     ,right     ){
  return '<div class="compare"><div><small>You picked</small><b lang="ja">'+marked(picked.kana,right.kana)+'</b><span>'+plain(picked.meaning)+' · '+picked.romaji+'</span></div>'+
    '<div><small>This was</small><b lang="ja">'+marked(right.kana,picked.kana)+'</b><span>'+plain(right.meaning)+' · '+right.romaji+'</span></div></div>';
}
export const grass='<svg class="grass" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70V40Q6 40 7 13Q8 36 13 40Q19 40 20 16Q21 36 26 40Q33 40 35 8Q36 36 42 40Q48 40 49 6Q50 36 55 40Q61 40 62 16Q63 36 68 40Q77 40 78 13Q80 36 87 40Q93 40 94 11Q95 36 100 40Q109 40 110 21Q112 36 119 40Q126 40 128 12Q129 36 135 40Q141 40 142 7Q143 36 148 40Q155 40 157 10Q158 36 164 40Q170 40 171 12Q172 36 177 40Q184 40 186 10Q187 36 193 40Q199 40 200 13Q201 36 206 40Q213 40 215 15Q216 36 222 40Q228 40 229 14Q230 36 235 40Q244 40 245 16Q247 36 254 40Q263 40 264 11Q266 36 273 40Q279 40 280 11Q281 36 286 40Q293 40 295 12Q296 36 302 40Q308 40 309 21Q310 36 315 40Q322 40 324 4Q325 36 331 40Q338 40 340 22Q341 36 347 40Q356 40 357 13Q359 36 366 40Q375 40 376 10Q378 36 385 40Q387 40 388 17Q388 36 390 40V70z"/></svg>';
export const pill=(text       ,kind='')=>'<span class="pill '+kind+'">'+text+'</span>';
export const english=(t         )=>t[0].toUpperCase()+t.slice(1);
export const typePill=(t         ,both=false)=>'<span class="type ty-'+t+'" title="'+english(t)+'"><span lang="ja">'+typeNames[t]+'</span>'+(both?' '+english(t):'')+'</span>';
export const heartRow=(n       )=>'<span class="hearts" role="img" aria-label="'+n+' of '+HEARTS.length+' hearts">'+'♥'.repeat(n)+'<i>'+'♥'.repeat(HEARTS.length-n)+'</i></span>';
export function goalList(goals                ,ui      ){
  if(!goals)return '';
  return '<section class="goals"><div class="section"><h3>Goals</h3><small>'+(allDone(goals)?'All done. New goals tomorrow':'No time limit')+'</small></div>'+goals.list.map((g,i)=>
    '<div class="goal'+(g.done?' done':'')+'"><div><b>'+goalText(g)+'</b><progress max="'+g.need+'" value="'+g.have+'"></progress></div>'+
    (g.done?ui.icon('done'):g.have>=g.need?ui.btn('claim-'+i,'Claim',false,'claim'):'<small>'+g.have+' / '+g.need+'</small>')+'</div>').join('')+'</section>';
}
