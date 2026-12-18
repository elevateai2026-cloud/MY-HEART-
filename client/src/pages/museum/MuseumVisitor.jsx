const coat="#372940",edge="#615068",scarf="#ab5271",skin="#b8846a";
export default function MuseumVisitor({body,legLeft,legRight}){
  return <group ref={body} visible={false} userData={{museumVisitor:true}}>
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
    <mesh position={[0,.011,0]} rotation={[-Math.PI/2,0,0]} scale={[1,.69,1]}><circleGeometry args={[.38,20]}/><meshBasicMaterial color="#151019" transparent opacity={.22} depthWrite={false}/></mesh>
  </group>;
}
