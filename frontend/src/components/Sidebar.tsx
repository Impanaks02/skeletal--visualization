import { useAppStore, type RenderMode, type AppMode } from '@/stores';

const RENDER_MODES: { value: RenderMode; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'wireframe', label: 'Wireframe' },
  { value: 'xray', label: 'X-Ray' },
];

const APP_MODES: { value: AppMode; label: string }[] = [
  { value: 'live', label: 'Live' },
  { value: 'lesson', label: 'Lesson' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'compare', label: 'Compare' },
  { value: 'rom', label: 'ROM' },
];

export function Sidebar() {
  const { renderMode, setRenderMode, appMode, setAppMode, showLabels, setShowLabels } =
    useAppStore();

  return (
    <aside className="flex flex-col gap-4 w-48 bg-gray-900/80 backdrop-blur border-r border-gray-700 p-3 shrink-0">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Mode</p>
        <div className="flex flex-col gap-1">
          {APP_MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => setAppMode(m.value)}
              className={`text-left px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                appMode === m.value
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
          Render
        </p>
        <div className="flex flex-col gap-1">
          {RENDER_MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => setRenderMode(m.value)}
              className={`text-left px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                renderMode === m.value
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">
          Overlays
        </p>
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300">
          <input
            type="checkbox"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.target.checked)}
            className="accent-indigo-500"
          />
          Anatomy labels
        </label>
      </div>
    </aside>
  );
}
