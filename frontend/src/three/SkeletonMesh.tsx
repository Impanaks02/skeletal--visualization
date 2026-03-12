import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { BONE_CONNECTIONS } from '@/utils/landmarks';
import type { RenderMode } from '@/stores/useAppStore';

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

function confidenceColor(visibility: number | undefined | null): THREE.Color {
  const v = visibility ?? 0;
  if (v > 0.8) return new THREE.Color('#22c55e');  // green
  if (v > 0.5) return new THREE.Color('#f59e0b');  // amber
  return new THREE.Color('#ef4444');               // red
}

// ---------------------------------------------------------------------------
// JointSphere
// ---------------------------------------------------------------------------

interface JointSphereProps {
  landmark: NormalizedLandmark;
  renderMode: RenderMode;
}

function JointSphere({ landmark, renderMode }: JointSphereProps) {
  const vis = landmark.visibility ?? 0;
  const radius = 0.025 + vis * 0.025;
  const color = confidenceColor(vis);

  const material = useMemo(() => {
    if (renderMode === 'xray') {
      return new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.7,
        depthTest: false,
      });
    }
    return new THREE.MeshPhongMaterial({
      color,
      wireframe: renderMode === 'wireframe',
    });
  }, [renderMode, color]);

  return (
    <mesh
      position={[landmark.x, landmark.y, landmark.z ?? 0]}
      renderOrder={renderMode === 'xray' ? 999 : 0}
    >
      <sphereGeometry args={[radius, 8, 8]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// BoneCylinder
// ---------------------------------------------------------------------------

interface BoneCylinderProps {
  start: NormalizedLandmark;
  end: NormalizedLandmark;
  renderMode: RenderMode;
}

function BoneCylinder({ start, end, renderMode }: BoneCylinderProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { position, quaternion, length } = useMemo(() => {
    const s = new THREE.Vector3(start.x, start.y, start.z ?? 0);
    const e = new THREE.Vector3(end.x, end.y, end.z ?? 0);
    const diff = new THREE.Vector3().subVectors(e, s);
    const len = diff.length();
    const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);

    // Orient the cylinder (default along Y) to point from start → end
    const axis = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(axis, diff.normalize());

    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  const avgVis = ((start.visibility ?? 0) + (end.visibility ?? 0)) / 2;
  const color = confidenceColor(avgVis);

  const material = useMemo(() => {
    if (renderMode === 'xray') {
      return new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.5,
        depthTest: false,
      });
    }
    return new THREE.MeshPhongMaterial({
      color,
      wireframe: renderMode === 'wireframe',
    });
  }, [renderMode, color]);

  if (length < 0.001) return null;

  return (
    <mesh
      ref={meshRef}
      position={position}
      quaternion={quaternion}
      renderOrder={renderMode === 'xray' ? 998 : 0}
    >
      <cylinderGeometry args={[0.012, 0.012, length, 6]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// SkeletonMesh — main component
// ---------------------------------------------------------------------------

interface SkeletonMeshProps {
  landmarks: NormalizedLandmark[];
  renderMode: RenderMode;
}

export function SkeletonMesh({ landmarks, renderMode }: SkeletonMeshProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Auto-rotate very slightly to show 3-D depth when no interaction
  useFrame((_state, delta) => {
    // Rotation disabled — user controls via OrbitControls
    void delta;
  });

  if (!landmarks.length) return null;

  // Flip coordinate conventions: MediaPipe has y-down + z-into-screen
  // Three.js: y-up, z-toward-camera. We already normalised; just flip y.
  const pts: NormalizedLandmark[] = landmarks.map((lm) => ({
    x: lm.x,
    y: -lm.y,
    z: -(lm.z ?? 0),
    visibility: lm.visibility,
  }));

  return (
    <group ref={groupRef}>
      {/* Bone cylinders — drawn first so spheres sit on top */}
      {BONE_CONNECTIONS.map(([a, b]) => {
        const s = pts[a];
        const e = pts[b];
        if (!s || !e) return null;
        return (
          <BoneCylinder
            key={`bone-${a}-${b}`}
            start={s}
            end={e}
            renderMode={renderMode}
          />
        );
      })}
      {/* Joint spheres */}
      {pts.map((lm, i) => (
        <JointSphere key={`joint-${i}`} landmark={lm} renderMode={renderMode} />
      ))}
    </group>
  );
}
