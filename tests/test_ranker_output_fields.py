"""Regression guard for the "city" bug: score_candidates_for_student built
each output row by explicit field name and silently dropped "city" even
though api/eligibility.get_eligible_colleges already computed it - api/main.py
then crashed with an unhandled KeyError reading row["city"], and because that
crash bypassed CORSMiddleware, the browser reported it as "Failed to fetch"
instead of a real 500. This asserts every field api/main.py's _row_to_result
reads off a scored row is actually present, so a future dropped field fails
loudly here instead of surfacing as a mystery network error.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from api.eligibility import StudentProfile, build_forecasts, load_reference_tables, merge_forecasts_with_colleges
from models.ranker import load_ranker, score_candidates_for_student

# Every field api/main.py's _row_to_result reads directly off a scored row.
EXPECTED_DISPLAY_FIELDS = {
    "college_id",
    "program_id",
    "college_name",
    "branch_name",
    "institute_type",
    "state",
    "city",
    "nirf_rank",
    "band",
    "quota_used",
    "predicted_closing_rank",
    "margin",
    "fees_annual_lakhs",
}


def test_score_candidates_for_student_includes_all_display_fields():
    reference_tables = load_reference_tables()
    forecasts = build_forecasts()
    merged_forecasts = merge_forecasts_with_colleges(forecasts, reference_tables[0])
    ranker = load_ranker()

    # Same profile api/main.py itself uses to warm up the ranker at boot -
    # guaranteed to have eligible candidates.
    student = StudentProfile(jee_rank=50000, category="OPEN")
    scored = score_candidates_for_student(ranker, student, merged_forecasts, reference_tables)

    assert not scored.empty

    missing = EXPECTED_DISPLAY_FIELDS - set(scored.columns)
    assert not missing, f"score_candidates_for_student dropped fields: {missing}"
