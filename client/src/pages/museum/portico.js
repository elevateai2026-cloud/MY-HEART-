import * as T from 'three';
import {column,crown,curve,half,ogee,PI} from './architecture-kit.js';

function lantern(k){
  k.turn('iron',0,0,0,[[.19,0],[.19,.07],[.13,.1],[.1,.29],[.052,.36],[.04,1.34],[.095,1.39],[.095,1.45],[.2,1.55]]);
  k.box('light',0,1.81,0,.285,.5,.285);
  for(const x of [-.15,.15])for(const z of [-.15,.15])k.box('bronze',x,1.8,z,.026,.55,.026);
  k.box('iron',0,1.55,0,.4,.05,.4);
  k.box('iron',0,2.07,0,.42,.05,.42);
  k.turn('iron',0,2.08,0,[[.29,0],[.072,.17],[.059,.22],[.02,.26],[0,.32]],1,4);
}
function laurel(k){
  k.turn('paving',0,0,0,[[.45,0],[.45,.1],[.31,.14],[.22,.26],[.32,.4],[.47,.51],[.58,.72],[.6,.84],[.635,.87],[.635,.96],[0,.96]]);
  k.turn('bronze',0,.8,0,[[.596,0],[.619,.016],[.619,.042],[.596,.063]]);
  k.rod('walnut',[0,.95,0],[0,2,0],.08);
  const random=(()=>{let s=402;return ()=>((s=s*16807%2147483647)/2147483647);})();
  const positions=[],colors=[];
  for(let i=0;i<(k.low?620:1450);i++){
    const angle=i*2.4,y=random()*2-1,r=Math.sqrt(1-y*y)*(.6+random()*.28);
    const x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    const a=new T.Vector3(x,2.33+y*.94,z);
    const end=a.clone().add(new T.Vector3(.23*x,.14+random()*.12,.23*z));
    const b=a.clone().lerp(end,.56),d=new T.Vector3(-z,random()*.08,x).normalize().multiplyScalar(.078);
    const c=new T.Color('#506541').multiplyScalar(.28+random()*.94+y*.19);
    for(const v of [a,b.clone().add(d),end,a,end,b.clone().sub(d)]){positions.push(...v.toArray());colors.push(...c.toArray());}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
  k.add('stone',geo,0,0,0,(_,y,z,i)=>new T.Color().fromArray(colors,3*i));
}

export function fanlight(k,r,h,mat='light'){
  k.shape(mat,curve(r,h),0,0,0,.03,.84);
  for(let i=1;i<12;i++){
    const a=i*PI/12;
    k.rod('iron',[0,0,.06],[Math.cos(a)*r,Math.sin(a)*h,.06],.025);
  }
  for(const s of [.31,.68,.98])k.arch('bronze',0,0,.04,r*s,h*s,.05,.06);
  k.box('bronze',0,0,.08,r*2,.12,.16);
}
export function casement(k,width,sill,spring,mat='day'){
  const r=width/2,h=spring-sill;
  k.panel(mat,0,sill+h/2,.026,width,h,(x,y)=>new T.Color(1,.98,.94).multiplyScalar(.86+.3*y/h-.23*(x/r)**4));
  k.at(0,spring,0,0,()=>fanlight(k,r,r,mat));
  for(let i=-2;i<=2;i++)k.box('iron',i*r/2,sill+h/2,.092,.053,h,.09);
  for(let i=1;i<5;i++)k.box('bronze',0,sill+h*i/5,.081,width,.032,.08);
  for(const sign of [-1,1]){
    k.box('stone',sign*(r+.1),sill+h/2,.115,.2,h,.25,.81);
    k.box('stone',sign*(r+.19),sill+h/2,.203,.075,h,.21,1.1);
    k.box('stone',sign*(r+.1),spring,.17,.34,.12,.39);
  }
  k.arch('stone',0,spring,0,r,r,.2,.26,.9);
  k.arch('stone',0,spring,.22,r+.16,r+.16,.06,.095,1.18);
  k.box('marble',0,sill,.16,width+.59,.14,.45,1,.022);
}
export function leaf(k,sign){
  const x=-sign*1.69;
  k.box('bronze',x,2.11,0,3.38,4.22,.16,.41);
  for(const side of [-1,1])k.at(x,0,.081*side,side===1?0:PI,()=>{
    for(const offset of [-.77,.77])for(const [y,h] of [[.56,.73],[2.05,2],[3.53,.73]]){
      k.surround('bronze',offset,y,0,1.38,h,ogee.map(([i,d])=>[i*1.5,d*2]),1.4);
      k.surround('brass',offset,y,.068,1.34,h-.04,[[0,0],[.012,.014],[.03,.014],[.036,0]]);
      k.box('bronze',offset,y,.015,.98,h-.39,.055,.77,.025);
    }
    const pull=-side*sign*1.31;
    for(const y of [1.07,1.95])k.rod('brass',[pull,y,0],[pull,y,.22],.05);
    k.rod('gilt',[pull,.97,.22],[pull,2.05,.22],.038);
  });
}

export function portico(k){
  // A flush accessible walk sits between the raised flanking stylobates.
  k.panel('paving',0,-.018,26,66,28,(x,y)=>{
    const d=Math.abs(x),z=26-y;
    const distance=Math.min(...[16.3,22,27].map(a=>Math.hypot(d-7.8,a-z)));
    return new T.Color(.44,.52,.68).multiplyScalar(1-.94*Math.exp(-distance*distance));
  },-half,.42);
  for(let i=0;i<14;i++)for(let j=-2;j<2;j++){
    const z=12.75+i*1.5,x=(j+.5)*1.5;
    k.panel('stone',x,0,z,1.492,1.49,(a,b)=>{
      const t=z-b,f=Math.abs(x+a),v=2*Math.exp(-((f-3)**2)*1.8)*(.57+.43*Math.cos((t-17)*PI/3));
      return new T.Color(.23+v,.3+v*.59,.45+v*.24).multiplyScalar(.9+.09*Math.sin(i*4+j));
    },-half);
  }
  const lamps=[],shrubs=[],columns=[];
  for(const s of [-1,1]){
    for(const z of [17,23,29])lamps.push([s*3.19,0,z,0]);
    for(const z of [16.3,22,27])shrubs.push([s*7.8,0,z,0,1.08]);
    for(const x of [3.99,6.36,8.72])columns.push([s*x,.44,14.08,0]);
    k.panel('pool',s*5.08,.037,24,3.12,13.8,(x,y)=>{
      const flicker=.4+.4*Math.cos(37*y+7*x)+.2*Math.sin(14*y);
      const reflection=Math.exp(-((s*x+1.31)**2)*8)*flicker;
      return new T.Color(.56+8*reflection,.77+2.8*reflection,1+reflection);
    },-half,.135);
    for(const x of [3.41,6.75])k.box('marble',s*x,.045,24,.23,.14,14.2,.6,.027);
    for(const z of [17,31])k.box('marble',s*5.08,.045,z,3.3,.14,.23,.6,.02);
    for(let i=0;i<3;i++){
      k.box('stone',s*6.86,.072+i*.146,13.91-i*.23,7.56,.145,3.94-i*.46,.49,.018);
    }
    k.box('stone',s*12.7,3.68,12.015,18.6,7.36,.03,.32);
    for(let j=0;j<14;j++)for(let i=0;i<12;i++){
      const x=3.405+i*1.55,y=.27+j*.525;
      const power=(.15+.9*Math.exp(-((y-2)**2)*.17))*(Math.exp(-((x+.77-4.8)**2)*.25)*1.2+Math.exp(-((x+.77-9.7)**2)*.23));
      k.box('stone',s*(x+.77),y,12.035,1.54,.515,.075,new T.Color(.19+power,.29+power*.58,.5+power*.17).multiplyScalar(.83+.1*Math.sin(j*13+i*9)));
    }
    for(const x of [5.12,10.86,14.68,18.5]){
      k.at(x*s,0,12.09,0,()=>casement(k,1.85,1.28,4.82,'light'));
    }
    for(const x of [9.31,12.74,16.56,20.38]){
      k.box('stone',s*x,3.69,12.28,.69,6.55,.41,.8);
      k.box('stone',s*x,.41,12.25,1,.82,.68,.75);
      k.box('stone',s*x,6.53,12.28,1,.42,.65);
    }
    k.box('stone',s*3.63,2.09,12.25,.45,4.18,.67,.96);
  }
  k.repeat(lantern,lamps);k.repeat(laurel,shrubs);k.repeat(a=>column(a,6.1,true),columns);
  k.at(0,4.22,12.015,0,()=>fanlight(k,3.4,1.96));
  k.arch('stone',0,4.22,11.96,3.4,1.96,.32,.55);
  k.arch('marble',0,4.22,12.38,3.68,2.24,.105,.22);
  k.shape('stone',[[3.4,4.22],[3.4,7.38],[-3.4,7.38],...curve(3.4,1.96).reverse().map(([x,y])=>[x,y+4.22])],0,0,11.72,.28,.65);
  k.box('stone',0,7.05,12.29,43,.79,.56,.7);
  crown(k,43,7.34,12.57,'stone',1.8);
  k.box('stone',0,6.89,13.33,18.72,.7,2.6,.8);
  k.box('bronze',0,6.935,14.64,18.68,.58,.05,.55);
  crown(k,18.96,6.37,14.64);
  crown(k,19.54,7.36,14.64,'stone',1.45);
  for(let i=-32;i<=32;i++)k.box('stone',i*.29,7.29,14.65,.155,.165,.35,.9);
  k.shape('stone',[[-9.55,0],[9.55,0],[0,2.17]],0,7.75,12,2.54,.42);
  for(const s of [-1,1]){
    const g=new T.BoxGeometry(10.12,.235,1);
    k.add('stone',g,4.86*s,8.87,14.54,.91,0,-s*.224);
    k.add('marble',new T.BoxGeometry(9.85,.09,.54),4.8*s,8.63,14.44,.82,0,-s*.224);
  }
  k.add('brass',new T.TorusGeometry(.45,.035,8,60),-.195,8.54,14.595);
  k.add('bronze',new T.TorusGeometry(.45,.043,8,60),.195,8.54,14.58);
}
