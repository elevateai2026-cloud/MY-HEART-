import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Text, OrbitControls, shaderMaterial } from "@react-three/drei";
import { useRef, useState, useMemo } from "react";
import * as THREE from "three";
import SpaceDust from "./SpaceDust";
import { PHASE_COLORS } from "../data/memoryArchive";

// ─────────────────────────────────────────────────────────────────────────────
// Accretion disk shader — hot swirling plasma ring around the black hole
// ─────────────────────────────────────────────────────────────────────────────
const AccretionMaterial = shaderMaterial(
  {
    uTime:  { value: 0 },
    uColor: { value: new THREE.Color("#a855f7") },
    uSpeed: { value: 1.0 },
  },
  // vertex
  `
    varying vec2 vUv;
    varying float vDist;
    void main() {
      vUv  = uv;
      vDist = length(position.xz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // fragment
  `
    uniform float uTime;
    uniform vec3  uColor;
    uniform float uSpeed;
    varying vec2  vUv;
    varying float vDist;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
    }

    void main() {
      // polar coords from center of disk
      vec2 center = vec2(0.5);
      vec2 delta  = vUv - center;
      float r     = length(delta);
      float angle = atan(delta.y, delta.x);

      // swirl pattern
      float swirl   = angle / (2.0 * 3.14159) + uTime * 0.18 * uSpeed + r * 2.8;
      float streaks = noise(vec2(swirl * 6.0, r * 8.0 - uTime * 0.4 * uSpeed));

      // radial falloff — bright near inner edge, dark outer
      float innerEdge = 0.18;
      float outerEdge = 0.50;
      float radial = 1.0 - smoothstep(innerEdge, outerEdge, r);
      radial = pow(radial, 1.6);

      // mask out center void
      float void_mask = smoothstep(0.13, 0.19, r);

      float glow = radial * (0.55 + 0.45 * streaks) * void_mask;

      // color: inner = near-white hot, outer = tinted
      vec3 hot  = mix(vec3(1.0, 0.95, 0.85), uColor * 2.2, smoothstep(0.14, 0.35, r));
      vec3 col  = hot * glow;

      gl_FragColor = vec4(col, glow * 0.88);
    }
  `
);

extend({ AccretionMaterial });

// ─────────────────────────────────────────────────────────────────────────────
// Event-horizon lensing shader — the invisible sphere that distorts space
// ─────────────────────────────────────────────────────────────────────────────
const LensingMaterial = shaderMaterial(
  {
    uTime:  { value: 0 },
    uColor: { value: new THREE.Color("#a855f7") },
  },
  `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal   = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float uTime;
    uniform vec3  uColor;
    varying vec3  vNormal;

    void main() {
      float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0,0.0,1.0))), 3.5);
      float pulse   = 0.7 + 0.3 * sin(uTime * 1.2);
      vec3  rim     = uColor * fresnel * pulse * 2.8;
      gl_FragColor  = vec4(rim, fresnel * 0.75);
    }
  `
);

extend({ LensingMaterial });

// ─────────────────────────────────────────────────────────────────────────────
// Galaxy-arm particle cloud orbiting each black hole
// ─────────────────────────────────────────────────────────────────────────────
function GalaxyCloud({ color, armCount = 3, particleCount = 900, radius = 3.2, speed = 0.06 }) {
  const meshRef = useRef();

  const [positions, phases] = useMemo(() => {
    const pos    = new Float32Array(particleCount * 3);
    const ph     = new Float32Array(particleCount);
    const armSpan = (Math.PI * 2) / armCount;

    for (let i = 0; i < particleCount; i++) {
      const arm      = Math.floor(Math.random() * armCount);
      const t        = Math.random();                             // 0=center 1=edge
      const r        = 0.55 + t * (radius - 0.55);
      const armAngle = arm * armSpan + t * Math.PI * 1.4;        // spiral curl
      const scatter  = (Math.random() - 0.5) * (0.35 + t * 0.5);
      const angle    = armAngle + scatter;

      pos[i * 3]     = Math.cos(angle) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.22 * (1 - t * 0.6); // thin disk
      pos[i * 3 + 2] = Math.sin(angle) * r;
      ph[i]          = Math.random() * Math.PI * 2;
    }
    return [pos, ph];
  }, [particleCount, armCount, radius]);

  useFrame((state) => {
    const t   = state.clock.getElapsedTime();
    const arr = meshRef.current.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const idx   = i * 3;
      const x     = positions[idx];
      const z     = positions[idx + 2];
      const r     = Math.sqrt(x * x + z * z);
      // differential rotation — inner arms rotate faster
      const omega = speed / (r * 0.4 + 0.3);
      const base  = Math.atan2(z, x);
      const a     = base + t * omega;
      arr[idx]     = Math.cos(a) * r;
      arr[idx + 2] = Math.sin(a) * r;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const col = new THREE.Color(color);

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.slice(), 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color={col}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Gravitational jet — thin particle beam shooting from poles
// ─────────────────────────────────────────────────────────────────────────────
function RelativisticJet({ color, direction = 1 }) {
  const meshRef = useRef();
  const count   = 180;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      pos[i * 3]     = (Math.random() - 0.5) * 0.08 * (1 - t);
      pos[i * 3 + 1] = direction * (0.5 + t * 2.8);
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.08 * (1 - t);
    }
    return pos;
  }, [direction]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // gentle shimmer
    meshRef.current.material.opacity = 0.25 + 0.15 * Math.sin(t * 2.1 + direction);
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color={new THREE.Color(color)}
        transparent
        opacity={0.3}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Photon ring — thin bright ring just outside event horizon
// ─────────────────────────────────────────────────────────────────────────────
function PhotonRing({ color, radius = 0.68, tilt = 0 }) {
  const ref  = useRef();
  const ref2 = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current)  ref.current.material.opacity  = 0.55 + 0.3 * Math.sin(t * 1.8);
    if (ref2.current) ref2.current.material.opacity = 0.2  + 0.15 * Math.sin(t * 2.3 + 1);
  });

  return (
    <group rotation={[tilt, 0, 0]}>
      {/* main photon ring */}
      <mesh ref={ref}>
        <torusGeometry args={[radius, 0.022, 24, 140]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
      {/* secondary ghost ring slightly larger */}
      <mesh ref={ref2} rotation={[0.25, 0, 0]}>
        <torusGeometry args={[radius * 1.18, 0.01, 16, 120]} />
        <meshBasicMaterial color={color} transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Single Black Hole + Galaxy
// ─────────────────────────────────────────────────────────────────────────────
function BlackHole({ timeline, position, isActive, onSelect }) {
  const accretionRef = useRef();
  const lensingRef   = useRef();
  const groupRef     = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (accretionRef.current) accretionRef.current.uTime = t;
    if (lensingRef.current)   lensingRef.current.uTime   = t;
    if (groupRef.current) {
      // very gentle whole-group float
      groupRef.current.position.y = position[1] + Math.sin(t * 0.28 + position[0]) * 0.08;
    }
  });

  const scale = isActive ? 1.14 : hovered ? 1.07 : 1;

  return (
    <group
      ref={groupRef}
      position={position}
      scale={[scale, scale, scale]}
      onClick={() => onSelect(timeline.id)}
      onPointerOver={() => { setHovered(true);  document.body.style.cursor = "pointer"; }}
      onPointerOut={() =>  { setHovered(false); document.body.style.cursor = "default"; }}
    >
      {/* Galaxy spiral arms */}
      <GalaxyCloud
        color={timeline.color}
        armCount={3}
        particleCount={1000}
        radius={3.4}
        speed={hovered ? 0.09 : 0.055}
      />

      {/* Accretion disk — tilted ring of glowing plasma */}
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <planeGeometry args={[2.6, 2.6, 1, 1]} />
        <accretionMaterial
          ref={accretionRef}
          uColor={new THREE.Color(timeline.color)}
          uSpeed={1.0}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Second thinner disk at different tilt for depth */}
      <mesh rotation={[Math.PI / 2.2 + 0.45, 0.6, 0]}>
        <planeGeometry args={[2.0, 2.0, 1, 1]} />
        <accretionMaterial
          uColor={new THREE.Color(timeline.color)}
          uSpeed={0.7}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Event horizon — true void sphere */}
      <mesh>
        <sphereGeometry args={[0.5, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Lensing glow / Schwarzschild rim */}
      <mesh>
        <sphereGeometry args={[0.52, 48, 48]} />
        <lensingMaterial
          ref={lensingRef}
          uColor={new THREE.Color(timeline.color)}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Photon rings */}
      <PhotonRing color={timeline.color} radius={0.68} tilt={0.18} />
      <PhotonRing color={timeline.color} radius={0.58} tilt={-0.3} />

      {/* Relativistic polar jets */}
      <RelativisticJet color={timeline.color} direction={1}  />
      <RelativisticJet color={timeline.color} direction={-1} />

      {/* Labels */}
      <Text
        position={[0, -2.5, 0]}
        fontSize={0.22}
        color="white"
        anchorX="center"
        letterSpacing={0.06}
      >
        {timeline.title.toUpperCase()}
      </Text>

      <Text
        position={[0, -2.85, 0]}
        fontSize={0.15}
        color={timeline.color}
        anchorX="center"
        letterSpacing={0.04}
        fillOpacity={0.75}
      >
        {timeline.subtitle}
      </Text>

      <Text
        position={[0, -3.18, 0]}
        fontSize={0.12}
        color="#ffffff"
        anchorX="center"
        letterSpacing={0.08}
        fillOpacity={0.3}
      >
        {timeline.events.length} ARC FRAGMENTS
      </Text>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Gravitational wave connection between black holes
// ─────────────────────────────────────────────────────────────────────────────
function GravitationalWave({ from, to, color }) {
  const ref   = useRef();
  const count = 60;

  const basePositions = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      pts.push(new THREE.Vector3(
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t,
        from[2] + (to[2] - from[2]) * t,
      ));
    }
    return pts;
  }, [from, to]);

  useFrame((state) => {
    const t   = state.clock.getElapsedTime();
    const geo = ref.current.geometry;
    const pos = geo.attributes.position.array;
    const perp = new THREE.Vector3(
      -(to[1] - from[1]), to[0] - from[0], 0
    ).normalize();

    for (let i = 0; i <= count; i++) {
      const frac = i / count;
      const wave = Math.sin(frac * Math.PI * 3.5 + t * 1.2) * 0.14 * Math.sin(frac * Math.PI);
      const base = basePositions[i];
      pos[i * 3]     = base.x + perp.x * wave;
      pos[i * 3 + 1] = base.y + perp.y * wave;
      pos[i * 3 + 2] = base.z;
    }
    geo.attributes.position.needsUpdate = true;
    ref.current.material.opacity = 0.06 + 0.04 * Math.sin(t * 0.8);
  });

  const positions = new Float32Array((count + 1) * 3);
  basePositions.forEach((p, i) => {
    positions[i * 3]     = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
  });

  return (
    <line ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count + 1} />
      </bufferGeometry>
      <lineBasicMaterial color={color} transparent opacity={0.08} />
    </line>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Scene positions & pairs
// ─────────────────────────────────────────────────────────────────────────────
const POSITIONS = [
  [-6.2,  0.3, 0],
  [ 0.0,  1.0, -1],
  [ 6.2, -0.1, 0],
];

const WAVE_PAIRS = [
  [0, 1, "#a855f7"],
  [1, 2, "#f6c453"],
  [0, 2, "#ff4d6d"],
];

// ─────────────────────────────────────────────────────────────────────────────
// Main canvas export
// ─────────────────────────────────────────────────────────────────────────────
export default function MultiverseCanvas({ activeId, onNodeSelect, data }) {
  const timelines = Object.values(data);

  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 3, 16], fov: 50 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#030107"]} />

        {/* scene lighting */}
        <ambientLight intensity={0.15} />
        <pointLight position={[ 0,  8, 6]} intensity={2.0} color="#c084fc" />
        <pointLight position={[-9, -4, 4]} intensity={1.4} color="#818cf8" />
        <pointLight position={[ 9, -3, 4]} intensity={1.2} color="#f6c453" />
        <pointLight position={[ 0, -6, 3]} intensity={0.8} color="#ff4d6d" />

        {/* background star dust */}
        <SpaceDust count={2800} />

        {/* gravitational wave connectors */}
        {WAVE_PAIRS.map(([a, b, col], i) => (
          <GravitationalWave key={i} from={POSITIONS[a]} to={POSITIONS[b]} color={col} />
        ))}

        {/* three black holes */}
        {timelines.map((tl, i) => (
          <BlackHole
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
          minDistance={7}
          maxDistance={26}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 1.7}
          autoRotate
          autoRotateSpeed={0.22}
        />
      </Canvas>
    </div>
  );
}