import * as T from 'three';

function finish(canvas, wrap=false) {
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  if (wrap) tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Every channel is generated from the same periodic fields. Colour contains
// no painted-in highlights: raking light reveals the surface through normals.
const tileSets=new Map();
const lerp=(x,y,t)=>x+(y-x)*t;
const fade=t=>t*t*(3-2*t);
const tau=Math.PI*2;
function hash(x,y,seed) {
  let h=Math.imul(x+19,0x9e3779b1)^Math.imul(y+53,0x85ebca77)^Math.imul(seed+71,0xc2b2ae3d);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  return ((h^(h>>>15))>>>0)/4294967295;
}
function field(size,sx,sy,seed) {
  const grid=new Float32Array(sx*sy);
  for(let y=0;y<sy;y++)for(let x=0;x<sx;x++)grid[y*sx+x]=hash(x,y,seed);
  const ax=new Uint16Array(size),ay=new Uint16Array(size),bx=new Uint16Array(size),by=new Uint16Array(size);
  const tx=new Float32Array(size),ty=new Float32Array(size);
  for(let i=0;i<size;i++){
    const u=i*sx/size,v=i*sy/size,x=Math.floor(u),y=Math.floor(v);
    ax[i]=x;bx[i]=(x+1)%sx; tx[i]=fade(u-x);
    ay[i]=y*sx;by[i]=((y+1)%sy)*sx; ty[i]=fade(v-y);
  }
  return (x,y)=>lerp(lerp(grid[ay[y]+ax[x]],grid[ay[y]+bx[x]],tx[x]),
    lerp(grid[by[y]+ax[x]],grid[by[y]+bx[x]],tx[x]),ty[y]);
}
function rgba(data,j,r,g,b) {
  data[j]=r;data[j+1]=g;data[j+2]=b;data[j+3]=255;
}
function tileTexture(bytes,size,color=false) {
  const texture=new T.DataTexture(bytes,size,size,T.RGBAFormat);
  if(color)texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}
function makeTiles(kind) {
  const size=kind==='stone'?512:256;
  const count=size*size,height=new Float32Array(count);
  const bodyField=field(size,5,5,2),grainField=field(size,68,69,9);
  const [broad,broad2]=({
    wood:[[4,3,3],[95,12,13]],plaster:[[32,32,17]],bronze:[[92,12,16],[15,18,19]],
    stone:[[13,13,5]],cloth:[],
  }[kind]??[[13,13,5]]).map(args=>field(size,...args));
  const color=new Uint8Array(count*4),rough=new Uint8Array(count*4),normal=new Uint8Array(count*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,idx=y*size+x,j=idx*4;
    const body=bodyField(x,y),grain=grainField(x,y);
    let l,R,h,warm;
    switch(kind){
      case 'wood': {
        const warp=broad(x,y);
        const layers=Math.sin(tau*(u*16+warp*.57));
        const fiber=Math.sin(tau*(u*49+warp*.83));
        const latewood=Math.pow(Math.max(0,fiber),7);
        const longSpeckle=broad2(x,y)-.5;
        l=216+layers*8-latewood*13+longSpeckle*9;
        R=220+latewood*16+longSpeckle*8;
        h=layers*.12-latewood*.07+longSpeckle*.07;warm=6;
        break;
      }
      case 'cloth': {
        const threadU=Math.sin(tau*u*48),threadV=Math.sin(tau*v*48);
        const warp=Math.sin(tau*(u*24+v*24));
        const relief=(threadU+threadV)*.12+warp*.045+(grain-.5)*.06;
        l=229+relief*20+(body-.5)*6;R=238+relief*22;h=relief;warm=2;
        break;
      }
      case 'plaster': {
        const sand=broad(x,y);
        l=238+(body-.5)*8+(grain-.5)*7;
        R=228+(sand-.5)*22;
        h=(body-.5)*.13+(sand-.5)*.12+(grain-.5)*.15;warm=1;
        break;
      }
      case 'bronze': {
        const brush=broad(x,y)-.5;
        const tarnish=broad2(x,y)-.5;
        l=227+brush*10+tarnish*19;
        R=172+tarnish*54+brush*23;
        h=brush*.068+tarnish*.08;warm=4;
        break;
      }
      default: {
        // Fine, quiet calcite seams, irregular mottling and limestone pinholes.
        const cloud=broad(x,y);
        const warp=.29*(body-.5)+.09*(cloud-.5);
        const seam=Math.pow(Math.max(0,Math.cos(tau*(u+v*2+warp))),32);
        const pale=Math.pow(Math.max(0,Math.cos(tau*(u*2-v-warp*.8))),17);
        const pit=Math.pow(Math.max(0,(grain-.53)*2.12),3);
        l=231+(body-.5)*15+(cloud-.5)*10-seam*11+pale*9-pit*19;
        R=221+(grain-.5)*18+pit*24-seam*24;
        h=(cloud-.5)*.25+seam*.016-pit*.13+(grain-.5)*.16;warm=3;
      }
    }
    height[idx]=h;
    rgba(color,j,l+warm,l,l-warm*1.2);
    rgba(rough,j,R,R,R);
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,j=i*4;
    const dx=(height[y*size+(x+size-1)%size]-height[y*size+(x+1)%size])*1.8;
    const dy=(height[((y+size-1)%size)*size+x]-height[((y+1)%size)*size+x])*1.8;
    const scale=127.5/Math.hypot(dx,dy,1);
    rgba(normal,j,127.5+dx*scale,127.5+dy*scale,127.5+scale);
  }
  return {map:tileTexture(color,size,true),normalMap:tileTexture(normal,size),roughnessMap:tileTexture(rough,size)};
}
function surface(kind) {
  if(!tileSets.has(kind))tileSets.set(kind,makeTiles(kind));
  return tileSets.get(kind);
}
export function stoneTexture(kind='stone') {
  return surface(kind).map;
}
function std(color,roughness=.8,metalness=0,kind=null,relief=.24) {
  return new T.MeshStandardMaterial({
    color,roughness,metalness,
    ...(kind?{...surface(kind),normalScale:new T.Vector2(relief,relief)}:{}),
  });
}

export function makeEnvironment() {
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,'#646478');bg.addColorStop(.34,'#474451');bg.addColorStop(.51,'#2e2b30');bg.addColorStop(1,'#191615');
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);
  [[76,80,64,'rgba(255,222,183,.72)'],[406,94,71,'rgba(199,220,247,.58)'],[245,21,69,'rgba(236,240,255,.83)']].forEach(([x,y,r,tint])=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  });
  const tex=finish(c);
  tex.mapping=T.EquirectangularReflectionMapping;
  return tex;
}

export function makeLabel(lines,{color='#d7b97d',fill=null}={}) {
  const c=document.createElement('canvas');c.width=1024;c.height=lines.length>1?280:120;
  const ctx=c.getContext('2d');
  if(fill){ctx.fillStyle=fill;ctx.fillRect(0,0,c.width,c.height);}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
  lines.forEach(({s,size=54,y=c.height*.5,spacing=0,font='Georgia'})=>{
    ctx.font=`${size}px ${font}`;
    if(spacing===0){ctx.fillText(s,512,y,996);return;}
    const length=ctx.measureText(s).width+(s.length-1)*spacing;
    let x=512-length/2;
    for(const c of s){const w=ctx.measureText(c).width;ctx.fillText(c,x+w/2,y);x+=w+spacing;}
  });
  return finish(c);
}

export function makeShadow() {
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'rgba(14,11,12,.70)');grad.addColorStop(.49,'rgba(14,11,12,.41)');grad.addColorStop(1,'rgba(14,11,12,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  return finish(c);
}

function sconcePool(){
  const c=document.createElement('canvas');c.width=128;c.height=192;
  const ctx=c.getContext('2d');
  // Layer a concentrated tungsten glow over a much softer falloff.
  ctx.translate(64,58);ctx.scale(1,1.66);
  const halo=ctx.createRadialGradient(0,0,1,0,0,58);
  halo.addColorStop(0,'rgba(255,170,95,.31)');
  halo.addColorStop(.18,'rgba(255,167,92,.20)');
  halo.addColorStop(.48,'rgba(243,119,65,.105)');
  halo.addColorStop(1,'rgba(215,110,60,0)');
  ctx.fillStyle=halo;ctx.fillRect(-64,-56,128,145);
  return finish(c);
}

export function createMaterials() {
  const glow=(color,intensity=1)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.43});
  return {
    limestone:std('#c7b392',.83,0,'stone',.34), ivory:std('#e6d9bf',.72,.035,'stone',.21), exterior:std('#a4a39e',.91,.02,'stone',.54),
    black:std('#302c2a',.62,.08,'stone',.26), slate:std('#40454b',.84,.04,'stone',.32), terracotta:std('#806259',.77,0,'stone',.36),
    bronze:std('#ab8155',.50,.78,'bronze',.24), darkBronze:std('#6b5040',.54,.74,'bronze',.19), gold:std('#c9a775',.43,.68,'bronze',.17),
    walnut:std('#4b382d',.76,.015,'wood',.20), woodTrim:std('#7a5c45',.67,.025,'wood',.18),
    jade:std('#374943',.84,0,'plaster',.22), moss:std('#303e31',.88,.02), young:std('#4b5941',.84,.02), bark:std('#3c322a',.92,0,'wood',.27),
    linen:std('#cbba9c',.94,0,'cloth',.23), passe:std('#e0d0ad',.97,0,'cloth',.13), dormant:std('#736254',.96,0,'cloth',.23),
    honey:glow('#ffd9a1',.97), ivoryLight:glow('#ffd6a6',.59), blueLight:glow('#adc7e3',.47),
    sconcePool:new T.MeshBasicMaterial({map:sconcePool(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}),
    line:std('#a88965',.69,.43,'bronze',.16), pool:new T.MeshPhysicalMaterial({color:'#31424a',metalness:.43,roughness:.20,clearcoat:.88,clearcoatRoughness:.21}),
    rose:std('#755b54',.91,0,'plaster',.19), burgundy:std('#523436',.96,0,'cloth',.30), velvet:std('#6c3f4b',1,0,'cloth',.31), ink:std('#282d36',.96,0,'cloth',.24), stage:std('#3d3835',.77,0,'wood',.24),
    pearl:std('#d0c7bd',.69,.04,'stone',.16), sand:std('#cbb598',.76,0,'stone',.23),
  };
}

export function roomMaterials() {
  const palettes={
    atrium:['#c4ae90','#9a866d','#e1cdb1','stone','stone'],
    origins:['#b4a08b','#96836e','#d9c5a9','plaster','stone'],
    her:['#987b7e','#8a7170','#c9a7a4','plaster','wood'],
    art:['#836d59','#755d4b','#c0a081','wood','wood'],
    places:['#708078','#6c8076','#bdc4b2','plaster','stone'],
    little:['#8c7560','#8b7963','#c9b197','plaster','wood'],
    timeline:['#9c8d76','#88765e','#cab595','stone','stone'],
    cinema:['#464853','#515668','#8a8791','cloth','wood'],
    secret:['#596c60','#637468','#a1aa91','plaster','stone'],
    forever:['#b4a49b','#9c8980','#d9c4af','plaster','stone'],
  };
  return Object.fromEntries(Object.entries(palettes).map(([id,[a,b,c,facing,underfoot]])=>[id,{
    wall:std(a,.93,0,facing,.24),
    accent:std(b,.79,.02,facing,.22),
    floor:std(c,underfoot==='wood'?.67:.56,.041,underfoot,.18),
  }]));
}
