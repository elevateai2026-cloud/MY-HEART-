import test from "node:test";
import assert from "node:assert/strict";
import {beginFullTour,nextTourStop} from "../src/pages/museum/museum-tour.js";
import {ROOMS} from "../src/pages/museum/museum-layout.js";
import {roomDestination,routeTo,clearWalkSegment} from "../src/pages/museum/museum-navigation.js";
import {museumDpr} from "../src/pages/museum/museum-resolution.js";

test("full tour visits every gallery once, using connected collision-safe routes",()=>{
  let current=beginFullTour();
  const seen=[];
  while(current){
    const stop=current.stops[current.step];
    if(seen.length){
      const route=routeTo(roomDestination(seen.at(-1)),stop);
      assert.ok(route.length>=2);
      for(let i=1;i<route.length;i++)assert.ok(clearWalkSegment(route[i-1],route[i]));
    }
    seen.push(stop);
    current=nextTourStop(current);
  }
  assert.equal(seen[0],"atrium");
  assert.equal(seen.at(-1),"forever");
  assert.deepEqual(seen.sort(),ROOMS.map(r=>r.id).sort());
});

test("still frames use more detail, while high-resolution displays stay within their profile budget",()=>{
  const phone={quality:"performance",width:390,height:844,deviceRatio:3};
  assert.equal(museumDpr(phone),1.3);
  assert.equal(museumDpr({...phone,moving:true}),.72);
  const desktop={quality:"cinematic",width:1440,height:900,deviceRatio:2};
  assert.ok(museumDpr(desktop)>1.7);
  assert.equal(museumDpr({...desktop,moving:true}),1.2);
  const wide={...desktop,width:3840,height:2160};
  assert.ok(museumDpr(wide)**2*wide.width*wide.height<=4_200_001);
});
