// Fitted, individually rendered petals for the bloom and lettering.
// Letter glyphs are sampled offscreen only: every visible stroke is rose-petal pigment.
import {sealGreetingAt,sealGreetingLeavesAt} from "./seal-timing.js";

const tau=Math.PI*2;
const unit=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{const x=unit(v);return x*x*(3-2*x);};
const lerp=(a,b,u)=>a+(b-a)*u;

function botanicalStem(){
  const art=document.createElement("canvas");
  art.width=372;art.height=320;
  const c=art.getContext("2d");
  c.scale(2,2);c.translate(91,12);
  const stem=new Path2D("M14 0C13 27-5 53 0 76C2 94 11 113 8 137");
  const stalk=c.createLinearGradient(-7,0,17,137);
  stalk.addColorStop(0,"#a2b873");stalk.addColorStop(.32,"#678d49");
  stalk.addColorStop(.68,"#3a653d");stalk.addColorStop(1,"#283f2b");
  c.lineCap="round";c.lineJoin="round";c.lineWidth=8;c.strokeStyle="#14271c";c.stroke(stem);
  c.lineWidth=5;c.strokeStyle=stalk;c.stroke(stem);
  c.lineWidth=.85;c.strokeStyle="#c3d293";c.stroke(new Path2D("M13 3C11 31-4 54 1 76C3 98 11 115 8 135"));

  function leaf(x,y,angle,scale,sag){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale*sag);
    const path=new Path2D("M0 0Q10-11 20-15L27-18 26-16 36-19 37-17 48-18 49-16 58-15 59-12 68-11 66-9 79-5 76-3 87 0 76 4 77 6 66 9 67 11 56 13 57 15 46 16 44 17Q15 14 0 0Z");
    const fill=c.createLinearGradient(8,-18,29,20);
    fill.addColorStop(0,"#183529");fill.addColorStop(.35,"#365d3a");
    fill.addColorStop(.49,"#759458");fill.addColorStop(.56,"#647d46");
    fill.addColorStop(1,"#223d30");
    c.fillStyle=fill;c.fill(path);
    c.lineWidth=.95;c.strokeStyle="#8fa866";c.stroke(path);
    c.save();c.clip(path);
    c.lineWidth=1.15;c.strokeStyle="#bed187";c.stroke(new Path2D("M0 0Q40-3 87 0"));
    c.globalAlpha*=.5;c.lineWidth=.68;
    for(let i=0;i<5;i++){
      const x=15+i*11;
      c.beginPath();c.moveTo(x,-1);c.quadraticCurveTo(x+10,-4,x+18,-16+i*2);
      c.moveTo(x+2,0);c.quadraticCurveTo(x+12,5,x+15,15-i*2);
      c.stroke();
    }
    c.restore();c.restore();
  }
  leaf(5,47,-2.76,.97,.91);
  leaf(1,76,-.42,.92,.95);
  leaf(6,104,-2.60,.62,.91);
  leaf(14,4,-2.83,.45,.6);
  leaf(14,4,-.48,.41,.59);
  return art;
}

const petalProfiles=[
  "M0 59C-15 54-41 43-56 19-68 0-62-23-59-39-57-52-39-58-25-53-10-58 11-65 29-59 39-56 57-52 61-35 69-12 52 14 38 30 25 47 10 57 0 59Z",
  "M0 59C-14 56-39 37-49 22-59 12-68-10-62-26-68-44-48-54-31-53-20-59-10-61 7-56 24-63 44-61 49-52 59-45 58-31 61-23 67 3 42 39 18 51 10 56 6 60 0 59Z",
  "M0 59C-17 53-45 37-55 20-69 0-69-19-57-30-57-44-49-49-34-50-19-60 2-62 16-56 33-63 44-52 56-48 73-29 68-5 59 8 52 24 25 54 0 59Z",
];
const lipProfiles=[
  "M-64-38C-50-48-42-45-27-41-9-39 6-56 24-51 44-52 53-47 64-33 63-47 49-55 31-59 4-69-15-54-25-56-39-61-57-55-64-38Z",
  "M-64-28C-49-38-42-32-28-40-10-51 2-59 18-45 31-46 54-49 59-28 60-47 50-60 35-61 21-65 10-57 4-58-12-63-26-58-37-51-53-55-67-45-64-28Z",
  "M-64-28C-46-38-32-29-19-42-7-51 10-51 21-47 38-54 51-44 66-26 66-43 58-49 43-51 26-61 24-62 12-57-4-65-22-63-35-53-53-54-59-42-64-28Z",
];
const bloomColors=[
  ["#c8445c","#9f2043","#5d0d29","#310a1b","#d57a82"],
  ["#f27a84","#bb2d54","#721034","#420b24","#ffb1a5"],
  ["#e15a77","#b82b56","#651134","#35081f","#efa0a4"],
  ["#ad3152","#8c1b3e","#4e0e2a","#250718","#df7f8a"],
  ["#fa9593","#d74968","#82163d","#470824","#ffc0aa"],
  ["#ec6a7d","#a5234f","#5f102e","#300819","#f5aab0"],
];

function bloomPetal(profile,palette,crease){
  const art=document.createElement("canvas");
  art.width=art.height=214;
  const c=art.getContext("2d");
  c.translate(107,107);c.scale(1.51,1.51);
  const [warm,body,fold,root,rim]=bloomColors[palette];
  const outline=new Path2D(petalProfiles[profile]);
  const surface=c.createLinearGradient(-35,-57,29,58);
  surface.addColorStop(0,warm);surface.addColorStop(.25,body);surface.addColorStop(.66,fold);surface.addColorStop(1,root);
  c.fillStyle=surface;c.fill(outline);
  c.save();c.clip(outline);
  const swell=c.createRadialGradient(-26,-30,0,-22,-21,69);
  swell.addColorStop(0,warm);swell.addColorStop(.42,warm+"40");swell.addColorStop(1,warm+"00");
  c.globalAlpha=.61;c.fillStyle=swell;c.fillRect(-72,-70,144,140);
  const rolled=c.createLinearGradient(-49,-62,48,-31);
  rolled.addColorStop(0,fold);rolled.addColorStop(.19,rim);rolled.addColorStop(.47,warm);
  rolled.addColorStop(.72,rim);rolled.addColorStop(1,body);
  c.globalAlpha=.86;c.fillStyle=rolled;c.fill(new Path2D(lipProfiles[profile]));
  c.globalAlpha=.18;c.strokeStyle=rim;c.lineWidth=.57;
  for(let i=0;i<14;i++){
    const x=-52+i*8.3,y=-41-Math.sin(i*.27)*9;
    c.beginPath();
    c.moveTo((i-7)*1.3,47);
    c.bezierCurveTo(x*.26-crease*13,18,x*.65,y+13,x,y);
    c.stroke();
  }
  c.restore();
  c.globalAlpha=.70;c.lineWidth=.75;c.strokeStyle=warm;c.stroke(outline);
  return art;
}

function blossom(){
  const rings=[
    {count:8,rx:68,ry:43,width:103,height:104,turn:.2,palette:[0,3,2,1,0,3,2,0]},
    {count:7,rx:50,ry:34,width:91,height:85,turn:.55,palette:[1,2,0,5,0,2,1]},
    {count:6,rx:34,ry:24,width:69,height:66,turn:.18,palette:[2,1,5,2,4,0]},
    {count:5,rx:22,ry:15,width:51,height:48,turn:.68,palette:[1,5,1,4,2]},
    {count:4,rx:11,ry:8,width:35,height:35,turn:.25,palette:[4,2,5,4]},
    {count:3,rx:4,ry:3,width:22,height:25,turn:.31,palette:[2,4,1]},
  ];
  return rings.flatMap(({count,rx,ry,width,height,turn,palette},layer)=>
    Array.from({length:count},(_,i)=>{
      const a=tau*i/count+turn+(Math.sin(i*45.31+layer*64.7)*.075);
      const light=Math.sin(i*12.7+layer*3.2);
      const w=width*(1+light*.11),h=height*(1-light*.13);
      // Outer petals overlap their neighbors; inner petals are progressively
      // smaller and rotated differently to curl into a natural spiral.
      return {
        x:rx*Math.cos(a)+(layer-2)*1.9,
        y:-44+ry*Math.sin(a)-layer*3.6,
        w,h,angle:a+Math.PI*.5+(layer*.14),
        flight:a+layer*.62,layer,delay:(i%4)*.078+layer*.047,
        bounce:light,
        sprite:bloomPetal((i+layer)%3,palette[i],(i%3-1)*.8),
      };
    }));
}

function greetingPoints(width,height){
  const art=document.createElement("canvas");
  const maxW=Math.floor(Math.min(width*.89,1100));
  const phone=width<620;
  const lines=phone?["Happy","Valentines","Day Moni"]:["Happy Valentines","Day Moni"];
  const c=art.getContext("2d",{willReadFrequently:true});
  const scale=phone?Math.min(width*.158,height*.148,88):Math.min(width*.113,height*.18,148);
  const family="Georgia, 'Times New Roman', serif";
  const font=size=>`bold ${size}px ${family}`;
  const sizes=lines.map((text,i)=>{
    const wanted=i===lines.length-1?scale*1.18:scale;
    c.font=font(wanted);
    c.letterSpacing=`${Math.max(1.8,wanted*.038)}px`;
    const measured=c.measureText(text);
    return Math.min(wanted,maxW*wanted/(measured.width+12));
  });
  const lineHeight=scale*1.15;
  art.width=maxW+16;art.height=Math.ceil(lines.length*lineHeight+scale*.45);
  c.fillStyle="#fff";c.textBaseline="middle";c.textAlign="center";
  lines.forEach((text,i)=>{
    c.font=font(sizes[i]);
    c.letterSpacing=`${Math.max(1.8,sizes[i]*.038)}px`;
    const x=art.width*.5,y=lineHeight*(i+.56)+scale*.06;
    c.strokeStyle="#fff";c.lineJoin="round";c.lineWidth=sizes[i]*.027;
    c.strokeText(text,x,y);
    c.fillText(text,x,y);
  });
  const pixels=c.getImageData(0,0,art.width,art.height).data;
  // Small overlapping petals fill even the sturdy serif strokes, so this
  // remains readable at phone sizes without an underlying visible text fill.
  const pitch=phone?Math.max(2.45,width/158):Math.max(3.7,Math.min(6,width/215));
  const indices=[];
  for(let y=1;y<art.height;y+=pitch){
    const row=Math.round(y/pitch);
    for(let x=1+(row%2)*pitch*.48;x<art.width;x+=pitch){
      const i=(Math.floor(y)*art.width+Math.floor(x))*4+3;
      if(pixels[i]<135)continue;
      const seed=indices.length;
      const r=((seed*73+19)%251)/251;
      const s=((seed*113+23)%241)/241;
      indices.push({
        x:x-art.width*.5,y:y-art.height*.48,angle:(seed*2.399963)%tau,
        size:pitch*(2.68+r*.72),r,s,color:(seed*13+row)%7,
      });
    }
  }
  return indices;
}

const spring=v=>{
  const x=unit(v);
  return x===1?1:1-(1-x)*(1-x)*Math.cos(x*Math.PI*1.27);
};

export function createPetalFinale(low){
  const bloom=blossom(),botany=botanicalStem();
  let composition=null,drawing=null,priorWidth=0,priorHeight=0;
  const roseAt=4.64,breakAt=5.27,greetAt=sealGreetingAt,leaveAt=sealGreetingLeavesAt;

  function flowerDraw(ctx,t,cx,cy,scale,reach){
    const plantGrow=smooth((t-3.64)/.95);
    const plantFade=smooth((t-breakAt-.04)/.52);
    if(plantGrow>0&&plantFade<1){
      ctx.save();
      ctx.globalAlpha=plantGrow*(1-plantFade);
      ctx.translate(cx,cy+23*scale);
      ctx.scale(scale,scale*(.26+.74*plantGrow));
      ctx.drawImage(botany,-91,-12,186,160);
      ctx.restore();
    }

    for(const p of bloom){
      const progress=unit((t-3.18-p.delay)/.99);
      const settle=spring(progress);
      const burst=smooth((t-breakAt-p.delay*.32)/.67);
      if(!progress||burst>=1)continue;
      const near=(1-progress)*(1-progress);
      const a=p.flight-(1-settle)*2.28;
      const fromX=Math.cos(a)*reach*(.66+p.layer*.025);
      const fromY=Math.sin(a)*reach*.78;
      const phase=burst*Math.PI*.61;
      const hold=Math.sin((t-roseAt)*2)*.008*smooth((t-roseAt)/.23);
      ctx.save();
      ctx.translate(cx+lerp(fromX,p.x*scale,settle)+Math.cos(p.flight+phase)*burst*reach*1.1,
        cy+lerp(fromY,p.y*scale,settle)+Math.sin(p.flight+phase)*burst*reach*.85);
      ctx.rotate(p.angle+near*(2.8+p.bounce)*Math.PI/2+burst*4.1);
      const flip=(.17+.83*Math.abs(Math.cos(near*3.8+burst*5)));
      ctx.scale(flip*(1+hold),1+hold);
      ctx.globalAlpha=smooth(progress*2.2)*(1-burst);
      const w=p.w*scale*(1+near*.26),h=p.h*scale;
      ctx.drawImage(p.sprite,-w*.5,-h*.5,w,h);
      ctx.restore();
    }
  }

  function petalAt(ctx,sprites,p,x,y,spin,size,opacity){
    ctx.save();ctx.translate(x,y);ctx.rotate(spin);
    ctx.globalAlpha=opacity;
    const index=[10,11,12,11,12,10,11][p.color];
    ctx.drawImage(sprites[index],-size*.5,-size*.5,size,size);
    ctx.restore();
  }

  function settle(sprites,width,height){
    const indices=greetingPoints(width,height);
    composition=indices.map((particle,i)=>({...particle,from:bloom[(i*17)%bloom.length]}));
    // The held frame is drawn from the same petals, not from a visible text layer.
    const art=document.createElement("canvas"),ratio=low?1.5:1.7;
    art.width=Math.ceil(width*ratio);art.height=Math.ceil(height*ratio);
    const p=art.getContext("2d");
    p.scale(ratio,ratio);
    const cx=width*.5,cy=height*.46;
    for(const v of indices)petalAt(p,sprites,v,cx+v.x,cy+v.y,v.angle,v.size,1);
    drawing=art;
  }

  return function drawFinale(ctx,sprites,t,width,height){
    if(t<3.16||t>leaveAt+.56)return;
    const cx=width*.5,cy=height*.455;
    const scale=Math.min(width*.81/245,height*.72/264,1.83);
    const reach=Math.min(width*.56,height*.56);
    if(t<6.04)flowerDraw(ctx,t,cx,cy,scale,reach);
    if(t<breakAt+.10)return;
    if(width!==priorWidth||height!==priorHeight){
      priorWidth=width;priorHeight=height;settle(sprites,width,height);
    }
    const shade=smooth((t-5.85)/.58)*(1-smooth((t-leaveAt)/.56));
    if(shade>0){
      ctx.fillStyle=`rgba(33,4,18,${.72*shade})`;
      ctx.fillRect(0,0,width,height);
    }
    if(t>=greetAt&&t<=leaveAt){
      ctx.drawImage(drawing,0,0,width,height);
      return;
    }
    const leave=smooth((t-leaveAt)/.56);
    for(const p of composition){
      const delay=p.s*.25;
      const time=unit((t-breakAt-.10-delay)/(.93-delay));
      if(time<=0)continue;
      const at=smooth(time);
      const swing=(1-at)*2.11;
      const flight=p.angle-swing;
      const spread=(.06+.82*Math.sin(Math.PI*time)*p.r)*reach;
      const birth=unit((t-breakAt-.10-delay)/.32);
      const rim=p.angle+leave*1.01;
      const x=cx+lerp(p.from.x*scale*.53+Math.cos(flight)*spread,p.x,at)+Math.cos(rim)*leave*reach*(.36+p.r*.53);
      const y=height*.46+lerp(p.from.y*scale*.76+Math.sin(flight)*spread,p.y,at)
        +Math.sin(rim)*leave*reach*.52+leave*leave*height*.19;
      petalAt(ctx,sprites,p,x,y,p.angle+swing+leave*2.7,p.size*(1+(1-at)*p.r*.6+leave*.7),smooth(birth)*(1-leave));
    }
  };
}
