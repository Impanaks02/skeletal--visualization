import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { SkeletonMesh } from './SkeletonMesh';
import type { RenderMode } from '@/stores/useAppStore';

interface SkeletonRendererProps {
  landmarks: NormalizedLandmark[];
  renderMode: RenderMode;
  className?: string;
}

export function SkeletonRenderer({ landmarks, renderMode, className }: SkeletonRendererProps) {
  return (
    <Canvas
      className={className}
      camera={{ position: [0, 0, 3], fov: 50, near: 0.01, far: 100 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, -5, -5]} intensity={0.3} />

      {/* Environment for reflections in solid mode */}
      {renderMode === 'solid' && <Environment preset="city" />}

      {/* Ground grid for spatial reference */}
      <Grid
        position={[0, -1.2, 0]}
        args={[6, 6]}
        cellColor="#334155"
        sectionColor="#1e293b"
        fadeDistance={8}
        infiniteGrid
      />

      {/* The actual skeleton */}
      <SkeletonMesh landmarks={landmarks} renderMode={renderMode} />

      {/* Camera controls */}
      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={0.5}
        maxDistance={10}
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}
