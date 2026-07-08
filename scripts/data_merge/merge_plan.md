# Merge plan (PROPOSAL - requires approval before any write)

Based on `00_merge_discovery.md`. Nothing has been written yet. This plan
covers 6 clusters (7 cluster-rows in the PRD's table; two are 3-way) = 9
member ids merging into their 7 survivors... wait, 6 clusters total (NIFTEM
Thanjavur and IIIT Sri City are each 3-way, the other 4 are 2-way):
4×2 + 2×3 = 14 member ids total, of which 6 members survive as canonical
and 8 members merge away. IIT (ISM) Dhanbad is excluded per scope.

## Schema addition (needs approval here)

Add one nullable column to `colleges`:

```sql
ALTER TABLE colleges ADD COLUMN former_names TEXT;
```

Also added to `db/models.py` (`College.former_names = Column(String,
nullable=True)`) so schema and code never drift, matching this project's
existing convention (`db/schema.sql` is generated from `db/models.py`).

Semicolon-separated list of the merged-away member(s)' `canonical_name`,
verbatim, e.g. `"National Institute of Foundry & Forge Technology, Hatia, Ranchi"`.

**The one code touch this plan requires outside `scripts/data_merge/`:**
`models/counsellor_retrieval.py`'s `build_lookup_cache()` will read this new
column and register each former name as an alias resolving to the
survivor's `college_id`, alongside the aliases it already derives from
`canonical_name`. This is the minimal change needed for the DoD's "resolves
under either name via /chat" - a stored-but-unread column would not satisfy
that requirement. No other file changes.

## Collision rule applied throughout

Every `reference_metadata` collision found in discovery is an exact-duplicate
value (same fee, same or NULL location fields) - keep the survivor's row,
discard the other(s), log the discarded row's full values (not just a
count). Where the survivor is NULL on a field and a discarded member has a
real value, carry it over (applies once: NIAMT's `hostel_available`/
`location_city`/`location_state`).

`cutoffs` and `seat_counts`: no collisions are possible (year ranges
confirmed non-overlapping in discovery) - every row simply gets re-pointed
to the survivor.

`nirf_rankings`: no collisions (confirmed non-overlapping years in every
cluster, including Puducherry's old-name-through-2024/new-name-2025 split) -
every row re-points to the survivor.

## Per-cluster plan

### 1. NIAMT Ranchi
- Survivor: `national-institute-of-advanced-manufacturing-technology-ranchi`
- Merging in: `national-institute-of-foundry-forge-technology-hatia-ranchi`
- Re-point: 388 `cutoffs` rows (2016-2021 → survivor). No `seat_counts` to move (old member has 0). No `nirf_rankings` to move (old member has 0).
- `reference_metadata` collision: both have a row (fee 0.3065 lakhs, identical). Keep survivor's row (already has `hostel_available=1, location_city='Ranchi', location_state='Jharkhand'`); discard old member's row (fee 0.3065, all location fields NULL) - log full discarded values.
- Former name stored: "National Institute of Foundry & Forge Technology, Hatia, Ranchi"
- Nothing ambiguous.

### 2. Puducherry Technological University
- Survivor: `puducherry-technological-university-puducherry`
- Merging in: `pondicherry-engineering-college-puducherry`
- Re-point: 948 `cutoffs` rows (2019-2021 → survivor). No `seat_counts` to move (old has 0). **9 `nirf_rankings` rows (2016-2024) move to survivor**, joining the survivor's existing 1 row (2025) - survivor ends with 10 NIRF rows total, one per year 2016-2025, zero overlap.
- `reference_metadata`: neither has a row - nothing to reconcile.
- Former name stored: "Pondicherry Engineering College, Puducherry"
- Note: this is the one cluster where NIRF data itself needs moving (not just cutoffs/seats) - flagging so it isn't missed at execution.

### 3. IIIT Tiruchirappalli
- Survivor: `indian-institute-of-information-technology-tiruchirappalli`
- Merging in: `indian-institute-of-information-technology-srirangam-tiruchirappalli`
- Re-point: 400 `cutoffs` rows (2016-2020 → survivor). No `seat_counts`/`nirf_rankings` on old member.
- `reference_metadata` collision: both have a row (fee 1.68 lakhs, identical, all location fields NULL both sides). Keep survivor's, discard old's - log full discarded values.
- Former name stored: "Indian Institute of Information Technology Srirangam, Tiruchirappalli"
- Nothing ambiguous.

### 4. Guru Ghasidas Vishwavidyalaya
- Survivor: `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`
- Merging in: `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g`
- Re-point: 1692 `cutoffs` rows (2016-2023 → survivor). No `seat_counts`/`nirf_rankings` on old member.
- `reference_metadata` collision: both have a row (fee 0.23 lakhs, identical, all location NULL both sides). Keep survivor's, discard old's.
- Former name stored: "Institute of Technology, Guru Ghasidas Vishwavidyalaya (A Central University), Bilaspur, (C.G.)"
- Note: the survivor only has 1 year of cutoff history (2024) versus the old member's 8 years (2016-2023) - correct per Decision 1 (newest name wins regardless of how little history it has under that name), but flagging since it's the most lopsided cluster.

### 5. NIFTEM Kundli/Sonepat
- Survivor: `national-institute-of-food-technology-entrepreneurship-and-management-kundli`
- Merging in: `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana`
- Re-point: 133 `cutoffs` rows (2019-2022 → survivor). No `seat_counts`/`nirf_rankings` on old member.
- `reference_metadata` collision: both have a row (fee 1.051 lakhs, identical, all location NULL both sides). Keep survivor's, discard old's.
- Former name stored: "National Institute of Food Technology Entrepreneurship and Management, Sonepat, Haryana"
- Nothing ambiguous.

### 6. NIFTEM Thanjavur (3-way)
- Survivor: `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`
- Merging in (both): `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu` (2016), `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu` (2020-2021)
- Re-point: 30 + 73 = 103 `cutoffs` rows total → survivor (joining the survivor's own 43 rows for 2022-2024; final survivor cutoff history spans 2016, 2020-2021, 2022-2024 - not fully continuous since 2017-2019 has no data from any of the three sources, which is a genuine pre-existing gap in the source data, not something this merge can or should fabricate). No `seat_counts` on either merging member. No `nirf_rankings` on either merging member (all 4 of the survivor's own NIRF rows stay as-is).
- `reference_metadata` collision: all three have a row (fee 0.8105 lakhs, identical, all location NULL). Keep survivor's, discard both others - log both discarded rows' full values.
- Former names stored (both, semicolon-separated): "Indian Institute of Crop Processing Technology, Thanjavur, Tamilnadu; lndian Institute of Food Processing Technology, Thanjavur, Tamil Naidu."
- Note: cutoff-history continuity check (Section 6, Definition of Done) will show a real gap (2017-2019) that predates this merge and isn't something a merge can fix - the verification step should treat "continuous across what data exists, no artificial gap introduced by the merge itself" as the pass criterion, not "zero gaps ever."

### 7. IIIT Sri City (3-way)
- Survivor: `indian-institute-of-information-technology-iiit-sri-city-chittoor` (determined from data - see discovery; holds 2018-2024, the most recent and by far the most complete)
- Merging in (both): `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh` (2017 only), `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh` (2016 only, contains the "Andra"/"Andhra" typo)
- Re-point: 72 + 72 = 144 `cutoffs` rows → survivor (joining the survivor's own 467 rows for 2018-2024; final span 2016-2024 continuous). No `seat_counts` on either merging member (survivor already has 3 rows, 2025). No `nirf_rankings` anywhere in this cluster (all three have 0).
- `reference_metadata`: none of the three has a row - nothing to reconcile.
- Former names stored (both): "Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andhra Pradesh; Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andra Pradesh"
- Nothing ambiguous - this is the cleanest cluster (zero collisions of any kind).

## Verification plan per cluster (applied identically, per Section 6 step 5)

After each cluster's writes: zero rows in any of the 4 referencing tables
still point at a merged-away id; row conservation (moved rows + kept
survivor rows = pre-merge total, minus exactly the logged discards, with
NIRF and reference_metadata called out explicitly since those are the two
tables with real reconciliation math beyond simple re-pointing); cutoff-year
continuity across what data exists (not fabricating a gap-free history);
former_names stored and non-empty.

## Summary for approval

6 clusters, 8 members merging into 6 survivors, IIT (ISM) Dhanbad untouched.
One schema addition (`colleges.former_names`, nullable TEXT) and one
resulting code touch (`build_lookup_cache()` reads it). Every
`reference_metadata` collision is an exact-duplicate value with a clean,
lossless resolution. No blending, no averaging, no fabricated continuity.

**Awaiting your go-ahead before any write.**
