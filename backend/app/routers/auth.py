from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db import get_session
from app.models import Student
from app.auth import verify_password, create_access_token, hash_password
from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


router = APIRouter()


@router.post("/register", status_code=201)
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_session)):
    existing = await db.exec(select(Student).where(Student.email == body.email))
    if existing.first():
        raise HTTPException(status_code=400, detail="Email already registered")
    student = Student(
        name=body.name,
        email=body.email,
        hashed_password=hash_password(body.password),
    )
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return {"id": student.id, "email": student.email}


@router.post("/token")
async def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_session),
):
    result = await db.exec(select(Student).where(Student.email == form.username))
    student = result.first()
    if not student or not verify_password(form.password, student.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad credentials")
    token = create_access_token(str(student.id))
    return {"access_token": token, "token_type": "bearer"}
