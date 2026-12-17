import {useEffect,useRef} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {Plane,Raycaster,Vector2,Vector3} from "three";
import {canStand,clearWalkSegment,ENTRANCE_MS,ENTRY,EYE_HEIGHT,moveWithWalls,roomAt,routeTo,SPAWN} from "./museum-navigation.js";

const pace=2.85;
const tiltLimit=1.28;
const movementKeys=new Set(["w","a","s","d","q","e","arrowup","arrowdown","arrowleft","arrowright"]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ease=n=>n*n*(3-2*n);
const angleDelta=(target,now)=>Math.atan2(Math.sin(target-now),Math.cos(target-now));
const inputField=element=>element?.matches?.("input,select,textarea,[contenteditable=true]");

function useWalkControls({gl,camera,scene,invalidate},live,keys,pointer){
  useEffect(()=>{
    const canvas=gl.domElement;
    const lastTouchAction=canvas.style.touchAction;
    canvas.style.setProperty("touch-action","none");
    const raycaster=new Raycaster();
    const ground=new Plane(new Vector3(0,1,0),0),tap=new Vector2(),hit=new Vector3();
    const active=()=>live.current.entered&&live.current.settled&&!live.current.paused;
    function keydown(event){
      const key=event.key.toLowerCase();
      if(!active()||event.defaultPrevented||!movementKeys.has(key)||inputField(event.target)||event.altKey||event.metaKey||event.ctrlKey)return;
      event.preventDefault();
      keys.current.add(key);
      if(event.shiftKey)keys.current.add("shift");
      invalidate();
    }
    function keyup(event){
      const ended=keys.current.delete(event.key.toLowerCase());
      const shiftEnded=!event.shiftKey&&keys.current.delete("shift");
      if(ended||shiftEnded)invalidate();
    }
    function release(){
      keys.current.clear();pointer.current=null;invalidate();
    }
    function down(event){
      if(!active()||event.button!==0||!event.isPrimary)return;
      pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,sx:event.clientX,sy:event.clientY,drag:false};
    }
    function look(event){
      const anchor=pointer.current;
      if(!active()||!anchor||anchor.id!==event.pointerId)return;
      if(event.pointerType==="mouse"&&event.buttons===0){pointer.current=null;return;}
      if(!anchor.drag&&Math.hypot(event.clientX-anchor.sx,event.clientY-anchor.sy)<5)return;
      if(!anchor.drag){
        anchor.drag=true;
        canvas.setPointerCapture?.(event.pointerId);
      }
      const rate=event.pointerType==="touch"?.006:.0035;
      live.current.yaw-=(event.clientX-anchor.x)*rate;
      live.current.pitch=clamp(live.current.pitch+(event.clientY-anchor.y)*rate,-tiltLimit,tiltLimit);
      live.current.route=[];
      anchor.x=event.clientX;anchor.y=event.clientY;invalidate();
    }
    function up(event){
      const anchor=pointer.current;
      pointer.current=null;
      if(!anchor||anchor.id!==event.pointerId)return;
      if(canvas.hasPointerCapture?.(event.pointerId))canvas.releasePointerCapture(event.pointerId);
      if(anchor.drag||!active())return;
      const rect=canvas.getBoundingClientRect();
      tap.set(((event.clientX-rect.left)/rect.width)*2-1,1-((event.clientY-rect.top)/rect.height)*2);
      raycaster.setFromCamera(tap,camera);
      if(!raycaster.ray.intersectPlane(ground,hit))return;
      const location={x:hit.x,z:hit.z};
      const state=live.current;
      if(!canStand(location)||!clearWalkSegment(state,location))return;
      raycaster.far=raycaster.ray.origin.distanceTo(hit);
      const selected=raycaster.intersectObjects(scene.children,true).some(({object})=>{
        for(let parent=object;parent;parent=parent.parent){
          if(parent.userData.museumExhibit||parent.userData.museumOccluder)return true;
        }
        return false;
      });
      if(!selected){state.route=routeTo(state,location).slice(1);if(state.route.length)invalidate();}
    }
    window.addEventListener("keydown",keydown);
    window.addEventListener("keyup",keyup);
    window.addEventListener("blur",release);
    canvas.addEventListener("pointerdown",down);
    canvas.addEventListener("pointermove",look);
    canvas.addEventListener("pointerup",up);
    canvas.addEventListener("pointercancel",release);
    return ()=>{
      window.removeEventListener("keydown",keydown);
      window.removeEventListener("keyup",keyup);
      window.removeEventListener("blur",release);
      canvas.removeEventListener("pointerdown",down);
      canvas.removeEventListener("pointermove",look);
      canvas.removeEventListener("pointerup",up);
      canvas.removeEventListener("pointercancel",release);
      canvas.style.setProperty("touch-action",lastTouchAction);
    };
  },[gl,camera,scene,invalidate,live,keys,pointer]);
}

export default function MuseumNavigation({entered,settled,paused,motion=true,command,mobileInput,wakeRef,onPosition,onArrive}){
  const {gl,camera,scene,invalidate}=useThree();
  const live=useRef({...SPAWN,yaw:0,pitch:.072,incoming:null,entryFinished:false,entered:false,settled:false,paused:false,route:[],phase:0,bob:0,report:0,reported:null});
  const keys=useRef(new Set()),pointer=useRef(null);
  useWalkControls({gl,camera,scene,invalidate},live,keys,pointer);
  useEffect(()=>{
    if(!wakeRef)return;
    wakeRef.current=invalidate;
    return ()=>{if(wakeRef.current===invalidate)wakeRef.current=null;};
  },[wakeRef,invalidate]);
  useEffect(()=>{
    const state=live.current;
    state.entered=entered;state.settled=settled;state.paused=paused;
    if(paused){keys.current.clear();pointer.current=null;}
    invalidate();
  },[entered,settled,paused,motion,invalidate]);
  useEffect(()=>{
    if(!entered||!settled)return;
    live.current.route=command?routeTo(live.current,command).slice(1):[];
    if(live.current.route.length)invalidate();
  },[command,entered,settled,invalidate]);

  useFrame((_,delta)=>{
    const now=performance.now();
    const dt=Math.min(.045,delta);
    const state=live.current;
    let walking=false,arrived=false,continueWalking=false;
    if(entered){
      if(state.incoming===null)state.incoming=now;
      const progress=motion?clamp((now-state.incoming)/ENTRANCE_MS,0,1):1;
      if(!state.entryFinished){
        const forward=ease(progress);
        state.z=SPAWN.z+(ENTRY.z-SPAWN.z)*forward;state.x=ENTRY.x;
        state.pitch=.072-(.087*forward);state.yaw=0;state.entryFinished=progress===1;
      }else if(settled&&!paused){
        const held=keys.current;
        const mobile=mobileInput?.current;
        const shift=held.has("shift");
        const x=clamp(Number(held.has("d")||!shift&&held.has("arrowright"))-Number(held.has("a")||!shift&&held.has("arrowleft"))+(mobile?.x||0),-1,1);
        const z=clamp(Number(held.has("w")||!shift&&held.has("arrowup"))-Number(held.has("s")||!shift&&held.has("arrowdown"))+(mobile?.z||0),-1,1);
        const yaw=Number(held.has("q")||shift&&held.has("arrowleft"))-Number(held.has("e")||shift&&held.has("arrowright"));
        const pitch=Number(shift&&held.has("arrowup"))-Number(shift&&held.has("arrowdown"));
        continueWalking=Boolean(x||z||yaw||pitch);
        if(yaw)state.yaw+=yaw*dt*1.55;
        if(pitch)state.pitch=clamp(state.pitch+pitch*dt*.95,-tiltLimit,tiltLimit);
        let dx=0,dz=0;
        if(x||z){
          state.route=[];
          const norm=Math.max(1,Math.hypot(x,z));
          dx=(x*Math.cos(state.yaw)-z*Math.sin(state.yaw))*pace*dt/norm;
          dz=(-x*Math.sin(state.yaw)-z*Math.cos(state.yaw))*pace*dt/norm;
        }else if(state.route.length){
          const next=state.route[0];
          const vx=next.x-state.x,vz=next.z-state.z;
          const distance=Math.hypot(vx,vz);
          const step=pace*dt*1.12;
          if(distance<=Math.max(step,.025)){
            dx=vx;dz=vz;state.route.shift();arrived=!state.route.length;
          }else{
            dx=vx/distance*step;dz=vz/distance*step;
          }
          if(distance>.05){
            const face=Math.atan2(-vx,-vz);
            state.yaw=motion?state.yaw+angleDelta(face,state.yaw)*Math.min(1,dt*3.9):face;
            state.pitch=motion?state.pitch*(1-dt*3):0;
          }
        }
        if(dx||dz){
          const moved=moveWithWalls(state,dx,dz);
          walking=Math.hypot(state.x-moved.x,state.z-moved.z)>.001;
          state.x=moved.x;state.z=moved.z;
          if(!walking&&state.route.length)state.route=[];
        }
      }
    }
    if(walking)state.phase+=dt*8.8;
    const bob=motion&&walking?Math.sin(state.phase)*.021:0;
    state.bob+=(bob-state.bob)*Math.min(1,dt*12);
    if(!walking&&Math.abs(state.bob)<.00025)state.bob=0;
    const active=entered&&(!state.entryFinished||settled&&!paused&&(continueWalking||state.route.length)||state.bob!==0);
    camera.position.set(state.x,EYE_HEIGHT+state.bob,state.z);
    camera.rotation.set(state.pitch,state.yaw,0,"YXZ");
    if(arrived||!active||now-state.report>125){
      state.report=now;
      const view={x:state.x,z:state.z,yaw:state.yaw,roomId:roomAt(state)?.id??"arrival",walking};
      const previous=state.reported;
      if(!previous||view.x!==previous.x||view.z!==previous.z||view.yaw!==previous.yaw||view.roomId!==previous.roomId||view.walking!==previous.walking){
        state.reported=view;
        onPosition?.(view);
      }
      if(arrived)onArrive?.(view);
    }
    if(active)invalidate();
  });
  return null;
}
