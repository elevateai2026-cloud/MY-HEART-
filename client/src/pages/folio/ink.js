// Planar INK1 records are ordered by row. No bitmaps or font files in the payload.
export function decode(buffer) {
  const header = new DataView(buffer);
  const count = header.getUint32(4,true);
  if(header.getUint32(0)!==0x494e4b31 || !count || count>200000 || buffer.byteLength!==32+9*count)
    throw new Error("Invalid ink data");
  const [width,height,dx,dy,fx,fy] = new Float32Array(buffer,8,6);
  if(![width,height,dx,dy,fx,fy].every(v=>v>0 && v<4096)) throw new Error("Invalid bounds");
  const records = new Float32Array(count*12);
  const pos = new Uint16Array(buffer,32,2*count);
  const bytes = new Uint8Array(buffer,32+4*count);
  let seed = 937;
  function random(){
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed / 4294967296;
  }
  const order = Uint32Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  for(let i=0;i<count;i++){
    const small=bytes[i]>>7;
    const size=small ? .5 : 1;
    records.set([
      // Snap back to exact quarter-cell centers after the fixed-point transfer.
      // Otherwise rounding errors become empty scanlines at subpixel scale.
      Math.round(pos[i]/(dx*4))*dx/4,Math.round(pos[i+count]/(dy*4))*dy/4,dx*size,dy*size,
      bytes[i+count]/255, bytes[i+2*count]/255, bytes[i+3*count]/255, (bytes[i]&31)/31,
      bytes[i+4*count]/255, order[i], random(), random(),
    ],i*12);
  }
  // Binary search avoids submitting rows outside the viewport at deep zoom.
  function row(y){
    let a=0,b=count;
    while(a<b){
      const mid=(a+b)>>1;
      if(records[mid*12+1]<y) a=mid+1;
      else b=mid;
    }
    return a;
  }
  return {records,count,width,height,dx,dy,fx,fy,row};
}

// Measure real ink bounds, including the descenders. The transparent margin
// belongs to each phrase and is included in the mip chain at distant zoom.
export function print(phrase, weight, w=2048, h=256, color="white"){
  const surface=document.createElement("canvas");
  surface.width=w;surface.height=h;
  const ctx=surface.getContext("2d");
  ctx.font=weight+" 256px Georgia, 'Times New Roman', serif";
  const m=ctx.measureText(phrase);
  const left=m.actualBoundingBoxLeft, top=m.actualBoundingBoxAscent;
  const sx=w*.925/(left+m.actualBoundingBoxRight);
  const sy=h*.835/(top+m.actualBoundingBoxDescent);
  ctx.setTransform(sx,0,0,sy,w*.0375+left*sx,h*.0825+top*sy);
  ctx.fillStyle=color;
  ctx.fillText(phrase,0,0);
  return surface;
}
