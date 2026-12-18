import assert from "node:assert/strict";
import test from "node:test";
import {createPreviewWarmup} from "../src/pages/museum/museum-preview-warmup.js";
import {makeFootstepMeter} from "../src/pages/museum/museum-footsteps.js";
import {followCamera} from "../src/pages/museum/museum-camera.js";
import {canStand,clearWalkSegment,roomDestination} from "../src/pages/museum/museum-navigation.js";
import {ROOMS} from "../src/pages/museum/museum-layout.js";

test("the background warmup fetches all 146 previews without duplicating the active print or fetching originals",async()=>{
  let active=0,peak=0;
  const calls=[];
  const previews=Array.from({length:146},(_,i)=>({frameId:"atrium-1",photoId:String(i),hasPreview:true}));
  let finished;
  const complete=new Promise(resolve=>{finished=resolve;});
  const cache=createPreviewWarmup(async p=>{
    calls.push(p.photoId);active++;peak=Math.max(peak,active);
    await new Promise(resolve=>setImmediate(resolve));
    if(calls.length===146&&active===1)finished();
    active--;
    return new Blob(["fixture"]);
  });
  cache.warm([...previews,{frameId:"atrium-1",photoId:"legacy",hasPreview:false}]);
  await cache.read(previews[0]);
  await complete;
  await cache.read(previews.at(-1));
  assert.equal(peak,2);
  assert.equal(calls.length,146);
  assert.equal(new Set(calls).size,146);
  cache.dispose();
  await assert.rejects(cache.read(previews[0]),{name:"AbortError"});
});

test("disposing a visit aborts outstanding photo requests and clears the background queue",async()=>{
  let started=0,aborted=0;
  const cache=createPreviewWarmup((_p,signal)=>new Promise((_resolve,reject)=>{
    started++;
    signal.addEventListener("abort",()=>{aborted++;reject(signal.reason);},{once:true});
  }));
  cache.warm(Array.from({length:8},(_,i)=>({frameId:"atrium-1",photoId:String(i),hasPreview:true})));
  await Promise.resolve();
  cache.dispose();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(started,2);
  assert.equal(aborted,2);
});

test("footsteps depend on short walking increments, not stationary turns or teleports",()=>{
  const meter=makeFootstepMeter();
  assert.equal(meter.advance(0),false);
  assert.equal(meter.advance(12),false);
  assert.equal(meter.advance(.14),false);
  assert.equal(meter.advance(.14),true);
  assert.equal(meter.advance(.24),false);
  assert.equal(meter.advance(.24),false);
  assert.equal(meter.advance(.21),true);
  meter.reset();
  assert.equal(meter.advance(.07),false);
});

test("the third-person camera never goes through walls or furniture",()=>{
  for(const room of ROOMS){
    let candidates=0;
    for(let i=0;i<24;i++){
      const player={...roomDestination(room.id),yaw:i*Math.PI/12,pitch:.1};
      const camera=followCamera(player);
      if(!camera)continue;
      candidates++;
      assert.ok(canStand(camera,.24));
      assert.ok(clearWalkSegment(player,camera));
      assert.ok(camera.y>2.2&&Number.isFinite(camera.look.y));
    }
    assert.ok(candidates>=12,room.id);
  }
});
