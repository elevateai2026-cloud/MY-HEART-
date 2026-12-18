export const STEP_DISTANCE=.66;
const start=.78;

// Two opposite contacts, one full gait cycle over two steps. Distance, not
// elapsed time, drives the animation and the corresponding sole impact.
export function createGait(){
  let steps=start, weight=0;
  const pose={left:0,right:0,kneeLeft:0,kneeRight:0,bob:0,roll:0,weight:0,foot:null,strength:0};
  return (distance,dt,motion=true)=>{
    const moving=Number.isFinite(distance)&&distance>0&&distance<STEP_DISTANCE;
    const previous=Math.floor(steps);
    if(moving)steps+=distance/STEP_DISTANCE;
    const contact=Math.floor(steps);
    const phase=(steps%2)*Math.PI;
    const velocity=moving?distance/Math.max(dt,1/240):0;
    const target=moving&&motion?Math.min(1,velocity*1.15):0;
    weight+=(target-weight)*(1-Math.exp(-dt*(target>weight?17:22)));
    if(weight<.008&&!moving){weight=0;steps=start;}
    const swing=Math.cos(phase),passing=Math.sin(phase);
    pose.left=swing*.39*weight;
    pose.right=-pose.left;
    pose.kneeLeft=(.075+.78*Math.max(0,-passing))*weight;
    pose.kneeRight=(.075+.78*Math.max(0,passing))*weight;
    pose.bob=(-.039+.023*passing*passing)*weight;
    pose.roll=passing*.027*weight;
    pose.weight=weight;
    pose.foot=moving&&contact!==previous?(contact%2?"right":"left"):null;
    pose.strength=Math.min(1,Math.max(.38,velocity/2.25));
    return pose;
  };
}
