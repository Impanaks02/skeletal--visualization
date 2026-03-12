import { useRef, useState, useCallback, useEffect } from 'react';
import {
  PoseLandmarker,
  FilesetResolver,
  type PoseLandmarkerResult,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import { smoothLandmarks } from '@/utils/landmarks';

export type PoseRunningMode = 'VIDEO' | 'IMAGE';

export interface UsePoseLandmarkerReturn {
  /** Landmarks in normalized image coords (x,y in [0,1]) */
  landmarks: NormalizedLandmark[];
  /** Landmarks in 3-D world coords (metres from hip centre) */
  worldLandmarks: NormalizedLandmark[];
  /** Pose detected in the last frame */
  detected: boolean;
  /** Model is loaded and ready */
  ready: boolean;
  error: string | null;
  /**
   * Run inference on a single frame.
   * Pass a <video> or <img> element. `timestampMs` is required for VIDEO mode.
   */
  detect: (
    source: HTMLVideoElement | HTMLImageElement,
    timestampMs?: number,
  ) => void;
}

const MEDIAPIPE_CDN =
  import.meta.env.VITE_MEDIAPIPE_CDN ??
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';

export function usePoseLandmarker(
  mode: PoseRunningMode = 'VIDEO',
): UsePoseLandmarkerReturn {
  const landmarkerRef = useRef<PoseLandmarker | null>(null);
  const prevLandmarks = useRef<NormalizedLandmark[] | null>(null);

  const [landmarks, setLandmarks] = useState<NormalizedLandmark[]>([]);
  const [worldLandmarks, setWorldLandmarks] = useState<NormalizedLandmark[]>([]);
  const [detected, setDetected] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialise the landmarker once
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_CDN);

        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: mode,
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        if (!cancelled) {
          landmarkerRef.current = landmarker;
          setReady(true);
        } else {
          landmarker.close();
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load PoseLandmarker';
          setError(msg);
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
      setReady(false);
    };
  }, [mode]);

  const handleResult = useCallback((result: PoseLandmarkerResult) => {
    if (!result.landmarks.length) {
      setDetected(false);
      return;
    }
    setDetected(true);

    const raw = result.landmarks[0];
    const smoothed = smoothLandmarks(raw, prevLandmarks.current);
    prevLandmarks.current = smoothed;

    setLandmarks(smoothed);
    setWorldLandmarks(result.worldLandmarks[0] ?? []);
  }, []);

  const detect = useCallback(
    (source: HTMLVideoElement | HTMLImageElement, timestampMs?: number) => {
      const lm = landmarkerRef.current;
      if (!lm) return;

      try {
        if (mode === 'VIDEO') {
          const ts = timestampMs ?? performance.now();
          const result = lm.detectForVideo(source as HTMLVideoElement, ts);
          handleResult(result);
        } else {
          const result = lm.detect(source as HTMLImageElement);
          handleResult(result);
        }
      } catch {
        // Swallow per-frame errors to avoid flooding console
      }
    },
    [mode, handleResult],
  );

  return { landmarks, worldLandmarks, detected, ready, error, detect };
}
