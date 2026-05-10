from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.database import get_db
from app.models.entities import Specialization, University
from app.schemas.api import SpecializationOut, UniversityOut

router = APIRouter(tags=["catalog"])


@router.get("/universities", response_model=list[UniversityOut])
async def list_universities(
    city: str | None = None,
    category: str | None = None,
    search: str | None = None,
    db: AsyncSession = Depends(get_db),
) -> list[UniversityOut]:
    statement = select(University, func.count(Specialization.id)).join(Specialization).group_by(University.id)
    if city and city != "All":
        statement = statement.where(University.city == city)
    if category and category != "All":
        statement = statement.where(Specialization.category == category)
    if search:
        statement = statement.where(University.name_ru.ilike(f"%{search}%"))
    rows = (await db.execute(statement.order_by(University.city, University.name_ru))).all()
    return [
        UniversityOut(
            id=university.id,
            name_ru=university.name_ru,
            name_en=university.name_en,
            city=university.city,
            website=university.website,
            logo_url=university.logo_url,
            specialization_count=count,
        )
        for university, count in rows
    ]


@router.get("/specializations", response_model=list[SpecializationOut])
async def list_specializations(
    city: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> list[SpecializationOut]:
    statement = select(Specialization).options(selectinload(Specialization.university)).join(University)
    if city and city != "All":
        statement = statement.where(University.city == city)
    if category and category != "All":
        statement = statement.where(Specialization.category == category)
    specializations = list((await db.scalars(statement.order_by(Specialization.category, Specialization.name_ru))).all())
    return [
        SpecializationOut(
            id=item.id,
            university_id=item.university_id,
            code=item.code,
            name_ru=item.name_ru,
            name_en=item.name_en,
            description_ru=item.description_ru,
            category=item.category,
            grant_available=item.grant_available,
            tuition_cost=item.tuition_cost,
            university=UniversityOut(
                id=item.university.id,
                name_ru=item.university.name_ru,
                name_en=item.university.name_en,
                city=item.university.city,
                website=item.university.website,
                logo_url=item.university.logo_url,
                specialization_count=0,
            ),
        )
        for item in specializations
    ]
