from collections import defaultdict
from typing import Any

from app.services.test_catalog import TEST_CATALOG


TRAIT_NAMES = {
    "holland": ["Realistic", "Investigative", "Artistic", "Social", "Enterprising", "Conventional"],
    "big-five": ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"],
    "multiple-intelligences": [
        "Linguistic",
        "Logical",
        "Spatial",
        "Musical",
        "Bodily",
        "Interpersonal",
        "Intrapersonal",
        "Naturalistic",
    ],
    "values": ["autonomy", "creativity", "stability", "income", "social_impact", "prestige", "variety"],
    "cognitive-style": ["Analytical", "Intuitive", "Detail", "BigPicture"],
}

HOLLAND_LETTERS = {
    "Realistic": "R",
    "Investigative": "I",
    "Artistic": "A",
    "Social": "S",
    "Enterprising": "E",
    "Conventional": "C",
}


def normalize_score(total: float, count: int) -> float:
    if count == 0:
        return 0.0
    return round((total / (count * 5)) * 100, 1)


def build_question_lookup() -> dict[int, dict[str, Any]]:
    lookup: dict[int, dict[str, Any]] = {}
    question_id = 1
    for test in TEST_CATALOG:
        for item in test["questions"]:
            lookup[question_id] = {"test_slug": test["slug"], **item}
            question_id += 1
    return lookup


def compute_scores(answer_map: dict[int, Any], question_lookup: dict[int, dict[str, Any]] | None = None) -> dict[str, Any]:
    lookup = question_lookup or build_question_lookup()
    totals: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    counts: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))

    for question_id, value in answer_map.items():
        question = lookup.get(int(question_id))
        if not question:
            continue
        slug = question["test_slug"]
        options = question.get("options", {})
        question_type = question["question_type"]

        if question_type == "scale":
            trait = options["trait"]
            numeric = int(value)
            if options.get("reverse"):
                numeric = 6 - numeric
            totals[slug][trait] += numeric
            counts[slug][trait] += 1
        elif question_type == "choice":
            chosen = str(value)
            if chosen in TRAIT_NAMES.get(slug, []):
                totals[slug][chosen] += 5
                counts[slug][chosen] += 1
        elif question_type == "ranking":
            ranked_values = value if isinstance(value, list) else []
            points = [5, 4, 3, 2, 1]
            for index, trait in enumerate(ranked_values):
                if trait in TRAIT_NAMES.get(slug, []):
                    totals[slug][trait] += points[min(index, len(points) - 1)]
                    counts[slug][trait] += 1

    scores: dict[str, Any] = {}
    for slug, traits in TRAIT_NAMES.items():
        scores[slug] = {
            trait: normalize_score(totals[slug][trait], counts[slug][trait])
            for trait in traits
        }

    holland_sorted = sorted(scores["holland"].items(), key=lambda item: item[1], reverse=True)
    scores["holland_code"] = "".join(HOLLAND_LETTERS[name] for name, _ in holland_sorted[:3])
    scores["answered_count"] = len(answer_map)
    scores["expected_count"] = sum(len(test["questions"]) for test in TEST_CATALOG)
    return scores


def category_fit(scores: dict[str, Any]) -> dict[str, float]:
    holland = scores.get("holland", {})
    big = scores.get("big-five", {})
    mi = scores.get("multiple-intelligences", {})
    values = scores.get("values", {})
    cognitive = scores.get("cognitive-style", {})
    return {
        "IT": (
            holland.get("Investigative", 0) * 0.26
            + mi.get("Logical", 0) * 0.28
            + cognitive.get("Analytical", 0) * 0.2
            + values.get("income", 0) * 0.12
            + big.get("Conscientiousness", 0) * 0.14
        ),
        "Engineering": (
            holland.get("Realistic", 0) * 0.3
            + holland.get("Investigative", 0) * 0.2
            + mi.get("Spatial", 0) * 0.18
            + mi.get("Logical", 0) * 0.18
            + cognitive.get("Detail", 0) * 0.14
        ),
        "Medicine": (
            holland.get("Social", 0) * 0.22
            + mi.get("Naturalistic", 0) * 0.2
            + mi.get("Interpersonal", 0) * 0.16
            + values.get("social_impact", 0) * 0.2
            + big.get("Conscientiousness", 0) * 0.22
        ),
        "Economics": (
            holland.get("Enterprising", 0) * 0.24
            + holland.get("Conventional", 0) * 0.2
            + mi.get("Logical", 0) * 0.18
            + values.get("income", 0) * 0.18
            + cognitive.get("Analytical", 0) * 0.2
        ),
        "Law": (
            holland.get("Enterprising", 0) * 0.2
            + mi.get("Linguistic", 0) * 0.2
            + big.get("Conscientiousness", 0) * 0.18
            + values.get("prestige", 0) * 0.18
            + cognitive.get("Detail", 0) * 0.24
        ),
        "Pedagogy": (
            holland.get("Social", 0) * 0.28
            + mi.get("Interpersonal", 0) * 0.22
            + mi.get("Linguistic", 0) * 0.16
            + values.get("social_impact", 0) * 0.2
            + big.get("Agreeableness", 0) * 0.14
        ),
        "Arts": (
            holland.get("Artistic", 0) * 0.32
            + mi.get("Spatial", 0) * 0.18
            + mi.get("Musical", 0) * 0.14
            + values.get("creativity", 0) * 0.22
            + big.get("Openness", 0) * 0.14
        ),
    }
