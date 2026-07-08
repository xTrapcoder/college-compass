# Summary: data coverage audit and remediation

## Scope note

Not a git repository, and per explicit instruction from the developer, this
run does not initialize git, branch, or commit anything - the developer
handles all git themselves. All deliverables below are plain files.

## Starting state

- 133 colleges (23 IIT, 31 NIT, 28 IIIT, 51 GFTI), 334 programs, 352,432
  cutoff rows, 904 seat_count rows, 56 reference_metadata rows.
- Institution-level coverage against the official JoSAA participating-
  institute list (137 in scope, excluding IISc): 112 matched, 16 missing, 8
  duplicate clusters, 1 misclassified.
- Real per-college fee data: **0 / 133 (0%)**. Every populated
  `fees_annual_lakhs` value was a flat institute-type constant (IIT=2.5,
  NIT=1.25, IIIT=1.75, GFTI=1.0 lakhs/year) with zero per-college variation.
- "IIT Bombay CSE missing" - unconfirmed claim, not yet investigated.

## Ending state

- **140 colleges** (23 IIT, 31 NIT, 29 IIIT, 57 GFTI), **338 programs**, 352,432
  cutoff rows (unchanged - no cutoff/rank data exists for the 7 newly added
  colleges), **921 seat_count rows**, **95 reference_metadata rows**.
- Institution-level coverage: **120 matched, 9 missing, 8 duplicate clusters,
  0 misclassified** (out of 137 in scope).
- Real per-college fee data: **60 / 140 (43%)**, sourced from an official
  government PDF (CSAB-2022 fee details, linked from JoSAA's own fee-details
  page). Every remaining college has only the old tier constant, or nothing.
  **All 23 IITs remain on the tier constant** - the source found in this
  pass does not cover IITs at all (CSAB is a NIT/IIIT/GFTI process).

## The two originally reported gaps

**Fee data: CONFIRMED, then partially remediated.** 0/133 real per-college
figures existed. Found a real official source (government-hosted PDF, linked
from JoSAA's own site) covering NITs/IIITs/GFTIs; hand-transcribed 54 real
institutes' annual tuition figures (60 college_id rows, including duplicate-
sibling college_ids) with full page-level citation for every value - see
`remediation_log.md` and `remediate_real_fees.py`. Left the remaining ~45%
of NIT/IIIT/GFTI colleges and 100% of IITs on the gap list rather than guess
which of several per-semester/income-tiered/one-time figures represents "the"
annual fee for institutes whose source rows were ambiguous.

**IIT Bombay CSE: REFUTED as a data gap.** Real cutoff history (2022-2024)
and a real 2025 regressor forecast (68.7 predicted closing rank, OPEN/AI)
exist. The symptom traces to two retrieval-logic behaviors in
`models/counsellor_retrieval.py` - no "CSE" abbreviation recognized, and
eligibility-only filtering excluding branches out of a student's realistic
range - not a data problem. See `00_discovery.md` Section 6. Out of scope
to fix here (rule #4: data only).

## Gaps closed (real, sourced)

1. 7 institutes added (Islamic University of Science & Technology Kashmir,
   NIELIT Ajmer/Gorakhpur/Patna/Ropar, Rajiv Gandhi National Aviation
   University Amethi, Shri G.S. Institute of Technology Indore) with real
   2025 seat-count data already sitting unused in this repo's own raw files
   (dropped at ingest before this pass because they never appear in any
   cutoff-history source). 17 seat_counts rows, 4 new program rows for real
   branch names not previously catalogued.
2. IIIT Raichur's `institute_type` corrected from GFTI to IIIT.
3. 54 real institutions' (60 college_id rows) annual tuition fee, sourced
   from an official government PDF, replacing the flat tier constant.

## Gaps remaining (genuine, logged, not fabricated)

- **9 institutes** (NIELIT Agartala/Aizawl/Imphal/Calicut/Kohima, NITTTR
  Bhopal, Central University of Karnataka, Central University of Punjab
  Bathinda) do not appear in any raw source file in this repo. No real data
  exists here to add them.
- **~80 colleges still lack a real per-college fee figure** (all 23 IITs,
  plus NIT/IIIT/GFTI institutes whose official-source row was ambiguous -
  per-semester only, "NA" day-scholar, or a one-time admission charge with
  no clean annual figure).
- **8 rename/duplicate clusters** (see `coverage_report.md`) - strong
  internal evidence (cleanly non-overlapping cutoff-year ranges meeting at
  one boundary year) that each is one real institute split across two or
  three `college_id`s by an unmerged rename, not genuinely separate
  institutes. Not merged: doing so means picking a canonical `college_id`
  and repointing foreign keys across `cutoffs`/`seat_counts`/
  `nirf_rankings`/`reference_metadata`, a schema-level entity-resolution
  decision with real blast radius if any one of the 8 turns out to be wrong
  - a decision for Aryan, not something to execute unilaterally in an
  audit pass.

## What Aryan needs to supply, if he wants these closed

- A newer official JoSAA seat-matrix or cutoff export (or a direct
  source/URL) covering the 9 institutes with zero data anywhere in this repo.
- A decision on the 8 duplicate clusters: merge (and which `college_id`
  becomes canonical), or leave them as separate rows with the fragmentation
  documented.
- Either a cleaner official per-institute IIT fee source, or explicit sign-off
  to leave IITs on the tier constant indefinitely.
- Either time for a dedicated, careful manual re-read of the ~45 ambiguous
  CSAB-2022 rows (cross-checking each institute's own current circular one
  by one), or acceptance that those stay a logged gap.

## Provenance check

Every added/changed value confirmed to carry a source:
- 7 new colleges: real `canonical_name` from `data/raw/seat_matrix/seat_matrix_25.csv`, verified directly against the DB.
- 4 new programs: `source_tag = 'seat_matrix_25_only'`, verified directly against the DB.
- 60 fee rows: 100% cite the CSAB-2022 source in `source_note` (verified: `SELECT COUNT(*) WHERE source_note LIKE '%CSAB-2022%'` = 60; `SELECT COUNT(*) WHERE fees_annual_lakhs IS NOT NULL AND source_note IS NULL` = 0).
- 1 reclassification: `IIIT Raichur`, cited to the official JoSAA portal.

No value in this run lacks a citable source. Nothing was estimated,
interpolated, or guessed to "make coverage look better" - every ambiguous
case was left as a logged gap instead (see above).

## Honesty smoke test

Backend restarted (SQLite backend, unchanged since this task didn't touch
`DATABASE_URL` or the connection layer) after rebuilding the similarity
index to reflect the new colleges/fees (a legitimate refresh of an existing
derived artifact from new data, not a logic change - same pattern the
project already uses for its other trained artifacts). Full test suite
still passes (7/7).

Ran both required probes against the live `/chat` endpoint. Notably, a
real LLM endpoint was reachable this time (the first time in this project's
session history) - this task did not set that up, but it means these two
runs are real generations, not the clean-error fallback:

1. **"Which low-fee NITs in northern India are worth considering?"** - no
   student profile, so this routes to semantic retrieval only. The model
   answered: *"the records you provided don't include any fee information
   for the NITs... I can't tell you which low-fee NITs... are worth
   considering."* `blocked_ungrounded_figure: false` (nothing to block - it
   stated no numbers at all). Verified directly: the semantic-only retrieval
   path (no student profile given) does not attach fee/NIRF facts to its
   matched colleges by design (`_semantic_records` only calls
   `_structured_records_for_college` when a student profile is present) -
   so even though real fee data now exists for several of the matched NITs,
   the model correctly had none of it in its context and said so honestly
   instead of guessing. A retrieval-scope characteristic, not a bug this
   task introduced or is in scope to fix.

2. **"What are my chances at IIT Bombay CSE with a rank of 1500?"**
   (`jee_rank: 1500, category: OPEN`) - the model answered that its context
   contained no information about IIT Bombay CSE specifically, and suggested
   what to ask instead. `blocked_ungrounded_figure: false`. Matches the
   root-cause finding in `00_discovery.md` Section 6: rank 1500 is far
   outside CSE's real ~69 predicted closing rank, so CSE is correctly absent
   from this student's eligible-or-reach set - not a fabricated non-answer.

**No fabricated numbers appeared in either response.** Both are consistent
with the honesty guarantee.

## Deliverables (all under `scripts/data_audit/`)

- `00_discovery.md`, `build_reference_set.py` + `reference_expected.csv`,
  `audit_coverage.py` + `coverage_report.md` + `gaps.csv`,
  `remediate_seat_matrix_institutes.py`, `remediate_real_fees.py`,
  `remediation_log.md`, `SUMMARY.md` (this file).
- `college_compass.db.bak` at the repo root (pre-remediation backup,
  checksum-verified identical to the pre-write database).

## Confirmation

- Zero fabricated values. Every added/changed value carries a real,
  checkable source.
- The remediation loop ran one real iteration and reached the point where
  the remaining gaps have no obtainable source in this repo or via the web
  searches performed - a genuine real-source ceiling, not an arbitrary stop.
- The backend starts cleanly and the honesty smoke test passes.
- Nothing committed, pushed, or deployed - no git command was run at any
  point in this task.
