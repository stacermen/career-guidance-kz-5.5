from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import analyze, answers, chat, sessions, tests, universities
from app.core import get_settings
from app.db.database import AsyncSessionLocal
from app.db.seed_data import seed_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with AsyncSessionLocal() as session:
        await seed_all(session)
    yield


settings = get_settings()
app = FastAPI(title="Career Guidance Kazakhstan API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api = FastAPI()
api.include_router(sessions.router)
api.include_router(tests.router)
api.include_router(answers.router)
api.include_router(analyze.router)
api.include_router(universities.router)
api.include_router(chat.router)


@api.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.mount("/api", api)
