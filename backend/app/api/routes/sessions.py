from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.models.entities import User
from app.schemas.api import SessionCreate, SessionOut

router = APIRouter(prefix="/session", tags=["session"])


@router.post("", response_model=SessionOut)
async def create_session(payload: SessionCreate, db: AsyncSession = Depends(get_db)) -> SessionOut:
    user = User(name=payload.name, age=payload.age, education_level=payload.education_level)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return SessionOut(session_id=user.session_id)
