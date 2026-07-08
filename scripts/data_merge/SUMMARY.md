# Summary: duplicate/rename college merge

## Scope note

Not a git repository. No `git init`, branch, commit, or push was run anywhere
in this task - the developer handles version control themselves.

## What merged

**7 clusters merged, 9 member `college_id`s merged into 7 survivors.**
(The PRD's own Definition of Done states this exact figure - "7 rows / 9
member ids" - which matches what actually executed; an earlier line in
`merge_plan.md`'s closing summary said "8 members" - that was a slip while
writing the plan, not a discrepancy in execution. The actual counts, verified
against the database before and after, are 9 members / 7 survivors.)

| Cluster | Survivor | Merged in | cutoffs moved |
|---|---|---|---|
| NIAMT Ranchi | `...-advanced-manufacturing-technology-ranchi` | `...-foundry-forge-technology-hatia-ranchi` | 388 |
| Puducherry Technological University | `puducherry-technological-university-puducherry` | `pondicherry-engineering-college-puducherry` | 948 (+ 9 NIRF rows) |
| IIIT Tiruchirappalli | `...-tiruchirappalli` | `...-srirangam-tiruchirappalli` | 400 |
| Guru Ghasidas Vishwavidyalaya | `school-of-studies-of-...-bilaspur` | `institute-of-technology-...-bilaspur-c-g` | 1692 |
| NIFTEM Kundli/Sonepat | `...-kundli` | `...-sonepat-haryana` | 133 |
| NIFTEM Thanjavur (3-way) | `...-thanjavur` | crop-processing (30) + food-processing typo'd name (73) | 103 |
| IIIT Sri City (3-way) | `...-iiit-sri-city-chittoor` | 2 suffixed variants (72 + 72) | 144 |

All 7 clusters merged successfully; **none were left unmerged** - every
collision found in discovery turned out to be an exact-duplicate value
(same fee, from this project's own prior data-coverage audit, which had
already given sibling duplicate rows the same real sourced figure), so
every merge proceeded cleanly with zero blending, averaging, or fabrication.

**IIT (ISM) Dhanbad: confirmed UNTOUCHED.** `indian-school-of-mines-dhanbad`
still has 491 cutoff rows and `institute_type='GFTI'`;
`indian-institute-of-technology-ism-dhanbad` is unchanged. Still awaits a
separate decision, as instructed.

## Schema change

Added `colleges.former_names` (nullable TEXT, semicolon-separated), applied
to both `db/models.py` and the live database (`ALTER TABLE`), with
`db/schema.sql` regenerated to match. One resulting code change:
`models/counsellor_retrieval.py`'s `build_lookup_cache()` now reads this
column and registers each former name as an alias to the survivor's
`college_id` - the minimal change needed for old-name resolution to
actually work, per the approved plan.

## Collisions resolved

Every `reference_metadata` collision (5 of 7 clusters, 6 discarded rows
total) was an exact-duplicate fee value with identical or NULL location
fields - kept the survivor's row, discarded the duplicate, full discarded
values logged in `merge_log.md`. One real carry-over: NIAMT's survivor
already held `hostel_available=1, location_city='Ranchi',
location_state='Jharkhand'` that the old row lacked (NULL) - nothing was
lost, the richer row was already the one kept. No `cutoffs`/`seat_counts`
collisions occurred anywhere (year ranges were confirmed non-overlapping in
discovery, making a collision structurally impossible).

## Aliases added

All 9 merged-away canonical names are stored in `former_names` on their
survivor and confirmed present in the live alias-resolution map used by
`/chat` (`build_lookup_cache()`'s `alias_to_college_id`).

## Verification

- **Global orphan check**: zero rows anywhere (`colleges`, `cutoffs`,
  `seat_counts`, `nirf_rankings`, `reference_metadata`) reference any of the
  9 removed `college_id`s.
- **Global conservation**: `colleges` 140 → 131 (exactly -9). `cutoffs`
  352,432 → 352,432 (unchanged total - pure re-pointing). `seat_counts` 921 →
  921 (unchanged). `nirf_rankings` 554 → 554 (unchanged). `reference_metadata`
  95 → 89 (exactly -6, matching the 6 logged discards). All arithmetic
  reconciles exactly.
- **Similarity index rebuilt**: `python -m models.similarity`, now indexes
  all 131 post-merge colleges (verified: 131 vectors, 131 college_ids).
- **Backend + honesty smoke test**: full test suite passes (7/7). Backend
  restarted cleanly.
  - **NIAMT Ranchi**: live `/chat` probe by both the old name ("National
    Institute of Foundry & Forge Technology, Hatia, Ranchi") and the new
    name both resolved `source_college_ids` to the single survivor. The
    new-name query surfaced real numbers (predicted closing rank 62,300,
    admission probability 0.95, fee 0.3065 lakhs) with zero fabrication.
  - **Puducherry Technological University** and **IIIT Sri City**: alias
    resolution and continuous merged history confirmed directly at the
    retrieval-data layer (`build_lookup_cache()`'s alias map correctly
    resolves both old names to their survivor; `_historical_closing_ranks`/
    `_structured_records_for_college` return real, correct records - 46 and
    32 respectively - for the survivor). The raw `cutoffs` table's merged
    span is 2019-2024 and 2016-2024 respectively (see `merge_log.md`),
    confirming continuity.
  - **Incidental finding, not a merge defect**: live `/chat` probes for
    these last two, phrased as natural questions using the institute's full
    name, hit a **pre-existing, unrelated** retrieval-logic quirk -
    `_match_branch`'s core-topic fallback matches a generic word like
    "Engineering" or "Information Technology" against the question text,
    including the part where the student is naming the college itself (both
    "Pondicherry **Engineering** College" and any "Indian Institute of
    **Information Technology**..." contain such a word in their own name).
    This spuriously narrows the structured lookup to a branch that may not
    exist at that specific college, zeroing the result and producing an
    honest-but-unhelpful "no records" answer (**no fabricated numbers - the
    validator correctly had nothing to block**). This bug predates this
    merge (it would misfire on any institute whose name contains such a
    word, merged or not) and is out of scope to fix here (rule: no backend
    logic changes beyond what's strictly needed for the merge itself).
    Flagged as a separate follow-up task.

## Count check

`colleges`: 140 → 131, exactly the 9 merged-away members. Dhanbad pair
unchanged (still 2 separate rows, still different `institute_type`s).

## What's awaiting the developer

- **IIT (ISM) Dhanbad** still needs its own separate decision (out of scope
  here, per the PRD).
- A separate, pre-existing retrieval-logic bug was found (see above) where
  an institute's own name containing a generic branch-topic word can zero
  out its structured lookup results - flagged as its own follow-up task, not
  fixed in this run.
- Three per-cluster backups plus the pre-run backup remain on disk
  (`college_compass.db.merge.bak`, `college_compass.db.before_<survivor>.bak`
  × 7) - safe to delete once you're satisfied with the result, or keep
  indefinitely; nothing in this task deletes them automatically.

## Deliverables (all under `scripts/data_merge/`)

- `00_merge_discovery.md`, `merge_plan.md` (approved before any write),
  `merge_clusters.py`, `merge_log.md`, `SUMMARY.md` (this file).
- `college_compass.db.merge.bak` (pre-run) + 7 per-cluster
  `.before_<survivor>.bak` backups, all checksum-verified at creation time.

## Confirmation

- Discovery verified every in-scope `college_id` and mapped every foreign-key
  reference before any write.
- A merge plan was produced and explicitly approved at the checkpoint before
  execution began.
- All 7 clusters merged cleanly; none were unsafe or left unmerged.
- IIT (ISM) Dhanbad is untouched.
- Old names are preserved as searchable aliases via the new `former_names`
  column, and confirmed to actually resolve (not just stored-but-unread).
- Zero orphaned references; row conservation reconciles exactly for every
  table; no fabricated or blended values anywhere.
- Similarity index rebuilt; backend starts; both old-name and new-name
  probes resolve to the correct survivor; no fabricated numbers appeared in
  any test.
- Nothing committed, pushed, or deployed - no git command was run.
