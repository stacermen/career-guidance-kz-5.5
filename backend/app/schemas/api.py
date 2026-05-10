from typing import Any

from pydantic import BaseModel, Field


class SessionCreate(BaseModel):
    name: str | None = Field(default=None, max_length=120)
    age: int | None = Field(default=None, ge=10, le=80)
    education_level: str | None = Field(default=None, max_length=120)


class SessionOut(BaseModel):
    session_id: str


class QuestionOut(BaseModel):
    id: int
    test_slug: str
    order_num: int
    text_ru: str
    question_type: str
    options: dict[str, Any]


class TestOut(BaseModel):
    id: int
    slug: str
    title_ru: str
    title_en: str
    description_ru: str
    category: str
    questions: list[QuestionOut]


class AnswerIn(BaseModel):
    question_id: int
    value: Any


class AnswersBatch(BaseModel):
    session_id: str
    answers: list[AnswerIn]


class AnalyzeIn(BaseModel):
    session_id: str
    answers: list[AnswerIn] = []


class UniversityOut(BaseModel):
    id: int
    name_ru: str
    name_en: str
    city: str
    website: str
    logo_url: str | None
    specialization_count: int = 0


class SpecializationOut(BaseModel):
    id: int
    university_id: int
    code: str
    name_ru: str
    name_en: str
    description_ru: str
    category: str
    grant_available: bool
    tuition_cost: int
    university: UniversityOut | None = None


class RecommendationOut(BaseModel):
    id: int
    match_score: float
    reason_ru: str
    rank: int
    specialization: SpecializationOut


class ResultOut(BaseModel):
    session_id: str
    raw_scores: dict[str, Any]
    ai_analysis: dict[str, Any]
    traits: dict[str, Any]
    recommendations: list[RecommendationOut]


class ChatIn(BaseModel):
    session_id: str
    message: str = Field(min_length=1, max_length=2000)
