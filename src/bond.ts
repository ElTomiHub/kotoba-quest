import wild from '../data/wild.json' with {type:'json'};
import {type Config,type Station} from './engine.ts';
// What a caught Pokémon can become and do. Every number here is shown in the game.
export type PokeType='normal'|'fighting'|'flying'|'poison'|'ground'|'rock'|'bug'|'ghost'|'steel'|'fire'|'water'|'grass'|'electric'|'psychic'|'ice'|'dragon'|'dark'|'fairy';
const table=wild as unknown as Record<string,[number,string,string,PokeType[]]>;
export const known=(id:unknown):id is string=>typeof id==='string'&&Object.hasOwn(table,id);
export const rarityOf=(id:string)=>table[id][0];
export const colorOf=(id:string)=>table[id][1];
export const typesOf=(id:string)=>table[id][3];
export const parent=(id:string)=>table[id][2];
export const stageOf=(id:string):number=>parent(id)?1+stageOf(parent(id)):0;
export const family=(id:string):string=>parent(id)?family(parent(id)):id;
const children=new Map<string,string[]>();
for(const id of Object.keys(table))if(parent(id))children.set(parent(id),[...children.get(parent(id))??[],id]);
export const nextForms=(id:string)=>children.get(id)??[];
// Hearts count clean first-try reads of that Pokémon's name.
export const HEARTS=[1,3,6,10,15];
export const EVOLVE_HEARTS=2;
export const TREAT_KP=10;
export const TREAT_CANDY=3;
export type Growth={caught:Record<string,number>,shiny:string[],bond:Record<string,number>,candy:Record<string,number>,crew:string[],lab:Record<string,number>};
export const hearts=(t:Growth,id:string)=>HEARTS.filter(n=>(t.bond[id]??0)>=n).length;
export const candyOf=(t:Growth,id:string)=>t.candy[family(id)]??0;
export const candyFor=(id:string,shiny:boolean)=>[3,4,5,10][rarityOf(id)]*(shiny?3:1);
export const evolveCost=(from:string)=>[12,30,30][stageOf(from)];
export function evolutions(t:Growth,from:string,dex:string[]){
  return nextForms(from).filter(id=>dex.includes(id)).map(to=>{
    const cost=evolveCost(from),candy=candyOf(t,from),h=hearts(t,from);
    return {from,to,cost,candy,hearts:h,ready:!!t.caught[from]&&candy>=cost&&h>=EVOLVE_HEARTS};
  });
}
// Suggest new forms only. Repeats stay available in the Dex.
export function readyToEvolve(t:Growth,dex:string[]){
  return dex.filter(id=>t.caught[id]).flatMap(id=>evolutions(t,id,dex)).filter(e=>e.ready&&!t.caught[e.to]);
}
export function evolve(t:Growth,from:string,to:string,dex:string[]){
  const e=evolutions(t,from,dex).find(x=>x.to===to);
  if(!e?.ready)throw Error('Not ready to evolve');
  t.candy[family(from)]-=e.cost;t.caught[to]=(t.caught[to]??0)+1;
  t.bond[to]=Math.max(t.bond[to]??0,1,Math.floor((t.bond[from]??0)/2));
  if(t.shiny.includes(from)&&!t.shiny.includes(to))t.shiny.push(to);
}
export const power=(t:Growth,id:string)=>10+hearts(t,id)*2+rarityOf(id)*2+stageOf(id)*3+(t.lab.coach??0)*2;
export const crewBps=(t:Growth,id:string)=>300+hearts(t,id)*400+rarityOf(id)*300+stageOf(id)*300;
export function applyCrew(s:Station,t:Growth){s.crew=t.crew.map(id=>id?crewBps(t,id):0)}
// One Pokémon holds one job.
export function assign(s:Station,t:Growth,row:number,id:string){
  if(id&&!t.caught[id])throw Error('Catch this Pokémon first');
  t.crew=t.crew.map((x,i)=>i===row?id:x===id?'':x);applyCrew(s,t);
}
export const byPower=(t:Growth)=>Object.keys(t.caught).sort((a,b)=>power(t,b)-power(t,a)||a.localeCompare(b));
export const regionDex=(c:Config,region:number)=>c.regions[region].dex;
