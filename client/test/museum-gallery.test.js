import test from 'node:test';
import assert from 'node:assert/strict';
import {EXHIBITS,DOORS,ALL_ROOMS,OBSTACLES} from '../src/pages/museum/museum-layout.js';
import {printLayout} from '../src/pages/museum/exhibition.js';
import {visibleRooms} from '../src/pages/museum/museum-sightlines.js';
import {canStand,clearWalkSegment,roomDestination,routeTo} from '../src/pages/museum/museum-navigation.js';

test('all permanent wall assignments and uncropped print apertures',()=>{
  const expected={atrium:2,origins:3,her:3,art:2,places:2,little:2,timeline:3,cinema:1,secret:1,forever:1};
  const ids=Object.entries(expected).flatMap(([room,n])=>Array.from({length:n},(_,i)=>[room+'-'+(i+1),room]));
  assert.deepEqual(EXHIBITS.map(e=>[e.id,e.roomId]),ids);
  for(const e of EXHIBITS)for(const aspect of [.35,.6,1,1.5,2.6]){
    const {width,height,label}=printLayout(e,aspect);
    assert.ok(Math.abs(width/height-aspect)<1e-7);
    assert.ok(width<e.width-.4&&height<e.height-.4&&label>.26);
  }
});
test('thresholds stay walkable and both spaces render at each portal',()=>{
  assert.equal(DOORS.length,10);
  for(const d of DOORS){
    const p=offset=>d.axis==='x'?{x:d.at+offset,z:(d.from+d.to)/2}:{z:d.at+offset,x:(d.from+d.to)/2};
    assert.ok(clearWalkSegment(p(-.8),p(.8)));
    for(const offset of [-.12,.12]){
      const draw=visibleRooms(p(offset),0,.84);
      assert.ok(draw.has(d.a)&&draw.has(d.b),d.b);
    }
  }
  const view=visibleRooms({x:0,z:8},0,.6);
  assert.ok(view.has('forever')&&view.has('timeline')&&!view.has('arrival'));
});
test('every piece of floor furniture blocks walking and every space has a route home',()=>{
  for(const o of OBSTACLES)assert.equal(canStand({x:(o.x0+o.x1)/2,z:(o.z0+o.z1)/2}),false);
  for(const r of ALL_ROOMS)assert.ok(routeTo(roomDestination(r.id),'arrival').length);
});

import {coverPlan,coverCache} from '../src/pages/museum/museum-cache.js';

test('load the current covers first and keep legacy originals out of speculative requests',()=>{
  const records=Object.fromEntries(EXHIBITS.map(e=>[e.id,{photos:[{hasPreview:true}]}]));
  records['her-1']={photos:[{id:'legacy',hasPreview:false}]};
  const ids=coverPlan('atrium',records,'art').map(e=>e.id);
  assert.deepEqual(ids.slice(0,4),['atrium-1','atrium-2','art-1','art-2']);
  assert.ok(!ids.includes('her-1')&&ids.includes('her-2')&&ids.includes('forever-1'));
  assert.equal(coverPlan('her',records)[0].id,'her-1');
  assert.equal(coverPlan('her',records)[0].preview,false);
});

test('late decodes cannot replace the current cover, inactive covers are released exactly once',async()=>{
  const calls=[],destroyed=[];
  const load=(id,signal)=>new Promise(resolve=>calls.push({id,signal,finish:()=>resolve({texture:{dispose:()=>destroyed.push(id)}})}));
  let visible;
  const store=coverCache(load,images=>{visible=Object.keys(images);},2);
  const [a,b,c]=['a','b','c'].map(id=>({id,preview:true,record:{}}));
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
  store.update([a,b]);store.update([b,c]);
  assert.ok(calls[0].signal.aborted);
  for(const call of calls)call.finish();
  await tick();
  assert.deepEqual(visible,['b','c']);assert.deepEqual(destroyed,['a']);
  store.update([b]);store.update([c,b]);assert.equal(calls.length,3);
  store.update([b,a]);assert.deepEqual(destroyed,['a','c']);
  store.dispose();calls.at(-1).finish();await tick();
  assert.deepEqual(destroyed,['a','c','b','a']);
});

test('all near and distant room batches have finite UVs, positions and normals',async()=>{
  const {buildZone}=await import('../src/pages/museum/architecture-build.js');
  const material={color:{r:1,g:1,b:1}};
  const palette=new Proxy({},{get:()=>material});
  for(const {id} of ALL_ROOMS)for(const level of ['balanced','distant']){
    if(level==='distant'&&['atrium','arrival'].includes(id))continue;
    const model=buildZone(palette,level,id);
    assert.ok(model.children.length);
    for(const mesh of model.children){
      const {attributes}=mesh.geometry;
      for(const attr of ['position','normal','uv','color']){
        assert.equal(attributes[attr].count,attributes.position.count);
        assert.ok(attributes[attr].array.every(Number.isFinite),id+' '+attr);
      }
      mesh.geometry.dispose();
      if(mesh.isInstancedMesh)mesh.dispose();
    }
  }
});

test('the ten-slot phone window keeps the long gallery sight line populated',()=>{
  const records=Object.fromEntries(EXHIBITS.map(e=>[e.id,{photos:[{hasPreview:true}]}]));
  const first=coverPlan('atrium',records).slice(0,10).map(e=>e.id);
  assert.ok(first.includes('forever-1')&&first.includes('timeline-3'));
  assert.ok(first.includes('her-1')&&first.includes('origins-2'));
  assert.deepEqual(first.slice(0,2),['atrium-1','atrium-2']);
});
