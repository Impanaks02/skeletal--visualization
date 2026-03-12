import { useEffect, useRef } from 'react';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { usePoseLandmarker } from '@/hooks/usePoseLandmarker';
import { useFrame } from '@/contexts/FrameProvider';
import { normalizeLandmarks } from '@/utils/landmarks';
import { useAppStore } from '@/stores/useAppStore';

interface UsePoseLoopReturn {
  landmarks: NormalizedLandmark[];
  worldLandmarks: NormalizedLandmark[];
  detected: boolean;
  poseReady: boolean;
  poseError: string | null;
}

/**
 * Drives the MediaPipe inference loop using rAF.
 * Reads frames from FrameProvider, normalises output, updates the FPS store.
 */
export function usePoseLoop(): UsePoseLoopReturn {
  const { videoRef, imageRef, isReady, source } = useFrame();
  const setFps = useAppStore((s) => s.setFps);

  const mode = source === 'image' ? 'IMAGE' : 'VIDEO';
  const { landmarks, worldLandmarks, detected, ready, error, detect } = usePoseLandmarker(mode);

  const rafRef = useRef<number>(0);
  const fpsCounterRef = useRef({ frames: 0, last: performance.now() });

  useEffect(() => {
    if (!ready || !isReady) return;

    function tick() {
      const now = performance.now();

      if (source === 'image' && imageRef.current?.complete) {
        detect(imageRef.current, now);
      } else if (videoRef.current && !videoRef.current.paused) {
        detect(videoRef.current, now);
      }

      // FPS accounting
      fpsCounterRef.current.frames++;
      const elapsed = now - fpsCounterRef.current.last;
      if (elapsed >= 1000) {
        setFps(Math.round((fpsCounterRef.current.frames * 1000) / elapsed));
        fpsCounterRef.current.frames = 0;
        fpsCounterRef.current.last = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [ready, isReady, source, detect, videoRef, imageRef, setFps]);

  const normalised = normalizeLandmarks(landmarks);

  return {
    landmarks: normalised,
    worldLandmarks,
    detected,
    poseReady: ready,
    poseError: error,
  };
}
