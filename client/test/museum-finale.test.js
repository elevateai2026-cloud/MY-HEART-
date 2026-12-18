import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {solidFracture} from '../src/pages/museum/finale-solid-fracture.js';
import {advanceGravity,EXPLOSION_AT} from '../src/pages/museum/finale-gravity.js';
import {prepareGeometry,FINALE_LINES,FINALE_SECONDS,cinematicPhase} from '../src/pages/museum/live-finale-effects.js';

test('finale partitions real indexed geometry exactly once without mutating it',()=>{
  const g=new T.PlaneGeometry(12,8,48,32);
  const original=Array.from(g.index.array),positions=Array.from(g.attributes.position.array);
  const bins=prepareGeometry(g);
  assert.ok(bins.length>10);
  const triangles=a=>Array.from({length:a.length/3},(_,i)=>a.slice(i*3,i*3+3).join(',')).sort();
  assert.deepEqual(triangles(bins.flat()),triangles(original));
  assert.deepEqual(Array.from(g.index.array),original);
  assert.deepEqual(Array.from(g.attributes.position.array),positions);
  g.dispose();
});
test('unsupported nonindexed geometry is not partitioned and greeting remains exact',()=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));
  assert.equal(prepareGeometry(g),null);
  assert.deepEqual(FINALE_LINES,['Happy Valentine Day','to You My Dear','Moni']);
  g.dispose();
});

test("the cinematic timeline preserves the opening, collapse hold and greeting order",()=>{
  assert.equal(FINALE_SECONDS,34);
  assert.equal(cinematicPhase(0),0);
  assert.equal(cinematicPhase(.5),.35);
  assert.equal(cinematicPhase(11),3);
  assert.equal(cinematicPhase(23),5.85);
  assert.equal(cinematicPhase(EXPLOSION_AT),6);
  assert.equal(cinematicPhase(EXPLOSION_AT+4),8);
  assert.equal(cinematicPhase(FINALE_SECONDS),12);
  for(let t=.1;t<FINALE_SECONDS;t+=.1)assert.ok(cinematicPhase(t)>=cinematicPhase(t-.1));
});

function volume(g){
 const p=g.attributes.position;let v=0;
 for(let i=0;i<p.count;i+=3){const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2);v+=a.dot(b.cross(c))/6;}
 return Math.abs(v);
}
test('solid fracture reconstructs closed interior caps and preserves volume of a box',()=>{
 const source=new T.BoxGeometry(3,2,1),original=Array.from(source.attributes.position.array);
 const fragments=solidFracture(source,{start:0,count:source.index.count,kind:source.type},{depth:2,random:()=>.61});
 assert.equal(fragments.length,4);
 assert.ok(fragments.every(({g})=>g.groups.some(group=>group.materialIndex===1)&&g.attributes.position.count>12));
 const total=fragments.reduce((sum,{g})=>sum+volume(g),0);
 assert.ok(Math.abs(total-6)<.001,"volume "+total);
 assert.deepEqual(Array.from(source.attributes.position.array),original);
 fragments.forEach(({g})=>g.dispose());source.dispose();
});
test('thin actual wall face gains a closed volumetric backing',()=>{
 const source=new T.PlaneGeometry(3,2,3,2);
 const pieces=solidFracture(source,{start:0,count:source.index.count,kind:source.type},{depth:2,random:()=>.45,thickness:.24});
 const total=pieces.reduce((sum,{g})=>sum+volume(g),0);
 assert.ok(Math.abs(total-1.44)<.001,"volume "+total);
 pieces.forEach(({g})=>g.dispose());source.dispose();
});
test('bounded gravity bends a trajectory and captures a fragment at the horizon',()=>{
 const state={position:new T.Vector3(18,3,0),velocity:new T.Vector3(),mass:3,radius:1,handed:1};
 const focus=new T.Vector3(),axis=new T.Vector3(0,1,0);let bent=false;
 for(let t=11;t<23;t+=1/60){advanceGravity(state,focus,axis,t,1/60);if(Math.abs(state.position.z)>1)bent=true;}
 assert.ok(bent);assert.ok(state.consumed);assert.ok(state.position.length()<.001);
});
test('approved fireball and title retain their original local timing',()=>{
 for(let t=0;t<=10;t+=.25){const old=t<=4?6+t/2:8+(t-4)*2/3;assert.ok(Math.abs(cinematicPhase(EXPLOSION_AT+t)-old)<1e-10);}
});
