import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

function VideoPlane() {
  const meshRef = useRef();

  const videoTexture = useMemo(() => {
    const video = document.createElement("video");

    video.src = "/videos/moni-message.mp4";
    video.crossOrigin = "Anonymous";
    video.loop = true;
    video.muted = false;
    video.playsInline = true;

    video.play().catch(() => {
      console.log("Autoplay blocked until user interaction");
    });

    return new THREE.VideoTexture(video);
  }, []);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2.2, 1.3]} />

      <meshBasicMaterial
        map={videoTexture}
        transparent
        opacity={0.9}
        toneMapped={false}
      />
    </mesh>
  );
}

function HologramBox() {
  const ref = useRef();

  useFrame(() => {
    if (!ref.current) return;

    ref.current.rotation.y += 0.003;
    ref.current.rotation.x += 0.001;
  });

  return (
    <Float
      speed={2}
      rotationIntensity={0.4}
      floatIntensity={1.5}
    >
      <group ref={ref}>
        {/* Outer hologram cube */}
        <mesh>
          <boxGeometry args={[3, 3, 3]} />

          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={2}
            transparent
            opacity={0.12}
            wireframe
          />
        </mesh>

        {/* Inner video */}
        <VideoPlane />
      </group>
    </Float>
  );
}

export default function HologramCube() {
  return (
    <div className="w-full h-screen">
      <Canvas camera={{ position: [0, 0, 7] }}>
        <ambientLight intensity={0.4} />

        <pointLight
          position={[3, 3, 3]}
          intensity={10}
          color="#60a5fa"
        />

        <pointLight
          position={[-3, -3, -3]}
          intensity={5}
          color="#ec4899"
        />

        <HologramBox />

        <OrbitControls
          enableZoom={false}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}