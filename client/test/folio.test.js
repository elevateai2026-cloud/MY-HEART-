import test from "node:test";
import assert from "node:assert/strict";
import {decode} from "../src/pages/folio/ink.js";

function fixture(){
  const buffer=new ArrayBuffer(32+4*9);
  const header=new DataView(buffer);
  header.setUint32(0,0x494e4b31);
  header.setUint32(4,4,true);
  new Float32Array(buffer,8,6).set([128,32,16,2,30,12]);
  new Uint16Array(buffer,32,8).set([128,384,64,192,16,16,40,40]);
  new Uint8Array(buffer,48).set([0,0,128,128, 255,155,30,40, 40,30,155,255, 0,0,0,0, 255,255,255,255]);
  return buffer;
}
test("ordered rows, subdivisions and deterministic reconstruction",()=>{
  const data=decode(fixture());
  assert.equal(data.count,4);
  assert.deepEqual(data.records,decode(fixture()).records);
  assert.equal(data.row(-1),0);
  assert.equal(data.row(1),0);
  assert.equal(data.row(1.25),2);
  assert.equal(data.row(3),4);
  assert.equal(data.records[2],16);
  assert.equal(data.records[26],8);
  assert.deepEqual([0,1,2,3].map(i=>data.records[i*12+9]).sort(),[0,1,2,3]);
});
test("damaged, oversized and truncated payloads are rejected before upload to the GPU",()=>{
  const bad=fixture();
  const header=new DataView(bad);
  header.setUint32(4,2147483647,true);
  assert.throws(()=>decode(bad));
  header.setUint32(4,4,true);
  header.setFloat32(8,NaN,true);
  assert.throws(()=>decode(bad));
  assert.throws(()=>decode(fixture().slice(0,-1)));
  assert.throws(()=>decode(new ArrayBuffer(0)));
});
