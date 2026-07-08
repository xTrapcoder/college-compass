# Merge discovery

Ground truth for the merge plan. Everything below was verified directly
against the live `college_compass.db` and `db/models.py`, not assumed from
the prior audit's findings.

Working directory confirmed: `D:\project\college compass` (the outer copy).
The nested `college compass\college compass\` duplicate exists and is
untouched. Not a git repository; no git command is run anywhere in this task.

## 1. Verified college_ids

All 18 `college_id` strings named in the PRD (9 in-scope-cluster members +
2 IIT-ISM-Dhanbad out-of-scope members, some clusters have 2-3 members) were
looked up directly and found to exist verbatim. None are mistyped or missing.
`institute_type` is internally consistent within every in-scope cluster
(no cross-type conflicts), and correctly *inconsistent* for the excluded
Dhanbad pair (GFTI vs IIT - confirming why it's out of scope).

## 2. Foreign-key map (derived from `db/models.py`, the schema's single
source of truth - not assumed)

Exactly four tables reference `colleges.college_id`:

| Table | FK column | Notes |
|---|---|---|
| `cutoffs` | `college_id` | also FK's `program_id` to `programs` |
| `seat_counts` | `college_id` | also FK's `program_id` to `programs` |
| `nirf_rankings` | `college_id` | |
| `reference_metadata` | `college_id` | this is ALSO the table's primary key - at most one row per college_id, so a merge collision here is a hard structural conflict, not just a duplicate |

`programs` has no reference to `college_id` at all (branches are
college-independent) - confirmed, not assumed.

No other table, and no unexpected reference, was found.

## 3. Pre-merge ledger (row counts per member, per referencing table)

| Cluster | college_id | cutoffs (year range) | seat_counts | nirf_rankings (years) | reference_metadata |
|---|---|---|---|---|---|
| NIAMT Ranchi | `...-foundry-forge-technology-hatia-ranchi` (old) | 388 (2016-2021) | 0 | 0 | 1 |
| | `...-advanced-manufacturing-technology-ranchi` (new) | 329 (2022-2024) | 4 (2025) | 4 (2022-2025) | 1 |
| Puducherry Tech. Univ. | `pondicherry-engineering-college-puducherry` (old) | 948 (2019-2021) | 0 | 9 (2016-2024) | 0 |
| | `puducherry-technological-university-puducherry` (new) | 463 (2022-2024) | 9 (2025) | 1 (2025) | 0 |
| IIIT Tiruchirappalli | `...-srirangam-tiruchirappalli` (old) | 400 (2016-2020) | 0 | 0 | 1 |
| | `...-tiruchirappalli` (new) | 323 (2021-2024) | 3 (2025) | 0 | 1 |
| Guru Ghasidas | `institute-of-technology-...` (old) | 1692 (2016-2023) | 0 | 0 | 1 |
| | `school-of-studies-of-engineering-and-technology-...` (new) | 42 (2024 only) | 9 (2025) | 0 | 1 |
| NIFTEM Kundli/Sonepat | `...-sonepat-haryana` (old) | 133 (2019-2022) | 0 | 0 | 1 |
| | `...-kundli` (new) | 12 (2023-2024) | 1 (2025) | 0 | 1 |
| NIFTEM Thanjavur | `indian-institute-of-crop-processing-technology-...` (oldest) | 30 (2016) | 0 | 0 | 1 |
| | `lndian-institute-of-food-processing-technology-...` (middle) | 73 (2020-2021) | 0 | 0 | 1 |
| | `...-entrepreneurship-and-management-thanjavur` (newest) | 43 (2022-2024) | 1 (2025) | 4 (2022-2025) | 1 |
| IIIT Sri City | `...-iiit-sri-city-chittoor` (no suffix) | 467 (2018-2024) | 3 (2025) | 0 | 0 |
| | `...-chittoor-district-andhra-pradesh` | 72 (2017 only) | 0 | 0 | 0 |
| | `...-chittoor-district-andra-pradesh` (typo) | 72 (2016 only) | 0 | 0 | 0 |

**Canonical survivor per cluster** (newest/most-recent-holding name, per
Decision 1) - all consistent with the PRD's own stated ordering, and for
IIIT Sri City (which the PRD didn't order) determined here from the year
data: the no-suffix `...-iiit-sri-city-chittoor` holds 2018-2024, clearly the
most recent and most complete, so it is the survivor; the two suffixed
variants (2017-only, 2016-only) are the older predecessors.

**Cutoff-year overlap check:** zero overlap in every cluster - confirmed by
MIN/MAX per member, which by construction rules out any hidden overlapping
row. No collision is structurally possible in `cutoffs` or `seat_counts` for
any cluster (year ranges don't overlap; where only one member holds
`seat_counts`, there's nothing to collide with).

**`nirf_rankings` note (Puducherry):** not a collision, but worth flagging -
the *old* name (`pondicherry-engineering-college-puducherry`) carries NIRF
data for 2016-2024 (9 rows), and the *new* name carries only 2025 (1 row).
NIRF apparently kept using the old name through 2024 and only switched for
the 2025 edition. No year overlap, so after merging the survivor should hold
all 10 rows (9 + 1), not a discard.

**`reference_metadata` collisions - the only real collision class found:**
5 of 7 clusters have a `reference_metadata` row on *every* member (NIAMT,
IIIT Tiruchirappalli, Guru Ghasidas, NIFTEM Kundli/Sonepat, NIFTEM Thanjavur
3-way). Inspected every one directly: **all are exact-duplicate fee figures**
(0.3065 / 1.68 / 0.23 / 1.051 / 0.8105 lakhs respectively, identical across
every member of a given cluster) - these came from this project's own prior
data-coverage audit, which deliberately gave sibling college_ids of a known
duplicate the same real, sourced fee (see each row's own `source_note`,
which already says "Same real institute as..."/"Also covers the pre-rename
... college_id"). NIAMT's survivor row additionally carries
`hostel_available=1, location_city='Ranchi', location_state='Jharkhand'`
that the old row lacks (NULL) - the only real value to carry over; every
other field in every other collision is identical or NULL on both sides.
Puducherry and IIIT Sri City have zero `reference_metadata` rows on any
member - no collision there.

## 4. Alias storage

No alias field or table exists anywhere in the schema (`db/models.py`
inspected directly: `colleges` has only `college_id, canonical_name,
institute_type, state, nirf_rank_latest`). The only existing alias mechanism
is in application code, not the database: `models/counsellor_retrieval.py`'s
`build_lookup_cache()` derives short-form aliases (e.g. "iit bombay") from
`canonical_name` at startup, plus a small hardcoded `MANUAL_ALIASES` dict for
nicknames that don't reduce to a clean pattern (e.g. "nit trichy").

**Proposed minimal addition** (for approval at the checkpoint): a nullable
`former_names` column on `colleges` (semicolon-separated list of the merged-
away member(s)' `canonical_name`, verbatim). `build_lookup_cache()` would
read this column and register each former name as an additional alias
resolving to the survivor's `college_id` - the smallest change that makes
the DoD's "resolves under either name via /chat" requirement actually true,
not just a column that exists but nothing reads. This is the one code touch
outside `scripts/data_merge/` this task would make, and only because the
task's own required verification (Section 7.4) is impossible to pass
without it.

## 5. Derived artifacts affected

`models/artifacts/similarity_index.faiss` + `similarity_metadata.json` (the
FAISS similarity index) embed one profile per current `college_id` -
merging colleges changes which `college_id`s exist, so this needs rebuilding
after the merge (`python -m models.similarity`) - a data refresh of an
existing artifact, same as the prior audit task already did, not a logic
change.

## 6. Not touched

`indian-school-of-mines-dhanbad` / `indian-institute-of-technology-ism-dhanbad`
(IIT (ISM) Dhanbad) - confirmed out of scope, crosses an institute_type
boundary (GFTI-labelled predecessor to an IIT). Left exactly as-is; not
included in the plan below.

The prior audit's own documents (`scripts/data_audit/coverage_report.md`,
`remediation_log.md`, etc.) reference these pre-merge college_ids as a
point-in-time historical finding. Not edited - they're a record of what was
true when they were written, not live data.
