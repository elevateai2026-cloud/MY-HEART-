import {printCenter} from "./wall-tour.js";
import {useEffect,useMemo} from "react";
import {useThree} from "@react-three/fiber";
import {mountTexture} from "./wall-print-material";

export function WallPrint({piece,photo,near}){
  const invalidate=useThree(s=>s.invalidate);
  const label=useMemo(()=>near?mountTexture(piece):null,[near,piece]);
  useEffect(()=>()=>label?.dispose(),[label]);
  useEffect(()=>invalidate(),[photo,label,invalidate]);
  const {x,z}=piece.mount;
  const rotation=piece.axis==="x"?piece.side*Math.PI/2:piece.side===1?0:Math.PI;
  return <group position={[x,printCenter(piece),z]} rotation={[0,rotation,0]} userData={{museumExhibit:piece}} name={`Museum print: ${piece.title}`}>
    <mesh>
      <planeGeometry args={[piece.width,piece.height]}/>
      <meshBasicMaterial key={photo?"print":label?"label":"empty"} toneMapped={false} map={photo?.texture??label} color={photo||label?"#ffffff":"#a68856"}/>
    </mesh>
  </group>;
}
