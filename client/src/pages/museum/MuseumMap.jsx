import {Compass,LocateFixed,Minus,Plus,RotateCcw} from "lucide-react";
import {useId,useState} from "react";
import {ALL_ROOMS,DOORS,ROOMS,centerOf} from "./museum-layout";

const large="-44 -46 74 83";
const tiny="-44 -49 73 79";
const pathPoints=points=>points.map(p=>`${p.x},${p.z}`).join(" ");

export function MapDrawing({position,route=[],target,onChoose,compact=false}){
  const grid=useId();
  return <svg className="museum-floorplan" viewBox={compact?tiny:large} aria-hidden="true">
    <defs><pattern id={grid} width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3V0h3" fill="none" stroke="#b79d6a" strokeOpacity=".13" strokeWidth=".10"/></pattern></defs>
    <rect x="-45" y="-49" width="79" height="89" fill={`url(#${grid})`}/>
    {ALL_ROOMS.map((room,index)=>{
      const c=centerOf(room),here=position?.roomId===room.id;
      return <g key={room.id} className={onChoose&&room.id!=="arrival"?"museum-map-room":undefined} onClick={onChoose&&room.id!=="arrival"?()=>onChoose(room.id):undefined}>
        <rect x={room.x0+.3} y={room.z0+.3} width={room.x1-room.x0-.6} height={room.z1-room.z0-.6} rx=".3"
          fill={room.palette} fillOpacity={here?".24":room.id===target?".21":".09"}
          stroke={here?"#f4d5a1":room.palette} strokeOpacity={here?"1":".63"} strokeWidth={here?".37":".18"}/>
        <text x={c.x} y={c.z+.55} fill={here?"#fff2cc":"#d7baa0"} fontSize={compact?"2":"1.75"} textAnchor="middle">{index?String(index).padStart(2,"0"):"✧"}</text>
      </g>;
    })}
    {DOORS.map(d=>d.axis==="z"?<line key={d.b} x1={d.from} x2={d.to} y1={d.at} y2={d.at} stroke="#d7b98a" strokeWidth=".34"/>:
      <line key={d.b} x1={d.at} x2={d.at} y1={d.from} y2={d.to} stroke="#d7b98a" strokeWidth=".34"/>)}
    {route.length>1&&<polyline points={pathPoints(route)} stroke="#efbd82" strokeWidth=".44" strokeDasharray="1.1 .82" strokeLinecap="round" strokeLinejoin="round" fill="none"/>}
    {position&&<g transform={`translate(${position.x} ${position.z}) rotate(${-(position.yaw??0)*180/Math.PI})`}>
      <circle r="1.8" fill="#ffc994" fillOpacity=".14"/>
      <path d="M0 -1.7 1.2 1.33 0 .86 -1.2 1.33Z" fill="#fbd7a5" stroke="#261a15" strokeWidth=".21"/>
    </g>}
    <path d="M24 -36v-6m-1.4 2 1.4-2 1.4 2" stroke="#d5b784" strokeWidth=".25" fill="none"/><text x="24" y="-43" fill="#d5b784" fontSize="1.55" textAnchor="middle">N</text>
  </svg>;
}

function Dollhouse({position,target,onChoose}){
  const [angle,setAngle]=useState(.58),[zoom,setZoom]=useState(1);
  const rotate=n=>setAngle(a=>a+n);
  const project=(x,y,z)=>{
    const cc=Math.cos(angle),ss=Math.sin(angle),a=x+7,b=z+7;
    return [48+(a*cc-b*ss)*zoom,45+((a*ss+b*cc)*.56-y*.86)*zoom];
  };
  const poly=points=>points.map(p=>p.join(",")).join(" ");
  const surfaces=ROOMS.flatMap(room=>{
    const {x0,x1,z0,z1,height}=room;
    const h=height*.52;
    const r=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
    const center=centerOf(room);
    return [
      {room,id:room.id+"floor",shade:room.palette,opacity:.22,polygon:r.map(([x,z])=>project(x,0,z)),depth:project(center.x,0,center.z)[1]-.03,roof:true},
      ...r.map(([x,z],idx)=>{
        const [a,b]=r[(idx+1)%4],cornerA=project(x,0,z),cornerB=project(a,0,b);
        return {room,id:room.id+idx,shade:room.palette,opacity:.24,polygon:[cornerA,cornerB,project(a,h,b),project(x,h,z)],depth:(cornerA[1]+cornerB[1])/2};
      }),
    ];
  }).sort((a,b)=>a.depth-b.depth);
  const pos=position&&project(position.x,1.2,position.z);
  return <>
    <svg className="museum-dollhouse" viewBox="0 0 96 88" aria-label="Rotatable architectural dollhouse">
      {surfaces.map(s=><polygon key={s.id} className="museum-map-room" onClick={()=>onChoose(s.room.id)} points={poly(s.polygon)}
        fill={s.shade} fillOpacity={s.room.id===target?.id?".36":s.opacity} stroke={s.shade} strokeOpacity=".65" strokeWidth=".27"/>)}
      {pos&&<circle cx={pos[0]} cy={pos[1]} r="1.1" fill="#ffdb9f" stroke="#1a1412" strokeWidth=".24"/>}
    </svg>
    <div className="museum-map-tools" aria-label="Dollhouse controls">
      <button type="button" aria-label="Rotate left" onClick={()=>rotate(-Math.PI/10)}>↶</button>
      <button type="button" aria-label="Rotate right" onClick={()=>rotate(Math.PI/10)}>↷</button>
      <button type="button" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.65,z-.1))}><Minus size={17}/></button>
      <button type="button" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.35,z+.1))}><Plus size={17}/></button>
      <button type="button" aria-label="Reset map view" onClick={()=>{setAngle(.58);setZoom(1);}}><RotateCcw size={15}/></button>
    </div>
  </>;
}
export default function MuseumMap({position,route,target,onChoose,fallback}){
  const [mode,setMode]=useState("plan");
  return <div className="museum-map-grid">
    <div className="museum-map-view">
      <div className="museum-toggles" aria-label="Map view">
        <button type="button" aria-pressed={mode==="plan"} onClick={()=>setMode("plan")}><Compass size={15}/> Floor plan</button>
        <button type="button" aria-pressed={mode==="dollhouse"} onClick={()=>setMode("dollhouse")}>Dollhouse</button>
      </div>
      {mode==="plan"?<MapDrawing position={position} route={route} target={target} onChoose={onChoose}/>:<Dollhouse position={position} target={{id:target}} onChoose={onChoose}/>}
      <span className="museum-map-legend"><LocateFixed size={14}/> {fallback?"Select a gallery to read its description.":"Select a gallery and follow the lit route."}</span>
    </div>
    <div className="museum-map-index">
      {ROOMS.map((room,i)=><button key={room.id} type="button" aria-pressed={room.id===target} onClick={()=>onChoose(room.id)}>
        <span>{String(i+1).padStart(2,"0")}</span><strong>{room.name}</strong>{position?.roomId===room.id&&<em>Here</em>}
      </button>)}
    </div>
  </div>;
}
