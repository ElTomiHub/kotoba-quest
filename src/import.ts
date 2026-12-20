import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync,rmSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {reading,ascii,norm} from './kana.ts';
import {validate} from './validate.ts';
type Species={id:number,names:{name:string,language:{name:string}}[]};
type Origin={note:string,parts:{jp:string,reading:string,en:string}[],source:string};
type Manifest={id:string,label:string,rotation:string[],species:{id:number,hint:string,origin?:Origin}[]};
const read=(f:string)=>JSON.parse(readFileSync(f,'utf8'));
function atomic(f:string,data:unknown){
  mkdirSync(dirname(f),{recursive:true});
  const tmp=f+'.'+process.pid+'.tmp';
  try{writeFileSync(tmp,JSON.stringify(data,null,2)+'\n','utf8');renameSync(tmp,f)}
  finally{rmSync(tmp,{force:true})}
}
function select(id:number,r:Species){
  if(r?.id!==id||!Array.isArray(r.names))throw Error('Mismatched species '+id);
  const get=(key:string)=>{
    const rows=r.names.filter(n=>n.language?.name===key);
    if(rows.length!==1 || !rows[0].name?.trim())throw Error('Expected one '+key+' for '+id);
    return rows[0].name.normalize('NFC').trim();
  };
  const kana=get('ja-hrkt'), meaning=get('en');
  if(!/^[ァ-ヺー・♀♂０-９0-9]+$/u.test(kana))throw Error('Review characters for '+id+' '+kana);
  const romaji=reading(kana), a=ascii(romaji);
  return {id:'dex'+String(id).padStart(4,'0'),meaning,kana,romaji,aliases:a===romaji?[]:[a]};
}
export function build(m:Manifest,raw:Species[]){
  if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(m.id)||!m.label.trim()||
    !m.rotation.length||new Set(m.rotation).size!==m.rotation.length||
    m.rotation.some(x=>!['kanaToName','nameToKana','kanaToRomaji'].includes(x)))throw Error('Bad course header');
  const items=m.species.map(({id,hint,origin})=>{
    if(!Number.isSafeInteger(id)||id<1||!hint.trim())throw Error('Bad manifest row');
    const found=raw.filter(r=>r.id===id);
    if(found.length!==1)throw Error('Missing/duplicate record '+id);
    return {...select(id,found[0]),hint,origin:origin??{note:"",parts:[],source:""}};
  });
  for(const key of ['id','meaning','kana'] as const){
    if(items.length<4||new Set(items.map(i=>norm(i[key]))).size!==items.length)
      throw Error('Need four choices and unique '+key);
  }
  return {id:m.id,label:m.label,rotation:m.rotation,items};
}
export async function fetchSpecies(id:number,get:typeof fetch=fetch):Promise<Species>{
  if(!Number.isSafeInteger(id)||id<1)throw Error('Invalid species id');
  let reason='';
  for(let i=0;i<3;i++){
    try{
      const res=await get('https://pokeapi.co/api/v2/pokemon-species/'+id+'/',{signal:AbortSignal.timeout(15000)});
      if(res.ok){
        const {id:got,names}=await res.json() as Species;
        const r={id:got,names:names.filter(n=>['ja-hrkt','en','ja-roma'].includes(n.language.name))
          .map(n=>({name:n.name,language:{name:n.language.name}}))};
        select(id,r);
        return r;
      }
      reason='HTTP '+res.status;
      if(res.status!==429 && res.status<500)break;
    }catch(e){reason=String(e)}
    if(i<2)await new Promise(done=>setTimeout(done,1000*2**i));
  }
  throw Error('Fetch failed for '+id+' '+reason);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  const arg=(n:string,d:string)=>args.includes(n)?args[args.indexOf(n)+1]:d;
  const m=read(arg('--manifest','data/manifest.json')) as Manifest;
  const out=arg('--out','data/course.json');
  let rows:Species[]=[];
  if(args.includes('--live')){
    for(const {id} of m.species){
      if(!Number.isSafeInteger(id)||id<1)throw Error('Invalid id');
      const path=resolve('.cache',String(id)+'.json');
      if(!args.includes('--refresh')&&existsSync(path))rows.push(read(path));
      else {
        const r=await fetchSpecies(id);
        atomic(path,r);rows.push(r);
        await new Promise(done=>setTimeout(done,250));
      }
    }
  }else rows=read(arg('--fixture','data/species.json'));
  const course=build(m,rows);
  if(args.includes('--sync')){
    const path=arg('--config','data/config.json');
    const c=read(path);
    const i=c.quiz.courses.findIndex((q:{id:string})=>q.id===course.id);
    if(i<0)throw Error('Missing destination course');
    c.quiz.courses[i]=course;
    validate(c);
    atomic(path,c);
  }
  atomic(out,course);
  console.log(out+' · '+course.items.length+' items');
}
