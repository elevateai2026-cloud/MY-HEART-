import {useEffect,useRef} from "react";
import {createPetalFinale} from "./seal-constellation";
import {sealGreetingAt,sealGreetingLeavesAt} from "./seal-timing";

const tau=Math.PI*2;
const palettes=[
  ["#ffbbb3","#a3304b","#390a1c","#fff0cb"],["#f78fa5","#ad244b","#40091f","#ffceda"],
  ["#ffbacc","#c14e6b","#590b29","#ffe5e7"],["#e97871","#9c1735","#350710","#fbc59c"],
  ["#bd526d","#791334","#320718","#ea9db5"],
];
const greetingPalettes=[
  ["#ffc5bd","#ef7797","#9e3557","#fff2da"],
  ["#ffb4c6","#e66b90","#96294f","#ffe0e5"],
  ["#ffcab9","#ee829a","#a7385a","#fff0d5"],
];
const silhouettes=[
  "M58 116C45 105 17 91 11 67C5 52 14 37 18 27C32 7 53 12 63 21C75 14 93 18 106 31C127 54 104 87 82 104Q68 112 58 116Z",
  "M61 116C43 101 16 94 12 67C5 52 16 28 32 19C46 11 70 25 83 19C98 11 121 34 113 58C106 80 82 101 61 116Z",
  "M58 117C42 108 25 96 12 82C-2 61 10 43 19 34C35 21 61 25 82 15C96 7 115 19 114 41C115 72 91 101 58 117Z",
];

function petalSprite(index){
  const sprite=document.createElement("canvas");
  const side=index>=palettes.length?128:208;
  sprite.width=sprite.height=side;
  const ctx=sprite.getContext("2d");
  const scale=side/128;
  ctx.scale(scale,scale);
  const [rim,body,shadow,glint]=index<10?palettes[index%palettes.length]:greetingPalettes[index-10];
  const outline=new Path2D(silhouettes[index%3]);
  const wash=ctx.createLinearGradient(24,12,76,116);
  wash.addColorStop(0,rim);wash.addColorStop(.35,body);wash.addColorStop(.78,shadow);wash.addColorStop(1,body);
  ctx.fillStyle=wash;ctx.fill(outline);
  ctx.save();ctx.clip(outline);
  const foldedEdge=ctx.createLinearGradient(32,12,93,66);
  foldedEdge.addColorStop(0,glint);foldedEdge.addColorStop(.54,rim);foldedEdge.addColorStop(1,shadow);
  ctx.fillStyle=foldedEdge;
  ctx.fill(new Path2D("M6 61C14 24 32 3 66 15S104 14 121 32C102 33 103 50 88 58C65 71 52 38 32 42Q18 44 6 61Z"));
  const fold=ctx.createRadialGradient(93,85,1,81,74,57);
  fold.addColorStop(0,shadow);fold.addColorStop(1,"transparent");
  ctx.globalAlpha=.46;ctx.fillStyle=fold;ctx.fillRect(0,0,128,128);
  ctx.globalAlpha=.30;ctx.strokeStyle=glint;ctx.lineWidth=.65;
  for(let i=0;i<10;i++){
    const x=12+i*10.4;
    ctx.beginPath();ctx.moveTo(60+i*.7,111);
    ctx.bezierCurveTo(40+i*4,91,x+8,66,x,31+Math.abs(i-4)*3);
    ctx.stroke();
  }
  ctx.globalAlpha=.43;ctx.lineWidth=1.3;
  ctx.stroke(new Path2D("M10 56C21 29 48 30 65 48S102 59 111 36"));
  ctx.restore();
  ctx.lineWidth=1.15;ctx.globalAlpha=.64;ctx.strokeStyle=rim;ctx.stroke(outline);
  return sprite;
}

function particles(count,mobile){
  let seed=93171;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  return Array.from({length:count},(_,i)=>{
    const layer=i<(mobile?19:34)?0:i<count-9?1:2;
    const size=layer===0?8+rnd()*19:layer===1?23+rnd()*34:60+rnd()*69;
    return {
      layer,size,angle:rnd()*tau,
      start:layer===0?1.29+rnd()*1.62:layer===1?2.13+rnd()*1.26:2.87+rnd()*1.24,
      duration:layer===2?1.37+rnd()*.68:2+rnd()*1.15,
      reach:layer===2?.73+rnd()*.65:.33+rnd()*.56,spin:(rnd()-.5)*10,
      sway:rnd()*tau,icon:Math.floor(rnd()*palettes.length)+(layer===0?palettes.length:0),
    };
  });
}
const unit=x=>Math.max(0,Math.min(x,1));
const ease=x=>x*x*(3-2*x);
const mix=(a,b,x)=>a+(b-a)*x;

export default function SealPetals({origin,duration,playbackRate}){
  const canvas=useRef(null);
  useEffect(()=>{
    const el=canvas.current,ctx=el.getContext("2d",{alpha:true});
    if(!ctx)return;
    const sprites=Array.from({length:palettes.length*2+greetingPalettes.length},(_,i)=>petalSprite(i));
    let width,height,dpr,frame;
    const start=performance.now();
    const phone=el.clientWidth<670;
    const low=phone||Boolean(navigator.connection?.saveData);
    const petals=particles(low?45:83,low);
    const finale=createPetalFinale(low);
    function resize(){
      width=el.clientWidth;height=el.clientHeight;
      dpr=Math.min(devicePixelRatio||1,low?1.35:1.75);
      el.width=Math.max(1,Math.round(width*dpr));el.height=Math.max(1,Math.round(height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function draw(now){
      const elapsed=now-start;
      const t=elapsed*playbackRate/1000;
      ctx.clearRect(0,0,width,height);
      if(elapsed>=duration)return;
      const sweep=ease(unit((t-1.43)/1.32));
      const cx=mix(origin.x,width*.5,sweep),cy=mix(origin.y,height*.46,sweep);
      const spreadX=Math.min(width*.67,height*1.0),spreadY=Math.min(height*.69,width*.96);
      const end=ease(unit((duration*playbackRate/1000-t)/.7));
      for(const p of petals){
        const q=(t-p.start)/p.duration;
        if(q<=0||q>=1)continue;
        const phase=p.angle+q*(p.layer===2?3.3:6.1);
        const spread=(.055+q*q*.66+q*.34)*p.reach;
        const drift=Math.sin(q*9+p.sway)*(.02+q*.035);
        const x=cx+Math.cos(phase)*spreadX*spread+drift*width;
        const y=cy+Math.sin(phase)*spreadY*spread*.72+q*q*height*(p.layer===2?.19:.09);
        const flip=Math.cos(p.sway+q*(4+p.spin*.27));
        const fold=.26+.74*Math.abs(flip);
        const size=p.size*(phone?.8:1)*mix(.39,p.layer===2?1.94:1.19,q);
        ctx.save();
        ctx.translate(x,y);ctx.rotate(phase*.48+p.sway+p.spin*q*.3);
        ctx.scale((flip<0?-1:1)*fold,1);
        ctx.globalAlpha=ease(unit(q/.16))*ease(unit((1-q)/.28))*end*(p.layer===0?.72:.96);
        ctx.drawImage(sprites[p.icon],-size*.5,-size*.5,size,size);
        ctx.restore();
      }
      // Gold pollen following the inner current; no flashes or full-screen blur.
      ctx.fillStyle="#f8c88a";
      for(let i=0;i<(low?18:32);i++){
        const q=(t-1.57-(i%13)*.074)/2.65;
        if(q<=0||q>=1)continue;
        const angle=i*2.39996+q*7;
        const rad=(.03+q*.69)*(.32+(i*13%67)/100);
        ctx.globalAlpha=Math.sin(Math.PI*q)*end*(.22+(i%4)*.14);
        ctx.beginPath();
        ctx.ellipse(cx+Math.cos(angle)*spreadX*rad,cy+Math.sin(angle)*spreadY*rad*.67,1+i%4*.64,.58+i%3*.65,angle,0,tau);
        ctx.fill();
      }
      ctx.globalAlpha=1;
      finale(ctx,sprites,t,width,height);
      const phase=t<4.64?"gather":t<5.27?"rose":t<sealGreetingAt?"morph":t<sealGreetingLeavesAt?"greeting":"release";
      if(el.dataset.roseFinalePhase!==phase)el.dataset.roseFinalePhase=phase;
      frame=requestAnimationFrame(draw);
    }
    resize();window.addEventListener("resize",resize);frame=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);ctx.clearRect(0,0,width,height);};
  },[origin,duration,playbackRate]);
  return <canvas className="rose-film-petal-depth" data-rose-petal-depth ref={canvas}/>;
}
