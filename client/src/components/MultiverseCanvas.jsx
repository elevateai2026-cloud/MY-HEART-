import { Canvas, useFrame, extend } from "@react-three/fiber";
import {
  Text,
  OrbitControls,
  shaderMaterial,
} from "@react-three/drei";

import { useRef, useState, useMemo } from "react";

import * as THREE from "three";

import SpaceDust from "./SpaceDust";

import {
  EffectComposer,
  Bloom,
} from "@react-three/postprocessing";

// ─────────────────────────────────────────────────────────────
// ACCRETION SHADER
// ─────────────────────────────────────────────────────────────

const AccretionMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#a855f7"),
    uSpeed: 1,
    uIntensity: 1,
  },

  `
    varying vec2 vUv;

    void main() {

      vUv = uv;

      gl_Position =
        projectionMatrix *
        modelViewMatrix *
        vec4(position, 1.0);
    }
  `,

  `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uSpeed;
    uniform float uIntensity;

    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(
        sin(dot(p, vec2(127.1, 311.7))) *
        43758.5453123
      );
    }

    float noise(vec2 p) {

      vec2 i = floor(p);
      vec2 f = fract(p);

      f = f * f * (3.0 - 2.0 * f);

      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));

      return mix(
        mix(a, b, f.x),
        mix(c, d, f.x),
        f.y
      );
    }

    void main() {

      vec2 uv = vUv - 0.5;

      float r = length(uv);
      float angle = atan(uv.y, uv.x);

      float spin =
        angle * 2.0 +
        r * 8.0 -
        uTime * 1.6 * uSpeed;

      float n =
        noise(vec2(
          spin,
          r * 12.0
        ));

      float turbulence =
        noise(vec2(
          spin * 2.5,
          r * 20.0
        ));

      float disk =
        smoothstep(0.52, 0.18, r);

      float innerCut =
        smoothstep(0.08, 0.18, r);

      float glow =
        disk *
        innerCut *
        (0.55 + n * 0.8 + turbulence * 0.5);

      float doppler =
        smoothstep(
          -0.2,
          1.0,
          cos(angle - uTime * 0.8)
        );

      glow *= mix(0.65, 2.1, doppler);

      vec3 hot =
        mix(
          vec3(1.0, 0.96, 0.85),
          uColor * 2.5,
          smoothstep(0.12, 0.45, r)
        );

      vec3 finalColor =
        hot *
        glow *
        uIntensity;

      float alpha =
        max(glow * 0.9, 0.18);

      gl_FragColor =
        vec4(finalColor * 1.35, alpha);
    }
  `
);

extend({ AccretionMaterial });

// ─────────────────────────────────────────────────────────────
// LENSING SHADER
// ─────────────────────────────────────────────────────────────

const LensingMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#a855f7"),
    uStrength: 1,
  },

  `
    varying vec3 vNormal;

    void main() {

      vNormal =
        normalize(normalMatrix * normal);

      gl_Position =
        projectionMatrix *
        modelViewMatrix *
        vec4(position, 1.0);
    }
  `,

  `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uStrength;

    varying vec3 vNormal;

    void main() {

      float fresnel =
        pow(
          1.0 -
          abs(dot(vNormal, vec3(0.0, 0.0, 1.0))),
          4.5
        );

      float pulse =
        0.8 + sin(uTime * 1.5) * 0.2;

      vec3 color =
        uColor *
        fresnel *
        pulse *
        3.5 *
        uStrength;

      gl_FragColor =
        vec4(color, fresnel * 0.9);
    }
  `
);

extend({ LensingMaterial });

// ─────────────────────────────────────────────────────────────
// GALAXY CLOUD
// ─────────────────────────────────────────────────────────────

function GalaxyCloud({
  color,
  particleCount = 1400,
  radius = 3.6,
  speed = 0.05,
}) {

  const ref = useRef();

  const { positions, phases } = useMemo(() => {

    const positions =
      new Float32Array(particleCount * 3);

    const phases =
      new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {

      const t = Math.random();

      const arm =
        Math.floor(Math.random() * 3);

      const armOffset =
        (Math.PI * 2 / 3) * arm;

      const r =
        0.6 + t * radius;

      const angle =
        armOffset +
        t * Math.PI * 2.2 +
        (Math.random() - 0.5) * 0.55;

      positions[i * 3] =
        Math.cos(angle) * r;

      positions[i * 3 + 1] =
        (Math.random() - 0.5) *
        0.18 *
        (1.0 - t);

      positions[i * 3 + 2] =
        Math.sin(angle) * r;

      phases[i] =
        Math.random() * Math.PI * 2;
    }

    return { positions, phases };

  }, [particleCount, radius]);

  useFrame((state) => {

    if (!ref.current) return;

    const t =
      state.clock.getElapsedTime();

    const attr =
      ref.current.geometry.attributes.position;

    const arr = attr.array;

    for (let i = 0; i < particleCount; i++) {

      const idx = i * 3;

      const x = positions[idx];
      const z = positions[idx + 2];

      const r =
        Math.sqrt(x * x + z * z);

      const omega =
        speed / (r * 0.35 + 0.25);

      const base =
        Math.atan2(z, x);

      const a =
        base + t * omega;

      const drift =
        Math.sin(
          t * 0.25 + phases[i]
        ) * 0.06;

      arr[idx] =
        Math.cos(a) * (r + drift);

      arr[idx + 2] =
        Math.sin(a) * (r + drift);

      arr[idx + 1] =
        Math.sin(
          t * 0.4 + phases[i]
        ) * 0.03;
    }

    attr.needsUpdate = true;
  });

  return (
    <points
      ref={ref}
      frustumCulled={false}
      renderOrder={2}
    >
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color={color}
        size={0.04}
        transparent
        opacity={0.6}
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────
// PHOTON RINGS
// ─────────────────────────────────────────────────────────────

function PhotonRing({
  color,
  radius,
  tilt,
}) {

  const ref1 = useRef();
  const ref2 = useRef();

  useFrame((state) => {

    const t =
      state.clock.getElapsedTime();

    if (!ref1.current || !ref2.current)
      return;

    ref1.current.rotation.z =
      t * 0.14;

    ref2.current.rotation.z =
      -t * 0.08;

    ref1.current.material.opacity =
      0.6 + Math.sin(t * 2.0) * 0.08;

    ref2.current.material.opacity =
      0.22 + Math.sin(t * 1.5) * 0.04;
  });

  return (
    <group rotation={[tilt, 0, 0]}>

      <mesh
        ref={ref1}
        renderOrder={30}
      >
        <torusGeometry
          args={[radius, 0.025, 32, 220]}
        />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

      <mesh
        ref={ref2}
        renderOrder={31}
      >
        <torusGeometry
          args={[radius * 1.15, 0.008, 16, 180]}
        />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.22}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// ACCRETION DISK STACK
// ─────────────────────────────────────────────────────────────

function AccretionDiskStack({
  color,
  hovered,
}) {

  const refs = useRef([]);

  useFrame((state) => {

    const t =
      state.clock.getElapsedTime();

    refs.current.forEach((mat, i) => {

      if (!mat) return;

      mat.uTime = t;

      mat.uIntensity =
        hovered ? 1.35 : 1.0;

      mat.uSpeed =
        1.0 + i * 0.08;
    });
  });

  return (
    <group>

      {[...Array(6)].map((_, i) => {

        const scale =
          1 + i * 0.12;

        const tilt =
          (i - 3) * 0.08;

        return (
          <mesh
            key={i}
            renderOrder={20 + i}
            frustumCulled={false}
            rotation={[
              Math.PI / 2 + tilt,
              i * 0.15,
              0,
            ]}
            scale={[scale, scale, scale]}
          >

            <planeGeometry
              args={[2.8, 2.8]}
            />

            <accretionMaterial
              ref={(el) => (refs.current[i] = el)}
              uColor={new THREE.Color(color)}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
              depthTest={false}
              blending={THREE.AdditiveBlending}
            />

          </mesh>
        );
      })}

    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// RELATIVISTIC JETS
// ─────────────────────────────────────────────────────────────

function RelativisticJet({
  color,
  direction,
}) {

  const ref = useRef();

  const count = 220;

  const positions = useMemo(() => {

    const pos =
      new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {

      const t = i / count;

      pos[i * 3] =
        (Math.random() - 0.5) *
        0.12 *
        (1.0 - t);

      pos[i * 3 + 1] =
        direction * (0.6 + t * 3.8);

      pos[i * 3 + 2] =
        (Math.random() - 0.5) *
        0.12 *
        (1.0 - t);
    }

    return pos;

  }, [direction]);

  useFrame((state) => {

    if (!ref.current) return;

    const t =
      state.clock.getElapsedTime();

    ref.current.material.opacity =
      0.16 + Math.sin(t * 2.5) * 0.03;
  });

  return (
    <points
      ref={ref}
      frustumCulled={false}
      renderOrder={15}
    >

      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.05}
        color={color}
        transparent
        opacity={0.2}
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />

    </points>
  );
}

// ─────────────────────────────────────────────────────────────
// BLACK HOLE
// ─────────────────────────────────────────────────────────────

function BlackHole({
  timeline,
  position,
  isActive,
  onSelect,
}) {

  const groupRef = useRef();
  const lensRef = useRef();

  const [hovered, setHovered] =
    useState(false);

  const hoverStrength = useRef(0);

  useFrame((state) => {

    const t =
      state.clock.getElapsedTime();

    hoverStrength.current =
      THREE.MathUtils.lerp(
        hoverStrength.current,
        hovered || isActive ? 1 : 0,
        0.05
      );

    if (groupRef.current) {

      groupRef.current.position.y =
        position[1] +
        Math.sin(
          t * 0.25 + position[0]
        ) * 0.08;
    }

    if (lensRef.current) {

      lensRef.current.uTime = t;

      lensRef.current.uStrength =
        1 +
        hoverStrength.current * 0.6;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={() => onSelect(timeline.id)}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >

      <GalaxyCloud
        color={timeline.color}
        speed={hovered ? 0.08 : 0.05}
      />

      <AccretionDiskStack
        color={timeline.color}
        hovered={hovered || isActive}
      />

      {/* EVENT HORIZON */}

      <mesh renderOrder={1}>
        <sphereGeometry
          args={[0.52, 96, 96]}
        />

        <meshBasicMaterial
          color="#000000"
          depthWrite
          depthTest
        />
      </mesh>

      {/* LENSING SHELL */}

      <mesh
        renderOrder={5}
        scale={[1.25, 1.25, 1.25]}
      >

        <sphereGeometry
          args={[0.62, 96, 96]}
        />

        <lensingMaterial
          ref={lensRef}
          uColor={new THREE.Color(timeline.color)}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
          depthTest={false}
        />

      </mesh>

      {/* OUTER HAZE */}

      <mesh
        renderOrder={6}
        scale={[1.9, 1.9, 1.9]}
      >

        <sphereGeometry
          args={[0.6, 64, 64]}
        />

        <meshPhysicalMaterial
          transparent
          opacity={0.025}
          roughness={0}
          transmission={1}
          thickness={1}
          depthWrite={false}
          depthTest={false}
          color={timeline.color}
        />

      </mesh>

      <PhotonRing
        color={timeline.color}
        radius={0.72}
        tilt={0.22}
      />

      <PhotonRing
        color={timeline.color}
        radius={0.58}
        tilt={-0.32}
      />

      <RelativisticJet
        color={timeline.color}
        direction={1}
      />

      <RelativisticJet
        color={timeline.color}
        direction={-1}
      />

      <Text
        position={[0, -2.7, 0]}
        fontSize={0.22}
        color="white"
        anchorX="center"
        fillOpacity={0.9}
      >
        {timeline.title.toUpperCase()}
      </Text>

      <Text
        position={[0, -3.05, 0]}
        fontSize={0.15}
        color={timeline.color}
        anchorX="center"
        fillOpacity={0.7}
      >
        {timeline.subtitle}
      </Text>

    </group>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

const POSITIONS = [
  [-6.2, 0.3, 0],
  [0, 1, -1],
  [6.2, -0.1, 0],
];

export default function MultiverseCanvas({
  activeId,
  onNodeSelect,
  data,
}) {

  const timelines =
    Object.values(data);

  return (
    <div className="absolute inset-0">

      <Canvas
        camera={{
          position: [0, 3, 16],
          fov: 50,
        }}
        gl={{
          antialias: true,
          alpha: false,
          logarithmicDepthBuffer: true,
          toneMapping:
            THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        dpr={[1, 2]}
      >

        <color
          attach="background"
          args={["#020104"]}
        />

        <ambientLight intensity={0.12} />

        <pointLight
          position={[0, 8, 6]}
          intensity={2.5}
          color="#c084fc"
        />

        <pointLight
          position={[-9, -4, 4]}
          intensity={1.5}
          color="#818cf8"
        />

        <pointLight
          position={[9, -3, 4]}
          intensity={1.4}
          color="#f6c453"
        />

        <SpaceDust count={3200} />

        {timelines.map((tl, i) => (
          <BlackHole
            key={tl.id}
            timeline={tl}
            position={POSITIONS[i]}
            isActive={activeId === tl.id}
            onSelect={onNodeSelect}
          />
        ))}

        <EffectComposer multisampling={4}>
          <Bloom
            intensity={1.35}
            luminanceThreshold={0.08}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
        </EffectComposer>

        <OrbitControls
          enablePan={false}
          enableZoom
          enableDamping
          dampingFactor={0.04}
          rotateSpeed={0.5}
          minDistance={7}
          maxDistance={26}
          autoRotate
          autoRotateSpeed={0.22}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 1.7}
        />

      </Canvas>

    </div>
  );
}