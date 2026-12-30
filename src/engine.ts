import current from '../data/config.json' with {type:'json'};

export type Config=typeof current;
export type Site='camp'|'garden'|'nursery'|'lab'|'museum';
export type Source='clock'|'milestones'|'orders'|'lab'|'cache';
export const sites:Site[]=['camp','garden','nursery','lab','museum'];
export const config=()=>structuredClone(current);
export function regionData(c:Config,index=0,discountBps=0){
  const r=c.regions[index];
  if(!r)throw Error('Region unavailable');
  const t=structuredClone(c.template.industries);
  for(const site of sites){t[site].priceRP*=r.costScale;t[site].autoRPPerSec*=r.yieldScale}
  const generators=t.survey.generators.map((g,i)=>({...g,label:r.rows[i],
    cycleRP:g.cycleRP*r.yieldScale,baseRP:g.baseRP*r.costScale,managerRP:g.managerRP*r.costScale}));
  return {...t,survey:{...t.survey,generators,orders:{...t.survey.orders,stretchUnits:r.stretch}},
    museum:{...t.museum,requiresG5Units:r.goals[4],goals:r.goals,
      pagePD:c.template.pagePD.map(p=>Math.ceil(p*r.pageCostPct*(10000-discountBps)/1000000))}};
}
export const UNIT=1_000_000_000_000n; // subunits per RP
export const B=BigInt;
export const sum=(xs:bigint[])=>xs.reduce((a,b)=>a+b,0n);
export function requireOk(value:unknown,reason:string):asserts value {
  if(!value)throw Error(reason);
}
const ceil=(n:bigint,d:bigint)=>(n+d-1n)/d;
function factor(x:number):[bigint,bigint]{
  const [whole,part='']=String(x).split('.');
  return [B(whole+part),10n**B(part.length)];
}
export function prices(base:number,growth:number,cap:number){
  let num=B(base),den=1n;
  const [p,q]=factor(growth), total=[0n];
  for(let n=0;n<cap;n++){
    total.push(total[n]+ceil(num,den));num*=p;den*=q;
  }
  return total;
}
export function fmtRP(raw:bigint){
  return (raw/UNIT).toString()+((raw%UNIT)?'.'+(raw%UNIT).toString().padStart(12,'0').replace(/0+$/,''):'');
}
export type Offer={id:number,amount:bigint,coveredMs:number,restoredMs:number,required:number,correct:number,tierSec:number};
type Manual={end:number,amount:bigint};
export type Meta={studyBps?:number,grantBps?:number,solarBps?:number,discountBps?:number,region?:number};
export const tokyoDay=(sec:number)=>Math.floor((sec+9*3600)/86400);
export const released=(r:Offer)=>r.amount*B(r.correct)/B(r.required);
export type Bonus=Exclude<keyof Config['bonuses'],'debrief'>;
export class Station {
  cacheDay=-1;cacheUses=0;
  cfg:Config;
  ind:ReturnType<typeof regionData>;
  meta:Required<Meta>;
  now=0; // ms on monotonic elapsed timeline
  raw=0n; lifetime=0n; spent=0n; pd=0n; kp=0n; pdSpent=0n;
  pdIn:Record<Source,bigint>={clock:0n,milestones:0n,orders:0n,lab:0n,cache:0n};
  paidOrders=new Set<string>();
  count:number[]=[]; managed:boolean[]=[]; manual:(Manual|null)[]=[];
  opened=new Set<Site>();pages=new Set<number>(); prices:bigint[][]=[];
  crew=[0,0,0,0,0]; // Bonus per row in basis points, set by the Pokémon working there.
  garden=-1; canMove=0; canAnalyze=0; hatchLeft=0; assisted=false;
  focusUntil=0; nextFocus=0; nextSupply=0; nextCache=0;
  reservoir=0; tickMs=0; receipt?:Offer; analyses:number|bigint=0; creditedMs=0;
  labAt:number|null=null; afterLab:bigint|null=null; managerAt:number|null=null;
  events:string[]=[];
  constructor(cfg:Config,meta:Meta={}){
    this.cfg=cfg;this.ind=regionData(cfg,meta.region,meta.discountBps);
    const e=cfg.economy;
    this.meta={studyBps:0,grantBps:0,solarBps:0,discountBps:0,region:0,...meta};
    this.raw=B(cfg.regions[this.meta.region].startRP)*UNIT;this.pd=B(e.startPD);this.kp=B(e.startKP);
    this.reservoir=e.offline.reservoirSec*1000;
    for(const g of this.survey.generators){
      this.count.push(0);this.managed.push(false);this.manual.push(null);
      this.prices.push(prices(g.baseRP,e.priceGrowth,e.maxUnitsPerRow));
    }
  }
  get rp(){return this.raw/UNIT}
  get survey(){return this.ind.survey}
  get goals(){return this.ind.museum.goals}
  get bound(){return this.pages.size===this.count.length}
  get tier(){return this.cfg.bonusTiers.filter(t=>this.opened.has(t.requires as Site)).at(-1)}
  get capMs(){return (!this.opened.has('camp')?this.cfg.economy.baseOfflineSec:this.managed[4]?this.ind.camp.managedG5CapSec:this.ind.camp.offlineCapSec)*1000}
  log(s:string){this.events.push(this.now/1000+'s '+s+' | '+this.rp+' RP '+this.pd+' PD '+this.kp+' KP')}
  mult(i:number){
    return this.survey.milestones.reduce((v,m)=>this.count[i]>=m.units?v*B(m.multiplier):v,1n);
  }
  row(i:number){
    if(!this.managed[i])return 0n;
    const g=this.survey.generators[i];
    const [p,q]=factor(this.garden===i?this.ind.garden.rowMultiplier:1);
    return UNIT*B(this.count[i])*B(g.cycleRP)*this.mult(i)*p*(10000n+B(this.crew[i]))/(q*B(g.cycleSec)*10000n);
  }
  // Station rate excludes permanent account boosts. Lab prices use this rate.
  get rate(){
    return sum(this.count.map((_,i)=>this.row(i)))+sum([...this.opened].map(k=>B(this.ind[k].autoRPPerSec)*UNIT));
  }
  get automated(){
    return this.rate*(10000n+B(this.meta.studyBps)+B(this.meta.grantBps))/10000n;
  }
  gain(raw:bigint){requireOk(raw>=0n,'Negative grant');this.raw+=raw;this.lifetime+=raw}
  grant(k:Source,n:number){this.pd+=B(n);this.pdIn[k]+=B(n)}
  can(r:bigint,p=0){return r>=0n&&p>=0&&this.rp>=r&&this.pd>=B(p)}
  pay(r:bigint,p=0){
    requireOk(this.can(r,p),'Unaffordable');
    this.raw-=r*UNIT;this.spent+=r;this.pd-=B(p);this.pdSpent+=B(p);
  }
  cost(i:number,n:number){
    const a=this.count[i],end=a+n;
    requireOk(Number.isInteger(n)&&n>0&&end<=this.cfg.economy.maxUnitsPerRow,'Bad quantity');
    return this.prices[i][end]-this.prices[i][a];
  }
  orders(i:number){
    if(!this.managed[i])return;
    const o=this.survey.orders;
    for(const [kind,threshold,award] of [['page',this.goals[i],o.pageThresholdPD],['stretch',o.stretchUnits[i],o.stretchPD]] as const){
      // A Station's receipts belong to one region. A balance edit must never reissue a paid order.
      const key=this.survey.generators[i].id+'@'+kind;
      if(this.count[i]>=threshold&&!this.paidOrders.has(key)){
        this.paidOrders.add(key);this.grant('orders',award);
      }
    }
  }
  private add(i:number,n:number){
    const was=this.count[i];this.count[i]+=n;
    for(const m of this.survey.milestones)if(was<m.units&&this.count[i]>=m.units)this.grant('milestones',m.awardPD);
    this.orders(i);
    if(this.finishedHatch)this.hatchLeft=0;
  }
  buy(i:number,n=1){
    requireOk(i===0||this.managed[i-1]&&this.count[i-1]>=this.cfg.economy.previousRowManagedUnits,'Locked');
    this.pay(this.cost(i,n));this.add(i,n);
    this.log('G'+(i+1)+' to '+this.count[i]);
  }
  launch(i:number){
    requireOk(this.count[i]>0&&!this.managed[i]&&!this.manual[i],'Cannot launch');
    const g=this.survey.generators[i];
    this.manual[i]={end:this.now+1000*g.cycleSec,amount:B(this.count[i])*B(g.cycleRP)*this.mult(i)*UNIT};
  }
  hire(i:number){
    requireOk(!this.managed[i]&&this.count[i]&&!this.manual[i],'Illegal hire');
    const g=this.survey.generators[i];
    this.pay(B(g.managerRP),g.managerPD);this.managed[i]=true;this.orders(i);
    if(this.managed.every(Boolean))this.managerAt=this.now;
    this.log('hire '+g.id);
  }
  ready(k:Site){
    const has=(id:string)=>this.managed[this.survey.generators.findIndex(g=>g.id===id)];
    const {nursery:n,lab:l,museum:m}=this.ind;
    if(this.opened.has(k))return false;
    if(k==='camp'||k==='garden'){
      const s=this.ind[k];
      return has(this.opened.has(k==='camp'?'garden':'camp')?s.secondSiteRequires:s.firstSiteRequires);
    }
    if(k==='nursery')return has(n.requiresManager)&&n.requiresAnySite.some(t=>this.opened.has(t as Site));
    if(k==='lab')return has(l.requiresManager)&&l.requiresSites.every(t=>this.opened.has(t as Site));
    return this.opened.has(m.requiresSite as Site)&&this.count[4]>=m.requiresG5Units;
  }
  open(k:Site){
    requireOk(this.ready(k),'Site gate '+k);
    const s=this.ind[k];this.pay(B(s.priceRP),s.pricePD);this.opened.add(k);
    if(k==='nursery'&&!this.finishedHatch)this.hatchLeft=this.ind.nursery.hatchSec*1000;
    if(k==='lab'){this.labAt=this.now;this.afterLab=this.pd}
    this.log('open '+k);
  }
  target(i:number){
    requireOk(this.opened.has('garden')&&this.managed[i]&&this.garden!==i&&this.canMove<=this.now,'Garden');
    this.garden=i;this.canMove=this.now+1000*this.ind.garden.retargetCooldownSec;this.log('garden G'+(i+1));
  }
  get finishedHatch(){
    return this.count.every((n,i)=>this.managed[i]&&n>this.ind.nursery.maxTargetUnitsBeforeHatch);
  }
  eligible(i:number){return this.managed[i]&&this.count[i]<=this.ind.nursery.maxTargetUnitsBeforeHatch}
  hatch(i:number){
    requireOk(this.opened.has('nursery')&&this.hatchLeft===0&&this.eligible(i),'Hatch');
    this.add(i,1);this.assisted=false;
    if(!this.finishedHatch)this.hatchLeft=this.ind.nursery.hatchSec*1000;
    this.log('hatch G'+(i+1));
  }
  get quote(){return ceil(this.rate*B(this.ind.lab.priceInBaseSeconds),UNIT)}
  get maxTrade(){
    const price=this.quote,l=this.ind.lab;
    const legal=this.opened.has('lab')&&this.now>=this.canAnalyze&&price>0n;
    const possible=legal?this.rp/price:0n;
    const count=l.cooldownSec>0&&possible>1n?1n:possible;
    return {price,count,total:price*count,pd:B(l.awardPD)*count};
  }
  tradeMax(confirmed:bigint,expected:bigint){
    const offer=this.maxTrade;
    requireOk(offer.count>0n&&offer.price===confirmed&&offer.count===expected,'Lab offer changed. Review the new total.');
    this.exchange(confirmed,expected);
  }
  analyze(confirmed:bigint){this.exchange(confirmed,1n)}
  private exchange(confirmed:bigint,count:bigint){
    const l=this.ind.lab;
    requireOk(this.opened.has('lab')&&this.now>=this.canAnalyze&&confirmed===this.quote&&confirmed>0n,'Bad analysis');
    const award=B(l.awardPD)*count, total=B(this.analyses)+count;
    this.pay(confirmed*count);this.pd+=award;this.pdIn.lab+=award;
    this.canAnalyze=this.now+l.cooldownSec*1000;
    this.analyses=total<=B(Number.MAX_SAFE_INTEGER)?Number(total):total;
    this.log(count===1n?'analysis':'analysis ×'+count);
  }
  file(i:number){
    requireOk(this.opened.has('museum')&&!this.pages.has(i)&&this.count[i]>=this.goals[i],'Page gate');
    this.pay(0n,this.ind.museum.pagePD[i]);this.pages.add(i);this.log('page '+(i+1));
  }
  private tick(ms:number){
    const {clock,managedSecondsPerPD}=this.survey;
    let t=this.tickMs+ms;
    const n=Math.min(Math.max(0,clock.introTicks-Number(this.pdIn.clock)),Math.floor(t/(1000*managedSecondsPerPD)));
    t-=n*1000*managedSecondsPerPD;
    const period=clock.steadySec*1000;
    this.grant('clock',n+Math.floor(t/period));this.tickMs=t%period;
  }
  // An offline call represents a single durable departure/resume interval.
  settle(end:number,away=false){
    requireOk(Number.isSafeInteger(end),'Bad time');
    if(end<=this.now)return;
    const dt=end-this.now,clockCredit=away?Math.min(dt,this.capMs):dt;
    const credit=away?Math.min(dt,this.cfg.economy.offline.rpCapSec*1000):dt;
    this.creditedMs+=clockCredit;
    const o=this.cfg.economy.offline, rich=away?Math.min(credit,this.reservoir):credit;
    const efficiency=B(Math.min(10000,o.tailBps+this.meta.solarBps));
    const rate=this.automated;
    const payout=(ms:number)=>{
      const a=Math.min(ms,rich);
      return rate*(B(a)*10000n+B(ms-a)*efficiency)/10000000n;
    };
    const focusMs=Math.min(credit,Math.max(0,this.focusUntil-this.now));
    const [p,q]=factor(this.cfg.bonuses.focus.multiplier);
    this.gain(payout(credit)+payout(focusMs)*(p-q)/q);
    if(away)this.reservoir-=rich;
    else this.reservoir=Math.min(o.reservoirSec*1000,this.reservoir+credit*o.refillPerForegroundSec);
    if(this.managed.some(Boolean))this.tick(clockCredit);
    if(this.hatchLeft>0)this.hatchLeft=Math.max(0,this.hatchLeft-clockCredit);
    for(const [i,m] of this.manual.entries()){
      if(m&&m.end<=end){this.gain(m.amount);this.manual[i]=null}
    }
    // Restore only the missing fraction within the departure tier. Include any Focus
    // time inside that interval at its original multiplier. Never multiply a receipt.
    const r=this.cfg.bonuses.debrief;
    if(away&&dt>=r.minimumAwaySec*1000){
      this.receipt=undefined;
      const coveredMs=Math.min(credit,1000*(this.tier?.restoreSec??r.restoreSec));
      const missing=(ms:number)=>rate*B(ms)/1000n-payout(ms);
      const amount=missing(coveredMs)+missing(Math.min(focusMs,coveredMs))*(p-q)/q;
      if(amount>0n)this.receipt={id:end,amount,coveredMs,restoredMs:Math.max(0,coveredMs-rich),
        required:this.tier?.answers??r.answers,correct:0,tierSec:this.tier?.restoreSec??r.restoreSec};
    }
    this.now=end;
    if(away)this.log('return '+credit/1000+'s credited');
  }
  // Cumulative division pays the exact final remainder, even for 12 answers.
  release(id:number){
    const r=this.receipt;
    requireOk(r&&r.id===id&&r.correct<r.required,'No matching Debrief');
    const before=released(r);r.correct++;
    const delta=released(r)-before;
    this.gain(delta);
    if(r.correct===r.required)this.receipt=undefined;
    return delta;
  }
  cacheLeft(sec=this.now/1000){
    const day=tokyoDay(sec);
    return this.cfg.bonuses.dataCache.dailyLimit-(day>this.cacheDay?0:this.cacheUses);
  }
  redeem(k:Bonus,wallSec=this.now/1000){
    const b=this.cfg.bonuses,t=this.tier;
    requireOk(k==='focus'||k==='dataCache'||k==='supplyDrop'||k==='hatchAssist','Unknown bonus');
    const cost=B(b[k].costKP);
    requireOk(this.kp>=cost&&this.managed.some(Boolean),'KP or manager');
    if(k==='focus'){
      requireOk(this.now>=this.nextFocus&&this.now>=this.focusUntil,'Focus cooldown');
      this.focusUntil=this.now+(t?.focusSec??b.focus.durationSec)*1000;
      this.nextFocus=this.now+1000*Math.max(b.focus.cooldownSec,4*(t?.focusSec??b.focus.durationSec));
    }else if(k==='dataCache'){
      requireOk(this.now>=this.nextCache,'Cache cooldown');
      requireOk(this.cacheLeft(wallSec)>0,'Daily Data Cache limit');
      const day=tokyoDay(wallSec);
      if(day>this.cacheDay){this.cacheDay=day;this.cacheUses=0}
      this.cacheUses++;
      this.grant('cache',t?.cachePD??b.dataCache.awardPD);this.nextCache=this.now+b.dataCache.cooldownSec*1000;
    }else if(k==='supplyDrop'){
      requireOk(this.now>=this.nextSupply,'Supply cooldown');
      this.gain(this.automated*B(t?.supplySec??b.supplyDrop.baseSeconds));
      this.nextSupply=this.now+b.supplyDrop.cooldownSec*1000;
    }else{
      requireOk(this.hatchLeft>0&&!this.assisted&&this.count.some((_,i)=>this.eligible(i)),'Assist unavailable');
      this.hatchLeft=Math.max(0,this.hatchLeft-1000*(t?.hatchSec??b.hatchAssist.reduceSec));this.assisted=true;
    }
    this.kp-=cost;this.log(k);
  }
}
