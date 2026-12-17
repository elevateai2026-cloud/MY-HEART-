import assert from "node:assert/strict";
import test from "node:test";
import {EXHIBITS} from "../src/pages/museum/museum-layout.js";
import {photoItinerary} from "../src/pages/museum/photo-itinerary.js";

test("a full museum tour yields all 146 photos exactly once, including non-cover photos",()=>{
  const catalog=Object.fromEntries(EXHIBITS.map((f,i)=>[f.id,{photos:Array.from(
    {length:i===0?13:7},(_,n)=>({id:i+"-"+n,caption:"Photo "+i+"."+n,hasPreview:true}),
  )}]));
  const path=photoItinerary(catalog);
  assert.equal(path.length,146);
  assert.equal(new Set(path.map(p=>p.key)).size,146);
  assert.equal(new Set(path.map(p=>p.frameId)).size,20);
  assert.equal(path[0].group,"The Grand Atrium");
  assert.equal(path.at(-1).group,"The Forever Room");
});

test("private folder sequence takes priority without dropping unclassified or older photos",()=>{
  const frame=EXHIBITS[0].id,other=EXHIBITS[1].id;
  const path=photoItinerary({
    [frame]:{photos:[
      {id:"first",caption:"Archive title",collection:"Trip",collectionOrder:3,collectionNumber:4},
      {id:"second",caption:"First in archive",collection:"Home",collectionOrder:0,collectionNumber:1},
      {id:"first",caption:"Duplicate"},
    ]},
    [other]:{caption:"Existing cover"},
    unknown:{photos:[{id:"no"}]},
  });
  assert.deepEqual(path.map(p=>[p.photoId,p.title]),[["second","Photo 1"],["first","Photo 4"],["legacy","Existing cover"]]);
  assert.deepEqual(path.slice(0,2).map(p=>p.group),["Home","Trip"]);
});
