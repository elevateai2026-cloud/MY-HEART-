import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";

export default function SpaceDust({ count = 2200 }) {
  const meshRef = useRef();

  const [positions, driftFactors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const factors = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
      factors[i] = 0.1 + Math.random() * 0.9;
    }
    return [pos, factors];
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const arr = meshRef.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const f = driftFactors[i];
      arr[idx + 1] += Math.sin(time * 0.12 + f) * 0.0018;
      arr[idx]     += Math.cos(time * 0.09 + f) * 0.001;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        color="#dfd9ff"
        transparent
        opacity={0.42}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}