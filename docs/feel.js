// Every sound is synthesized here, so there is nothing to download.
let ctx                       ,out                   ;
let sound=true,buzz=true;
export function feelSettings(s        ,b        ){sound=s;buzz=b}
export const canBuzz=()=>typeof navigator.vibrate==='function';
// Browsers only start audio from a tap, so this runs on the first one.
export function wake(){
  if(!sound)return;
  try{
    if(!ctx){
      ctx=new AudioContext();out=ctx.createGain();out.gain.value=.34;
      const soft=ctx.createDynamicsCompressor();out.connect(soft);soft.connect(ctx.destination);
    }
    if(ctx.state!=='running')void ctx.resume().catch(()=>{});
  }catch{ctx=undefined}
}
function note(freq       ,at       ,len       ,type               ='triangle',vol=.5,to=freq){
  if(!ctx||!out)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;
  o.type=type;o.frequency.setValueAtTime(freq,t);if(to!==freq)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.03);
}
function rustle(at       ,len       ,freq       ,vol=.3){
  if(!ctx||!out)return;
  const size=Math.ceil(ctx.sampleRate*len),buffer=ctx.createBuffer(1,size,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<size;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/size);
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=buffer;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;g.gain.value=vol;
  src.connect(f);f.connect(g);g.connect(out);src.start(ctx.currentTime+at);
}
const vibrate=(pattern                )=>{if(buzz&&canBuzz())try{navigator.vibrate(pattern)}catch{}};
const step=(combo       )=>2**([0,2,4,7,9,12,14,16,19,21,24][Math.min(10,Math.max(0,combo-1))]/12);
// The times match the catch animation in style.css.
export const CATCH_MS=1250;
export function play(kind                                                                                                   ,combo=0){
  if(kind==='catch'||kind==='shiny')vibrate([1,330,18,260,22,260,22,150,55]);
  else if(kind==='miss')vibrate([35,40,35]);
  else if(kind==='hurt')vibrate([60,30,30]);
  else if(kind==='win'||kind==='evolve')vibrate([20,40,20,40,120]);
  else if(kind==='chest')vibrate([20,40,20,40,90]);
  else if(kind!=='step')vibrate(12);
  if(!sound||!ctx||ctx.state!=='running')return;
  if(kind==='step')rustle(0,.22,2400,.35);
  else if(kind==='tap')note(330,0,.08,'triangle',.4,240);
  else if(kind==='berry'){note(660,0,.09);note(990,.08,.16)}
  else if(kind==='miss')note(210,0,.24,'triangle',.45,140);
  else if(kind==='fled'){rustle(0,.4,1500,.5);note(240,.05,.35,'triangle',.35,110)}
  else if(kind==='chest')[523,659,784,1047].forEach((f,i)=>note(f,i*.07,.3));
  else if(kind==='hit'){rustle(0,.12,900,.7);note(330*step(combo),0,.16,'square',.16,165)}
  else if(kind==='hurt'){rustle(0,.16,420,.8);note(150,0,.25,'sawtooth',.14,70)}
  else if(kind==='ko'){rustle(0,.2,700,.7);[784,659,523,392].forEach((f,i)=>note(f,.08+i*.07,.14,'square',.13))}
  else if(kind==='win')[523,523,523,698,880,784,880,1047].forEach((f,i)=>note(f,[0,.12,.24,.36,.6,.78,.9,1.02][i],i===7?.7:.2,'triangle',.5));
  else if(kind==='evolve')[392,494,587,784,988,1175].forEach((f,i)=>note(f,i*.09,.45,'sine',.45));
  else if(kind==='camp')[392,523,659,784].forEach((f,i)=>note(f,i*.13,.55,'sine',.5));
  else{
    rustle(0,.28,1100,.45);
    note(170,.34,.09,'square',.13,120);note(170,.62,.09,'square',.13,120);note(1150,.9,.05,'square',.12);
    const k=step(combo);[523,659,784].forEach((f,i)=>note(f*k,1.05+i*.075,.32));
    if(kind==='shiny')[1568,1976,2349,3136,2637,3136].forEach((f,i)=>note(f,1.3+i*.085,.35,'sine',.32));
  }
}
