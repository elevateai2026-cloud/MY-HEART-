import {DOORS,roomFor} from './museum-layout.js';

// Project door edges into a horizontal angular interval, then intersect with
// the preceding doorway. This retains the long view through Timeline while
// excluding entire wings behind masonry. Expand for reveals at a threshold.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function visibleRooms({x,z},yaw,halfFov){
  const id=roomFor(x,z)?.id??'arrival',seen=new Set([id]);
  function visit(current,left,right){
    for(const d of DOORS){
      const next=current===d.a?d.b:current===d.b?d.a:null;
      if(!next||seen.has(next))continue;
      const normal=d.at-(d.axis==='z'?z:x);
      const offset=d.axis==='z'?x:z;
      const angle=p=>(d.axis==='z'?Math.atan2(x-p,-normal):Math.atan2(-normal,z-p))-yaw;
      const center=wrap(angle((d.from+d.to)/2));
      const A=center+wrap(angle(d.from-.16)-center);
      const B=center+wrap(angle(d.to+.16)-center);
      const near=Math.abs(normal)<.42&&offset>d.from-.5&&offset<d.to+.5;
      const lo=near?left:Math.max(left,Math.min(A,B)-.035);
      const hi=near?right:Math.min(right,Math.max(A,B)+.035);
      if(lo>hi)continue;
      seen.add(next);visit(next,lo,hi);
    }
  }
  visit(id,-halfFov,halfFov);
  return seen;
}
