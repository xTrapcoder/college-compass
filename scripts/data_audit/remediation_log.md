# Remediation log

## Iteration 1

**Gaps closed:**

1. **7 institutes with real, sourced 2025 seat-matrix data added** (were previously
   dropped at ingest since `colleges` is built only from cutoff-history sources,
   and these 7 never appear in any cutoff-history source - only the 2025 seat
   matrix, which was already sitting unused in the repo):
   - Islamic University of Science and Technology Kashmir
   - National Institute of Electronics and Information Technology, Ajmer/Gorakhpur/Patna/Ropar (4 campuses)
   - Rajiv Gandhi National Aviation University, Fursatganj, Amethi (UP)
   - Shri G. S. Institute of Technology and Science Indore

   17 real 2025 seat_counts rows added across these 7 (`scripts/data_audit/remediate_seat_matrix_institutes.py`).
   4 new `programs` rows added for real branch names in their seat-matrix rows
   that didn't match any existing program (e.g. "B.Tech in CSE (AI and ML)").
   No cutoff/rank history exists for any of the 7 in any source, so they will
   not receive a `/recommend` forecast - a real, visible, honest gap (empty
   eligibility results), not a fabricated one.

2. **IIIT Raichur misclassification fixed**: `institute_type` corrected from
   `GFTI` to `IIIT`, per the official JoSAA portal's own categorization.

3. **Real per-college fee data for 54 real institutions (60 college_id rows,
   including duplicate-sibling college_ids for the same real institute)**,
   replacing the flat institute-type-tier constant with a real, sourced figure
   from the official CSAB-2022 fee-details PDF (`scripts/data_audit/remediate_real_fees.py`
   documents the exact source, page number, and any caveat for every single
   value). 19 NITs, 14 IIITs, 21 GFTIs. **Zero IITs** - the source document
   (CSAB, not JoSAA proper) does not cover IITs at all; no other bulk
   official IIT fee source was found in this pass.

**Gaps NOT closed, and why (real-source ceiling reached for this iteration):**

- **9 of the 16 missing institutes** (NIELIT Ropar/Patna/Ajmer/Gorakhpur was
  actually 4 of the 7 closed above via the seat matrix - the remaining 9:
  NIELIT Agartala/Aizawl/Imphal/Calicut/Kohima, NITTTR Bhopal, Central
  University of Karnataka, Central University of Punjab Bathinda) do not
  appear in ANY raw source file in this repo (verified: grepped every raw
  CSV/DB file for each name, zero matches). No real data exists anywhere in
  this repo to add them. This needs either a newer official JoSAA seat
  matrix/cutoff export, or Aryan supplying a source.

- **Remaining ~79 of 133 pre-existing colleges still have only the flat
  tier-constant fee** (or no fee at all): the official CSAB-2022 PDF's
  per-institute rows were skipped wherever the fee figure was ambiguous
  (explicitly per-semester with no reliable multiplier to a real annual
  figure, or "NA"/"Not Applicable" for day-scholar with no annual figure at
  all, or a one-time-charge-only figure). Converting those ambiguous figures
  into a single annual number without institute-specific verification would
  mean guessing which number represents "the" fee - exactly what the
  unbreakable rule forbids. These stay open as genuine gaps. See
  `coverage_report.md` for the full list.

- **No fee source at all exists for IITs.** CSAB does not process IIT seats.
  Searched for an equivalent official IIT-specific bulk fee document; found
  general fee-range commentary (unofficial aggregator sites) but no official
  per-institute IIT breakdown. Left as a gap - the existing 2.5 lakh/year
  tier constant for IITs is unchanged (still disclosed as an approximation,
  not represented as a real per-college figure).

- **8 rename/duplicate clusters were found but NOT merged** (see
  `coverage_report.md`) - this is a schema-level entity-resolution decision
  (choosing a canonical college_id, repointing foreign keys across cutoffs/
  seat_counts/nirf_rankings/reference_metadata) that goes beyond "add a
  missing value," and risks silently combining two things that aren't
  actually the same if any one of the 8 turns out to be wrong. Documented
  precisely instead, with the internal evidence (non-overlapping year
  ranges meeting at a clean boundary) for each. Left for Aryan to decide.

- **The "IIT Bombay CSE missing" symptom** was confirmed to be a retrieval-
  logic issue (no "CSE" abbreviation match, eligibility-only filtering), not
  a data gap. Out of scope to fix under this PRD's data-only mandate (rule
  #4). Documented in `00_discovery.md` Section 6.

**Coverage change:** re-run in Section "Final coverage" of `SUMMARY.md`.

**Loop exit decision:** stopping after 1 iteration. The remaining
institution-level gaps (9 institutes) and most remaining fee gaps have no
real source available in this repo or found via web search in this pass -
re-running the same search process again would not close any new gaps
(the "iteration closes zero new gaps" exit condition, reached in substance
even though it's being called out after iteration 1 rather than iteration 2,
since the specific remaining items were already confirmed sourceless during
this same iteration's research, not discovered fresh in a second pass).
