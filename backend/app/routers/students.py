import json
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db import get_session
from app.models import Student, Session, PoseSnapshot
from app.auth import decode_token


router = APIRouter()


@router.get("/me")
async def get_me(
    student_id: str = Depends(decode_token),
    db: AsyncSession = Depends(get_session),
):
    result = await db.exec(select(Student).where(Student.id == int(student_id)))
    student = result.first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"id": student.id, "name": student.name, "email": student.email}


@router.get("/{id}/progress")
async def get_progress(
    id: int,
    student_id: str = Depends(decode_token),
    db: AsyncSession = Depends(get_session),
):
    """Return ROM history: per-session min/max joint angles."""
    if int(student_id) != id:
        raise HTTPException(status_code=403, detail="Forbidden")

    sessions_result = await db.exec(select(Session).where(Session.student_id == id))
    sessions = sessions_result.all()
    if not sessions:
        return {"sessions": []}

    history = []
    for sess in sessions:
        snaps_result = await db.exec(
            select(PoseSnapshot).where(PoseSnapshot.session_id == sess.id)
        )
        snaps = snaps_result.all()

        # Aggregate min/max per joint across all snapshots in this session
        rom: dict[str, dict[str, float]] = {}
        for snap in snaps:
            angles: dict[str, float] = json.loads(snap.joint_angles_json)
            for joint, angle in angles.items():
                if joint not in rom:
                    rom[joint] = {"min": angle, "max": angle}
                else:
                    rom[joint]["min"] = min(rom[joint]["min"], angle)
                    rom[joint]["max"] = max(rom[joint]["max"], angle)

        history.append(
            {
                "session_id": sess.id,
                "started_at": sess.started_at,
                "ended_at": sess.ended_at,
                "snapshot_count": len(snaps),
                "rom": rom,
            }
        )

    return {"sessions": history}
