import {answer,                   } from './study.js';
import {reading} from './kana.js';
import {bank} from './presentation.js';
import {termById,terms} from './cards.js';
import {options} from './trail.js';
import {allTypes,typeNames} from './gym.js';
// Ten-question exercises. They are free and leave KP, reviews and hearts alone.
                                                                                     
export const exercises                                                       ={
  weak:{title:'Tricky names',text:'The names you know least',jp:'にがて'},
  read:{title:'Read aloud',text:'Katakana to romaji',jp:'よむ'},
  write:{title:'Find the kana',text:'English to katakana',jp:'かな'},
  twins:{title:'Look-alikes',text:'シ or ツ? ぬ or め?',jp:'シツ'},
  listen:{title:'Listening',text:'Hear it, then find it',jp:'きく'},
  types:{title:'Types',text:'Prepare for gym battles',jp:'タイプ'},
  cards:{title:'Card words',text:'Terms from the card game',jp:'カード'},
  roots:{title:'Name roots',text:'The words hidden in names',jp:'ことば'}};
export const drillKinds=Object.keys(exercises)               ;
                                                                                                                                       
                                                                                                
                    
const shuffle=   (xs    ,rand    )=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const twins=['シツソン','クケタワ','アマムヤ','コユヨロ','チテナメ','ウフラヲ','スヌネホ','さきちら','ぬめねれ','るろそて','はほけに','いりこう','あおむす','つしくへ'];
function make(cue       ,big       ,ja        ,right       ,others         ,jaChoices        ,note       ,rand    ,say        )    {
  const wrong=shuffle([...new Set(others)].filter(x=>x!==right),rand).slice(0,3),choices=shuffle([right,...wrong],rand);
  return {cue,big,ja,choices,jaChoices,right:choices.indexOf(right),note,...(say?{say}:{})};
}
export function startDrill(kind          ,all       ,met       ,weak       ,learned         ,rand    =Math.random,size=10)      {
  const pool=met.length>=4?met:all.slice(0,8),list      =[];
  const deck=   (xs    )=>{let left    =[];return ()=>{if(!left.length)left=shuffle(xs,rand);return left.pop() }};
  const byName=(item     ,mode     ,cue       ,say        )=>{
    const picks=options(item,all,mode,rand).map(id=>all.find(i=>i.id===id) );
    list.push(make(cue,mode==='nameToKana'?(say?'':item.meaning):item.kana,mode!=='nameToKana',answer(item,mode),picks.map(x=>answer(x,mode)),mode==='nameToKana',item.kana+' · '+item.romaji+' · '+item.meaning,rand,say));
  };
  const modes       =['kanaToName','nameToKana','kanaToRomaji'],cues={kanaToName:'Who is it?',nameToKana:'Which name is right?',kanaToRomaji:'How do you read it?',cloze:''};
  const name=deck(kind==='weak'&&weak.length>=4?weak.slice(0,Math.max(10,Math.ceil(weak.length/3))):pool),group=deck(twins),type=deck(allTypes);
  const parts=bank(met).filter(p=>p.en),root=deck(parts),card=deck(learned.length>=4?learned:terms.slice(0,12).map(t=>t.id));
  while(list.length<size){
    if(kind==='read')byName(name(),'kanaToRomaji',cues.kanaToRomaji);
    else if(kind==='write')byName(name(),'nameToKana',cues.nameToKana);
    else if(kind==='listen'){const item=name();byName(item,'nameToKana','Listen. Which name is it?',item.id)}
    else if(kind==='weak'){const mode=modes[Math.floor(rand()*3)];byName(name(),mode,cues[mode])}
    else if(kind==='twins'){
      const set=[...group()],ch=set[Math.floor(rand()*set.length)],sounds=set.map(reading),r=reading(ch);
      if(sounds.filter(x=>x===r).length>1)continue;
      const note=set.map(x=>x+' '+reading(x)).join(' · ');
      list.push(rand()<.5?make('How do you read it?',ch,true,r,sounds,false,note,rand):make('Which one is it?',r,false,ch,set.filter(x=>reading(x)!==r),true,note,rand));
    }else if(kind==='types'){
      const t=type(),en=(x         )=>x[0].toUpperCase()+x.slice(1),jp=typeNames[t],note=jp+' · '+reading(jp)+' · '+en(t);
      list.push(rand()<.6?make('Which type is this?',jp,true,en(t),shuffle(allTypes,rand).map(en),false,note,rand):make('Choose the Japanese type',en(t),false,jp,shuffle(allTypes,rand).map(x=>typeNames[x]),true,note,rand));
    }else if(kind==='cards'){
      const t=termById.get(card()) ,note=t.written+' · '+t.reading+' · '+t.meaning,mode=Math.floor(rand()*3),near=options(t        ,terms          ,'kanaToRomaji',rand).map(id=>termById.get(id) );
      list.push(mode===0?make('What does it mean?',t.written,true,t.meaning,near.map(x=>x.meaning),false,note,rand):mode===1?make('How do you read it?',t.written,true,t.reading,near.map(x=>x.reading),true,note,rand):
        make('Which word fits? · '+t.meaning,t.pattern.replace('[]','＿＿'),true,t.written,near.map(x=>x.written),true,note,rand));
    }else{
      const p=root(),note=p.jp+(p.reading===p.jp?'':' · '+p.reading)+' · '+p.en;
      list.push(make('What does this part mean?',p.jp,true,p.en,shuffle(parts,rand).filter(x=>x.jp!==p.jp).map(x=>x.en),false,note,rand));
    }
  }
  return {kind,list,at:0,score:0,size};
}
export const canDrill=(kind          ,met       )=>kind!=='roots'||new Set(bank(met).map(p=>p.en)).size>=4;
export function pick(d      ,i       ){
  const q=d.list[d.at];if(d.picked!==undefined||!q||!q.choices[i])throw Error('No question here');
  d.picked=i;const right=i===q.right;
  if(right&&!q.again)d.score++;
  if(!right&&!q.again)d.list.push({...q,again:true});
  return right;
}
export function advanceDrill(d      ){if(d.picked===undefined)throw Error('Answer first');delete d.picked;d.at++}
export const finished=(d      )=>d.at>=d.list.length;
