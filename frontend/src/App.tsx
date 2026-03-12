import { useFrame } from '@/contexts/FrameProvider';
import { usePoseLoop } from '@/hooks/usePoseLoop';
import { useAppStore } from '@/stores';
import { SkeletonRenderer } from '@/three';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { BottomBar } from '@/components/BottomBar';

/**
 * Inner component — must be inside <FrameProvider> so hooks can access context.
 */
function AppInner() {
  const { uploadFile, isReady, error: frameError, source } = useFrame();
  const { landmarks, detected, poseReady, poseError } = usePoseLoop();
  const renderMode = useAppStore((s) => s.renderMode);

  const statusMsg = poseError ?? frameError;

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-950 text-gray-100">
      <TopBar onUpload={uploadFile} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Main canvas area */}
        <main className="relative flex-1">
          <SkeletonRenderer
            landmarks={landmarks}
            renderMode={renderMode}
            className="w-full h-full"
          />

          {/* Overlay: loading / waiting state */}
          {(!isReady || !poseReady) && !statusMsg && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-gray-900/70 rounded-xl px-6 py-4 text-center">
                {!isReady ? (
                  <>
                    <p className="text-gray-300 text-sm mb-2">No input source active</p>
                    <p className="text-gray-500 text-xs">
                      Click <span className="text-indigo-400 font-semibold">Webcam</span> or upload
                      a file to start
                    </p>
                  </>
                ) : (
                  <p className="text-gray-400 text-sm">
                    {source === 'webcam'
                      ? 'Loading pose model…'
                      : 'Initialising…'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Overlay: error */}
          {statusMsg && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-red-900/80 border border-red-500 rounded-lg px-4 py-2 text-sm text-red-200 pointer-events-none">
              {statusMsg}
            </div>
          )}

          {/* Overlay: no pose detected */}
          {isReady && poseReady && !detected && !statusMsg && (
            <div className="absolute top-3 right-3 bg-amber-900/60 border border-amber-600 rounded px-3 py-1 text-xs text-amber-300 pointer-events-none">
              No pose in frame
            </div>
          )}
        </main>
      </div>

      <BottomBar landmarks={landmarks} detected={detected} />
    </div>
  );
}

export default AppInner;
