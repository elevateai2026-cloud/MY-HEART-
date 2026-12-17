import assert from "node:assert/strict";
import test from "node:test";
import {EXHIBITS,ROOMS,WALLS} from "../src/pages/museum/museum-layout.js";
import {canStand,clearWalkSegment,roomAt,routeTo,ENTRY} from "../src/pages/museum/museum-navigation.js";
import {wallCollection} from "../src/pages/museum/wall-collection.js";
import {FULL_TOUR} from "../src/pages/museum/museum-tour.js";

const counts={art:19,atrium:14,cinema:8,forever:7,her:22,little:22,origins:16,places:18,secret:7,timeline:13};
function fixture(){
  const records={};
  for(const room of ROOMS){
    const frames=EXHIBITS.filter(p=>p.roomId===room.id);
    for(let i=0;i<counts[room.id];i++){
      const frame=frames[i%frames.length];
      (records[frame.id]??={photos:[]}).photos.push({id:room.id+"-photo-"+i,hasPreview:true,collection:"Folder "+i,collectionNumber:i+1,collectionOrder:i});
    }
  }
  return records;
}
test("146 private photos each get a separate non-overlapping physical frame and their verified archive names",()=>{
  const prints=wallCollection(fixture());
  assert.equal(prints.length,146);
  assert.equal(new Set(prints.map(p=>p.id)).size,146);
  assert.deepEqual([...new Set(prints.map(p=>p.roomId))],FULL_TOUR);
  for(const room of ROOMS){
    const works=prints.filter(p=>p.roomId===room.id);
    assert.equal(works.length,counts[room.id]);
    assert.deepEqual(works.map(p=>p.title),Array.from({length:works.length},(_,i)=>"Folder "+i));
    for(const p of works){
      assert.ok(WALLS.some(s=>s.roomId===p.roomId&&s.axis===p.axis&&s.at===p.at&&
        p.along-p.width/2>=s.from&&p.along+p.width/2<=s.to));
      assert.equal(roomAt(p.stand).id,p.roomId);
      assert.ok(canStand(p.stand));
      assert.ok(works.every(q=>q===p||p.axis!==q.axis||p.at!==q.at||p.high!==q.high||Math.abs(p.along-q.along)>=p.width));
    }
  }
});
test("the complete walking tour reaches each exact viewing point and never crosses a wall",()=>{
  const prints=wallCollection(fixture());
  let start=ENTRY;
  for(const p of prints){
    const route=routeTo(start,{...p.stand,exact:true,roomId:p.roomId});
    assert.ok(route.length>1,"unroutable: "+p.id);
    assert.deepEqual(route.at(-1),p.stand);
    for(let i=1;i<route.length;i++)assert.ok(clearWalkSegment(route[i-1],route[i]));
    start=p.stand;
  }
});
