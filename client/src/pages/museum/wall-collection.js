import {BY_ID,EXHIBITS,ROOMS,WALLS,OBSTACLES} from "./museum-layout.js";
import {canStand,clearWalkSegment,roomAt,roomDestination,routeTo} from "./museum-navigation.js";
import {FULL_TOUR} from "./museum-tour.js";

const point=(w,along,depth)=>w.axis==="x"?{x:w.at+w.side*depth,z:along}:{x:along,z:w.at+w.side*depth};
const ID=new Map(EXHIBITS.map(p=>[p.id,p]));
const width=1.18,height=1.55;
const galleryPoses=new Map();
// Projecting stonework that can occlude a print without narrowing the
// walking footprint: the window surrounds and salon's stone pier.
const relief={
  origins:[["z",8,-14.57],["z",8,-19.43]],
  her:[["x",24,1.21]],
  places:[["x",-24,-21.97]],
  little:[["z",-7,-25.33],["z",-7,-36.67]],
};

export function wallSlots(roomId,step=roomId==="her"?1.42:1.62){
  const key=roomId+":"+step;
  if(galleryPoses.has(key))return galleryPoses.get(key);
  const origin=roomDestination(roomId),room=BY_ID[roomId];
  if(!origin||!room||roomId==="arrival")return [];
  // Use the exact solid wall segments between real doors. Avoid furniture,
  // the existing cinema screen and atrium entry sightline.
  const list=WALLS.filter(w=>w.roomId===roomId&&!(roomId==="cinema"&&w.axis==="z"&&w.at===room.z0)&&
    !(roomId==="atrium"&&w.axis==="z"&&w.at===room.z1)&&
    !(roomId==="forever"&&w.axis==="x"));
  const wallRank=w=>w.axis==="z"?(w.side===1?0:2):(w.side===-1?1:3);
  const rank=(w)=>w.axis==="z"?(w.side===1?1:-1):(w.side===-1?1:-1);
  const seats=[];
  for(const w of list.sort((a,b)=>wallRank(a)-wallRank(b)||rank(a)*(a.from-b.from))){
    const margin=.87,n=Math.max(0,1+Math.floor((w.to-w.from-margin*2)/step));
    for(let i=0;i<n;i++){
      const along=(w.from+w.to)/2+(i-(n-1)/2)*step*rank(w);
      if(relief[roomId]?.some(([axis,at,near])=>w.axis===axis&&w.at===at&&Math.abs(along-near)<.17))continue;
      // Keep frames proud of the 30.8 cm window trim, inside walking clearance.
      const hasTrim=relief[roomId]?.some(([axis,at])=>w.axis===axis&&w.at===at)||
        (roomId==="her"&&w.axis==="z"&&w.at===8);
      const mount=point(w,along,hasTrim ? .32 : .25);
      const clear=![along-width*.43,along,along+width*.43].some(v=>{
        const dot=point(w,v,.56);
        return OBSTACLES.some(o=>o.roomId===roomId&&dot.x>=o.x0-.07&&dot.x<=o.x1+.07&&dot.z>=o.z0-.07&&dot.z<=o.z1+.07);
      });
      if(!clear)continue;
      const stand=[2.72,2.27,3.18,1.8].map(d=>point(w,along,d)).find(p=>roomAt(p)?.id===roomId&&canStand(p)&&
        clearWalkSegment(p,point(w,along,.38))&&routeTo(origin,p).length>1);
      if(!stand)continue;
      seats.push({roomId,axis:w.axis,side:w.side,at:w.at,along,width,height,mount,stand,
        yaw:Math.atan2(stand.x-mount.x,stand.z-mount.z)});
    }
  }
  galleryPoses.set(key,seats);
  return seats;
}

export function wallCollection(records){
  if(!records)return [];
  const rooms=new Map(ROOMS.map(r=>[r.id,[]]));
  for(const [frameId,record] of Object.entries(records)){
    const piece=ID.get(frameId);
    if(!piece)continue;
    const photos=record.photos??[{...record,id:"legacy"}];
    for(const photo of photos){
      if(!photo?.id)continue;
      rooms.get(piece.roomId).push({...photo,frameId,source:piece,roomId:piece.roomId});
    }
  }
  const output=[];
  for(const id of FULL_TOUR){
    const items=rooms.get(id).sort((a,b)=>(a.collectionOrder??Infinity)-(b.collectionOrder??Infinity)||0);
    const base=wallSlots(id);
    const seats=items.length<=base.length?base:[...base,...base.map(slot=>({...slot,high:true}))];
    if(!seats.length)continue;
    // Spread small collections instead of filling one corner and leaving all
    // other walls bare. Consecutive photos follow the same clockwise walk.
    items.forEach((p,i)=>{
      const seat=seats[Math.min(seats.length-1,Math.floor((i+.5)*seats.length/items.length))];
      if(i>=seats.length)return;
      output.push({...seat,id:p.frameId+":"+p.id,photoId:p.id,frameId:p.frameId,hasPreview:Boolean(p.hasPreview),
        source:p.source,title:p.collection||p.caption||p.source.title,
        subtitle:p.collectionNumber?`Photo ${String(p.collectionNumber).padStart(2,"0")}`:"From the private collection"});
    });
  }
  return output;
}
