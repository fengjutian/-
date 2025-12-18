
import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { GestureState } from '../types';

const PARTICLE_COUNT = 4000;
const GOLD = new THREE.Color('#FFD700');
const RED = new THREE.Color('#E0115F');
const GREEN = new THREE.Color('#22c55e');

const ParticleSystem: React.FC<{ gesture: GestureState }> = ({ gesture }) => {
  const sphereRef = useRef<THREE.InstancedMesh>(null);
  const boxRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();

  // Pre-calculate target positions for Explode and Tree
  const nebulaPositions = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 15 + Math.random() * 20;
      return new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    });
  }, []);

  const treePositions = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const height = 18;
      const y = (i / PARTICLE_COUNT) * height - height/2;
      const progress = (y + height/2) / height;
      const radius = (1 - progress) * 6;
      const angle = progress * Math.PI * 40 + (i % 3) * (Math.PI * 2 / 3);
      
      const noise = (Math.random() - 0.5) * 0.8;
      return new THREE.Vector3(
        (radius + noise) * Math.cos(angle),
        y,
        (radius + noise) * Math.sin(angle)
      );
    });
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = useMemo(() => {
    return Array.from({ length: PARTICLE_COUNT }, () => {
      const r = Math.random();
      if (r < 0.4) return GOLD;
      if (r < 0.7) return RED;
      return GREEN;
    });
  }, []);

  // Update loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const targets = gesture === GestureState.TREE ? treePositions : nebulaPositions;

    [sphereRef, boxRef].forEach((meshRef) => {
      if (!meshRef.current) return;
      
      for (let i = 0; i < PARTICLE_COUNT / 2; i++) {
        const index = meshRef === sphereRef ? i : i + PARTICLE_COUNT / 2;
        const target = targets[index];
        
        // Dynamic lerping
        dummy.position.lerp(target, 0.05);
        
        // Add subtle floating animation
        dummy.position.y += Math.sin(time + index) * 0.02;
        dummy.position.x += Math.cos(time * 0.5 + index) * 0.02;
        
        // Rotation
        dummy.rotation.x += 0.01;
        dummy.rotation.y += 0.01;

        // Scaling effect based on gesture
        const scale = gesture === GestureState.TREE ? 0.15 : 0.25;
        dummy.scale.setScalar(scale);

        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    });
  });

  // Initial color setup
  useEffect(() => {
    if (sphereRef.current && boxRef.current) {
      for (let i = 0; i < PARTICLE_COUNT / 2; i++) {
        sphereRef.current.setColorAt(i, colors[i]);
        boxRef.current.setColorAt(i, colors[i + PARTICLE_COUNT / 2]);
      }
      sphereRef.current.instanceColor!.needsUpdate = true;
      boxRef.current.instanceColor!.needsUpdate = true;
    }
  }, [colors]);

  return (
    <group>
      <instancedMesh ref={sphereRef} args={[undefined, undefined, PARTICLE_COUNT / 2]}>
        <sphereGeometry args={[0.5, 12, 12]} />
        <meshStandardMaterial metalness={1} roughness={0.1} />
      </instancedMesh>
      <instancedMesh ref={boxRef} args={[undefined, undefined, PARTICLE_COUNT / 2]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial metalness={1} roughness={0.1} />
      </instancedMesh>
      
      {/* Christmas Tree Star */}
      {gesture === GestureState.TREE && <GoldenStar />}
    </group>
  );
};

const GoldenStar: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.02;
      meshRef.current.position.y = 9.5 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 9.5, 0]}>
      <octahedronGeometry args={[1.5, 0]} />
      <meshStandardMaterial 
        color="#FFD700" 
        emissive="#FFD700" 
        emissiveIntensity={2} 
        metalness={1} 
        roughness={0} 
      />
    </mesh>
  );
};

const Scene: React.FC<{ gesture: GestureState }> = ({ gesture }) => {
  return (
    <Canvas camera={{ position: [0, 0, 40], fov: 45 }}>
      <color attach="background" args={['#000']} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#fff" />
      <pointLight position={[-10, -10, -10]} intensity={1} color="#FFD700" />
      
      <ParticleSystem gesture={gesture} />

      <EffectComposer multisampling={4}>
        <Bloom 
          intensity={1.5} 
          luminanceThreshold={0.1} 
          luminanceSmoothing={0.9} 
          radius={0.8}
        />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;
