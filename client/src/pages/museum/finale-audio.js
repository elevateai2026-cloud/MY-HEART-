// Original synthesized stone, dust, bass and ember textures. No media requests.
export function createFinaleAudio(){
  const Audio=window.AudioContext??window.webkitAudioContext;
  if(!Audio)return null;
  try{
    const ctx=new Audio(),master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();
    master.gain.value=.23;compressor.threshold.value=-20;compressor.ratio.value=4;master.connect(compressor);compressor.connect(ctx.destination);
    const reverb=ctx.createConvolver(),wet=ctx.createGain(),impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.8),ctx.sampleRate);
    for(let channel=0;channel<2;channel++){const samples=impulse.getChannelData(channel);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/samples.length,3.3);}
    reverb.buffer=impulse;wet.gain.value=.21;reverb.connect(wet);wet.connect(master);
    const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
    let low=0;for(let i=0;i<data.length;i++){low=.96*low+.04*(Math.random()*2-1);data[i]=low*2+(Math.random()*2-1)*.22;}
    const sources=new Set();let phase=-1;
    function track(source){sources.add(source);source.onended=()=>sources.delete(source);}
    function noise(length,gain,frequency,delay=0,pan=0){
      const at=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),a=ctx.createGain(),p=ctx.createStereoPanner();
      s.buffer=buffer;s.loop=true;f.type="lowpass";f.frequency.value=frequency;p.pan.value=pan;
      s.connect(f);f.connect(a);a.connect(p);p.connect(master);
      a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(gain,at+.025);a.gain.exponentialRampToValueAtTime(.0001,at+length);track(s);s.start(at);s.stop(at+length+.05);
    }
    function bass(length,gain,hz){
      const at=ctx.currentTime,s=ctx.createOscillator(),a=ctx.createGain();s.frequency.setValueAtTime(hz,at);s.frequency.exponentialRampToValueAtTime(31,at+length);s.connect(a);a.connect(master);a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(gain,at+.04);a.gain.exponentialRampToValueAtTime(.0001,at+length);track(s);s.start(at);s.stop(at+length+.05);
    }
    // Resonant metal/stone impacts and soft bell partials, with a short room tail.
    function resonance(hz,length,gain,delay=0,pan=0,ratios=[1,2.01,3.97]){
      const at=ctx.currentTime+delay,position=ctx.createStereoPanner();position.pan.value=pan;
      position.connect(master);position.connect(reverb);
      ratios.forEach((ratio,i)=>{
        const oscillator=ctx.createOscillator(),envelope=ctx.createGain(),end=at+length/(1+i*.29);
        oscillator.frequency.value=hz*ratio;oscillator.connect(envelope);envelope.connect(position);
        envelope.gain.setValueAtTime(.0001,at);envelope.gain.exponentialRampToValueAtTime(gain/(1+i*1.6),at+.018);
        envelope.gain.exponentialRampToValueAtTime(.0001,end);track(oscillator);oscillator.start(at);oscillator.stop(end+.03);
      });
    }
    function stop(){wet.gain.cancelScheduledValues(ctx.currentTime);wet.gain.setValueAtTime(0,ctx.currentTime);for(const s of sources){try{s.stop();}catch{/* already ended */}}sources.clear();phase=-1;}
    return {resume(){void ctx.resume().catch(()=>{});},stop,close(){stop();void ctx.close().catch(()=>{});},tick(t){
      const next=t<.5?0:t<6?1:t<11?2:t<23?3:t<24?4:t<28?5:t<34?6:7;
      if(next===phase)return;phase=next;
      if(next!==4)wet.gain.setTargetAtTime(.21,ctx.currentTime,.035);
      if(next===1){noise(.24,.30,2100,0,-.45);noise(.65,.20,800,.24,.6);noise(.8,.18,1600,.55,-.2);resonance(94,.55,.12,.24,-.4,[1,1.73,2.81]);noise(3.8,.16,160,.5);noise(.35,.3,1900,2.2,.7);noise(.65,.25,850,3.6,-.5);}
      if(next===2){noise(3.4,.62,400);bass(3.2,.22,65);noise(.45,.5,1400,.2,.65);noise(.85,.4,900,1.1,-.7);noise(.65,.45,650,2.1,.5);resonance(52,1.1,.2,.12,.4,[1,1.48,2.11]);resonance(71,.9,.13,1.1,-.6,[1,1.73,2.81]);noise(1.35,.5,430,3.2,.2);resonance(44,1.3,.22,3.3,.2,[1,1.48,2.17]);}
      if(next===3){noise(10.9,.32,240);bass(10.7,.34,90);noise(2.9,.4,620,2.7,-.55);noise(3.2,.42,950,5.2,.55);noise(2.6,.42,1400,8.3,0);resonance(66,4.3,.15,6,0,[1,1.49,2.02]);}
      if(next===4){stop();phase=4;}
      if(next===5){noise(3.4,.8,1000);bass(2.8,.7,105);noise(.65,.5,3400,.07,.7);noise(.9,.42,1900,.12,-.8);resonance(41,2.3,.3,0,0,[1,1.52,2.9]);}
      if(next===6){
        noise(1.8,.06,2600);
        [261.63,329.63,392,523.25,659.25].forEach((hz,i)=>resonance(hz,2.8,.055,i*.54,(i%2?1:-1)*.3,[1,2.01,3.98]));
      }
    }};
  }catch{return null;}
}
