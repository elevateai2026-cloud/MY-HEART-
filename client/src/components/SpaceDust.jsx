import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";

export default function SpaceDust({ count = 2800 }) {
  const nearRef = useRef();
  const farRef  = useRef();

  // Two layers: near (large, slow) + far (tiny, static-ish)
  const [nearPos, nearFactors] = useMemo(() => {
    const n = Math.floor(count * 0.35);
    const pos = new Float32Array(n * 3);
    const fac = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 55;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 55;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 28;
      fac[i] = 0.1 + Math.random() * 0.9;
    }
    return [pos, fac];
  }, [count]);

  const farPos = useMemo(() => {
    const n = Math.floor(count * 0.65);
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 80;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    const t   = state.clock.getElapsedTime();
    const arr = nearRef.current.geometry.attributes.position.array;
    const n   = nearFactors.length;
    for (let i = 0; i < n; i++) {
      const f = nearFactors[i];
      arr[i * 3 + 1] += Math.sin(t * 0.10 + f) * 0.0014;
      arr[i * 3]     += Math.cos(t * 0.07 + f) * 0.0008;
    }
    nearRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <>
      {/* near — warm slightly purple tint */}
      <points ref={nearRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.055}
          color="#e0d8ff"
          transparent
          opacity={0.38}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      {/* far — cool blue-white, static */}
      <points ref={farRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.022}
          color="#c8d8ff"
          transparent
          opacity={0.28}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
