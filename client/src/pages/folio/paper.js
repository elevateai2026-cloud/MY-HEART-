import {print} from "./ink";

const smooth = x=>x<=0?0:x>=1?1:x*x*(3-2*x);

// Canvas-only path. Downsample the same measured glyphs into a bounded
// palette of stamps. At close range redraw from the large type masters.
export function paper(ctx,data,phrase){
  const cache=new Map(), r=data.records;
  const masters=[print(phrase,400),print(phrase,700)];
  function stamp(level,red,tier){
    const key=level+32*red+128*tier;
    if(cache.has(key))return cache.get(key);
    const t=level/23;
    const surface=document.createElement("canvas");
    surface.width=[32,128,512,1536][tier];
    surface.height=surface.width/8;
    const pen=surface.getContext("2d",{willReadFrequently:true});
    pen.imageSmoothingQuality="high";
    pen.drawImage(masters[t>.32?1:0],0,0,surface.width,surface.height);
    const pixels=pen.getImageData(0,0,surface.width,surface.height);
    const bright=tier>=2;
    const rr=Math.max(bright?175:0,Math.min(255,54+286*t));
    const gg=Math.max(bright?94:0,(16+213*t*t**.38)*(1-red*.29));
    const bb=Math.max(bright?110:0,29+t*154);
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=rr;pixels.data[i+1]=gg;pixels.data[i+2]=bb;
      pixels.data[i+3]*=[3.8,1.8,1,1][tier];
    }
    pen.putImageData(pixels,0,0);
    cache.set(key,surface);
    return surface;
  }
  return {
    draw(s){
      ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
      const {w,h,dpr,scale,scatter,time}=s;
      ctx.imageSmoothingQuality="low";
      for(let i=s.start*12;i<s.end*12;i+=12){
        const rank=r[i+9];
        if(rank>=s.active)continue;
        let x=(r[i]-s.x)*scale, y=(r[i+1]-s.y)*scale;
        let width=r[i+2]*scale,height=r[i+3]*scale;
        let glow=0, opacity=r[i+8];
        if(time<7.5 || scatter>0){
          const a=r[i+10], b=r[i+11], f=rank/data.count;
          const loose=Math.max(scatter,1-smooth((time-2.8-1.6*a-f)/(2.45-.25*(a+f))));
          const angle=b*6.283+loose*(a*1.6+.45*Math.sin(7*b+loose*3));
          const spread=.53*Math.sqrt(a)*loose;
          x=x*(1-loose)+w*Math.cos(angle)*spread;
          y=y*(1-loose)+h*Math.sin(angle)*spread;
          width+=(1+5*a*a+73*Math.exp(-rank*.0015)-width)*loose;
          height+=(width*.14-height)*loose;
          opacity*=(1-loose*(.81-.5*a))*smooth((time-1.24-3.65*f**.25)/.32);
          glow=loose*(.28+.55*b);
          if(!rank && time<2.95){
            const first=1-smooth((time-1.25)/1.7);
            x*=1-first;y*=1-first;
            width+=(Math.min(210,w*.53)-width)*first;
            height=width*.145;
            opacity+=(smooth((time-.08)/.66)-opacity)*first;
            glow=Math.max(glow,first);
          }
        }
        x+=w/2;y+=h/2;
        if(x < -width || x>w+width || y< -height || y>h+height) continue;
        if(s.push>.001 || s.ripple<1){
          const dx=x-s.px,dy=y-s.py,dist=Math.sqrt(dx*dx+dy*dy);
          const flow=Math.exp(-(((dist-s.ripple*255)*.052)**2))*(1-s.ripple);
          const offset=(s.push*6*Math.exp(-dist*dist/4400)+flow*5)/(dist+14);
          x+=dx*offset;y+=dy*offset;glow+=flow*.55;
        }
        if(s.wave<1)glow+=.68*Math.exp(-(((x/w+.46*y/h+.27-s.wave*2)*8)**2));
        const t=(r[i+4]+r[i+5]+r[i+6])/3;
        const level=Math.min(23,Math.round((t+(1-t)*glow)*23));
        const tier=height*dpr<2.6?0:height*dpr<9?1:height*dpr<42?2:3;
        ctx.globalAlpha=opacity;
        ctx.drawImage(stamp(level,Math.round(r[i+7]*2),tier),(x-width*.5)*dpr,(y-height*.5)*dpr,width*dpr,height*dpr);
      }
      ctx.globalAlpha=1;
    },
    dispose(){cache.clear();}
  };
}
