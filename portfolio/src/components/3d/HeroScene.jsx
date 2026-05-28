import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars, Float, Environment } from '@react-three/drei';
import FloatingGeometry from './FloatingGeometry';
import ParticleField from './ParticleField';

export default function HeroScene() {
  return (
    <Canvas
      className="hero-canvas"
      camera={{ position: [0, 0, 6], fov: 60 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        {/* Lighting */}
        <ambientLight intensity={0.2} />
        <directionalLight position={[5, 5, 5]} intensity={0.5} color="#ffffff" />
        <pointLight position={[-5, -3, 3]} intensity={0.8} color="#ff3333" />
        <pointLight position={[5, 3, -3]} intensity={0.6} color="#ff6b6b" />
        <pointLight position={[0, -5, 2]} intensity={0.4} color="#ffb84d" />

        {/* Stars background */}
        <Stars
          radius={50}
          depth={50}
          count={2500}
          factor={4}
          saturation={0}
          fade
          speed={0.5}
        />

        {/* Floating 3D Shapes */}
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
          <FloatingGeometry
            position={[-3, 1.5, -2]}
            geometry="torusKnot"
            color="#ff3333"
            scale={0.5}
            speed={0.3}
          />
        </Float>

        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
          <FloatingGeometry
            position={[3.5, -1, -1]}
            geometry="octahedron"
            color="#ff6b6b"
            scale={0.7}
            speed={0.5}
          />
        </Float>

        <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
          <FloatingGeometry
            position={[-2.5, -2, 0]}
            geometry="icosahedron"
            color="#ffb84d"
            scale={0.4}
            speed={0.4}
          />
        </Float>

        <Float speed={1.8} rotationIntensity={0.6} floatIntensity={0.5}>
          <FloatingGeometry
            position={[2, 2.5, -3]}
            geometry="dodecahedron"
            color="#ff3333"
            scale={0.35}
            speed={0.6}
          />
        </Float>

        <Float speed={1} rotationIntensity={0.3} floatIntensity={0.7}>
          <FloatingGeometry
            position={[4, 0.5, -2]}
            geometry="torus"
            color="#ff6b6b"
            scale={0.4}
            speed={0.35}
          />
        </Float>

        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.9}>
          <FloatingGeometry
            position={[-4, 0, -1]}
            geometry="cone"
            color="#ffb84d"
            scale={0.35}
            speed={0.45}
          />
        </Float>

        {/* Particle Field */}
        <ParticleField count={600} />

        {/* Environment for reflections */}
        <Environment preset="night" />
      </Suspense>
    </Canvas>
  );
}
