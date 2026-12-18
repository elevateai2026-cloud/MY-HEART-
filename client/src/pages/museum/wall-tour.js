import {PerspectiveCamera,Vector3} from "three";
import {OBSTACLES,WALLS} from "./museum-layout.js";
import {canStand,EYE_HEIGHT,roomAt} from "./museum-navigation.js";
import {beginFullTour} from "./museum-tour.js";

export const museumFov=(width,height)=>width<height?69:56;
export const printCenter=p=>p.high?3.29:1.62;
const tangent=p=>p.axis==="x"?"z":"x";

function neighbors(a,b){
  if(!b||a.roomId!==b.roomId||a.axis!==b.axis||a.at!==b.at||a.side!==b.side||a.high!==b.high)return false;
  const gap=Math.abs(a.along-b.along);
  // At most two hanging bays, on one solid run. Never shoot across a door.
  return gap<=3.25&&WALLS.some(w=>w.roomId===a.roomId&&w.axis===a.axis&&w.at===a.at&&
    w.from<=Math.min(a.along,b.along)-a.width/2&&w.to>=Math.max(a.along,b.along)+a.width/2);
}

// Test the whole fan from the visitor's eye to both edges, including the
// plaque. Each room is convex, and both endpoints stay inside its walls.
function clearView(p,eye,halfSpan,distance,shift){
  const along=tangent(p);
  return !OBSTACLES.some(o=>{
    if(o.roomId!==p.roomId)return false;
    // The cinema stage is only 38cm tall, below every plaque sightline.
    if(p.roomId==="cinema"&&!o.guide)return false;
    const near=p.side===1?"1":"0",far=p.side===1?"0":"1";
    const a=Math.max(0,(eye[p.axis]-o[p.axis+near])*p.side/distance);
    const b=Math.min(1,(eye[p.axis]-o[p.axis+far])*p.side/distance);
    if(a>b)return false;
    const left=-halfSpan-shift,right=halfSpan-shift;
    return eye[along]+Math.max(a*right,b*right)>o[along+"0"]&&
      eye[along]+Math.min(a*left,b*left)<o[along+"1"];
  });
}

function fits(prints,camera,view,top,bottom){
  const {width,height}=view;
  const point=new Vector3();
  for(const p of prints){
    for(const dy of [-p.height/2,p.height/2]){
      let start;
      for(const side of [-1,1]){
        point.set(p.mount.x,printCenter(p)+dy,p.mount.z);
        point[tangent(p)]+=side*p.width/2;
        point.project(camera);
        const y=(1-point.y)*height/2;
        if(Math.abs(point.x)>.94||y<top||y>height-bottom||Math.abs(point.z)>1)return false;
        if(side===-1)start=point.x;
        else if(prints.length===2&&Math.abs(point.x-start)*width/2<Math.min(220,Math.max(136,width*.19)))return false;
      }
    }
  }
  return true;
}

function shot(prints,view,camera){
  const [p,b]=prints,{width,height}=view,along=tangent(p);
  const halfSpan=(Math.abs((b??p).along-p.along)+p.width)/2;
  const focal=height/(2*Math.tan(camera.fov*Math.PI/360));
  const top=Math.max(66,height*.135),bottom=Math.max(height<500?65:110,height*.21);
  const middle=(height+top-bottom)/2;
  const ideal=Math.max(focal*halfSpan/(width*.455),focal*p.height/Math.max(100,height-top-bottom-12));
  const offset=Math.atan((height/2-middle)/focal);
  const target={...p.mount,[along]:(p.along+(b??p).along)/2};
  // Prefer level, perpendicular views. A slight step sideways can clear
  // the corner of a pedestal or put the visitor alongside the cinema stage.
  for(const shift of [0,-.43,.43,-.8,.8,-1.14,1.14]){
    for(const scale of [1,1.045,1.1,1.22,1.4,1.65]){
      const distance=ideal*scale;
      const stand={[p.axis]:target[p.axis]+p.side*distance,[along]:target[along]+shift};
      if(roomAt(stand)?.id!==p.roomId||!canStand(stand)||!clearView(p,stand,halfSpan,distance,shift))continue;
      const pitch=Math.atan2(printCenter(p)-EYE_HEIGHT,Math.hypot(distance,shift))-offset;
      const yaw=Math.atan2(stand.x-target.x,stand.z-target.z);
      camera.position.set(stand.x,EYE_HEIGHT,stand.z);
      camera.rotation.set(pitch,yaw,0,"YXZ");
      camera.updateMatrixWorld();
      if(fits(prints,camera,view,top,bottom))return {roomId:p.roomId,prints,stand,yaw,pitch};
    }
  }
  return null;
}

export function planWallTour(collection,view){
  // A retried catalogue entry must never create a second stop or inflate
  // progress. Legacy covers are keyed by frame, other prints by photo UUID.
  const unique=new Map();
  for(const p of collection){
    const key=p.photoId==="legacy"?p.id:p.photoId;
    if(!unique.has(key))unique.set(key,p);
  }
  const prints=[...unique.values()];
  const camera=new PerspectiveCamera(museumFov(view.width,view.height),view.width/view.height,.09,155);
  // Work backwards so a wider gap never steals the only good pair ahead.
  const best=[...Array(prints.length),{cost:0}];
  for(let i=prints.length-1;i>=0;i--){
    const a=prints[i],b=prints[i+1];
    const pair=neighbors(a,b)&&shot([a,b],view,camera);
    const cost=pair?best[i+2].cost+1+Math.abs(a.along-b.along)*.001:Infinity;
    if(cost<=best[i+1].cost+1)best[i]={stop:pair,cost};
    else{
      const single=shot([a],view,camera);
      best[i]={stop:single??{roomId:a.roomId,prints:[a],stand:a.stand,yaw:a.yaw,pitch:a.high ? .56 : -.07},cost:best[i+1].cost+1};
    }
  }
  const wallStops=[];
  for(let i=0;i<prints.length;){
    const {stop}=best[i];
    wallStops.push({...stop,before:i});
    i+=stop.prints.length;
  }
  return {...beginFullTour(),wallStops,view,stops:wallStops.map(s=>s.roomId),total:prints.length};
}

// Preserve the photographed prefix on rotation. Never count a pair twice
// when its smaller viewport now needs two individual compositions.
export function resizeTour(tour,view,shown){
  const current=tour.wallStops[tour.step];
  const completed=Boolean(shown||current.review);
  const remaining=tour.wallStops.slice(tour.step+Number(completed)).flatMap(s=>s.prints);
  const plan=planWallTour(remaining,view);
  const before=current.before+(completed?current.prints.length:0);
  const wallStops=plan.wallStops.map(stop=>({...stop,before:stop.before+before}));
  if(completed){
    const refit=planWallTour(current.prints,view).wallStops.at(-1);
    wallStops.unshift({...refit,review:true,before:before-refit.prints.length});
  }
  return {...plan,paused:tour.paused,total:tour.total,wallStops,stops:wallStops.map(s=>s.roomId)};
}
