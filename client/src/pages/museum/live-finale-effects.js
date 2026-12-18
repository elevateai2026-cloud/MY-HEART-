import * as T from "three";
import {createVolume,createCinemaPass} from "./finale-volumetrics.js";
import {solidFracture,partBounds} from "./finale-solid-fracture.js";
import {advanceGravity,createAccretion,createGravityPass,EXPLOSION_AT,IMPLOSION_AT} from "./finale-gravity.js";
export const FINALE_SECONDS=EXPLOSION_AT+10;
export function cinematicPhase(t){
 const knots=[[0,0],[.5,.35],[6,1.3],[11,3],[23,5.85],[EXPLOSION_AT,6],[EXPLOSION_AT+4,8],[FINALE_SECONDS,12]];
 for(let i=1;i<knots.length;i++){const [end,b]=knots[i],[start,a]=knots[i-1];if(t<=end)return a+(b-a)*Math.max(0,(t-start)/(end-start));}
 return 12;
}
export const FINALE_LINES=["Happy Valentine Day","to You My Dear","Moni"];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v);};
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const hasAncestor=(o,p)=>{for(let a=o;a;a=a.parent)if(p(a))return true;return false;};
// Partition baked, material-batched architecture without changing any source buffer.
export function prepareGeometry(g,cell=1.4){
  const p=g.attributes.position,idx=g.index;
  if(!p||!idx||idx.count>720000||g.groups.length>1)return null;
  const bins=new Map(),sites=new Map(),neighborhoods=new Map();
  function site(x,y,z){
    const key=x+":"+y+":"+z;
    if(!sites.has(key)){const random=rng((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))>>>0);sites.set(key,[key,(x+.16+random()*.68)*cell,(y+.16+random()*.68)*cell,(z+.16+random()*.68)*cell]);}
    return sites.get(key);
  }
  const sourceParts=g.userData?.finaleParts??[];
  let partIndex=0,part=sourceParts[0];
  for(let i=0;i<idx.count;i+=3){
    while(part&&i>=part.start+part.count)part=sourceParts[++partIndex];
    const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    let k="",nearest=Infinity;
    const gx=Math.floor(x/cell),gy=Math.floor(y/cell),gz=Math.floor(z/cell);
    const gridKey=gx+":"+gy+":"+gz;
    if(!neighborhoods.has(gridKey)){
      const nearby=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)nearby.push(site(gx+dx,gy+dy,gz+dz));
      neighborhoods.set(gridKey,nearby);
    }
    for(const [key,sx,sy,sz] of neighborhoods.get(gridKey)){const d=(sx-x)**2+(sy-y)**2+(sz-z)**2;if(d<nearest){nearest=d;k=key;}}
    // Keep original substantial construction objects distinct at fine LOD;
    // when the budget requests coarse cells, merge nearby objects instead.
    if(part&&part.count>=150&&part.kind!=="PlaneGeometry"&&cell<=1.5)k=partIndex+"/"+k;
    if(!bins.has(k))bins.set(k,[]);bins.get(k).push(a,b,c);
  }
  return [...bins.values()];
}
function slice(source,indices){
  const map=new Map(),ids=[],out=[];
  for(const i of indices){if(!map.has(i)){map.set(i,ids.length);ids.push(i);}out.push(map.get(i));}
  const g=new T.BufferGeometry();
  for(const [key,a] of Object.entries(source.attributes)){
    if(a.isInterleavedBufferAttribute||!["position","normal","uv","color"].includes(key))continue;
    const v=new a.array.constructor(ids.length*a.itemSize);
    ids.forEach((i,j)=>{for(let k=0;k<a.itemSize;k++)v[j*a.itemSize+k]=a.array[i*a.itemSize+k];});
    g.setAttribute(key,new T.BufferAttribute(v,a.itemSize,a.normalized));
  }
  g.setIndex(out);return centered(g);
}
function centered(g){g.computeBoundingBox();const center=g.boundingBox.getCenter(vec());g.translate(-center.x,-center.y,-center.z);g.computeBoundingBox();g.computeBoundingSphere();return {g,center};}
function geometryFrom(values){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(values,3));return g;}
function boundaries(g){
  const p=g.attributes.position,n=g.attributes.normal,idx=g.index;
  if(!idx||!n)return {lines:[],sides:[]};
  const edges=new Map(),a=vec(),b=vec();
  const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*10000)).join(",");
  for(let i=0;i<idx.count;i+=3){
    const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];
    for(let j=0;j<3;j++){const u=ids[j],v=ids[(j+1)%3],k=[key(u),key(v)].sort().join("|");const e=edges.get(k);if(e)e.count++;else edges.set(k,{u,v,count:1});}
  }
  const lines=[],sides=[];
  const extent=g.boundingBox?.getSize(vec())??vec(1,1,1),planar=Math.min(extent.x,extent.y,extent.z)<.018;
  const thickness=.22;
  const faceNormal=vec().fromBufferAttribute(n,0).normalize();
  for(const {u,v,count} of edges.values()){
    if(count!==1||lines.length>3600)continue;
    a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);if(a.distanceToSquared(b)<.00001)continue;
    const normal=vec().fromBufferAttribute(n,u).normalize(),aa=a.clone().addScaledVector(normal,.006),bb=b.clone().addScaledVector(normal,.006);
    lines.push(...aa.toArray(),...bb.toArray());
    const back=planar?faceNormal:normal;const c=a.clone().addScaledVector(back,-thickness),d=b.clone().addScaledVector(back,-thickness);
    sides.push(...a.toArray(),...b.toArray(),...d.toArray(),...a.toArray(),...d.toArray(),...c.toArray());
  }
  // Thin floor and wall surfaces receive a full reverse stone face rather
  // than open edge strips, producing closed slab fragments on separation.
  if(planar)for(let i=0;i<idx.count;i+=3){
    for(const j of [2,1,0])sides.push(...vec().fromBufferAttribute(p,idx.getX(i+j)).addScaledVector(faceNormal,-thickness).toArray());
  }
  return {lines,sides};
}
function glow(){
  const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);
  [[0,"rgba(255,255,255,1)"],[.08,"rgba(255,248,225,.95)"],[.24,"rgba(255,181,96,.48)"],[.55,"rgba(255,70,45,.1)"],[1,"rgba(0,0,0,0)"]].forEach(([a,b])=>g.addColorStop(a,b));
  x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
function letterTargets(count,aspect){
  const c=document.createElement("canvas");c.width=1000;c.height=Math.round(1000/Math.max(.4,aspect));const x=c.getContext("2d"),size=Math.min(c.width*.085,c.height*.108,85),cx=c.width/2,cy=c.height*.49;
  x.fillStyle="white";x.textAlign="center";x.textBaseline="middle";x.font="500 "+size+"px Georgia";
  x.fillText(FINALE_LINES[0],cx,cy-size*1.1);x.fillText(FINALE_LINES[1],cx,cy+size*.06);x.font="italic 500 "+size*1.3+"px Georgia";x.fillText(FINALE_LINES[2],cx,cy+size*1.23);
  const data=x.getImageData(0,0,c.width,c.height).data,spots=[];
  for(let y=0;y<c.height;y+=3)for(let i=0;i<c.width;i+=3)if(data[(y*c.width+i)*4+3]>160)spots.push([i/c.width*2-1,1-y/c.height*2]);
  return Array.from({length:count},(_,i)=>spots[Math.floor(i*spots.length/count)]??[0,0]);
}
function worldAt(camera,x,y,d){const h=Math.tan(T.MathUtils.degToRad(camera.fov/2))*d/camera.zoom;return vec(x*h*camera.aspect,y*h,-d).applyQuaternion(camera.quaternion).add(camera.position);}
export function createFinale({scene,gl,camera:original,cache,motion,quality,audio}){
  const camera=original.clone();camera.updateMatrixWorld(true);
  const origin=camera.position.clone(),forward=camera.getWorldDirection(vec()),up=vec(0,1,0).applyQuaternion(camera.quaternion),focus=origin.clone().addScaledVector(forward,8);
  const mobile=quality==="performance"||gl.domElement.clientWidth<740,rand=rng(183702),owned=new Set(),own=o=>{owned.add(o);return o;};
  const dark=new T.Color(0x08050d),group=new T.Group(),hide=[],pieces=[],meshes=[],distant=new Set();
  group.name="Reversible museum finale";group.visible=false;
  scene.updateMatrixWorld(true);
  scene.traverseVisible(o=>{if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o);});
  scene.traverse(o=>{
    if(!o.userData?.museumZone||o.visible)return;
    const model=o.children.find(c=>c.userData?.museumDetail==="far")??o.children.find(c=>c.userData?.museumDetail==="near");
    model?.traverse(m=>{if(m.isMesh&&m.geometry?.attributes.position&&!m.isSkinnedMesh&&!m.isInstancedMesh){meshes.push(m);distant.add(m);}});
  });
  scene.add(group);
  const texture=own(glow()),crack=own(new T.LineBasicMaterial({color:0xffc374,transparent:true,opacity:0,depthWrite:false,toneMapped:false})),cut=own(new T.MeshStandardMaterial({color:0x8a6950,roughness:1,side:T.DoubleSide}));
  const rot=new T.Quaternion(),instanceBatches=[],hiddenCut=own(new T.MeshBasicMaterial({visible:false}));
  function add(mesh,g,center,matrix,split,solid=false){
    const body=new T.Group(),pivot=matrix.clone().multiply(new T.Matrix4().makeTranslation(center.x,center.y,center.z));
    pivot.decompose(body.position,body.quaternion,body.scale);group.add(body);
    const visual=new T.Mesh(g,solid?[mesh.material,hiddenCut]:mesh.material);visual.castShadow=!mobile&&mesh.castShadow;visual.receiveShadow=mesh.receiveShadow;body.add(visual);
    let lines=null,side=null;
    if(split){
      const edges=boundaries(g);
      if(edges.lines.length){lines=new T.LineSegments(own(geometryFrom(edges.lines)),crack);lines.visible=false;lines.renderOrder=2;body.add(lines);}
      if(edges.sides.length){const sg=own(geometryFrom(edges.sides));sg.computeVertexNormals();side=new T.Mesh(sg,cut);side.visible=false;body.add(side);}
    }
    if(solid){
      const edges=solidEdges(g);if(edges.length){lines=new T.LineSegments(own(geometryFrom(edges)),crack);lines.visible=false;body.add(lines);}
    }
    const size=g.boundingBox?.getSize(vec()).length()??1,dist=body.position.distanceTo(origin);
    pieces.push({body,visual,solid,lines,side,pos:body.position.clone(),q:body.quaternion.clone(),scale:body.scale.clone(),out:body.position.clone().sub(focus).normalize().multiplyScalar(.4+rand()*2.1).add(vec(0,-.4-rand()*1.4,0)),axis:vec(rand()-.5,rand()-.5,rand()-.5).normalize(),spin:(rand()-.5)*2.4,delay:3.4+Math.min(2.8,Math.max(0,body.position.y)*.43)+Math.min(1.5,dist*.075)+rand()*.7+(distant.has(mesh)?2.2:0),distant:distant.has(mesh),mass:Math.min(4,size*.65),radius:size*.5*Math.max(Math.abs(body.scale.x),Math.abs(body.scale.y),Math.abs(body.scale.z))});
  }
  function solidEdges(g){
    const p=g.attributes.position,edges=new Map(),a=vec(),b=vec();
    for(const group of g.groups)if(group.materialIndex===1)for(let i=group.start;i<group.start+group.count;i+=3)for(let j=0;j<3;j++){
      a.fromBufferAttribute(p,i+j);b.fromBufferAttribute(p,i+(j+1)%3);
      const k=[a.toArray().map(n=>Math.round(n*10000)).join(","),b.toArray().map(n=>Math.round(n*10000)).join(",")].sort().join("|");
      if(edges.has(k))edges.get(k).n++;else edges.set(k,{n:1,a:a.clone(),b:b.clone()});
    }
    return [...edges.values()].filter(e=>e.n===1).flatMap(e=>[...e.a.toArray(),...e.b.toArray()]);
  }
  const fractureRand=rng(291191),partCache=new WeakMap();
  function semantic(mesh,matrix,budget,near){
    const source=mesh.geometry,parts=source.userData?.finaleParts;
    if(!parts?.length||!source.index||budget<2)return false;
    if(!partCache.has(source))partCache.set(source,parts.map(part=>({part,b:partBounds(source,part)})));
    const all=partCache.get(source).map(({part,b})=>{
      const size=b.getSize(vec()),world=b.clone().applyMatrix4(matrix);
      return {part,size,world,dist:world.distanceToPoint(origin),center:b.getCenter(vec())};
    });
    const eligible=all.filter(({part,size,dist})=>near&&dist<17&&part.count<12000&&Math.max(size.x,size.y,size.z)>.8&&
      (["BoxGeometry","RoundedBoxGeometry","CylinderGeometry","PlaneGeometry"].includes(part.kind)||(part.kind==="LatheGeometry"&&size.y>2&&size.y>2*Math.max(size.x,size.z))));
    eligible.sort((a,b)=>a.dist-b.dist);
    const consumed=new Set(),solidBudget=Math.floor(budget*.66);let used=0;
    for(const item of eligible){
      if(used+2>solidBudget)break;
      const depth=Math.max(item.size.x,item.size.y,item.size.z)>3.5&&used+4<=solidBudget?2:1;
      let result;try{result=solidFracture(source,item.part,{depth,random:fractureRand,thickness:.24});}catch{continue;}
      if(result.length<2||result.length+used>solidBudget){for(const o of result)o.g.dispose();continue;}
      consumed.add(item.part);
      for(const {g,center} of result){own(g);add(mesh,g,center,matrix,false,true);used++;}
    }
    const remaining=all.filter(item=>!consumed.has(item.part));
    if(!remaining.length)return true;
    const bins=new Map(),slots=Math.max(1,budget-used);
    let scale=near?2.4:8;
    for(let attempt=0;attempt<8;attempt++){
      bins.clear();
      for(const item of remaining){const key=item.center.toArray().map(n=>Math.floor(n/scale)).join(":");if(!bins.has(key))bins.set(key,[]);bins.get(key).push(item.part);}
      if(bins.size<=slots)break;scale*=1.7;
    }
    const batches=[...bins.values()];
    if(batches.length>slots){const merged=batches.splice(slots-1).flat();batches.push(merged);}
    for(const batch of batches){
      const ids=[];for(const part of batch)for(let i=part.start;i<part.start+part.count;i++)ids.push(source.index.getX(i));
      if(!ids.length)continue;
      const {g,center}=slice(source,ids);own(g);add(mesh,g,center,matrix,false);
    }
    return true;
  }
  let prepared=false;
  function prepare(){
    if(prepared)return;prepared=true;
    const limit=mobile?210:460,frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const sorted=meshes.map(mesh=>{
      const g=mesh.geometry;g.computeBoundingBox();if(mesh.isInstancedMesh)mesh.computeBoundingBox();
      const box=(mesh.isInstancedMesh?mesh.boundingBox:g.boundingBox).clone().applyMatrix4(mesh.matrixWorld);
      return {mesh,dist:box.distanceToPoint(origin),visible:frustum.intersectsBox(box),size:box.getSize(vec()).length()};
    }).sort((a,b)=>Number(distant.has(a.mesh))-Number(distant.has(b.mesh))||Number(b.visible)-Number(a.visible)||a.dist-b.dist);
    for(const {mesh,dist,visible,size} of sorted){
      if(hasAncestor(mesh,o=>o.userData?.museumVisitor)||size>165||mesh.isSkinnedMesh||Array.isArray(mesh.material)){hide.push({mesh,late:true});continue;}
      const source=mesh.geometry;
      if(mesh.isInstancedMesh){
        const matrix=new T.Matrix4(),instances=[];
        for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);instances.push({local:matrix.clone(),distance:vec().setFromMatrixPosition(mesh.matrixWorld.clone().multiply(matrix)).distanceTo(origin)});}
        instances.sort((a,b)=>a.distance-b.distance);
        const individual=Math.min(instances.length,mobile?5:9,Math.max(0,Math.floor((limit-pieces.length)/5)));
        for(let i=0;i<individual;i++){
          const world=mesh.matrixWorld.clone().multiply(instances[i].local);
          if(!semantic(mesh,world,8,instances[i].distance<18))add(mesh,source,vec(),world,false);
        }
        const rest=instances.slice(individual);
        if(rest.length){
          const center=rest.reduce((sum,item)=>sum.add(vec().setFromMatrixPosition(item.local)),vec()).multiplyScalar(1/rest.length);
          add(mesh,source,center,mesh.matrixWorld,false);
          const p=pieces.at(-1),batch=new T.InstancedMesh(source,mesh.material,rest.length),offset=new T.Matrix4().makeTranslation(-center.x,-center.y,-center.z);
          rest.forEach((item,i)=>batch.setMatrixAt(i,offset.clone().multiply(item.local)));
          batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.castShadow=false;batch.receiveShadow=true;
          p.body.remove(p.body.children[0]);p.body.add(batch);p.radius=batch.boundingSphere.radius;p.mass=4;
          instanceBatches.push(batch);
        }
        hide.push({mesh,late:false});continue;
      }
      let bins=null;
      const near=!distant.has(mesh)&&visible&&dist<16;
      const budget=Math.max(near?2:3,Math.min(near?(mobile?24:44):6,limit-pieces.length));
      if(semantic(mesh,mesh.matrixWorld,budget,near)){hide.push({mesh,late:false});continue;}
      if(!hasAncestor(mesh,o=>o.userData?.museumExhibit)&&near&&size>1.5&&budget>1){
        if(!cache.has(source))cache.set(source,prepareGeometry(source));bins=cache.get(source);
        for(let cell=2.4;bins?.length>budget&&cell<9;cell*=1.45)bins=prepareGeometry(source,cell);
      }
      if(bins?.length>1&&bins.length<=budget){for(const ids of bins){const {g,center}=slice(source,ids);own(g);add(mesh,g,center,mesh.matrixWorld,true);}}
      else{const {g,center}=centered(own(source.clone()));add(mesh,g,center,mesh.matrixWorld,false);}
      hide.push({mesh,late:false});
    }
  }
  const count=mobile?1250:3400,positions=new Float32Array(count*3),colors=new Float32Array(count*3),seeds=[];
  const pg=own(new T.BufferGeometry());pg.setAttribute("position",new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));pg.setAttribute("color",new T.BufferAttribute(colors,3));
  for(let i=0;i<count;i++){
    const direction=vec(rand()-.5,rand()-.5,rand()-.5).normalize();
    new T.Color().setRGB(1,.25+rand()*.65,.12+rand()*.5).toArray(colors,i*3);
    seeds.push({direction,speed:2+rand()*22,phase:rand()*6.28,delay:rand()*1.6,offset:vec((rand()-.5)*15,(rand()-.5)*8,(rand()-.5)*15),r:rand()});
  }
  const pm=own(new T.PointsMaterial({size:mobile?.085:.072,map:texture,transparent:true,opacity:0,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const particles=new T.Points(pg,pm);particles.frustumCulled=false;group.add(particles);
  const chips=new T.InstancedMesh(own(new T.DodecahedronGeometry(.065,0)),own(new T.MeshStandardMaterial({color:0x9b8165,roughness:.92})),mobile?75:190);
  chips.frustumCulled=false;chips.visible=false;group.add(chips);
  const dummy=new T.Object3D(),sm=own(new T.SpriteMaterial({map:texture,color:0xffe0b9,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const core=new T.Sprite(sm);core.position.copy(focus);group.add(core);
  const haloMat=own(sm.clone());haloMat.color.set(0xff4a7c);const halo=new T.Sprite(haloMat);halo.position.copy(focus);group.add(halo);
  const ringMat=own(new T.MeshBasicMaterial({color:0xffa172,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  const ring=new T.Mesh(own(new T.RingGeometry(.94,1,96)),ringMat);ring.position.copy(focus);ring.quaternion.copy(camera.quaternion);group.add(ring);
  const light=new T.PointLight(0xffad78,0,30,2);light.position.copy(focus);group.add(light);
  const targets=letterTargets(count,camera.aspect),trailCount=mobile?70:180,trailPositions=new Float32Array(trailCount*6);
  const tg=own(new T.BufferGeometry());tg.setAttribute("position",new T.BufferAttribute(trailPositions,3).setUsage(T.DynamicDrawUsage));
  const tm=own(new T.LineBasicMaterial({color:0xff763a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const trails=new T.LineSegments(tg,tm);trails.frustumCulled=false;group.add(trails);
  const fire=createVolume({steps:mobile?12:28});group.add(fire.mesh);
  const dust=createVolume({steps:mobile?9:16,dust:true});group.add(dust.mesh);
  let cinema=null,cinemaFailed=false,gravityPass=null,gravityFailed=false;
  const accretion=createAccretion({parent:group,focus,camera,mobile});
  const localDust=Array.from({length:mobile?3:6},()=>{const v=createVolume({steps:mobile?7:12,dust:true});group.add(v.mesh);return v;});
  let gravityTime=IMPLOSION_AT,dustSources=[];
  function initialPosition(p,when){
    const age=Math.max(0,when-p.delay),f=ease(age/2.8);
    return p.pos.clone().addScaledVector(p.out,f*(.45+1.25/(1+p.mass))).addScaledVector(up,-Math.min(2.8,age*age*.10/(1+p.mass*.1)));
  }
  function preAnimate(t,soft){
    if(t<1.25)return;
    prepare();group.visible=true;
    const collapse=ease((t-IMPLOSION_AT)/12),fracture=ease((t-.7)/4.7);
    camera.position.copy(origin).addScaledVector(forward,-3.2*ease((t-IMPLOSION_AT)/9));camera.updateMatrixWorld(true);
    crack.opacity=(soft?.45:.80)*fracture*(1-ease((t-10)/3));
    if(!dustSources.length)dustSources=pieces.filter(p=>!p.distant&&p.pos.distanceTo(origin)<13&&p.radius>.5).sort((a,b)=>a.delay-b.delay).slice(0,localDust.length);
    let consumed=0;
    for(const p of pieces){
      const f=ease((t-p.delay)/2.8);
      p.body.visible=(!p.distant||t>6.8)&&t<23;
      p.body.position.copy(initialPosition(p,Math.min(t,IMPLOSION_AT)));
      p.body.quaternion.copy(p.q).multiply(rot.setFromAxisAngle(p.axis,p.spin*f/(1+p.mass*.32)));
      p.body.scale.copy(p.scale);
      if(p.side)p.side.visible=f>.025;
      if(p.solid)p.visual.material[1]=f>.015?cut:hiddenCut;
      if(p.lines){p.lines.visible=t>.7+(p.delay-3.4)*.45&&t<12;const n=p.lines.geometry.attributes.position.count;p.lines.geometry.setDrawRange(0,Math.floor(n*ease((t-.7-(p.delay-3.4)*.45)/2)/2)*2);}
      if(t>=IMPLOSION_AT){
        if(!p.gravity)p.gravity={position:initialPosition(p,IMPLOSION_AT),velocity:p.out.clone().multiplyScalar(.2).addScaledVector(up,-.18),mass:p.mass,radius:p.radius,handed:1};
        const state=p.gravity;let cursor=gravityTime;
        while(cursor<t){const step=Math.min(1/45,t-cursor);advanceGravity(state,focus,accretion.axis,cursor,step);cursor+=step;}
        p.body.position.copy(state.position);
        p.body.quaternion.copy(p.q).multiply(rot.setFromAxisAngle(p.axis,p.spin*(f+(t-IMPLOSION_AT)*.35)/(1+p.mass*.2)));
        // Retain full material volume in flight; compress only at the capture surface.
        const distance=state.position.distanceTo(focus);
        p.body.scale.copy(p.scale).multiplyScalar(Math.max(.08,Math.min(1,distance/Math.max(.65,p.radius*.5))));
        if(state.consumed)consumed++;
        p.body.visible=!state.consumed&&t<23;
        const delta=p.body.position.clone().sub(camera.position),depth=delta.dot(forward),side=vec(1,0,0).applyQuaternion(camera.quaternion);
        const x=delta.dot(side),y=delta.dot(up),radius=p.radius*p.body.scale.length()/Math.max(.001,p.scale.length());
        const corridor=radius*1.12+.95+Math.max(0,depth)*.23;
        if(depth> -radius&&depth<11+radius&&t<22.9){
          if(Math.abs(x)>Math.abs(y)&&Math.abs(x)<corridor)p.body.position.addScaledVector(side,(x<0?-1:1)*(corridor-Math.abs(x))*ease((t-11)/.4));
          else if(Math.abs(y)<corridor)p.body.position.addScaledVector(up,(y<0?-1:1)*(corridor-Math.abs(y))*ease((t-11)/.4));
        }
      }
    }
    gravityTime=Math.max(gravityTime,t);
    for(let i=0;i<localDust.length;i++){
      const source=dustSources[i],age=source?t-source.delay:-1,amount=age>0?ease(age/.55)*(1-ease((age-1)/2.4))*(1-ease((t-10)/3)):0;
      const center=source?source.pos.clone().addScaledVector(up,-Math.max(0,age)*.24):origin;
      localDust[i].update(center,1.1+Math.max(0,age)*.65,t,amount*.45);
    }
    dust.update(origin.clone().addScaledVector(forward,6).addScaledVector(up,1.7),3+fracture*2.0,t,fracture*(1-ease((t-10)/3))*.22);
    accretion.update(t,soft,consumed);
    const hold=ease((t-22.2)/.75),pinRadius=.045+hold*.055;
    core.visible=t>=22.15;core.scale.set(pinRadius,pinRadius,1);sm.opacity=hold*(soft?.42:.95);
    halo.visible=false;ring.visible=false;fire.mesh.visible=false;
    light.intensity=t<11?3.8*fracture:t<22.2?(soft?2:12)*ease((t-11)/3)*(1-ease((t-20)/2)):0;
    pm.opacity=fracture*(1-ease((t-20)/3))*(soft?.3:.55);particles.visible=t>.8&&t<23;
    for(let i=0;i<count;i++){
      const s=seeds[i],age=Math.max(0,t-1-s.delay),p=origin.clone().addScaledVector(forward,5).add(s.offset).addScaledVector(up,-Math.min(4,age*.45));
      if(t>=11){const radius=1-collapse,theta=(t-11)*(.45+s.r*.25)+collapse*3.8;p.sub(focus).applyAxisAngle(accretion.axis,theta).multiplyScalar(radius).add(focus);}
      p.toArray(positions,i*3);
    }
    pg.attributes.position.needsUpdate=true;
    chips.visible=t>3&&t<22;
    if(chips.visible){for(let i=0;i<chips.count;i++){const s=seeds[i];dummy.position.fromArray(positions,i*3);dummy.rotation.set(t*s.phase,t*s.r,t*.4);dummy.scale.setScalar((.7+s.r*2.2)*Math.max(.1,1-collapse));dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);}chips.instanceMatrix.needsUpdate=true;}
    trails.visible=false;
  }
  const shadows=[];scene.traverse(o=>{if(o.isLight&&o.shadow&&o.castShadow)shadows.push(o);});
  let t=0,last=null,finished=false,lastShadow=-1;
  function animate(elapsed,staticMode,soft){
    if(!staticMode&&elapsed<EXPLOSION_AT){preAnimate(elapsed,soft);return;}
    accretion.hide();for(const d of localDust)d.mesh.visible=false;for(const p of pieces)p.body.visible=false;
    const realTime=elapsed-(EXPLOSION_AT-13),time=cinematicPhase(elapsed);
    if(time<.35)return;
    if(staticMode&&!prepared){prepared=true;for(const mesh of meshes)hide.push({mesh,late:false});}else prepare();
    group.visible=true;
    const collapse=ease((time-3)/2.65),burst=Math.max(0,time-6),fracture=ease((time-.35)/1.2);
    camera.position.copy(origin).addScaledVector(forward,-3.2*ease((time-3)/2.4));camera.updateMatrixWorld(true);
    crack.opacity=fracture*(1-ease((time-2.6)/1.5));
    const pin=ease((time-4.9)/.7),flare=time>=6?(soft?.12*ease(burst/.8)*Math.exp(-burst):Math.exp(-burst*6.5)):0;
    const radius=time<6?Math.max(.045,.65*pin*(1-.92*ease((time-5.4)/.45))):.10+flare*1.8+Math.exp(-burst*2)*.55;
    const age=Math.max(0,realTime-13),expand=1-Math.exp(-age*2.1);
    fire.update(focus,.28+expand*5.1,age,(!staticMode&&realTime>=13&&realTime<19)?ease(age/(soft?1.4:.18))*(1-ease((age-3.1)/2.9))*(soft?.35:.94):0);
    dust.update(origin.clone().addScaledVector(forward,6).addScaledVector(up,1.8),3+fracture*2.5,realTime,(!staticMode&&realTime>1&&realTime<11)?ease((realTime-1)/4)*(1-ease((realTime-8)/3))*.38:0);
    core.visible=!staticMode;core.scale.set(radius,radius,1);sm.opacity=time<6?pin*(soft?.4:.95):Math.min(1,flare+.19*Math.exp(-burst*1.3));
    halo.visible=!staticMode&&time>=6&&time<8;halo.scale.set(radius*2.1,radius*2.1,1);haloMat.opacity=flare*.14;
    light.intensity=staticMode?0:time<6?18*pin:flare*130;
    ring.visible=!staticMode&&time>=6&&time<8;ring.scale.setScalar(.1+burst*15);ringMat.opacity=ring.visible?.7*Math.exp(-burst*2.4):0;
    pm.opacity=staticMode?.16:time<6?fracture*(1-.94*collapse):time<8?.95:1-.55*ease((time-11.6)/.4);
    particles.visible=time>.4;
    for(let i=0;i<count;i++){
      const s=seeds[i];let p;
      if(time<6){const a=Math.max(0,time-.35-s.delay);p=origin.clone().addScaledVector(forward,4).add(s.offset).addScaledVector(up,-a*.5);p.sub(focus).applyAxisAngle(up,collapse*(2+s.r)).multiplyScalar(1-collapse).add(focus);}
      else{const b=Math.min(2.7,burst);const curl=s.direction.clone().applyAxisAngle(up,(.65+s.r*.55)*b);
        p=focus.clone().addScaledVector(curl,s.speed*(1-Math.exp(-b*.8))).addScaledVector(up,-b*b*.22);if(time>=8){p.lerp(worldAt(camera,...targets[i],10),ease((time-8-s.delay*.35-(targets[i][1]<-.14?.65:0))/2.9));}}
      p.toArray(positions,i*3);
      if(i<trailCount&&time>=6&&time<8){p.toArray(trailPositions,i*6);p.clone().addScaledVector(s.direction,-(.4+s.r*2)*Math.exp(-burst*.5)).toArray(trailPositions,i*6+3);}
    }
    pg.attributes.position.needsUpdate=true;
    trails.visible=!staticMode&&time>=6&&time<8;tm.opacity=trails.visible?.66*Math.exp(-burst*.9):0;tg.attributes.position.needsUpdate=true;
    chips.visible=!staticMode&&time>.85&&time<5.8;
    if(chips.visible){for(let i=0;i<chips.count;i++){const s=seeds[i];dummy.position.fromArray(positions,i*3);dummy.rotation.set(time*s.phase,time*s.r,time*.45);dummy.scale.setScalar((.5+s.r*2)*(1-collapse));dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);}chips.instanceMatrix.needsUpdate=true;}
  }
  function render(skip,soft=false,muted=false){
    const now=performance.now(),staticMode=skip||!motion;
    if(last!==null)t=Math.min(FINALE_SECONDS,t+Math.min(.75,(now-last)/1000));last=now;
    if(staticMode&&t>0)t=FINALE_SECONDS;
    if(!finished)animate(t,staticMode,soft);
    if(staticMode||muted)audio?.stop();else if(!finished)audio?.tick(t);
    const saved=[],background=scene.background,exposure=gl.toneMappingExposure;
    try{
      if(t>=1.25){
        for(const {mesh,late} of hide){if(!late||t>11){saved.push([mesh,mesh.visible]);mesh.visible=false;}}
        if(t>11)scene.background=dark;
      }
      if(t>=EXPLOSION_AT&&!staticMode&&!soft)gl.toneMappingExposure=exposure*(1+.22*Math.exp(-(t-EXPLOSION_AT)*5));
      if(!mobile&&t>1&&t<23&&t-lastShadow>.5){for(const o of shadows)o.shadow.needsUpdate=true;lastShadow=t;}
      if(!mobile&&!staticMode&&t>=11&&t<23&&!gravityFailed){
        try{gravityPass??=createGravityPass(gl,scene,camera,mobile);gravityPass.render(focus,.065*ease((t-11)/3)*(1-ease((t-21)/2)),soft);}
        catch(error){console.warn("Finale gravity pass unavailable",error);gravityPass?.dispose();gravityPass=null;gravityFailed=true;gl.setRenderTarget(null);gl.render(scene,camera);}
      }else if(!mobile&&!staticMode&&t>=1.25&&!cinemaFailed){
        try{cinema??=createCinemaPass(gl,scene,camera,mobile);cinema.render(soft?.08:t>=EXPLOSION_AT&&t<EXPLOSION_AT+4?.48:.24);}
        catch(error){console.warn("Finale HDR pass unavailable",error);cinema?.dispose();cinema=null;cinemaFailed=true;gl.setRenderTarget(null);gl.render(scene,camera);}
      }else gl.render(scene,camera);
    }finally{for(const [mesh,visible] of saved)mesh.visible=visible;scene.background=background;gl.toneMappingExposure=exposure;}
    finished=t>=FINALE_SECONDS;return finished;
  }
  return {render,dispose(){audio?.stop();scene.remove(group);cinema?.dispose();gravityPass?.dispose();accretion.dispose();for(const d of localDust)d.dispose();for(const b of instanceBatches)b.dispose();fire.dispose();dust.dispose();chips.dispose();for(const resource of owned)resource.dispose();group.clear();for(const o of shadows)o.shadow.needsUpdate=true;}};
}
