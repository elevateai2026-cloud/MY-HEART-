import {museumDpr} from "./museum-resolution.js";
import {useEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as T from 'three';
import {createMaterials,inscription,makeEnvironment} from './architecture-materials';
import {BY_ID,EXHIBITS,ROOMS} from './museum-layout';
import {visibleRooms} from './museum-sightlines';
import {printLayout} from './exhibition';
import {bronzeDoor,buildZone,wallPose} from './architecture-build';
import {ENTRANCE_MS} from './museum-navigation';

function Label({text,w,h,position,ink,ground}){
  const map=useMemo(()=>inscription(text,w,h,ink,ground),[text,w,h,ink,ground]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={position}><planeGeometry args={[w,h]}/><meshBasicMaterial map={map} transparent toneMapped={false}/></mesh>;
}

function dispose(root){
  root.traverse(child=>{child.geometry?.dispose();if(child.isInstancedMesh)child.dispose();});
}
function Door({m,quality,side,entered,settled}){
  const pivot=useRef(),start=useRef(null);
  const model=useMemo(()=>bronzeDoor(m,quality,side),[m,quality,side]);
  useEffect(()=>()=>dispose(model),[model]);
  useFrame(({invalidate})=>{
    if(!entered)return;
    start.current??=performance.now();
    const t=settled?1:T.MathUtils.clamp(((performance.now()-start.current)/ENTRANCE_MS-.05)/.51,0,1);
    pivot.current.rotation.y=side*Math.PI*.5*t*t*(3-2*t);
    if(t<1)invalidate();
  });
  return <group ref={pivot} position={[side*3.4,0,12.12]} userData={{museumOccluder:true}}><primitive object={model}/></group>;
}

function Sky(){
  return <mesh>
    <sphereGeometry args={[98,32,32]}/>
    <shaderMaterial side={T.BackSide} depthWrite={false} vertexShader={`
      varying float elevation;
      void main(){elevation=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `} fragmentShader={`
      varying float elevation;
      void main(){
        vec3 sky=mix(vec3(.60,.49,.42),vec3(.105,.23,.46),smoothstep(-.07,.19,elevation));
        gl_FragColor=vec4(mix(sky,vec3(.008,.024,.089),smoothstep(.14,.62,elevation)),1.);
        #include <colorspace_fragment>
      }
    `}/>
  </mesh>;
}
function Print({piece,photo,records}){
  const [x,,z,yaw]=wallPose(piece);
  const {width,height,y,label,w,h}=printLayout(piece,photo?.aspect);
  const text=records&&!records[piece.id]?'Reserved':piece.title;
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>{invalidate();},[photo,text,invalidate]);
  return <group position={[x,0,z]} rotation={[0,yaw,0]} userData={{museumExhibit:piece}}>
    <mesh position={[0,y,.098]}>
      <planeGeometry args={[w,h]}/><meshBasicMaterial colorWrite={false} depthWrite={false}/>
    </mesh>
    {piece.id==='cinema-1'&&records&&!records[piece.id]&&<Label w={w-.36} h={h-.36} position={[0,y,.102]} ink="#e3cb97" ground="#24211e" text="F I R S T    S C R E E N I N G"/>}
    {photo&&<mesh position={[0,y,.101]}>
      <planeGeometry args={[width,height]}/><meshBasicMaterial map={photo.texture} toneMapped={false}/>
    </mesh>}
    <Label w={1.144} h={.18} position={[0,label,.09]} text={text} ground="#30281f"/>
  </group>;
}

function Zone({m,quality,view,id,exhibitTextures,records,children}){
  const model=useMemo(()=>buildZone(m,quality,id),[m,quality,id]);
  const root=useRef(),nearModel=useRef(),farModel=useRef();
  const far=useMemo(()=>['arrival','atrium'].includes(id)?null:buildZone(m,'distant',id),[m,id]);
  useEffect(()=>()=>{dispose(model);if(far)dispose(far);},[model,far]);
  useFrame(({camera})=>{
    const visible=view.current.has(id);
    root.current.visible=visible;
    if(!visible||!far)return;
    const {x0,x1,z0,z1}=BY_ID[id],{x,z}=camera.position;
    // Keep the opening, fixtures and actual print planes even down a long
    // enfilade. Replace tiny profiles only beyond the room's approach.
    const threshold=quality==='cinematic'?13:quality==='balanced'?8:6;
    const distant=Math.hypot(Math.max(x0-x,x-x1,0),Math.max(z0-z,z-z1,0))>threshold;
    nearModel.current.visible=!distant;
    farModel.current.visible=distant;
  });
  return <group ref={root}>
    <primitive ref={nearModel} object={model}/>
    {far&&<primitive ref={farModel} object={far}/>}
    {EXHIBITS.filter(e=>e.roomId===id).map(piece=><Print key={piece.id} piece={piece}
      photo={exhibitTextures[piece.id]} records={records}/>)}
    {children}
  </group>;
}

export default function Architecture({entered,settled,quality,...props}){
  const {get,invalidate}=useThree();
  const size=useThree(s=>s.size);
  useEffect(()=>{
    const camera=get().camera;
    camera.fov=size.width<size.height?69:56;
    camera.updateProjectionMatrix();invalidate();
  },[size,get,invalidate]);
  const view=useRef(new Set());
  useFrame(({camera})=>{
    const tan=Math.tan(camera.fov*Math.PI/360),pitch=Math.abs(camera.rotation.x);
    const halfFov=Math.atan2(tan*camera.aspect,Math.cos(pitch)-tan*Math.sin(pitch));
    view.current=visibleRooms(camera.position,camera.rotation.y,halfFov+.018);
  },-1);
  const env=useMemo(()=>makeEnvironment(),[]);
  const m=useMemo(()=>createMaterials(quality,()=>invalidate()),[quality,invalidate]);
  useEffect(()=>()=>m.dispose(),[m]);
  useEffect(()=>{
    const {scene,gl}=get();
    function restored(){
      gl.shadowMap.needsUpdate=true;
      scene.traverse(node=>{if(node.shadow)node.shadow.needsUpdate=true;});
      invalidate();
    }
    gl.domElement.addEventListener("webglcontextrestored",restored);
    scene.environment=env;scene.environmentIntensity=.46;
    return ()=>{
      gl.domElement.removeEventListener("webglcontextrestored",restored);
      scene.environment=null;env.dispose();
    };
  },[get,env,invalidate]);
  return <>
    <Resolution quality={quality}/>
    <Sky/>
    <hemisphereLight args={['#dfeaff','#80654f',.66]}/>
    <directionalLight color="#ffead0" intensity={1.05} position={[-12,21,21]}/>
    <directionalLight color="#b2cfff" intensity={.29} position={[9,6,-12]}/>
    {quality!=='performance'&&<Sun quality={quality} entered={entered}/>}
    <Zone view={view} id="arrival" m={m} quality={quality} {...props}>

    <Label w={7} h={.51} position={[0,6.94,14.68]} text="T H E    M U S E U M    O F    U S"/>
    {[-1,1].map(side=><Door key={side} {...{side,m,quality,entered,settled}}/>)}
    </Zone>
    {entered&&<Label text="T W O   O R B I T S" w={1.08} h={.14} position={[0,.32,3.27]}/>}
    <spotLight position={[-2,6.25,4]} color="#ffe2b7" angle={.67} penumbra={.72} intensity={88} distance={11}/>

    {entered&&ROOMS.map(({id})=><Zone view={view} {...props} key={id} id={id} m={m} quality={quality}/>)}
  </>;
}

function Sun({quality,entered}){
  const ref=useRef();
  const {invalidate}=useThree();
  const resolution=quality==='cinematic'?2048:1024;
  const target=useMemo(()=>{
    const focus=new T.Object3D();focus.position.set(0,0,10);focus.updateMatrixWorld();
    return focus;
  },[]);
  useEffect(()=>{
    const shadow=ref.current.shadow;
    shadow.autoUpdate=false;shadow.needsUpdate=true;invalidate();
  },[quality,entered,invalidate]);
  useEffect(()=>{
    const shadow=ref.current.shadow;
    return ()=>shadow.dispose();
  },[resolution]);
  return <directionalLight ref={ref} key={resolution} castShadow color="#deeaff" intensity={.92}
    position={[-8,22,20]} target={target} shadow-mapSize={[resolution,resolution]}
    shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={17} shadow-camera-bottom={-17}
    shadow-radius={1.3} shadow-camera-near={1} shadow-camera-far={55} shadow-bias={-.00025} shadow-normalBias={.027}/>;
}


// Keep still frames sharp. When sustained camera motion exceeds its frame
// budget, scale only the drawing buffer. No geometry or media is rebuilt.
function Resolution({quality}){
  const {size,gl,setDpr,invalidate}=useThree();
  const last=useRef({x:0,z:0,yaw:0,pitch:0,slow:0,scaled:false});
  function dpr(moving){
    return museumDpr({quality,width:size.width,height:size.height,deviceRatio:window.devicePixelRatio,moving});
  }
  useEffect(()=>{
    setDpr(museumDpr({quality,width:size.width,height:size.height,deviceRatio:window.devicePixelRatio,moving:last.current.scaled}));
    invalidate();
  },[quality,size,setDpr,invalidate]);
  useFrame(({camera},dt)=>{
    const p=last.current;
    const {x,z}=camera.position,{y:yaw,x:pitch}=camera.rotation;
    const moving=p.x!==x||p.z!==z||p.yaw!==yaw||p.pitch!==pitch;
    Object.assign(p,{x,z,yaw,pitch});
    p.slow=moving&&dt>.042?p.slow+1:0;
    const scale=moving&&(p.scaled||p.slow>=4);
    if(scale===p.scaled)return;
    p.scaled=scale;
    const next=dpr(scale);
    if(Math.abs(gl.getPixelRatio()-next)>.01)setDpr(next);
    invalidate();
  });
  return null;
}
