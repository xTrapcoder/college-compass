import { useState } from "react";
import { useNavigate } from "react-router";
import { Button, FadeIn, Field, RankCardShell } from "../components/kit";
import { branchOptions } from "../data";
import { useSession } from "../state/SessionContext";
import { motion } from "motion/react";
import type { BranchCategoryPref, OwnershipPref } from "../../types";

// The visual design offers a rich set of fields, but the real backend's
// /recommend contract is narrower than the mockup implied. Two fields in the
// original brief have no backing model at all yet - rather than silently
// mis-scoring input the backend ignores, both are blocked at submit time
// with a plain explanation. See KNOWN_ISSUES.md / api/eligibility.py's own
// documented scope for why: this system models JEE Main, Gender-Neutral
// seats only.
const COLLEGE_TYPES = ["IIT", "NIT", "IIIT", "GFTI"] as const;

// Coarse translation from the branch chips to the backend's own
// preferred_branch_category enum (cs_adjacent | core | any) - the exact
// grouping the backend's own earlier UI used ("CS-adjacent: CS, IT..." /
// "Core: Mechanical, Civil, Electrical..."). Mixed or empty selections fall
// back to "any" rather than guessing.
const CS_ADJACENT_BRANCHES = new Set(["Computer Science", "Information Technology"]);
const CORE_BRANCHES = new Set(["Electronics and Communication", "Mechanical", "Electrical", "Civil", "Chemical"]);

function branchesToPref(branches: string[]): BranchCategoryPref {
  if (branches.length === 0) return "any";
  if (branches.every((b) => CS_ADJACENT_BRANCHES.has(b))) return "cs_adjacent";
  if (branches.every((b) => CORE_BRANCHES.has(b))) return "core";
  return "any";
}

// Coarse translation from the college-type chips to the backend's own
// institute_ownership_pref (government | ppp | both) - IIITs are the only
// PPP-run type in this dataset, every other type here is government-run
// (see models/similarity.py's OWNERSHIP_BY_TYPE, the same convention).
function typesToOwnership(types: string[]): OwnershipPref {
  if (types.length === 0) return "both";
  const onlyIIIT = types.every((t) => t === "IIIT");
  const onlyGovt = types.every((t) => t === "IIT" || t === "NIT" || t === "GFTI");
  if (onlyIIIT) return "ppp";
  if (onlyGovt) return "government";
  return "both";
}

export default function RankCard() {
  const nav = useNavigate();
  const { meta, metaStatus, submitProfile } = useSession();

  const [exam, setExam] = useState<"Main" | "Advanced">("Main");
  const [rankType, setRankType] = useState<"Rank" | "Percentile">("Rank");
  const [rank, setRank] = useState<string>("");
  const [category, setCategory] = useState("General");
  const [gender, setGender] = useState("Male");
  const [pwd, setPwd] = useState(false);
  const [homeState, setHomeState] = useState("");
  const [prefersHomeState, setPrefersHomeState] = useState(false);
  const [wantsTopNirf, setWantsTopNirf] = useState(false);
  const [branches, setBranches] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggle = (list: string[], v: string, set: (l: string[]) => void) => {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (exam === "Advanced") {
      setError("This tool currently models JEE Main / JoSAA only. JEE Advanced isn't supported yet.");
      return;
    }
    if (rankType === "Percentile") {
      setError("Percentile isn't supported yet. Switch to Rank and enter your JEE Main CRL or category rank.");
      return;
    }

    const n = Number(rank.replace(/[,\s]/g, ""));
    if (!n || n < 1 || !Number.isFinite(n)) {
      setError("That rank looks off. Enter your JEE Main rank as a whole number.");
      return;
    }

    const backendCategory = category === "General" ? "OPEN" : category;
    const categoryWithPwd = pwd ? `${backendCategory} (PwD)` : backendCategory;

    setLoading(true);
    try {
      await submitProfile({
        jee_rank: n,
        category: categoryWithPwd,
        home_state: homeState || null,
        preferred_branch_category: branchesToPref(branches),
        budget_annual_lakhs: budget ? Number(budget) : null,
        wants_top_nirf: wantsTopNirf,
        institute_ownership_pref: typesToOwnership(types),
        prefers_home_state: prefersHomeState,
      });
      nav("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong reaching the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[880px] mx-auto px-5 md:px-8 py-10 md:py-16">
      <FadeIn>
        <div className="eyebrow mb-3">Step 1 of 1</div>
        <h1>Fill in your rank card.</h1>
        <p className="mt-3 max-w-lg" style={{ color: "var(--ink-500)" }}>
          The more accurate this is, the better your shortlist. Nothing you enter here is shared.
        </p>
      </FadeIn>

      <form onSubmit={submit}>
        <FadeIn delay={0.1} className="mt-8">
          <RankCardShell refNo="CC-2026-JEE-DRAFT">
            <div className="grid md:grid-cols-2 gap-6 md:gap-8">
              <Field label="Exam">
                <Segmented options={["Main", "Advanced"]} value={exam} onChange={(v) => setExam(v as any)} />
              </Field>

              <Field label={rankType === "Rank" ? "Rank" : "Percentile"}>
                <div className="flex items-center gap-2">
                  <Segmented options={["Rank", "Percentile"]} value={rankType} onChange={(v) => setRankType(v as any)} small />
                  <input
                    inputMode="numeric"
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                    className="flex-1 h-11 px-3 mono rounded-[10px] border border-[var(--line)] bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-tint)] focus:outline-none"
                    placeholder="e.g. 12480"
                  />
                </div>
              </Field>

              <Field label="Category" hint="Overall CRL rank for General; category rank (not CRL) for EWS/OBC-NCL/SC/ST.">
                <Select value={category} onChange={setCategory} options={["General", "EWS", "OBC-NCL", "SC", "ST"]} />
              </Field>

              <Field label="Gender" hint="Results currently cover Gender-Neutral seats only; female-only supernumerary seats aren't modeled yet.">
                <Segmented options={["Male", "Female", "Other"]} value={gender} onChange={setGender} small />
              </Field>

              <Field label="PwD">
                <Segmented options={["No", "Yes"]} value={pwd ? "Yes" : "No"} onChange={(v) => setPwd(v === "Yes")} small />
              </Field>

              <Field label="Home state">
                {metaStatus === "loading" ? (
                  <div className="h-11 px-3 flex items-center rounded-[10px] border border-[var(--line)] bg-white text-[14px]" style={{ color: "var(--ink-500)" }}>
                    Loading states…
                  </div>
                ) : (
                  <Select
                    value={homeState}
                    onChange={setHomeState}
                    options={["", ...(meta?.states ?? [])]}
                    labels={{ "": "Not specified" }}
                  />
                )}
              </Field>
            </div>

            <div className="border-t border-dashed border-[var(--line)] mt-8 pt-8">
              <Field label="Preferred branches">
                <div className="flex flex-wrap gap-2">
                  {branchOptions.map((b) => (
                    <Chip key={b} active={branches.includes(b)} onClick={() => toggle(branches, b, setBranches)}>{b}</Chip>
                  ))}
                </div>
              </Field>
            </div>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8 mt-8">
              <Field label="College type">
                <div className="flex flex-wrap gap-2">
                  {COLLEGE_TYPES.map((t) => (
                    <Chip key={t} active={types.includes(t)} onClick={() => toggle(types, t, setTypes)}>{t}</Chip>
                  ))}
                </div>
              </Field>
              <Field label="Budget (optional)" hint="Annual fees you're comfortable with, in lakhs.">
                <input
                  inputMode="decimal"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 2.5"
                  className="h-11 px-3 rounded-[10px] border border-[var(--line)] bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-tint)] focus:outline-none"
                />
              </Field>
            </div>

            <div className="grid md:grid-cols-2 gap-6 md:gap-8 mt-8">
              <Field label="Home state priority" hint="Beyond the automatic quota, weigh home-state colleges higher.">
                <Segmented options={["No priority", "Prefer it"]} value={prefersHomeState ? "Prefer it" : "No priority"} onChange={(v) => setPrefersHomeState(v === "Prefer it")} small />
              </Field>
              <Field label="NIRF ranking" hint="Weigh higher-NIRF-ranked institutes higher.">
                <Segmented options={["No priority", "Prioritize"]} value={wantsTopNirf ? "Prioritize" : "No priority"} onChange={(v) => setWantsTopNirf(v === "Prioritize")} small />
              </Field>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-3 rounded-[10px] text-[14px]"
                style={{ backgroundColor: "var(--reach-tint)", color: "var(--reach-text)" }}
                role="alert"
              >
                {error}
              </motion.div>
            )}

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-[13px] max-w-sm" style={{ color: "var(--ink-500)" }}>
                This is a shortlisting aid. Final seats come from official JoSAA allotment.
              </p>
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? "Building your shortlist…" : "Show my matches"}
              </Button>
            </div>
          </RankCardShell>
        </FadeIn>
      </form>
    </div>
  );
}

function Segmented({ options, value, onChange, small = false }: { options: string[]; value: string; onChange: (v: string) => void; small?: boolean }) {
  return (
    <div className={`inline-flex p-1 rounded-[10px] bg-[var(--paper)] border border-[var(--line)] ${small ? "" : "w-fit"}`}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`px-3 py-2 rounded-[8px] text-[14px] min-h-[36px] transition-colors ${
            value === o ? "bg-white text-[var(--ink-900)] shadow-sm" : "text-[var(--ink-500)] hover:text-[var(--ink-900)]"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Select({ value, onChange, options, labels }: { value: string; onChange: (v: string) => void; options: string[]; labels?: Record<string, string> }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 px-3 rounded-[10px] border border-[var(--line)] bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-tint)] focus:outline-none"
    >
      {options.map((o) => (
        <option key={o} value={o}>{labels?.[o] ?? o}</option>
      ))}
    </select>
  );
}

function Chip({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-2 rounded-[8px] text-[14px] border min-h-[40px] transition-all ${
        active
          ? "bg-[var(--primary-tint)] border-[var(--primary)] text-[var(--primary)]"
          : "bg-white border-[var(--line)] text-[var(--ink-700)] hover:border-[var(--ink-500)]"
      }`}
    >
      {children}
    </button>
  );
}
