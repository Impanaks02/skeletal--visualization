from datetime import datetime
from typing import Any
from sqlmodel import SQLModel, Field, Relationship


class Student(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    sessions: list["Session"] = Relationship(back_populates="student")


class Session(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    student_id: int = Field(foreign_key="student.id")
    started_at: datetime = Field(default_factory=datetime.utcnow)
    ended_at: datetime | None = None
    notes: str | None = None

    student: Student | None = Relationship(back_populates="sessions")
    snapshots: list["PoseSnapshot"] = Relationship(back_populates="session")


class PoseSnapshot(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    session_id: int = Field(foreign_key="session.id")
    captured_at: datetime = Field(default_factory=datetime.utcnow)
    landmarks_json: str  # JSON string of 33 landmarks
    joint_angles_json: str  # JSON string of JointAngles map

    session: Session | None = Relationship(back_populates="snapshots")
