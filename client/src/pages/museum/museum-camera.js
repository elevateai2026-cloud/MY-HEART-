import {canStand,clearWalkSegment,EYE_HEIGHT} from "./museum-navigation.js";

export function followCamera({x,z,yaw,pitch}){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  // Retract first, then drop the shoulder shift if a column or wall is close.
  for(const [distance,shoulder] of [[3.15,.66],[2.55,.53],[1.93,.41],[1.34,.26],[.83,.09]]){
    const p={x:x+s*distance+c*shoulder,z:z+c*distance-s*shoulder};
    if(!canStand(p,.24)||!clearWalkSegment({x,z},p))continue;
    return {...p,y:2.08+distance*.22,
      look:{x:x-2.5*s+c*.24,y:EYE_HEIGHT+.04+Math.tan(Math.max(-.55,Math.min(.68,pitch)))*1.95,z:z-2.5*c-s*.24}};
  }
  return null;
}
