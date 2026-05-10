from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.entities import Recommendation, Result, Specialization
from app.services.scoring_service import category_fit


def build_reason(category: str, ai_analysis: dict[str, Any]) -> str:
    for path in ai_analysis.get("career_paths", []):
        if category in path.get("specialization_categories", []):
            return path.get("why_match", "Это направление соответствует вашему профилю интересов и сильным сторонам.")
    return "Эта специальность соответствует вашему профилю интересов, ценностей и когнитивного стиля."


async def create_recommendations(
    session: AsyncSession, result: Result, scores: dict[str, Any], ai_analysis: dict[str, Any]
) -> list[Recommendation]:
    fit = category_fit(scores)
    result.raw_scores["category_fit"] = {key: round(value, 1) for key, value in fit.items()}
    statement = select(Specialization).options(selectinload(Specialization.university))
    specializations = list((await session.scalars(statement)).all())
    ranked = sorted(
        specializations,
        key=lambda specialization: (
            fit.get(specialization.category, 50)
            + (3 if specialization.grant_available else 0)
            - min(specialization.tuition_cost / 1000000, 2)
        ),
        reverse=True,
    )
    recommendations: list[Recommendation] = []
    for rank, specialization in enumerate(ranked, start=1):
        base_score = fit.get(specialization.category, 60)
        match_score = max(45, min(99, round(base_score + (4 if specialization.grant_available else -1), 1)))
        recommendation = Recommendation(
            result_id=result.id,
            specialization_id=specialization.id,
            match_score=match_score,
            reason_ru=build_reason(specialization.category, ai_analysis),
            rank=rank,
        )
        session.add(recommendation)
        recommendations.append(recommendation)
    await session.commit()
    return recommendations
