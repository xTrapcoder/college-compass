# Merge execution log


## NIAMT Ranchi

Survivor: `national-institute-of-advanced-manufacturing-technology-ranchi`
Merging in: `national-institute-of-foundry-forge-technology-hatia-ranchi`

Per-cluster backup: `college_compass.db.before_national-institute-of-advanced-manufacturing-technology-ranchi.bak` (sha256 3dd91191e83cf2dc...)

**Pre-merge counts:**

- `national-institute-of-advanced-manufacturing-technology-ranchi`: cutoffs=329, seat_counts=4, nirf_rankings=4, reference_metadata=present
- `national-institute-of-foundry-forge-technology-hatia-ranchi`: cutoffs=388, seat_counts=0, nirf_rankings=0, reference_metadata=present
  Re-pointed 388 row(s) in `cutoffs` from `national-institute-of-foundry-forge-technology-hatia-ranchi` to `national-institute-of-advanced-manufacturing-technology-ranchi`.
  Re-pointed 0 row(s) in `seat_counts` from `national-institute-of-foundry-forge-technology-hatia-ranchi` to `national-institute-of-advanced-manufacturing-technology-ranchi`.
  Re-pointed 0 row(s) in `nirf_rankings` from `national-institute-of-foundry-forge-technology-hatia-ranchi` to `national-institute-of-advanced-manufacturing-technology-ranchi`.
  Discarding `reference_metadata` row for `national-institute-of-foundry-forge-technology-hatia-ranchi` (collision with survivor's own row): {'college_id': 'national-institute-of-foundry-forge-technology-hatia-ranchi', 'fees_annual_lakhs': 0.3065, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 37. Same real institute as NIAMT Ranchi (unmerged rename, see coverage_report.md))"}
  Removed now-empty `colleges` row for `national-institute-of-foundry-forge-technology-hatia-ranchi`.
  Stored former_names on survivor: 'National Institute of Foundry & Forge Technology, Hatia, Ranchi'
  Survivor cutoff span after merge: 2016-2024 (717 rows).

**VERIFIED OK** - NIAMT Ranchi merged successfully.


## Puducherry Technological University

Survivor: `puducherry-technological-university-puducherry`
Merging in: `pondicherry-engineering-college-puducherry`

Per-cluster backup: `college_compass.db.before_puducherry-technological-university-puducherry.bak` (sha256 8ab9ab5cdef9273c...)

**Pre-merge counts:**

- `puducherry-technological-university-puducherry`: cutoffs=463, seat_counts=9, nirf_rankings=1, reference_metadata=none
- `pondicherry-engineering-college-puducherry`: cutoffs=948, seat_counts=0, nirf_rankings=9, reference_metadata=none
  Re-pointed 948 row(s) in `cutoffs` from `pondicherry-engineering-college-puducherry` to `puducherry-technological-university-puducherry`.
  Re-pointed 0 row(s) in `seat_counts` from `pondicherry-engineering-college-puducherry` to `puducherry-technological-university-puducherry`.
  Re-pointed 9 row(s) in `nirf_rankings` from `pondicherry-engineering-college-puducherry` to `puducherry-technological-university-puducherry`.
  Removed now-empty `colleges` row for `pondicherry-engineering-college-puducherry`.
  Stored former_names on survivor: 'Pondicherry Engineering College, Puducherry'
  Survivor cutoff span after merge: 2019-2024 (1411 rows).

**VERIFIED OK** - Puducherry Technological University merged successfully.


## IIIT Tiruchirappalli

Survivor: `indian-institute-of-information-technology-tiruchirappalli`
Merging in: `indian-institute-of-information-technology-srirangam-tiruchirappalli`

Per-cluster backup: `college_compass.db.before_indian-institute-of-information-technology-tiruchirappalli.bak` (sha256 83de4b73c049fa6a...)

**Pre-merge counts:**

- `indian-institute-of-information-technology-tiruchirappalli`: cutoffs=323, seat_counts=3, nirf_rankings=0, reference_metadata=present
- `indian-institute-of-information-technology-srirangam-tiruchirappalli`: cutoffs=400, seat_counts=0, nirf_rankings=0, reference_metadata=present
  Re-pointed 400 row(s) in `cutoffs` from `indian-institute-of-information-technology-srirangam-tiruchirappalli` to `indian-institute-of-information-technology-tiruchirappalli`.
  Re-pointed 0 row(s) in `seat_counts` from `indian-institute-of-information-technology-srirangam-tiruchirappalli` to `indian-institute-of-information-technology-tiruchirappalli`.
  Re-pointed 0 row(s) in `nirf_rankings` from `indian-institute-of-information-technology-srirangam-tiruchirappalli` to `indian-institute-of-information-technology-tiruchirappalli`.
  Discarding `reference_metadata` row for `indian-institute-of-information-technology-srirangam-tiruchirappalli` (collision with survivor's own row): {'college_id': 'indian-institute-of-information-technology-srirangam-tiruchirappalli', 'fees_annual_lakhs': 1.68, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 26. Same real institute as IIIT Tiruchirappalli (unmerged rename, see coverage_report.md))"}
  Removed now-empty `colleges` row for `indian-institute-of-information-technology-srirangam-tiruchirappalli`.
  Stored former_names on survivor: 'Indian Institute of Information Technology Srirangam, Tiruchirappalli'
  Survivor cutoff span after merge: 2016-2024 (723 rows).

**VERIFIED OK** - IIIT Tiruchirappalli merged successfully.


## Guru Ghasidas Vishwavidyalaya

Survivor: `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`
Merging in: `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g`

Per-cluster backup: `college_compass.db.before_school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur.bak` (sha256 05ad684e0903f0b7...)

**Pre-merge counts:**

- `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`: cutoffs=42, seat_counts=9, nirf_rankings=0, reference_metadata=present
- `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g`: cutoffs=1692, seat_counts=0, nirf_rankings=0, reference_metadata=present
  Re-pointed 1692 row(s) in `cutoffs` from `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g` to `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`.
  Re-pointed 0 row(s) in `seat_counts` from `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g` to `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`.
  Re-pointed 0 row(s) in `nirf_rankings` from `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g` to `school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur`.
  Discarding `reference_metadata` row for `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g` (collision with survivor's own row): {'college_id': 'institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g', 'fees_annual_lakhs': 0.23, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 35. Explicitly stated 'All fees are tuition fee per year')"}
  Removed now-empty `colleges` row for `institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g`.
  Stored former_names on survivor: 'Institute of Technology, Guru Ghasidas Vishwavidyalaya (A Central University), Bilaspur, (C.G.)'
  Survivor cutoff span after merge: 2016-2024 (1734 rows).

**VERIFIED OK** - Guru Ghasidas Vishwavidyalaya merged successfully.


## NIFTEM Kundli/Sonepat

Survivor: `national-institute-of-food-technology-entrepreneurship-and-management-kundli`
Merging in: `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana`

Per-cluster backup: `college_compass.db.before_national-institute-of-food-technology-entrepreneurship-and-management-kundli.bak` (sha256 ad19f2ab403138d1...)

**Pre-merge counts:**

- `national-institute-of-food-technology-entrepreneurship-and-management-kundli`: cutoffs=12, seat_counts=1, nirf_rankings=0, reference_metadata=present
- `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana`: cutoffs=133, seat_counts=0, nirf_rankings=0, reference_metadata=present
  Re-pointed 133 row(s) in `cutoffs` from `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana` to `national-institute-of-food-technology-entrepreneurship-and-management-kundli`.
  Re-pointed 0 row(s) in `seat_counts` from `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana` to `national-institute-of-food-technology-entrepreneurship-and-management-kundli`.
  Re-pointed 0 row(s) in `nirf_rankings` from `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana` to `national-institute-of-food-technology-entrepreneurship-and-management-kundli`.
  Discarding `reference_metadata` row for `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana` (collision with survivor's own row): {'college_id': 'national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana', 'fees_annual_lakhs': 1.051, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 49. Same real institute as the '...-kundli' college_id (unmerged rename, see coverage_report.md))"}
  Removed now-empty `colleges` row for `national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana`.
  Stored former_names on survivor: 'National Institute of Food Technology Entrepreneurship and Management, Sonepat, Haryana'
  Survivor cutoff span after merge: 2019-2024 (145 rows).

**VERIFIED OK** - NIFTEM Kundli/Sonepat merged successfully.


## NIFTEM Thanjavur

Survivor: `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`
Merging in: `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu`, `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu`

Per-cluster backup: `college_compass.db.before_national-institute-of-food-technology-entrepreneurship-and-management-thanjavur.bak` (sha256 6ffceaa408c380aa...)

**Pre-merge counts:**

- `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`: cutoffs=43, seat_counts=1, nirf_rankings=4, reference_metadata=present
- `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu`: cutoffs=30, seat_counts=0, nirf_rankings=0, reference_metadata=present
- `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu`: cutoffs=73, seat_counts=0, nirf_rankings=0, reference_metadata=present
  Re-pointed 30 row(s) in `cutoffs` from `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Re-pointed 0 row(s) in `seat_counts` from `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Re-pointed 0 row(s) in `nirf_rankings` from `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Discarding `reference_metadata` row for `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu` (collision with survivor's own row): {'college_id': 'indian-institute-of-crop-processing-technology-thanjavur-tamilnadu', 'fees_annual_lakhs': 0.8105, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 49. Same real institute as NIFTEM Thanjavur (unmerged rename, see coverage_report.md))"}
  Removed now-empty `colleges` row for `indian-institute-of-crop-processing-technology-thanjavur-tamilnadu`.
  Re-pointed 73 row(s) in `cutoffs` from `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Re-pointed 0 row(s) in `seat_counts` from `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Re-pointed 0 row(s) in `nirf_rankings` from `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu` to `national-institute-of-food-technology-entrepreneurship-and-management-thanjavur`.
  Discarding `reference_metadata` row for `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu` (collision with survivor's own row): {'college_id': 'lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu', 'fees_annual_lakhs': 0.8105, 'hostel_available': None, 'location_city': None, 'location_state': None, 'source_note': "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current 2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. CSAB does not cover IITs; IIT fee figures are unaffected by this update. (PDF page 49. Same real institute as NIFTEM Thanjavur (unmerged rename, see coverage_report.md))"}
  Removed now-empty `colleges` row for `lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu`.
  Stored former_names on survivor: 'Indian Institute of Crop Processing Technology, Thanjavur, Tamilnadu; lndian Institute of Food Processing Technology, Thanjavur, Tamil Naidu.'
  Survivor cutoff span after merge: 2016-2024 (146 rows).

**VERIFIED OK** - NIFTEM Thanjavur merged successfully.


## IIIT Sri City

Survivor: `indian-institute-of-information-technology-iiit-sri-city-chittoor`
Merging in: `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh`, `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh`

Per-cluster backup: `college_compass.db.before_indian-institute-of-information-technology-iiit-sri-city-chittoor.bak` (sha256 66e67f353a27b993...)

**Pre-merge counts:**

- `indian-institute-of-information-technology-iiit-sri-city-chittoor`: cutoffs=467, seat_counts=3, nirf_rankings=0, reference_metadata=none
- `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh`: cutoffs=72, seat_counts=0, nirf_rankings=0, reference_metadata=none
- `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh`: cutoffs=72, seat_counts=0, nirf_rankings=0, reference_metadata=none
  Re-pointed 72 row(s) in `cutoffs` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Re-pointed 0 row(s) in `seat_counts` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Re-pointed 0 row(s) in `nirf_rankings` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Removed now-empty `colleges` row for `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh`.
  Re-pointed 72 row(s) in `cutoffs` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Re-pointed 0 row(s) in `seat_counts` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Re-pointed 0 row(s) in `nirf_rankings` from `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh` to `indian-institute-of-information-technology-iiit-sri-city-chittoor`.
  Removed now-empty `colleges` row for `indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh`.
  Stored former_names on survivor: 'Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andhra Pradesh; Indian Institute of Information Technology(IIIT), Sri City, Chittoor District, Andra Pradesh'
  Survivor cutoff span after merge: 2016-2024 (611 rows).

**VERIFIED OK** - IIIT Sri City merged successfully.
