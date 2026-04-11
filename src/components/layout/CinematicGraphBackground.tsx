'use client';

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { createNoise3D } from 'simplex-noise';

// --- Particle Config ---
const COUNT = 600;
const RADIUS = 4.5;
const MAX_LINES = 1200;
const CONNECTION_DIST = 1.3;

const noise3D = createNoise3D();

function KnowledgeGraph() {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  // Initial Data
  const { positions, colors, sizes, targetPositions, velocities } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const targetPositions = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT * 3);

    const color1 = new THREE.Color('#8b5cf6'); // Violet
    const color2 = new THREE.Color('#00e5ff'); // Cyan
    const color3 = new THREE.Color('#ffffff'); // White

    for (let i = 0; i < COUNT; i++) {
      // Start in a tight ball
      const phi = Math.acos(-1 + (2 * i) / COUNT);
      const theta = Math.sqrt(COUNT * Math.PI) * phi;
      
      // Target position
      const r = RADIUS * (0.4 + Math.random() * 0.6);
      targetPositions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
      targetPositions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      targetPositions[i * 3 + 2] = r * Math.cos(phi);

      // Current position starts near center
      positions[i * 3] = targetPositions[i * 3] * 0.1;
      positions[i * 3 + 1] = targetPositions[i * 3 + 1] * 0.1;
      positions[i * 3 + 2] = targetPositions[i * 3 + 2] * 0.1;

      // Color
      const mix = Math.random();
      let c = color1;
      if (mix > 0.8) c = color3;
      else if (mix > 0.4) c = color2;
      
      // Slightly vary color intensity
      c.toArray(colors, i * 3);

      sizes[i] = Math.random() * 2 + 1;
      
      // velocities
      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;
    }
    return { positions, colors, sizes, targetPositions, velocities };
  }, []);

  const linePositions = useMemo(() => new Float32Array(MAX_LINES * 2 * 3), []);
  const lineColors = useMemo(() => new Float32Array(MAX_LINES * 2 * 3), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!pointsRef.current || !linesRef.current) return;

    const positionsArr = pointsRef.current.geometry.attributes.position.array as Float32Array;

    // Bloom factor for slow cinematic expansion
    const bloom = 1 - Math.exp(-t * 0.4);

    // Explode and organic movement
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const tx = targetPositions[i3] * bloom;
      const ty = targetPositions[i3 + 1] * bloom;
      const tz = targetPositions[i3 + 2] * bloom;

      const nx = noise3D(tx * 0.5, ty * 0.5, t * 0.05);
      const ny = noise3D(ty * 0.5, tz * 0.5, t * 0.05);
      const nz = noise3D(tz * 0.5, tx * 0.5, t * 0.05);

      const realTargetX = tx + nx * 0.5;
      const realTargetY = ty + ny * 0.5;
      const realTargetZ = tz + nz * 0.5;

      // Smoother Spring physics
      const ax = (realTargetX - positionsArr[i3]) * 0.01;
      const ay = (realTargetY - positionsArr[i3 + 1]) * 0.01;
      const az = (realTargetZ - positionsArr[i3 + 2]) * 0.01;

      velocities[i3] = (velocities[i3] + ax) * 0.85;
      velocities[i3 + 1] = (velocities[i3 + 1] + ay) * 0.85;
      velocities[i3 + 2] = (velocities[i3 + 2] + az) * 0.85;

      positionsArr[i3] += velocities[i3];
      positionsArr[i3 + 1] += velocities[i3 + 1];
      positionsArr[i3 + 2] += velocities[i3 + 2];
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    // Update Lines
    let lineIdx = 0;
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = positionsArr[i * 3] - positionsArr[j * 3];
        const dy = positionsArr[i * 3 + 1] - positionsArr[j * 3 + 1];
        const dz = positionsArr[i * 3 + 2] - positionsArr[j * 3 + 2];
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < CONNECTION_DIST * CONNECTION_DIST && lineIdx < MAX_LINES) {
          const l3 = lineIdx * 6;
          
          // Pos 1
          linePositions[l3] = positionsArr[i * 3];
          linePositions[l3 + 1] = positionsArr[i * 3 + 1];
          linePositions[l3 + 2] = positionsArr[i * 3 + 2];
          // Pos 2
          linePositions[l3 + 3] = positionsArr[j * 3];
          linePositions[l3 + 4] = positionsArr[j * 3 + 1];
          linePositions[l3 + 5] = positionsArr[j * 3 + 2];

          // Alpha fade based on distance
          const alpha = 1 - Math.sqrt(distSq) / CONNECTION_DIST;
          const c1 = colors.slice(i * 3, i * 3 + 3);
          const c2 = colors.slice(j * 3, j * 3 + 3);

          lineColors[l3] = c1[0] * alpha;
          lineColors[l3 + 1] = c1[1] * alpha;
          lineColors[l3 + 2] = c1[2] * alpha;
          lineColors[l3 + 3] = c2[0] * alpha;
          lineColors[l3 + 4] = c2[1] * alpha;
          lineColors[l3 + 5] = c2[2] * alpha;

          lineIdx++;
        }
      }
    }
    
    // Clear remaining lines
    for (let i = lineIdx; i < MAX_LINES; i++) {
      const l3 = i * 6;
      linePositions[l3] = linePositions[l3 + 1] = linePositions[l3 + 2] = 0;
      linePositions[l3 + 3] = linePositions[l3 + 4] = linePositions[l3 + 5] = 0;
      lineColors[l3] = lineColors[l3 + 1] = lineColors[l3 + 2] = 0;
      lineColors[l3 + 3] = lineColors[l3 + 4] = lineColors[l3 + 5] = 0;
    }

    linesRef.current.geometry.attributes.position.needsUpdate = true;
    linesRef.current.geometry.attributes.color.needsUpdate = true;
    linesRef.current.geometry.setDrawRange(0, lineIdx * 2);
  });

  return (
    <group>
      {/* Points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={COUNT}
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            count={COUNT}
            args={[colors, 3]}
          />
          <bufferAttribute
            attach="attributes-size"
            count={COUNT}
            args={[sizes, 1]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Lines */}
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={MAX_LINES * 2}
            args={[linePositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            count={MAX_LINES * 2}
            args={[lineColors, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

    </group>
  );
}

function SceneSetup() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.z = 7;
  }, [camera]);
  return null;
}

export default function CinematicGraphBackground() {
  return (
    <div className="fixed inset-0 w-full h-full z-0 bg-[#020309] overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <color attach="background" args={['#020309']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#8b5cf6" />
        <pointLight position={[-10, -10, -10]} intensity={1.5} color="#00e5ff" />
        
        <KnowledgeGraph />
        <SceneSetup />
        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={5} 
          maxDistance={25} 
          autoRotate 
          autoRotateSpeed={0.2} 
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}
