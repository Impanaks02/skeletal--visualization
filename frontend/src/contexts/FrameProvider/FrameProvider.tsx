import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import { useWebcam } from '@/hooks/useWebcam';

export type InputSource = 'webcam' | 'video' | 'image';

export interface FrameContextValue {
  /** The active input source */
  source: InputSource;
  /** Ref to the underlying <video> element (webcam or video file) */
  videoRef: React.RefObject<HTMLVideoElement>;
  /** Ref to the underlying <img> element (static image) */
  imageRef: React.RefObject<HTMLImageElement>;
  /** True once the media is loaded and ready for inference */
  isReady: boolean;
  error: string | null;
  /** Switch to webcam */
  startWebcam: () => Promise<void>;
  stopWebcam: () => void;
  /** Upload a video or image File */
  uploadFile: (file: File) => void;
}

const FrameContext = createContext<FrameContextValue | null>(null);

export function FrameProvider({ children }: { children: ReactNode }) {
  const [source, setSource] = useState<InputSource>('webcam');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement>(null);

  const webcam = useWebcam({ width: 1280, height: 720 });

  // Mirror webcam readiness
  useEffect(() => {
    if (source === 'webcam') setIsReady(webcam.state === 'active');
  }, [source, webcam.state]);

  useEffect(() => {
    if (source === 'webcam' && webcam.error) setError(webcam.error);
  }, [source, webcam.error]);

  const startWebcam = useCallback(async () => {
    setSource('webcam');
    setIsReady(false);
    setError(null);
    await webcam.start();
  }, [webcam]);

  const stopWebcam = useCallback(() => {
    webcam.stop();
    setIsReady(false);
  }, [webcam]);

  const uploadFile = useCallback(
    (file: File) => {
      setError(null);
      setIsReady(false);
      webcam.stop();

      const url = URL.createObjectURL(file);

      if (file.type.startsWith('image/')) {
        setSource('image');
        if (imageRef.current) {
          imageRef.current.onload = () => {
            setIsReady(true);
          };
          imageRef.current.onerror = () => {
            setError('Failed to load image');
          };
          imageRef.current.src = url;
        }
      } else if (file.type.startsWith('video/')) {
        setSource('video');
        if (webcam.videoRef.current) {
          const vid = webcam.videoRef.current;
          vid.src = url;
          vid.loop = true;
          vid.onloadeddata = () => {
            void vid.play();
            setIsReady(true);
          };
          vid.onerror = () => setError('Failed to load video');
        }
      } else {
        setError('Unsupported file type. Use an image or video.');
      }
    },
    [webcam],
  );

  return (
    <FrameContext.Provider
      value={{
        source,
        videoRef: webcam.videoRef,
        imageRef,
        isReady,
        error,
        startWebcam,
        stopWebcam,
        uploadFile,
      }}
    >
      {/* Hidden media elements — rendered here so refs are always valid */}
      <video
        ref={webcam.videoRef}
        playsInline
        muted
        className="sr-only absolute"
        aria-hidden="true"
      />
      <img ref={imageRef} className="sr-only absolute" alt="" aria-hidden="true" />
      {children}
    </FrameContext.Provider>
  );
}

export function useFrame(): FrameContextValue {
  const ctx = useContext(FrameContext);
  if (!ctx) throw new Error('useFrame must be used inside <FrameProvider>');
  return ctx;
}
