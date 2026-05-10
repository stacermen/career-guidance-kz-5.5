from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.entities import Test
from app.schemas.api import QuestionOut, TestOut

router = APIRouter(prefix="/tests", tags=["tests"])


@router.get("", response_model=list[TestOut])
async def list_tests(db: AsyncSession = Depends(get_db)) -> list[TestOut]:
    tests = list(
        (
            await db.scalars(
                select(Test).options(selectinload(Test.questions)).order_by(Test.id)
            )
        ).all()
    )
    output: list[TestOut] = []
    for test in tests:
        questions = sorted(test.questions, key=lambda question: question.order_num)
        output.append(
            TestOut(
                id=test.id,
                slug=test.slug,
                title_ru=test.title_ru,
                title_en=test.title_en,
                description_ru=test.description_ru,
                category=test.category,
                questions=[
                    QuestionOut(
                        id=question.id,
                        test_slug=test.slug,
                        order_num=question.order_num,
                        text_ru=question.text_ru,
                        question_type=question.question_type,
                        options=question.options,
                    )
                    for question in questions
                ],
            )
        )
    return output
