import {useEffect,useRef} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {createFinale,prepareGeometry} from "./live-finale-effects.js";
import {createFinaleAudio} from "./finale-audio.js";

export default function LiveMuseumFinale({register,active,run,skip,motion,soft,muted,onReveal,quality,room}){
  const state=useThree();
  const {scene,camera,invalidate,gl}=state;
  const cache=useRef(new WeakMap()),shot=useRef(null),audio=useRef(null);
  useEffect(()=>{
    function resumeAudio(enabled){if(enabled){audio.current??=createFinaleAudio();audio.current?.resume();}}
    const api={resumeAudio,capture(enabled){
      scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
      shot.current=camera.clone();shot.current.updateMatrixWorld(true);
      resumeAudio(enabled);invalidate();
    }};
    register(api);
    return ()=>{register(null);audio.current?.close();audio.current=null;};
  },[register,camera,invalidate,scene]);
  useEffect(()=>{
    if(active)return;
    let id,cancelled=false,empty=0;
    const schedule=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:1200}):window.setTimeout(fn,150);
    const warm=()=>{
      if(cancelled)return;
      const meshes=[];
      scene.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.index&&!cache.current.has(o.geometry)&&o.geometry.index.count<420000)meshes.push(o);});
      if(meshes.length){empty=0;const g=meshes[0].geometry;cache.current.set(g,prepareGeometry(g));}
      else empty++;
      if(empty<4)id=schedule(warm);
    };
    id=schedule(warm);
    return ()=>{cancelled=true;if(window.cancelIdleCallback)window.cancelIdleCallback(id);else clearTimeout(id);};
  },[active,room,scene]);
  if(!active)return null;
  return <FinaleRenderer key={run} scene={scene} gl={gl} camera={camera} invalidate={invalidate} shot={shot} cache={cache} audio={audio} skip={skip} motion={motion} soft={soft} muted={muted} onReveal={onReveal} quality={quality}/>;
}
function FinaleRenderer({scene,gl,camera,invalidate,shot,cache,audio,skip,motion,soft,muted,onReveal,quality}){
  const effect=useRef(null),failed=useRef(false),announced=useRef(false);
  useEffect(()=>{
    const sound=audio.current;
    try{effect.current=createFinale({scene,gl,camera:shot.current??camera,cache:cache.current,motion,quality,audio:sound});}
    catch(error){console.warn("Museum finale unavailable",error);failed.current=true;}
    invalidate();
    return ()=>{effect.current?.dispose();effect.current=null;sound?.stop();invalidate();};
  },[camera,cache,gl,invalidate,motion,quality,scene,shot,audio]);
  useFrame(()=>{
    let finished=failed.current;
    try{if(effect.current)finished=effect.current.render(skip,soft,muted);else gl.render(scene,camera);}
    catch(error){console.warn("Museum finale render failed",error);effect.current?.dispose();effect.current=null;failed.current=true;finished=true;gl.render(scene,camera);}
    if(finished&&!announced.current){announced.current=true;onReveal();}
    if(!finished)invalidate();
  },1);
  return null;
}
