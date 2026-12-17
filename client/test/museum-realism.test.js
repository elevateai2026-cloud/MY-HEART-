import test from "node:test";
import assert from "node:assert/strict";
import {EXHIBITS,DOORS,ROOMS,WALLS,EXTERIOR} from "../src/pages/museum/museum-layout.js";
import {wantedCovers,PHOTO_LIMIT} from "../src/pages/museum/museum-photo-window.js";
import {flutedShaft,pictureMoulding} from "../src/pages/museum/architecture-profiles.js";
import {planArchitecture} from "../src/pages/museum/architecture-build.js";
const catalog=Object.fromEntries(EXHIBITS.map(e=>[e.id,{}]));

test("cover windows prioritize the current gallery and cap streaming at adjacent rooms",()=>{
  for(const room of ROOMS){
    const allowed=new Set([room.id]);
    for(const {a,b} of DOORS){if(a===room.id)allowed.add(b);else if(b===room.id)allowed.add(a);}
    const window=wantedCovers(room.id,catalog);
    assert.ok(window.length<=PHOTO_LIMIT);
    assert.deepEqual(window.slice(0,EXHIBITS.filter(e=>e.roomId===room.id).length),
      EXHIBITS.filter(e=>e.roomId===room.id).map(e=>e.id));
    assert.ok(window.every(id=>allowed.has(EXHIBITS.find(e=>e.id===id).roomId)));
    assert.equal(window.length,new Set(window).size);
  }
  assert.deepEqual(wantedCovers("atrium",{"her-2":{}}),["her-2"]);
  assert.deepEqual(wantedCovers("atrium",null),[]);
});

test("the entasis shaft has outward-facing normals and genuine fluted relief",()=>{
  const g=flutedShaft();
  const p=g.attributes.position,n=g.attributes.normal,side=145;
  const at=side*8;
  assert.ok(n.getX(at)>.5);
  assert.ok(Math.hypot(p.getX(at+3),p.getZ(at+3))-Math.hypot(p.getX(at),p.getZ(at))>.02);
  assert.ok(p.array.every(Number.isFinite));
  g.dispose();
});

test("beveled frames and finite architectural batches remain sized to the existing rooms",()=>{
  const frame=pictureMoulding(2,3);
  frame.computeBoundingBox();
  assert.ok(frame.boundingBox.max.x<1.03);
  assert.ok(frame.boundingBox.max.y<1.53);
  assert.ok(frame.attributes.position.count>100);
  const batches=planArchitecture(ROOMS,WALLS,DOORS,EXTERIOR);
  assert.ok(batches.every(b=>b.poses.every(p=>p.slice(0,9).every(Number.isFinite))));
  assert.equal(EXHIBITS.length,20);
  assert.equal(ROOMS.length,10);
  frame.dispose();
});
