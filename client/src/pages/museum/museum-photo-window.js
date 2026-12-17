import {DOORS,EXHIBITS} from "./museum-layout.js";

export const PHOTO_LIMIT=10;

// Return the current gallery first and follow only real, directly visible doors.
// Cover metadata determines whether each request can actually return a photo.
export function wantedCovers(roomId,records,limit=PHOTO_LIMIT){
  if(!records)return [];
  const rooms=new Set([roomId]);
  for(const {a,b} of DOORS){
    if(a===roomId)rooms.add(b);
    else if(b===roomId)rooms.add(a);
  }
  const result=[];
  for(const room of rooms)for(const frame of EXHIBITS){
    if(frame.roomId===room&&Object.hasOwn(records,frame.id))result.push(frame.id);
    if(result.length===limit)return result;
  }
  return result;
}
