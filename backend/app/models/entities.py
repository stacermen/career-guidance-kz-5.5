from datetime import datetime
from typing import Any
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(UUID(as_uuid=False), unique=True, index=True, default=lambda: str(uuid4()))
    name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    education_level: Mapped[str | None] = mapped_column(String(120), nullable=True)


class Test(Base):
    __tablename__ = "tests"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    title_ru: Mapped[str] = mapped_column(String(220))
    title_en: Mapped[str] = mapped_column(String(220))
    description_ru: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(80))

    questions: Mapped[list["Question"]] = relationship(back_populates="test", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(primary_key=True)
    test_id: Mapped[int] = mapped_column(ForeignKey("tests.id", ondelete="CASCADE"), index=True)
    order_num: Mapped[int] = mapped_column(Integer)
    text_ru: Mapped[str] = mapped_column(Text)
    question_type: Mapped[str] = mapped_column(String(24))
    options: Mapped[dict[str, Any]] = mapped_column(JSONB, default=dict)

    test: Mapped[Test] = relationship(back_populates="questions")
    answers: Mapped[list["Answer"]] = relationship(back_populates="question", cascade="all, delete-orphan")


class Answer(Base):
    __tablename__ = "answers"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(UUID(as_uuid=False), index=True)
    question_id: Mapped[int] = mapped_column(ForeignKey("questions.id", ondelete="CASCADE"), index=True)
    value: Mapped[Any] = mapped_column(JSONB)
    answered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    question: Mapped[Question] = relationship(back_populates="answers")


class Result(Base):
    __tablename__ = "results"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(UUID(as_uuid=False), unique=True, index=True)
    raw_scores: Mapped[dict[str, Any]] = mapped_column(JSONB)
    ai_analysis: Mapped[str] = mapped_column(Text)
    traits: Mapped[dict[str, Any]] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    recommendations: Mapped[list["Recommendation"]] = relationship(
        back_populates="result", cascade="all, delete-orphan"
    )


class University(Base):
    __tablename__ = "universities"

    id: Mapped[int] = mapped_column(primary_key=True)
    name_ru: Mapped[str] = mapped_column(String(260), unique=True)
    name_en: Mapped[str] = mapped_column(String(260))
    city: Mapped[str] = mapped_column(String(80), index=True)
    website: Mapped[str] = mapped_column(String(300))
    logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    specializations: Mapped[list["Specialization"]] = relationship(
        back_populates="university", cascade="all, delete-orphan"
    )


class Specialization(Base):
    __tablename__ = "specializations"

    id: Mapped[int] = mapped_column(primary_key=True)
    university_id: Mapped[int] = mapped_column(ForeignKey("universities.id", ondelete="CASCADE"), index=True)
    code: Mapped[str] = mapped_column(String(40), index=True)
    name_ru: Mapped[str] = mapped_column(String(260))
    name_en: Mapped[str] = mapped_column(String(260))
    description_ru: Mapped[str] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(80), index=True)
    grant_available: Mapped[bool] = mapped_column(Boolean, default=True)
    tuition_cost: Mapped[int] = mapped_column(Integer)

    university: Mapped[University] = relationship(back_populates="specializations")
    recommendations: Mapped[list["Recommendation"]] = relationship(back_populates="specialization")


class Recommendation(Base):
    __tablename__ = "recommendations"

    id: Mapped[int] = mapped_column(primary_key=True)
    result_id: Mapped[int] = mapped_column(ForeignKey("results.id", ondelete="CASCADE"), index=True)
    specialization_id: Mapped[int] = mapped_column(ForeignKey("specializations.id", ondelete="CASCADE"), index=True)
    match_score: Mapped[float] = mapped_column(Float)
    reason_ru: Mapped[str] = mapped_column(Text)
    rank: Mapped[int] = mapped_column(Integer)

    result: Mapped[Result] = relationship(back_populates="recommendations")
    specialization: Mapped[Specialization] = relationship(back_populates="recommendations")
