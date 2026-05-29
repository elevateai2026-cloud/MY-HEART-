import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

export default function SpaceDust({ count = 3200 }) {

  const nearRef = useRef();
  const farRef = useRef();

  const nearPositions = useMemo(() => {

    const arr = new Float32Array(count * 0.35 * 3);

    for (let i = 0; i < arr.length; i += 3) {

      arr[i] = (Math.random() - 0.5) * 70;
      arr[i + 1] = (Math.random() - 0.5) * 70;
      arr[i + 2] = (Math.random() - 0.5) * 40;
    }

    return arr;

  }, [count]);

  const farPositions = useMemo(() => {

    const arr = new Float32Array(count * 0.65 * 3);

    for (let i = 0; i < arr.length; i += 3) {

      arr[i] = (Math.random() - 0.5) * 120;
      arr[i + 1] = (Math.random() - 0.5) * 120;
      arr[i + 2] = (Math.random() - 0.5) * 60;
    }

    return arr;

  }, [count]);

  useFrame((state) => {

    const t = state.clock.getElapsedTime();

    nearRef.current.rotation.y =
      t * 0.003;

    farRef.current.rotation.y =
      -t * 0.0015;
  });

  return (
    <>
      <points ref={nearRef}>

        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[nearPositions, 3]}
          />
        </bufferGeometry>

        <pointsMaterial
          color="#f2edff"
          size={0.06}
          transparent
          opacity={0.42}
          depthWrite={false}
        />

      </points>

      <points ref={farRef}>

        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[farPositions, 3]}
          />
        </bufferGeometry>

        <pointsMaterial
          color="#bcd4ff"
          size={0.022}
          transparent
          opacity={0.22}
          depthWrite={false}
        />

      </points>
    </>
  );
}