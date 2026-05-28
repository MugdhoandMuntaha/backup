import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function FloatingGeometry({ position, geometry = 'octahedron', color = '#00f5ff', scale = 1, speed = 1 }) {
  const meshRef = useRef();
  const materialRef = useRef();

  const geometryComponent = useMemo(() => {
    switch (geometry) {
      case 'torus':
        return <torusGeometry args={[1, 0.4, 16, 32]} />;
      case 'icosahedron':
        return <icosahedronGeometry args={[1, 0]} />;
      case 'dodecahedron':
        return <dodecahedronGeometry args={[1, 0]} />;
      case 'torusKnot':
        return <torusKnotGeometry args={[0.8, 0.3, 64, 16]} />;
      case 'cone':
        return <coneGeometry args={[1, 1.5, 6]} />;
      case 'box':
        return <boxGeometry args={[1.2, 1.2, 1.2]} />;
      default:
        return <octahedronGeometry args={[1, 0]} />;
    }
  }, [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime() * speed;
    meshRef.current.rotation.x = t * 0.3;
    meshRef.current.rotation.y = t * 0.5;
    meshRef.current.rotation.z = t * 0.2;
    meshRef.current.position.y = position[1] + Math.sin(t * 0.8) * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      {geometryComponent}
      <meshStandardMaterial
        ref={materialRef}
        color={color}
        metalness={0.8}
        roughness={0.15}
        transparent
        opacity={0.6}
        wireframe={false}
        envMapIntensity={2}
      />
    </mesh>
  );
}
