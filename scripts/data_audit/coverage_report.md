# Coverage report

Produced by running `python -m scripts.data_audit.audit_coverage`. Compares the live 
`college_compass.db` against `reference_expected.csv` (the official JoSAA 
participating-institute list, see that file's own header for its source/date).

## Institution-level coverage

Total official institutes in scope (excludes IISc): 137

- MATCHED: 120
- MISSING: 9
- DUPLICATE: 8
- MISCLASSIFIED: 0

By category:

| Category | Matched | Missing | Duplicate | Misclassified |
|---|---|---|---|---|
| IIT | 22 | 0 | 1 | 0 |
| NIT | 31 | 0 | 0 | 0 |
| IIIT | 24 | 0 | 2 | 0 |
| GFTI | 43 | 9 | 5 | 0 |

## Field-level coverage (within the 140 colleges currently in the DB)

- Real per-college fee data: **60 / 140** (43%), sourced from the official CSAB-2022 fee PDF - see `remediation_log.md`. The rest have only a flat institute-type-tier constant (IIT=2.5, NIT=1.25, IIIT=1.75, GFTI=1.0 lakhs/year, if anything at all) - not sourced per college.
- 2025 seat counts: **128 / 140** present (91%). 12 colleges have zero rows.
- 2024 cutoffs: **121 / 140** present (86%). 19 colleges have zero 2024 rows (cross-checked against reference_expected.csv - each is either a known rename-duplicate's stale half, a genuine recency gap, or one of the 7 institutes added in remediation iteration 1 that has real 2025 seat data but no cutoff history at all - see remediation_log.md).

## The two originally reported gaps

**Fee data:** CONFIRMED at discovery time - 0 real per-college fee values existed anywhere in the system. The 56/133 colleges with a non-null `fees_annual_lakhs` all carried one of exactly four flat values, one per institute type, with zero per-college variation - confirmed by `GROUP BY institute_type, fees_annual_lakhs` returning exactly 4 rows. **Since remediated**: 60 colleges now carry a real, sourced, per-college figure (see `remediation_log.md`). IITs are not covered by the source found in this pass and remain on the tier constant.

**IIT Bombay CSE:** REFUTED as a data gap. Real cutoff history (2022-2024) and a real 2025 regressor forecast (68.7 predicted closing rank, OPEN/AI) exist for IIT Bombay's Computer Science and Engineering program. The reported symptom traces to two retrieval-logic behaviors (no "CSE" abbreviation match, and eligibility-only filtering excluding out-of-realistic-range branches) - see `00_discovery.md` Section 6. Out of scope to fix under this PRD's data-only mandate.

## Data-quality finding: 8 likely rename/duplicate clusters

Found by cross-referencing `reference_expected.csv` mapping gaps against each candidate pair's cutoff-year ranges. In every case below, the two (or three) college_ids have cleanly non-overlapping year ranges that meet at a single boundary year - strong internal evidence of one real institute renamed or restructured over time, not two/three genuinely distinct ones. Not merged in this pass (see `SUMMARY.md` for why); flagged here so `/recommend` and `/chat` users see fragmented history for these institutes until a merge decision is made.

| Real institute | college_ids (old → new) | Year ranges |
|---|---|---|
| IIT (ISM) Dhanbad | indian-school-of-mines-dhanbad → indian-institute-of-technology-ism-dhanbad | 2016 only → 2017-2024 |
| NIAMT Ranchi | national-institute-of-foundry-forge-technology-hatia-ranchi → national-institute-of-advanced-manufacturing-technology-ranchi | 2016-2021 → 2022-2024 |
| Puducherry Technological University | pondicherry-engineering-college-puducherry → puducherry-technological-university-puducherry | 2019-2021 → 2022-2024 |
| IIIT Tiruchirappalli | ...-srirangam-tiruchirappalli → ...-tiruchirappalli | 2016-2020 → 2021-2024 |
| Guru Ghasidas Vishwavidyalaya | institute-of-technology-... → school-of-studies-of-engineering-and-technology-... | 2016-2023 → 2024 only |
| NIFTEM Kundli/Sonepat | ...-sonepat-haryana → ...-kundli | 2019-2022 → 2023-2024 |
| NIFTEM Thanjavur | Indian Institute of Crop Processing Technology → (typo'd interim name) → NIFTEM Thanjavur | 2016 → 2020-2021 → 2022-2024 |
| IIIT Sri City | 3 near-identical name variants (one with an "Andra"/"Andhra" typo) | 2016 only / 2017 only / 2018-2024 |

## Misclassification (fixed in remediation iteration 1)

`IIIT Raichur` (`indian-institute-of-information-technology-raichur-karnataka`) was stored with `institute_type='GFTI'`. The official JoSAA portal lists it under IIIT - corrected in `colleges` directly (see `remediation_log.md`).
