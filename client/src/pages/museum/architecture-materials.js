import * as T from 'three';

// Each UV unit represents a metre. Colour and relief share the same origin.
const tiles = import.meta.glob('./surfaces/*.webp',{eager:true,import:'default'});
export function createMaterials(quality, invalidate) {
  const low=quality==='performance', library={}, maps=new Map();
  const loader=new T.TextureLoader();
  function texture(key,scale,linear=false){
    const id=key+scale+linear;
    if(maps.has(id))return maps.get(id);
    const map=loader.load(tiles['./surfaces/'+key+(linear?'-rg':'')+'.webp'],invalidate);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(1/scale,1/scale);
    map.anisotropy=low?1:quality==='cinematic'?8:4;
    map.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;
    maps.set(id,map);
    return map;
  }
  function surface(name,color,key,scale,roughness,bump,metalness=0,extra={}){
    const map=key&&texture(key,scale);
    if(!metalness&&(low||quality==='balanced'&&!['marble','black'].includes(name))){library[name]=new T.MeshLambertMaterial({color,map:map||null,vertexColors:true,side:T.DoubleSide});return;}
    const data=key&&!low?texture(key,scale,true):null;
    library[name]=new T.MeshStandardMaterial({color,map:map||null,vertexColors:true,
      roughness:data?roughness:roughness*.76,roughnessMap:data,bumpMap:data,bumpScale:bump,
      metalness,side:T.DoubleSide,...extra});
  }
  surface('stone','#e1d4bc','lime',3.1,.92,.013);
  surface('plaster','#f5e7cd','lime',3.1,1,.004);
  surface('paving','#948c80','lime',3.1,.93,.02);
  surface('marble','#decfb5','breccia',4.9,.68,.004);
  surface('black','#343536','breccia',4.9,.59,.006);
  surface('walnut','#986849','walnut',1.85,.78,.008);
  surface('rosewood','#744334','walnut',1.85,.64,.007);
  surface('fabric','#ffffff','weave',.84,.99,.008);
  surface('velvet','#8d3541','weave',.84,.96,.012);
  surface('bronze','#725137','lime',3.1,.5,.003,.82);
  surface('brass','#d6a15e','lime',3.1,.39,.002,.79);
  surface('gilt','#f2d294',null,1,.34,0,.72);
  surface('iron','#272427',null,1,.54,0,.64);
  surface('pool','#46677e','breccia',4.9,.32,.075,.74);
  surface('glass','#a5cce0',null,1,.19,0,.4,{transparent:true,opacity:.19,depthWrite:false});
  for(const [id,color] of Object.entries({light:'#ffdda0',day:'#c4dcfa',white:'#ffffff'})){
    library[id]=new T.MeshBasicMaterial({color,vertexColors:true,side:T.DoubleSide,toneMapped:false});
  }
  library.dispose=()=>{maps.forEach(t=>t.dispose());Object.values(library).forEach(m=>m.dispose?.());};
  return library;
}

// Linear HDR lighting rig with skylight, side window banks, and amber uplights.
export function makeEnvironment(){
  const w=256,h=128,buffer=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const b=y/h;
    const roof=b>.69&&b<.89&&x%12>1;
    const window=b>.47&&b<.66&&x%64<19&&x%5!==0;
    const key=roof?1.4:window?4.5:b<.45?.085:.19;
    const strip=b>.3&&b<.52&&x%49<3?4:0;
    buffer.set([key+strip,key*.98+strip*.57,key*1.01+strip*.25,1].map(T.DataUtils.toHalfFloat),4*(x+y*w));
  }
  const env=new T.DataTexture(buffer,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;
  return env;
}

export function inscription(text,width,height,ink='#f4dfae',ground=null){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=Math.round(1024*height/width);
  const c=canvas.getContext('2d');
  if(ground){c.fillStyle=ground;c.fillRect(0,0,canvas.width,canvas.height);}
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='500 100px Georgia,serif';
  const limit=height>1?710:974;
  const size=Math.min(canvas.height*.59,100*limit/c.measureText(text).width);
  c.font='500 '+size+'px Georgia,serif';
  c.fillText(text,512,canvas.height*.5+size*.05);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}
