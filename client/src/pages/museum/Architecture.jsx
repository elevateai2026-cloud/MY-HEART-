import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {EXTERIOR,ROOMS,DOORS,WALLS,EXHIBITS} from './museum-layout';
import {createMaterials,makeEnvironment,makeLabel,makeShadow,roomMaterials} from './architecture-materials';
import {archShape,planArchitecture,pointOn} from './architecture-build';

const boxGeo=new T.BoxGeometry();
const geos={
  box:boxGeo,wallPlane:new T.PlaneGeometry(1,1),cylinder:new T.CylinderGeometry(.5,.5,1,20),
  column:new T.LatheGeometry([[.47,-.5],[.50,-.47],[.48,-.44],[.44,-.41],[.42,-.36],[.43,-.29],[.42,.22],[.40,.34],[.36,.43],[.44,.46],[.45,.5]].map(p=>new T.Vector2(...p)),24),
  icosahedron:new T.IcosahedronGeometry(.73,1),
  sphere:new T.SphereGeometry(.5,24,16)
};
const radians=Math.PI;
const half=Math.PI*.5;
const matFor=(key,mat,rooms)=>{
  if(!key.includes(':'))return mat[key];
  const [id,type]=key.split(':');
  return rooms[id]?.[type]??mat.limestone;
};

const findRoom=({x,z})=>allRooms.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)??atrium;

function visibilityOf(roomId,hops=2){
  const set=new Set([roomId]), first=new Set([roomId]);
  for(const {a,b} of DOORS){if(a===roomId)first.add(b);if(b===roomId)first.add(a);}
  for(const id of first)set.add(id);
  // Two portals remain open sightlines, notably the long north axis.
  if(hops>1)for(const {a,b} of DOORS){if(first.has(a))set.add(b);if(first.has(b))set.add(a);}
  return set;
}

function Batch({kind,poses,material,stream}) {
  const ref=useRef(null),seen=useRef(-1);
  const matrices=useMemo(()=>{
    const transform=new T.Object3D();
    return poses.map(p=>{
      transform.position.set(p[0],p[1],p[2]);transform.scale.set(p[3],p[4],p[5]);transform.rotation.set(p[6],p[7],p[8]);
      transform.updateMatrix();
      return {matrix:transform.matrix.clone(),zone:p[9]};
    });
  },[poses]);
  useFrame(()=>{
    const view=stream.current, el=ref.current;
    if(!el||seen.current===view.version)return;
    seen.current=view.version;
    let count=0;
    for(const {zone,matrix} of matrices)if(view.active.has(zone))el.setMatrixAt(count++,matrix);
    el.count=count;
    el.visible=count>0;
    if(count){el.instanceMatrix.needsUpdate=true;el.computeBoundingSphere();}
  });
  return <instancedMesh ref={ref} args={[geos[kind],material,poses.length]}/>;
}

function ExhibitZone({ids,stream,children,structure=false}){
  const ref=useRef(null);
  useFrame(()=>{
    const set=structure?stream.current.active:stream.current.details;
    if(ref.current)ref.current.visible=ids.some(id=>set.has(id));
  });
  return <group ref={ref}>{children}</group>;
}

function Block({at,size,mat,rotation=[0,0,0]}) {
  return <mesh geometry={boxGeo} position={at} scale={size} material={mat} rotation={rotation}/>;
}

function World({exterior, atrium, allRooms, lights}) {
  const get=useThree(s=>s.get);
  const env=useMemo(()=>makeEnvironment(),[]);
  const refs=useRef([]);
  useEffect(()=>{
    const scene=get().scene;
    const prev=scene.environment, prevFog=scene.fog, prevBackground=scene.background;
    scene.environment=env;
    scene.environmentIntensity=.95;
    scene.background=new T.Color('#111b32');
    scene.fog=new T.FogExp2('#0b111e',.0105);
    return ()=>{scene.environment=prev;scene.fog=prevFog;scene.background=prevBackground;};
  },[get,env]);
  useFrame(({camera})=>{
    const room=allRooms.find(r=>camera.position.x>=r.x0&&camera.position.x<=r.x1&&camera.position.z>=r.z0&&camera.position.z<=r.z1)??atrium;
    const inside=camera.position.z<exterior.z0+.16;
    if(refs.current[0]) {
      const x=(room.x0+room.x1)*.5,z=(room.z0+room.z1)*.5;
      refs.current[0].position.lerp(new T.Vector3(x,room.height*.77,z),.13);
      refs.current[0].intensity=T.MathUtils.lerp(refs.current[0].intensity,inside?(room.id==='atrium'?64:45):0,.1);
    }
    if(refs.current[1]) {
      const x=(room.x0+room.x1)*.5,z=(room.z0+room.z1)*.5;
      refs.current[1].position.lerp(new T.Vector3(x-3,room.height*.45,z+2),.12);
      refs.current[1].intensity=T.MathUtils.lerp(refs.current[1].intensity,inside?23:0,.08);
    }
  });
  return <>
    <ambientLight intensity={.33} color="#fff0df"/>
    <hemisphereLight intensity={.59} color="#e0d9d5" groundColor="#4a3330"/>
    <directionalLight intensity={.71} position={[-21,26,13]} color="#c2d8fc"/>
    <directionalLight intensity={.48} position={[8,12,-20]} color="#ffd3a3"/>
    <pointLight ref={el=>{refs.current[0]=el;}} color="#ffd59e" intensity={0} distance={17} decay={2}/>
    <pointLight ref={el=>{refs.current[1]=el;}} color="#ffcfa1" intensity={0} distance={12} decay={2}/>
    {lights.map(([x,y,z,intensity,color])=><pointLight key={`${x}:${y}:${z}`} position={[x,y,z]} intensity={intensity} distance={16} decay={2} color={color}/>)}
  </>;
}

function Plaque({position,angle,lines,width=2.4,height=.65, options}) {
  const map=useMemo(()=>makeLabel(lines,options),[lines,options]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={position} rotation={[0,angle,0]}>
    <planeGeometry args={[width,height]}/>
    <meshBasicMaterial map={map} transparent depthWrite={false} side={T.FrontSide} toneMapped={false}/>
  </mesh>;
}

function Portal({door,mat}) {
  const {axis,at,from,to}=door;
  const entrance=door.a==='arrival'||door.b==='arrival';
  const o=(from+to)*.5, radius=(to-from)*.5, spring=entrance?3.5:2.52;
  const pos=pointOn(axis,at,o);
  const rot=axis==='x'?half:0;
  const adj=ROOMS.find(r=>r.id===door.b)??ROOMS.find(r=>r.id===door.a);
  const shapes=useMemo(()=>{
    const geom=new T.ExtrudeGeometry(archShape(radius,spring,.43),{depth:.68,bevelEnabled:false,curveSegments:24});geom.translate(0,0,-.34);
    const trim=new T.ExtrudeGeometry(archShape(radius+.09,spring,.078),{depth:.045,bevelEnabled:false,curveSegments:20});
    const wedge=new T.ExtrudeGeometry(archShape(radius+.21,spring,.028),{depth:.041,bevelEnabled:false,curveSegments:20});
    const spandrel=new T.Shape();
    spandrel.moveTo(-radius-.06,spring);spandrel.lineTo(-radius,spring);
    spandrel.absarc(0,spring,radius,Math.PI,0,true);
    spandrel.lineTo(radius+.06,spring);spandrel.lineTo(radius+.06,spring+radius+.24);
    spandrel.lineTo(-radius-.06,spring+radius+.24);spandrel.closePath();
    const infill=new T.ExtrudeGeometry(spandrel,{depth:.40,bevelEnabled:false,curveSegments:24});infill.translate(0,0,-.20);
    return [geom,trim,wedge,infill];
  },[radius,spring]);
  useEffect(()=>()=>shapes.forEach(g=>g.dispose()),[shapes]);
  const signage=useMemo(()=>[{s:entrance?'EST. MMXXVII':(adj?.short??adj?.name??'').toUpperCase(),size:54,spacing:9}],[adj,entrance]);
  return <group position={pos} rotation={[0,rot,0]}>
    <mesh geometry={shapes[3]} material={entrance?mat.exterior:mat.limestone}/>
    <mesh geometry={shapes[0]} material={entrance?mat.exterior:mat.limestone}/>
    {[-1,1].map(side=><group key={side} position={[0,0,side*.36]} scale={[1,1,side]}>
      <mesh geometry={shapes[1]} material={mat.gold}/><mesh geometry={shapes[2]} material={mat.ivory}/>
      {!entrance&&<Plaque position={[0,spring+radius+.29,.067]} angle={0} lines={signage} width={Math.min(radius*1.81,2.8)} height={.29}/>}
    </group>)}
    <Block mat={mat.black} at={[0,.006,0]} size={[radius*2,.032,.58]}/>
    <Block mat={mat.bronze} at={[0,.022,.24]} size={[radius*2,.014,.043]}/>
    <Block mat={mat.bronze} at={[0,.022,-.24]} size={[radius*2,.014,.043]}/>
  </group>;
}

function Gates({door,entered,mat}) {
  const first=useRef(null),second=useRef(null);
  useFrame((_,dt)=>{
    const k=1-Math.exp(-Math.min(.08,dt)*5.3);
    if(first.current)first.current.rotation.y=T.MathUtils.lerp(first.current.rotation.y,entered?1.34:0,k);
    if(second.current)second.current.rotation.y=T.MathUtils.lerp(second.current.rotation.y,entered?-1.34:0,k);
  });
  if(!door)return null;
  const radius=(door.to-door.from)/2;
  const pos=pointOn(door.axis,door.at,(door.to+door.from)/2);
  return <group position={pos} rotation={[0,door.axis==='x'?half:0,0]}>
    {[-1,1].map(side=>{
      const c=-side*radius/2;
      return <group key={side} position={[side*radius,0,.13]} ref={side<0?first:second}>
        <Block mat={mat.darkBronze} at={[c,1.68,0]} size={[radius-.03,3.33,.21]}/>
        <Block mat={mat.walnut} at={[c,1.68,.115]} size={[radius-.21,3.14,.06]}/>
        {[.65,1.68,2.70].map((y,i)=><group key={y}>
          <Block mat={mat.bronze} at={[c,y,.16]} size={[radius-.30,.85,.075]}/>
          <Block mat={mat.darkBronze} at={[c,y,.207]} size={[radius-.44,.73,.042]}/>
          {i>0&&<Block mat={mat.bronze} at={[c,y,.243]} size={[radius*.33,radius*.33,.03]} rotation={[0,0,Math.PI/4]}/>}
          {i>0&&<Block mat={mat.gold} at={[c,y,.25]} size={[radius*.20,radius*.20,.045]} rotation={[0,0,Math.PI/4]}/>}
        </group>)}
        <mesh position={[-side*(radius-.25),1.52,.29]} rotation={[half,0,0]} material={mat.gold}>
          <torusGeometry args={[.12,.025,12,28]}/>
        </mesh>
      </group>;
    })}
    <Block mat={mat.ink} at={[0,3.46,.12]} size={[radius*2-.02,.22,.29]}/>
  </group>;
}

function Pediment({mat,z}) {
  const geom=useMemo(()=>{
    const s=new T.Shape();s.moveTo(-9.7,0);s.lineTo(0,2.48);s.lineTo(9.7,0);s.closePath();
    return new T.ExtrudeGeometry(s,{depth:.59,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});
  },[]);
  const plaque=useMemo(()=>[{s:'THE MUSEUM OF US',size:63,spacing:14}],[]);
  return <group position={[0,7.1,z]}>
    <mesh geometry={geom} material={mat.exterior}/>
    <Block mat={mat.ivory} at={[-4.89,1.22,.68]} size={[10.24,.14,.17]} rotation={[0,0,.244]}/>
    <Block mat={mat.ivory} at={[4.89,1.22,.68]} size={[10.24,.14,.17]} rotation={[0,0,-.244]}/>
    <Block mat={mat.line} at={[0,.17,.68]} size={[19.2,.065,.11]}/>
    <mesh position={[0,1.21,.61]} material={mat.bronze}><torusGeometry args={[.48,.037,12,48]}/></mesh>
    <mesh position={[0,1.21,.62]} material={mat.darkBronze}><circleGeometry args={[.45,44]}/></mesh>
    <Block mat={mat.gold} at={[0,1.21,.65]} size={[.21,.21,.055]} rotation={[0,0,Math.PI/4]}/>
    <Block mat={mat.darkBronze} at={[0,-.565,.77]} size={[9.64,.42,.17]}/>
    <Block mat={mat.gold} at={[0,-.355,.856]} size={[9.74,.047,.055]}/>
    <Block mat={mat.gold} at={[0,-.776,.856]} size={[9.74,.050,.055]}/>
    <Block mat={mat.ink} at={[0,-.565,.858]} size={[9.46,.36,.02]}/>
    <Plaque position={[0,-.568,.882]} lines={plaque} width={9.43} height={.55} angle={0}/>
  </group>;
}

function Dusk({exterior}) {
  const shader=useMemo(()=>new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{},
    vertexShader:'varying vec3 vPosition;void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vPosition;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545312);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(vPosition);float h=max(0.,d.y);
      vec3 col=mix(vec3(.19,.22,.31),vec3(.023,.038,.088),smoothstep(-.045,.95,d.y));
      float line=pow(max(0.,1.-abs(d.y-.10)*9.),3.);
      col+=line*vec3(.098,.052,.051);
      float cl=noise(d.xz*7.+h*4.)+noise(d.xz*16.+4.*h)*.32;
      col+=pow(max(0.,cl-.43),2.)*(1.-smoothstep(.1,.69,h))*vec3(.13,.12,.18);
      vec2 coords=vec2(atan(d.z,d.x),asin(d.y))*91.;vec2 id=floor(coords);
      float star=step(.989,hash(id))*(1.-smoothstep(0.,.18,length(fract(coords)-.5)));col+=star*vec3(.48,.54,.70)*smoothstep(.16,.7,h);
      gl_FragColor=vec4(col,1.);}`
  }),[]);
  return <group>
    <mesh position={[0,0,exterior.z0]} material={shader} renderOrder={-100}>
      <sphereGeometry args={[104,28,18]}/>
    </mesh>
    <mesh position={[-41,21,-37]}>
      <sphereGeometry args={[.96,24,16]}/><meshBasicMaterial color="#d6dcdf" toneMapped={false}/>
    </mesh>
  </group>;
}

function AtriumVault({room,mat}) {
  const center=(room.z0+room.z1)/2;
  const arch=useMemo(()=>{
    const s=archShape((room.x1-room.x0)*.352,0,.35);
    const geo=new T.ExtrudeGeometry(s,{depth:.32,bevelEnabled:false,curveSegments:30});geo.translate(0,0,-.16);
    return geo;
  },[room]);
  const lunette=useMemo(()=>{
    const r=(room.x1-room.x0)*.369, wall=new T.Shape();
    wall.moveTo(-r,0);wall.lineTo(r,0);wall.absarc(0,0,r,0,Math.PI,false);wall.closePath();
    return new T.ExtrudeGeometry(wall,{depth:.19,bevelEnabled:false,curveSegments:25});
  },[room]);
  const ribs=useMemo(()=>{
    const r=(room.x1-room.x0)*.368;
    return Array.from({length:11},(_,i)=>{
      const t=i*Math.PI/10;
      return [r*Math.cos(t),r*Math.sin(t),t];
    });
  },[room]);
  const zs=[room.z0+.60,room.z0+4.32,center,room.z1-4.1,room.z1-.58];
  const y=room.height*.673;
  return <group>
    {zs.map(z=><mesh key={z} position={[0,y,z]} material={mat.ivory} geometry={arch}/>)}
    {[room.z0+.13,room.z1-.20].map(z=><group key={z} position={[0,y,z]}>
      <mesh material={mat.limestone} geometry={lunette}/>
      <mesh position={[0,3.31,.24]} material={mat.darkBronze}><circleGeometry args={[2.30,64]}/></mesh>
      <mesh position={[0,3.31,-.029]} rotation={[0,Math.PI,0]} material={mat.darkBronze}><circleGeometry args={[2.30,64]}/></mesh>
      <mesh position={[0,3.31,.276]} material={mat.blueLight}><circleGeometry args={[2.13,64]}/></mesh>
      <mesh position={[0,3.31,-.065]} rotation={[0,Math.PI,0]} material={mat.blueLight}><circleGeometry args={[2.13,64]}/></mesh>
      {[-.091,.312].map(side=><group key={side} position={[0,3.31,side]}>
        <mesh material={mat.gold}><torusGeometry args={[2.20,.055,10,56]}/></mesh>
        <mesh material={mat.bronze}><torusGeometry args={[1.20,.029,8,40]}/></mesh>
        <Block mat={mat.darkBronze} at={[0,0,0]} size={[.087,4.32,.07]}/>
        <Block mat={mat.darkBronze} at={[0,0,0]} size={[4.32,.087,.07]}/>
        <Block mat={mat.bronze} at={[0,0,0]} size={[.052,4.32,.06]} rotation={[0,0,Math.PI/4]}/>
        <Block mat={mat.bronze} at={[0,0,0]} size={[.052,4.32,.06]} rotation={[0,0,-Math.PI/4]}/>
      </group>)}
    </group>)}
    {ribs.map(([x,rH,t],i)=><group key={i} position={[x,y+rH,center]} rotation={[0,0,t-half]}>
      <Block mat={i===5?mat.blueLight:mat.ink} at={[0,.042,0]} size={[2.48,.18,room.z1-room.z0+.04]}/>
      <Block mat={mat.bronze} at={[1.03,-.05,0]} size={[.10,.23,room.z1-room.z0+.05]}/>
    </group>)}
    {[-5.95,-4.70,4.70,5.95].map(x=><Block key={x} mat={mat.gold} at={[x,y+.92,center]} size={[.065,.067,room.z1-room.z0]}/>)}
  </group>;
}

function Pendant({position,mat,broad=false}) {
  const w=broad?1.35:.86;
  return <group position={position}>
    <mesh position={[0,.95,0]} material={mat.darkBronze}><cylinderGeometry args={[.019,.019,1.9,10]}/></mesh>
    {[w,w*.73].map((r,i)=><mesh key={r} rotation={[half,0,0]} position={[0,i*.28,0]} material={mat.gold}><torusGeometry args={[r,.038,9,44]}/></mesh>)}
    {Array.from({length:8},(_,i)=>{
      const theta=i*Math.PI/4;
      return <group key={i} position={[w*Math.cos(theta),.06,w*Math.sin(theta)]}>
        <mesh material={mat.darkBronze}><cylinderGeometry args={[.07,.085,.24,12]}/></mesh>
        <mesh position={[0,.22,0]} material={mat.honey}><cylinderGeometry args={[.032,.046,.23,10]}/></mesh>
      </group>;
    })}
  </group>;
}

class TrefoilCurve extends T.Curve {
  constructor(phase=0){super();this.phase=phase;}
  getPoint(t,target=new T.Vector3()) {
    const t2=t*Math.PI*2+this.phase, q=.70+.27*Math.cos(t2*3+.62);
    return target.set(q*Math.cos(t2*2),.44*Math.sin(t2*3),q*Math.sin(t2*2));
  }
}
function Ribbon({which,mat}) {
  const geo=useMemo(()=>{
    const count=216, positions=[],indices=[];
    const center=new TrefoilCurve(which*.71);
    for(let i=0;i<=count;i++){
      const pos=center.getPoint(i/count),f=center.getTangent(i/count),u=new T.Vector3(0,1,0).cross(f).normalize(),v=f.clone().cross(u).normalize();
      const roll=which*.9+i/count*6.28*2, width=.096+.095*(.5+.5*Math.sin(i/count*18.8+which));
      const axis=u.clone().multiplyScalar(Math.cos(roll)).add(v.multiplyScalar(Math.sin(roll)));
      const orth=f.clone().cross(axis).normalize();
      for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
        const p=pos.clone().addScaledVector(axis,a*width).addScaledVector(orth,b*.027);
        positions.push(p.x,p.y,p.z);
      }
      if(i<count) for(let j=0;j<4;j++){const k=4*i+j,l=4*i+(j+1)%4;indices.push(k,l,k+4,l,l+4,k+4);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
    return g;
  },[which]);
  return <mesh geometry={geo} material={which===0?mat.bronze:mat.gold} position={[which*.31,which*.42,which*.19]} rotation={[.88+which*.36,-.41+which*.9,.16-which*.6]} scale={[1.69,2.15,1.58]}/>;
}

function AtriumCenter({mat}) {
  const shadow=useMemo(()=>makeShadow(),[]);
  return <group position={[0,0,1.8]}>
    <mesh position={[0,.02,0]} rotation={[-half,0,0]}><planeGeometry args={[6.3,5.2]}/><meshBasicMaterial map={shadow} transparent depthWrite={false}/></mesh>
    <mesh position={[0,.029,0]} rotation={[-half,0,0]} material={mat.line}><ringGeometry args={[2.04,2.085,100]}/></mesh>
    <mesh position={[0,.03,0]} rotation={[-half,0,0]} material={mat.gold}><ringGeometry args={[2.34,2.365,100]}/></mesh>
    <mesh position={[0,.195,0]} material={mat.black}><cylinderGeometry args={[1.67,1.80,.36,12]}/></mesh>
    <mesh position={[0,.399,0]} material={mat.bronze}><cylinderGeometry args={[1.61,1.68,.067,12]}/></mesh>
    <mesh position={[0,.514,0]} material={mat.ivory}><cylinderGeometry args={[1.43,1.54,.14,12]}/></mesh>
    <mesh position={[0,.81,0]} material={mat.black}><cylinderGeometry args={[1.19,1.23,.57,12]}/></mesh>
    <mesh position={[0,1.087,0]} material={mat.gold}><cylinderGeometry args={[1.22,1.25,.045,12]}/></mesh>
    <group position={[-.28,2.62,0]}><Ribbon which={0} mat={mat}/><Ribbon which={1} mat={mat}/></group>
    <Plaque position={[0,.82,1.24]} angle={0} width={1.39} height={.24} lines={[{s:'TWO ORBITS',size:61,spacing:17}]}/>
  </group>;
}

function Bench({position,rotation=0,mat,tone='walnut',length=2.45}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Block at={[0,.46,0]} size={[length,.13,.54]} mat={mat[tone]}/>
    <Block at={[0,.395,0]} size={[length-.04,.033,.49]} mat={mat.bronze}/>
    {[-1,1].map(q=><Block key={q} at={[q*length*.365,.19,0]} size={[.13,.37,.48]} mat={mat.black}/>)}
  </group>;
}

function Frame({item,seq,mat,onExhibit,photo}) {
  const {width,height,at,along,axis,side}=item;
  const angle=axis==='x'?side*half:side===1?0:radians;
  const y=item.y??2.05;
  const aspect=photo?.aspect>0?photo.aspect:1;
  const visibleWidth=Math.min(width*.72,height*.72*aspect);
  const visibleHeight=visibleWidth/aspect;
  const pos=pointOn(axis,at+side*.198,along,y);
  const plaque=useMemo(()=>[{s:`STUDY ${String(seq+1).padStart(2,'0')}  ·  RESERVED`,size:52,spacing:8}],[seq]);
  return <group position={pos} rotation={[0,angle,0]} userData={{museumExhibit:true}}
    onClick={(event)=>{event.stopPropagation();onExhibit?.(item);}}>
    <Block mat={mat.black} at={[0,0,0]} size={[width+.198,height+.204,.13]}/>
    <Block mat={mat.woodTrim} at={[0,0,.069]} size={[width+.138,height+.14,.046]}/>
    <Block mat={mat.bronze} at={[0,0,.091]} size={[width+.086,height+.090,.028]}/>
    <Block mat={mat.walnut} at={[0,0,.110]} size={[width+.032,height+.036,.024]}/>
    <Block mat={mat.passe} at={[0,0,.128]} size={[width-.018,height-.018,.021]}/>
    <Block mat={mat.dormant} at={[0,0,.146]} size={[width*.765,height*.77,.022]}/>
    <Block mat={mat.linen} at={[0,0,.163]} size={[width*.751,height*.75,.018]}/>
    {photo?.texture&&<mesh position={[0,0,.180]}><planeGeometry args={[visibleWidth,visibleHeight]}/><meshBasicMaterial map={photo.texture} toneMapped={false}/></mesh>}
    <Block mat={mat.gold} at={[0,hush(height),.17]} size={[Math.min(width*.38,.7),.046,.13]}/>
    <Block mat={mat.ivoryLight} at={[0,hush(height)-.037,.19]} size={[Math.min(width*.32,.60),.018,.087]}/>
    <Block mat={mat.black} at={[0,-height*.5-.20,.11]} size={[Math.min(1.12,width*.79),.16,.025]}/>
    <Plaque position={[0,-height*.5-.197,.131]} angle={0} lines={plaque} width={Math.min(1.00,width*.72)} height={.14}/>
  </group>;
}
const hush=h=>h*.5+.101;

function WindowBay({at,mat,width=3.25,height=4.8}) {
  const shape=useMemo(()=>{
    const s=new T.Shape();const radius=width/2,spring=height-radius;
    s.moveTo(-radius,0);s.lineTo(radius,0);s.lineTo(radius,spring);s.absarc(0,spring,radius,0,Math.PI,false);s.closePath();
    return new T.ShapeGeometry(s,28);
  },[width,height]);
  return <group position={at}>
    <mesh geometry={shape} material={mat.blueLight}/>
    <Block at={[0,height*.39,.065]} size={[.07,height*.78,.09]} mat={mat.bronze}/>
    <Block at={[0,height*.5,.072]} size={[width,.048,.08]} mat={mat.bronze}/>
    <Block at={[0,-.049,.11]} size={[width+.16,.12,.28]} mat={mat.ivory}/>
    {[-1,1].map(s=><Block key={s} at={[s*width*.267,height*.31,.074]} size={[.042,height*.62,.075]} mat={mat.bronze}/>)}
  </group>;
}

function Vitrine({position,mat,rotation=0,tall=false}) {
  const y=tall?1.21:.98,s=tall?.94:.66;
  return <group position={position} rotation={[0,rotation,0]}>
    <Block mat={mat.walnut} at={[0,y*.50,0]} size={[s,y,s]}/>
    <Block mat={mat.gold} at={[0,y,0]} size={[s*1.07,.045,s*1.07]}/>
    <Block mat={mat.velvet} at={[0,y+.032,0]} size={[s*.96,.027,s*.95]}/>
    <mesh position={[0,y+.335,0]} scale={[s*.93,.65,s*.93]} geometry={boxGeo}>
      <meshPhysicalMaterial color="#cfebcc" opacity={.12} transparent depthWrite={false} metalness={.25} roughness={.07}/>
    </mesh>
    {[-1,1].map(a=>[-1,1].map(b=><Block key={a+':'+b} mat={mat.bronze} at={[a*s*.48,y+.33,b*s*.48]} size={[.018,.65,.018]}/>))}
    <Block mat={mat.gold} at={[0,y+.657,0]} size={[s*.98,.035,s*.98]}/>
    <mesh position={[0,y+.16,0]} rotation={[.23,0,-.28]} material={mat.bronze}><torusKnotGeometry args={[.092,.019,54,12,2,3]}/></mesh>
  </group>;
}

function RoomFurnishings({mat,stream}) {
  const foreverPlaque=useMemo(()=>[{s:'IN PERPETUITY',size:54,spacing:16}],[]);
  const cinemaPlaque=useMemo(()=>[{s:'THE FIRST FILM IS YET TO COME',size:51,spacing:11}],[]);
  const clockTicks=useMemo(()=>Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6),i*Math.PI/6]),[]);
  return <>
    {/* Her gallery: rosewood, fluted fabric and two sculptural velvet settees. */}
    <ExhibitZone ids={["her"]} stream={stream}>
    <Bench mat={mat} tone="velvet" position={[20.6,0,-5.8]} length={3.13}/>
    <Bench mat={mat} tone="velvet" position={[20.6,0,6.6]} length={3.13}/>
    <group position={[22.38,0,.2]} rotation={[0,-half,0]}>
      <WindowBay at={[0,.67,-1.25]} mat={mat} width={2.1} height={4.58}/>
    </group>
    </ExhibitZone>
    {/* Origins: quiet limestone benches and a solitary red branch. */}
    <ExhibitZone ids={["origins"]} stream={stream}>
    <Bench mat={mat} position={[-23.3,0,.1]} rotation={half} length={2.8}/>
    <Vitrine mat={mat} position={[-22.45,0,6.42]} rotation={half}/>
    </ExhibitZone>
    {/* Art of Being Us: doubled small cases and built-in walnut reading benches. */}
    <ExhibitZone ids={["art"]} stream={stream}>
    <Bench mat={mat} position={[23.37,0,-15.30]} rotation={half} length={2.24}/>
    <Vitrine mat={mat} position={[11.48,0,-14.5]} rotation={half}/>
    <Vitrine mat={mat} position={[11.48,0,-16.1]} rotation={half} tall/>
    </ExhibitZone>
    {/* Places: leaded triptych and carved blue-green floor. */}
    <ExhibitZone ids={["places"]} stream={stream}>
    <group position={[-23.87,0,-15]} rotation={[0,half,0]}>
      <WindowBay at={[-3.5,1.07,0]} mat={mat} width={1.75} height={4.16}/>
      <WindowBay at={[3.5,1.07,0]} mat={mat} width={1.75} height={4.16}/>
    </group>
    <Bench mat={mat} position={[-12.4,0,-15.24]} rotation={half} length={2.88}/>
    </ExhibitZone>
    {/* Cabinet of Small Things: cases spaced at the perimeter, leaving a broad route. */}
    <ExhibitZone ids={["little"]} stream={stream}>
    {[-32.9,-31.5,-30.1,-28.7].map((x,i)=><Vitrine key={x} mat={mat} position={[x,0,-21.85]} tall={i%2===1}/>)}
    </ExhibitZone>
    {/* Timeline: an engraved brass memory clock, actual clockwork hands. */}
    <ExhibitZone ids={["timeline"]} stream={stream}>
    <group position={[6.71,3.25,-20.22]} rotation={[0,-half,0]}>
      <mesh material={mat.darkBronze}><circleGeometry args={[.91,64]}/></mesh>
      <mesh position={[0,0,.016]} material={mat.ivory}><circleGeometry args={[.78,64]}/></mesh>
      <mesh position={[0,0,.051]} material={mat.gold}><torusGeometry args={[.84,.024,10,64]}/></mesh>
      {clockTicks.map(([x,y,r],i)=><Block key={i} at={[x*.66,y*.66,.027]} size={[.073,.022,.02]} mat={mat.bronze} rotation={[0,0,r]}/>)}
      <Block at={[-.15,.153,.039]} size={[.43,.033,.02]} mat={mat.walnut} rotation={[0,0,-Math.PI*.25]}/>
      <Block at={[.209,.13,.049]} size={[.50,.027,.017]} mat={mat.black} rotation={[0,0,Math.PI*.24]}/>
    </group>
    </ExhibitZone>
    {/* Cinema: empty projection frame, oxblood wings and seating on each side. */}
    <ExhibitZone ids={["cinema"]} stream={stream}>
    <Block at={[17,.13,-38.4]} size={[9,.26,2.5]} mat={mat.stage}/>
    {[-1,1].map(s=><group key={s}>
      {[0,1,2,3,4,5].map(i=><Block key={i} at={[17+s*(3.75+i*.24),2.45,-39.76+.08*Math.cos(i)]}
        size={[.27,4.67,.38]} mat={i%2?mat.velvet:mat.burgundy}/>)}
      <Bench mat={mat} tone="velvet" position={[17+s*4.34,0,-34.8]} rotation={half} length={2.65}/>
      <Bench mat={mat} tone="velvet" position={[17+s*4.34,0,-31.55]} rotation={half} length={2.65}/>
    </group>)}
    <Plaque position={[17,4.75,-39.76]} lines={cinemaPlaque} width={4.1} height={.33} angle={0}/>
    </ExhibitZone>
    {/* Secret Gallery: side alcoves and a reserved display behind worn jade. */}
    <ExhibitZone ids={["secret"]} stream={stream}>
    <Bench mat={mat} tone="jade" position={[-11.25,0,-35.8]} rotation={half} length={3.01}/>
    <Vitrine mat={mat} position={[-22.72,0,-36.34]} tall/>
    </ExhibitZone>
    {/* Forever Room: pale flanking vaults and a quiet central open axis. */}
    <ExhibitZone ids={["forever"]} stream={stream}>
    <WindowBay mat={mat} at={[-4.16,1.57,-41.76]} width={2.2} height={5.3}/>
    <WindowBay mat={mat} at={[4.16,1.57,-41.76]} width={2.2} height={5.3}/>
    <Bench mat={mat} tone="ivory" position={[-5.14,0,-38.3]} rotation={half} length={3.1}/>
    <Bench mat={mat} tone="ivory" position={[5.14,0,-38.3]} rotation={half} length={3.1}/>
    <Plaque position={[0,4.26,-41.73]} lines={foreverPlaque} width={3.97} height={.42} angle={0}/>
    </ExhibitZone>
  </>;
}

const atrium=ROOMS.find(r=>r.id==='atrium')??ROOMS[0];
const entrance=DOORS.find(d=>d.a==='arrival'||d.b==='arrival');
const exteriorLights=[
  [-4.35,2.65,14.1,25,'#ffcb8b'],[4.35,2.65,14.1,25,'#ffc192'],
  [0,4.34,15.4,44,'#ffdca7'],[0,2.91,22,16,'#e4cfff']
];
const balancedLights=[exteriorLights[2]];

const batches=planArchitecture(ROOMS,WALLS,DOORS,EXTERIOR);
const atriumTitle=[{s:'THE GRAND ATRIUM',size:62,spacing:12}];
const allRooms=[EXTERIOR,...ROOMS];
const emptyExhibits={};
export default function Architecture({onExhibit,entered,exhibitTextures=emptyExhibits,quality="high"}) {
  const mats=useMemo(()=>createMaterials(),[]);
  const roomMats=useMemo(()=>roomMaterials(),[]);
  const stream=useRef({id:"arrival",quality:"high",version:0,closed:false,active:visibilityOf("arrival"),details:visibilityOf("arrival")});
  useFrame(({camera})=>{
    const id=findRoom(camera.position).id;
    const closed=id==="arrival"&&!entered;
    if(id!==stream.current.id||quality!==stream.current.quality||closed!==stream.current.closed){
      stream.current={id,quality,closed,version:stream.current.version+1,active:visibilityOf(id,closed?1:2),details:visibilityOf(id,closed||quality==="balanced"?1:2)};
    }
  },-3);
  return <>
    <World exterior={EXTERIOR} atrium={atrium} allRooms={allRooms} lights={quality==="balanced"?balancedLights:exteriorLights}/>
    <Dusk exterior={EXTERIOR}/>
    {batches.map(b=><Batch key={b.kind+':'+b.mat} {...b} stream={stream} material={matFor(b.mat,mats,roomMats)}/>)}
    {DOORS.map((door)=><ExhibitZone key={door.a+':'+door.b} ids={[door.a,door.b]} stream={stream} structure><Portal door={door} mat={mats}/></ExhibitZone>)}
    <ExhibitZone ids={["arrival"]} stream={stream} structure>
    <Gates mat={mats} entered={entered} door={entrance}/>
    <Pediment mat={mats} z={EXTERIOR.z0+.55}/>
    </ExhibitZone>
    <ExhibitZone ids={["atrium"]} stream={stream} structure>
    <AtriumVault mat={mats} room={atrium}/>
    <Pendant mat={mats} position={[0,7,-4.1]}/>
    <Pendant mat={mats} position={[0,8,8.6]} broad/>
    <AtriumCenter mat={mats}/>
    <Plaque position={[0,5.95,EXTERIOR.z0-.47]} angle={radians} lines={atriumTitle} width={6} height={.46}/>
    </ExhibitZone>
    <RoomFurnishings mat={mats} stream={stream}/>
    {EXHIBITS.map((item,i)=><ExhibitZone key={item.id} ids={[item.roomId]} stream={stream}><Frame item={item} seq={i} mat={mats} onExhibit={onExhibit} photo={exhibitTextures[item.id]}/></ExhibitZone>)}
  </>;
}
