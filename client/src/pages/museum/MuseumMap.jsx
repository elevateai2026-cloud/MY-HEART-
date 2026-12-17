import {Compass,LocateFixed,Minus,Plus,RotateCcw,RotateCw} from "lucide-react";
import {useRef,useState} from "react";
import {ALL_ROOMS,ROOMS,WALLS,OBSTACLES,centerOf} from "./museum-layout";

const points=vertices=>vertices.map(p=>p.join(",")).join(" ");
const wallEnds=s=>s.axis==="z"?[[s.from,s.at],[s.to,s.at]]:[[s.at,s.from],[s.at,s.to]];
const pin=e=>e.axis==="x"?[e.at+e.side*.56,e.along]:[e.along,e.at+e.side*.56];
const corners=({x0,x1,z0,z1})=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const number=i=>String(i).padStart(2,"0");
const initial=.53;

function Details({position,route=[],project,compact,prints=[]}){
  if(!position)return null;
  const [x,y]=project(position.x,position.z,.5),yaw=position.yaw??0;
  const [u,v]=project(position.x-Math.sin(yaw),position.z-Math.cos(yaw),.5);
  const theta=Math.atan2(u-x,y-v)*180/Math.PI;
  return <g pointerEvents="none">
    {!compact&&prints.map(e=>{
      const [x,y]=project(...pin(e),.38);
      return <circle key={e.id} cx={x} cy={y} r=".21" fill="#ffe1a6" stroke="#382d1c" strokeWidth=".045"/>;
    })}
    {route.length>1&&<polyline points={points(route.map(p=>project(p.x,p.z,.35)))} stroke="#ffcd81" strokeWidth=".45" strokeDasharray="1.25 .75" fill="none"/>}
    <g transform={`translate(${x} ${y}) rotate(${theta})`}>
      <circle r="1.9" fill="#211e1c" stroke="#ffe2b0" strokeWidth=".21"/>
      <path d="M0 -1.45 1.04 1.08 0 .65 -1.04 1.08Z" fill="#ffe1a1"/>
    </g>
  </g>;
}

const straight=(x,z)=>[x,z];
export function MapDrawing({position,route,target,onChoose,compact=false,prints=[]}){
  return <svg className="museum-floorplan" viewBox="-42 -46 73 81" aria-hidden="true">
    {ALL_ROOMS.map((room,index)=>{
      const c=centerOf(room),here=position?.roomId===room.id;
      return <g key={room.id} className="museum-map-room" onClick={index&&onChoose?()=>onChoose(room.id):undefined}>
        <rect x={room.x0} y={room.z0} width={room.x1-room.x0} height={room.z1-room.z0}
          fill={room.palette} fillOpacity={here?".62":room.id===target?".43":".20"} stroke={here?"#ffe6ae":"#c7a675"} strokeOpacity={here?".8":".33"} strokeWidth=".19"/>
        <text x={c.x} y={c.z+(compact?.6:1.5)} fill={here?"#fff2cc":"#ecd6bc"} fontSize={compact?2.8:2.1} textAnchor="middle">{index?number(index):"Entry"}</text>
      </g>;
    })}
    <g pointerEvents="none">
      {!compact&&OBSTACLES.map((o,i)=><polygon key={i} points={points(corners(o))} fill="#d7b98a" fillOpacity=".21"/>)}
      {WALLS.map((s,i)=><polyline key={i} points={points(wallEnds(s))} stroke="#d6bc97" strokeWidth={compact?.57:.38} strokeLinecap="square"/>)}
      {!compact&&ROOMS.map(room=>{
        const {x,z}=centerOf(room);
        return <text key={room.id} x={x} y={z-1.6} textAnchor="middle" fill="#fff0cf" fontSize="1.32" paintOrder="stroke" stroke="#1b241f" strokeWidth=".2">{room.short}</text>;
      })}
    </g>
    <Details {...{position,route,compact,prints}} project={straight}/>
    <path d="M27 -35v-6m-1.4 2 1.4-2 1.4 2" stroke="#d5b784" strokeWidth=".25" fill="none"/>
    <text x="27" y="-42" fill="#d5b784" fontSize="1.55" textAnchor="middle">N</text>
  </svg>;
}

// Orthographic cutaway. Depth-sort the short masonry sections and furniture
// after projecting them, without another GPU context or any exhibit textures.
function Dollhouse({position,target,onChoose,route,prints}){
  const [angle,setAngle]=useState(initial),[zoom,setZoom]=useState(1);
  const drag=useRef(null),moved=useRef(false);
  const cc=Math.cos(angle),ss=Math.sin(angle);
  const project=(x,z,y=0)=>[48+((x+7)*cc-(z+5)*ss)*zoom,40+(((x+7)*ss+(z+5)*cc)*.64-y*.82)*zoom];
  const parts=[];
  function block(rect,h,colour,key){
    const foot=corners(rect),top=foot.map(([x,z])=>project(x,z,h)),base=foot.map(([x,z])=>project(x,z));
    const {x,z}=centerOf(rect);
    parts.push({depth:project(x,z)[1],group:<g key={key}>
      {base.map(([x,y],j)=>{
        const n=(j+1)%4;
        return base[n][0]<x?<polygon key={j} points={points([[x,y],base[n],top[n],top[j]])} fill={j%2?"#a48b5d":"#776248"}/>:null;
      })}
      <polygon points={points(top)} fill={colour} stroke="#302719" strokeWidth=".10"/>
    </g>});
  }
  for(const [i,s] of WALLS.entries()){
    const [[x,z],[X,Z]]=wallEnds(s);
    block({x0:x-.16,x1:X+.16,z0:z-.16,z1:Z+.16},s.height*.30,"#e9c995","w"+i);
  }
  for(const [i,o] of OBSTACLES.entries()){
    const high=o.roomId==="atrium"&&!o.guide;
    block(o,high?3:o.roomId==="arrival"?.12:o.guide?1.18:.59,high?"#f9ebda":"#bf9263","f"+i);
  }
  function start(e){moved.current=false;drag.current={x:e.clientX,angle};}
  function spin(e){
    const from=drag.current;
    if(!from||Math.abs(e.clientX-from.x)<4&&!moved.current)return;
    moved.current=true;
    e.currentTarget.setPointerCapture(e.pointerId);setAngle(from.angle+(e.clientX-from.x)*.012);
  }
  return <>
    <svg className="museum-dollhouse" viewBox="0 0 96 78" aria-label="Rotatable architectural dollhouse"
      onPointerDown={start} onPointerMove={spin} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
      {ALL_ROOMS.map(room=><polygon key={room.id} className="museum-map-room"
        onClick={()=>{if(!moved.current&&room.id!=="arrival")onChoose(room.id);}}
        points={points(corners(room).map(([x,z])=>project(x,z)))}
        fill={room.palette} fillOpacity={room.id===target||room.id===position.roomId?.86:.4}
        stroke="#dfc6a1" strokeWidth=".18"/>)}
      <g pointerEvents="none">
        {parts.sort((a,b)=>a.depth-b.depth).map(p=>p.group)}
        {ROOMS.map((r,i)=>{
          const c=centerOf(r),[x,y]=project(c.x,c.z,.8);
          return <text key={r.id} x={x} y={y} textAnchor="middle" fontSize="2.9" fill="#fff2d3" stroke="#33251a" strokeWidth=".53" paintOrder="stroke">{number(i+1)}</text>;
        })}
      </g>
      <Details {...{position,route,project,prints}}/>
    </svg>
    <div className="museum-map-tools" aria-label="Dollhouse controls">
      <button type="button" aria-label="Rotate left" onClick={()=>setAngle(a=>a-.31)}><RotateCcw size={15}/></button>
      <button type="button" aria-label="Rotate right" onClick={()=>setAngle(a=>a+.31)}><RotateCw size={15}/></button>
      <button type="button" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.65,z-.12))}><Minus size={17}/></button>
      <button type="button" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.6,z+.12))}><Plus size={17}/></button>
      <button type="button" aria-label="Reset map view" onClick={()=>{setAngle(initial);setZoom(1);}}>Reset</button>
    </div>
  </>;
}
export default function MuseumMap({position,route,target,onChoose,fallback,prints=[]}){
  const [mode,setMode]=useState("plan");
  return <div className="museum-map-grid">
    <div className="museum-map-view">
      <div className="museum-map-masthead"><span>MONIVERSE · VISITOR MAP</span><strong>The Galleries</strong><small>{ROOMS.length} rooms · {prints.length} photographs</small></div>
      <div className="museum-toggles" aria-label="Map view">
        <button type="button" aria-pressed={mode==="plan"} onClick={()=>setMode("plan")}><Compass size={15}/> Floor plan</button>
        <button type="button" aria-pressed={mode==="dollhouse"} onClick={()=>setMode("dollhouse")}>Dollhouse</button>
      </div>
      {mode==="plan"?<MapDrawing position={position} route={route} target={target} onChoose={onChoose} prints={prints}/>:<Dollhouse position={position} route={route} target={target} onChoose={onChoose} prints={prints}/>}
      <span className="museum-map-legend"><LocateFixed size={14}/> {fallback?"Select a gallery to read its description.":"Gold dots mark photos. Select a gallery to walk there."}</span>
    </div>
    <div className="museum-map-index">
      {ROOMS.map((room,i)=><button key={room.id} type="button" aria-pressed={room.id===target} onClick={()=>onChoose(room.id)}>
        <span>{String(i+1).padStart(2,"0")}</span><strong>{room.name}</strong><span title="Photographs">{prints.filter(e=>e.roomId===room.id).length} photos</span>{position?.roomId===room.id&&<em>Here</em>}
      </button>)}
    </div>
  </div>;
}
