// The course uses a spelling-aware Hepburn convention. Only ー contracts a vowel.
const sounds: Record<string,string> = {};
for (const line of [
  'アイウエオ a i u e o','カキクケコ ka ki ku ke ko','ガギグゲゴ ga gi gu ge go',
  'サシスセソ sa shi su se so','ザジズゼゾ za ji zu ze zo','タチツテト ta chi tsu te to',
  'ダヂヅデド da ji zu de do','ナニヌネノ na ni nu ne no','ハヒフヘホ ha hi fu he ho',
  'バビブベボ ba bi bu be bo','パピプペポ pa pi pu pe po','マミムメモ ma mi mu me mo',
  'ヤユヨ ya yu yo','ラリルレロ ra ri ru re ro','ワヲンヴ wa o n vu'
]) {
  const [chars,...values] = line.split(' ');
  [...chars].forEach((c,i)=>sounds[c]=values[i]);
}
for (const [c,start] of Object.entries({キ:'ky',ギ:'gy',シ:'sh',ジ:'j',チ:'ch',ニ:'ny',ヒ:'hy',
  ビ:'by',ピ:'py',ミ:'my',リ:'ry',デ:'dy',テ:'ty',フ:'fy'})) {
  [...'ャュョ'].forEach((s,i)=>sounds[c+s]=start+'auo'[i]);
}
Object.assign(sounds,{ピィ:'pii',ビィ:'bii',シィ:'shii',ディ:'di',ティ:'ti',トゥ:'tu',ドゥ:'du',ファ:'fa',フィ:'fi',フェ:'fe',フォ:'fo',
  ウィ:'wi',ウェ:'we',ウォ:'wo',ヴァ:'va',ヴィ:'vi',ヴェ:'ve',ヴォ:'vo',ジェ:'je',チェ:'che',
  シェ:'she',クォ:'kwo',ツァ:'tsa',ツィ:'tsi',ツェ:'tse',ツォ:'tso',イェ:'ye',クワ:'kuwa',スィ:'si'});
const macron: Record<string,string> = {a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
const digits: Record<string,string> = {'0':'zero','1':'wan','2':'tsū','3':'surī','4':'fō','5':'faibu',
  '6':'shikkusu','7':'sebun','8':'eito','9':'nain'};
export const norm=(s:string)=>s.normalize('NFKC').toLowerCase().trim();
export const ascii=(s:string)=>s.replace(/[āīūēō]/g,c=>({ā:'aa',ī:'ii',ū:'uu',ē:'ee',ō:'oo'})[c]!);
// Split a name into the beats a reader says, each with its own romaji.
export function beats(kana:string){
  const parts=kana.normalize('NFKC').match(/ッ?[^ッァィゥェォャュョー][ァィゥェォャュョ]?ー?/g);
  if(!parts||parts.join('')!==kana.normalize('NFKC'))return [{kana,romaji:reading(kana)}];
  return parts.map(p=>({kana:p,romaji:reading(p)}));
}
export function reading(kana:string):string {
  const s=kana.normalize('NFKC').replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
  let out='', gem=false, nasal=false;
  for (let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='ッ' && !gem){gem=true;continue}
    if(c==='ー' && !gem && macron[out.slice(-1)]){
      out=out.slice(0,-1)+macron[out.slice(-1)];continue;
    }
    const pair=s.slice(i,i+2);
    let part=pair.length===2 && sounds[pair] ? (i++,sounds[pair]) : sounds[c] ??
      digits[c] ?? ({'♀':'mesu','♂':'osu','・':'-'} as Record<string,string>)[c];
    if(!part)throw Error('Review unsupported kana '+c+' in '+kana);
    if(gem){
      if(!/^[bcdfghjklmpqrstvwxyz]/.test(part))throw Error('Invalid ッ in '+kana);
      part=(part.startsWith('ch')?'t':part[0])+part;
      gem=false;
    }
    if(nasal && /^[aeiouy]/.test(part)) out+="'";
    out+=part;
    nasal=part==='n';
  }
  if(gem || !out)throw Error('Incomplete kana '+kana);
  return out;
}
