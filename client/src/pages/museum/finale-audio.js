// Original synthesized stone, dust, bass and ember textures. No media requests.
export function createFinaleAudio(){
  const Audio=window.AudioContext??window.webkitAudioContext;
  if(!Audio)return null;
  try{
    const ctx=new Audio(),master=ctx.createGain();master.gain.value=.22;master.connect(ctx.destination);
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
    function stop(){for(const s of sources){try{s.stop();}catch{/* already ended */}}sources.clear();phase=-1;}
    return {resume(){void ctx.resume().catch(()=>{});},stop,close(){stop();void ctx.close().catch(()=>{});},tick(t){
      const next=t<.5?0:t<4?1:t<8?2:t<12?3:t<13?4:t<17?5:t<23?6:7;
      if(next===phase)return;phase=next;
      if(next===1){noise(.24,.30,2100,0,-.45);noise(.65,.20,800,.24,.6);noise(.8,.18,1600,.55,-.2);}
      if(next===2){noise(3.4,.62,400);bass(3.2,.22,65);noise(.45,.5,1400,.2,.65);noise(.85,.4,900,1.1,-.7);noise(.65,.45,650,2.1,.5);}
      if(next===3){noise(3.75,.4,240);bass(3.7,.32,90);}
      if(next===4){stop();phase=4;}
      if(next===5){noise(3.4,.8,1000);bass(2.8,.7,105);noise(.65,.5,3400,.07,.7);noise(.9,.42,1900,.12,-.8);}
      if(next===6)noise(1.8,.08,2600);
    }};
  }catch{return null;}
}
