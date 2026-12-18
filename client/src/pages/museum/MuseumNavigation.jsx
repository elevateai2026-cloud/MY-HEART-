import {useEffect,useRef,useState} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {Plane,Raycaster,Vector2,Vector3} from "three";
import {followCamera,portraitCamera} from "./museum-camera.js";
import {createGait} from "./museum-gait.js";
import MuseumVisitor from "./MuseumVisitor";
import {EXHIBITS} from "./museum-layout.js";
import {canStand,clearWalkSegment,ENTRANCE_MS,ENTRY,EYE_HEIGHT,moveWithWalls,roomAt,routeTo,SPAWN} from "./museum-navigation.js";

const pace=1.85;
// At narrow aspect ratios a straight-ahead view can show only the space
// between two works. Face the lead piece from the safe room destination.
function viewingAngle(id,position,portrait){
  if(id==="atrium"||id==="arrival")return 0;
  const frame=EXHIBITS.find(e=>e.roomId===id);
  if(!frame)return 0;
  if(portrait){
    const x=frame.axis==="x"?frame.at:frame.along;
    const z=frame.axis==="z"?frame.at:frame.along;
    return Math.atan2(position.x-x,position.z-z);
  }
  return ({origins:Math.PI/2,her:-Math.PI/2,art:-Math.PI/2,places:-Math.PI/2,little:1.34,timeline:.48})[id]??0;
}
function interrupt(state){
  state.route=[];state.aim=null;
  if(state.guided){state.guided=false;state.cancel?.();}
}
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
      const rate=event.pointerType==="touch"?Math.min(.005,2.1/canvas.clientWidth):.0031;
      interrupt(live.current);
      live.current.yaw-=(event.clientX-anchor.x)*rate;
      live.current.pitch=clamp(live.current.pitch+(event.clientY-anchor.y)*rate,-tiltLimit,tiltLimit);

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
      raycaster.far=35;
      const meshes=[];
      scene.traverseVisible(o=>{
        if(!o.isMesh)return;
        for(let n=o;n;n=n.parent)if(n.userData.museumVisitor)return;
        meshes.push(o);
      });
      const nearest=raycaster.intersectObjects(meshes,false).find(({object})=>!object.material?.transparent||object.parent.userData.museumExhibit);
      const selected=nearest?.object.parent.userData.museumExhibit;
      if(selected){
        interrupt(live.current);
        live.current.inspect(selected);
        return;
      }
      if(!raycaster.ray.intersectPlane(ground,hit))return;
      const location={x:hit.x,z:hit.z};
      const state=live.current;
      if(!canStand(location)||!clearWalkSegment(state,location))return;
      if(nearest&&nearest.distance<raycaster.ray.origin.distanceTo(hit)-.15)return;
      interrupt(state);state.route=routeTo(state,location).slice(1);invalidate();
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

export default function MuseumNavigation({entered,settled,paused,finaleActive=false,motion=true,command,mobileInput,wakeRef,onPosition,onArrive,onInterrupt,onExhibit,onEntered,cameraView="first",onFootstep}){
  const {gl,camera,scene,invalidate}=useThree();
  const live=useRef({...SPAWN,yaw:0,pitch:.174,incoming:null,entryFinished:false,entered:false,settled:false,paused:false,route:[],vx:0,vz:0,speed:0,report:0,reported:null});
  const keys=useRef(new Set()),pointer=useRef(null);
  const body=useRef(null),legLeft=useRef(null),legRight=useRef(null),gaitPose=useRef(null);
  const [advanceGait]=useState(createGait);
  useEffect(()=>{invalidate();},[cameraView,invalidate]);
  useWalkControls({gl,camera,scene,invalidate},live,keys,pointer);
  useEffect(()=>{
    if(!wakeRef)return;
    wakeRef.current=invalidate;
    return ()=>{if(wakeRef.current===invalidate)wakeRef.current=null;};
  },[wakeRef,invalidate]);
  useEffect(()=>{
    const state=live.current;
    state.cancel=onInterrupt;state.inspect=onExhibit;state.entered=entered;state.settled=settled;state.paused=paused;
    if(paused){state.vx=state.vz=0;keys.current.clear();pointer.current=null;}
    invalidate();
  },[entered,settled,paused,motion,invalidate,onInterrupt,onExhibit]);
  useEffect(()=>{
    if(!entered||!settled)return;
    live.current.guided=Boolean(command);
    live.current.aim=null;live.current.speed=0;
    const state=live.current;
    const start=state.entryFinished?state:ENTRY;
    const via=command?.viaEntry?routeTo(start,{...ENTRY,wall:true}).slice(1):[];
    state.route=command?[...via,...routeTo(via.at(-1)??start,command).slice(1)]:[];
    state.glide=command?.wall&&state.wall===command.wall&&!via.length;
    state.wall=command?.wall;
    if(command&&!live.current.route.length){live.current.guided=false;onInterrupt();}
    invalidate();
  },[command,entered,settled,invalidate,onInterrupt]);

  useFrame((_,delta)=>{
    if(finaleActive)return;
    const now=performance.now();
    const dt=Math.min(.077,delta);
    const state=live.current;
    let walking=false,arrived=false,continueWalking=false,distanceWalked=0;
    if(entered){
      if(state.incoming===null)state.incoming=now;
      const progress=motion&&!settled?clamp((now-state.incoming)/ENTRANCE_MS,0,1):1;
      if(!state.entryFinished){
        const forward=ease(progress);
        state.z=SPAWN.z+(ENTRY.z-SPAWN.z)*forward;state.x=ENTRY.x;
        state.pitch=.174-.069*forward+.045*Math.sin(Math.PI*forward);
        state.yaw=0;state.entryFinished=progress===1;
        if(state.entryFinished&&!settled)onEntered();
      }else if(settled&&!paused){
        const held=keys.current;
        const mobile=mobileInput?.current;
        const shift=held.has("shift");
        const x=clamp(Number(held.has("d")||!shift&&held.has("arrowright"))-Number(held.has("a")||!shift&&held.has("arrowleft"))+(mobile?.x||0),-1,1);
        const z=clamp(Number(held.has("w")||!shift&&held.has("arrowup"))-Number(held.has("s")||!shift&&held.has("arrowdown"))+(mobile?.z||0),-1,1);
        const yaw=Number(held.has("q")||shift&&held.has("arrowleft"))-Number(held.has("e")||shift&&held.has("arrowright"));
        const pitch=Number(shift&&held.has("arrowup"))-Number(shift&&held.has("arrowdown"));
        continueWalking=Boolean(x||z||yaw||pitch);
        if(continueWalking)interrupt(state);
        if(yaw)state.yaw+=yaw*dt*1.41;
        if(pitch)state.pitch=clamp(state.pitch+pitch*dt*.95,-tiltLimit,tiltLimit);
        let dx=0,dz=0;
        const damping=motion?1-Math.exp(-dt*14):1;
        const norm=Math.max(1,Math.hypot(x,z));
        state.vx+=((x*Math.cos(state.yaw)-z*Math.sin(state.yaw))*pace/norm-state.vx)*damping;
        state.vz+=((-x*Math.sin(state.yaw)-z*Math.cos(state.yaw))*pace/norm-state.vz)*damping;
        if(state.route.length){
          state.vx=state.vz=0;
          if(command?.instant){
            const goal=state.route.at(-1);
            state.x=goal.x;state.z=goal.z;
            state.route=[];
            state.guided=Boolean(command.wall);
            state.yaw=command.targetYaw??viewingAngle(command.roomId,goal,camera.aspect<.85);
            state.pitch=command.targetPitch??.09;
            arrived=true;
          }else{
            const next=state.route[0],last=state.route.length===1;
            const vx=next.x-state.x,vz=next.z-state.z;
            const distance=Math.hypot(vx,vz);
            const speed=Math.min(2.36,last?Math.sqrt(6.4*distance):2.36);
            state.speed=motion?Math.min(speed,state.speed+5.3*dt):speed;
            const step=state.speed*dt;
            if(distance<=Math.max(step,.014)){
              dx=vx;dz=vz;state.route.shift();
              if(last&&state.guided){
                state.aim=command?.targetYaw??viewingAngle(command?.roomId,next,camera.aspect<.85);
                state.aimPitch=command?.targetPitch??.09;
              }
            }else{dx=vx/distance*step;dz=vz/distance*step;}
            if(distance>.08){
              // Stay turned to a run of prints. On a new wall, ease into the
              // composition before the last step instead of pivoting in place.
              const face=Math.atan2(-vx,-vz);
              const turn=command?.wall&&state.guided?(state.glide?1:last?ease(clamp(1-distance/4.5,0,1)):0):0;
              const heading=turn===0?face:face+angleDelta(command.targetYaw,face)*turn;
              const f=motion?1-Math.exp(-dt*4.4):1;
              state.yaw+=angleDelta(heading,state.yaw)*f;
              state.pitch+=((command?.targetPitch??0)*turn-state.pitch)*f;
            }
          }
        }else if(Math.hypot(state.vx,state.vz)>.016){
          dx=state.vx*dt;dz=state.vz*dt;continueWalking=true;
        }else if(state.aim!=null){
          const turn=angleDelta(state.aim,state.yaw);
          const f=motion?1-Math.exp(-dt*4):1;
          const look=state.aimPitch??.09;
          state.yaw+=turn*f;state.pitch+=(look-state.pitch)*f;
          if(!motion||Math.abs(turn)+Math.abs(look-state.pitch)<.003){
            state.yaw=state.aim;state.pitch=look;state.aim=null;
            state.guided=Boolean(command?.wall);arrived=true;
          }
        }
        if(dx||dz){
          const moved=moveWithWalls(state,dx,dz);
          distanceWalked=Math.hypot(state.x-moved.x,state.z-moved.z);
          walking=distanceWalked>.001;
          state.x=moved.x;state.z=moved.z;
          if(!walking&&state.route.length&&Math.hypot(dx,dz)>.002)interrupt(state);
        }
      }
    }
    const active=entered&&(!state.entryFinished||settled&&!paused&&(continueWalking||state.route.length||state.aim!=null));
    const gait=advanceGait(walking?distanceWalked:0,dt,motion);
    gaitPose.current=gait;
    if(gait.foot)onFootstep?.(gait.foot,gait.strength);
    // The planned lens is at eye level. Preserve the user's free-walk
    // camera preference without letting a shoulder obscure a plaque.
    const follow=cameraView!=="first"&&entered&&settled&&!command?.wall?
      (cameraView==="front"?portraitCamera(state)??followCamera(state):followCamera(state)):null;
    if(body.current){
      body.current.visible=Boolean(follow);
      body.current.position.set(state.x,0,state.z);
      body.current.rotation.y=state.yaw;
      legLeft.current.rotation.x=gait.left;legRight.current.rotation.x=gait.right;
    }
    if(follow){
      camera.position.set(follow.x,follow.y,follow.z);
      camera.lookAt(follow.look.x,follow.look.y,follow.look.z);
    }else{
      camera.position.set(state.x,EYE_HEIGHT,state.z);
      camera.rotation.set(state.pitch,state.yaw,0,"YXZ");
    }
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
    if(active||state.wasActive||(body.current?.visible&&gait.weight>0))invalidate();
    state.wasActive=Boolean(active);
  },-2);
  return cameraView!=="first"?<MuseumVisitor body={body} legLeft={legLeft} legRight={legRight} gaitPose={gaitPose}/>:null;
}
