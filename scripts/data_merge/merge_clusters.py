"""Executes the 6 approved rename/duplicate merges from merge_plan.md, one
cluster at a time, each with its own backup, execution, and verification -
if verification fails for a cluster, that cluster's backup is restored and
the cluster is logged as failed/unmerged; execution continues to the next
cluster rather than aborting the whole run.

Every collision in every cluster was confirmed in discovery to be an exact-
duplicate reference_metadata value - kept the survivor's row, discarded the
duplicate (full values logged). No blending, no averaging, no fabrication.

Run: python -m scripts.data_merge.merge_clusters
"""

import hashlib
import shutil
import sqlite3

DB_PATH = "college_compass.db"
LOG_PATH = "scripts/data_merge/merge_log.md"

REFERENCING_TABLES = ["cutoffs", "seat_counts", "nirf_rankings"]

CLUSTERS = [
    {
        "name": "NIAMT Ranchi",
        "survivor": "national-institute-of-advanced-manufacturing-technology-ranchi",
        "members": ["national-institute-of-foundry-forge-technology-hatia-ranchi"],
    },
    {
        "name": "Puducherry Technological University",
        "survivor": "puducherry-technological-university-puducherry",
        "members": ["pondicherry-engineering-college-puducherry"],
    },
    {
        "name": "IIIT Tiruchirappalli",
        "survivor": "indian-institute-of-information-technology-tiruchirappalli",
        "members": ["indian-institute-of-information-technology-srirangam-tiruchirappalli"],
    },
    {
        "name": "Guru Ghasidas Vishwavidyalaya",
        "survivor": "school-of-studies-of-engineering-and-technology-guru-ghasidas-vishwavidyalaya-bilaspur",
        "members": ["institute-of-technology-guru-ghasidas-vishwavidyalaya-a-central-university-bilaspur-c-g"],
    },
    {
        "name": "NIFTEM Kundli/Sonepat",
        "survivor": "national-institute-of-food-technology-entrepreneurship-and-management-kundli",
        "members": ["national-institute-of-food-technology-entrepreneurship-and-management-sonepat-haryana"],
    },
    {
        "name": "NIFTEM Thanjavur",
        "survivor": "national-institute-of-food-technology-entrepreneurship-and-management-thanjavur",
        "members": [
            "indian-institute-of-crop-processing-technology-thanjavur-tamilnadu",
            "lndian-institute-of-food-processing-technology-thanjavur-tamil-naidu",
        ],
    },
    {
        "name": "IIIT Sri City",
        "survivor": "indian-institute-of-information-technology-iiit-sri-city-chittoor",
        "members": [
            "indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andhra-pradesh",
            "indian-institute-of-information-technology-iiit-sri-city-chittoor-district-andra-pradesh",
        ],
    },
]


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def row_counts(conn, college_id):
    c = conn.cursor()
    counts = {}
    for table in REFERENCING_TABLES:
        c.execute(f"SELECT COUNT(*) FROM {table} WHERE college_id = ?", (college_id,))
        counts[table] = c.fetchone()[0]
    c.execute("SELECT * FROM reference_metadata WHERE college_id = ?", (college_id,))
    row = c.fetchone()
    if row:
        cols = [d[0] for d in c.description]
        counts["reference_metadata"] = dict(zip(cols, row))
    else:
        counts["reference_metadata"] = None
    return counts


def merge_one_cluster(cluster, log_lines):
    survivor = cluster["survivor"]
    members = cluster["members"]
    name = cluster["name"]
    backup_path = f"college_compass.db.before_{survivor}.bak"

    log_lines.append(f"\n## {name}\n")
    log_lines.append(f"Survivor: `{survivor}`")
    log_lines.append(f"Merging in: {', '.join(f'`{m}`' for m in members)}\n")

    shutil.copy("college_compass.db", backup_path)
    backup_hash = sha256(backup_path)
    log_lines.append(f"Per-cluster backup: `{backup_path}` (sha256 {backup_hash[:16]}...)\n")

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    pre_counts = {cid: row_counts(conn, cid) for cid in [survivor] + members}
    log_lines.append("**Pre-merge counts:**\n")
    for cid, counts in pre_counts.items():
        log_lines.append(f"- `{cid}`: cutoffs={counts['cutoffs']}, seat_counts={counts['seat_counts']}, nirf_rankings={counts['nirf_rankings']}, reference_metadata={'present' if counts['reference_metadata'] else 'none'}")

    try:
        c.execute("SELECT canonical_name FROM colleges WHERE college_id = ?", (survivor,))
        survivor_name_row = c.fetchone()
        if not survivor_name_row:
            raise RuntimeError(f"survivor {survivor!r} not found in colleges - aborting this cluster")

        former_names = []
        discarded_reference_metadata = []

        for member_id in members:
            c.execute("SELECT canonical_name FROM colleges WHERE college_id = ?", (member_id,))
            member_row = c.fetchone()
            if not member_row:
                raise RuntimeError(f"member {member_id!r} not found in colleges - aborting this cluster")
            former_names.append(member_row[0])

            for table in REFERENCING_TABLES:
                c.execute(f"UPDATE {table} SET college_id = ? WHERE college_id = ?", (survivor, member_id))
                moved = c.rowcount
                log_lines.append(f"  Re-pointed {moved} row(s) in `{table}` from `{member_id}` to `{survivor}`.")

            c.execute("SELECT * FROM reference_metadata WHERE college_id = ?", (member_id,))
            member_ref_row = c.fetchone()
            if member_ref_row:
                cols = [d[0] for d in c.description]
                c.execute("SELECT COUNT(*) FROM reference_metadata WHERE college_id = ?", (survivor,))
                survivor_has_row = c.fetchone()[0] > 0
                if not survivor_has_row:
                    # Not a covered case in the approved plan (every cluster's
                    # discovery showed the survivor already has its own row
                    # whenever a member does) - a real, un-blended row would be
                    # lost by a plain discard, so stop rather than guess.
                    raise RuntimeError(
                        f"reference_metadata collision not covered by the approved plan: "
                        f"{member_id!r} has a row but survivor {survivor!r} does not - aborting cluster"
                    )
                discarded_reference_metadata.append(dict(zip(cols, member_ref_row)))
                log_lines.append(f"  Discarding `reference_metadata` row for `{member_id}` (collision with survivor's own row): {dict(zip(cols, member_ref_row))}")
                c.execute("DELETE FROM reference_metadata WHERE college_id = ?", (member_id,))

            c.execute("SELECT COUNT(*) FROM cutoffs WHERE college_id = ?", (member_id,))
            c.execute("SELECT COUNT(*) FROM seat_counts WHERE college_id = ?", (member_id,))
            c.execute("SELECT COUNT(*) FROM nirf_rankings WHERE college_id = ?", (member_id,))

            remaining = sum(row_counts(conn, member_id)[t] for t in REFERENCING_TABLES)
            if remaining > 0:
                raise RuntimeError(f"member {member_id!r} still has {remaining} referencing rows after re-pointing - aborting")

            c.execute("DELETE FROM colleges WHERE college_id = ?", (member_id,))
            log_lines.append(f"  Removed now-empty `colleges` row for `{member_id}`.")

        combined_former_names = "; ".join(former_names)
        c.execute("SELECT former_names FROM colleges WHERE college_id = ?", (survivor,))
        existing_former = c.fetchone()[0]
        if existing_former:
            combined_former_names = existing_former + "; " + combined_former_names
        c.execute("UPDATE colleges SET former_names = ? WHERE college_id = ?", (combined_former_names, survivor))
        log_lines.append(f"  Stored former_names on survivor: {combined_former_names!r}")

        # --- verification, still inside the try block so any failure rolls back ---
        for member_id in members:
            for table in REFERENCING_TABLES + ["reference_metadata"]:
                c.execute(f"SELECT COUNT(*) FROM {table} WHERE college_id = ?", (member_id,))
                if c.fetchone()[0] != 0:
                    raise RuntimeError(f"orphan check failed: {table} still has rows for merged-away {member_id!r}")
            c.execute("SELECT COUNT(*) FROM colleges WHERE college_id = ?", (member_id,))
            if c.fetchone()[0] != 0:
                raise RuntimeError(f"colleges row for {member_id!r} was not removed")

        post_counts = row_counts(conn, survivor)
        expected = {t: pre_counts[survivor][t] + sum(pre_counts[m][t] for m in members) for t in REFERENCING_TABLES}
        for t in REFERENCING_TABLES:
            if post_counts[t] != expected[t]:
                raise RuntimeError(f"row conservation failed for {t}: expected {expected[t]}, got {post_counts[t]}")

        c.execute("SELECT MIN(year), MAX(year), COUNT(*) FROM cutoffs WHERE college_id = ?", (survivor,))
        min_year, max_year, total = c.fetchone()
        log_lines.append(f"  Survivor cutoff span after merge: {min_year}-{max_year} ({total} rows).")

        conn.commit()
        log_lines.append(f"\n**VERIFIED OK** - {name} merged successfully.\n")
        conn.close()
        return True

    except Exception as exc:
        conn.rollback()
        conn.close()
        shutil.copy(backup_path, "college_compass.db")
        log_lines.append(f"\n**FAILED - RESTORED FROM BACKUP**: {exc}\n")
        return False


def run():
    log_lines = ["# Merge execution log\n"]
    results = {}
    for cluster in CLUSTERS:
        ok = merge_one_cluster(cluster, log_lines)
        results[cluster["name"]] = ok

    with open(LOG_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(log_lines))

    print("\n=== Results ===")
    for name, ok in results.items():
        print(f"  {'OK' if ok else 'FAILED (restored)'}: {name}")
    print(f"\nFull log: {LOG_PATH}")
    return results


if __name__ == "__main__":
    run()
