from fastapi import APIRouter, Depends
from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.models.entities import Answer
from app.schemas.api import AnswersBatch

router = APIRouter(prefix="/answers", tags=["answers"])


@router.post("")
async def save_answers(payload: AnswersBatch, db: AsyncSession = Depends(get_db)) -> dict[str, int | str]:
    question_ids = [answer.question_id for answer in payload.answers]
    if question_ids:
        await db.execute(
            delete(Answer).where(Answer.session_id == payload.session_id, Answer.question_id.in_(question_ids))
        )
    for answer in payload.answers:
        db.add(Answer(session_id=payload.session_id, question_id=answer.question_id, value=answer.value))
    await db.commit()
    return {"status": "saved", "count": len(payload.answers)}
