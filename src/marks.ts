import custom from '../data/illustrations.json' with {type:'json'};
import {type Item} from './study.ts';

// Each plate is original geometry. Color, motif and catalogue number identify
// the entry. Neither an accessible label nor a failed image may leak a reading.
const motifs=[
 '<path d="M19 48Q5 17 52 12Q57 50 19 48ZM14 55L43 24M30 40V28M29 40H42"/>',
 '<path d="M8 46L27 15L37 32L44 22L58 46Z M19 29L27 32L33 26M15 52H50"/>',
 '<circle cx="32" cy="32" r="12"/><path d="M32 7V14M32 50V57M7 32H14M50 32H57M14 14L19 19M45 45L50 50M14 50L19 45M45 19L50 14"/>',
 '<path d="M32 8Q63 42 42 52Q32 58 22 52Q1 42 32 8ZM21 39Q21 46 30 47"/>',
 '<path d="M32 10L38 25L55 27L42 38L46 54L32 45L18 54L22 38L9 27L26 25Z"/>',
 '<path d="M10 37Q12 13 32 13Q52 13 54 37Z M26 37L24 51Q32 56 40 51L38 37M20 30l5-4M35 21l3 3M45 30h-2"/>',
 '<path d="M32 29Q9 1 10 23Q10 33 19 34Q5 49 20 51Q29 51 32 36Q35 51 44 51Q59 49 45 34Q54 33 54 23Q55 1 32 29ZM32 29L27 17M32 29L37 17"/>',
 '<path d="M14 47C-1 43 9 25 20 27C24 7 49 13 47 27C63 27 61 47 49 47Z M24 37H39"/>',
 '<path d="M13 30L32 9L51 30L32 53Z M32 10V52M13 30H51"/>',
 '<path d="M26 11A22 22 0 1049 45Q20 46 26 11ZM44 12V28M36 20H52"/>',
 '<path d="M6 35C14 33 17 19 36 19Q47 19 52 30Q42 24 37 34Q33 43 54 44Q24 56 6 35Z M16 51H30"/>',
 '<path d="M32 54V30Q10 35 10 14Q30 14 32 30Q35 10 54 12Q54 31 32 30M19 54H45"/>',
 '<circle cx="32" cy="35" r="14"/><path d="M21 26L14 13L29 21M43 26L50 13L35 21M19 35H45M32 22V48M11 32L19 35L11 42M53 32L45 35L53 42"/>'
];
const tones=['#27876a','#bc6743','#4679b5','#8464ae','#a16a10','#337688','#c05774','#50753a','#855c4c','#7855b0','#206e9a','#417a53'];
export function mark(item:Item,kind:'art'|'front'='art',secret=false,silhouette=false){
  const num=Number(item.id.slice(3)),ref='#'+String(num).padStart(3,'0');
  const tone=tones[Math.floor((num-1)/motifs.length)%tones.length],motif=motifs[(num-1)%motifs.length];
  const alt=(silhouette?'Unseen entry ':secret?'Field mark ':item.meaning+' · ')+ref;
  const seal='<svg class="seal" viewBox="0 0 72 72" role="img" aria-label="'+alt+'" stroke-linejoin="round" stroke-linecap="round">'+
    '<path fill="currentColor" opacity=".13" d="M36 2L62 13L70 38L55 64L28 70L5 51L3 23Z"/>'+
    '<g transform="translate(4 4)" stroke="currentColor" stroke-width="3.4" fill="none">'+motif+'</g></svg>';
  const entry=(custom as Record<string,{art:string,front:string}>)[item.id];
  const url=entry?.[kind];
  const safe=url&&/^(?:illustrations\/|https:\/\/(?:cdn\.jsdelivr\.net|raw\.githubusercontent\.com)\/)[a-zA-Z0-9./_-]+$/.test(url);
  const picture=safe?'<img loading="lazy" decoding="async" alt="'+alt+'" src="'+url+'"><span hidden class="fallback">'+(secret||silhouette?seal:item.kana[0])+'</span>':seal;
  return '<span class="mark '+kind+(silhouette?' silhouette':'')+'" style="color:'+tone+'">'+picture+'<small>'+ref+'</small></span>';
}
