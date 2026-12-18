// Layer a heel knock, a softer sole contact, and a very short room tail.
// The gallery floor should sound hard, not like a bass note or a gravel loop.
export function writeStepSample(out,rate,seed){
  let low=0,mid=0;
  const echo1=Math.round(.019*rate),echo2=Math.round(.037*rate);
  for(let i=0;i<out.length;i++){
    const t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.038*(noise-low);mid+=.24*(noise-mid);
    const heel=Math.exp(-88*t)*(1-Math.exp(-1100*t));
    const toeAt=Math.max(0,t-.056);
    const toe=Math.exp(-61*toeAt)*(1-Math.exp(-390*toeAt));
    const strike=heel*((mid-low)*.46+noise*.055+Math.sin(t*2*Math.PI*158)*.12*Math.exp(-52*t));
    const sole=toe*((mid-low)*.26+low*.21);
    const room=(out[i-echo1]||0)*.12+(out[i-echo2]||0)*.075;
    out[i]=(strike+sole+room)*Math.min(1,(out.length-i)/(.05*rate));
  }
}

export function createFootstepAudio(){
  const Audio=window.AudioContext??window.webkitAudioContext;
  if(!Audio)return null;
  let context;
  try{context=new Audio();}catch{return null;}
  const bus=context.createGain(),tone=context.createBiquadFilter();
  bus.gain.value=.78;
  tone.type="lowpass";tone.frequency.value=3600;tone.Q.value=.32;
  tone.connect(bus);bus.connect(context.destination);
  const samples=Array.from({length:5},(_,i)=>{
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*.235),context.sampleRate);
    writeStepSample(buffer.getChannelData(0),context.sampleRate,1097+571*i);
    return buffer;
  });
  let i=0;
  return {
    resume(){if(context.state==="suspended")void context.resume().catch(()=>{});},
    play(foot,strength){
      if(context.state!=="running"||document.hidden)return;
      const voice=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner?.();
      voice.buffer=samples[i++%samples.length];
      voice.playbackRate.value=(foot==="left"?1.025:.98)+.014*(i%3);
      gain.gain.value=.38+.62*strength;
      voice.connect(gain);
      if(pan){pan.pan.value=foot==="left"?-.13:.13;gain.connect(pan);pan.connect(tone);}
      else gain.connect(tone);
      voice.onended=()=>{voice.disconnect();gain.disconnect();pan?.disconnect();};
      voice.start();
    },
    close(){void context.close().catch(()=>{});},
  };
}
