import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PI=Math.PI, half=PI/2;
const neutral=new T.Color(1,1,1);
const tint=c=>typeof c==='number'?neutral.clone().multiplyScalar(c):new T.Color(c);
const matrix=(x,y,z,ry=0,rx=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);

// Bake local irradiance and contact attenuation into indexed batches, per room.
// Geometry is immutable after construction. Only door pivots and prints move.
export class Kit {
  constructor(materials,quality){
    this.m=materials;this.far=quality==='distant';this.low=this.far||quality==='performance';
    this.parent=new T.Matrix4();this.parts=new Map();this.group=new T.Group();
  }
  at(x,y,z,angle,draw){
    const before=this.parent;
    this.parent=before.clone().multiply(matrix(x,y,z,angle));
    draw(this);
    this.parent=before;
  }
  add(mat,geo,x=0,y=0,z=0,color=1,rx=0,rz=0,ry=0){
    const pos=geo.attributes.position,normal=geo.attributes.normal;
    const material=this.m[mat];
    const transform=this.parent.clone().multiply(matrix(x,y,z,ry,rx,rz));
    const lamp=typeof color==='function'?color:null,flat=lamp?null:tint(color);
    const points=new Float32Array(pos.count*3),uv=new Float32Array(pos.count*2);
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i);
      const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
      uv[i*2]=(nx>nz&&nx>ny?c:a)+x;
      uv[i*2+1]=(ny>nx&&ny>nz?c+z:b+y);
      const rgb=lamp?lamp(a,b,c,i):flat;
      if(this.far){
        const shade=.8+.22*normal.getY(i);
        points[3*i]=rgb.r*material.color.r*shade;
        points[3*i+1]=rgb.g*material.color.g*shade;
        points[3*i+2]=rgb.b*material.color.b*shade;
      }else rgb.toArray(points,i*3);
    }
    geo.setAttribute('color',new T.BufferAttribute(points,3));
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));
    geo.applyMatrix4(transform);
    if(this.far)mat="white";
    if(!this.parts.has(mat))this.parts.set(mat,[]);
    this.parts.get(mat).push(geo);
  }
  box(mat,x,y,z,w,h,d,color=1,r=0){
    if(this.far&&Math.max(w,h,d)<.32)return;
    this.add(mat,r&&(!this.low||mat==="velvet"||mat==="rosewood")?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,color);
  }
  panel(mat,x,y,z,w,h,color=1,angle=0,step=.25){
    const n=typeof color==='function'?(this.far?1.26:step):Infinity;
    this.add(mat,new T.PlaneGeometry(w,h,Math.max(1,Math.ceil(w/n)),Math.max(1,Math.ceil(h/n))),x,y,z,color,angle);
  }
  rod(mat,a,b,r,color=1,sides=10){
    if(this.far)return;
    const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().lerp(B,.5);
    const geo=new T.CylinderGeometry(r,r,A.distanceTo(B),sides);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()));
    this.add(mat,geo,...mid.toArray(),color);
  }
  turn(mat,x,y,z,profile,color=1,steps=40){
    this.add(mat,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),this.far?8:steps),x,y,z,color);
  }
  // Mitred continuous section, given [inset, projection] pairs from the outer edge.
  surround(mat,x,y,z,w,h,profile,color=1,rx=0){
    if(this.far)profile=[profile[0],profile.at(-1)];
    const vertices=[];
    for(let i=1;i<profile.length;i++){
      const row=([d,p])=>[[-w/2+d,-h/2+d,p],[w/2-d,-h/2+d,p],[w/2-d,h/2-d,p],[-w/2+d,h/2-d,p]];
      const a=row(profile[i-1]),b=row(profile[i]);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        vertices.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j]);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    this.add(mat,geo,x,y,z,color,rx);
  }
  shape(mat,points,x,y,z,depth,color=1,bevel=0,angle=0){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!bevel&&!this.low,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
    this.add(mat,geo,x,y,z,color,0,0,angle);
  }
  arch(mat,x,y,z,r,rise,gauge,d,color=1){
    if(this.far&&gauge<.095)return;
    const n=this.far?9:this.low?20:36;
    const pts=curve(r,rise,n).concat(curve(r+gauge,rise+gauge,n).reverse());
    this.shape(mat,pts,x,y,z,d,color);
  }
  // Repeated objets share a single vertex/index buffer and one instanced draw.
  repeat(draw,poses){
    if(this.far)return;
    const piece=new Kit(this.m,this.low?'performance':'balanced');
    draw(piece);
    for(const child of [...piece.finish().children]){
      const mesh=new T.InstancedMesh(child.geometry,child.material,poses.length);
      poses.forEach(([x,y,z,angle,scale=1],i)=>{
        mesh.setMatrixAt(i,this.parent.clone().multiply(matrix(x,y,z,angle)).scale(new T.Vector3(scale,scale,scale)));
      });
      mesh.receiveShadow=mesh.castShadow=true;
      this.group.add(mesh);
    }
  }
  finish(){
    for(const [name,parts] of this.parts){
      let count=0,indices=0;
      for(const p of parts){count+=p.attributes.position.count;indices+=p.index?.count??p.attributes.position.count;}
      const geo=new T.BufferGeometry();
      for(const key of ['position','normal','uv','color']){
        const size=key==='uv'?2:3;
        const array=new Float32Array(count*size);
        let offset=0;
        for(const p of parts){array.set(p.attributes[key].array,offset);offset+=p.attributes[key].array.length;}
        geo.setAttribute(key,new T.BufferAttribute(array,size));
      }
      const index=count>65535?new Uint32Array(indices):new Uint16Array(indices);
      let base=0,k=0;const fractureParts=[];
      for(const p of parts){
        const n=p.attributes.position.count,start=k;
        if(p.index)for(const i of p.index.array)index[k++]=base+i;
        else for(let i=0;i<n;i++)index[k++]=base+i;
        fractureParts.push({start,count:k-start,kind:p.type});base+=n;p.dispose();
      }
      geo.setIndex(new T.BufferAttribute(index,1));
      // Preserve original construction-piece boundaries only as finale metadata.
      geo.userData.finaleParts=fractureParts;
      const mesh=new T.Mesh(geo,this.m[name]);
      mesh.name=name;
      mesh.receiveShadow=!mesh.material.isMeshBasicMaterial&&!mesh.material.transparent;
      mesh.castShadow=mesh.receiveShadow;
      this.group.add(mesh);
    }
    this.parts.clear();
    return this.group;
  }
}
export function curve(w,h,n=40){
  return Array.from({length:n+1},(_,i)=>[w*Math.cos(i*PI/n),h*Math.sin(i*PI/n)]);
}
export const ogee=[[0,0],[0,.028],[.012,.043],[.033,.043],[.045,.023],[.075,.016],[.09,.026],[.1,.025],[.108,0]];
export function column(k,height,exterior=false){
  const foot=.46,head=height-.59;
  k.box('stone',0,.085,0,1,.17,1,.76,.026);
  k.turn('marble',0,0,0,[[.45,.17],[.475,.2],[.47,.24],[.415,.28],[.39,.32],[.39,.35],[.43,.38],[.43,.41],[.38,foot]]);
  const sections=[[.375,foot],[.374,.55],[.37,.62],[.36,1.42],[.344,2.4],[.319,head-.12],[.319,head]];
  const geo=new T.LatheGeometry(sections.map(p=>new T.Vector2(...p)),k.low?80:120);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),z=a.getZ(i),y=a.getY(i);
    const f=(y>.6&&y<head)?1-.047*(1-Math.cos(20*Math.atan2(x,z)))/2:1;
    a.setXYZ(i,x*f,y,z*f);
  }
  geo.computeVertexNormals();
  k.add('stone',geo,0,0,0,(x,y,z)=>{
    const warm=exterior?6.8*Math.exp(-.66*y)*Math.max(.12,.5+z*1.7):.4;
    const shade=.77+.2*Math.cos(Math.atan2(x,z)*20)+.08*Math.cos(y*1.5);
    return new T.Color(.53+warm,.62+warm*.54,.87+warm*.18).multiplyScalar(shade);
  });
  k.turn('stone',0,head,0,[[.316,0],[.347,.02],[.35,.07],[.322,.09],[.333,.19],[.378,.25],[.43,.27],[.445,.33],[.435,.38],[.41,.42],[.48,.48]]);
  k.turn('brass',0,head,0,[[.335,.115],[.342,.124],[.342,.148],[.332,.155]]);
  k.box('stone',0,height-.055,0,1.03,.11,1.03,.9,.026);
  for(const side of [-1,1]){
    for(const sign of [-1,1]){
      const points=Array.from({length:30},(_,i)=>{
        const t=i*.32,r=.121-i*.0036;
        return new T.Vector3(sign*(.36+Math.sin(t)*r),head+.36+Math.cos(t)*r,.423*side);
      });
      k.add('stone',new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.023,6),0,0,0,1.1);
    }
  }
}

export function crown(k,width,y,z,mat='stone',scale=1){
  const points=[[0,0],[0,.29],[-.29,.29],[-.29,.23],[-.23,.23],[-.19,.18],[-.18,.13],[-.12,.12],[-.09,.08],[-.09,.035],[-.065,0]];
  k.shape(mat,points.map(([x,y])=>[x*scale,y*scale]),-width/2,y,z,width,.98,0,half);
}
