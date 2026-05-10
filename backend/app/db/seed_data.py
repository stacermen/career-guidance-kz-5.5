from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import Question, Specialization, Test, University
from app.services.test_catalog import TEST_CATALOG


UNIVERSITIES = [
    ("Казахский национальный университет имени аль-Фараби", "Al-Farabi Kazakh National University", "Алматы", "https://www.kaznu.kz"),
    ("Satbayev University", "Satbayev University", "Алматы", "https://satbayev.university"),
    ("Международный университет информационных технологий", "International Information Technology University", "Алматы", "https://iitu.edu.kz"),
    ("Казахстанско-Британский технический университет", "Kazakh-British Technical University", "Алматы", "https://kbtu.edu.kz"),
    ("Казахский национальный медицинский университет имени С. Д. Асфендиярова", "Asfendiyarov Kazakh National Medical University", "Алматы", "https://kaznmu.edu.kz"),
    ("Nazarbayev University", "Nazarbayev University", "Астана", "https://nu.edu.kz"),
    ("Евразийский национальный университет имени Л. Н. Гумилёва", "L. N. Gumilyov Eurasian National University", "Астана", "https://enu.kz"),
    ("Astana IT University", "Astana IT University", "Астана", "https://astanait.edu.kz"),
    ("Казахский агротехнический исследовательский университет имени С. Сейфуллина", "S. Seifullin Kazakh Agrotechnical Research University", "Астана", "https://kazatu.edu.kz"),
    ("Медицинский университет Астана", "Astana Medical University", "Астана", "https://amu.edu.kz"),
    ("Южно-Казахстанский университет имени М. Ауэзова", "M. Auezov South Kazakhstan University", "Шымкент", "https://auezov.edu.kz"),
    ("Южно-Казахстанская медицинская академия", "South Kazakhstan Medical Academy", "Шымкент", "https://skma.edu.kz"),
    ("Карагандинский технический университет имени Абылкаса Сагинова", "Abylkas Saginov Karaganda Technical University", "Қарағанды", "https://ktu.edu.kz"),
    ("Карагандинский университет имени Е. А. Букетова", "E. A. Buketov Karaganda University", "Қарағанды", "https://buketov.edu.kz"),
    ("Торайгыров университет", "Toraighyrov University", "Павлодар", "https://tou.edu.kz"),
]

SPECIALIZATION_TEMPLATES = [
    ("6B06101", "Информационные системы", "Information Systems", "Проектирование цифровых сервисов, баз данных и корпоративных информационных платформ.", "IT"),
    ("6B06102", "Вычислительная техника и программное обеспечение", "Computer Engineering and Software", "Разработка программного обеспечения, архитектуры приложений и системной инфраструктуры.", "IT"),
    ("6B06103", "Кибербезопасность", "Cybersecurity", "Защита сетей, приложений и данных, анализ угроз и управление информационной безопасностью.", "IT"),
    ("6B06104", "Data Science", "Data Science", "Машинное обучение, аналитика данных и построение моделей для принятия решений.", "IT"),
    ("6B07101", "Автоматизация и управление", "Automation and Control", "Интеллектуальные системы управления, промышленные контроллеры и роботизированные процессы.", "Engineering"),
    ("6B07102", "Электроэнергетика", "Electrical Power Engineering", "Проектирование, эксплуатация и развитие энергетических систем.", "Engineering"),
    ("6B07103", "Машиностроение", "Mechanical Engineering", "Конструирование машин, производственные технологии и инженерный анализ.", "Engineering"),
    ("6B07301", "Архитектура", "Architecture", "Проектирование зданий, городской среды и функциональных пространств.", "Engineering"),
    ("6B10101", "Общая медицина", "General Medicine", "Подготовка врачей с фундаментальными знаниями диагностики, профилактики и лечения.", "Medicine"),
    ("6B10102", "Стоматология", "Dentistry", "Диагностика, профилактика и лечение заболеваний полости рта.", "Medicine"),
    ("6B10103", "Фармация", "Pharmacy", "Разработка, контроль качества и безопасное применение лекарственных средств.", "Medicine"),
    ("6B10104", "Общественное здоровье", "Public Health", "Эпидемиология, управление здоровьем населения и профилактические программы.", "Medicine"),
    ("6B04101", "Экономика", "Economics", "Анализ рынков, финансовых процессов и экономической политики.", "Economics"),
    ("6B04102", "Финансы", "Finance", "Управление инвестициями, банковскими продуктами, бюджетированием и рисками.", "Economics"),
    ("6B04103", "Менеджмент", "Management", "Управление командами, проектами и организационными изменениями.", "Economics"),
    ("6B04104", "Маркетинг", "Marketing", "Исследование потребителей, брендинг и продвижение продуктов на рынке.", "Economics"),
    ("6B04201", "Юриспруденция", "Law", "Правовое сопровождение гражданских, административных и предпринимательских отношений.", "Law"),
    ("6B04202", "Международное право", "International Law", "Регулирование международных отношений, договоров и трансграничных процессов.", "Law"),
    ("6B04203", "Правоохранительная деятельность", "Law Enforcement", "Правовая защита, профилактика правонарушений и работа в системе безопасности.", "Law"),
    ("6B04204", "Цифровое право", "Digital Law", "Правовое регулирование данных, платформ, интеллектуальной собственности и технологий.", "Law"),
    ("6B01101", "Педагогика и психология", "Pedagogy and Psychology", "Поддержка развития учащихся, диагностика образовательных потребностей и консультирование.", "Pedagogy"),
    ("6B01501", "Математика", "Mathematics Education", "Преподавание математики, развитие логического мышления и учебных программ.", "Pedagogy"),
    ("6B01701", "Иностранный язык: два иностранных языка", "Foreign Languages Education", "Языковое образование, межкультурная коммуникация и методика преподавания.", "Pedagogy"),
    ("6B01301", "Начальное обучение", "Primary Education", "Обучение младших школьников, развитие базовой грамотности и учебной мотивации.", "Pedagogy"),
    ("6B02101", "Дизайн", "Design", "Графический, промышленный и цифровой дизайн для визуальной коммуникации.", "Arts"),
    ("6B02102", "Музыкальное искусство", "Music Arts", "Исполнительское мастерство, композиция, педагогика и культурные проекты.", "Arts"),
    ("6B02103", "Режиссура", "Directing", "Создание сценических и экранных проектов, работа с драматургией и командой.", "Arts"),
    ("6B03201", "Журналистика", "Journalism", "Медиа, сторителлинг, аналитика общественных процессов и цифровой контент.", "Arts"),
]

PROGRAM_ASSIGNMENTS = {
    "Казахский национальный университет имени аль-Фараби": [0, 3, 12, 15, 16, 20, 22, 27],
    "Satbayev University": [1, 2, 4, 5, 6, 7, 12, 24],
    "Международный университет информационных технологий": [0, 1, 2, 3, 15, 27],
    "Казахстанско-Британский технический университет": [0, 1, 2, 3, 12, 13, 14, 19],
    "Казахский национальный медицинский университет имени С. Д. Асфендиярова": [8, 9, 10, 11],
    "Nazarbayev University": [1, 3, 4, 12, 14, 16, 21, 24],
    "Евразийский национальный университет имени Л. Н. Гумилёва": [0, 12, 14, 16, 17, 20, 21, 23, 26, 27],
    "Astana IT University": [0, 1, 2, 3, 19],
    "Казахский агротехнический исследовательский университет имени С. Сейфуллина": [4, 5, 6, 10, 12, 21],
    "Медицинский университет Астана": [8, 9, 10, 11],
    "Южно-Казахстанский университет имени М. Ауэзова": [0, 4, 6, 12, 14, 16, 20, 22, 24, 27],
    "Южно-Казахстанская медицинская академия": [8, 9, 10, 11],
    "Карагандинский технический университет имени Абылкаса Сагинова": [0, 1, 4, 5, 6, 12],
    "Карагандинский университет имени Е. А. Букетова": [12, 16, 17, 20, 21, 22, 23, 27],
    "Торайгыров университет": [0, 4, 5, 6, 12, 14, 16, 20, 21, 24, 27],
}


async def seed_tests(session: AsyncSession) -> None:
    existing_count = await session.scalar(select(func.count(Test.id)))
    if existing_count:
        return
    for test_data in TEST_CATALOG:
        test = Test(
            slug=test_data["slug"],
            title_ru=test_data["title_ru"],
            title_en=test_data["title_en"],
            description_ru=test_data["description_ru"],
            category=test_data["category"],
        )
        for order, question_data in enumerate(test_data["questions"], start=1):
            test.questions.append(
                Question(
                    order_num=order,
                    text_ru=question_data["text_ru"],
                    question_type=question_data["question_type"],
                    options=question_data["options"],
                )
            )
        session.add(test)
    await session.commit()


async def seed_universities(session: AsyncSession) -> None:
    existing_count = await session.scalar(select(func.count(University.id)))
    if existing_count:
        return
    universities: dict[str, University] = {}
    for name_ru, name_en, city, website in UNIVERSITIES:
        university = University(
            name_ru=name_ru,
            name_en=name_en,
            city=city,
            website=website,
            logo_url=f"https://ui-avatars.com/api/?name={name_en.replace(' ', '+')}&background=3730a3&color=fff",
        )
        session.add(university)
        universities[name_ru] = university
    await session.flush()

    counter = 0
    for university_name, program_indexes in PROGRAM_ASSIGNMENTS.items():
        university = universities[university_name]
        for index in program_indexes:
            code, name_ru, name_en, description, category = SPECIALIZATION_TEMPLATES[index]
            counter += 1
            session.add(
                Specialization(
                    university_id=university.id,
                    code=code,
                    name_ru=name_ru,
                    name_en=name_en,
                    description_ru=description,
                    category=category,
                    grant_available=counter % 4 != 0,
                    tuition_cost=750000 + (counter % 9) * 120000,
                )
            )
    await session.commit()


async def seed_all(session: AsyncSession) -> None:
    await seed_tests(session)
    await seed_universities(session)


async def reseed_all(session: AsyncSession) -> None:
    await session.execute(delete(Specialization))
    await session.execute(delete(University))
    await session.execute(delete(Question))
    await session.execute(delete(Test))
    await session.commit()
    await seed_all(session)
