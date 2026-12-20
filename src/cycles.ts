import {B,UNIT,fmtRP,type Station} from './engine.ts';

// All values are read-only projections. Only Station.settle can credit a cycle.
export function rowRate(s:Station,i:number,at=s.now){
  const rate=s.row(i)*(10000n+B(s.meta.studyBps)+B(s.meta.grantBps))/10000n;
  return at<s.focusUntil?rate*B(s.cfg.bonuses.focus.multiplier):rate;
}
export function cycle(s:Station,i:number,hiredAt:number,at=s.now){
  const {cycleSec,cycleRP}=s.survey.generators[i],period=cycleSec*1000;
  const manual=s.manual[i],managed=s.managed[i];
  const start=managed?hiredAt:manual?manual.end-period:at;
  const elapsed=Math.max(0,at-start);
  const phase=managed?elapsed%period:Math.min(period,elapsed);
  // A manual survey snapshots the unboosted amount on launch. More units
  // bought while it runs apply to the following survey only.
  const amount=managed?rowRate(s,i,at)*B(cycleSec):
    manual?.amount??B(s.count[i])*B(cycleRP)*s.mult(i)*UNIT;
  return {phase,period,amount,remaining:Math.ceil((period-phase)/1000),
    end:managed?at+period-phase:manual?.end,active:managed||!!manual};
}
export function cycleLabel(amount:bigint){
  // Keep thousandths visible even when the wallet chip is abbreviated.
  const [whole,part]=fmtRP((amount+UNIT/2000n)/(UNIT/1000n)*(UNIT/1000n)).split('.');
  return '+'+B(whole).toLocaleString('en-US')+(part?'.'+part:'')+' RP';
}
// Version-3 saves predate per-row hire times. Existing rows use game epoch
// unless the device knows the time, or the last manager's timestamp is saved.
export function hireTimes(s:Station,stored:string){
  let values:unknown;
  try{values=JSON.parse(stored)}catch{}
  return s.managed.map((managed,i)=>{
    const t=Array.isArray(values)?values[i]:null;
    if(!managed)return null;
    if(Number.isSafeInteger(t)&&t>=0&&t<=s.now)return t as number;
    return i===s.managed.length-1?s.managerAt??0:0;
  });
}
