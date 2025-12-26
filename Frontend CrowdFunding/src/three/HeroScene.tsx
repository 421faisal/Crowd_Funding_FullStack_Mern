import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Animated floating sphere component
function AnimatedSphere({ 
  position, 
  color, 
  scale = 1,
  speed = 1,
  distort = 0.3 
}: { 
  position: [number, number, number]; 
  color: string; 
  scale?: number;
  speed?: number;
  distort?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2 * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 * speed;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Sphere ref={meshRef} args={[1, 64, 64]} position={position} scale={scale}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={distort}
          speed={2}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  );
}

// Particle system for background effect
function Particles({ count = 100 }: { count?: number }) {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return positions;
  }, [count]);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      pointsRef.current.rotation.x = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#4f6bed"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

// Main Three.js scene component
function Scene() {
  return (
    <>
      {/* Ambient lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="#4ade80" />
      
      {/* Animated spheres representing funding/growth */}
      <AnimatedSphere position={[-3, 1, -2]} color="#3b5fe8" scale={1.5} speed={0.8} distort={0.4} />
      <AnimatedSphere position={[3, -1, -3]} color="#22c55e" scale={1} speed={1.2} distort={0.5} />
      <AnimatedSphere position={[0, 2, -4]} color="#4f6bed" scale={0.8} speed={1} distort={0.3} />
      <AnimatedSphere position={[-2, -2, -2]} color="#4ade80" scale={0.6} speed={1.5} distort={0.6} />
      <AnimatedSphere position={[2.5, 1.5, -3]} color="#2563eb" scale={0.5} speed={0.9} distort={0.35} />
      
      {/* Particle background */}
      <Particles count={150} />
    </>
  );
}

// Main hero scene export
export default function HeroScene() {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
      
      {/* Gradient overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/90" />
    </div>
  );
}
