from app.services.scoring_service import build_question_lookup, category_fit, compute_scores
from app.services.test_catalog import TEST_CATALOG


def test_compute_scores_returns_all_modules_and_holland_code() -> None:
    lookup = build_question_lookup()
    answers = {question_id: 5 for question_id in lookup}

    scores = compute_scores(answers, lookup)

    assert scores["answered_count"] == sum(len(test["questions"]) for test in TEST_CATALOG)
    assert scores["expected_count"] == len(lookup)
    assert len(scores["holland_code"]) == 3
    assert scores["holland"]["Realistic"] == 100
    assert scores["big-five"]["Conscientiousness"] < 100


def test_reverse_scoring_lowers_reversed_traits() -> None:
    lookup = build_question_lookup()
    reversed_questions = [
        question_id
        for question_id, question in lookup.items()
        if question["test_slug"] == "big-five" and question["options"].get("reverse")
    ]
    answers = {question_id: 5 for question_id in reversed_questions}

    scores = compute_scores(answers, lookup)

    assert scores["big-five"]["Openness"] == 20
    assert scores["big-five"]["Conscientiousness"] == 20


def test_category_fit_contains_requested_categories() -> None:
    scores = {
        "holland": {"Investigative": 90, "Realistic": 70, "Social": 30, "Enterprising": 40, "Conventional": 50, "Artistic": 20},
        "big-five": {"Conscientiousness": 80, "Agreeableness": 50, "Openness": 60},
        "multiple-intelligences": {"Logical": 95, "Spatial": 75, "Interpersonal": 30, "Naturalistic": 20, "Linguistic": 40, "Musical": 10},
        "values": {"income": 80, "social_impact": 30, "prestige": 40, "creativity": 20},
        "cognitive-style": {"Analytical": 90, "Detail": 70},
    }

    fit = category_fit(scores)

    assert set(fit) == {"IT", "Engineering", "Medicine", "Economics", "Law", "Pedagogy", "Arts"}
    assert fit["IT"] > fit["Arts"]
