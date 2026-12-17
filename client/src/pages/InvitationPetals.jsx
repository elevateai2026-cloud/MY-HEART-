import {useId} from "react";
import "./InvitationPetals.css";

const outline="M46 86C38 78 27 72 17 61 6 48 5 31 14 20 22 10 34 10 44 14 52 8 63 7 74 12 85 17 89 26 88 37 88 54 72 72 53 85 50 88 48 88 46 86Z";
const veins=[
  "M49 84Q32 59 17 33","M50 84Q37 51 30 23",
  "M50 84Q44 49 43 21","M51 85Q50 49 55 16",
  "M52 83Q60 49 66 20","M53 83Q67 58 78 27",
  "M52 82Q73 65 83 43","M48 82Q23 64 14 47",
];
const palettes=[
  ["#ffc1cd","#e46b89","#a71b47","#421023","#ff9eb4"],
  ["#ffdacc","#ea9caa","#b74c71","#54192f","#ffd0c7"],
  ["#ee7d96","#c03962","#83143a","#330819","#ed7790"],
];
// Keep the biggest flakes toward the edges so the title and wax seal stay clear.
const lanes=[4,15,24,10,33,49,58,67,76,87,96,91,5,20,71,84,95,1];
const near=new Set([0,3,9,10,12,17]);

export default function InvitationPetals({exiting}){
  const id=useId();
  return <div className="rose-invitation-petals" data-rose-entrance-petals data-exiting={exiting} aria-hidden="true">
    <svg width="0" height="0" className="rose-petal-defs" focusable="false">
      <defs>
        {palettes.map(([tip,middle,lower,root,rim],i)=><symbol id={id+"shape"+i} viewBox="0 0 96 96" key={i}>
          <defs>
            <radialGradient id={id+"light"+i} cx="36%" cy="16%" r="88%">
              <stop stopColor={tip}/><stop offset=".33" stopColor={middle}/>
              <stop offset=".71" stopColor={lower}/><stop offset="1" stopColor={root}/>
            </radialGradient>
            <linearGradient id={id+"fold"+i} x1="0" y1="0" x2=".9" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor={rim}/><stop offset=".53" stopColor={lower}/><stop offset="1" stopColor={root}/>
            </linearGradient>
            <linearGradient id={id+"vein"+i} x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stopColor={tip} stopOpacity=".2"/><stop offset="1" stopColor={root} stopOpacity=".72"/>
            </linearGradient>
          </defs>
          <path d={outline} fill={"url(#"+id+"light"+i+")"} stroke={root} strokeOpacity=".38" strokeWidth=".8"/>
          <path d="M10 34C17 40 22 38 28 33 34 27 38 22 44 22 55 24 60 31 72 29 78 27 83 23 85 20 81 12 71 8 63 9 54 9 48 11 44 14 33 10 23 12 16 18 12 23 10 29 10 34Z" fill={"url(#"+id+"fold"+i+")"} opacity=".71"/>
          <path d="M13 23C22 13 33 13 43 17 52 11 63 9 74 14 79 16 83 19 85 24" fill="none" stroke={rim} strokeWidth="1.45" strokeOpacity=".78" strokeLinecap="round"/>
          <g fill="none" stroke={"url(#"+id+"vein"+i+")"} strokeWidth=".68" strokeLinecap="round">{veins.map(d=><path d={d} key={d}/>)}</g>
          <path d="M28 29C22 43 29 57 39 68" fill="none" stroke={tip} strokeOpacity=".37" strokeWidth="1.05" strokeLinecap="round"/>
          <path d="M51 85C66 74 84 53 87 39" fill="none" stroke={root} strokeOpacity=".53" strokeWidth="1.3"/>
        </symbol>)}
      </defs>
    </svg>
    {lanes.map((left,i)=>{
      const foreground=near.has(i), depth=foreground?"near":i%3===2?"far":"mid";
      const seconds=foreground?13+i%6:16+i%8;
      const phase=((i*37+28)%99)/100;
      return <span className="rose-entrance-petal" data-depth={depth} key={i} style={{
        "--lane":left+"%", "--flight":seconds+"s", "--phase":-seconds*phase+"s",
        "--size":(foreground?36+i%5*4:depth==="far"?13+i%4*2:23+i%5*2)+"px",
        "--drift":((i%2?1:-1)*(22+i%7*13))+"px",
        "--tilt":(-28+i%9*9)+"deg", "--spin":(i%2?170:-150)+"deg",
        "--flutter":(4+i%5*.55)+"s",
      }}><svg viewBox="0 0 96 96" focusable="false"><use href={"#"+id+"shape"+i%palettes.length}/></svg></span>;
    })}
  </div>;
}
