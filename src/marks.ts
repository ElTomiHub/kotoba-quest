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
// The standard URL matches the front-facing Black/White series in the supplied
// PKMN.NET pack. A personal copy can provide those exact PNGs without Git.
const spriteKey='kotoba.quest.bw.151';
const builtIn:Record<string,string>={/*PERSONAL_SPRITES*/};
let local:Record<string,string>={};
try{local=JSON.parse(localStorage.getItem(spriteKey)??'{}')??{}}catch{}
const valid=(v:unknown):v is string=>typeof v==='string'&&/^data:image\/png;base64,[a-zA-Z0-9+/]{10,16000}={0,2}$/.test(v);
export function spriteSource(){
  return valid(local.dex0001)?'Local pack · '+Object.keys(local).length+' sprites':valid(builtIn.dex0001)?'Included · '+Object.keys(builtIn).length+' sprites':'Black & White · online and cached';
}
export function spriteURL(id:string,num:number){
  if(valid(local[id]))return local[id];
  if(valid(builtIn[id]))return builtIn[id];
  return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/'+num+'.png';
}

// Read only the known small numeric front PNGs. Never unpack archive paths
// onto disk. Validate the entire pack before changing the current preference.
export const installPack=async(file:File)=>{
  if(file.size>50000000||file.size<22)throw Error('Select the PKMN.NETSR4 ZIP.');
  const buf=await file.arrayBuffer(),view=new DataView(buf);
  const u16=(p:number)=>view.getUint16(p,true),u32=(p:number)=>view.getUint32(p,true);
  let end=buf.byteLength-22;
  while(end>=Math.max(0,buf.byteLength-65557)&&u32(end)!==0x06054b50)end--;
  if(end<0||u32(end)!==0x06054b50)throw Error('ZIP directory missing');
  const decoder=new TextDecoder(),pack:Record<string,string>={};
  let pos=u32(end+16);
  for(let j=0;j<u16(end+10);j++){
    if(u32(pos)!==0x02014b50)throw Error('Invalid ZIP');
    const path=decoder.decode(new Uint8Array(buf,pos+46,u16(pos+28)));
    const size=u32(pos+20),len=u32(pos+24),method=u16(pos+10),offset=u32(pos+42);
    pos+=46+u16(pos+28)+u16(pos+30)+u16(pos+32);
    const match=path.match(/\/BW\/(\d{1,3})\.png$/);
    if(!match||+match[1]<1||+match[1]>251)continue;
    const id='dex'+match[1].padStart(4,'0');
    if(pack[id]||size>12000||len>12000||![0,8].includes(method)||u32(offset)!==0x04034b50)throw Error('Invalid sprite record');
    const data=offset+30+u16(offset+26)+u16(offset+28);
    let png=new Uint8Array(buf,data,size);
    if(method===8){
      const reader=new Blob([png]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const bytes=new Uint8Array(len);let at=0;
      for(;;){
        const block=await reader.read();if(block.done)break;
        if(at+block.value.length>len){await reader.cancel();throw Error('Large sprite')}
        bytes.set(block.value,at);at+=block.value.length;
      }
      if(at!==len)throw Error('Incomplete sprite');
      png=bytes;
    }
    const header=new DataView(png.buffer,png.byteOffset,png.byteLength);
    if(png.length!==len||header.getUint32(0)!==0x89504e47||header.getUint32(4)!==0x0d0a1a0a||
       header.getUint32(16)>192||header.getUint32(20)>192)throw Error('Invalid sprite');
    const img=new Image();img.src='data:image/png;base64,'+btoa(String.fromCharCode(...png));await img.decode();
    pack[id]=img.src;
  }
  if(![151,251].includes(Object.keys(pack).length)||!Array.from({length:151},(_,i)=>pack['dex'+String(i+1).padStart(4,'0')]).every(Boolean))throw Error('Incomplete sprites');
  localStorage.setItem(spriteKey,JSON.stringify(pack));local=pack;
};
const upstream='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/';
const mirror='https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/';
// Large Trail art. Try the moving sprite first, then the still one, then the mirror.
export function pokeSources(id:string,shiny:boolean,moving:boolean){
  const num=Number(id.slice(3)),still=(shiny?'shiny/':'')+num+'.png';
  const own=!shiny&&spriteURL(id,num),pack=own&&own.startsWith('data:')?[own]:[];
  return [...moving?[upstream+'animated/'+(shiny?'shiny/':'')+num+'.gif']:[],...pack,upstream+still,mirror+still];
}
export function poke(item:Item,{shiny=false,moving=true,secret=false,classes=''}={}){
  const [first,...rest]=pokeSources(item.id,shiny,moving);
  return '<span class="poke '+classes+(secret?' secret':'')+'"><img crossorigin="anonymous" decoding="async" alt="'+(secret?'Hidden Pokémon':item.meaning+(shiny?' · Shiny':''))+'" src="'+first+'" data-next="'+rest.join(' ')+'">'+
    '<span hidden class="fallback" lang="ja">'+(secret?'？':item.kana[0])+'</span></span>';
}
const tones=['#27876a','#bc6743','#4679b5','#8464ae','#a16a10','#337688','#c05774','#50753a','#855c4c','#7855b0','#206e9a','#417a53'];
export function mark(item:Item,kind:'art'|'front'='art',secret=false,silhouette=false){
  const num=Number(item.id.slice(3)),ref='#'+String(num).padStart(3,'0');
  const tone=tones[Math.floor((num-1)/motifs.length)%tones.length],motif=motifs[(num-1)%motifs.length];
  const alt=(silhouette?'Unseen entry ':secret?'Pokémon ':item.meaning+' · ')+ref;
  const seal='<svg class="seal" viewBox="0 0 72 72" role="img" aria-label="'+alt+'" stroke-linejoin="round" stroke-linecap="round">'+
    '<path fill="currentColor" opacity=".13" d="M36 2L62 13L70 38L55 64L28 70L5 51L3 23Z"/>'+
    '<g transform="translate(4 4)" stroke="currentColor" stroke-width="3.4" fill="none">'+motif+'</g></svg>';
  const entry=(custom as Record<string,{art:string,front:string}>)[item.id];
  const url=entry?.[kind];
  const safe=url&&/^(?:illustrations\/|https:\/\/(?:cdn\.jsdelivr\.net|raw\.githubusercontent\.com)\/)[a-zA-Z0-9./_-]+$/.test(url);
  const picture='<img crossorigin="anonymous" width="96" height="96" loading="'+(secret?'eager':'lazy')+'" decoding="async" alt="'+alt+'" src="'+(safe?url:spriteURL(item.id,num))+'"><span hidden class="fallback">'+(secret||silhouette?seal:item.kana[0])+'</span>';
  return '<span class="mark '+kind+(silhouette?' silhouette':'')+'" style="color:'+tone+'">'+picture+'<small>'+ref+'</small></span>';
}
