# AI Career Guidance Kazakhstan

Полноценная full-stack платформа психологической профориентации для школьников и студентов Казахстана. Приложение проводит 5 модулей психометрической оценки, рассчитывает профиль пользователя, формирует AI-анализ через Claude и рекомендует университетские специальности Казахстана с фильтрами по городу и направлению.

## Стек

- Frontend: React 18, Vite, TypeScript, TailwindCSS, Radix primitives, Framer Motion, React Router v6, Axios
- Backend: Python 3.11+, FastAPI, SQLAlchemy 2.0 async, asyncpg, PostgreSQL 15, Alembic, Pydantic v2
- AI: Anthropic Messages API, модель `claude-sonnet-4-20250514`
- Инфраструктура: Docker Compose, Nginx reverse proxy

## Быстрый запуск

```bash
cp .env.example .env
# укажите ANTHROPIC_API_KEY для реального AI-анализа, иначе будет использован безопасный fallback
docker compose up --build
```

Откройте http://localhost:8080.

## Локальная разработка

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
pytest
```

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
```

## API

- `POST /api/session` — создать анонимную сессию
- `POST /api/answers` — сохранить пакет ответов
- `POST /api/analyze` — запустить анализ и рекомендации
- `GET /api/results/{session_id}` — получить сохранённые результаты
- `GET /api/universities` — список университетов с фильтрами
- `GET /api/specializations` — список специальностей с фильтрами
- `POST /api/chat` — SSE-чат с AI-консультантом
- `GET /api/results/{session_id}/pdf` — скачать PDF
- `GET /api/health` — health check

## Данные

При старте backend создаёт таблицы и наполняет базу 15 реальными университетами Казахстана и 60 программами бакалавриата по направлениям IT, Engineering, Medicine, Economics, Law, Pedagogy и Arts.
