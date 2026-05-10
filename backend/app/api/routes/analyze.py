import json

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.entities import Answer, Question, Recommendation, Result
from app.schemas.api import AnalyzeIn, AnswersBatch, RecommendationOut, ResultOut, SpecializationOut, UniversityOut
from app.services.ai_service import analyze_with_claude
from app.services.pdf_service import generate_result_pdf
from app.services.recommendation_service import create_recommendations
from app.services.scoring_service import category_fit, compute_scores

router = APIRouter(tags=["analysis"])


async def persist_answers(payload: AnswersBatch, db: AsyncSession) -> None:
    question_ids = [answer.question_id for answer in payload.answers]
    if question_ids:
        await db.execute(
            delete(Answer).where(Answer.session_id == payload.session_id, Answer.question_id.in_(question_ids))
        )
    for answer in payload.answers:
        db.add(Answer(session_id=payload.session_id, question_id=answer.question_id, value=answer.value))
    await db.commit()


async def load_answer_map(session_id: str, db: AsyncSession) -> dict[int, object]:
    rows = (await db.execute(select(Answer.question_id, Answer.value).where(Answer.session_id == session_id))).all()
    return {question_id: value for question_id, value in rows}


async def load_question_lookup(db: AsyncSession) -> dict[int, dict[str, object]]:
    questions = list((await db.scalars(select(Question).options(selectinload(Question.test)))).all())
    return {
        question.id: {
            "test_slug": question.test.slug,
            "question_type": question.question_type,
            "options": question.options,
            "text_ru": question.text_ru,
        }
        for question in questions
    }


def recommendation_out(recommendation: Recommendation) -> RecommendationOut:
    specialization = recommendation.specialization
    university = specialization.university
    return RecommendationOut(
        id=recommendation.id,
        match_score=recommendation.match_score,
        reason_ru=recommendation.reason_ru,
        rank=recommendation.rank,
        specialization=SpecializationOut(
            id=specialization.id,
            university_id=specialization.university_id,
            code=specialization.code,
            name_ru=specialization.name_ru,
            name_en=specialization.name_en,
            description_ru=specialization.description_ru,
            category=specialization.category,
            grant_available=specialization.grant_available,
            tuition_cost=specialization.tuition_cost,
            university=UniversityOut(
                id=university.id,
                name_ru=university.name_ru,
                name_en=university.name_en,
                city=university.city,
                website=university.website,
                logo_url=university.logo_url,
                specialization_count=0,
            ),
        ),
    )


@router.post("/analyze", response_model=ResultOut)
async def analyze(payload: AnalyzeIn, db: AsyncSession = Depends(get_db)) -> ResultOut:
    if payload.answers:
        await persist_answers(AnswersBatch(session_id=payload.session_id, answers=payload.answers), db)
    answer_map = await load_answer_map(payload.session_id, db)
    if not answer_map:
        raise HTTPException(status_code=400, detail="Нет ответов для анализа")
    scores = compute_scores(answer_map, await load_question_lookup(db))
    scores["category_fit"] = {key: round(value, 1) for key, value in category_fit(scores).items()}
    ai_analysis = await analyze_with_claude(scores)

    old_result = await db.scalar(select(Result).where(Result.session_id == payload.session_id))
    if old_result:
        await db.execute(delete(Recommendation).where(Recommendation.result_id == old_result.id))
        await db.delete(old_result)
        await db.commit()

    result = Result(
        session_id=payload.session_id,
        raw_scores=scores,
        ai_analysis=json.dumps(ai_analysis, ensure_ascii=False),
        traits=ai_analysis,
    )
    db.add(result)
    await db.commit()
    await db.refresh(result)
    await create_recommendations(db, result, scores, ai_analysis)
    recommendations = list(
        (
            await db.scalars(
                select(Recommendation)
                .where(Recommendation.result_id == result.id)
                .options(
                    selectinload(Recommendation.specialization).selectinload(
                        recommendation_model_university()
                    )
                )
                .order_by(Recommendation.rank)
                .limit(12)
            )
        ).all()
    )
    return ResultOut(
        session_id=result.session_id,
        raw_scores=scores,
        ai_analysis=ai_analysis,
        traits=ai_analysis,
        recommendations=[recommendation_out(item) for item in recommendations],
    )


def recommendation_model_university():
    from app.models.entities import Specialization

    return Specialization.university


@router.get("/results/{session_id}", response_model=ResultOut)
async def get_result(session_id: str, db: AsyncSession = Depends(get_db)) -> ResultOut:
    result = await db.scalar(select(Result).where(Result.session_id == session_id))
    if not result:
        raise HTTPException(status_code=404, detail="Результат не найден")
    recommendations = list(
        (
            await db.scalars(
                select(Recommendation)
                .where(Recommendation.result_id == result.id)
                .options(selectinload(Recommendation.specialization).selectinload(recommendation_model_university()))
                .order_by(Recommendation.rank)
            )
        ).all()
    )
    return ResultOut(
        session_id=result.session_id,
        raw_scores=result.raw_scores,
        ai_analysis=result.traits,
        traits=result.traits,
        recommendations=[recommendation_out(item) for item in recommendations],
    )


@router.get("/results/{session_id}/pdf")
async def get_pdf(session_id: str, db: AsyncSession = Depends(get_db)) -> Response:
    result = await db.scalar(select(Result).where(Result.session_id == session_id))
    if not result:
        raise HTTPException(status_code=404, detail="Результат не найден")
    pdf_bytes = generate_result_pdf(session_id, result.traits, result.raw_scores)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="career-results-{session_id}.pdf"'},
    )
