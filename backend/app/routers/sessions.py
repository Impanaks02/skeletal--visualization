import json
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db import get_session
from app.models import Session, PoseSnapshot
from app.auth import decode_token
from pydantic import BaseModel
from datetime import datetime


class CreateSessionRequest(BaseModel):
    notes: str | None = None


class PoseSnapshotRequest(BaseModel):
    landmarks_json: str
    joint_angles_json: str


router = APIRouter()


@router.post("", status_code=201)
async def create_session(
    body: CreateSessionRequest,
    student_id: str = Depends(decode_token),
    db: AsyncSession = Depends(get_session),
):
    session = Session(student_id=int(student_id), notes=body.notes)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


@router.post("/{session_id}/snapshots", status_code=201)
async def add_snapshot(
    session_id: int,
    body: PoseSnapshotRequest,
    student_id: str = Depends(decode_token),
    db: AsyncSession = Depends(get_session),
):
    result = await db.exec(select(Session).where(Session.id == session_id))
    sess = result.first()
    if not sess or sess.student_id != int(student_id):
        raise HTTPException(status_code=404, detail="Session not found")

    snap = PoseSnapshot(
        session_id=session_id,
        landmarks_json=body.landmarks_json,
        joint_angles_json=body.joint_angles_json,
    )
    db.add(snap)
    await db.commit()
    await db.refresh(snap)
    return snap


@router.patch("/{session_id}/end")
async def end_session(
    session_id: int,
    student_id: str = Depends(decode_token),
    db: AsyncSession = Depends(get_session),
):
    result = await db.exec(select(Session).where(Session.id == session_id))
    sess = result.first()
    if not sess or sess.student_id != int(student_id):
        raise HTTPException(status_code=404, detail="Session not found")
    sess.ended_at = datetime.utcnow()
    db.add(sess)
    await db.commit()
    return {"ended_at": sess.ended_at}
