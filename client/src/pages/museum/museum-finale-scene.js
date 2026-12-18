export const FINALE_LINES=["Happy Valentine Day","to You My Dear","Moni"];
export const FINALE_REVEAL=9.2;
export const FINALE_DURATION=12.0;

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

function seeded(seed){
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function arch(ctx,x,y,w,h){
  ctx.beginPath();
  ctx.moveTo(x,y+h);
  ctx.lineTo(x,y+w/2);
  ctx.arc(x+w/2,y+w/2,w/2,Math.PI,0);
  ctx.lineTo(x+w,y+h);
  ctx.closePath();
}
function facade(){
  const panel=document.createElement("canvas");
  panel.width=800;panel.height=340;
  const a=panel.getContext("2d");
  const gold="#ebbc78";
  const stone=a.createLinearGradient(0,24,0,310);
  stone.addColorStop(0,"#d1a875");stone.addColorStop(.43,"#947456");stone.addColorStop(1,"#392e2d");
  const roof=(xy,paint,stroke)=>{
    a.beginPath();xy.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();
    a.fillStyle=paint;a.fill();if(stroke){a.strokeStyle=stroke;a.lineWidth=2;a.stroke();}
  };
  for(let step=0;step<5;step++){
    a.fillStyle=["#413238","#574344","#6a5150","#775f59","#8f7568"][step];
    a.fillRect(52+step*13,322-step*5,696-step*26,5.5);
    a.fillStyle="#b997773f";a.fillRect(52+step*13,322-step*5,696-step*26,1);
  }
  a.fillStyle=stone;a.fillRect(104,99,592,203);
  for(let r=0;r<12;r++){
    const y=107+r*17;
    a.strokeStyle="#2c23264f";a.lineWidth=1;
    a.beginPath();a.moveTo(104,y);a.lineTo(696,y);
    for(let x=104+(r%2)*17;x<696;x+=34){a.moveTo(x,y);a.lineTo(x,y+17);}
    a.stroke();
  }
  for(const x of [122,190,533,600]){
    arch(a,x,159,54,103);a.fillStyle="#282128";a.fill();a.strokeStyle="#ddad7e";a.lineWidth=2;a.stroke();
    arch(a,x+7,166,40,90);a.fillStyle="#c0734060";a.fill();
    a.strokeStyle="#c9a1799f";a.lineWidth=1;
    a.beginPath();a.moveTo(x+27,174);a.lineTo(x+27,256);a.moveTo(x+8,214);a.lineTo(x+46,214);a.stroke();
  }
  arch(a,348,147,104,155);
  const door=a.createLinearGradient(348,145,452,306);
  door.addColorStop(0,"#35272b");door.addColorStop(.54,"#90603c");door.addColorStop(1,"#1a1723");
  a.fillStyle=door;a.fill();a.strokeStyle=gold;a.lineWidth=2.8;a.stroke();
  a.fillStyle="#f2c591";a.fillRect(398.5,169,2.4,133);
  for(const x of [369,408]){a.strokeStyle="#b27f55";a.strokeRect(x,216,23,74);}
  for(const x of [266,313,469,516]){
    const shadow=a.createLinearGradient(x,0,x+18,0);
    shadow.addColorStop(0,"#54404c");shadow.addColorStop(.42,"#e7c193");shadow.addColorStop(1,"#775950");
    a.fillStyle=shadow;a.fillRect(x,112,18,184);
    a.fillStyle="#30252a66";for(let k=0;k<4;k++)a.fillRect(x+3+k*4,118,1,171);
    a.fillStyle="#ddae81";a.fillRect(x-4,111,26,5);a.fillRect(x-5,293,28,8);
    a.fillStyle="#f6ce956d";a.fillRect(x-4,111,26,1);a.fillRect(x-5,293,28,1);
  }
  roof([[89,101],[400,22],[711,101]],stone,gold);
  roof([[132,93],[400,36],[668,93]],"#5c4442","#b58c68");
  roof([[155,87],[400,42],[645,87]],"#2e2630","#896b5f");
  a.fillStyle="#ba986f";a.fillRect(94,101,612,10);
  a.fillStyle="#f1cd98";a.fillRect(94,104,612,1);
  a.fillStyle="#30252b";a.fillRect(291,120,218,18);
  a.font="600 12px Georgia";a.textAlign="center";a.fillStyle="#f9d39d";a.fillText("T H E   M O N I   M U S E U M",400,132);
  a.strokeStyle=gold;a.lineWidth=1.7;a.beginPath();a.arc(400,64,9,0,Math.PI*2);a.stroke();
  return panel;
}
function softLight(radius,stops){
  const p=document.createElement("canvas");
  p.width=p.height=radius*2;
  const c=p.getContext("2d"),g=c.createRadialGradient(radius,radius,0,radius,radius,radius);
  stops.forEach(([s,v])=>g.addColorStop(s,v));
  c.fillStyle=g;c.fillRect(0,0,p.width,p.height);return p;
}
export function createFinaleScene(canvas){
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return null;
  const panel=facade(),pc=panel.getContext("2d");
  const sample=pc.getImageData(0,0,panel.width,panel.height).data;
  const random=seeded(81420);
  const shards=[];
  for(let x=0;x<800;x+=21)for(let y=15;y<334;y+=15){
    if(![0,6,12].some(off=>sample[((y+off)*800+Math.min(799,x+10))*4+3]>0))continue;
    const cx=(x+10.5-400)/400,cy=(y+7.5-170)/170;
    shards.push({x,y,cx,cy,delay:random()*.68,turn:(random()-.5)*5,scatter:.64+random()*.4});
  }
  const stars=Array.from({length:210},()=>({
    x:random(),y:random(),r:.25+random()*1.05,tw:random()*6.28,alpha:.1+random()*.7,
  }));
  const sparks=Array.from({length:730},()=>{
    const theta=random()*Math.PI*2,dh=.17+random()*.83;
    return {
      ux:Math.cos(theta)*dh,uy:Math.sin(theta)*dh*.71,
      size:.45+random()*1.6,heat:random(),tail:4+random()*18,
      curl:(random()-.5)*.82,seed:random(),
    };
  });
  const goldGlow=softLight(120,[[0,"#fff1b6"],[.13,"#ffcc73dc"],[.39,"#e6633180"],[1,"#a4292000"]]);
  const roseGlow=softLight(120,[[0,"#ffe4c2"],[.13,"#ed996b81"],[.4,"#a4334a88"],[1,"#90134700"]]);
  const backgroundGlow=softLight(120,[[0,"#6f203382"],[.46,"#39133346"],[1,"#210d2600"]]);
  let width=0,height=0,targets=[],scale=1,dpr=1,fsize=0;
  function resize(){
    const rect=canvas.getBoundingClientRect(),nextDpr=Math.min(devicePixelRatio||1,1.7);
    if(!rect.width||!rect.height||rect.width===width&&rect.height===height&&dpr===nextDpr)return;
    width=rect.width;height=rect.height;dpr=nextDpr;scale=Math.min(width/1020,height/760);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    const stamp=document.createElement("canvas");stamp.width=Math.round(width);stamp.height=Math.round(height);
    const g=stamp.getContext("2d",{willReadFrequently:true});
    const cy=height*.49;
    fsize=Math.max(19,Math.min(width*.085,height*.108,81));
    g.textAlign="center";g.textBaseline="middle";g.fillStyle="white";
    for(let l=0;l<FINALE_LINES.length;l++){
      g.font=`${l===2?"italic":"normal"} 500 ${l===2?fsize*1.30:fsize}px Georgia, serif`;
      g.fillText(FINALE_LINES[l],width/2,cy+(l-1)*fsize*1.18);
    }
    const mask=g.getImageData(0,0,stamp.width,stamp.height).data;
    const stride=Math.max(3,Math.min(5,width/200));
    const newTargets=[];
    for(let y=Math.max(0,Math.floor(cy-fsize*2));y<Math.min(stamp.height,cy+fsize*2.2);y+=Math.ceil(stride)){
      for(let x=0;x<stamp.width;x+=Math.ceil(stride)){
        if(mask[(y*stamp.width+x)*4+3]>145)newTargets.push([x,y]);
      }
    }
    targets=newTargets;
  }
  function render(time){
    resize();
    if(!width||!height)return;
    const t=clamp(time/FINALE_DURATION)*FINALE_DURATION,cx=width/2,cy=height*.49;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.globalAlpha=ease(t/.64);
    ctx.fillStyle="#07050b";ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=ease(t/.95)*.76;
    ctx.drawImage(backgroundGlow,cx-width*.63,cy-height*.67,width*1.26,height*1.34);
    if(t>.13){
      for(const s of stars){
        const x=s.x*width,y=s.y*height;
        ctx.globalAlpha=ease(t/1.9)*s.alpha*(.61+.39*Math.sin(t*.8+s.tw)**2);
        ctx.fillStyle="#f5d2b5";ctx.fillRect(x,y,s.r,s.r);
      }
    }
    ctx.globalAlpha=1;
    const ww=Math.min(width*.93,height*1.17,1060),hh=ww*panel.height/panel.width;
    if(t<4.05){
      const witness=ease((t-.35)/.7),mouth=ease((t-1.18)/2.85);
      const ghost=1-ease((t-1.27)/.35);
      if(ghost>0){
        ctx.globalAlpha=witness*ghost*.8;
        ctx.drawImage(roseGlow,cx-ww*.6,cy-hh*.94,ww*1.2,hh*2.59);
        ctx.globalAlpha=witness*ghost;
        ctx.drawImage(panel,cx-ww/2,cy-hh/2,ww,hh);
      }
      if(t>1.11){
        ctx.globalAlpha=1;
        for(const b of shards){
          const f=ease((t-1.1-b.delay)/2.3),z=1-f;
          const wobble=Math.sin(f*Math.PI)*b.scatter;
          const xx=cx+b.cx*ww*.5*z+b.cy*ww*.12*wobble;
          const yy=cy+b.cy*hh*.5*z-b.cx*hh*.47*wobble;
          const sw=21*ww/800*(.13+.87*z),sh=15*hh/340*(.13+.87*z);
          ctx.save();ctx.translate(xx,yy);ctx.rotate(f*b.turn);
          ctx.globalAlpha=ease((t-1.09)/.36)*(1-ease((f-.83)/.17));
          ctx.drawImage(panel,b.x,b.y,21,15,-sw/2,-sh/2,sw,sh);
          if(wobble>.1){ctx.globalAlpha*=.4;ctx.fillStyle="#eb915d";ctx.fillRect(-sw/2,-sh/2,sw,.65);}
          ctx.restore();
        }
        const rings=(1-mouth)*Math.min(width,height)*.39;
        ctx.strokeStyle="#e6a366";
        for(let k=0;k<3;k++){
          ctx.globalAlpha=.19*mouth*(1-mouth);
          ctx.beginPath();ctx.ellipse(cx,cy,Math.max(.1,rings*(1+k*.24)),Math.max(.1,rings*(1+k*.24)*.43),k*.35,0,Math.PI*2);ctx.stroke();
        }
      }
    }
    if(t>2.8){
      const sink=ease((t-2.8)/1.4),blast=Math.max(0,t-4.57),power=blast===0?0:Math.exp(-blast*1.5);
      const bright=Math.max(0,sink*(1-ease((t-4.45)/1.15)));
      ctx.globalCompositeOperation="screen";
      const halo=(25+sink*26+power*275)*Math.max(.58,scale);
      ctx.globalAlpha=.8*Math.max(bright,power);
      ctx.drawImage(goldGlow,cx-halo,cy-halo,halo*2,halo*2);
      if(bright>.05){ctx.globalAlpha=bright;ctx.fillStyle="#fff4d0";ctx.beginPath();ctx.arc(cx,cy,1.1+sink*1.5,0,Math.PI*2);ctx.fill();}
      if(blast>0&&blast<2.3){
        const radius=Math.min(width,height)*(.06+blast*.53);
        const flash=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(3,radius));
        flash.addColorStop(0,"#fff1c6");flash.addColorStop(.12,"#ffd675ba");flash.addColorStop(.42,"#ec743c55");flash.addColorStop(1,"#f4372500");
        ctx.globalAlpha=power*.78;ctx.fillStyle=flash;ctx.fillRect(0,0,width,height);
        for(let r=0;r<3;r++){
          ctx.globalAlpha=Math.max(0,.42*Math.exp(-blast*2.4)-r*.04);
          ctx.strokeStyle=r%2?"#e99a82":"#ffd885";ctx.lineWidth=Math.max(.4,1.75-blast);
          ctx.beginPath();ctx.ellipse(cx,cy,Math.max(1,radius*(1+r*.12)),Math.max(1,radius*(1+r*.12)*.70),-.12+r*.15,0,Math.PI*2);ctx.stroke();
        }
      }
      if(t>4.57){
        const flight=1-Math.exp(-blast*.93),gather=ease((t-6.35)/2.85),R=Math.min(width,height*1.17)*.66;
        const count=width<470?470:sparks.length;
        for(let i=0;i<count;i++){
          const s=sparks[i],a=s.heat>.73?"#fff2c1":s.heat>.38?"#ffae67":"#e55d53";
          const sweep=s.curl*flight;
          const x=cx+(s.ux*Math.cos(sweep)-s.uy*Math.sin(sweep))*R*flight;
          const y=cy+(s.ux*Math.sin(sweep)+s.uy*Math.cos(sweep))*R*flight+blast*blast*(5+s.seed*8);
          const tr=targets[Math.floor(i*targets.length/count)];
          const xx=tr?mix(x,tr[0],gather):x,yy=tr?mix(y,tr[1],gather):y;
          ctx.globalAlpha=(.44+.56*s.seed)*ease(blast/.18)*(1-ease((t-9.13)/.92));
          ctx.fillStyle=a;ctx.strokeStyle=a;
          if(s.seed>.74&&gather<.90){
            ctx.lineWidth=s.size*.64;
            ctx.beginPath();ctx.moveTo(xx-s.ux*s.tail*(1-gather),yy-s.uy*s.tail*(1-gather));ctx.lineTo(xx,yy);ctx.stroke();
          }
          ctx.fillRect(xx,yy,s.size,s.size);
        }
        if(blast<3.8){
          const heat=Math.pow(Math.sin(Math.PI*clamp(blast/3.8)),1.5);
          for(let i=0;i<16;i++){
            const a=i*2.399,rr=(.13+i*.028)*R*flight,sz=(39+17*Math.sin(i))*Math.max(.7,scale);
            ctx.globalAlpha=.24*heat;
            ctx.drawImage(i%3?goldGlow:roseGlow,cx+Math.cos(a)*rr-sz,cy+Math.sin(a)*rr*.67-sz,2*sz,2*sz);
          }
        }
      }
      ctx.globalCompositeOperation="source-over";
    }
    ctx.globalAlpha=1;
  }
  return {render};
}
