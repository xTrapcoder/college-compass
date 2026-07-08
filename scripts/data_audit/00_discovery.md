# Discovery: current data layout

Ground truth for the rest of this audit. Everything below was inspected
directly (schema queries, file listings, code reads), not assumed.

Working directory confirmed: `D:\project\college compass` (the outer copy).
A nested duplicate exists at `D:\project\college compass\college compass\`
(same file sizes, same DB) — not touched, not investigated further, per the
PRD's explicit instruction to ignore it.

Not a git repository. Per explicit instruction from the developer, this task
does not initialize git, branch, or commit anything. All deliverables below
are plain files; the developer will commit if/when they choose.

## 1. Data artifacts inventory

**Live database:** `college_compass.db` (SQLite, ~63MB), loaded via
`DATABASE_URL` (see `db/connection.py`).

**Processed (already loaded into the DB):** `data/processed/*.parquet` —
`colleges`, `programs`, `cutoffs`, `nirf_rankings`, `seat_counts`. Built by
`data_pipeline/normalize.py` from the raw sources below.

**Raw sources** (`data/raw/`), all already downloaded (nothing needed
network access for this audit's discovery step):

| Path | Contents | Source (from `data_pipeline/sources.py`) |
|---|---|---|
| `josaa_rounds/2016-*.csv` .. `2020-*.csv` | Per-round cutoffs, 2016-2020 | github.com/seshaljain/josaa-scrape (community scrape) |
| `full_2021_2022/2016-2023dataa.csv` | Cutoffs 2021-2022 (all institute types) | github.com/blossomedinautumn/JOSAA_DataAnalysis (community scrape, spot-verified by the prior author against NIT Tiruchirappalli's own published PDFs) |
| `josaa_2024/josaa24.csv` | Cutoffs 2024 | github.com/Quantum-Codes/JoSAA_2024 (community scrape) |
| `snapshot_2023/db.sqlite3` | Cutoffs 2023 (backfill) | github.com/Sbrjt/josaa-cutoffs (community scrape) |
| `seat_matrix/seat_matrix_25.csv` | 2025 seat matrix, per institute/branch/quota/category | github.com/Quantum-Codes/JoSAA_2024 (community scrape) |
| `nirf/2016.csv` .. `2025.csv` | NIRF Engineering rankings | nirfindia.org (official) |
| `iit_backfill/db.sqlite3` | Referenced in sources but not traced further this pass | — |

**No official josaa.nic.in bulk export exists** — the pipeline's own source
comments explain why: JoSAA's live portal is a cascading ASP.NET form with no
bulk download, so historical cutoff data comes from community mirrors,
spot-checked by the prior author against a couple of institutes' own
published PDFs. This audit did not re-verify that spot-check; it's treated as
existing, disclosed provenance, not re-litigated here.

**Fee data source:** `db/reference_metadata.csv`, loaded via
`data_pipeline/reference_data.py`. Its own `source_note` column says, for
every row: *"Manually curated approximate figure by institute-type tier, not
scraped per-college. Verify against the institute's current fee circular
before relying on this for a real decision."* This is not per-college data —
see Section 5 below for the exact extent.

## 2. Schema (SQLite, `db/models.py` is the source of truth)

| Table | Columns | Row count |
|---|---|---|
| `colleges` | college_id, canonical_name, institute_type, state, nirf_rank_latest | 133 |
| `programs` | program_id, branch_name, degree_type, duration_years, source_tag | 334 |
| `cutoffs` | cutoff_id, college_id, program_id, quota, category, gender_seat_type, opening_rank, closing_rank, year, round, source_tag | 352,432 |
| `seat_counts` | seat_count_id, college_id, program_id, year, seat_count | 904 |
| `nirf_rankings` | nirf_id, college_id, year, rank, score | 554 |
| `reference_metadata` | college_id, fees_annual_lakhs, hostel_available, location_city, location_state, source_note | 56 |

`colleges.institute_type` values: IIT (23), NIT (31), IIIT (28), GFTI (51) — 133 total.

## 3. How /recommend and /chat actually consume these fields

- `/recommend` (`api/main.py` → `api/eligibility.py`): reads `colleges`,
  `programs`, `reference_metadata` directly; reads `cutoffs` via
  `models/regressor_dataset.py`'s locked policy (Gender-Neutral rows,
  year ≥ 2018 only — 2016/2017 predate JoSAA's gender-split reporting and
  are deliberately excluded from training, not deleted). The trained
  regressor (`models/cutoff_regressor.py`) forecasts a 2025 closing rank per
  (college, program, quota, category) group from that history. No table is
  read that isn't in the schema above.
- `/chat` (`models/counsellor_retrieval.py`): matches a named college against
  `colleges.canonical_name` (plus a small hand-maintained alias list for
  common abbreviations like "IIT Bombay"), then either reuses the same
  regressor forecast (if a student profile is given) or falls back to the
  latest real `cutoffs` row for that college/branch (quota AI, falling back
  to OS if the college has no AI-quota seats — several NITs allocate purely
  via HS/OS). Always adds `nirf_rank_latest` and `fees_annual_lakhs` if
  present. Branch matching does **not** currently recognize common
  abbreviations like "CSE" for "Computer Science and Engineering" — see
  Section 6, this is a retrieval-logic finding, not a data gap, and is out of
  scope to fix here (rule #4: no backend logic changes).
- The similarity index (`models/similarity.py`) and the PDF report
  (`api/report_data.py`) read the same tables; nothing new to note.

## 4. Known-gap claims — first-pass confirmation

**"No fee data anywhere":** substantially true. `reference_metadata` has
fees for only 56/133 colleges (23/23 IIT, 25/31 NIT, 3/28 IIIT, 5/51 GFTI),
and every populated value is a flat per-institute-type constant with zero
per-college variation: IIT=2.5, NIT=1.25, IIIT=1.75, GFTI=1.0 (lakhs/year).
Confirmed by `SELECT institute_type, fees_annual_lakhs, COUNT(*) ... GROUP BY
institute_type, fees_annual_lakhs` — one row per type, no spread. There is no
real per-college fee figure anywhere in the system today.

**"IIT Bombay CSE missing":** **refuted as a data gap.** Real cutoff data
exists for IIT Bombay's "Computer Science and Engineering" program for 2022,
2023, and 2024 (e.g. 2024 OPEN/AI/Gender-Neutral closing rank 68), and the
trained regressor produces a real 2025 forecast for it (68.7 predicted
closing rank, OPEN/AI). The actual symptom traces to two retrieval-logic
behaviors, not missing data — see Section 6.

## 5. Discovery-phase conclusion

The reference set (Section 4 of the PRD) needs an authoritative JoSAA
participating-institute list. Real web access is available in this
environment (confirmed: `WebSearch` and `WebFetch` both returned real,
current results from josaa.nic.in and josaa.admissions.nic.in). The next
document, `reference_expected.csv`, is built from that live official source.

## 6. Root-cause note on "IIT Bombay CSE missing" (documented, not fixed)

Reproduced directly by calling `build_context_bundle` with the exact PRD
smoke-test input (`"What are my chances at IIT Bombay CSE with a rank of
1500?"`, `jee_rank=1500, category=OPEN`):

1. **Branch-matching gap:** `models/counsellor_retrieval.py`'s branch matcher
   checks the full branch name and a same-generic-topic prefix, but has no
   abbreviation table — "CSE" does not match "Computer Science and
   Engineering". So no branch filter is applied for this question.
2. **Eligibility-only retrieval:** with no branch filter, the counsellor
   returns whatever branches `get_eligible_colleges` judges eligible/reach
   for that rank, capped at 5. A rank of 1500 (OPEN) is so far above IIT
   Bombay CSE's real ~69 predicted closing rank that CSE isn't in the
   eligible-or-reach set at all — the student is nowhere near it, so nothing
   for CSE is returned. Instead the bundle surfaces Chemistry/Environmental
   Science/Metallurgy, the loosest-cutoff branches this rank comfortably
   clears.

Both are real behaviors of the retrieval/eligibility code, not the data.
Rule #4 of this PRD scopes this task to data only ("Do not modify backend
logic... except... data-loading/ingestion code"), so this is recorded here
and in `coverage_report.md`/`SUMMARY.md`, not fixed.
