import assert from "node:assert/strict";
import test from "node:test";
import {createPreviewWarmup} from "../src/pages/museum/museum-preview-warmup.js";
import {writeStepSample} from "../src/pages/museum/museum-footsteps.js";
import {createGait} from "../src/pages/museum/museum-gait.js";
import {followCamera,portraitCamera} from "../src/pages/museum/museum-camera.js";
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

test("gait contacts alternate at forward foot placement, not idle or teleports",()=>{
  const advance=createGait();
  assert.equal(advance(0,1/60).foot,null);
  assert.equal(advance(12,1/60).foot,null);
  const contacts=[];
  for(let i=0;i<65;i++){
    const p=advance(.025,1/60);
    if(p.foot){
      contacts.push(p.foot);
      assert.ok((p.foot==="left"?p.left:p.right)>.18);
    }
  }
  assert.deepEqual(contacts,["right","left","right"]);
  for(let i=0;i<75;i++)assert.equal(advance(0,1/60).foot,null);
  assert.equal(advance(0,1/60).weight,0);
  assert.equal(Math.abs(createGait()(.2,1/60,false).left),0);
});

test("footfall has distinct heel and sole transients and a quiet ending",()=>{
  const sample=new Float32Array(Math.ceil(48000*.235));
  writeStepSample(sample,48000,19);
  const peak=(a,b)=>Math.max(...sample.slice(a*48000,b*48000).map(Math.abs));
  assert.ok(peak(0,.035)>.065);
  assert.ok(peak(.056,.09)>.025);
  assert.ok(peak(.18,.235)<.015);
  assert.ok(peak(0,.235)<.7);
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

test("front portrait keeps the avatar in view without putting the lens through scenery",()=>{
  for(const room of ROOMS){
    let available=0;
    for(let i=0;i<24;i++){
      const p={...roomDestination(room.id),yaw:i*Math.PI/12};
      const face=portraitCamera(p);
      if(!face)continue;
      available++;
      assert.ok(canStand(face,.18)&&clearWalkSegment(p,face),room.id);
      assert.ok((face.x-p.x)*-Math.sin(p.yaw)+(face.z-p.z)*-Math.cos(p.yaw)>.55);
      assert.ok(face.look.y>1.49&&face.look.y<1.6);
    }
    assert.ok(available>=12,room.id);
  }
});
