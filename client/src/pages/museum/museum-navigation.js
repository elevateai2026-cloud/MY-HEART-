import {DOORS,EXTERIOR,OBSTACLES,ROOMS,WALLS} from "./museum-layout.js";

export const EYE_HEIGHT=1.66;
export const ENTRANCE_MS=5250;
export const PLAYER_RADIUS=.33;
export const SPAWN={x:0,z:31};
export const ENTRY={x:0,z:9.55};
const space=[EXTERIOR,...ROOMS];
const point=(x,z)=>({x,z});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

export function roomAt({x,z}){
  return space.find(({x0,x1,z0,z1})=>x>=x0&&x<=x1&&z>=z0&&z<=z1)??null;
}

export function canStand(p,radius=PLAYER_RADIUS){
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!roomAt(p))return false;
  for(const {axis,at,from,to} of WALLS){
    const normal=axis==="x"?p.x:p.z;
    if(Math.abs(at-normal)>=radius)continue;
    const along=axis==="x"?p.z:p.x;
    if(Math.hypot(normal-at,along-clamp(along,from,to))<radius)return false;
  }
  return !OBSTACLES.some(({x0,x1,z0,z1})=>p.x>x0-radius&&p.x<x1+radius&&p.z>z0-radius&&p.z<z1+radius);
}

export function clearWalkSegment(a,b){
  const steps=Math.max(1,Math.ceil(gap(a,b)/.19));
  for(let i=0;i<=steps;i++){
    const n=i/steps;
    if(!canStand(point(a.x+(b.x-a.x)*n,a.z+(b.z-a.z)*n)))return false;
  }
  return true;
}

export function moveWithWalls(p,dx,dz){
  let x=p.x,z=p.z;
  // Small substeps prevent a low frame rate (or a swipe) tunneling through walls.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
  for(let i=0;i<steps;i++){
    const nx=x+dx/steps,nz=z+dz/steps;
    if(canStand(point(nx,nz))){x=nx;z=nz;continue;}
    if(canStand(point(nx,z)))x=nx;
    if(canStand(point(x,nz)))z=nz;
  }
  return point(x,z);
}

export function roomDestination(roomId){
  const room=space.find(p=>p.id===roomId);
  if(!room)return null;
  if(room.id==="arrival"&&canStand(SPAWN))return SPAWN;
  if(room.id==="atrium"&&canStand(ENTRY))return ENTRY;
  const x=(room.x0+room.x1)/2,z=(room.z0+room.z1)/2;
  for(const [dx,dz] of [[0,0],[0,2],[2,0],[-2,0],[0,-2],[2,2],[-2,2]]){
    const target=point(x+dx,z+dz);
    if(roomAt(target)?.id===roomId&&canStand(target))return target;
  }
  return null;
}

// The dense tour graph includes every pier. Intersect the entire segment
// with inflated bounds, avoiding both point sampling cost and corner grazes.
const barriers=[...OBSTACLES,...WALLS.map(w=>w.axis==="x"?
  {x0:w.at,x1:w.at,z0:w.from,z1:w.to}:{x0:w.from,x1:w.to,z0:w.at,z1:w.at})];
function clearTourSegment(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,r=PLAYER_RADIUS;
  for(const o of barriers){
    const left=o.x0-r-a.x,right=o.x1+r-a.x,near=o.z0-r-a.z,far=o.z1+r-a.z;
    if(Math.max(0,dx)<=left||Math.min(0,dx)>=right||Math.max(0,dz)<=near||Math.min(0,dz)>=far)continue;
    const startX=dx?(dx>0?left:right)/dx:0,endX=dx?(dx>0?right:left)/dx:1;
    const startZ=dz?(dz>0?near:far)/dz:0,endZ=dz?(dz>0?far:near)/dz:1;
    if(Math.max(startX,startZ)<Math.min(endX,endZ))return false;
  }
  return true;
}

let graph,walkGraph;
function makeGraph(wallTour=false){
  const margin=PLAYER_RADIUS+.13;
  const anchors=[];
  for(const {axis,at,from,to} of DOORS){
    const along=(from+to)/2;
    for(const side of [-1,1]){
      anchors.push(axis==="x"?point(at+margin*side,along):point(along,at+margin*side));
    }
  }
  for(const {x0,x1,z0,z1} of OBSTACLES.filter(item=>item.guide||wallTour&&item.roomId!=="arrival")){
    for(const x of [x0-margin,x1+margin])for(const z of [z0-margin,z1+margin])anchors.push(point(x,z));
  }
  const nodes=anchors.filter(p=>canStand(p));
  const edges=nodes.map(()=>[]);
  nodes.forEach((a,i)=>{
    for(let j=i+1;j<nodes.length;j++){
      const b=nodes[j];
      if(wallTour&&gap(a,b)>24)continue;
      if(!(wallTour?clearTourSegment:clearWalkSegment)(a,b))continue;
      const distance=gap(a,b);
      edges[i].push([j,distance]);edges[j].push([i,distance]);
    }
  });
  return {nodes,edges};
}

export function routeTo(start,destination){
  const goal=typeof destination==="string"?roomDestination(destination):destination?.roomId&&!destination.exact?roomDestination(destination.roomId):destination;
  if(!canStand(start)||!canStand(goal))return [];
  const origin=point(start.x,start.z),target=point(goal.x,goal.z);
  const clear=destination?.wall?clearTourSegment:clearWalkSegment;
  if(clear(origin,target))return [origin,target];
  // The wall walk needs short detours around individual piers and benches.
  // Free navigation keeps its small doorway graph.
  const network=destination?.wall?(walkGraph??=makeGraph(true)):(graph??=makeGraph());
  const nodes=[...network.nodes,origin,target];
  const begin=nodes.length-2,end=nodes.length-1;
  const links=network.edges.map(a=>a.slice());
  links.push([],[]);
  for(let i=0;i<begin;i++){
    const a=nodes[i];
    if(clear(origin,a)){const length=gap(origin,a);links[begin].push([i,length]);links[i].push([begin,length]);}
    if(clear(a,target)){const length=gap(a,target);links[i].push([end,length]);links[end].push([i,length]);}
  }
  const distances=nodes.map(()=>Infinity),prior=nodes.map(()=>-1),unvisited=new Set(nodes.map((_,i)=>i));
  distances[begin]=0;
  while(unvisited.size){
    let next=-1;
    for(const i of unvisited)if(next===-1||distances[i]<distances[next])next=i;
    if(!Number.isFinite(distances[next]))break;
    if(next===end){
      const steps=[];
      for(let i=end;i!==-1;i=prior[i])steps.push(nodes[i]);
      return steps.reverse();
    }
    unvisited.delete(next);
    for(const [leaf,length] of links[next]){
      const distance=distances[next]+length;
      if(distance<distances[leaf]){distances[leaf]=distance;prior[leaf]=next;}
    }
  }
  return [];
}
