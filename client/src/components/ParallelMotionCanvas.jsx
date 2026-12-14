import { useEffect,useRef } from "react";

const tau=Math.PI*2;
const clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=(a,b,n)=>{const x=clamp((n-a)/(b-a));return x*x*(3-2*x);};
const random=(n)=>{const m=Math.sin(n*127.1+311.7)*43758.5453;return m-Math.floor(m);};
const mix=(a,b,x)=>a+(b-a)*x;
const easeIn=(n)=>n*n;
const colors=[[232,171,93],[105,215,221],[165,105,241]];
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${clamp(a)})`;

function tiltedPoint(angle,radius,tilt,azimuth) {
  const x=Math.cos(angle)*radius, y=Math.sin(angle)*radius*Math.cos(tilt);
  return [x*Math.cos(azimuth)-y*Math.sin(azimuth),x*Math.sin(azimuth)+y*Math.cos(azimuth)];
}
function ring(ctx,x,y,radius,tilt,azimuth,phase,alpha,color,detailed=false){
  const p=(a,r=radius)=>tiltedPoint(a,r,tilt,azimuth);
  const begin=phase+.07, end=phase+tau-.12;
  ctx.beginPath();
  for(let i=0;i<=96;i++){
    const [px,py]=p(mix(begin,end,i/96));
    if(i)ctx.lineTo(x+px,y+py);else ctx.moveTo(x+px,y+py);
  }
  ctx.strokeStyle=rgba(color,alpha);ctx.lineWidth=detailed?1.45:.72;ctx.stroke();
  if(!detailed)return;
  ctx.beginPath();
  for(let i=0;i<48;i++){
    const a=phase+i*tau/48;
    const f=i%4===0?.914:.957;
    const [u,v]=p(a,radius*f),[j,k]=p(a);
    ctx.moveTo(x+u,y+v);ctx.lineTo(x+j,y+k);
  }
  ctx.strokeStyle=rgba(color,alpha*.71);ctx.lineWidth=.7;ctx.stroke();
  for(const a of [phase,phase+Math.PI*.98]){
    const [u,v]=p(a);
    ctx.beginPath();ctx.arc(x+u,y+v,2.35,0,tau);
    ctx.fillStyle=rgba(color,alpha);ctx.fill();
  }
}
function pointAt(a,b,c,d,p){
  const q=1-p;
  return q*q*q*a+3*q*q*p*b+3*q*p*p*c+p*p*p*d;
}
function glow(ctx,x,y,r,c,opacity){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,rgba(c,opacity));g.addColorStop(.23,rgba(c,opacity*.47));g.addColorStop(1,rgba(c,0));
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function drawPortal(ctx,w,h,t,staticFrame){
  const stage=staticFrame ? .77 : clamp(t/4.4), cx=w*.5,cy=h*.495;
  const unit=Math.min(w*.43,h*.52);
  const assembled=smooth(.03,.58,stage), open=smooth(.40,.91,stage);
  const radius=unit*mix(.55,.97,assembled)*mix(1,1.13,open);
  const energy=staticFrame?1:Math.sin(t*2.7)*.07+.93;
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  for(let j=0;j<3;j++){
    const direction=[-2.69,2.52,.14][j], spread=[.72,-.7,-.75][j];
    const outside=Math.min(w*.49,unit*1.85);
    const aX=cx+outside*Math.cos(direction),aY=cy+outside*.72*Math.sin(direction);
    const bX=cx+unit*1.23*Math.cos(direction+spread),bY=cy+unit*.84*Math.sin(direction+spread);
    const cX=cx+unit*.46*Math.cos(direction+1.43),cY=cy+unit*.46*Math.sin(direction+1.43);
    const from=smooth(.05+j*.04,.45+j*.07,stage);
    if(from<.015)continue;
    for(let i=0;i<28;i++){
      const n=(random(i+74*j)+t*(.35+j*.026))%1;
      const progress=easeIn(n);
      const wobble=Math.sin(t*2.7+random(i+420)*9)*unit*.019;
      const x=pointAt(aX,bX,cX,cx,progress), y=pointAt(aY,bY,cY,cy,progress)+wobble*(1-progress);
      const q=Math.max(0,progress-.018);
      const px=pointAt(aX,bX,cX,cx,q),py=pointAt(aY,bY,cY,cy,q)+wobble*(1-q);
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);
      ctx.strokeStyle=rgba(colors[j],from*(.33+.42*random(i+92))*Math.sin(Math.PI*n));
      ctx.lineWidth=.55+random(i+18)*1.25;ctx.stroke();
    }
  }
  glow(ctx,cx,cy,radius*1.25,colors[2],(.15+open*.16)*energy);
  ctx.restore();
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,radius*(.36+.10*open),0,tau);
  ctx.fillStyle=rgba([4,2,12],assembled*.98);ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  ring(ctx,cx,cy,radius*1.16,1.03,-.91+t*.26,t*-1.60,assembled*.73,colors[0],true);
  ring(ctx,cx,cy,radius*.96,1.19,.61-t*.19,t*2.12,assembled*.70,[238,195,129],true);
  ring(ctx,cx,cy,radius*.73,.82,-.36+t*.18,t*-1.38,assembled*.49,colors[2],true);
  ring(ctx,cx,cy,radius*(.47+.08*open),.14,-.2,t*1.15,assembled*(.42+open*.28),colors[2]);
  ring(ctx,cx,cy,radius*(.53+.06*open),.28,.22,t*-1.12,assembled*.32,colors[1]);
  for(let i=0;i<30;i++){
    const a=t*(1.35+random(i+9)*.53)+i*tau/30;
    const belt=radius*(.50+.082*random(i+134)+.05*open);
    const [x,y]=tiltedPoint(a,belt,.41,-.24);
    const [p,q]=tiltedPoint(a-.025,belt,.41,-.24);
    ctx.beginPath();ctx.moveTo(cx+p,cy+q);ctx.lineTo(cx+x,cy+y);
    ctx.strokeStyle=rgba(i%4===0?colors[1]:[207,148,252],assembled*(.15+.41*random(i+55)));
    ctx.lineWidth=.55+random(i+5);ctx.stroke();
  }
  for(let i=0;i<5;i++){
    const a=t*(.36+i*.11)+i*1.42;
    const [x,y]=tiltedPoint(a,radius*(.64+i*.095),.84,-.5+t*.11);
    glow(ctx,cx+x,cy+y,3.9+i*.7,colors[i%3],assembled*.75);
  }
  ctx.restore();
}
function drawGalaxy(ctx,w,h,t,index){
  const cx=w*.5,cy=h*.5;
  const r=Math.min(w*.47,h*.72),s=colors[index];
  const heading=[-.31,-.37,-.31][index], tilt=[.64,.66,.67][index];
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(let i=0;i<88;i++){
    const arm=i%2, unit=.13+.84*random(i+index*120);
    const spiral=unit*5.6+Math.PI*arm+(random(i+37)-.5)*.63;
    const spin=t*(.25-.17*unit);
    const [x,y]=tiltedPoint(spiral+spin,r*unit,tilt,heading);
    const fluctuation=.52+.48*Math.sin(t*1.35+i*1.8);
    const alpha=(1-unit*.61)*(.23+fluctuation*.53);
    const size=.35+random(i+8)*.84;
    ctx.fillStyle=rgba(i%9===0?[252,230,195]:s,alpha);
    ctx.beginPath();ctx.arc(cx+x,cy+y,size,0,tau);ctx.fill();
    if(i%16===0)glow(ctx,cx+x,cy+y,size*3.5,s,alpha*.31);
  }
  ctx.restore();
}

export default function ParallelMotionCanvas({type,index=0,className=""}){
  const canvasRef=useRef(null);
  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext("2d");
    if(!ctx)return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf=0,start=null,lastFrame=0,width=0,height=0,scale=1,visible=true,renderedTime=0;
    function frame(time){
      raf=0;
      if(!visible||document.hidden||motion.matches)return;
      if(start===null)start=time-renderedTime*1000;
      if(time-lastFrame>=24&&width&&height){
        renderedTime=(time-start)/1000;
        render(renderedTime);lastFrame=time;
      }
      if(type!=="portal"||renderedTime<3.8)raf=requestAnimationFrame(frame);
    }
    function render(t){
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,width,height);
      if(type==="portal")drawPortal(ctx,width,height,t,motion.matches);
      else if(!motion.matches)drawGalaxy(ctx,width,height,t,index);
    }
    function resize(){
      const rect=canvas.getBoundingClientRect();
      width=rect.width;height=rect.height;
      scale=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.max(1,Math.round(width*scale));
      canvas.height=Math.max(1,Math.round(height*scale));
      render(renderedTime);
    }
    function sync(){
      if(raf)cancelAnimationFrame(raf);
      raf=0;start=null;
      if(motion.matches||!visible||document.hidden){render(renderedTime);return;}
      raf=requestAnimationFrame(frame);
    }
    const observer=new ResizeObserver(resize);
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(canvas);intersection.observe(canvas);
    motion.addEventListener("change",sync);
    document.addEventListener("visibilitychange",sync);
    resize();sync();
    return()=>{
      cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();
      motion.removeEventListener("change",sync);
      document.removeEventListener("visibilitychange",sync);
    };
  },[type,index]);
  return <canvas aria-hidden="true" className={className} ref={canvasRef}/>;
}
