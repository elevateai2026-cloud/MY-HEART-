import * as T from "three";

// A single reusable, entasis-shaped stone shaft. Smooth normals across
// the 24 cut flutes keep the ribs visible in grazing light at real scale.
export function flutedShaft(sides=144) {
  const profile=[
    [-.50,.472,0],[-.492,.487,0],[-.478,.487,0],[-.466,.447,0],
    [-.438,.437,0],[-.408,.424,.006],[-.375,.416,.018],
    [-.23,.421,.030],[-.02,.419,.030],[.19,.410,.026],
    [.32,.394,.021],[.383,.383,.012],[.404,.387,0],
    [.419,.430,0],[.444,.444,0],[.467,.419,0],[.48,.466,0],[.50,.466,0],
  ];
  const p=[], index=[], uv=[];
  for (const [row,[y,r,groove]] of profile.entries()) {
    for (let s=0;s<=sides;s++) {
      const a=s/sides*Math.PI*2;
      const radius=r-groove*Math.pow(.5+.5*Math.cos(a*24),2);
      p.push(Math.cos(a)*radius,y,Math.sin(a)*radius);
      uv.push(s/sides,row/(profile.length-1));
      if(row&&s){
        const b=row*(sides+1)+s;
        index.push(b,b-sides-2,b-1,b,b-sides-1,b-sides-2);
      }
    }
  }
  const surface=new T.BufferGeometry();
  surface.setAttribute("position",new T.Float32BufferAttribute(p,3));
  surface.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  surface.setIndex(index);
  surface.computeVertexNormals();
  // Weld the shading seam without merging the two UVs.
  const n=surface.attributes.normal;
  for(let i=0;i<profile.length;i++){
    const a=i*(sides+1),b=a+sides;
    const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);
  }
  return surface;
}

export function pictureMoulding(width,height) {
  const shape=new T.Shape();
  shape.moveTo(-width/2,-height/2);shape.lineTo(width/2,-height/2);
  shape.lineTo(width/2,height/2);shape.lineTo(-width/2,height/2);shape.closePath();
  const hole=new T.Path(), rim=.089;
  hole.moveTo(-width/2+rim,-height/2+rim);hole.lineTo(-width/2+rim,height/2-rim);
  hole.lineTo(width/2-rim,height/2-rim);hole.lineTo(width/2-rim,-height/2+rim);hole.closePath();
  shape.holes.push(hole);
  return new T.ExtrudeGeometry(shape,{depth:.037,bevelEnabled:true,bevelSize:.012,bevelThickness:.011,bevelSegments:3,curveSegments:2});
}
