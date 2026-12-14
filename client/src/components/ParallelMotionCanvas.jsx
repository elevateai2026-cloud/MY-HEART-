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
const aurora = [[166,85,255],[255,81,172],[60,216,251],[255,188,113]];
function drawAurora(ctx,w,h,t,stage,cx,cy,unit){
  const gather=smooth(.03,.68,stage), surge=smooth(.65,.98,stage);
  const reach=Math.hypot(w*.61,h*.60);
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  for(let i=0;i<190;i++){
    const depth=.15+random(i+581)*.85;
    const x=(random(i+910)*w+(t*12*depth))%w;
    const y=random(i+772)*h;
    const shimmer=.57+.43*Math.sin(t*2.6+i*1.31);
    ctx.fillStyle=rgba(i%12===0?aurora[i%4]:[222,203,255],depth*(.15+shimmer*.47));
    ctx.beginPath();ctx.arc(x,y,.36+depth*(i%13===0?1.23:.68),0,tau);ctx.fill();
    if(i%19===0){
      ctx.fillRect(x-3*depth,y-.26,6*depth,.52);
      ctx.fillRect(x-.26,y-3*depth,.52,6*depth);
    }
  }
  for(let arm=0;arm<6;arm++){
    const color=aurora[arm%4], base=arm*tau/6+t*.34;
    const head=unit*(.47+surge*.05);
    const pos=(v,offset=0)=>{
      const angle=base+v*2.48+Math.sin(v*9.2-t*1.8+arm)*.055+offset;
      const rad=head+Math.pow(v,1.29)*(reach-head);
      return [cx+Math.cos(angle)*rad,cy+Math.sin(angle)*rad*.59];
    };
    const [gx,gy]=pos(.83);
    const gradient=ctx.createLinearGradient(cx,cy,gx,gy);
    gradient.addColorStop(0,rgba(color,.04));
    gradient.addColorStop(.20,rgba(color,.22+gather*.30));
    gradient.addColorStop(.58,rgba(color,.13+gather*.20));
    gradient.addColorStop(1,rgba(color,0));
    for(let thread=0;thread<3;thread++){
      ctx.beginPath();
      for(let j=0;j<=44;j++){
        const [x,y]=pos(j/44,(thread-1)*.03);
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.lineWidth=thread===0?4.4:thread===1?1.1:.46;
      ctx.globalAlpha=thread===0?.21:thread===1?.79:.53;
      ctx.strokeStyle=gradient;ctx.stroke();
    }
    ctx.globalAlpha=1;
    for(let j=0;j<22;j++){
      const v=(random(j+arm*51+771)+1-t*(.14+arm*.008)%1)%1;
      const scatter=(random(j+arm*63+181)-.5)*.20;
      const [x,y]=pos(v,scatter),[px,py]=pos(Math.min(1,v+.013+gather*.013),scatter);
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);
      ctx.lineWidth=.42+random(j+712)*1.38;
      ctx.strokeStyle=rgba(j%5===0?[255,215,186]:color,Math.sin(Math.PI*v)*(.22+gather*.42));
      ctx.stroke();
    }
  }
  glow(ctx,cx-unit*.92,cy+unit*.4,unit*1.7,aurora[1],.16+gather*.11);
  glow(ctx,cx+unit*1.23,cy-unit*.27,unit*1.8,aurora[2],.13+gather*.11);
  glow(ctx,cx,cy,unit*1.38,aurora[0],.19+surge*.18);
  ctx.restore();
}
function drawEventHorizon(ctx,cx,cy,rad,t,assembled,open){
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  const primary=rad*(.51+open*.13);
  for(let band=0;band<8;band++){
    const color=aurora[band%4], r=primary*(1+band*.041), spin=t*(band%2===0?1.18:-.83)+band*1.83;
    ctx.beginPath();
    for(let j=0;j<=72;j++){
      const a=spin+j*tau*.64/72;
      const rr=r*(1+.041*Math.sin(a*5-t*3+band));
      const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.88;
      if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.lineWidth=band%3===0?3.1:1.15;
    ctx.strokeStyle=rgba(color,(.44+open*.42)*assembled);ctx.stroke();
  }
  for(let j=0;j<3;j++){
    const a=t*1.6+j*tau/3;
    const charge=.50+.50*Math.sin(t*3.8+j);
    const x=cx+Math.cos(a)*primary,y=cy+Math.sin(a)*primary*.89;
    glow(ctx,x,y,rad*(.095+charge*.065),aurora[j],assembled*(.34+open*.31));
  }
  for(let j=0;j<54;j++){
    const angle=j*tau/54+t*1.24,pos=primary*(.98+random(j+911)*.30);
    const x=cx+Math.cos(angle)*pos,y=cy+Math.sin(angle)*pos*.88;
    ctx.fillStyle=rgba(j%8===0?[255,230,179]:aurora[j%4],assembled*(.28+random(j+19)*.47));
    ctx.beginPath();ctx.arc(x,y,.52+random(j+415)*1.15,0,tau);ctx.fill();
  }
  if(open>.05){
    const pulse=smooth(.04,.58,open), ringRadius=rad*(.57+pulse*1.57);
    ctx.beginPath();ctx.ellipse(cx,cy,ringRadius,ringRadius*.77,-.24,0,tau);
    ctx.strokeStyle=rgba([209,166,255],Math.sin(Math.PI*pulse)*.43);ctx.lineWidth=2;ctx.stroke();
    glow(ctx,cx,cy,primary*.93,[137,101,255],open*.3);
  }
  ctx.restore();
}
function drawPortal(ctx,w,h,t,staticFrame){
  const stage=staticFrame ? .77 : clamp(t/4.4), cx=w*.5,cy=h*.453;
  const unit=Math.min(w*.49,h*.47);
  const assembled=smooth(.03,.58,stage), open=smooth(.40,.91,stage);
  const radius=unit*mix(.55,.97,assembled)*mix(1,1.13,open);
  const energy=staticFrame?1:Math.sin(t*2.7)*.07+.93;
  drawAurora(ctx,w,h,t,stage,cx,cy,unit);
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
  const aperture=radius*(.37+.14*open);
  const iris=ctx.createRadialGradient(cx,cy,0,cx,cy,aperture);
  iris.addColorStop(0,rgba([41,20,90],assembled*.98));
  iris.addColorStop(.50,rgba([12,6,39],assembled));
  iris.addColorStop(.82,rgba([26,8,61],assembled));
  iris.addColorStop(1,rgba([94,39,147],assembled));
  ctx.beginPath();ctx.arc(cx,cy,aperture,0,tau);
  ctx.fillStyle=iris;ctx.fill();ctx.clip();
  glow(ctx,cx-aperture*.2,cy+aperture*.12,aperture*.72,[92,78,247],open*.58);
  glow(ctx,cx+aperture*.32,cy-aperture*.28,aperture*.48,[226,72,195],open*.37);
  ctx.globalCompositeOperation="lighter";
  for(let j=0;j<62;j++){
    const seed=random(j+3730), spin=j*tau/62+t*(.47+seed*.17);
    const travel=(random(j+414)+t*(.25+seed*.08))%1;
    const r=aperture*(.07+Math.pow(travel,1.8)*.93);
    const x=cx+Math.cos(spin)*r,y=cy+Math.sin(spin)*r;
    ctx.beginPath();ctx.moveTo(cx+(x-cx)*(.90-open*.12),cy+(y-cy)*(.90-open*.12));
    ctx.lineTo(x,y);ctx.lineWidth=.36+seed*1.2;
    ctx.strokeStyle=rgba(j%7===0?[255,228,181]:aurora[j%4],Math.sin(travel*Math.PI)*assembled*(.21+open*.47));
    ctx.stroke();
  }
  glow(ctx,cx,cy,aperture*.19,[192,199,255],open*.84);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  drawEventHorizon(ctx,cx,cy,radius,t,assembled,open);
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
      if(type!=="portal"||renderedTime<4.45)raf=requestAnimationFrame(frame);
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
