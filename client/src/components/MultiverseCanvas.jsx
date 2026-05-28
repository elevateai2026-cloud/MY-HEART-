import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import SpaceDust from "./SpaceDust";

function SceneController({ activeId, onNodeSelect, data }) {
  const { camera, mouse } = useThree();
  const groupRef = useRef();
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 15));

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Smooth cinematic camera drift based on user cursor
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamPos.current.x + mouse.x * 1.5, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamPos.current.y + mouse.y * 1.5, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamPos.current.z, 0.05);
    camera.lookAt(0, 0, 0);

    // Dynamic rotation of the entire timeline web
    if (groupRef.current && !activeId) {
      groupRef.current.rotation.y = time * 0.02;
      groupRef.current.rotation.x = Math.sin(time * 0.05) * 0.05;
    }
  });

  useEffect(() => {
    if (activeId) {
      // Zoom focus close into the active node structure
      targetCamPos.current.set(0, 0, 6);
    } else {
      // Default wide observational view
      targetCamPos.current.set(0, 0, 15);
    }
  }, [activeId]);

  return (
    <group ref={groupRef}>
      {data.map((node, index) => {
        // Calculate orbital placement coordinates
        const angle = (index / data.length) * Math.PI * 2;
        const radius = 6.5;
        const posX = Math.cos(angle) * radius;
        const posY = Math.sin(angle) * radius * 0.4;
        const posZ = Math.sin(angle) * radius * 0.2;

        return (
          <NodePoint
            key={node.id}
            position={[posX, posY, posZ]}
            node={node}
            isFocused={activeId === node.id}
            onClick={() => onNodeSelect(node.id)}
          />
        );
      })}
    </group>
  );
}

function NodePoint({ position, node, isFocused, onClick }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scale = hovered ? 1.35 : 1.0;
    meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, scale, 0.1));
    
    // Core pulsing glow
    meshRef.current.material.opacity = hovered ? 0.95 : 0.6 + Math.sin(t * 2 + position[0]) * 0.15;
  });

  return (
    <mesh ref={meshRef} position={position} onClick={onClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      <sphereGeometry args={[0.22, 32, 32]} />
      <meshBasicMaterial color={isFocused ? "#baa3ff" : "#5d4fa1"} transparent />
    </mesh>
  );
}

export default function MultiverseCanvas({ activeId, onNodeSelect, data }) {
  return (
    <div className="absolute inset-0 w-full h-full z-0 pointer-events-auto">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <color attach="background" args={["#030107"]} />
        <ambientLight intensity={0.15} />
        <pointLight position={[10, 10, 10]} intensity={0.6} color="#baa3ff" />
        <SpaceDust count={2000} />
        <SceneController activeId={activeId} onNodeSelect={onNodeSelect} data={data} />
      </Canvas>
    </div>
  );
}