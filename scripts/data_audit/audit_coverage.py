"""Compares real current data (Section 3 of the PRD) against
reference_expected.csv (Section 4) and produces coverage_report.md (human)
and gaps.csv (machine-readable, one row per missing/malformed cell).

Run: python -m scripts.data_audit.audit_coverage
"""

import csv
import os
import sqlite3
from collections import Counter

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "college_compass.db")
HERE = os.path.dirname(__file__)


def load_reference():
    with open(os.path.join(HERE, "reference_expected.csv"), encoding="utf-8") as f:
        return list(csv.DictReader(f))


def institution_level_gaps(reference_rows):
    gap_rows = []
    for r in reference_rows:
        if r["status"] in ("MATCHED", "OUT_OF_SCOPE"):
            continue
        gap_rows.append(
            {
                "entity": r["official_name"],
                "entity_type": "institution",
                "field": "institution_presence",
                "status": r["status"],
                "note": r["note"],
            }
        )
    return gap_rows


def field_level_gaps(conn):
    gap_rows = []
    c = conn.cursor()

    # Fees: a college is only NOT a gap if it has a real, sourced per-college
    # figure (source_note mentions the CSAB-2022 fee PDF) - a tier constant or
    # no row at all both count as missing real data.
    c.execute("SELECT college_id, institute_type FROM colleges ORDER BY college_id")
    all_colleges = c.fetchall()
    c.execute("SELECT college_id, source_note FROM reference_metadata WHERE fees_annual_lakhs IS NOT NULL")
    real_fee_colleges = {cid for cid, note in c.fetchall() if note and "CSAB-2022" in note}
    for college_id, itype in all_colleges:
        if college_id in real_fee_colleges:
            continue
        gap_rows.append(
            {
                "entity": college_id,
                "entity_type": "college",
                "field": "fees_annual_lakhs (real, per-college)",
                "status": "MISSING",
                "note": "Only a flat institute-type-tier constant exists (if any), not a real per-college figure. See reference_metadata.source_note.",
            }
        )

    # Seat counts (2025): colleges with zero rows.
    c.execute(
        """
        SELECT college_id, institute_type FROM colleges
        WHERE college_id NOT IN (SELECT DISTINCT college_id FROM seat_counts)
        ORDER BY college_id
        """
    )
    for college_id, itype in c.fetchall():
        gap_rows.append(
            {
                "entity": college_id,
                "entity_type": "college",
                "field": "seat_counts (2025)",
                "status": "MISSING",
                "note": "No 2025 seat matrix row for this college_id. See remediation_log.md for whether this is a rename-duplicate (real data exists under a sibling college_id) or a genuine gap.",
            }
        )

    # Cutoffs: colleges with no 2024 (most recent full year) row.
    c.execute(
        """
        SELECT college_id, institute_type FROM colleges
        WHERE college_id NOT IN (SELECT DISTINCT college_id FROM cutoffs WHERE year = 2024)
        ORDER BY college_id
        """
    )
    for college_id, itype in c.fetchall():
        gap_rows.append(
            {
                "entity": college_id,
                "entity_type": "college",
                "field": "cutoffs (2024)",
                "status": "MISSING",
                "note": "No 2024 cutoff row for this college_id. See remediation_log.md for whether this is a rename-duplicate or a genuine recency gap.",
            }
        )

    return gap_rows, all_colleges


def write_gaps_csv(gap_rows):
    out_path = os.path.join(HERE, "gaps.csv")
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["entity", "entity_type", "field", "status", "note"])
        writer.writeheader()
        writer.writerows(gap_rows)
    print(f"wrote {out_path}: {len(gap_rows)} gap rows")


def write_coverage_report(reference_rows, gap_rows, all_colleges):
    status_counts = Counter(r["status"] for r in reference_rows)
    by_category = {}
    for r in reference_rows:
        by_category.setdefault(r["category"], Counter())[r["status"]] += 1

    field_gap_counts = Counter(g["field"] for g in gap_rows if g["entity_type"] == "college")
    total_colleges = len(all_colleges)

    lines = []
    lines.append("# Coverage report\n")
    lines.append("Produced by running `python -m scripts.data_audit.audit_coverage`. Compares the live ")
    lines.append("`college_compass.db` against `reference_expected.csv` (the official JoSAA ")
    lines.append("participating-institute list, see that file's own header for its source/date).\n")

    lines.append("## Institution-level coverage\n")
    lines.append(f"Total official institutes in scope (excludes IISc): {sum(v for k, v in status_counts.items() if k != 'OUT_OF_SCOPE')}\n")
    for status in ("MATCHED", "MISSING", "DUPLICATE", "MISCLASSIFIED"):
        lines.append(f"- {status}: {status_counts.get(status, 0)}")
    lines.append("")
    lines.append("By category:\n")
    lines.append("| Category | Matched | Missing | Duplicate | Misclassified |")
    lines.append("|---|---|---|---|---|")
    for cat in ("IIT", "NIT", "IIIT", "GFTI"):
        counts = by_category.get(cat, Counter())
        lines.append(f"| {cat} | {counts.get('MATCHED', 0)} | {counts.get('MISSING', 0)} | {counts.get('DUPLICATE', 0)} | {counts.get('MISCLASSIFIED', 0)} |")
    lines.append("")

    lines.append(f"## Field-level coverage (within the {total_colleges} colleges currently in the DB)\n")
    fee_missing = field_gap_counts.get("fees_annual_lakhs (real, per-college)", 0)
    lines.append(f"- Real per-college fee data: **{total_colleges - fee_missing} / {total_colleges}** ({round((total_colleges - fee_missing) / total_colleges * 100)}%), sourced from the official CSAB-2022 fee PDF - see `remediation_log.md`. The rest have only a flat institute-type-tier constant (IIT=2.5, NIT=1.25, IIIT=1.75, GFTI=1.0 lakhs/year, if anything at all) - not sourced per college.")
    seat_missing = field_gap_counts.get("seat_counts (2025)", 0)
    lines.append(f"- 2025 seat counts: **{total_colleges - seat_missing} / {total_colleges}** present ({round((total_colleges - seat_missing) / total_colleges * 100)}%). {seat_missing} colleges have zero rows.")
    cutoff_missing = field_gap_counts.get("cutoffs (2024)", 0)
    lines.append(f"- 2024 cutoffs: **{total_colleges - cutoff_missing} / {total_colleges}** present ({round((total_colleges - cutoff_missing) / total_colleges * 100)}%). {cutoff_missing} colleges have zero 2024 rows (cross-checked against reference_expected.csv - each is either a known rename-duplicate's stale half, a genuine recency gap, or one of the 7 institutes added in remediation iteration 1 that has real 2025 seat data but no cutoff history at all - see remediation_log.md).")
    lines.append("")

    lines.append("## The two originally reported gaps\n")
    lines.append(
        "**Fee data:** CONFIRMED at discovery time - 0 real per-college fee values existed anywhere "
        "in the system. The 56/133 colleges with a non-null `fees_annual_lakhs` all carried one of "
        "exactly four flat values, one per institute type, with zero per-college variation - "
        "confirmed by `GROUP BY institute_type, fees_annual_lakhs` returning exactly 4 rows. "
        f"**Since remediated**: {total_colleges - fee_missing} colleges now carry a real, sourced, "
        "per-college figure (see `remediation_log.md`). IITs are not covered by the source found "
        "in this pass and remain on the tier constant."
    )
    lines.append("")
    lines.append(
        "**IIT Bombay CSE:** REFUTED as a data gap. Real cutoff history (2022-2024) and a real "
        "2025 regressor forecast (68.7 predicted closing rank, OPEN/AI) exist for IIT Bombay's "
        "Computer Science and Engineering program. The reported symptom traces to two retrieval-"
        "logic behaviors (no \"CSE\" abbreviation match, and eligibility-only filtering excluding "
        "out-of-realistic-range branches) - see `00_discovery.md` Section 6. Out of scope to fix "
        "under this PRD's data-only mandate."
    )
    lines.append("")

    lines.append("## Data-quality finding: 8 likely rename/duplicate clusters\n")
    lines.append(
        "Found by cross-referencing `reference_expected.csv` mapping gaps against each "
        "candidate pair's cutoff-year ranges. In every case below, the two (or three) "
        "college_ids have cleanly non-overlapping year ranges that meet at a single boundary "
        "year - strong internal evidence of one real institute renamed or restructured over "
        "time, not two/three genuinely distinct ones. Not merged in this pass (see "
        "`SUMMARY.md` for why); flagged here so `/recommend` and `/chat` users see fragmented "
        "history for these institutes until a merge decision is made.\n"
    )
    lines.append("| Real institute | college_ids (old → new) | Year ranges |")
    lines.append("|---|---|---|")
    lines.append("| IIT (ISM) Dhanbad | indian-school-of-mines-dhanbad → indian-institute-of-technology-ism-dhanbad | 2016 only → 2017-2024 |")
    lines.append("| NIAMT Ranchi | national-institute-of-foundry-forge-technology-hatia-ranchi → national-institute-of-advanced-manufacturing-technology-ranchi | 2016-2021 → 2022-2024 |")
    lines.append("| Puducherry Technological University | pondicherry-engineering-college-puducherry → puducherry-technological-university-puducherry | 2019-2021 → 2022-2024 |")
    lines.append("| IIIT Tiruchirappalli | ...-srirangam-tiruchirappalli → ...-tiruchirappalli | 2016-2020 → 2021-2024 |")
    lines.append("| Guru Ghasidas Vishwavidyalaya | institute-of-technology-... → school-of-studies-of-engineering-and-technology-... | 2016-2023 → 2024 only |")
    lines.append("| NIFTEM Kundli/Sonepat | ...-sonepat-haryana → ...-kundli | 2019-2022 → 2023-2024 |")
    lines.append("| NIFTEM Thanjavur | Indian Institute of Crop Processing Technology → (typo'd interim name) → NIFTEM Thanjavur | 2016 → 2020-2021 → 2022-2024 |")
    lines.append("| IIIT Sri City | 3 near-identical name variants (one with an \"Andra\"/\"Andhra\" typo) | 2016 only / 2017 only / 2018-2024 |")
    lines.append("")

    lines.append("## Misclassification (fixed in remediation iteration 1)\n")
    lines.append("`IIIT Raichur` (`indian-institute-of-information-technology-raichur-karnataka`) was stored with `institute_type='GFTI'`. The official JoSAA portal lists it under IIIT - corrected in `colleges` directly (see `remediation_log.md`).\n")

    out_path = os.path.join(HERE, "coverage_report.md")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"wrote {out_path}")


def run():
    reference_rows = load_reference()
    conn = sqlite3.connect(DB_PATH)
    gap_rows = institution_level_gaps(reference_rows)
    field_gaps, all_colleges = field_level_gaps(conn)
    gap_rows += field_gaps
    write_gaps_csv(gap_rows)
    write_coverage_report(reference_rows, gap_rows, all_colleges)
    conn.close()


if __name__ == "__main__":
    run()
