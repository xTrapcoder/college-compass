"""Builds reference_expected.csv: the yardstick for the coverage audit.

Source: the official JoSAA participating-institutes list, fetched live from
https://josaa.admissions.nic.in/applicant/seatmatrix/instituteview.aspx
(the live application portal linked from https://josaa.nic.in/document/participating-institutes-3/,
JoSAA's own "Participating Institutes" page) on 2026-07-08. That page displays
"JoSAA 2026-27 Participating Institutes" - the current cycle at the time of
this audit.

IISc Bangalore is listed on the official page but is deliberately excluded
here: this system's own scope (see README.md) is JEE Main / JoSAA admission
into IITs/NITs/IIITs/GFTIs. IISc's JoSAA seats are filled from JEE Advanced
only, not JEE Main, so it was never in scope - not a gap.

Every official institute is mapped against the existing `colleges` table by
hand (name matching across this data is not reliable enough to fully
automate: JoSAA's official names use abbreviations like "MNIT Jaipur" or
"BIT Mesra" while the DB stores full names harvested from cutoff-history
CSVs, e.g. "Malaviya National Institute of Technology Jaipur"). Every mapping
decision below is a concrete, checkable claim about two specific strings,
not a guess.

Run: python -m scripts.data_audit.build_reference_set
Writes: scripts/data_audit/reference_expected.csv
"""

import csv
import os

SOURCE_URL = "https://josaa.admissions.nic.in/applicant/seatmatrix/instituteview.aspx"
SOURCE_NOTE = "JoSAA 2026-27 Participating Institutes (official portal), retrieved 2026-07-08"

# (official_name, category) exactly as listed on the official portal.
OFFICIAL_INSTITUTES = [
    # --- IIT (23) ---
    ("IIT Bhubaneswar", "IIT"), ("IIT Bombay", "IIT"), ("IIT Mandi", "IIT"), ("IIT Delhi", "IIT"),
    ("IIT Indore", "IIT"), ("IIT Kharagpur", "IIT"), ("IIT Hyderabad", "IIT"), ("IIT Jodhpur", "IIT"),
    ("IIT Kanpur", "IIT"), ("IIT Madras", "IIT"), ("IIT Gandhinagar", "IIT"), ("IIT Patna", "IIT"),
    ("IIT Roorkee", "IIT"), ("IIT (ISM) Dhanbad", "IIT"), ("IIT Ropar", "IIT"), ("IIT (BHU) Varanasi", "IIT"),
    ("IIT Guwahati", "IIT"), ("IIT Bhilai", "IIT"), ("IIT Goa", "IIT"), ("IIT Palakkad", "IIT"),
    ("IIT Tirupati", "IIT"), ("IIT Jammu", "IIT"), ("IIT Dharwad", "IIT"),
    # --- IISc (out of scope, see docstring) ---
    ("Indian Institute of Science, Bangalore", "IISc (out of scope)"),
    # --- NIT (31) ---
    ("NIT Jalandhar", "NIT"), ("MNIT Jaipur", "NIT"), ("MANIT Bhopal", "NIT"), ("MNNIT Allahabad", "NIT"),
    ("NIT Agartala", "NIT"), ("NIT Calicut", "NIT"), ("NIT Delhi", "NIT"), ("NIT Durgapur", "NIT"),
    ("NIT Goa", "NIT"), ("NIT Hamirpur", "NIT"), ("NIT Karnataka, Surathkal", "NIT"), ("NIT Meghalaya", "NIT"),
    ("NIT Nagaland", "NIT"), ("NIT Patna", "NIT"), ("NIT Puducherry", "NIT"), ("NIT Raipur", "NIT"),
    ("NIT Sikkim", "NIT"), ("NIT Arunachal Pradesh", "NIT"), ("NIT Jamshedpur", "NIT"), ("NIT Kurukshetra", "NIT"),
    ("NIT Manipur", "NIT"), ("NIT Mizoram", "NIT"), ("NIT Rourkela", "NIT"), ("NIT Silchar", "NIT"),
    ("NIT Srinagar", "NIT"), ("NIT Tiruchirappalli", "NIT"), ("NIT Uttarakhand", "NIT"), ("NIT Warangal", "NIT"),
    ("SVNIT Surat", "NIT"), ("VNIT Nagpur", "NIT"), ("NIT Andhra Pradesh", "NIT"),
    # --- IIIT (26) ---
    ("IIITM Gwalior", "IIIT"), ("IIIT Kota", "IIIT"), ("IIIT Guwahati", "IIIT"), ("IIIT Kalyani", "IIIT"),
    ("IIIT Sonepat", "IIIT"), ("IIIT Una", "IIIT"), ("IIIT Sri City", "IIIT"), ("IIIT Vadodara", "IIIT"),
    ("IIIT Allahabad", "IIIT"), ("IIITDM Kancheepuram", "IIIT"), ("IIITDM Jabalpur", "IIIT"), ("IIIT Manipur", "IIIT"),
    ("IIIT Tiruchirappalli", "IIIT"), ("IIIT Lucknow", "IIIT"), ("IIIT Dharwad", "IIIT"), ("IIITDM Kurnool", "IIIT"),
    ("IIIT Kottayam", "IIIT"), ("IIIT Ranchi", "IIIT"), ("IIIT Nagpur", "IIIT"), ("IIIT Pune", "IIIT"),
    ("IIIT Bhagalpur", "IIIT"), ("IIIT Bhopal", "IIIT"), ("IIIT Surat", "IIIT"), ("IIIT Agartala", "IIIT"),
    ("IIIT Raichur", "IIIT"), ("IIIT Vadodara - International Campus Diu", "IIIT"),
    # --- Other GFTIs (57) ---
    ("IIEST Shibpur", "GFTI"), ("Assam University, Silchar", "GFTI"), ("BIT Mesra, Ranchi", "GFTI"),
    ("Gurukula Kangri Vishwavidyalaya, Haridwar", "GFTI"), ("Indian Institute of Carpet Technology, Bhadohi", "GFTI"),
    ("IITRAM, Ahmedabad", "GFTI"), ("Guru Ghasidas Vishwavidyalaya, Bilaspur", "GFTI"),
    ("University of Allahabad (J.K. Institute)", "GFTI"), ("NIELIT Aurangabad", "GFTI"), ("NIAMT Ranchi", "GFTI"),
    ("SLIET Longowal", "GFTI"), ("Mizoram University, Aizawl", "GFTI"), ("Tezpur University", "GFTI"),
    ("School of Planning & Architecture, Bhopal", "GFTI"), ("School of Planning & Architecture, New Delhi", "GFTI"),
    ("School of Planning & Architecture, Vijayawada", "GFTI"), ("SMVDU Katra", "GFTI"), ("IIIT Naya Raipur", "GFTI"),
    ("University of Hyderabad", "GFTI"), ("Punjab Engineering College, Chandigarh", "GFTI"),
    ("Jawaharlal Nehru University, Delhi", "GFTI"), ("IIIT Bhubaneswar", "GFTI"), ("CIT Kokrajhar, Assam", "GFTI"),
    ("Puducherry Technological University", "GFTI"), ("GKCIET Malda", "GFTI"), ("Central University of Rajasthan", "GFTI"),
    ("NIFTEM Kundli", "GFTI"), ("NIFTEM Thanjavur", "GFTI"), ("NERIST Arunachal Pradesh", "GFTI"),
    ("IIHT Varanasi", "GFTI"), ("CSVTU Bhilai", "GFTI"), ("ICT Mumbai (IOC Campus), Bhubaneswar", "GFTI"),
    ("North-Eastern Hill University, Shillong", "GFTI"), ("Central University of Jammu", "GFTI"),
    ("Dr. H.S. Gour University, Sagar", "GFTI"), ("Central University of Haryana", "GFTI"),
    ("BIT Mesra Deoghar Campus", "GFTI"), ("BIT Mesra Patna Campus", "GFTI"), ("IIHT Salem", "GFTI"),
    ("Gati Shakti Vishwavidyalaya, Vadodara", "GFTI"), ("Central University of Jharkhand", "GFTI"),
    ("NIELIT Ropar", "GFTI"), ("NIELIT Patna", "GFTI"), ("NIELIT Ajmer", "GFTI"), ("NIELIT Gorakhpur", "GFTI"),
    ("Rajiv Gandhi National Aviation University, Amethi", "GFTI"),
    ("Islamic University of Science and Technology, Kashmir", "GFTI"),
    ("Shri G.S. Institute of Technology and Science, Indore", "GFTI"), ("NITTTR Bhopal", "GFTI"),
    ("Central University of Karnataka", "GFTI"), ("NIELIT Agartala", "GFTI"), ("NIELIT Aizawl", "GFTI"),
    ("NIELIT Imphal", "GFTI"), ("NIELIT Calicut", "GFTI"), ("NIELIT Kohima", "GFTI"), ("NIELIT Srinagar", "GFTI"),
    ("Central University of Punjab, Bathinda", "GFTI"),
]

# official_name -> (status, [college_ids in our DB], note)
# status is one of: MATCHED, MISSING, DUPLICATE, MISCLASSIFIED, OUT_OF_SCOPE
MAPPING = {
    # IIT - all 23 matched 1:1, no gaps.
    "IIT Bhubaneswar": ("MATCHED", ["indian-institute-of-technology-bhubaneswar"], ""),
    "IIT Bombay": ("MATCHED", ["indian-institute-of-technology-bombay"], ""),
    "IIT Mandi": ("MATCHED", ["indian-institute-of-technology-mandi"], ""),
    "IIT Delhi": ("MATCHED", ["indian-institute-of-technology-delhi"], ""),
    "IIT Indore": ("MATCHED", ["indian-institute-of-technology-indore"], ""),
    "IIT Kharagpur": ("MATCHED", ["indian-institute-of-technology-kharagpur"], ""),
    "IIT Hyderabad": ("MATCHED", ["indian-institute-of-technology-hyderabad"], ""),
    "IIT Jodhpur": ("MATCHED", ["indian-institute-of-technology-jodhpur"], ""),
    "IIT Kanpur": ("MATCHED", ["indian-institute-of-technology-kanpur"], ""),
    "IIT Madras": ("MATCHED", ["indian-institute-of-technology-madras"], ""),
    "IIT Gandhinagar": ("MATCHED", ["indian-institute-of-technology-gandhinagar"], ""),
    "IIT Patna": ("MATCHED", ["indian-institute-of-technology-patna"], ""),
    "IIT Roorkee": ("MATCHED", ["indian-institute-of-technology-roorkee"], ""),
    "IIT (ISM) Dhanbad": (
        "DUPLICATE",
        ["indian-institute-of-technology-ism-dhanbad", "indian-school-of-mines-dhanbad"],
        "Indian School of Mines Dhanbad was converted into an IIT in 2016 (publicly documented). Our DB carries both: 'indian-school-of-mines-dhanbad' (institute_type=GFTI, cutoffs 2016 only, 491 rows) and 'indian-institute-of-technology-ism-dhanbad' (institute_type=IIT, cutoffs 2017-2024, 5560 rows) - a clean non-overlapping boundary at exactly the known rename year, one real institute split across the GFTI/IIT category boundary.",
    ),
    "IIT Ropar": ("MATCHED", ["indian-institute-of-technology-ropar"], ""),
    "IIT (BHU) Varanasi": ("MATCHED", ["indian-institute-of-technology-bhu-varanasi"], ""),
    "IIT Guwahati": ("MATCHED", ["indian-institute-of-technology-guwahati"], ""),
    "IIT Bhilai": ("MATCHED", ["indian-institute-of-technology-bhilai"], ""),
    "IIT Goa": ("MATCHED", ["indian-institute-of-technology-goa"], ""),
    "IIT Palakkad": ("MATCHED", ["indian-institute-of-technology-palakkad"], ""),
    "IIT Tirupati": ("MATCHED", ["indian-institute-of-technology-tirupati"], ""),
    "IIT Jammu": ("MATCHED", ["indian-institute-of-technology-jammu"], ""),
    "IIT Dharwad": ("MATCHED", ["indian-institute-of-technology-dharwad"], ""),
    "Indian Institute of Science, Bangalore": ("OUT_OF_SCOPE", [], "JEE Advanced only, not JEE Main - out of this system's stated scope"),

    # NIT - all 31 matched 1:1, no gaps.
    "NIT Jalandhar": ("MATCHED", ["dr-b-r-ambedkar-national-institute-of-technology-jalandhar"], ""),
    "MNIT Jaipur": ("MATCHED", ["malaviya-national-institute-of-technology-jaipur"], ""),
    "MANIT Bhopal": ("MATCHED", ["maulana-azad-national-institute-of-technology-bhopal"], ""),
    "MNNIT Allahabad": ("MATCHED", ["motilal-nehru-national-institute-of-technology-allahabad"], ""),
    "NIT Agartala": ("MATCHED", ["national-institute-of-technology-agartala"], ""),
    "NIT Calicut": ("MATCHED", ["national-institute-of-technology-calicut"], ""),
    "NIT Delhi": ("MATCHED", ["national-institute-of-technology-delhi"], ""),
    "NIT Durgapur": ("MATCHED", ["national-institute-of-technology-durgapur"], ""),
    "NIT Goa": ("MATCHED", ["national-institute-of-technology-goa"], ""),
    "NIT Hamirpur": ("MATCHED", ["national-institute-of-technology-hamirpur"], ""),
    "NIT Karnataka, Surathkal": ("MATCHED", ["national-institute-of-technology-karnataka-surathkal"], ""),
    "NIT Meghalaya": ("MATCHED", ["national-institute-of-technology-meghalaya"], ""),
    "NIT Nagaland": ("MATCHED", ["national-institute-of-technology-nagaland"], ""),
    "NIT Patna": ("MATCHED", ["national-institute-of-technology-patna"], ""),
    "NIT Puducherry": ("MATCHED", ["national-institute-of-technology-puducherry"], ""),
    "NIT Raipur": ("MATCHED", ["national-institute-of-technology-raipur"], ""),
    "NIT Sikkim": ("MATCHED", ["national-institute-of-technology-sikkim"], ""),
    "NIT Arunachal Pradesh": ("MATCHED", ["national-institute-of-technology-arunachal-pradesh"], ""),
    "NIT Jamshedpur": ("MATCHED", ["national-institute-of-technology-jamshedpur"], ""),
    "NIT Kurukshetra": ("MATCHED", ["national-institute-of-technology-kurukshetra"], ""),
    "NIT Manipur": ("MATCHED", ["national-institute-of-technology-manipur"], ""),
    "NIT Mizoram": ("MATCHED", ["national-institute-of-technology-mizoram"], ""),
    "NIT Rourkela": ("MATCHED", ["national-institute-of-technology-rourkela"], ""),
    "NIT Silchar": ("MATCHED", ["national-institute-of-technology-silchar"], ""),
    "NIT Srinagar": ("MATCHED", ["national-institute-of-technology-srinagar"], ""),
    "NIT Tiruchirappalli": ("MATCHED", ["national-institute-of-technology-tiruchirappalli"], ""),
    "NIT Uttarakhand": ("MATCHED", ["national-institute-of-technology-uttarakhand"], ""),
    "NIT Warangal": ("MATCHED", ["national-institute-of-technology-warangal"], ""),
    "SVNIT Surat": ("MATCHED", ["sardar-vallabhbhai-national-institute-of-technology-surat"], ""),
    "VNIT Nagpur": ("MATCHED", ["visvesvaraya-national-institute-of-technology-nagpur"], ""),
    "NIT Andhra Pradesh": ("MATCHED", ["national-institute-of-technology-andhra-pradesh"], ""),

    # IIIT - 25 matched, 2 extra duplicate rows for Sri City, 1 misclassified (Raichur sits under GFTI).
    "IIITM Gwalior": ("MATCHED", ["atal-bihari-vajpayee-indian-institute-of-information-technology-management-gwalior"], ""),
    "IIIT Kota": ("MATCHED", ["indian-institute-of-information-technology-iiit-kota-rajasthan"], ""),
    "IIIT Guwahati": ("MATCHED", ["indian-institute-of-information-technology-guwahati"], ""),
    "IIIT Kalyani": ("MATCHED", ["indian-institute-of-information-technology-iiit-kalyani-west-bengal"], ""),
    "IIIT Sonepat": ("MATCHED", ["indian-institute-of-information-technology-iiit-kilohrad-sonepat-haryana"], ""),
    "IIIT Una": ("MATCHED", ["indian-institute-of-information-technology-iiit-una-himachal-pradesh"], ""),
    "IIIT Sri City": (
        "DUPLICATE",
        [
            "indian-institute-of-information-technology-iiit-sri-city-chittoor",
            "indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh",
            "indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh",
        ],
        "One real institute split across 3 college_ids by the ingestion pipeline's name-matching (one has a typo, 'Andra' for 'Andhra'). Their cutoff/program history is fragmented across all 3 instead of consolidated under one college_id.",
    ),
    "IIIT Vadodara": ("MATCHED", ["indian-institute-of-information-technology-iiit-vadodara-gujrat"], "DB spells 'Gujrat', official spelling is 'Gujarat' - a real typo, not re-verified against a primary source beyond the official portal's own spelling of the state name"),
    "IIIT Allahabad": ("MATCHED", ["indian-institute-of-information-technology-allahabad"], ""),
    "IIITDM Kancheepuram": ("MATCHED", ["indian-institute-of-information-technology-design-manufacturing-kancheepuram"], ""),
    "IIITDM Jabalpur": ("MATCHED", ["pt-dwarka-prasad-mishra-indian-institute-of-information-technology-design-manufacture-jabalpur"], ""),
    "IIIT Manipur": ("MATCHED", ["indian-institute-of-information-technology-manipur"], ""),
    "IIIT Tiruchirappalli": (
        "DUPLICATE",
        [
            "indian-institute-of-information-technology-srirangam-tiruchirappalli",
            "indian-institute-of-information-technology-tiruchirappalli",
        ],
        "Likely one real institute (Srirangam is a locality within Tiruchirappalli) split across 2 college_ids - not independently confirmed against a primary source beyond the official portal listing only one 'IIIT Tiruchirappalli'; flagged, not merged, since merging without independent confirmation risks combining two real distinct things.",
    ),
    "IIIT Lucknow": ("MATCHED", ["indian-institute-of-information-technology-lucknow"], ""),
    "IIIT Dharwad": ("MATCHED", ["indian-institute-of-information-technology-iiit-dharwad"], ""),
    "IIITDM Kurnool": ("MATCHED", ["indian-institute-of-information-technology-design-manufacturing-kurnool-andhra-pradesh"], ""),
    "IIIT Kottayam": ("MATCHED", ["indian-institute-of-information-technology-iiit-kottayam"], ""),
    "IIIT Ranchi": ("MATCHED", ["indian-institute-of-information-technology-iiit-ranchi"], ""),
    "IIIT Nagpur": ("MATCHED", ["indian-institute-of-information-technology-iiit-nagpur"], ""),
    "IIIT Pune": ("MATCHED", ["indian-institute-of-information-technology-iiit-pune"], ""),
    "IIIT Bhagalpur": ("MATCHED", ["indian-institute-of-information-technology-bhagalpur"], ""),
    "IIIT Bhopal": ("MATCHED", ["indian-institute-of-information-technology-bhopal"], ""),
    "IIIT Surat": ("MATCHED", ["indian-institute-of-information-technology-surat"], ""),
    "IIIT Agartala": ("MATCHED", ["indian-institute-of-information-technology-agartala"], ""),
    "IIIT Raichur": (
        "MATCHED",
        ["indian-institute-of-information-technology-raichur-karnataka"],
        "CLOSED in remediation iteration 1: institute_type was 'GFTI', corrected to 'IIIT' per the official JoSAA portal's categorization.",
    ),
    "IIIT Vadodara - International Campus Diu": ("MATCHED", ["indian-institute-of-information-technology-vadodara-international-campus-diu-iiitvicd"], ""),

    # GFTI - see notes; several rename-duplicates, 16 genuinely missing (7 of which
    # have real, sourced 2025 seat-matrix data already sitting in our own raw files).
    "IIEST Shibpur": ("MATCHED", ["indian-institute-of-engineering-science-and-technology-shibpur"], ""),
    "Assam University, Silchar": ("MATCHED", ["assam-university-silchar"], ""),
    "BIT Mesra, Ranchi": ("MATCHED", ["birla-institute-of-technology-mesra-ranchi"], ""),
    "Gurukula Kangri Vishwavidyalaya, Haridwar": ("MATCHED", ["gurukula-kangri-vishwavidyalaya-haridwar"], ""),
    "Indian Institute of Carpet Technology, Bhadohi": ("MATCHED", ["indian-institute-of-carpet-technology-bhadohi"], ""),
    "IITRAM, Ahmedabad": ("MATCHED", ["institute-of-infrastructure-technology-research-and-management-ahmedabad"], ""),
    "Guru Ghasidas Vishwavidyalaya, Bilaspur": (
        "DUPLICATE",
        [
            "institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g",
            "school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur",
        ],
        "Likely the same university's engineering school under two names - not independently confirmed as genuinely 2 separate JoSAA-participating units, so flagged rather than merged.",
    ),
    "University of Allahabad (J.K. Institute)": ("MATCHED", ["j-k-institute-of-applied-physics-technology-department-of-electronics-communication-university-of-allahabad-allahabad"], ""),
    "NIELIT Aurangabad": ("MATCHED", ["national-institute-of-electronics-and-information-technology-aurangabad-maharashtra"], ""),
    "NIAMT Ranchi": (
        "DUPLICATE",
        [
            "national-institute-of-advanced-manufacturing-technology-ranchi",
            "national-institute-of-foundry-forge-technology-hatia-ranchi",
        ],
        "NIAMT Ranchi is the renamed National Institute of Foundry & Forge Technology (NIFFT) - publicly documented rename. Our DB carries both the old and new name as separate college_ids, splitting one real institute's cutoff history across two rows.",
    ),
    "SLIET Longowal": ("MATCHED", ["sant-longowal-institute-of-engineering-and-technology"], ""),
    "Mizoram University, Aizawl": ("MATCHED", ["mizoram-university-aizawl"], ""),
    "Tezpur University": ("MATCHED", ["school-of-engineering-tezpur-university-napaam-tezpur"], ""),
    "School of Planning & Architecture, Bhopal": ("MATCHED", ["school-of-planning-architecture-bhopal"], ""),
    "School of Planning & Architecture, New Delhi": ("MATCHED", ["school-of-planning-architecture-new-delhi"], ""),
    "School of Planning & Architecture, Vijayawada": ("MATCHED", ["school-of-planning-architecture-vijayawada"], ""),
    "SMVDU Katra": ("MATCHED", ["shri-mata-vaishno-devi-university-katra-jammu-kashmir"], ""),
    "IIIT Naya Raipur": ("MATCHED", ["international-institute-of-information-technology-naya-raipur"], "Named 'IIIT' but JoSAA categorizes it as GFTI, not IIIT - matches our DB's classification, not an error"),
    "University of Hyderabad": ("MATCHED", ["university-of-hyderabad"], ""),
    "Punjab Engineering College, Chandigarh": ("MATCHED", ["punjab-engineering-college-chandigarh"], ""),
    "Jawaharlal Nehru University, Delhi": ("MATCHED", ["jawaharlal-nehru-university-delhi"], ""),
    "IIIT Bhubaneswar": ("MATCHED", ["international-institute-of-information-technology-bhubaneswar"], "Named 'IIIT' but JoSAA categorizes it as GFTI, not IIIT - matches our DB's classification, not an error"),
    "CIT Kokrajhar, Assam": ("MATCHED", ["central-institute-of-technology-kokrajar-assam"], "DB spells 'Kokrajar', official spelling is 'Kokrajhar'"),
    "Puducherry Technological University": (
        "DUPLICATE",
        [
            "puducherry-technological-university-puducherry",
            "pondicherry-engineering-college-puducherry",
        ],
        "Pondicherry Engineering College was converted into Puducherry Technological University (publicly documented rename; exact effective year not independently confirmed here). Our own cutoff data shows a clean non-overlapping boundary: 'Pondicherry Engineering College' covers 2019-2021 (948 rows), 'Puducherry Technological University' covers 2022-2024 (463 rows) - strong internal evidence these are one institute split across the rename, not two.",
    ),
    "GKCIET Malda": ("MATCHED", ["ghani-khan-choudhary-institute-of-engineering-and-technology-malda-west-bengal"], ""),
    "Central University of Rajasthan": ("MATCHED", ["central-university-of-rajasthan-rajasthan"], ""),
    "NIFTEM Kundli": (
        "DUPLICATE",
        [
            "national-institute-of-food-technology-entrepreneurship-and-management-kundli",
            "national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana",
        ],
        "Kundli is located in Sonepat district, Haryana - likely the same institute listed under two location descriptors, not independently confirmed as 2 separate campuses.",
    ),
    "NIFTEM Thanjavur": (
        "DUPLICATE",
        [
            "national-institute-of-food-technology-entrepreneurship-and-management-thanjavur",
            "indian-institute-of-crop-processing-technology-thanjavur-tamilnadu",
            "lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu",
        ],
        "IICPT Thanjavur was renamed/upgraded to NIFTEM-Thanjavur (publicly documented). Our own cutoff data shows 3 non-overlapping year ranges for what looks like one institute: 'Indian Institute of Crop Processing Technology' 2016 only (30 rows), 'lndian Institute of Food Processing Technology, ... Tamil Naidu' (note: typo'd name, lowercase L and 'Naidu' for 'Nadu') 2020-2021 (73 rows), current NIFTEM name 2022-2024 (43 rows).",
    ),
    "NERIST Arunachal Pradesh": ("MATCHED", ["north-eastern-regional-institute-of-science-and-technology-nirjuli-791109-itanagar-arunachal-pradesh"], ""),
    "IIHT Varanasi": ("MATCHED", ["indian-institute-of-handloom-technology-iiht-varanasi"], ""),
    "CSVTU Bhilai": ("MATCHED", ["chhattisgarh-swami-vivekanada-technical-university-bhilai-csvtu-bhilai"], ""),
    "ICT Mumbai (IOC Campus), Bhubaneswar": ("MATCHED", ["institute-of-chemical-technology-mumbai-indian-oil-odisha-campus-bhubaneswar"], ""),
    "North-Eastern Hill University, Shillong": ("MATCHED", ["north-eastern-hill-university-shillong"], ""),
    "Central University of Jammu": ("MATCHED", ["central-university-of-jammu"], ""),
    "Dr. H.S. Gour University, Sagar": ("MATCHED", ["institute-of-engineering-and-technology-dr-h-s-gour-university-sagar-a-central-university"], ""),
    "Central University of Haryana": ("MATCHED", ["central-university-of-haryana"], ""),
    "BIT Mesra Deoghar Campus": ("MATCHED", ["birla-institute-of-technology-deoghar-off-campus"], ""),
    "BIT Mesra Patna Campus": ("MATCHED", ["birla-institute-of-technology-patna-off-campus"], ""),
    "IIHT Salem": ("MATCHED", ["indian-institute-of-handloom-technology-salem"], ""),
    "Gati Shakti Vishwavidyalaya, Vadodara": ("MATCHED", ["gati-shakti-vishwavidyalaya-vadodara"], ""),
    "Central University of Jharkhand": ("MATCHED", ["cu-jharkhand"], ""),

    # Genuinely missing from the colleges table - 7 have real 2025 seat-matrix
    # data already sitting in data/raw/seat_matrix/seat_matrix_25.csv (unused
    # because build_seat_counts() can only assign a college_id that already
    # exists in `colleges`, which is built from cutoff-history sources only -
    # these institutes never appear in any cutoff-history source, only the
    # 2025 seat matrix). The other 9 do not appear in ANY raw source file at all.
    "NIELIT Ropar": (
        "MATCHED",
        ["national-institute-of-electronics-and-information-technology-ropar-punjab"],
        "CLOSED in remediation iteration 1: added as a new college from real 2025 seat-matrix data already in data/raw/seat_matrix/seat_matrix_25.csv (was previously dropped at ingest). No cutoff/rank history exists - will not receive a /recommend forecast.",
    ),
    "NIELIT Patna": (
        "MATCHED",
        ["national-institute-of-electronics-and-information-technology-patna-bihar"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "NIELIT Ajmer": (
        "MATCHED",
        ["national-institute-of-electronics-and-information-technology-ajmer-rajasthan"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "NIELIT Gorakhpur": (
        "MATCHED",
        ["national-institute-of-electronics-and-information-technology-gorakhpur-up"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "Rajiv Gandhi National Aviation University, Amethi": (
        "MATCHED",
        ["rajiv-gandhi-national-aviation-university-fursatganj-amethi-up"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "Islamic University of Science and Technology, Kashmir": (
        "MATCHED",
        ["islamic-university-of-science-and-technology-kashmir"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "Shri G.S. Institute of Technology and Science, Indore": (
        "MATCHED",
        ["shri-g-s-institute-of-technology-and-science-indore"],
        "CLOSED in remediation iteration 1 - see NIELIT Ropar's note.",
    ),
    "NITTTR Bhopal": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "Central University of Karnataka": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Agartala": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Aizawl": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Imphal": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Calicut": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Kohima": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
    "NIELIT Srinagar": ("MISSING", [], "Not in any raw source file (verified: only NIELIT Ajmer/Gorakhpur/Patna/Ropar/Aurangabad appear in seat_matrix_25.csv, not Srinagar). No real data available in this repo to add."),
    "Central University of Punjab, Bathinda": ("MISSING", [], "Not in any raw source file. No real data available in this repo to add."),
}


def build():
    rows = []
    for name, category in OFFICIAL_INSTITUTES:
        status, college_ids, note = MAPPING.get(name, ("MISSING", [], "not yet mapped"))
        rows.append(
            {
                "official_name": name,
                "category": category,
                "status": status,
                "matched_college_ids": ";".join(college_ids),
                "note": note,
                "source": SOURCE_URL,
                "source_note": SOURCE_NOTE,
            }
        )

    out_path = os.path.join(os.path.dirname(__file__), "reference_expected.csv")
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    print(f"wrote {out_path}: {len(rows)} official institutes")
    from collections import Counter

    print("status counts:", Counter(r["status"] for r in rows))
    return rows


if __name__ == "__main__":
    build()
