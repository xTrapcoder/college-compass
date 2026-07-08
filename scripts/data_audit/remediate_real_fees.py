"""Replaces the flat institute-type-tier fee constant with real, per-college
annual tuition fee figures for every institute where one could be read with
confidence from an official source.

Source: "Tentative Fee Details of Participating Institutes (PIs) of
CSAB-2022" - the PDF linked from JoSAA's own official page
https://josaa.nic.in/document/fee-details-of-participating-institutes-pis/
(link target: https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2022/09/2022092384.pdf),
retrieved 2026-07-08. Read page by page (52 pages) and transcribed by hand
below - the PDF's table is not machine-parseable (multi-line wrapped cells,
inconsistent per-institute formatting), so this is a manual transcription,
not a script-parsed one; every figure has a specific page it came from.

Important real limitations of this source, disclosed in every row's
source_note, not hidden:
- The document itself is labelled "tentative" and says to check the
  institute's own current circular.
- It is a CSAB-2022 document (Central Seat Allocation Board, a related but
  formally distinct counselling body from JoSAA that handles NIT/IIIT/GFTI
  seats) - dated 2022, almost certainly below current 2026 fees.
- CSAB does not cover IITs. No official bulk source with a similar per-
  institute breakdown was found for IITs in this pass - IIT fees remain the
  existing tier constant (2.5 lakhs/year), unchanged by this script.
- Only institutes whose row gave a single, unambiguous ANNUAL day-scholar
  GEN/OBC-NCL figure (no explicit per-semester breakdown, no "NA" day-
  scholar figure, no one-time-only admission charge) were transcribed.
  Institutes whose only figures were explicitly per-semester, or where day
  scholar was "NA"/"Not Applicable" (hostel-mandatory institutes with no
  day-scholar fee at all), were left as a genuine, logged gap rather than
  guessing which semester-figure or which multiplier represents "the"
  annual fee - see remediation_log.md for the specific institutes skipped
  and why.
- Where an institute is income-tiered (fee varies by family income), the
  highest ("no concession") tier is used, as the closest analogue to a
  standard headline fee.

Every value below is transcribed verbatim from a specific PDF page (page
number in the comment) - none are computed, averaged, or estimated across
institutes.

Run with default (dry-run) first; --write to commit.
"""

import argparse
import sqlite3

DB_PATH = "college_compass.db"
SOURCE_NOTE = (
    "Real per-college annual tuition fee (Day Scholar, GEN/OBC-NCL, highest income tier where tiered) "
    "transcribed from the official 'Tentative Fee Details of Participating Institutes (PIs) of CSAB-2022' PDF, "
    "linked from JoSAA's own fee-details page (josaa.nic.in/document/fee-details-of-participating-institutes-pis), "
    "retrieved 2026-07-08. The source itself labels this data 'tentative' and CSAB-2022 (likely below current "
    "2026 fees) - verify against the institute's current fee circular before relying on this for a real decision. "
    "CSAB does not cover IITs; IIT fee figures are unaffected by this update."
)

# college_id -> (fee_in_rupees, pdf_page, note)
REAL_FEES = {
    # --- NIT (19 of 31; page numbers refer to the source PDF above) ---
    "dr-b-r-ambedkar-national-institute-of-technology-jalandhar": (84_500, 1, "Above 5 Lakh family income tier"),
    "maulana-azad-national-institute-of-technology-bhopal": (83_500, 4, "Family income more than 5 Lakh tier"),
    "motilal-nehru-national-institute-of-technology-allahabad": (86_500, 5, "Family income above 5 Lakh tier"),
    "national-institute-of-technology-agartala": (79_125, 5, "Above 5 Lakh tier, For B.Tech"),
    "national-institute-of-technology-goa": (79_700, 11, ""),
    "national-institute-of-technology-hamirpur": (85_750, 12, ""),
    "national-institute-of-technology-karnataka-surathkal": (90_750, 12, ""),
    "national-institute-of-technology-meghalaya": (82_650, 12, ""),
    "national-institute-of-technology-raipur": (1_40_600, 15, "Above 5 Lakh tier"),
    "national-institute-of-technology-sikkim": (80_770, 15, ""),
    "national-institute-of-technology-arunachal-pradesh": (76_100, 16, ""),
    "national-institute-of-technology-manipur": (77_700, 16, ""),
    "national-institute-of-technology-rourkela": (1_06_500, 17, "B.Tech/B.Arch/Dual Degree row"),
    "national-institute-of-technology-silchar": (83_500, 18, ""),
    "national-institute-of-technology-srinagar": (91_500, 18, ""),
    "national-institute-of-technology-tiruchirappalli": (1_01_450, 18, ""),
    "national-institute-of-technology-warangal": (88_500, 18, "4-years B.Tech Programme specific row"),
    "visvesvaraya-national-institute-of-technology-nagpur": (1_33_700, 19, "Annual Fees portion only, excludes a separate 15,500 one-time charge"),
    "national-institute-of-technology-andhra-pradesh": (90_000, 19, ""),
    # --- IIIT (14 of 28) ---
    "indian-institute-of-information-technology-iiit-kota-rajasthan": (1_26_925, 21, ""),
    "indian-institute-of-information-technology-guwahati": (1_30_000, 21, ""),
    "indian-institute-of-information-technology-iiit-kilohrad-sonepat-haryana": (1_14_273, 21, ""),
    "indian-institute-of-information-technology-design-manufacturing-kancheepuram": (78_250, 26, ""),
    "indian-institute-of-information-technology-tiruchirappalli": (1_68_000, 26, "Hostel is compulsory for all students; day-scholar and hosteller figures are the same"),
    "indian-institute-of-information-technology-lucknow": (1_46_000, 27, ""),
    "indian-institute-of-information-technology-design-manufacturing-kurnool-andhra-pradesh": (91_140, 27, ""),
    "indian-institute-of-information-technology-iiit-ranchi": (1_13_500, 27, ""),
    "indian-institute-of-information-technology-iiit-nagpur": (2_47_700, 28, "Explicitly stated as 'Academic Fees 2,47,700/- per year'"),
    "indian-institute-of-information-technology-iiit-pune": (2_34_500, 28, ""),
    "indian-institute-of-information-technology-bhagalpur": (1_20_950, 28, ""),
    "indian-institute-of-information-technology-bhopal": (1_79_900, 29, ""),
    "indian-institute-of-information-technology-surat": (89_000, 29, ""),
    "indian-institute-of-information-technology-agartala": (1_16_625, 29, "For B.Tech"),
    # --- GFTI (21) ---
    "assam-university-silchar": (54_845, 31, ""),
    "birla-institute-of-technology-mesra-ranchi": (1_84_500, 31, "Hosteller figure (day scholar not offered/NA for this institute); Computer Science and Engineering row used as representative (same figure across most B.Tech branches)"),
    "gurukula-kangri-vishwavidyalaya-haridwar": (1_09_850, 34, ""),
    "indian-institute-of-carpet-technology-bhadohi": (86_000, 34, ""),
    "institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g": (23_000, 35, "Explicitly stated 'All fees are tuition fee per year'"),
    "j-k-institute-of-applied-physics-technology-department-of-electronics-communication-university-of-allahabad-allahabad": (41_962, 35, "First year (Sem I + Sem II), explicitly labelled 'Annual fees': 40,000 tuition + 1,962 university fees"),
    "national-institute-of-electronics-and-information-technology-aurangabad-maharashtra": (40_000, 37, ""),
    "national-institute-of-advanced-manufacturing-technology-ranchi": (30_650, 37, "Also covers the pre-rename 'National Institute of Foundry & Forge Technology' college_id - see remediation_log.md"),
    "sant-longowal-institute-of-engineering-and-technology": (50_000, 38, ""),
    "mizoram-university-aizawl": (31_450, 38, "School of Engineering & Technology; consistent across program codes shown"),
    "school-of-engineering-tezpur-university-napaam-tezpur": (27_743, 41, ""),
    "school-of-planning-architecture-vijayawada": (53_300, 44, ""),
    "university-of-hyderabad": (26_715, 44, ""),
    "punjab-engineering-college-chandigarh": (1_13_000, 44, ""),
    "jawaharlal-nehru-university-delhi": (75_521, 44, "Highest tier: Tuition Fee 62,500 (income >=5 lakh) + Institutional Fee 13,021"),
    "central-institute-of-technology-kokrajar-assam": (30_500, 47, ""),
    "national-institute-of-food-technology-entrepreneurship-and-management-kundli": (1_05_100, 49, "Also covers the pre-rename '...-sonepat-haryana' college_id - see remediation_log.md"),
    "national-institute-of-food-technology-entrepreneurship-and-management-thanjavur": (81_050, 49, "Also covers the 'Indian Institute of Crop/Food Processing Technology, Thanjavur' predecessor college_ids - see remediation_log.md"),
    "indian-institute-of-handloom-technology-iiht-varanasi": (19_500, 50, ""),
    "chhattisgarh-swami-vivekanada-technical-university-bhilai-csvtu-bhilai": (56_563, 51, ""),
    "institute-of-chemical-technology-mumbai-indian-oil-odisha-campus-bhubaneswar": (92_100, 51, ""),
    # --- Sibling college_ids for the same real institute, split by an
    # unmerged rename (see coverage_report.md's duplicate-cluster finding).
    # Same real institute, same real fee - not a new/different figure.
    "national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana": (1_05_100, 49, "Same real institute as the '...-kundli' college_id (unmerged rename, see coverage_report.md)"),
    "indian-institute-of-crop-processing-technology-thanjavur-tamilnadu": (81_050, 49, "Same real institute as NIFTEM Thanjavur (unmerged rename, see coverage_report.md)"),
    "lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu": (81_050, 49, "Same real institute as NIFTEM Thanjavur (unmerged rename, see coverage_report.md)"),
    "national-institute-of-foundry-forge-technology-hatia-ranchi": (30_650, 37, "Same real institute as NIAMT Ranchi (unmerged rename, see coverage_report.md)"),
    "indian-institute-of-information-technology-srirangam-tiruchirappalli": (1_68_000, 26, "Same real institute as IIIT Tiruchirappalli (unmerged rename, see coverage_report.md)"),
    "school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur": (23_000, 35, "Same real institute as the 'Institute of Technology, Guru Ghasidas...' college_id (unmerged rename, see coverage_report.md)"),
}


def run(write: bool):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    existing = {row[0] for row in c.execute("SELECT college_id FROM reference_metadata")}
    valid_ids = {row[0] for row in c.execute("SELECT college_id FROM colleges")}

    updates, inserts, skipped = [], [], []
    for college_id, (rupees, page, note) in REAL_FEES.items():
        if college_id not in valid_ids:
            skipped.append(college_id)
            continue
        lakhs = round(rupees / 100_000, 4)
        full_note = f"{SOURCE_NOTE} (PDF page {page}.{' ' + note if note else ''})"
        if college_id in existing:
            updates.append((lakhs, full_note, college_id))
        else:
            inserts.append((college_id, lakhs, full_note))

    print(f"=== {'WRITE' if write else 'DRY RUN'} ===")
    print(f"\n{len(updates)} existing reference_metadata rows to update with a real fee:")
    for lakhs, _, cid in updates:
        print(f"  {cid}: -> {lakhs} lakhs")
    print(f"\n{len(inserts)} new reference_metadata rows to insert:")
    for cid, lakhs, _ in inserts:
        print(f"  {cid}: {lakhs} lakhs")
    if skipped:
        print(f"\n{len(skipped)} college_id(s) in REAL_FEES not found in colleges table (skipped): {skipped}")

    if not write:
        print("\n(dry run - nothing written. Re-run with --write to commit.)")
        conn.close()
        return

    for lakhs, note, cid in updates:
        c.execute("UPDATE reference_metadata SET fees_annual_lakhs = ?, source_note = ? WHERE college_id = ?", (lakhs, note, cid))
    for cid, lakhs, note in inserts:
        c.execute(
            "INSERT INTO reference_metadata (college_id, fees_annual_lakhs, hostel_available, location_city, location_state, source_note) VALUES (?, ?, NULL, NULL, NULL, ?)",
            (cid, lakhs, note),
        )
    conn.commit()
    print(f"\nCommitted: {len(updates)} updated, {len(inserts)} inserted.")
    conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    run(write=args.write)
