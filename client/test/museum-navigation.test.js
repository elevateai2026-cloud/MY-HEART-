import {test} from "node:test";
import assert from "node:assert/strict";
import {ROOMS} from "../src/pages/museum/museum-layout.js";
import {canStand,clearWalkSegment,ENTRY,moveWithWalls,roomAt,roomDestination,routeTo,SPAWN} from "../src/pages/museum/museum-navigation.js";

test("the entrance is walkable through the bronze doors, not through the façade",()=>{
  assert.equal(roomAt(SPAWN).id,"arrival");
  assert.equal(roomAt(ENTRY).id,"atrium");
  assert.ok(clearWalkSegment(SPAWN,ENTRY));
  assert.ok(!clearWalkSegment({x:7,z:20},{x:7,z:8}));
});
test("each commissioned gallery can be reached through real doors",()=>{
  for(const room of ROOMS){
    const target=roomDestination(room.id);
    const points=routeTo(SPAWN,{roomId:room.id});
    assert.ok(points.length>=2,room.id);
    assert.equal(roomAt(points.at(-1)).id,room.id);
    assert.deepEqual(points.at(-1),target);
    assert.ok(points.every((p,i)=>!i||clearWalkSegment(points[i-1],p)),room.id);
  }
});
test("the timeline and Forever Room route deforms around the atrium sculpture",()=>{
  const target=roomDestination("forever");
  assert.ok(!clearWalkSegment(ENTRY,target));
  assert.ok(routeTo(ENTRY,target).length>=4);
  assert.ok(!canStand({x:0,z:1}));
  assert.ok(!canStand({x:2.15,z:1}));
  assert.ok(canStand({x:2.5,z:1}));
});
test("a corner is solid, including with a large movement step",()=>{
  assert.ok(!clearWalkSegment({x:-9,z:7},{x:-12,z:7}));
  assert.ok(clearWalkSegment({x:-9,z:0},{x:-12,z:0}));
  assert.ok(moveWithWalls({x:-9,z:7},-4,0).x>=-9.68);
  assert.ok(moveWithWalls({x:-9,z:0},-4,0).x<-12);
});
test("outside walls and unwalkable destinations are rejected",()=>{
  for(const target of [{x:500,z:0},{x:NaN,z:0},{x:0,z:1},{roomId:"missing"}]){
    assert.deepEqual(routeTo(ENTRY,target),[]);
  }
});
test("route geometry is valid in both directions between all rooms",()=>{
  for(const a of ROOMS){
    for(const b of ROOMS){
      const x=roomDestination(a.id),y=roomDestination(b.id);
      const route=routeTo(x,y);
      assert.ok(route.length>=2,`${a.id} → ${b.id}`);
      assert.ok(route.every((p,i)=>!i||clearWalkSegment(route[i-1],p)),`${a.id} → ${b.id}`);
    }
  }
});
