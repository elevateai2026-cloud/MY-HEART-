import * as T from 'three';
import {Kit,half,PI,crown,curve} from './architecture-kit.js';
import {portico,leaf} from './portico.js';
import {galleries} from './galleries.js';
import {mount} from './exhibition.js';
import {atrium} from './atrium.js';
import {BY_ID,WALLS,DOORS,OBSTACLES,EXHIBITS,centerOf} from './museum-layout.js';

export function wallPose({axis,at,along,side}){
  return axis==='x'?[at,0,along,side*half]:[along,0,at,side===1?0:PI];
}
const clamp=x=>Math.min(1,Math.max(0,x));
const tones={atrium:'#eddbbe',her:'#883b46',art:'#ffe5bf',places:'#689392',little:'#d5b484',
  timeline:'#dfc7aa',cinema:'#512936',secret:'#f2c3ab',forever:'#fff8ed'};
function floor(k,r){
  const {x,z}=centerOf(r),w=r.x1-r.x0,d=r.z1-r.z0;
  if(k.far){k.panel("marble",x,0,z,w,d,.79,-half);return;}
  const bays=Math.round(w/1.46),rows=Math.round(d/1.19),a=w/bays,b=d/rows;
  const obs=OBSTACLES.filter(o=>o.roomId===r.id);
  const edge=(p,l,h)=>Math.max(l-p,p-h,0);
  const pools=EXHIBITS.filter(e=>e.roomId===r.id).map(e=>wallPose({...e,at:e.at+e.side*1.38}));
  k.panel('paving',x,-.012,z,w,d,.57,-half);
  for(let i=0;i<bays;i++)for(let j=0;j<rows;j++){
    const xx=r.x0+(i+.5)*a,zz=r.z0+(j+.5)*b;
    const variation=.86+.066*Math.cos(i*571+j*89);
    k.panel('marble',xx,0,zz,a-.012,b-.012,(u,v)=>{
      const X=xx+u,Z=zz-v;
      const margin=Math.min(X-r.x0,r.x1-X,Z-r.z0,r.z1-Z);
      let ao=.38+.62*clamp(margin/1.18);
      for(const o of obs){
        const dx=edge(X,o.x0,o.x1),dz=edge(Z,o.z0,o.z1);
        const gap=o.roomId==='atrium'&&o.guide?Math.max(0,Math.hypot(X,Z-1.8)-1.63)**2:dx*dx+dz*dz;
        ao*=1-.86*Math.exp(-gap*6);
      }
      let wash=0;
      for(const [cx,,cz] of pools)wash+=Math.exp(-((cx-X)**2+(cz-Z)**2)*.54);
      const sky=r.id==='atrium'?1.03*Math.exp(-((X/4)**2)):.27;
      return new T.Color(.56+sky+wash,.51+sky+.63*wash,.48+sky*1.13+.33*wash).multiplyScalar(ao*variation);
    },-half,k.low?.51:.37);
  }
  for(const [inset,width,mat] of [[.83,.037,'brass'],[1,.15,'black'],[1.27,.023,'black']]){
    k.surround(mat,x,.005,z,w-inset*2,d-inset*2,[[0,0],[width,0]],.78,-half);
  }
}
function wall(k,r,segment,h){
  const {axis,at,from,to,side}=segment;
  const mid=(from+to)/2,w=to-from;
  const centers=EXHIBITS.filter(e=>e.roomId===r.id&&e.axis===axis&&e.at===at&&e.along>from&&e.along<to)
    .map(e=>(e.along-mid)*(axis==='x'?-side:side));
  const colour=new T.Color(tones[r.id]||'#d5bea3');
  k.at(...wallPose({...segment,along:mid}),()=>{
    k.panel(({her:'fabric',little:'fabric',cinema:'fabric',art:'walnut',secret:'rosewood'})[r.id]||'plaster',0,h/2,.008,w,h,(x,y)=>{
      const height=h/2+y,margin=Math.min(w/2-Math.abs(x),h-height,height);
      const ao=.37+.63*clamp(margin/.55);
      let power=.18*Math.exp(-((height-2)**2)/2);
      for(const i of centers){
        const radius=Math.max(.18,(4.2-height)*.45);
        power+=2.13*Math.exp(-((x-i)**2)/(radius*radius)-((height-2.55)**2)*.56);
      }
      return new T.Color(.61+power,.59+.69*power,.64+.36*power).multiply(colour).multiplyScalar(ao);
    },0,k.low?.41:.245);
    if(r.id==='her'){
      k.box('rosewood',0,5.48,.036,w,1.01,.046);
      k.box('brass',0,4.97,.053,w,.044,.063);
      for(let i=0;i<Math.floor(w/.18);i++)k.box('rosewood',-w/2+.09+i*.18,5.42,.066,.073,.84,.057,1.16);
    }
    k.box('black',0,.105,.068,w,.21,.13);
    k.box('brass',0,.223,.067,w,.032,.118);
    crown(k,w,h-.54,0,'stone',1.65);
    k.box('stone',0,h-.65,.062,w,.18,.12,.85);
    k.box('brass',0,h-.78,.051,w,.055,.094);
  });
}
function portal(k,r,door,h){
  const {axis,at,from,to}=door;
  const side=(axis==='x'?r.x0:r.z0)===at?1:-1;
  const front=door.a==='arrival',radius=(to-from)/2,spring=front?4.22:2.7,rise=front?1.96:2.18;
  k.at(...wallPose({axis,at,side,along:(from+to)/2}),()=>{
    const points=[[radius,spring],[radius,h],[-radius,h],...curve(radius,rise).reverse().map(([x,y])=>[x,y+spring])];
    k.shape('stone',points,0,0,0,.068,.85);
    k.arch('stone',0,spring,.05,radius,rise,.29,.225);
    k.arch('brass',0,spring,.275,radius+.05,rise+.05,.025,.02);
    k.arch('marble',0,spring,.21,radius+.24,rise+.24,.105,.1);
    for(const s of [-1,1]){
      k.box('stone',s*(radius+.155),spring/2,.146,.31,spring,.29,1,.016);
      k.box('marble',s*(radius+.16),spring,.18,.49,.16,.36,.98,.02);
      k.box('brass',s*(radius+.065),spring/2,.299,.025,spring,.024);
      k.box('marble',s*(radius+.15),.21,.16,.39,.42,.33);
    }
    if(!front){crown(k,to-from,h-.54,.06,"stone",1.65);k.box("stone",0,h-.65,.12,to-from,.18,.12,.85);k.box("brass",0,h-.78,.111,to-from,.055,.094);}
    if(!front)k.shape('marble',[[-.13,0],[.13,0],[.19,.47],[-.19,.47]],0,spring+rise-.035,.23,.128,1.1,.015);
  });
}

export function buildZone(m,quality,id){
  const k=new Kit(m,quality),r=BY_ID[id];
  if(id==='arrival')portico(k);
  else{
    const h=id==='atrium'?6.46:r.height;
    floor(k,r);
    WALLS.filter(s=>s.roomId===id).forEach(s=>wall(k,r,s,h));
    DOORS.filter(d=>d.a===id||d.b===id).forEach(d=>portal(k,r,d,h));
    if(id==='atrium')atrium(k,r);
    else{
      const {x,z}=centerOf(r);
      k.panel(['cinema','secret'].includes(id)?'walnut':'plaster',x,h,z,r.x1-r.x0,r.z1-r.z0,.92,half);
      galleries[id](k,r);
    }
    for(const item of EXHIBITS.filter(e=>e.roomId===id))k.at(...wallPose(item),()=>mount(k,item));
  }
  return k.finish();
}
export function bronzeDoor(m,quality,side){
  const k=new Kit(m,quality);
  leaf(k,side);
  const model=k.finish();
  model.traverse(o=>{o.castShadow=false;});
  return model;
}
