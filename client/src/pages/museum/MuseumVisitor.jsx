import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { fetchMuseumAvatar } from "../../lib/api.js";

function release(scene){
  scene.traverse(node=>{
    node.geometry?.dispose();
    for(const material of Array.isArray(node.material)?node.material:[node.material]){
      if(!material)continue;
      for(const value of Object.values(material))if(value?.isTexture)value.dispose();
      material.dispose();
    }
  });
}

// This GLB has hip pivots but no skeleton. Bake a smoothly weighted shin
// bend once rather than rewriting the private model or its vertices per frame.
function addKneeBend(mesh){
  const geometry=mesh.geometry;
  const position=geometry?.getAttribute("position"),normal=geometry?.getAttribute("normal");
  if(!mesh.isMesh||!position||!normal)return;
  const bend=position.clone(),bentNormal=normal.clone();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)+.43,z=position.getZ(i);
    const w=Math.max(0,Math.min(1,(.075-y)/.17));
    const a=-.9*w*w*(3-2*w),c=Math.cos(a),s=Math.sin(a);
    bend.setXYZ(i,position.getX(i),y*c-z*s-.43,y*s+z*c);
    bentNormal.setXYZ(i,normal.getX(i),normal.getY(i)*c-normal.getZ(i)*s,normal.getY(i)*s+normal.getZ(i)*c);
  }
  geometry.morphAttributes.position=[bend];
  geometry.morphAttributes.normal=[bentNormal];
  mesh.updateMorphTargets();
}

const coat="#372940",edge="#615068",scarf="#ab5271",skin="#b8846a";
export default function MuseumVisitor({body,legLeft,legRight,gaitPose}){
  const [model,setModel]=useState(null);
  const joints=useRef(null),rig=useRef(null);
  const invalidate=useThree(state=>state.invalidate);
  useEffect(()=>{
    const controller=new AbortController();
    let asset;
    async function load(){
      const bytes=await fetchMuseumAvatar(controller.signal);
      if(!bytes||bytes.byteLength>512*1024||controller.signal.aborted)return;
      const {GLTFLoader}=await import("three/addons/loaders/GLTFLoader.js");
      if(controller.signal.aborted)return;
      const {scene}=await new GLTFLoader().parseAsync(bytes,"");
      if(controller.signal.aborted){release(scene);return;}
      const parts=["LegL","LegR","ArmL","ArmR"].map(name=>scene.getObjectByName(name));
      if(parts.some(part=>!part)){release(scene);return;}
      addKneeBend(parts[0]);
      addKneeBend(parts[1]);
      asset=scene;
      joints.current=parts;
      setModel(scene);
      invalidate();
    }
    load().catch(()=>{/* Keep the procedural visitor if the private model is unavailable. */});
    return ()=>{controller.abort();joints.current=null;if(asset)release(asset);};
  },[invalidate]);
  useFrame(()=>{
    const gait=gaitPose.current;
    if(!gait)return;
    if(rig.current){
      rig.current.position.y=gait.bob;
      rig.current.rotation.z=gait.roll;
    }
    if(!joints.current)return;
    const [left,right,armLeft,armRight]=joints.current;
    left.rotation.x=gait.left;
    right.rotation.x=gait.right;
    if(left.morphTargetInfluences)left.morphTargetInfluences[0]=gait.kneeLeft;
    if(right.morphTargetInfluences)right.morphTargetInfluences[0]=gait.kneeRight;
    armLeft.rotation.x=-gait.left*.56;
    armRight.rotation.x=-gait.right*.56;
  },-1);
  return <group ref={body} visible={false} userData={{museumVisitor:true}}>
    <group ref={rig}>
    {model&&<primitive object={model}/>}
    <group visible={!model}>
    <mesh position={[0,1.255,.014]} scale={[1,1,.78]}><capsuleGeometry args={[.202,.32,5,12]}/><meshStandardMaterial color={coat} roughness={.86}/></mesh>
    <mesh position={[0,1.057,.02]} scale={[1,1,.73]}><cylinderGeometry args={[.213,.248,.54,14]}/><meshStandardMaterial color={coat} roughness={.88}/></mesh>
    <mesh position={[0,1.42,.015]} rotation={[Math.PI/2,0,0]} scale={[1,.85,1]}><torusGeometry args={[.129,.052,7,15]}/><meshStandardMaterial color={scarf} roughness={.94}/></mesh>
    <mesh position={[.071,1.274,.177]} rotation={[.08,0,-.12]}><boxGeometry args={[.065,.312,.023]}/><meshStandardMaterial color={scarf} roughness={.92}/></mesh>
    <mesh position={[0,1.598,-.009]} scale={[.86,1,.95]}><sphereGeometry args={[.155,16,12]}/><meshStandardMaterial color={skin} roughness={.9}/></mesh>
    <mesh position={[0,1.653,.014]} scale={[.94,.72,.97]}><sphereGeometry args={[.161,16,12,0,Math.PI*2,0,Math.PI*.86]}/><meshStandardMaterial color="#261d29" roughness={.93}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[s*.211,1.149,.011]} rotation={[0,0,s*.15]}><capsuleGeometry args={[.065,.28,5,10]}/><meshStandardMaterial color={edge} roughness={.9}/></mesh>)}
    {[[-1,legLeft],[1,legRight]].map(([s,leg])=><group key={s} ref={leg} position={[s*.104,.865,.01]}>
      <mesh position={[0,-.325,0]}><capsuleGeometry args={[.074,.53,5,10]}/><meshStandardMaterial color="#252334" roughness={.94}/></mesh>
      <mesh position={[0,-.738,-.046]} scale={[.81,.5,1.31]}><sphereGeometry args={[.139,11,8]}/><meshStandardMaterial color="#201926" roughness={.9}/></mesh>
    </group>)}
    </group>
    </group>
    <mesh position={[0,.011,0]} rotation={[-Math.PI/2,0,0]} scale={[1,.69,1]}><circleGeometry args={[.38,20]}/><meshBasicMaterial color="#151019" transparent opacity={.22} depthWrite={false}/></mesh>
  </group>;
}
