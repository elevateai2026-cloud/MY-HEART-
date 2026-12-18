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

// Put the lens in front of the visitor, not at the rear camera's viewing
// target. Prefer a near head-on portrait and retract in tight galleries.
export function portraitCamera({x,z,yaw}){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  for(const [distance,side] of [[1.32,.2],[1.32,-.2],[1.02,.16],[1.02,-.16],[.78,.25],[.78,-.25],[.61,0]]){
    const p={x:x-s*distance+c*side,z:z-c*distance-s*side};
    if(canStand(p,.18)&&clearWalkSegment({x,z},p)){
      return {...p,y:1.57,look:{x,y:1.525,z}};
    }
  }
  return null;
}
