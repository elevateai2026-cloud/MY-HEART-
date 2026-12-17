import * as T from 'three';

function finish(canvas, wrap=false) {
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  if (wrap) tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function stoneTexture(kind) {
  const c=document.createElement('canvas');
  c.width=c.height=256;
  const ctx=c.getContext('2d');
  const im=ctx.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const u=x/256,v=y/256,j=(y*256+x)*4;
    const fib=Math.sin(u*25+v*18+Math.sin(v*19)*2.5+Math.sin(u*10-v*4));
    const thread=Math.pow(Math.max(0,Math.sin((u*.73+v)*24+Math.sin(u*13+v*5)*2.7)),22);
    const grain=Math.sin((x+7)*(y+13)*12.9898+v)*1.8;
    let val=234+fib*5.0-thread*15+grain;
    if(kind==='wood')val=207+Math.sin(u*210+Math.sin(v*7+u*20)*2.8)*10+Math.sin(u*30)*13+grain;
    if(kind==='plaster')val=240+fib*2+grain;
    im.data[j]=val;im.data[j+1]=val-1;im.data[j+2]=val-4;im.data[j+3]=255;
  }
  ctx.putImageData(im,0,0);
  return finish(c,true);
}

export function makeEnvironment() {
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,'#604839');bg.addColorStop(.36,'#39332d');bg.addColorStop(.52,'#221c1c');bg.addColorStop(1,'#120c11');
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);
  [[90,85,72,'rgba(255,225,172,.9)'],[390,95,74,'rgba(194,213,245,.49)'],[250,26,78,'rgba(255,246,218,.86)']].forEach(([x,y,r,tint])=>{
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
  const stone=stoneTexture('stone'), plaster=stoneTexture('plaster'), grain=stoneTexture('wood');
  const std=(color, roughness=.8, metalness=0, map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
  const glow=(color,intensity=1.2)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.45});
  return {
    limestone:std('#c2a47d',.83,0,stone), ivory:std('#dfca9d',.67,.08,stone), exterior:std('#8f8d88',.87,.06,stone),
    black:std('#282624',.52,.13,stone), slate:std('#393e43',.82,.08,stone), terracotta:std('#86544a',.72,.03,stone),
    bronze:std('#b07a37',.28,.76), darkBronze:std('#553a26',.37,.71), gold:std('#d8ae6b',.25,.65),
    walnut:std('#38251e',.59,.05,grain), woodTrim:std('#684c38',.53,.08,grain),
    jade:std('#223c33',.74,.06,plaster), moss:std('#25382c',.88,.04), young:std('#425541',.83,.04), bark:std('#342721',.92),
    linen:std('#c5b28d',.91,0,plaster), passe:std('#d7c6a6',.86,0,plaster), dormant:std('#685849',.96,0,plaster),
    honey:glow('#ffce8c',1.1), ivoryLight:glow('#ffc987',.54), blueLight:glow('#96bff7',.77),
    sconcePool:new T.MeshBasicMaterial({map:sconcePool(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}),
    line:std('#9d754e',.71,.42), pool:new T.MeshPhysicalMaterial({color:'#23414c',metalness:.44,roughness:.16,clearcoat:1,clearcoatRoughness:.2}),
    rose:std('#754039',.8), burgundy:std('#4b2523',.81), velvet:std('#752f3b',1.0), ink:std('#202630',.91), stage:std('#333235',.67),
    pearl:std('#c8bbb2',.65,.13,stone), sand:std('#d2ae85',.73,.02,stone),
  };
}

export function roomMaterials() {
  const palettes={
    atrium:['#baa182','#9c8164','#e0c6a0'], origins:['#a98e72','#9b8772','#e9ccaa'],
    her:['#77505b','#85615f','#c69e9b'], art:['#8d6252','#684942','#ddbb8b'],
    places:['#526560','#647b75','#bac4af'], little:['#745e49','#88765f','#ddc19c'],
    timeline:['#816c54','#735e4b','#cfaa76'], cinema:['#343944','#414957','#9e9da8'],
    secret:['#3d4e49','#547269','#b3ae8a'], forever:['#7f6b62','#8c766b','#e5c9ac']
  };
  const map=stoneTexture('plaster'), stone=stoneTexture('stone');
  return Object.fromEntries(Object.entries(palettes).map(([id,[a,b,c]])=>[id,{
    wall:new T.MeshStandardMaterial({color:a,roughness:.88,map}),
    accent:new T.MeshStandardMaterial({color:b,roughness:.68,map}),
    floor:new T.MeshStandardMaterial({color:c,roughness:.51,metalness:.14,map:stone})
  }]));
}
