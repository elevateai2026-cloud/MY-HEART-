import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function VideoPlane() {
  const meshRef = useRef();

  const videoTexture = useMemo(() => {
    const video = document.createElement("video");

    video.src = "/videos/moni-message.mp4";
    video.crossOrigin = "anonymous";
    video.loop = true;
    video.muted = true;
    video.playsInline = true;

    const texture = new THREE.VideoTexture(video);

    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.format = THREE.RGBAFormat;

    video.play().catch(() => {
      console.log("Autoplay blocked");
    });

    return texture;
  }, []);

  useEffect(() => {
    return () => {
      if (videoTexture) {
        videoTexture.dispose();
      }
    };
  }, [videoTexture]);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2.3, 1.35]} />

      <meshBasicMaterial
        map={videoTexture}
        transparent
        opacity={0.95}
        toneMapped={false}
      />
    </mesh>
  );
}

function HologramBox() {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y += delta * 0.4;
    groupRef.current.rotation.x += delta * 0.12;
  });

  return (
    <Float
      speed={2}
      rotationIntensity={0.35}
      floatIntensity={1.2}
    >
      <group ref={groupRef}>
        {/* Outer Wireframe Cube */}
        <mesh>
          <boxGeometry args={[3, 3, 3]} />

          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.5}
            transparent
            opacity={0.12}
            wireframe
          />
        </mesh>

        {/* Inner Glow Sphere */}
        <mesh scale={0.9}>
          <sphereGeometry args={[1.1, 32, 32]} />

          <meshStandardMaterial
            color="#a855f7"
            emissive="#c084fc"
            emissiveIntensity={1.2}
            transparent
            opacity={0.08}
          />
        </mesh>

        {/* Video */}
        <VideoPlane />
      </group>
    </Float>
  );
}

export default function HologramCube() {
  return <HologramBox />;
}