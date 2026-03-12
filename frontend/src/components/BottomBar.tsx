import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { useAppStore } from '@/stores';

const JOINT_LABELS = [
  'Nose', 'L.Eye In', 'L.Eye', 'L.Eye Out', 'R.Eye In', 'R.Eye', 'R.Eye Out',
  'L.Ear', 'R.Ear', 'Mouth L', 'Mouth R',
  'L.Shoulder', 'R.Shoulder', 'L.Elbow', 'R.Elbow',
  'L.Wrist', 'R.Wrist', 'L.Pinky', 'R.Pinky', 'L.Index', 'R.Index', 'L.Thumb', 'R.Thumb',
  'L.Hip', 'R.Hip', 'L.Knee', 'R.Knee',
  'L.Ankle', 'R.Ankle', 'L.Heel', 'R.Heel', 'L.Foot', 'R.Foot',
];

interface BottomBarProps {
  landmarks: NormalizedLandmark[];
  detected: boolean;
}

export function BottomBar({ landmarks, detected }: BottomBarProps) {
  const fps = useAppStore((s) => s.fps);

  return (
    <footer className="flex items-center gap-3 px-4 py-2 bg-gray-900/80 backdrop-blur border-t border-gray-700 shrink-0 overflow-x-auto scrollbar-thin">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-xs font-mono text-teal-400">{fps} fps</span>
        <span className="text-xs text-gray-500">|</span>
        <span className={`text-xs font-mono ${detected ? 'text-green-400' : 'text-red-400'}`}>
          {detected ? 'pose detected' : 'no pose'}
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto">
        {landmarks.slice(0, 33).map((lm, i) => {
          const v = lm.visibility ?? 0;
          const color =
            v > 0.8 ? 'bg-green-500' : v > 0.5 ? 'bg-amber-500' : 'bg-red-500';
          return (
            <div
              key={i}
              title={`${JOINT_LABELS[i] ?? i}: ${(v * 100).toFixed(0)}%`}
              className={`w-2 h-4 rounded-sm shrink-0 cursor-default ${color}`}
              style={{ opacity: 0.4 + v * 0.6 }}
            />
          );
        })}
      </div>
    </footer>
  );
}
