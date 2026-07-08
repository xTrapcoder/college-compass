"""Closes 7 of the 16 missing-institute gaps identified in gaps.csv: these 7
have real, sourced 2025 seat-matrix data already sitting in
data/raw/seat_matrix/seat_matrix_25.csv, dropped at ingest today because
data_pipeline/normalize.py's build_seat_counts() can only assign a college_id
that already exists in `colleges`, and `colleges` is built only from
cutoff-history sources - these 7 institutes never appear in any cutoff-history
source, only the seat matrix.

Every value written here is real: canonical_name and per-program seat counts
come verbatim from data/raw/seat_matrix/seat_matrix_25.csv (same file, same
aggregation logic as normalize.py's build_seat_counts - grouped by
(college_id, program_id), summing every quota/category/gender row for 2025).
institute_type=GFTI for all 7 comes from the official JoSAA portal
(https://josaa.admissions.nic.in/applicant/seatmatrix/instituteview.aspx,
retrieved 2026-07-08 - see reference_expected.csv). state is populated only
where the raw source string itself states it in a parenthetical; left NULL
otherwise (not guessed from general geography).

No cutoff/rank history exists for these institutes in ANY source, so they
will not receive a /recommend forecast - an honest, visible gap (an empty
eligibility result), not a fabricated one.

Run with --dry-run first (default) to preview; --write to commit.
"""

import argparse
import os
import re
import sqlite3

import pandas as pd

RAW_SEAT_MATRIX = os.path.join("data", "raw", "seat_matrix", "seat_matrix_25.csv")
DB_PATH = "college_compass.db"
SEAT_MATRIX_YEAR = 2025

BRANCH_PATTERN = re.compile(r"^(.*?)\s*\((\d+)\s*Years?,\s*(.*?)\)$")


def match_key(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")


# Verbatim from data/raw/seat_matrix/seat_matrix_25.csv - the exact "institute"
# field the raw file uses. state is populated only when the raw name itself
# carries a parenthetical state; None means the source didn't state one.
TARGET_INSTITUTES = {
    "Islamic University of Science and Technology Kashmir": None,
    "National Institute of Electronics and Information Technology, Ajmer (Rajasthan)": "Rajasthan",
    "National Institute of Electronics and Information Technology, Gorakhpur (UP)": "Uttar Pradesh",
    "National Institute of Electronics and Information Technology, Patna (Bihar)": "Bihar",
    "National Institute of Electronics and Information Technology, Ropar (Punjab)": "Punjab",
    "Rajiv Gandhi National Aviation University, Fursatganj, Amethi (UP)": "Uttar Pradesh",
    "Shri G. S. Institute of Technology and Science Indore": None,
}


def load_seat_matrix():
    df = pd.read_csv(RAW_SEAT_MATRIX, header=None, dtype=str)
    df.columns = ["institute", "program", "quota", "gender"] + [f"cat_{i}" for i in range(10)] + ["row_total_display", "extra_display"]
    df["institute"] = df["institute"].ffill()
    df = df[df["gender"] != "Total Seats"].copy()
    for i in range(10):
        df[f"cat_{i}"] = pd.to_numeric(df[f"cat_{i}"], errors="coerce").fillna(0)
    df["row_seats"] = df[[f"cat_{i}" for i in range(10)]].sum(axis=1)
    return df


def build_plan(conn):
    df = load_seat_matrix()
    df = df[df["institute"].isin(TARGET_INSTITUTES.keys())].copy()

    existing_programs = pd.read_sql("SELECT program_id, branch_name, degree_type, duration_years FROM programs", conn)
    existing_program_ids = set(existing_programs["program_id"])
    program_match_index = {}
    for row in existing_programs.itertuples(index=False):
        key = (match_key(row.branch_name + row.degree_type), row.duration_years)
        program_match_index[key] = row.program_id

    branch_to_program = {}
    new_programs = []
    unresolved_branches = set()
    for full_name in df["program"].dropna().unique():
        m = BRANCH_PATTERN.match(full_name)
        if not m:
            unresolved_branches.add(full_name)
            continue
        branch, duration, degree = m.group(1), int(m.group(2)), m.group(3)
        key = (match_key(branch + degree), duration)
        program_id = program_match_index.get(key)
        if program_id is None:
            # A real branch name from the same real source file, just not
            # previously seen among the 133 existing colleges - add it as a
            # new program row (same slug convention normalize.py uses)
            # rather than dropping real seat-count data for it.
            program_id = slug(f"{branch}-{degree}-{duration}y")
            if program_id not in existing_program_ids:
                new_programs.append(
                    {"program_id": program_id, "branch_name": branch, "degree_type": degree, "duration_years": duration, "source_tag": "seat_matrix_25_only"}
                )
                existing_program_ids.add(program_id)
            program_match_index[key] = program_id
        branch_to_program[full_name] = program_id
    df["program_id"] = df["program"].map(branch_to_program)

    existing_colleges = pd.read_sql("SELECT college_id, canonical_name FROM colleges", conn)
    existing_ids = set(existing_colleges["college_id"])

    new_colleges = []
    for name, state in TARGET_INSTITUTES.items():
        cid = slug(name)
        if cid in existing_ids:
            raise SystemExit(f"college_id collision, would overwrite an existing row: {cid} <- {name!r}")
        new_colleges.append({"college_id": cid, "canonical_name": name, "institute_type": "GFTI", "state": state, "nirf_rank_latest": None})

    df["college_id"] = df["institute"].map({name: slug(name) for name in TARGET_INSTITUTES})
    resolved = df.dropna(subset=["program_id"])
    grouped = resolved.groupby(["college_id", "program_id"], as_index=False)["row_seats"].sum()
    grouped = grouped.rename(columns={"row_seats": "seat_count"})
    grouped["year"] = SEAT_MATRIX_YEAR

    return new_colleges, new_programs, grouped, unresolved_branches


def run(write: bool):
    conn = sqlite3.connect(DB_PATH)
    new_colleges, new_programs, seat_count_rows, unresolved_branches = build_plan(conn)

    print(f"=== {'WRITE' if write else 'DRY RUN'} ===")
    print(f"\n{len(new_colleges)} new colleges:")
    for c in new_colleges:
        print(f"  {c['college_id']} | state={c['state']} | {c['canonical_name']}")

    print(f"\n{len(new_programs)} new programs (real branch names from seat_matrix_25.csv, not previously in the programs table):")
    for p in new_programs:
        print(f"  {p['program_id']} | {p['branch_name']} | {p['degree_type']} | {p['duration_years']}y")

    print(f"\n{len(seat_count_rows)} seat_count rows to insert (2025):")
    print(seat_count_rows.to_string(index=False))

    if unresolved_branches:
        print(f"\n{len(unresolved_branches)} branch name(s) did not even match the expected 'Branch (N Years, Degree)' pattern (dropped, not fabricated):")
        for b in sorted(unresolved_branches):
            print(f"  {b}")

    if not write:
        print("\n(dry run - nothing written. Re-run with --write to commit.)")
        conn.close()
        return

    c = conn.cursor()
    c.execute("SELECT MAX(seat_count_id) FROM seat_counts")
    next_id = (c.fetchone()[0] or 0) + 1

    for college in new_colleges:
        c.execute(
            "INSERT INTO colleges (college_id, canonical_name, institute_type, state, nirf_rank_latest) VALUES (?, ?, ?, ?, ?)",
            (college["college_id"], college["canonical_name"], college["institute_type"], college["state"], college["nirf_rank_latest"]),
        )

    for program in new_programs:
        c.execute(
            "INSERT INTO programs (program_id, branch_name, degree_type, duration_years, source_tag) VALUES (?, ?, ?, ?, ?)",
            (program["program_id"], program["branch_name"], program["degree_type"], program["duration_years"], program["source_tag"]),
        )

    for row in seat_count_rows.itertuples(index=False):
        c.execute(
            "INSERT INTO seat_counts (seat_count_id, college_id, program_id, year, seat_count) VALUES (?, ?, ?, ?, ?)",
            (next_id, row.college_id, row.program_id, int(row.year), int(row.seat_count)),
        )
        next_id += 1

    conn.commit()
    print(f"\nCommitted: {len(new_colleges)} colleges, {len(new_programs)} programs, {len(seat_count_rows)} seat_counts rows.")
    conn.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="commit the changes (default: dry run only)")
    args = parser.parse_args()
    run(write=args.write)
