import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareGeometry,FINALE_LINES} from '../src/pages/museum/live-finale-effects.js';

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
