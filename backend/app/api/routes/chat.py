from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.models.entities import Result
from app.schemas.api import ChatIn
from app.services.ai_service import chat_stream

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("")
async def chat(payload: ChatIn, db: AsyncSession = Depends(get_db)) -> StreamingResponse:
    result = await db.scalar(select(Result).where(Result.session_id == payload.session_id))
    if not result:
        raise HTTPException(status_code=404, detail="Результаты ещё не найдены")

    async def event_stream():
        async for chunk in chat_stream(payload.message, {"scores": result.raw_scores, "analysis": result.traits}):
            safe = chunk.replace("\n", " ")
            yield f"data: {safe}\n\n"
        yield "event: done\ndata: [DONE]\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
