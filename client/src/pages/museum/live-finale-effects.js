import * as T from "three";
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
  const bins=new Map();
  for(let i=0;i<idx.count;i+=3){
    const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
    const k=[Math.floor((x+.19*Math.sin(z*4+y))/cell),Math.floor((y+.17*Math.sin(x*3+z))/cell),Math.floor((z+.18*Math.cos(y*4+x))/cell)].join(":");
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
  for(const {u,v,count} of edges.values()){
    if(count!==1||lines.length>3600)continue;
    a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v);if(a.distanceToSquared(b)<.00001)continue;
    const normal=vec().fromBufferAttribute(n,u).normalize(),aa=a.clone().addScaledVector(normal,.006),bb=b.clone().addScaledVector(normal,.006);
    lines.push(...aa.toArray(),...bb.toArray());
    const c=a.clone().addScaledVector(normal,-.14),d=b.clone().addScaledVector(normal,-.14);
    sides.push(...a.toArray(),...b.toArray(),...d.toArray(),...a.toArray(),...d.toArray(),...c.toArray());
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
  const dark=new T.Color(0x08050d),group=new T.Group(),hide=[],pieces=[],meshes=[];
  group.name="Reversible museum finale";group.visible=false;
  scene.updateMatrixWorld(true);
  scene.traverseVisible(o=>{if(o.isMesh&&o.geometry?.attributes.position)meshes.push(o);});
  scene.add(group);
  const texture=own(glow()),crack=own(new T.LineBasicMaterial({color:0xffc374,transparent:true,opacity:0,depthWrite:false,toneMapped:false})),cut=own(new T.MeshStandardMaterial({color:0x8a6950,roughness:1,side:T.DoubleSide}));
  const rot=new T.Quaternion();
  function add(mesh,g,center,matrix,split){
    const body=new T.Group(),pivot=matrix.clone().multiply(new T.Matrix4().makeTranslation(center.x,center.y,center.z));
    pivot.decompose(body.position,body.quaternion,body.scale);group.add(body);
    const visual=new T.Mesh(g,mesh.material);visual.castShadow=!mobile&&mesh.castShadow;visual.receiveShadow=mesh.receiveShadow;body.add(visual);
    let lines=null,side=null;
    if(split){
      const edges=boundaries(g);
      if(edges.lines.length){lines=new T.LineSegments(own(geometryFrom(edges.lines)),crack);lines.visible=false;lines.renderOrder=2;body.add(lines);}
      if(edges.sides.length){const sg=own(geometryFrom(edges.sides));sg.computeVertexNormals();side=new T.Mesh(sg,cut);side.visible=false;body.add(side);}
    }
    const size=g.boundingBox?.getSize(vec()).length()??1,dist=body.position.distanceTo(origin);
    pieces.push({body,lines,side,pos:body.position.clone(),q:body.quaternion.clone(),scale:body.scale.clone(),out:body.position.clone().sub(focus).normalize().multiplyScalar(.4+rand()*2.1).add(vec(0,-.4-rand()*1.4,0)),axis:vec(rand()-.5,rand()-.5,rand()-.5).normalize(),spin:(rand()-.5)*2.4,delay:.65+rand()*1.5+Math.min(.5,dist*.018),mass:Math.min(1,size/4)});
  }
  let prepared=false;
  function prepare(){
    if(prepared)return;prepared=true;
    const limit=mobile?115:250,frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const sorted=meshes.map(mesh=>{
      const g=mesh.geometry;g.computeBoundingBox();if(mesh.isInstancedMesh)mesh.computeBoundingBox();
      const box=(mesh.isInstancedMesh?mesh.boundingBox:g.boundingBox).clone().applyMatrix4(mesh.matrixWorld);
      return {mesh,dist:box.distanceToPoint(origin),visible:frustum.intersectsBox(box),size:box.getSize(vec()).length()};
    }).sort((a,b)=>Number(b.visible)-Number(a.visible)||a.dist-b.dist);
    for(const {mesh,dist,visible,size} of sorted){
      if(hasAncestor(mesh,o=>o.userData?.museumVisitor)||size>165||dist>45||pieces.length>=limit||mesh.isSkinnedMesh||Array.isArray(mesh.material)){hide.push({mesh,late:true});continue;}
      const source=mesh.geometry;
      if(mesh.isInstancedMesh){
        if(mesh.count>Math.min(16,limit-pieces.length)){hide.push({mesh,late:true});continue;}
        const matrix=new T.Matrix4();for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);add(mesh,source,vec(),mesh.matrixWorld.clone().multiply(matrix),false);}
        hide.push({mesh,late:false});continue;
      }
      let bins=null;
      const budget=Math.min(mobile?18:36,limit-pieces.length);
      if(!hasAncestor(mesh,o=>o.userData?.museumExhibit)&&visible&&dist<15&&size>1.5&&budget>1){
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
  const shadows=[];scene.traverse(o=>{if(o.isLight&&o.shadow&&o.castShadow)shadows.push(o);});
  let t=0,last=null,finished=false,lastShadow=-1;
  function animate(time,staticMode){
    if(time<.35)return;
    if(staticMode&&!prepared){prepared=true;for(const mesh of meshes)hide.push({mesh,late:false});}else prepare();
    group.visible=true;
    const collapse=ease((time-3)/2.65),burst=Math.max(0,time-6),fracture=ease((time-.35)/1.2);
    camera.position.copy(origin).addScaledVector(forward,-1.6*ease((time-3)/2.4));camera.updateMatrixWorld(true);
    crack.opacity=fracture*(1-ease((time-2.6)/1.5));
    for(const p of pieces){
      const f=ease((time-p.delay)/1.45),pull=ease((time-3-p.mass*.38)/Math.max(.5,2.55-p.mass*.38));
      p.body.visible=!staticMode&&time<5.85;p.body.position.copy(p.pos).addScaledVector(p.out,f);
      if(pull){const offset=p.body.position.clone().sub(focus).applyAxisAngle(up,pull*(1.8+p.mass*.9)).multiplyScalar(1-pull);p.body.position.copy(focus).add(offset);}
      p.body.quaternion.copy(p.q).multiply(rot.setFromAxisAngle(p.axis,p.spin*(f+pull*1.4)));p.body.scale.copy(p.scale).multiplyScalar(1-.97*pull);
      if(p.side)p.side.visible=f>.035;
      if(p.lines){p.lines.visible=time>.35+(p.delay-.65)*.3&&time<4;const n=p.lines.geometry.attributes.position.count;p.lines.geometry.setDrawRange(0,Math.floor(n*ease((time-.35-(p.delay-.65)*.3)/.75)/2)*2);}
    }
    const pin=ease((time-4.9)/.7),flare=time>=6?Math.exp(-burst*6.5):0;
    const radius=time<6?Math.max(.045,.65*pin*(1-.92*ease((time-5.4)/.45))):.18+flare*11+Math.exp(-burst*2)*2.5;
    core.visible=!staticMode;core.scale.set(radius,radius,1);sm.opacity=time<6?pin*.95:Math.min(1,flare+.19*Math.exp(-burst*1.3));
    halo.visible=!staticMode&&time>=6&&time<8;halo.scale.set(radius*2.1,radius*2.1,1);haloMat.opacity=flare*.66;
    light.intensity=staticMode?0:time<6?18*pin:flare*130;
    ring.visible=!staticMode&&time>=6&&time<8;ring.scale.setScalar(.1+burst*15);ringMat.opacity=ring.visible?.7*Math.exp(-burst*2.4):0;
    pm.opacity=staticMode?.16:time<6?fracture*(1-.94*collapse):time<8?.95:1-.82*ease((time-11.6)/.4);
    particles.visible=time>.4;
    for(let i=0;i<count;i++){
      const s=seeds[i];let p;
      if(time<6){const a=Math.max(0,time-.35-s.delay);p=origin.clone().addScaledVector(forward,4).add(s.offset).addScaledVector(up,-a*.5);p.sub(focus).applyAxisAngle(up,collapse*(2+s.r)).multiplyScalar(1-collapse).add(focus);}
      else{const b=Math.min(2.7,burst);p=focus.clone().addScaledVector(s.direction,s.speed*(1-Math.exp(-b*.8))).addScaledVector(up,-b*b*.22);if(time>=8){p.lerp(worldAt(camera,...targets[i],10),ease((time-8-s.delay*.35)/3));}}
      p.toArray(positions,i*3);
      if(i<trailCount&&time>=6&&time<8){p.toArray(trailPositions,i*6);p.clone().addScaledVector(s.direction,-(.4+s.r*2)*Math.exp(-burst*.5)).toArray(trailPositions,i*6+3);}
    }
    pg.attributes.position.needsUpdate=true;
    trails.visible=!staticMode&&time>=6&&time<8;tm.opacity=trails.visible?.66*Math.exp(-burst*.9):0;tg.attributes.position.needsUpdate=true;
    chips.visible=!staticMode&&time>.85&&time<5.8;
    if(chips.visible){for(let i=0;i<chips.count;i++){const s=seeds[i];dummy.position.fromArray(positions,i*3);dummy.rotation.set(time*s.phase,time*s.r,time*.45);dummy.scale.setScalar((.5+s.r*2)*(1-collapse));dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);}chips.instanceMatrix.needsUpdate=true;}
  }
  function render(skip){
    const now=performance.now(),staticMode=skip||!motion;
    if(last!==null)t=Math.min(12,t+Math.min(.22,(now-last)/1000));last=now;
    if(staticMode&&t>0)t=12;
    if(!finished)animate(t,staticMode);
    if(staticMode)audio?.stop();else if(!finished)audio?.tick(t);
    const saved=[],background=scene.background,exposure=gl.toneMappingExposure;
    try{
      if(t>=.35){
        for(const {mesh,late} of hide){if(!late||t>3.2){saved.push([mesh,mesh.visible]);mesh.visible=false;}}
        if(t>3.2)scene.background=dark;
      }
      if(t>=6&&!staticMode)gl.toneMappingExposure=exposure*(1+.6*Math.exp(-(t-6)*6));
      if(!mobile&&t>.8&&t<5.8&&t-lastShadow>.35){for(const o of shadows)o.shadow.needsUpdate=true;lastShadow=t;}
      gl.render(scene,camera);
    }finally{for(const [mesh,visible] of saved)mesh.visible=visible;scene.background=background;gl.toneMappingExposure=exposure;}
    finished=t>=12;return finished;
  }
  return {render,dispose(){audio?.stop();scene.remove(group);chips.dispose();for(const resource of owned)resource.dispose();group.clear();for(const o of shadows)o.shadow.needsUpdate=true;}};
}
