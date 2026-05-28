import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function SpaceDust({ count = 1800 }) {
  const meshRef = useRef();

  // Generate stable random particle positions and drift metrics
  const [positions, driftFactors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const factors = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 45;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 45;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
      factors[i] = 0.1 + Math.random() * 0.9;
    }
    return [pos, factors];
  }, [count]);

  // Execute frame updates natively on GPU references without React state overhead
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const positionsArray = meshRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const factor = driftFactors[i];
      // Subtle drift mimicking celestial mechanics
      positionsArray[idx + 1] += Math.sin(time * 0.15 + factor) * 0.002;
      positionsArray[idx] += Math.cos(time * 0.1 + factor) * 0.001;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#dfd9ff"
        transparent
        opacity={0.45}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}