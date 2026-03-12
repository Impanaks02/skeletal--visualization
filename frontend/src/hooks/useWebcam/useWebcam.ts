import { useRef, useState, useCallback, useEffect } from 'react';

export type WebcamState = 'idle' | 'requesting' | 'active' | 'error' | 'stopped';

export interface UseWebcamOptions {
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export interface UseWebcamReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  state: WebcamState;
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
}

export function useWebcam(opts: UseWebcamOptions = {}): UseWebcamReturn {
  const { width = 1280, height = 720, facingMode = 'user' } = opts;

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<WebcamState>('idle');
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState('stopped');
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: width }, height: { ideal: height }, facingMode },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState('active');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access denied';
      setError(msg);
      setState('error');
    }
  }, [width, height, facingMode]);

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  return { videoRef, state, error, start, stop };
}
