import {useId} from "react";

const petals=Array.from({length:22},(_,i)=>{
  const angle=i*2.39996+.51,r=.64+(i%7)*.055;
  const x=Math.cos(angle)*r*430,y=Math.sin(angle)*r*245;
  return {x,y,bend:angle*57.296,scale:.58+(i%5)*.15,delay:(i%8)*28};
});

export default function LetterRefoldArt({coverSrc,pose}){
  const uid=useId();
  const silk=uid+"-silk", vein=uid+"-vein";
  return <div className="rose-refold-film" aria-hidden="true" style={pose}>
    <div className="rose-refold-light"/>
    <svg className="rose-refold-petals" viewBox="-420 -245 840 490" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={silk} x1="20%" y1="10%" x2="74%" y2="91%">
          <stop stopColor="#ffd5bd"/><stop offset=".23" stopColor="#ee8e8e"/>
          <stop offset=".62" stopColor="#ae334f"/><stop offset="1" stopColor="#5e142d"/>
        </linearGradient>
        <linearGradient id={vein}><stop stopColor="#ffe0b7"/><stop offset="1" stopColor="#bb4b60" stopOpacity=".1"/></linearGradient>
      </defs>
      {petals.map(({x,y,bend,scale,delay},i)=><g key={i} className={"rose-refold-petal"+(i>=12?" rose-refold-petal-extra":"")} style={{
        "--drift-x":x+"px","--drift-y":y+"px","--arc-x":(-y*.73+x*.13)+"px","--arc-y":(x*.43+y*.18)+"px",
        "--petal-angle":bend+"deg","--petal-scale":scale,"--petal-delay":delay+"ms",
      }}>
        <path d="M0 16C-4 10-18 6-17-6c0-6 5-9 9-8 3-5 11-5 16.5 0C16-15 20-9 18-3 15 8 6 12 0 16Z" fill={`url(#${silk})`}/>
        <path d="M0 14C1 5 1-6-8-14M1 9C6 1 10-7 13-12M-1 9C-6 5-10-2-14-6" fill="none" stroke={`url(#${vein})`} strokeWidth=".75"/>
      </g>)}
    </svg>
    {pose&&<div className="rose-refold-cover" style={{"--keepsake-mask":`url("${coverSrc}")`}}>
      <img src={coverSrc} alt="" fetchPriority="low" />
      <svg className="rose-refold-engraving" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 84C48 74 47 66 50 54M48 75C44 68 37 64 31 65 33 72 42 76 48 75ZM50 67C54 60 60 57 68 57 65 64 58 68 50 67ZM50 54C25 57 17 36 27 25 29 17 39 15 46 17 51 12 62 14 66 22 78 22 80 38 72 46 65 54 55 56 50 54ZM26 29C33 30 33 48 49 50 57 51 67 45 68 36 68 28 61 24 54 24 43 23 35 32 39 39 43 46 56 47 60 40 64 33 55 28 49 31 44 34 47 40 53 38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" pathLength="100"/>
      </svg>
      <span className="rose-refold-glint"/>
    </div>}
  </div>;
}
