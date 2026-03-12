import { create } from 'zustand';

export type RenderMode = 'solid' | 'wireframe' | 'xray';
export type AppMode = 'live' | 'lesson' | 'quiz' | 'compare' | 'rom';

interface AppState {
  renderMode: RenderMode;
  appMode: AppMode;
  showLabels: boolean;
  fps: number;
  setRenderMode: (m: RenderMode) => void;
  setAppMode: (m: AppMode) => void;
  setShowLabels: (v: boolean) => void;
  setFps: (v: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  renderMode: 'solid',
  appMode: 'live',
  showLabels: true,
  fps: 0,
  setRenderMode: (renderMode) => set({ renderMode }),
  setAppMode: (appMode) => set({ appMode }),
  setShowLabels: (showLabels) => set({ showLabels }),
  setFps: (fps) => set({ fps }),
}));
