// Distance-based cadence: turning, coasting against a wall or a reduced-motion
// teleport doesn't make a step. First foot lands shortly after walking starts.
export function makeFootstepMeter(stride=.69){
  let path=stride*.65;
  return {
    advance(distance){
      if(!Number.isFinite(distance)||distance<=0||distance>stride)return false;
      path+=distance;
      if(path<stride)return false;
      path-=stride;return true;
    },
    reset(){path=stride*.65;},
  };
}

export function createFootstepAudio(){
  const Audio=window.AudioContext??window.webkitAudioContext;
  if(!Audio)return null;
  let context;
  try{context=new Audio();}catch{return null;}
  const output=context.createGain(),filter=context.createBiquadFilter(),pan=context.createStereoPanner?.();
  output.gain.value=.21;
  filter.type="lowpass";filter.frequency.value=1250;filter.Q.value=.22;
  if(pan){filter.connect(pan);pan.connect(output);}else filter.connect(output);
  output.connect(context.destination);
  const duration=.145;
  const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
  const data=buffer.getChannelData(0);
  let seed=1234,smoothed=0;
  for(let i=0;i<data.length;i++){
    const t=i/context.sampleRate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=seed/0x80000000-1;
    smoothed=.54*smoothed+.46*n;
    const heel=Math.exp(-32*t)*(1-Math.exp(-250*t));
    const toe=t>.035?Math.exp(-56*(t-.035))*(1-Math.exp(-165*(t-.035))):0;
    data[i]=(smoothed*(.63*heel+.29*toe)+Math.sin(t*2*Math.PI*118)*.2*heel)*(1-t/duration);
  }
  let foot=false;
  return {
    resume(){if(context.state==="suspended")void context.resume().catch(()=>{});},
    play(){
      if(context.state!=="running"||document.hidden)return;
      const step=context.createBufferSource();
      step.buffer=buffer;step.playbackRate.value=foot?1.045:.972;
      if(pan)pan.pan.setValueAtTime(foot?.16:-.16,context.currentTime);
      foot=!foot;step.connect(filter);step.onended=()=>step.disconnect();step.start();
    },
    close(){void context.close().catch(()=>{});},
  };
}
