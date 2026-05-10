import asyncio
import json
from typing import Any

from anthropic import AsyncAnthropic

from app.core import get_settings

SYSTEM_PROMPT = """
You are an expert career counselor and psychologist specializing in Kazakhstan's education system.
You will receive psychometric test results and produce a deep, personalized career analysis in Russian.
Output ONLY valid JSON. No markdown, no preamble.
"""


def fallback_analysis(scores: dict[str, Any]) -> dict[str, Any]:
    fit = scores.get("category_fit", {})
    top_categories = [item[0] for item in sorted(fit.items(), key=lambda item: item[1], reverse=True)[:3]]
    holland_code = scores.get("holland_code", "IAS")
    return {
        "personality_summary": (
            f"Ваш профиль показывает код интересов {holland_code}: вы лучше раскрываетесь там, где задачи соответствуют вашим ведущим способам мышления и ценностям. "
            "Сильнее всего проявляются направления, связанные с анализом, осмысленным обучением и практической пользой результата. "
            "Для выбора специальности важно искать программу, где есть баланс интеллектуальной сложности, понятных карьерных перспектив и среды поддержки."
        ),
        "strengths": [
            "Системное мышление",
            "Готовность учиться",
            "Осознанный выбор целей",
            "Умение видеть свои сильные стороны",
            "Потенциал профессионального роста",
        ],
        "growth_areas": ["Регулярно проверять ожидания практикой", "Развивать навык долгосрочного планирования"],
        "ideal_work_environment": "Среда с понятными задачами, наставниками, возможностью пробовать реальные проекты и постепенно повышать сложность.",
        "career_paths": [
            {
                "title_ru": category,
                "match_score": round(float(fit.get(category, 75))),
                "why_match": "Это направление соответствует вашим результатам по интересам, когнитивному стилю и рабочим ценностям.",
                "specialization_categories": [category],
            }
            for category in top_categories
        ],
        "study_tips": "Учитесь через короткие циклы: теория, пример, самостоятельная практика, обратная связь. Ведите карту прогресса и фиксируйте, какие форматы заданий дают лучший результат.",
        "motivational_message": "Ваш выбор профессии не обязан быть идеальным с первого раза. Используйте результаты как компас: пробуйте проекты, общайтесь со студентами программ и выбирайте среду, где вам хочется расти.",
    }


def build_user_prompt(scores: dict[str, Any]) -> str:
    return f"""
Analyze this student's complete psychological profile and recommend careers:

HOLLAND CODE SCORES: {scores.get("holland")}
BIG FIVE SCORES: {scores.get("big-five")}
MULTIPLE INTELLIGENCES: {scores.get("multiple-intelligences")}
WORK VALUES: {scores.get("values")}
COGNITIVE STYLE: {scores.get("cognitive-style")}

Return JSON with this exact structure:
{{
  "personality_summary": "3-4 sentence deep analysis of who this person is",
  "strengths": ["strength1", "strength2", "strength3", "strength4", "strength5"],
  "growth_areas": ["area1", "area2"],
  "ideal_work_environment": "description",
  "career_paths": [
    {{
      "title_ru": "...",
      "match_score": 0-100,
      "why_match": "2-3 sentences explaining WHY based on their specific scores",
      "specialization_categories": ["IT", "Engineering", "Medicine", "Economics", "Law", "Pedagogy", "Arts"]
    }}
  ],
  "study_tips": "personalized advice for this student's learning style",
  "motivational_message": "personal, warm message to the student"
}}
"""


async def analyze_with_claude(scores: dict[str, Any]) -> dict[str, Any]:
    settings = get_settings()
    if not settings.anthropic_api_key or settings.anthropic_api_key == "your_key_here":
        return fallback_analysis(scores)
    client = AsyncAnthropic(api_key=settings.anthropic_api_key, timeout=30.0)
    try:
        response = await asyncio.wait_for(
            client.messages.create(
                model=settings.anthropic_model,
                max_tokens=2500,
                temperature=0.3,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": build_user_prompt(scores)}],
            ),
            timeout=30,
        )
        text = response.content[0].text if response.content else ""
        return json.loads(text)
    except Exception:
        return fallback_analysis(scores)


async def chat_stream(message: str, result_context: dict[str, Any]) -> Any:
    settings = get_settings()
    if not settings.anthropic_api_key or settings.anthropic_api_key == "your_key_here":
        fallback = (
            "С учётом ваших результатов я бы предложил сравнить 2–3 программы, посмотреть учебные планы и найти проекты студентов. "
            "Задайте более конкретный вопрос о городе, специальности или формате обучения — я помогу сузить выбор."
        )
        for word in fallback.split():
            yield word + " "
            await asyncio.sleep(0.03)
        return

    client = AsyncAnthropic(api_key=settings.anthropic_api_key, timeout=30.0)
    system = "Ты карьерный консультант для школьников Казахстана. Отвечай по-русски, тепло, кратко и практично."
    prompt = f"Контекст результатов: {json.dumps(result_context, ensure_ascii=False)[:5000]}\n\nВопрос ученика: {message}"
    try:
        async with client.messages.stream(
            model=settings.anthropic_model,
            max_tokens=1200,
            temperature=0.4,
            system=system,
            messages=[{"role": "user", "content": prompt}],
        ) as stream:
            async for text in stream.text_stream:
                yield text
    except Exception:
        yield "Сейчас AI-консультант недоступен. Попробуйте повторить вопрос через минуту."
