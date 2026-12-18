import {PerspectiveCamera,Vector3} from "three";
import {planWallTour,museumFov,printCenter,resizeTour} from "../src/pages/museum/wall-tour.js";
import assert from "node:assert/strict";
import test from "node:test";
import {EXHIBITS,ROOMS,WALLS} from "../src/pages/museum/museum-layout.js";
import {canStand,clearWalkSegment,roomAt,routeTo,ENTRY,moveWithWalls,EYE_HEIGHT} from "../src/pages/museum/museum-navigation.js";
import {wallCollection} from "../src/pages/museum/wall-collection.js";
import {FULL_TOUR} from "../src/pages/museum/museum-tour.js";

const counts={art:19,atrium:14,cinema:8,forever:7,her:22,little:22,origins:16,places:18,secret:7,timeline:13};
function fixture(){
  const records={};
  for(const room of ROOMS){
    const frames=EXHIBITS.filter(p=>p.roomId===room.id);
    for(let i=0;i<counts[room.id];i++){
      const frame=frames[i%frames.length];
      (records[frame.id]??={photos:[]}).photos.push({id:room.id+"-photo-"+i,hasPreview:true,collection:"Folder "+i,collectionNumber:i+1,collectionOrder:i});
    }
  }
  return records;
}
test("146 private photos each get a separate non-overlapping physical frame and their verified archive names",()=>{
  const prints=wallCollection(fixture());
  assert.equal(prints.length,146);
  assert.equal(new Set(prints.map(p=>p.id)).size,146);
  assert.deepEqual([...new Set(prints.map(p=>p.roomId))],FULL_TOUR);
  for(const room of ROOMS){
    const works=prints.filter(p=>p.roomId===room.id);
    assert.equal(works.length,counts[room.id]);
    assert.deepEqual(works.map(p=>p.title),Array.from({length:works.length},(_,i)=>"Folder "+i));
    for(const p of works){
      assert.ok(WALLS.some(s=>s.roomId===p.roomId&&s.axis===p.axis&&s.at===p.at&&
        p.along-p.width/2>=s.from&&p.along+p.width/2<=s.to));
      assert.equal(roomAt(p.stand).id,p.roomId);
      assert.ok(canStand(p.stand));
      assert.ok(works.every(q=>q===p||p.axis!==q.axis||p.at!==q.at||p.high!==q.high||Math.abs(p.along-q.along)>=p.width));
    }
  }
});
test("the complete walking tour reaches each exact viewing point and never crosses a wall",()=>{
  const prints=wallCollection(fixture());
  let start=ENTRY;
  for(const p of prints){
    const route=routeTo(start,{...p.stand,exact:true,roomId:p.roomId});
    assert.ok(route.length>1,"unroutable: "+p.id);
    assert.deepEqual(route.at(-1),p.stand);
    for(let i=1;i<route.length;i++)assert.ok(clearWalkSegment(route[i-1],route[i]));
    start=p.stand;
  }
});

for(const [width,height,expected] of [[1440,900,95],[960,600,95],[390,844,101],[360,780,101],[320,640,146],[844,390,95]]){
  test(`wall tour fits all 146 photos and labels exactly once at ${width} × ${height}`,()=>{
    const prints=wallCollection(fixture());
    const plan=planWallTour(prints,{width,height});
    assert.equal(plan.total,146);
    assert.equal(plan.wallStops.length,expected);
    assert.deepEqual([...new Set(plan.stops)],FULL_TOUR);
    const camera=new PerspectiveCamera(museumFov(width,height),width/height,.09,155);
    const scheduled=[];
    let start=ENTRY;
    for(const s of plan.wallStops){
      assert.equal(s.before,scheduled.length);
      assert.ok(s.prints.length===1||s.prints.length===2);
      const route=routeTo(start,{...s.stand,roomId:s.roomId,wall:true,exact:true});
      assert.deepEqual(route.at(-1),s.stand);
      for(let j=1;j<route.length;j++){
        const a=route[j-1],b=route[j];
        assert.ok(clearWalkSegment(a,b));
        const moved=moveWithWalls(a,b.x-a.x,b.z-a.z);
        assert.ok(Math.hypot(moved.x-b.x,moved.z-b.z)<.001);
        if(roomAt(start).id===s.roomId)assert.equal(roomAt(b).id,s.roomId);
      }
      camera.position.set(s.stand.x,EYE_HEIGHT,s.stand.z);
      camera.rotation.set(s.pitch,s.yaw,0,"YXZ");
      camera.updateMatrixWorld();
      const left=s.prints[0];
      for(const p of s.prints){
        assert.equal(p.roomId,s.roomId);
        assert.equal(p.axis,left.axis);
        assert.equal(p.at,left.at);
        for(const dy of [-.5,-.42,0,.5]){
          const edges=[-.5,.5].map(side=>{
            const point=new Vector3(p.mount.x,printCenter(p)+dy*p.height,p.mount.z);
            point[p.axis==="x"?"z":"x"]+=side*p.width;
            point.project(camera);
            assert.ok(Math.abs(point.x)<=.94&&Math.abs(point.z)<1);
            const y=(1-point.y)*height/2;
            assert.ok(y>=66&&y<=height-(height<500?65:110));
            return point.x;
          });
          if(s.prints.length===2)assert.ok(Math.abs(edges[0]-edges[1])*width/2>=136);
        }
        scheduled.push(p.photoId);
      }
      start=s.stand;
    }
    assert.deepEqual(scheduled,prints.map(p=>p.photoId));
    assert.equal(new Set(scheduled).size,146);
  });
}

test("rotation replans only unseen works while preserving the displayed count and pause",()=>{
  const prints=wallCollection(fixture());
  const tour={...planWallTour(prints,{width:1366,height:768}),step:1,paused:true};
  const phone=resizeTour(tour,{width:320,height:640},true);
  assert.equal(phone.paused,true);
  assert.equal(phone.wallStops[0].before+phone.wallStops[0].prints.length,3);
  assert.deepEqual(phone.wallStops.slice(1).flatMap(s=>s.prints.map(p=>p.id)),prints.slice(3).map(p=>p.id));
  const midWalk=resizeTour(tour,{width:320,height:640},false);
  assert.equal(midWalk.wallStops[0].before,1);
  assert.equal(midWalk.wallStops.length,145);
});

test("a four-frame run holds A+B then C+D, ignoring repeated catalogue entries",()=>{
  const four=wallCollection(fixture()).slice(36,40);
  const plan=planWallTour([...four,four[0]],{width:390,height:844});
  assert.equal(plan.total,4);
  assert.deepEqual(plan.wallStops.map(s=>s.prints.map(p=>p.id)),[four.slice(0,2),four.slice(2)].map(pair=>pair.map(p=>p.id)));
  assert.equal(plan.wallStops[0].yaw,plan.wallStops[1].yaw);
});
