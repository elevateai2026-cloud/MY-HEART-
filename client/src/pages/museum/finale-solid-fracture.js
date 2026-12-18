import * as T from "three";
const EPS=1e-5;
const key=p=>p.toArray().map(x=>Math.round(x/EPS)).join(",");
const v=(p,n,uv,c)=>({p,n,uv,c});
const mix=(a,b,t)=>v(a.p.clone().lerp(b.p,t),a.n.clone().lerp(b.n,t).normalize(),a.uv.clone().lerp(b.uv,t),a.c.clone().lerp(b.c,t));
const face=(vertices,cut=false)=>({vertices,cut});
const normal=(a,b,c)=>b.clone().sub(a).cross(c.clone().sub(a)).normalize();
function triangles(g,start,count){
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,c=g.attributes.color,idx=g.index;
 const read=i=>v(new T.Vector3().fromBufferAttribute(p,i),n?new T.Vector3().fromBufferAttribute(n,i):new T.Vector3(0,1,0),uv?new T.Vector2().fromBufferAttribute(uv,i):new T.Vector2(),c?new T.Vector3().fromBufferAttribute(c,i):new T.Vector3(1,1,1));
 const result=[];
 for(let i=start;i<start+count;i+=3){
  const a=read(idx?idx.getX(i):i),b=read(idx?idx.getX(i+1):i+1),c=read(idx?idx.getX(i+2):i+2);
  if(b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p)).lengthSq()>1e-14)result.push(face([a,b,c]));
 }
 return result;
}
function rim(faces){
 const edges=new Map();
 for(const {vertices:f} of faces)for(let i=0;i<f.length;i++){
  const a=f[i],b=f[(i+1)%f.length],ak=key(a.p),bk=key(b.p);
  if(ak===bk)continue;
  const k=ak<bk?ak+"|"+bk:bk+"|"+ak;
  if(edges.has(k))edges.get(k).count++;else edges.set(k,{a,b,count:1});
 }
 return [...edges.values()].filter(e=>e.count===1);
}
function capVertex(p,n){
 const axis=Math.abs(n.y)<.85?new T.Vector3(0,1,0):new T.Vector3(1,0,0);
 const x=axis.cross(n).normalize(),y=n.clone().cross(x);
 return v(p.clone(),n.clone(),new T.Vector2(p.dot(x),p.dot(y)),new T.Vector3(.76,.70,.63));
}
function closePlane(faces,thickness){
 const [a,b,c]=faces[0].vertices,n=normal(a.p,b.p,c.p);
 const behind=p=>p.clone().addScaledVector(n,-thickness);
 const result=[...faces];
 for(const f of faces)result.push(face([...f.vertices].reverse().map(a=>capVertex(behind(a.p),n.clone().negate())),true));
 for(const {a,b} of rim(faces)){
  const na=normal(b.p,a.p,behind(a.p));
  result.push(face([b.p,a.p,behind(a.p),behind(b.p)].map(p=>capVertex(p,na)),true));
 }
 return result;
}
function closeRims(faces){
 const edges=rim(faces),remaining=new Set(edges),result=[...faces];
 while(remaining.size){
  const edge=remaining.values().next().value;remaining.delete(edge);
  const loop=[edge.a.p,edge.b.p];let closed=false;
  while(loop.length<=edges.length+1){
   const last=key(loop.at(-1));if(last===key(loop[0])){closed=true;break;}
   const next=[...remaining].find(e=>key(e.a.p)===last||key(e.b.p)===last);if(!next)break;
   remaining.delete(next);loop.push(key(next.a.p)===last?next.b.p:next.a.p);
  }
  if(!closed||loop.length<4)continue;
  loop.pop();loop.reverse();
  const center=loop.reduce((sum,p)=>sum.add(p),new T.Vector3()).multiplyScalar(1/loop.length);
  const n=new T.Vector3();for(let i=0;i<loop.length;i++)n.add(loop[i].clone().sub(center).cross(loop[(i+1)%loop.length].clone().sub(center)));
  n.normalize();if(n.lengthSq()<.5)continue;
  for(let i=0;i<loop.length;i++)result.push(face([center,loop[i],loop[(i+1)%loop.length]].map(p=>capVertex(p,n)),true));
 }
 return result;
}
function clip(faces,n,d){
 const result=[],intersection=new Map();
 for(const f of faces){
  const poly=[];
  for(let i=0;i<f.vertices.length;i++){
   const a=f.vertices[i],b=f.vertices[(i+1)%f.vertices.length],da=a.p.dot(n)-d,db=b.p.dot(n)-d;
   if(da<=EPS)poly.push(a);
   if((da>EPS&&db< -EPS)||(da< -EPS&&db>EPS)){
    const q=mix(a,b,da/(da-db));poly.push(q);intersection.set(key(q.p),q.p);
   }else if(Math.abs(da)<=EPS)intersection.set(key(a.p),a.p);
  }
  if(poly.length>=3)result.push(face(poly,f.cut));
 }
 if(intersection.size>=3){
  const points=[...intersection.values()],center=points.reduce((sum,p)=>sum.add(p),new T.Vector3()).multiplyScalar(1/points.length);
  const x=(Math.abs(n.y)<.85?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).cross(n).normalize(),y=n.clone().cross(x);
  points.sort((a,b)=>Math.atan2(a.clone().sub(center).dot(y),a.clone().sub(center).dot(x))-Math.atan2(b.clone().sub(center).dot(y),b.clone().sub(center).dot(x)));
  result.push(face(points.map(p=>capVertex(p,n)),true));
 }
 return result;
}
function bounds(faces){
 const b=new T.Box3();for(const f of faces)for(const a of f.vertices)b.expandByPoint(a.p);return b;
}
function build(faces){
 const p=[],n=[],uv=[],c=[],g=new T.BufferGeometry();
 for(const cut of [false,true]){
  const start=p.length/3;
  for(const f of faces)if(f.cut===cut)for(let i=1;i<f.vertices.length-1;i++){
   const tri=[f.vertices[0],f.vertices[i],f.vertices[i+1]];
   if(tri[1].p.clone().sub(tri[0].p).cross(tri[2].p.clone().sub(tri[0].p)).lengthSq()<1e-14)continue;
   for(const a of tri){p.push(...a.p.toArray());n.push(...a.n.toArray());uv.push(...a.uv.toArray());c.push(...a.c.toArray());}
  }
  if(p.length/3>start)g.addGroup(start,p.length/3-start,cut?1:0);
 }
 g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));
 g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("color",new T.Float32BufferAttribute(c,3));
 g.computeBoundingBox();const center=g.boundingBox.getCenter(new T.Vector3());g.translate(...center.clone().negate().toArray());g.computeBoundingSphere();
 return {g,center};
}
// True plane-clipped pieces: retain original exterior UVs/normals, create
// opposing interior cut faces. Restricted to convex or near-convex primitives.
export function solidFracture(source,part,{depth=2,random=Math.random,thickness=.24}={}){
 let faces=triangles(source,part.start,part.count);
 if(!faces.length)return [];
 if(part.kind==="PlaneGeometry")faces=closePlane(faces,thickness);
 else if(part.kind==="LatheGeometry")faces=closeRims(faces);
 let chunks=[faces];
 for(let level=0;level<depth;level++){
  const next=[];
  for(const f of chunks){
   const box=bounds(f),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const n=new T.Vector3((random()-.5)*.6,(random()-.5)*.6,(random()-.5)*.6);
   if(size.x>=size.y&&size.x>=size.z)n.x+=1;else if(size.y>=size.z)n.y+=1;else n.z+=1;
   n.normalize();const d=center.dot(n)+(random()-.5)*Math.max(size.x,size.y,size.z)*.16;
   const a=clip(f,n,d),b=clip(f,n.clone().negate(),-d);
   if(a.length>=4&&b.length>=4)next.push(a,b);else next.push(f);
  }
  chunks=next;
 }
 return chunks.map(build).filter(o=>o.g.attributes.position.count>0);
}
export function partBounds(g,part){
 const box=new T.Box3(),p=g.attributes.position,idx=g.index,point=new T.Vector3();
 for(let i=part.start;i<part.start+part.count;i++)box.expandByPoint(point.fromBufferAttribute(p,idx?idx.getX(i):i));
 return box;
}
