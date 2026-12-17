import * as T from 'three';
import {column,crown,curve,half,PI} from './architecture-kit.js';

// The glazing spans between continuous spring beams. Use the same ellipse
// for the glass, end masonry, intermediate ribs and longitudinal glazing bars.
function roof(k,r){
  const [radius,rise,spring]=[7.7,3.44,6.46];
  const arc=curve(radius,rise,48);
  const depth=r.z1-r.z0,center=(r.z0+r.z1)/2;
  const roof=new T.PlaneGeometry(1,depth,48,1);
  const pos=roof.attributes.position;
  for(let i=0;i<pos.count;i++){
    const [x,y]=arc[i%49];
    pos.setXYZ(i,x,y,pos.getY(i));
  }
  roof.computeVertexNormals();
  k.add('day',roof,0,spring,center,(x,y)=>new T.Color(.96,.97,1).multiplyScalar(.38+y*.19));
  for(let i=0;i<arc.length;i+=2){
    const [x,y]=arc[i];
    k.box('iron',x,spring+y-.04,center,.058,.095,depth);
  }
  const axes=[r.z0,-4.5,-.4,4.1,8.4,r.z1];
  for(const [i,z] of axes.entries()){
    k.arch('stone',0,spring,z-.116,7.4,3.13,.33,.232,.89);
    k.arch('brass',0,spring,z-.125,7.4,3.13,.06,.25);
    if(i>0)for(const t of [.25,.5,.75]){
      k.arch('iron',0,spring,z+(axes[i-1]-z)*t,7.6,3.32,.12,.053);
    }
  }
  for(const z of [r.z0,r.z1]){
    k.shape('stone',[[-7.7,0],...arc],0,spring,z-.04,.08,.81);
    k.arch('marble',0,spring,z-.12,7.02,2.79,.18,.24);
  }
  for(const side of [-1,1]){
    k.box('plaster',side*8.64,6.32,center,2.75,.37,depth,.72);
    k.box('stone',side*7.67,6.04,center,1.02,.52,depth);
    k.at(side*7.2,5.81,center,-side*half,()=>crown(k,depth,0,0,'marble',1.4));
    k.box('brass',side*7.125,5.83,center,.045,.085,depth);
    for(let j=0;j<49;j++)k.box('stone',side*7.114,6.14,r.z0+.32+j*.38,.13,.157,.16);
  }
  k.repeat(a=>column(a,5.8),[-7.7,7.7].flatMap(x=>axes.slice(1,-1).map(z=>[x,0,z,0])));
}

// A rounded lenticular section turns gradually about the tangent. Using
// analytical, closed frames keeps both the silhouette and highlights seamless.
function ribbon(sign,low){
  const count=low?80:160,cross=low?10:18;
  const geo=new T.PlaneGeometry(1,1,count,cross);
  const a=geo.attributes.position;
  for(let i=0;i<=count;i++){
    const t=2*PI*i/count,angle=.38*Math.sin(2*t+sign)+.45*sign;
    const x=.994*Math.cos(t),y=1.48*Math.sin(t),z=sign*(.41*Math.cos(t)+.22*Math.sin(t))+.19*Math.sin(2*t);
    for(let j=0;j<=cross;j++){
      const u=2*PI*j/cross;
      const w=(.16+.049*Math.sin(t*2))*Math.cos(u),d=.052*Math.sin(u);
      const radial=w*Math.cos(angle)-d*Math.sin(angle),depth=d*Math.cos(angle)+w*Math.sin(angle);
      a.setXYZ(j*(count+1)+i,x+radial*Math.cos(t),y+radial*Math.sin(t),z+depth);
    }
  }
  geo.rotateZ(sign*.54);
  geo.computeVertexNormals();
  return geo;
}

export function atrium(k,r){
  roof(k,r);
  k.at(0,0,1.8,0,()=>{
    for(const [s,w,mat] of [[1.97,.15,'black'],[2.2,.019,'brass'],[2.34,.043,'bronze'],[3.28,.027,'brass']]){
      k.add(mat,new T.RingGeometry(s,s+w,128),0,.008,0,1,-half);
    }
    k.turn('black',0,0,0,[[1.73,0],[1.73,.072],[1.66,.108],[1.49,.115],[1.46,.165],[1.46,.54],[1.5,.574],[1.5,.621],[1.48,.64],[0,.64]],.84,96);
    k.turn('brass',0,0,0,[[1.465,.483],[1.465,.498]],1,96);
    for(const side of [-1,1]){
      k.add('brass',ribbon(side,k.low),side*.24,2.065,0,(x,y,z)=>new T.Color(1,.78+.09*y,.68+.14*z).multiplyScalar(.85+.27*side+.15*y));
    }
  });
}
