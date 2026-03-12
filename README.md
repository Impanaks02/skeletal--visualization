# SkeleViz

Real-time 3-D skeletal visualization for K-12 anatomy education.
Point a webcam at a student, upload a video clip, or drop in a photo — SkeleViz detects the pose with MediaPipe, maps it onto a rigged 3-D skeleton, and overlays full anatomy labels in the browser.

---

## Project Structure

```
skeletal/
├── frontend/               # React 18 + Vite + TypeScript + Three.js
│   └── src/
│       ├── components/     # UI shell (TopBar, Sidebar, BottomBar)
│       ├── contexts/       # FrameProvider — unified input source context
│       ├── hooks/          # useWebcam, usePoseLandmarker, usePoseLoop
│       ├── stores/         # Zustand — render mode, app mode, FPS
│       ├── three/          # R3F Canvas, SkeletonMesh, BoneCylinder, JointSphere
│       ├── utils/          # normalizeLandmarks, computeJointAngles, smoothLandmarks
│       └── modes/          # Education modes (lesson / quiz / compare / ROM)
│
├── backend/                # FastAPI + SQLModel + PostgreSQL + Redis
│   └── app/
│       ├── models/         # Student, Session, PoseSnapshot (SQLModel)
│       ├── routers/        # /auth, /sessions, /students
│       └── auth/           # PyJWT helpers
│
├── docker-compose.yml      # Postgres + Redis + API container
├── package.json            # pnpm workspace root — `pnpm dev` starts everything
└── pnpm-workspace.yaml
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI framework | React 18, TypeScript, Vite 6 |
| 3-D rendering | Three.js 0.169, React Three Fiber, Drei |
| Pose detection | MediaPipe Tasks Vision (WASM, GPU delegate) |
| State | Zustand 5 |
| Styling | Tailwind CSS v3 |
| Backend | FastAPI, SQLModel, Alembic, AsyncPG |
| Database | PostgreSQL 16 |
| Cache / queue | Redis 7 |
| Auth | PyJWT (HS256) |
| Monorepo | pnpm workspaces |

---

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 20 |
| pnpm | ≥ 9 (`npm i -g pnpm`) |
| Python | ≥ 3.12 (backend only) |
| Docker | any recent version (backend + DB) |

---

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

```bash
# Frontend
cp .env.example frontend/.env.local

# Backend
cp .env.example backend/.env
```

Edit the copied files as needed (the defaults work for local development).

### 3. Start everything

```bash
pnpm dev
```

This runs **both** the Vite dev server (http://localhost:5173) and Uvicorn
(http://localhost:8000) concurrently via `concurrently`.

> **First launch** — the browser will download the MediaPipe WASM bundle and
> the pose model (~8 MB). This happens once; subsequent loads are cached.

### 4. Start only the frontend (no Python required)

```bash
pnpm --filter frontend dev
```

The pose estimation and 3-D renderer work entirely in the browser.
The backend is only needed for saving sessions / tracking progress.

---

## Backend (Docker)

Spin up Postgres + Redis and the API container with a single command:

```bash
docker compose up -d
```

Run Alembic migrations after the DB is healthy:

```bash
cd backend
python -m alembic upgrade head
```

Or through the pnpm filter:

```bash
pnpm --filter backend migrate
```

---

## Development Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start frontend + backend concurrently |
| `pnpm build` | Production build of the frontend |
| `pnpm lint` | ESLint across the frontend |
| `pnpm format` | Prettier across all TS/TSX/PY files |
| `pnpm --filter backend migrate` | Run Alembic head migration |
| `pnpm --filter backend migrate:gen -- "msg"` | Generate new migration |

---

## How the Pose Pipeline Works

```
Webcam / Video file / Image
         │
         ▼
   FrameProvider           (React context — normalises all input sources)
         │
         ▼
  usePoseLandmarker        (MediaPipe Tasks Vision — 33 landmarks @ GPU speed)
         │
         ▼
  normalizeLandmarks       (centre on mid-hip, scale to unit torso)
  smoothLandmarks          (EMA α=0.7 — removes jitter)
  computeJointAngles       (dot-product bone vectors → degrees)
         │
         ▼
  SkeletonRenderer         (React Three Fiber <Canvas>)
    ├── SkeletonMesh        (joint spheres + bone cylinders)
    └── OrbitControls       (orbit / pan / zoom)
```

---

## Camera & Input Sources

| Source | How to activate |
|---|---|
| Webcam | Click **Webcam** in the top bar |
| Video file | Click **Upload** → pick an `.mp4` / `.webm` |
| Static image | Click **Upload** → pick any image format |

All three funnel through `FrameProvider` — the pose loop doesn't care which
source is active.

---

## Render Modes

| Mode | Description |
|---|---|
| **Solid** | Phong-shaded with environment lighting |
| **Wireframe** | Mesh edges only |
| **X-Ray** | Depth-test off, semi-transparent — bones show through |

---

## License

MIT
