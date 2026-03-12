import { useFrame } from '@/contexts/FrameProvider';

interface TopBarProps {
  onUpload: (file: File) => void;
}

export function TopBar({ onUpload }: TopBarProps) {
  const { startWebcam, stopWebcam, source } = useFrame();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
    e.target.value = '';
  }

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-gray-900/80 backdrop-blur border-b border-gray-700 shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-white tracking-tight">SkeleViz</span>
        <span className="text-xs text-gray-400">Anatomy Visualizer</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => void startWebcam()}
          disabled={source === 'webcam'}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm rounded transition-colors"
        >
          Webcam
        </button>
        <button
          onClick={stopWebcam}
          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors"
        >
          Stop
        </button>

        <label className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded cursor-pointer transition-colors">
          Upload
          <input
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>
    </header>
  );
}
