// Lettering and botanical contours are guides only. The same petal sprites
// land along them, take flight, and settle again; there is no text overlay.
const rose=[
  ["M-64 9C-103-2-113-36-110-63C-83-67-77-92-50-93C-38-110-13-121 9-108C38-117 65-100 75-81C107-81 114-55 105-34C111-4 75 22 54 27C15 38-35 32-64 9Z",1.15,1],
  ["M-103-50C-96-17-59-9-35-19C-16-28-4-12 16-4C47 11 90-14 103-34M-82-72C-77-47-53-29-29-39C-9-45-6-50 12-46C34-37 50-10 77-31C92-41 88-65 76-81",1.1,0],
  ["M-54-90C-43-65-19-65-3-76C16-93 43-87 59-68C68-57 67-43 56-38C39-28 28-49 15-56C1-62-10-57-21-49C-38-43-51-58-49-72",1.08,1],
  ["M-9-75C1-90 23-90 28-75C32-62 4-61 4-71C4-75 14-78 18-73M-48 6C-37-17-16-16-3-8C20 5 36 14 62 9",1,2],
  ["M-78-14Q-58 11-37 16M77-69Q63-76 49-74",.7,3],
];
const moni=[
  ["M15 71C53 91 70 11 103-48C121-81 136-77 127-43L106 53C132 9 168-80 185-66C198-57 162 15 151 48C176 23 209-42 223-50C249-67 237-31 222 8C194 75 228 70 263 39",1.25,1],
  ["M304 10C292-6 268 3 255 28C241 53 251 72 270 66C293 61 313 35 304 10C298 30 312 40 333 29",1.7,0],
  ["M325 60C335 42 348 11 353 11C365 11 339 55 338 60C357 36 373 6 384 15C396 25 354 67 387 64C406 63 424 42 439 27",1.45,1],
  ["M440 27C424 51 418 66 432 68C448 68 474 47 494 28C514 10 526 17 524 29M447 4C443-4 450-12 458-9C465-7 463 0 455 5Z",1.65,2],
  ["M70 103C143 74 214 87 289 97C368 108 423 102 468 79",.58,2],
];
const tau=Math.PI*2;
const unit=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{const x=unit(v);return x*x*(3-2*x);};
const lerp=(a,b,u)=>a+(b-a)*u;
const ns="http://www.w3.org/2000/svg";

function sampleContours(guides,count){
  const curves=guides.map(([d,weight,color])=>{
    const path=document.createElementNS(ns,"path");
    path.setAttribute("d",d);
    const length=path.getTotalLength();
    return {path,length,size:weight*length,color};
  });
  let budget=curves.reduce((total,curve)=>total+curve.size,0);
  let remaining=count;
  const points=[];
  for(const curve of curves){
    const n=Math.min(remaining,Math.max(1,Math.round(remaining*curve.size/budget)));
    budget-=curve.size;remaining-=n;
    for(let i=0;i<n;i++){
      const t=(i+.45)/n*curve.length;
      const a=curve.path.getPointAtLength(t),b=curve.path.getPointAtLength(Math.min(curve.length,t+1.5));
      points.push({x:a.x,y:a.y,angle:Math.atan2(b.y-a.y,b.x-a.x),color:curve.color});
    }
  }
  return points;
}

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

const bloomCups=[
  [-55,-46,64,-2.12,4],[-25,-70,59,-.42,3],[22,-69,64,.37,1],[60,-54,63,1.51,4],
  [-67,-20,63,2.71,0],[63,-18,62,.89,1],[16,-11,61,.22,3],[-22,-28,60,2.5,4],
  [-21,-48,41,-.90,0],[13,-51,42,2.22,2],[33,-32,46,-.38,1],[-37,-5,61,2.69,1],
  [37,3,52,.55,3],[-7,9,46,1.2,4],[-1,-53,32,-.4,3],[13,-45,27,1.9,0],
];

export function createPetalFinale(low){
  const count=low?178:258;
  const flower=sampleContours(rose,count);
  const botany=botanicalStem();
  const signature=sampleContours(moni,count);
  const entries=flower.map((a,i)=>{
    // Stable seed and unique target per petal. Different paths on each burst.
    const r=(Math.sin((i+19)*289.7)*5723.19+6000)%1;
    const s=(Math.sin((i+11)*94.3)*3493.73+4000)%1;
    return {a,b:signature[(i*67)%count],angle:i*2.399963,delay:r*.37,r,s};
  });
  return function drawFinale(ctx,sprites,t,width,height){
    if(t<3.22||t>8)return;
    const cx=width*.5,cy=height*.455;
    const roseScale=Math.min(width*.73/226,height*.60/261,1.82);
    const wordScale=Math.min(width*.84/510,height*.38/180,1.75);
    const pulse=Math.sin(Math.PI*smooth((t-4.58)/.56))*.035;
    const flightRadius=Math.min(width*.57,height*.56);
    const sprout=smooth((t-3.8)/.77),disperse=smooth((t-5.07)/.62);
    if(sprout>0&&disperse<1){
      ctx.save();
      ctx.globalAlpha=sprout*(1-disperse);
      ctx.translate(cx,cy+25*roseScale);
      ctx.scale(roseScale,roseScale*(.26+.74*sprout));
      ctx.drawImage(botany,-91,-12,186,160);
      ctx.restore();
    }
    // Layer the velvet petals beneath the smaller rose-contour petals. Each
    // folds outward on the break instead of leaving an opaque silhouette.
    for(let i=0;i<bloomCups.length;i++){
      const [x,y,size,turn,tint]=bloomCups[i];
      const arrive=smooth((t-3.7-i%5*.069)/.73);
      const vanish=smooth((t-5.09-i%5*.045)/.68);
      if(!arrive||vanish>=1)continue;
      const a=i*2.399963;
      ctx.save();
      ctx.translate(cx+(x+Math.cos(a)*(27*(1-arrive)+102*vanish))*roseScale,
        cy+(y+Math.sin(a)*(25*(1-arrive)+79*vanish))*roseScale);
      ctx.rotate(turn+vanish*1.95+(1-arrive)*1.03);
      ctx.scale(.61+.39*arrive,.8+.20*arrive);
      ctx.globalAlpha=arrive*(1-vanish)*.93;
      const z=size*roseScale;
      ctx.drawImage(sprites[tint],-z*.5,-z*.5,z,z);
      ctx.restore();
    }
    for(const p of entries){
      if(t<3.24+p.delay)continue;
      const arrival=smooth((t-3.24-p.delay)/1.11);
      const bloomFade=smooth((t-3.22-p.delay)/.52);
      const burst=smooth((t-5.11-p.delay*.6)/.39);
      const letter=smooth((t-5.49-p.delay)/.63);
      const leave=smooth((t-7.05-p.delay*.68)/.8);
      const a=roseScale*(1+pulse);
      const turn=(1-arrival)*3.05;
      let x=cx+lerp(Math.cos(p.angle-turn)*flightRadius*(.29+p.r*.75),p.a.x*a,arrival);
      let y=cy+lerp(Math.sin(p.angle-turn)*flightRadius*(.32+p.s*.47),p.a.y*a,arrival);
      x+=Math.cos(p.angle+.52)*flightRadius*(.64+p.r*.4)*burst;
      y+=Math.sin(p.angle+.52)*flightRadius*(.47+p.s*.29)*burst;
      x=lerp(x,cx+(p.b.x-267)*wordScale,letter);
      y=lerp(y,cy+(p.b.y-9)*wordScale,letter);
      x+=Math.cos(p.angle)*flightRadius*.68*leave;
      y+=Math.sin(p.angle)*flightRadius*.61*leave+leave*leave*height*.19;
      const settled=arrival*(1-burst)+letter;
      const widthScale=lerp(roseScale,wordScale,letter);
      const flowerBody=lerp(1.32,1,Math.max(letter,burst));
      const size=(11+p.r*8)*widthScale*flowerBody*(low?1.12:1)*lerp(.87,1.16,Math.sin(burst*Math.PI))*lerp(1,1.42,leave);
      const theta=lerp(p.a.angle,p.b.angle,letter)+p.s*.84+.9+(1-settled)*p.angle*.09+leave*2;
      const palette=letter>.53?[2,0,2,3][p.b.color]:[1,2,0,3][p.a.color];
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(theta%tau);
      ctx.scale(.73+settled*.2,1);
      ctx.globalAlpha=bloomFade*(1-leave)*(.79+p.s*.21);
      ctx.drawImage(sprites[palette],-size*.5,-size*.5,size,size);
      ctx.restore();
    }
  };
}
