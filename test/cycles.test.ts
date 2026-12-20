import assert from 'node:assert/strict';
import test from 'node:test';
import {config,Station,UNIT} from '../src/engine.ts';
import {cycle,cycleLabel,hireTimes} from '../src/cycles.ts';
import {fresh,pack,unpack,elapse} from '../src/save.ts';

function displayed(amount:bigint){
  const [whole,part='']=cycleLabel(amount).slice(1,-3).replaceAll(',','').split('.');
  return BigInt(whole)*UNIT+BigInt(part.padEnd(12,'0'));
}
test('sum of the visible cycle labels equals continuous wallet income for each row',()=>{
  for(const [i,units] of [5,10,25,50,100].entries()){
    const s=new Station(config(),{studyBps:137,grantBps:250});
    // Only this row contributes. Garden's separate passive income would
    // contaminate the measurement, so apply its target without other sources.
    s.count[i]=units;s.managed[i]=true;s.garden=i;
    const start=1733;s.now=start;
    const duration=s.survey.generators[i].cycleSec*1000;
    s.focusUntil=start+duration*2;
    const before=s.raw;
    let total=0n;
    for(let n=0;n<8;n++){
      const x=cycle(s,i,start);
      assert.equal(x.phase,0);
      total+=displayed(x.amount);
      const prev=s.raw;
      s.settle(s.now+duration/2);
      assert.equal(cycle(s,i,start).phase,duration/2);
      assert.ok(s.raw>prev&&s.raw<prev+x.amount,'wallet advances during the cycle');
      s.settle(s.now+duration/2);
    }
    const diff=total-(s.raw-before);
    assert.ok((diff<0n?-diff:diff)<=8n*UNIT/2000n,'G'+(i+1)+' exceeded half a thousandth per label');
  }
});
test('manual amount is locked at launch, survives extra units, and pays once',()=>{
  const s=new Station(config());s.gain(500n*UNIT);s.buy(0,4);
  const x=cycle(s,0,0);assert.equal(x.active,false);assert.equal(cycleLabel(x.amount),'+20 RP');
  s.launch(0);s.settle(1250);s.buy(0);const before=s.raw;
  const m=cycle(s,0,0);assert.equal(m.phase,1250);assert.equal(m.remaining,4);
  assert.equal(m.amount,x.amount);s.settle(4999);assert.equal(s.raw,before);
  s.settle(5000);s.settle(10000);assert.equal(s.raw-before,displayed(m.amount));
  assert.equal(cycleLabel(cycle(s,0,0).amount),'+50 RP');
});
test('hire timestamps preserve phase through reopen, with an epoch fallback for old saves',()=>{
  const g=fresh(7000),s=g.s;s.gain(1000n*UNIT);s.buy(0,10);elapse(g,8311);s.hire(0);
  const hires=[s.now];s.buy(1);elapse(g,10511);s.hire(1);hires.push(s.now);
  const restored=unpack(pack(g));elapse(restored,10511+28800000+975,true);
  const times=hireTimes(restored.s,JSON.stringify(hires));
  assert.equal(cycle(restored.s,0,times[0]!).phase,3175);
  assert.equal(cycle(restored.s,1,times[1]!).phase,975);
  assert.deepEqual(hireTimes(restored.s,'invalid'),[0,0,null,null,null]);
});
