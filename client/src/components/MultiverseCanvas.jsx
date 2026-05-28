import { Canvas, useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";
import SpaceDust from "./SpaceDust";

function Timeline({
  timeline,
  position,
  activeId,
  setActiveId,
}) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.z =
        Math.sin(t * 0.2 + position[0]) * 0.03;
    }
  });

  return (
    <group position={position} ref={groupRef}>
      {/* Main Universe Core */}
      <mesh
        onClick={() => setActiveId(timeline.id)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.7, 64, 64]} />

        <meshBasicMaterial
          color={timeline.color}
          transparent
          opacity={hovered ? 1 : 0.75}
        />
      </mesh>

      {/* Glow Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.02, 16, 100]} />
        <meshBasicMaterial
          color={timeline.color}
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* Title */}
      <Text
        position={[0, -1.5, 0]}
        fontSize={0.25}
        color="white"
        anchorX="center"
      >
        {timeline.title}
      </Text>

      {/* Event Nodes */}
      {timeline.events.map((event, idx) => {
        const x = (idx - 1.5) * 1.5;

        return (
          <group key={idx} position={[x, -3, 0]}>
            <mesh>
              <sphereGeometry args={[0.16, 32, 32]} />

              <meshBasicMaterial
                color={timeline.color}
                transparent
                opacity={0.8}
              />
            </mesh>

            {/* Connection Beam */}
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 3]} />

              <meshBasicMaterial
                color={timeline.color}
                transparent
                opacity={0.3}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function MultiverseCanvas({
  activeId,
  onNodeSelect,
  data,
}) {
  const timelines = Object.values(data);

  return (
    <div className="absolute inset-0">
      <Canvas camera={{ position: [0, 0, 12], fov: 50 }}>
        <color attach="background" args={["#030107"]} />

        <ambientLight intensity={0.4} />

        <pointLight
          position={[0, 0, 10]}
          intensity={2}
          color="#ffffff"
        />

        <SpaceDust count={2500} />

        <Timeline
          timeline={timelines[0]}
          position={[-5, 0, 0]}
          activeId={activeId}
          setActiveId={onNodeSelect}
        />

        <Timeline
          timeline={timelines[1]}
          position={[0, 2, 0]}
          activeId={activeId}
          setActiveId={onNodeSelect}
        />

        <Timeline
          timeline={timelines[2]}
          position={[5, 0, 0]}
          activeId={activeId}
          setActiveId={onNodeSelect}
        />
      </Canvas>
    </div>
  );
}