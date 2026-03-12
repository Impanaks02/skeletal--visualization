# SkeleViz — Implementation Plan

This document tracks every module in the project: what's done, what's in
progress, and what comes next. Update this file as work progresses.

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Complete — merged, working |
| 🔧 | In progress — code exists, needs testing / polish |
| 🔲 | Not started |

---

## Phase 1 — Foundation (Current)

> Goal: live skeleton renders in the browser end-to-end.

### Monorepo & Tooling ✅

| Item | File(s) | Status |
|------|---------|--------|
| pnpm workspace | `pnpm-workspace.yaml` | ✅ |
| Workspace packages | `frontend/`, `backend/` | ✅ |
| Root dev script (`concurrently`) | `package.json` | ✅ |
| Environment template | `.env.example` | ✅ |
| Prettier config | `.prettierrc` | ✅ |
| Husky pre-commit | `.husky/` | ✅ |
| lint-staged | `package.json` | ✅ |
| `.gitignore` | `.gitignore` | ✅ |

---

### Camera / Input Module ✅

| Item | File(s) | Status |
|------|---------|--------|
| `useWebcam` hook | `frontend/src/hooks/useWebcam/` | ✅ |
| Webcam start / stop | — | ✅ |
| Video file upload | `FrameProvider` | ✅ |
| Static image upload | `FrameProvider` | ✅ |
| `FrameProvider` context | `frontend/src/contexts/FrameProvider/` | ✅ |
| Unified `isReady` + `error` state | — | ✅ |

---

### Pose Estimation Module ✅

| Item | File(s) | Status |
|------|---------|--------|
| `usePoseLandmarker` hook | `frontend/src/hooks/usePoseLandmarker/` | ✅ |
| `FilesetResolver` → WASM CDN | — | ✅ |
| VIDEO mode (live feed) | — | ✅ |
| IMAGE mode (static) | — | ✅ |
| 33 normalised landmarks | — | ✅ |
| World landmarks array | — | ✅ |
| GPU delegate (auto-fallback CPU) | — | ✅ |
| EMA jitter filter (`smoothLandmarks`) | `frontend/src/utils/landmarks.ts` | ✅ |

---

### Data Pipeline ✅

| Item | File(s) | Status |
|------|---------|--------|
| `normalizeLandmarks` (centre + scale) | `utils/landmarks.ts` | ✅ |
| `computeJointAngles` (dot product) | `utils/landmarks.ts` | ✅ |
| `smoothLandmarks` (EMA α=0.7) | `utils/landmarks.ts` | ✅ |
| `BONE_CONNECTIONS` (33-kp pairs) | `utils/landmarks.ts` | ✅ |
| `POSE_LANDMARKS` index map | `utils/landmarks.ts` | ✅ |
| `usePoseLoop` rAF-driven loop | `frontend/src/hooks/usePoseLoop.ts` | ✅ |
| FPS counter | `usePoseLoop` → Zustand store | ✅ |

---

### Three.js Skeleton Renderer ✅

| Item | File(s) | Status |
|------|---------|--------|
| R3F `<Canvas>` wrapper | `frontend/src/three/SkeletonRenderer.tsx` | ✅ |
| `SkeletonMesh` component | `frontend/src/three/SkeletonMesh.tsx` | ✅ |
| Joint spheres (confidence radius) | `SkeletonMesh → JointSphere` | ✅ |
| Bone cylinders between joints | `SkeletonMesh → BoneCylinder` | ✅ |
| Confidence colour coding | green > 0.8 / amber 0.5–0.8 / red < 0.5 | ✅ |
| Solid render mode | Phong + Environment | ✅ |
| Wireframe render mode | — | ✅ |
| X-Ray render mode (depth-test off) | — | ✅ |
| Drei `OrbitControls` | — | ✅ |
| `Environment` preset lighting | — | ✅ |
| `Grid` ground plane | — | ✅ |
| Coordinate system flip (y-up) | `SkeletonMesh` | ✅ |

---

### UI Shell ✅

| Item | File(s) | Status |
|------|---------|--------|
| Left sidebar | `components/Sidebar.tsx` | ✅ |
| Mode switcher (Live/Lesson/Quiz/Compare/ROM) | `Sidebar` | ✅ |
| Render mode switcher | `Sidebar` | ✅ |
| Anatomy labels toggle | `Sidebar` | ✅ |
| Top bar | `components/TopBar.tsx` | ✅ |
| Webcam / Stop / Upload buttons | `TopBar` | ✅ |
| Bottom bar | `components/BottomBar.tsx` | ✅ |
| FPS counter | `BottomBar` | ✅ |
| Per-landmark confidence readout | `BottomBar` | ✅ |
| "No pose in frame" overlay | `App.tsx` | ✅ |
| Loading / idle state overlay | `App.tsx` | ✅ |
| Error banner | `App.tsx` | ✅ |
| Zustand store | `frontend/src/stores/useAppStore.ts` | ✅ |

---

### Backend Scaffold ✅

| Item | File(s) | Status |
|------|---------|--------|
| FastAPI app | `backend/app/main.py` | ✅ |
| SQLModel models (Student, Session, PoseSnapshot) | `backend/app/models/` | ✅ |
| `POST /sessions` | `backend/app/routers/sessions.py` | ✅ |
| `GET /students/{id}/progress` | `backend/app/routers/students.py` | ✅ |
| JWT auth (PyJWT) | `backend/app/auth/__init__.py` | ✅ |
| `POST /auth/token` (login) | `backend/app/routers/auth.py` | ✅ |
| Async DB engine (asyncpg) | `backend/app/db.py` | ✅ |
| Alembic setup | `backend/alembic/` | ✅ |
| `docker-compose.yml` (Postgres + Redis + API) | `docker-compose.yml` | ✅ |
| `Dockerfile` (API) | `backend/Dockerfile` | ✅ |

---

## Phase 2 — Anatomy Overlays

> Goal: labels in 3-D space, toggled by body system.

| Item | File(s) | Status |
|------|---------|--------|
| `BoneLabel` component (Drei `<Html>`) | `frontend/src/components/BoneLabel.tsx` | 🔲 |
| Latin + common name per bone | bone metadata JSON | 🔲 |
| Axial skeleton toggle | `Sidebar` + store | 🔲 |
| Appendicular skeleton toggle | `Sidebar` + store | 🔲 |
| Individual joint toggle | `Sidebar` + store | 🔲 |
| Confidence-based label colour | `BoneLabel` | 🔲 |

---

## Phase 3 — Education Modes

> Each mode is a self-contained component under `frontend/src/modes/`.

### Lesson Mode 🔲

| Item | Status |
|------|--------|
| Highlight single bone | 🔲 |
| Bone name + description panel | 🔲 |
| Teacher sidebar control (set active bone) | 🔲 |

### Quiz Mode 🔲

| Item | Status |
|------|--------|
| Random bone highlight | 🔲 |
| Student multi-choice label list | 🔲 |
| Score tracking (Zustand) | 🔲 |

### Pose Compare Mode 🔲

| Item | Status |
|------|--------|
| Load reference pose JSON | 🔲 |
| Ghost skeleton overlay | 🔲 |
| Per-joint angular diff computation | 🔲 |
| Colour-code deviations > 10° | 🔲 |

### ROM Mode 🔲

| Item | Status |
|------|--------|
| Record min/max joint angle over window | 🔲 |
| Arc meshes showing range | 🔲 |
| Live readout panel | 🔲 |

---

## Phase 4 — Export & Reporting

| Item | Status |
|------|--------|
| Screenshot via `html2canvas` | 🔲 |
| jsPDF report with joint angle table | 🔲 |
| Record / Stop / Export buttons in TopBar | 🔲 |

---

## Phase 5 — Backend Integration

| Item | Status |
|------|--------|
| Save session from frontend (`POST /sessions`) | 🔲 |
| Display ROM history from API | 🔲 |
| Student login flow | 🔲 |
| JWT token storage (`localStorage`) | 🔲 |

---

## Phase 6 — Polish & Performance

| Item | Status |
|------|--------|
| WASM preload hint in `index.html` | 🔲 |
| GPU delegate fallback to CPU with user notice | 🔲 |
| Responsive layout (tablet) | 🔲 |
| Keyboard shortcuts | 🔲 |
| Dark / light theme toggle | 🔲 |
| Unit tests (Vitest) for data pipeline utils | 🔲 |
| E2E tests (Playwright) | 🔲 |
| CI pipeline (GitHub Actions) | 🔲 |

---

## File Tree (reference)

```
skeletal/
├── .env.example
├── .gitignore
├── .husky/
├── .prettierrc
├── README.md
├── PLAN.md                        ← this file
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── components/
│       │   ├── BottomBar.tsx
│       │   ├── Sidebar.tsx
│       │   └── TopBar.tsx
│       ├── contexts/
│       │   └── FrameProvider/
│       │       ├── FrameProvider.tsx
│       │       └── index.ts
│       ├── hooks/
│       │   ├── usePoseLandmarker/
│       │   │   ├── usePoseLandmarker.ts
│       │   │   └── index.ts
│       │   ├── useWebcam/
│       │   │   ├── useWebcam.ts
│       │   │   └── index.ts
│       │   └── usePoseLoop.ts
│       ├── modes/                 ← Phase 3 (empty)
│       ├── stores/
│       │   ├── useAppStore.ts
│       │   └── index.ts
│       ├── three/
│       │   ├── SkeletonMesh.tsx
│       │   ├── SkeletonRenderer.tsx
│       │   └── index.ts
│       └── utils/
│           └── landmarks.ts
│
└── backend/
    ├── Dockerfile
    ├── requirements.txt
    ├── package.json
    ├── alembic.ini
    ├── alembic/
    │   ├── env.py
    │   ├── script.py.mako
    │   └── versions/
    └── app/
        ├── __init__.py
        ├── main.py
        ├── db.py
        ├── auth/
        │   └── __init__.py
        ├── models/
        │   └── __init__.py
        └── routers/
            ├── __init__.py
            ├── auth.py
            ├── sessions.py
            └── students.py
```

---

## Next Steps (what to do next)

1. **Run the dev server** — `pnpm dev` — confirm the skeleton renders live.
2. **Phase 2** — Add `BoneLabel` anatomy overlays.
3. **Phase 3** — Build education modes one at a time (Lesson first, easiest).
4. **Phase 4** — Wire up export (screenshot + PDF).
5. **Phase 5** — Connect frontend save flow to the backend API.
6. **Phase 6** — Tests, CI, performance.
