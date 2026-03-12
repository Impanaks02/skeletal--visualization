import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A landmark with x/y/z in normalized device coords and visibility score */
export type Landmark = NormalizedLandmark;

/** Map of joint name to angle in degrees */
export type JointAngles = Record<string, number>;

// ---------------------------------------------------------------------------
// POSE_CONNECTIONS — MediaPipe BlazePose 33-keypoint skeleton
// ---------------------------------------------------------------------------

export const POSE_LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
} as const;

/** Pairs of landmark indices that define bones to render */
export const BONE_CONNECTIONS: [number, number][] = [
  // Torso
  [11, 12], [11, 23], [12, 24], [23, 24],
  // Left arm
  [11, 13], [13, 15], [15, 17], [15, 19], [15, 21],
  // Right arm
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22],
  // Left leg
  [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
  // Right leg
  [24, 26], [26, 28], [28, 30], [28, 32], [30, 32],
  // Head
  [0, 1], [1, 2], [2, 3], [3, 7],
  [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10],
];

// ---------------------------------------------------------------------------
// normalizeLandmarks
// ---------------------------------------------------------------------------

/**
 * Centers the skeleton on the mid-hip point and scales the torso height to 1.
 * World-space x/y/z are used for 3-D; the function copies visibility unchanged.
 */
export function normalizeLandmarks(landmarks: Landmark[]): Landmark[] {
  if (landmarks.length < 25) return landmarks;

  const lHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const rHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const lSho = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
  const rSho = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];

  // Center = mid-hip
  const cx = (lHip.x + rHip.x) / 2;
  const cy = (lHip.y + rHip.y) / 2;
  const cz = ((lHip.z ?? 0) + (rHip.z ?? 0)) / 2;

  // Scale = torso height (mid-shoulder to mid-hip)
  const midShoulderY = (lSho.y + rSho.y) / 2;
  const torsoH = Math.abs(cy - midShoulderY) || 1;

  return landmarks.map((lm) => ({
    x: (lm.x - cx) / torsoH,
    y: (lm.y - cy) / torsoH,
    z: ((lm.z ?? 0) - cz) / torsoH,
    visibility: lm.visibility,
  }));
}

// ---------------------------------------------------------------------------
// computeJointAngles
// ---------------------------------------------------------------------------

function vec(
  a: Landmark,
  b: Landmark,
): [number, number, number] {
  return [a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0)];
}

function angleBetween(
  v1: [number, number, number],
  v2: [number, number, number],
): number {
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const mag1 = Math.sqrt(v1[0] ** 2 + v1[1] ** 2 + v1[2] ** 2);
  const mag2 = Math.sqrt(v2[0] ** 2 + v2[1] ** 2 + v2[2] ** 2);
  const cosAngle = dot / (mag1 * mag2 + 1e-9);
  return Math.acos(Math.max(-1, Math.min(1, cosAngle))) * (180 / Math.PI);
}

/**
 * Computes joint angles at each named joint using dot-product of bone vectors.
 * The angles are the interior angle at the vertex joint (in degrees).
 */
export function computeJointAngles(landmarks: Landmark[]): JointAngles {
  if (landmarks.length < 33) return {};

  const L = landmarks;
  const L_SHO = POSE_LANDMARKS.LEFT_SHOULDER;
  const R_SHO = POSE_LANDMARKS.RIGHT_SHOULDER;
  const L_ELB = POSE_LANDMARKS.LEFT_ELBOW;
  const R_ELB = POSE_LANDMARKS.RIGHT_ELBOW;
  const L_WRI = POSE_LANDMARKS.LEFT_WRIST;
  const R_WRI = POSE_LANDMARKS.RIGHT_WRIST;
  const L_HIP = POSE_LANDMARKS.LEFT_HIP;
  const R_HIP = POSE_LANDMARKS.RIGHT_HIP;
  const L_KNE = POSE_LANDMARKS.LEFT_KNEE;
  const R_KNE = POSE_LANDMARKS.RIGHT_KNEE;
  const L_ANK = POSE_LANDMARKS.LEFT_ANKLE;
  const R_ANK = POSE_LANDMARKS.RIGHT_ANKLE;
  const L_HEE = POSE_LANDMARKS.LEFT_HEEL;
  const R_HEE = POSE_LANDMARKS.RIGHT_HEEL;

  const angle = (a: number, vertex: number, b: number) =>
    angleBetween(vec(L[a], L[vertex]), vec(L[b], L[vertex]));

  return {
    leftElbow:     angle(L_SHO, L_ELB, L_WRI),
    rightElbow:    angle(R_SHO, R_ELB, R_WRI),
    leftShoulder:  angle(L_ELB, L_SHO, L_HIP),
    rightShoulder: angle(R_ELB, R_SHO, R_HIP),
    leftHip:       angle(L_SHO, L_HIP, L_KNE),
    rightHip:      angle(R_SHO, R_HIP, R_KNE),
    leftKnee:      angle(L_HIP, L_KNE, L_ANK),
    rightKnee:     angle(R_HIP, R_KNE, R_ANK),
    leftAnkle:     angle(L_KNE, L_ANK, L_HEE),
    rightAnkle:    angle(R_KNE, R_ANK, R_HEE),
  };
}

// ---------------------------------------------------------------------------
// smoothLandmarks — exponential moving average
// ---------------------------------------------------------------------------

/**
 * Exponential moving average filter over landmark positions.
 * alpha=0.7 means 70% current frame, 30% previous → responsive with mild jitter suppression.
 * Returns `current` as-is when `prev` is null (first frame).
 */
export function smoothLandmarks(
  current: Landmark[],
  prev: Landmark[] | null,
  alpha = 0.7,
): Landmark[] {
  if (!prev || prev.length !== current.length) return current;
  return current.map((lm, i) => ({
    x: alpha * lm.x + (1 - alpha) * prev[i].x,
    y: alpha * lm.y + (1 - alpha) * prev[i].y,
    z: alpha * (lm.z ?? 0) + (1 - alpha) * (prev[i].z ?? 0),
    visibility: lm.visibility,
  }));
}
