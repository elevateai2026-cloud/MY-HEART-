import {gpu} from "./gpu";
import {paper} from "./paper";
import {bindCamera} from "./camera";

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const ease=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
const duration=12.8;
// Compress the automatic opener; the Replay control still plays the uncut scene.
const openingRate=2.65;

export function mount(host, data, phrase, report){
  let canvas,renderer,gl,frame=0,last=0,slow=0,quality=1,disposed=false, introRate=openingRate;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const home={x:data.width*.5,y:data.height*.5,z:1};
  const target={...home},camera={...home};
  const s={w:1,h:1,px:-1e4,py:-1e4,push:0,time:reduced.matches?duration:0,
    wave:1,ripple:1,scatter:0,start:0,end:data.count};
  let hovering=false,burst=5,base,limit,velocity=[0,0],notifyAt=0;
  const wake=()=>{
    if(!frame&&!document.hidden&&!disposed)frame=requestAnimationFrame(draw);
  };
  function resize(){
    s.w=Math.max(1,host.clientWidth);
    s.h=Math.max(1,host.clientHeight);
    base=Math.min(s.w/data.width,s.h/data.height);
    // The smallest lines reach 24 CSS px of ink. A larger phrase
    // still fits on a phone at a slightly lower magnification.
    limit=Math.ceil(24/(base*data.dy*.5*.835));
    target.z=Math.min(target.z,limit);
    const ceiling=gl?2.25:2.6;
    s.dpr=Math.min(Math.sqrt(4000000/(s.w*s.h)),Math.max(1,Math.max(gl?1.35:1.45,Math.min(ceiling,devicePixelRatio))*quality));
    const width=Math.round(s.w*s.dpr), height=Math.round(s.h*s.dpr);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    wake();
  }
  function configure(useGPU){
    renderer?.dispose();
    canvas=document.createElement("canvas");
    canvas.setAttribute("aria-hidden","true");
    gl=useGPU && canvas.getContext("webgl2",{alpha:true,antialias:false,preserveDrawingBuffer:true,depth:false,stencil:false});
    if(gl){
      try {renderer=gpu(gl,data,phrase);}
      catch {renderer=null;return configure(false);}
      canvas.addEventListener("webglcontextlost",lost);
      canvas.addEventListener("webglcontextrestored",restore);
    }else renderer=paper(canvas.getContext("2d"),data,phrase);
    host.replaceChildren(canvas);
    resize();
  }
  function lost(event){
    event.preventDefault();
    renderer=null;
    // While the browser recovers, keep the same camera on a 2D canvas.
    backup=canvas;
    configure(false);
  }
  let backup;
  function restore(){
    if(disposed)return;
    renderer.dispose();
    canvas=backup;
    backup=null;
    gl=canvas.getContext("webgl2");
    try{renderer=gpu(gl,data,phrase);}
    catch{renderer=null;return configure(false);}
    host.replaceChildren(canvas);
    resize();
  }
  function bounds(){
    const scale=target.z*base;
    const rx=Math.max(0,home.x-s.w*.44/scale);
    const ry=Math.max(0,home.y-s.h*.44/scale);
    target.x=clamp(target.x,home.x-rx,home.x+rx);
    target.y=clamp(target.y,home.y-ry,home.y+ry);
  }
  function reset(immediate=false){
    velocity=[0,0];
    Object.assign(target,home);
    if(immediate)Object.assign(camera,home);
  }
  function finish(){
    if(s.time<duration || burst<4.6){
      s.time=duration;burst=5;s.wave=1;reset(true);
    }
  }
  function action(name){
    finish();
    if(name==="replay"&&!reduced.matches){s.time=0;last=0;introRate=1;reset(true);}
    if(name==="reset")reset();
    if(name==="scatter"&&!reduced.matches){reset();burst=0;}
    if(name==="wave")s.wave=0;
    if(name==="in"||name==="out")zoom(name==="in"?1.8:1/1.8,s.w/2,s.h/2);
    notifyAt=0;
    wake();
  }
  function zoom(factor,x,y){
    finish();
    velocity=[0,0];
    const z=clamp(target.z*factor,1,limit);
    const delta=(1/target.z-1/z)/base;
    target.x+=(x-s.w/2)*delta;
    target.y+=(y-s.h/2)*delta;
    target.z=z;
    if(z===1)reset();
    bounds();wake();
  }
  function pan(x,y){
    finish();
    target.x-=x/(target.z*base);
    target.y-=y/(target.z*base);
    bounds();wake();
  }
  function pointer(x,y,over,touch=false){
    if(reduced.matches)return;
    if(over||touch){s.px=x;s.py=y;}
    hovering=over;
    if(touch)s.ripple=0;
    wake();
  }
  function draw(now){
    frame=0;
    const dt=last?Math.min(.75,(now-last)/1000):0;
    if(last && dt>.038 && ++slow===14 && quality>.65){quality*=.79;slow=0;resize();}
    last=now;
    s.time=Math.min(duration,s.time+dt*introRate);
    burst+=dt;
    s.scatter=ease((burst-.45)/1.55)*(1-ease((burst-2.28)/2.25));
    s.wave=Math.min(1,s.wave+dt*.53);
    s.ripple=Math.min(1,s.ripple+dt*1.25);
    const force=hovering && s.time>=duration && burst>4.6?1:0;
    s.push+=(force-s.push)*(1-Math.exp(-dt*13));
    const intro=s.time<duration;
    const moving=Math.abs(velocity[0])+Math.abs(velocity[1])>.9;
    if(moving){
      pan(velocity[0]*dt,velocity[1]*dt);
      velocity=velocity.map(v=>v*Math.exp(-dt*7));
    }
    bounds();
    if(intro){
      const dive=ease((s.time-8.05)/1.82)*(1-ease((s.time-10.85)/1.9));
      camera.z=(1+.13*(1-ease((s.time-4)/3.45))) * Math.pow(limit*.69,dive);
      camera.x=home.x+(data.fx-home.x)*ease(dive*1.7);
      camera.y=home.y+(data.fy-home.y)*ease(dive*1.7);
      if(s.time>=6.45)s.wave=clamp((s.time-6.45)/1.65,0,1);
    }else{
      const f=reduced.matches?1:1-Math.exp(-dt*16);
      const z=camera.z+(target.z-camera.z)*f;
      // Interpolate screen translations, preserving the point under the cursor.
      for(const key of ["x","y"]) camera[key]+=(target[key]-camera[key])*f*target.z/z;
      camera.z=z;
    }
    Object.assign(s,camera,{scale:camera.z*base});
    s.visibleCount=Math.min(data.count,1+Math.floor(data.count*clamp((s.time-1.28)/3.65,0,1)**4));
    const range=s.h/(2*s.scale)+data.dy+12/s.scale;
    const all=s.scatter>0||s.time<7.5;
    s.start=all?0:data.row(s.y-range);
    s.end=all?data.count:data.row(s.y+range);
    renderer.draw(s);
    const approaching=(Math.abs(camera.x-target.x)+Math.abs(camera.y-target.y))*s.scale>.01 ||
      Math.abs(camera.z-target.z)>.0001 || Math.abs(s.push-force)>.001;
    const busy=intro || burst<4.6 || moving || approaching || s.ripple<1 || s.wave<1;
    if(now>=notifyAt || !busy){
      report({count:s.visibleCount,zoom:camera.z,limit,intro,reveal:s.time>=6.55,reduced:reduced.matches});
      notifyAt=now+65;
    }
    if(busy)wake();
    else last=0;
  }
  function visibility(){
    last=0;
    if(document.hidden){cancelAnimationFrame(frame);frame=0;}
    else wake();
  }
  function motion(){
    if(reduced.matches){finish();hovering=false;s.push=0;s.wave=s.ripple=1;velocity=[0,0];}
    wake();
  }
  configure(true);
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  const unbind=bindCamera(host,{zoom,pan,pointer,action,
    zoomed:()=>target.z>1, coast:(x,y)=>{velocity=reduced.matches?[0,0]:[x,y];wake();}});
  document.addEventListener("visibilitychange",visibility);
  reduced.addEventListener("change",motion);
  return {action,dispose(){
    disposed=true;
    cancelAnimationFrame(frame);
    observer.disconnect();unbind();
    reduced.removeEventListener("change",motion);
    document.removeEventListener("visibilitychange",visibility);
    for(const c of [canvas,backup])if(c){
      c.removeEventListener("webglcontextlost",lost);
      c.removeEventListener("webglcontextrestored",restore);
    }
    renderer.dispose();
    host.replaceChildren();
  }};
}
