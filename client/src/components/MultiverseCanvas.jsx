import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Text, OrbitControls, shaderMaterial } from "@react-three/drei";
import { useRef, useState, useMemo } from "react";
import * as THREE from "three";
import SpaceDust from "./SpaceDust";

// ─────────────────────────────────────────────────────────────────────────────
// FIX 1: shaderMaterial expects RAW values, NOT { value: x } objects
// FIX 10: removed unused vPosition varying from lensing shaders
// ─────────────────────────────────────────────────────────────────────────────

// ACCRETION DISK SHADER — swirling plasma with doppler brightening
const AccretionMaterial = shaderMaterial(
  // uniforms — raw values only
  {
    uTime:      0,
    uColor:     new THREE.Color("#a855f7"),
    uSpeed:     1.0,
    uIntensity: 1.0,
  },
  // vertex
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // fragment
  `
    uniform float uTime;
    uniform vec3  uColor;
    uniform float uSpeed;
    uniform float uIntensity;
    varying vec2  vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    void main() {
      vec2  uv    = vUv - 0.5;
      float r     = length(uv);
      float angle = atan(uv.y, uv.x);

      float spin       = angle * 2.0 + r * 8.0 - uTime * 1.6 * uSpeed;
      float n          = noise(vec2(spin, r * 12.0));
      float turbulence = noise(vec2(spin * 2.5, r * 20.0));

      float disk     = smoothstep(0.52, 0.18, r);
      float innerCut = smoothstep(0.08, 0.18, r);
      float glow     = disk * innerCut * (0.55 + n * 0.8 + turbulence * 0.5);

      // relativistic doppler brightening — approaching side glows hotter
      float doppler = smoothstep(-0.2, 1.0, cos(angle - uTime * 0.8));
      glow *= mix(0.65, 2.1, doppler);

      vec3 hot = mix(
        vec3(1.0, 0.96, 0.85),
        uColor * 2.5,
        smoothstep(0.12, 0.45, r)
      );

      vec3 col = hot * glow * uIntensity * 1.6;
      gl_FragColor = vec4(col, glow);
    }
  `
);
extend({ AccretionMaterial });

// LENSING / SCHWARZSCHILD RIM SHADER
// FIX 10: removed vPosition varying — declared but never read in fragment
const LensingMaterial = shaderMaterial(
  {
    uTime:     0,
    uColor:    new THREE.Color("#a855f7"),
    uStrength: 1.0,
  },
  `
    varying vec3 vNormal;
    void main() {
      vNormal     = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float uTime;
    uniform vec3  uColor;
    uniform float uStrength;
    varying vec3  vNormal;

    void main() {
      float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 4.5);
      float pulse   = 0.8 + sin(uTime * 1.5) * 0.2;
      vec3  color   = uColor * fresnel * pulse * 3.5 * uStrength;
      gl_FragColor  = vec4(color, fresnel * 0.9);
    }
  `
);
extend({ LensingMaterial });

// ─────────────────────────────────────────────────────────────────────────────
// GALAXY CLOUD — 3-arm spiral with differential rotation
// FIX 6: positions.slice() on Float32Array returns plain Array which breaks
//         bufferAttribute. Use Float32Array.from() for a proper typed copy.
// ─────────────────────────────────────────────────────────────────────────────
function GalaxyCloud({ color, particleCount = 1400, radius = 3.6, speed = 0.05 }) {
  const ref = useRef();

  const [positions, phases] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const ph  = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const t         = Math.random();
      const arm       = Math.floor(Math.random() * 3);
      const armOffset = (Math.PI * 2 / 3) * arm;
      const r         = 0.6 + t * radius;
      const angle     = armOffset + t * Math.PI * 2.2 + (Math.random() - 0.5) * 0.55;

      pos[i * 3]     = Math.cos(angle) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.18 * (1.0 - t);
      pos[i * 3 + 2] = Math.sin(angle) * r;
      ph[i]          = Math.random() * Math.PI * 2;
    }
    return [pos, ph];
  }, [particleCount, radius]);

  useFrame((state) => {
    const t   = state.clock.getElapsedTime();
    const arr = ref.current.geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      const idx   = i * 3;
      const x     = positions[idx];
      const z     = positions[idx + 2];
      const r     = Math.sqrt(x * x + z * z);
      const omega = speed / (r * 0.35 + 0.25);
      const base  = Math.atan2(z, x);
      const a     = base + t * omega;
      const drift = Math.sin(t * 0.25 + phases[i]) * 0.06;

      arr[idx]     = Math.cos(a) * (r + drift);
      arr[idx + 2] = Math.sin(a) * (r + drift);
      arr[idx + 1] = Math.sin(t * 0.4 + phases[i]) * 0.03;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  // FIX 6: Float32Array.from() preserves typed array, unlike .slice() on Float32Array
  const initialPositions = useMemo(() => Float32Array.from(positions), [positions]);

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initialPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.04}
        transparent
        opacity={0.6}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PHOTON RINGS — two pulsing tori just outside event horizon
// ─────────────────────────────────────────────────────────────────────────────
function PhotonRing({ color, radius = 0.72, tilt = 0.22 }) {
  const ref1 = useRef();
  const ref2 = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref1.current) {
      ref1.current.rotation.z      = t * 0.14;
      ref1.current.material.opacity = 0.6 + Math.sin(t * 2.0) * 0.15;
    }
    if (ref2.current) {
      ref2.current.rotation.z      = -t * 0.08;
      ref2.current.material.opacity = 0.2 + Math.sin(t * 1.5) * 0.08;
    }
  });

  return (
    <group rotation={[tilt, 0, 0]}>
      <mesh ref={ref1}>
        <torusGeometry args={[radius, 0.025, 32, 220]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ref2}>
        <torusGeometry args={[radius * 1.15, 0.008, 16, 180]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} depthWrite={false} />
      </mesh>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ACCRETION DISK STACK — 6 layered shader planes at different tilts
// FIX 2: replaced refs array + single useFrame with per-disk component so each
//         material ref is stable and uTime actually updates every frame.
// FIX 7: second disk in original BlackHole had no ref so uTime never ticked.
//         Now every disk updates uniformly through the AccretionDisk wrapper.
// ─────────────────────────────────────────────────────────────────────────────
function AccretionDisk({ color, scale = 1, tilt = 0, rotY = 0, speed = 1.0, hovered = false }) {
  const matRef = useRef();

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uTime      = state.clock.getElapsedTime();
    matRef.current.uIntensity = hovered ? 1.4 : 1.0;
    matRef.current.uSpeed     = speed;
  });

  return (
    <mesh rotation={[Math.PI / 2 + tilt, rotY, 0]} scale={[scale, scale, scale]}>
      <planeGeometry args={[2.8, 2.8, 1, 1]} />
      <accretionMaterial
        ref={matRef}
        uColor={new THREE.Color(color)}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function AccretionDiskStack({ color, hovered }) {
  // 6 disks at progressively different tilts and scales
  const disks = [
    { scale: 1.00, tilt:  0.00, rotY: 0.00, speed: 1.00 },
    { scale: 1.12, tilt:  0.08, rotY: 0.15, speed: 1.08 },
    { scale: 0.90, tilt: -0.08, rotY: 0.30, speed: 0.94 },
    { scale: 1.22, tilt:  0.16, rotY: 0.45, speed: 1.15 },
    { scale: 0.80, tilt: -0.16, rotY: 0.60, speed: 0.88 },
    { scale: 1.32, tilt:  0.24, rotY: 0.75, speed: 1.22 },
  ];

  return (
    <group>
      {disks.map((d, i) => (
        <AccretionDisk key={i} color={color} hovered={hovered} {...d} />
      ))}
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// RELATIVISTIC JETS — polar particle beams
// ─────────────────────────────────────────────────────────────────────────────
function RelativisticJet({ color, direction = 1 }) {
  const ref   = useRef();
  const count = 220;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      pos[i * 3]     = (Math.random() - 0.5) * 0.12 * (1.0 - t);
      pos[i * 3 + 1] = direction * (0.6 + t * 3.8);
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12 * (1.0 - t);
    }
    return pos;
  }, [direction]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.material.opacity = 0.15 + Math.sin(state.clock.getElapsedTime() * 2.5) * 0.08;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={color}
        transparent
        opacity={0.22}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GRAVITATIONAL WAVE LINE — animated sine wave between two black holes
// FIX 8: replaced <line> JSX (ambiguous, fails strict mode) with
//         <primitive object={...}> using a real THREE.Line instance.
// ─────────────────────────────────────────────────────────────────────────────
function GravitationalWave({ from, to, color }) {
  const lineRef = useRef();
  const COUNT   = 60;

  const { line, basePositions } = useMemo(() => {
    const pts = [];
    const positions = new Float32Array((COUNT + 1) * 3);

    for (let i = 0; i <= COUNT; i++) {
      const t = i / COUNT;
      const x = from[0] + (to[0] - from[0]) * t;
      const y = from[1] + (to[1] - from[1]) * t;
      const z = from[2] + (to[2] - from[2]) * t;
      pts.push(new THREE.Vector3(x, y, z));
      positions[i * 3]     = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const mat  = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.08 });
    const line = new THREE.Line(geo, mat);
    return { line, basePositions: pts };
  }, [from, to, color]);

  useFrame((state) => {
    if (!lineRef.current) return;
    const t    = state.clock.getElapsedTime();
    const pos  = lineRef.current.geometry.attributes.position.array;
    const perp = new THREE.Vector3(-(to[1] - from[1]), to[0] - from[0], 0).normalize();

    for (let i = 0; i <= COUNT; i++) {
      const frac = i / COUNT;
      const wave = Math.sin(frac * Math.PI * 3.5 + t * 1.2) * 0.14 * Math.sin(frac * Math.PI);
      const base = basePositions[i];
      pos[i * 3]     = base.x + perp.x * wave;
      pos[i * 3 + 1] = base.y + perp.y * wave;
      pos[i * 3 + 2] = base.z;
    }
    lineRef.current.geometry.attributes.position.needsUpdate = true;
    lineRef.current.material.opacity = 0.06 + 0.04 * Math.sin(t * 0.8);
  });

  return <primitive ref={lineRef} object={line} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// BLACK HOLE — assembles all components
// FIX 3: removed EffectComposer / Bloom (package not in dependencies)
// FIX 5: removed meshPhysicalMaterial transmission (requires special renderer)
// ─────────────────────────────────────────────────────────────────────────────
function BlackHole({ timeline, position, isActive, onSelect }) {
  const groupRef       = useRef();
  const lensRef        = useRef();
  const hoverStrength  = useRef(0);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // smooth lerp for hover glow
    hoverStrength.current = THREE.MathUtils.lerp(
      hoverStrength.current,
      hovered || isActive ? 1 : 0,
      0.05
    );

    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.25 + position[0]) * 0.08;
    }
    if (lensRef.current) {
      lensRef.current.uTime     = t;
      lensRef.current.uStrength = 1.0 + hoverStrength.current * 0.6;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={() => onSelect(timeline.id)}
      onPointerOver={() => { setHovered(true);  document.body.style.cursor = "pointer"; }}
      onPointerOut={() =>  { setHovered(false); document.body.style.cursor = "default"; }}
    >
      {/* Galaxy spiral arms */}
      <GalaxyCloud color={timeline.color} speed={hovered ? 0.08 : 0.05} />

      {/* 6-layer accretion disk stack — every disk updates uTime */}
      <AccretionDiskStack color={timeline.color} hovered={hovered || isActive} />

      {/* Event horizon — true black void, renders on top of disk */}
      <mesh renderOrder={1}>
        <sphereGeometry args={[0.52, 96, 96]} />
        <meshBasicMaterial color="#000000" depthWrite />
      </mesh>

      {/* Schwarzschild lensing rim */}
      <mesh scale={[1.25, 1.25, 1.25]} renderOrder={2}>
        <sphereGeometry args={[0.62, 96, 96]} />
        <lensingMaterial
          ref={lensRef}
          uColor={new THREE.Color(timeline.color)}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Photon rings */}
      <PhotonRing color={timeline.color} radius={0.72} tilt={0.22}  />
      <PhotonRing color={timeline.color} radius={0.58} tilt={-0.32} />

      {/* Polar jets */}
      <RelativisticJet color={timeline.color} direction={1}  />
      <RelativisticJet color={timeline.color} direction={-1} />

      {/* Labels */}
      <Text
        position={[0, -2.7, 0]}
        fontSize={0.22}
        color="white"
        anchorX="center"
        fillOpacity={0.9}
        letterSpacing={0.04}
      >
        {timeline.title.toUpperCase()}
      </Text>

      <Text
        position={[0, -3.05, 0]}
        fontSize={0.15}
        color={timeline.color}
        anchorX="center"
        fillOpacity={0.7}
        letterSpacing={0.03}
      >
        {timeline.subtitle}
      </Text>

      <Text
        position={[0, -3.35, 0]}
        fontSize={0.11}
        color="#ffffff"
        anchorX="center"
        fillOpacity={0.28}
        letterSpacing={0.08}
      >
        {`${timeline.events.length} ARC FRAGMENTS`}
      </Text>
    </group>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCENE CONFIG
// ─────────────────────────────────────────────────────────────────────────────
const POSITIONS = [
  [-6.2,  0.3,  0],
  [ 0.0,  1.0, -1],
  [ 6.2, -0.1,  0],
];

const WAVE_PAIRS = [
  [0, 1, "#a855f7"],
  [1, 2, "#f6c453"],
  [0, 2, "#ff4d6d"],
];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// FIX 3: EffectComposer/Bloom removed — @react-three/postprocessing not installed
// FIX 4: gl prop is a plain object, NOT a factory function
// ─────────────────────────────────────────────────────────────────────────────
export default function MultiverseCanvas({ activeId, onNodeSelect, data }) {
  const timelines = Object.values(data);

  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 3, 16], fov: 50 }}
        gl={{
          antialias:          true,
          alpha:              false,
          toneMapping:        THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          outputColorSpace:   THREE.SRGBColorSpace,
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#020104"]} />

        <ambientLight intensity={0.12} />
        <pointLight position={[ 0,  8, 6]} intensity={2.5} color="#c084fc" />
        <pointLight position={[-9, -4, 4]} intensity={1.5} color="#818cf8" />
        <pointLight position={[ 9, -3, 4]} intensity={1.4} color="#f6c453" />

        <SpaceDust count={3200} />

        {WAVE_PAIRS.map(([a, b, col], i) => (
          <GravitationalWave key={i} from={POSITIONS[a]} to={POSITIONS[b]} color={col} />
        ))}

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
          enablePan={false}
          enableZoom
          enableDamping
          dampingFactor={0.04}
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


