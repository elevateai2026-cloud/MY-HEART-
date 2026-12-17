import {FULL_TOUR} from "./museum-tour.js";
import {BY_ID, EXHIBITS} from "./museum-layout.js";

export function photoItinerary(records){
  if(!records)return [];
  const entries=[];
  const keys=new Set();
  for(const room of FULL_TOUR){
    for(const piece of EXHIBITS.filter(p=>p.roomId===room)){
      const record=records[piece.id];
      for(const photo of record?.photos??(record?[{...record,id:"legacy"}]:[])){
        if(!photo?.id)continue;
        const key=piece.id+":"+photo.id;
        if(keys.has(key))continue;
        keys.add(key);
        const folder=typeof photo.collection==="string"?photo.collection.trim():"";
        const order=Number.isSafeInteger(photo.collectionOrder)&&photo.collectionOrder>=0?photo.collectionOrder:null;
        const number=Number.isSafeInteger(photo.collectionNumber)&&photo.collectionNumber>0?photo.collectionNumber:null;
        entries.push({
          key,frameId:piece.id,photoId:photo.id,
          title:folder?(number?`Photo ${number}`:folder):(typeof photo.caption==="string"&&photo.caption.trim()?photo.caption.trim():piece.title),
          group:folder||BY_ID[room].name,folder,order,
          hasPreview:Boolean(photo.hasPreview),
        });
      }
    }
  }
  // Explicit private archive order first. Any as-yet-unclassified photos keep
  // their existing gallery/frame order and remain part of the full tour.
  return entries.sort((a,b)=>(a.order??Infinity)-(b.order??Infinity)||0);
}
