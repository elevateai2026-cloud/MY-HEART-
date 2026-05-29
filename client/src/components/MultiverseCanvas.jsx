import { Canvas, useFrame } from "@react-three/fiber";
import { Text, OrbitControls } from "@react-three/drei";
import { useRef, useState, useMemo } from "react";
import * as THREE from "three";
import SpaceDust from "./SpaceDust";
import { PHASE_COLORS } from "../data/memoryArchive";

// ── Thin connection beam between two universe centers ─────────────────────────
function ConnectionBeam({ from, to, color }) {
  const mid = [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2 + 0.5,
    (from[2] + to[2]) / 2,
  ];
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const length = dir.length();
  dir.normalize();

  const quaternion = new THREE.Quaternion();
  quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  return (
    <mesh position={mid} quaternion={quaternion}>
      <cylinderGeometry args={[0.008, 0.008, length, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.08} />
    </mesh>
  );
}

// ── Arc memory nodes that orbit each universe ─────────────────────────────────
function MemoryNodes({ memories, color, radius, timeOffset }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.06 + timeOffset;
    }
  });

  const nodes = useMemo(() => {
    return memories.slice(0, 8).map((m, i) => {
      const phi   = Math.acos(-1 + (2 * i) / 8);
      const theta = Math.sqrt(8 * Math.PI) * phi;
      return {
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        color: PHASE_COLORS[m.phase] || color,
        id: m.id,
      };
    });
  }, [memories, color, radius]);

  return (
    <group ref={groupRef}>
      {nodes.map((n) => (
        <group key={n.id}>
          {/* node sphere */}
          <mesh position={[n.x, n.y, n.z]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshBasicMaterial color={n.color} transparent opacity={0.85} />
          </mesh>
          {/* thin spoke to center */}
          <mesh>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[new Float32Array([0, 0, 0, n.x, n.y, n.z]), 3]}
                count={2}
              />
            </bufferGeometry>
            <lineBasicMaterial color={n.color} transparent opacity={0.12} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── Single universe sphere ────────────────────────────────────────────────────
function UniverseSphere({ timeline, position, isActive, onSelect }) {
  const coreRef    = useRef();
  const ringRef    = useRef();
  const ring2Ref   = useRef();
  const glowRef    = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.15;
      coreRef.current.rotation.x = Math.sin(t * 0.08) * 0.04;
    }
    if (ringRef.current)  ringRef.current.rotation.z  = t * 0.08;
    if (ring2Ref.current) ring2Ref.current.rotation.x = t * 0.05;
    if (glowRef.current) {
      const pulse = 1 + Math.sin(t * 0.9 + position[0]) * 0.06;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  const scale = isActive ? 1.15 : hovered ? 1.08 : 1;

  return (
    <group
      position={position}
      scale={[scale, scale, scale]}
      onClick={() => onSelect(timeline.id)}
      onPointerOver={() => { setHovered(true);  document.body.style.cursor = "pointer"; }}
      onPointerOut={() =>  { setHovered(false); document.body.style.cursor = "default"; }}
    >
      {/* outer glow billboard */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial color={timeline.color} transparent opacity={hovered ? 0.06 : 0.03} side={THREE.BackSide} />
      </mesh>

      {/* main sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.75, 64, 64]} />
        <meshBasicMaterial color={timeline.color} transparent opacity={hovered || isActive ? 0.95 : 0.78} />
      </mesh>

      {/* inner shine overlay */}
      <mesh>
        <sphereGeometry args={[0.76, 32, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.06} side={THREE.FrontSide} />
      </mesh>

      {/* equatorial ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.018, 16, 120]} />
        <meshBasicMaterial color={timeline.color} transparent opacity={0.45} />
      </mesh>

      {/* tilted secondary ring */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.55, 0.008, 12, 100]} />
        <meshBasicMaterial color={timeline.color} transparent opacity={0.2} />
      </mesh>

      {/* floating memory nodes */}
      <MemoryNodes
        memories={timeline.events}
        color={timeline.color}
        radius={2.1}
        timeOffset={position[0]}
      />

      {/* title label */}
      <Text
        position={[0, -1.85, 0]}
        fontSize={0.22}
        color="white"
        anchorX="center"
        font={undefined}
        letterSpacing={0.06}
      >
        {timeline.title.toUpperCase()}
      </Text>

      {/* subtitle */}
      <Text
        position={[0, -2.18, 0]}
        fontSize={0.14}
        color={timeline.color}
        anchorX="center"
        letterSpacing={0.04}
        fillOpacity={0.7}
      >
        {timeline.subtitle}
      </Text>

      {/* arc count badge */}
      <Text
        position={[0, -2.48, 0]}
        fontSize={0.11}
        color="#ffffff"
        anchorX="center"
        letterSpacing={0.08}
        fillOpacity={0.35}
      >
        {timeline.events.length} ARC FRAGMENTS
      </Text>
    </group>
  );
}

// ── Main canvas export ────────────────────────────────────────────────────────
const POSITIONS = [
  [-5.5, 0.4, 0],
  [0,    1.2, -0.5],
  [5.5,  0.2, 0],
];

const BEAM_PAIRS = [
  [0, 1, "#a855f7"],
  [1, 2, "#f6c453"],
  [0, 2, "#ff4d6d"],
];

export default function MultiverseCanvas({ activeId, onNodeSelect, data }) {
  const timelines = Object.values(data);

  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 1.5, 13], fov: 52 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#030107"]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 6, 8]}  intensity={1.8} color="#c084fc" />
        <pointLight position={[-8, -3, 4]} intensity={1.2} color="#818cf8" />
        <pointLight position={[8, -2, 4]}  intensity={1.0} color="#f6c453" />

        <SpaceDust count={2400} />

        {/* connection beams */}
        {BEAM_PAIRS.map(([a, b, col], i) => (
          <ConnectionBeam key={i} from={POSITIONS[a]} to={POSITIONS[b]} color={col} />
        ))}

        {timelines.map((tl, i) => (
          <UniverseSphere
            key={tl.id}
            timeline={tl}
            position={POSITIONS[i]}
            isActive={activeId === tl.id}
            onSelect={onNodeSelect}
          />
        ))}

        <OrbitControls
          enableZoom
          enablePan={false}
          minDistance={6}
          maxDistance={22}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.6}
          autoRotate
          autoRotateSpeed={0.28}
        />
      </Canvas>
    </div>
  );
}