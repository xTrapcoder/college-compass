import { useMemo, useState } from "react";
import { Download, MessageSquare, Filter, ArrowUpDown } from "lucide-react";
import { Button, FadeIn, StatusPill, tierMeta } from "../components/kit";
import { ResultCard } from "../components/ResultCard";
import { useSession, toDisplayCollege, type DisplayCollege } from "../state/SessionContext";
import type { Tier } from "../data";

export default function Results() {
  const { recommendResponse, recommendStatus, lastRequest } = useSession();
  const [sortBy, setSortBy] = useState<"probability" | "closing">("probability");
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const allColleges = useMemo<DisplayCollege[]>(() => {
    if (!recommendResponse || !lastRequest) return [];
    const rows = [...recommendResponse.safe, ...recommendResponse.moderate, ...recommendResponse.dream];
    return rows.map((r) => toDisplayCollege(r, lastRequest.jee_rank));
  }, [recommendResponse, lastRequest]);

  const branchOptionsPresent = useMemo(
    () => Array.from(new Set(allColleges.map((c) => c.branch))).sort(),
    [allColleges],
  );
  const typeOptionsPresent = useMemo(
    () => Array.from(new Set(allColleges.map((c) => c.type))).sort(),
    [allColleges],
  );

  const filtered = useMemo(() => {
    return allColleges
      .filter((c) => (branchFilter === "All" ? true : c.branch === branchFilter))
      .filter((c) => (typeFilter === "All" ? true : c.type === typeFilter))
      .sort((a, b) => (sortBy === "probability" ? b.probability - a.probability : a.closingRank - b.closingRank));
  }, [allColleges, sortBy, branchFilter, typeFilter]);

  const groups: { tier: Tier; items: DisplayCollege[] }[] = [
    { tier: "likely", items: filtered.filter((c) => c.tier === "likely") },
    { tier: "fair", items: filtered.filter((c) => c.tier === "fair") },
    { tier: "reach", items: filtered.filter((c) => c.tier === "reach") },
  ];
  const counts = {
    likely: allColleges.filter((c) => c.tier === "likely").length,
    fair: allColleges.filter((c) => c.tier === "fair").length,
    reach: allColleges.filter((c) => c.tier === "reach").length,
  };

  if (recommendStatus !== "done" || !recommendResponse || !lastRequest) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center">
        <h2 className="mb-3">No shortlist yet.</h2>
        <p className="mb-6" style={{ color: "var(--ink-500)" }}>
          Fill in your rank card first and we will build your shortlist from real JoSAA data.
        </p>
        <Button as="link" to="/rank-card" size="lg">Fill in your rank card</Button>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-8 md:py-12 pb-28 md:pb-16">
      {/* Summary bar */}
      <FadeIn>
        <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-5 md:p-6" style={{ boxShadow: "var(--shadow-rest)" }}>
          <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 justify-between">
            <div>
              <div className="eyebrow mb-2">Your rank card</div>
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <div className="mono text-[15px]" style={{ color: "var(--ink-900)" }}>JEE Main · based on {recommendResponse.based_on_year} forecast</div>
                <div>
                  <span className="eyebrow mr-2">Rank</span>
                  <span className="mono text-[20px]" style={{ color: "var(--ink-900)" }}>{lastRequest.jee_rank.toLocaleString("en-IN")}</span>
                </div>
                <div className="mono text-[13px]" style={{ color: "var(--ink-500)" }}>{lastRequest.category}{lastRequest.home_state ? ` · ${lastRequest.home_state}` : ""}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button as="link" to="/counsellor" variant="secondary" size="sm"><MessageSquare size={16} /> Ask counsellor</Button>
              <Button as="link" to="/report" size="sm"><Download size={16} /> Download report</Button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 md:gap-4 mt-5 pt-5 border-t border-[var(--line)]">
            {(["likely", "fair", "reach"] as Tier[]).map((t) => (
              <div key={t} className="rounded-[10px] p-3 md:p-4" style={{ backgroundColor: tierMeta[t].tint }}>
                <div className="flex items-center justify-between">
                  <StatusPill tier={t} />
                  <div className="mono text-[22px]" style={{ color: tierMeta[t].text }}>{counts[t]}</div>
                </div>
                <div className="text-[12px] mt-1" style={{ color: tierMeta[t].text }}>
                  {t === "likely" ? "High confidence" : t === "fair" ? "Realistic targets" : "Ambitious shots"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>

      {/* Filters */}
      <div className="sticky top-16 z-20 -mx-5 md:mx-0 mt-6 px-5 md:px-0">
        <div className="bg-[var(--paper)]/95 backdrop-blur py-3 flex flex-wrap items-center gap-2 md:gap-3">
          <div className="flex items-center gap-1.5 eyebrow"><ArrowUpDown size={13} /> Sort</div>
          <FilterSelect value={sortBy} onChange={(v) => setSortBy(v as any)} options={[{ v: "probability", l: "Chance" }, { v: "closing", l: "Closing rank" }]} />
          <div className="w-px h-6 bg-[var(--line)] mx-1" />
          <div className="flex items-center gap-1.5 eyebrow"><Filter size={13} /> Branch</div>
          <FilterSelect value={branchFilter} onChange={setBranchFilter} options={[{ v: "All", l: "All branches" }, ...branchOptionsPresent.map((b) => ({ v: b, l: b }))]} />
          <FilterSelect value={typeFilter} onChange={setTypeFilter} options={[{ v: "All", l: "All types" }, ...typeOptionsPresent.map((t) => ({ v: t, l: t }))]} />
        </div>
      </div>

      {/* Groups */}
      <div className="mt-6 space-y-10">
        {groups.map((g) => (
          <section key={g.tier}>
            <FadeIn>
              <div className="flex items-baseline justify-between mb-4">
                <div className="flex items-center gap-3">
                  <StatusPill tier={g.tier} />
                  <span className="mono text-[13px]" style={{ color: "var(--ink-500)" }}>{g.items.length} colleges</span>
                </div>
              </div>
            </FadeIn>
            {g.items.length === 0 ? (
              <div className="p-6 border border-dashed border-[var(--line)] rounded-[14px] text-center text-[14px]" style={{ color: "var(--ink-500)" }}>
                No matches under this filter. Try widening branches or college types.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {g.items.map((c, i) => (
                  <FadeIn key={c.routeId} delay={i * 0.07}>
                    <ResultCard c={c} studentRank={lastRequest.jee_rank} />
                  </FadeIn>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Mobile sticky action */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-white border-t border-[var(--line)]">
        <Button as="link" to="/report" size="lg" className="w-full"><Download size={18} /> Download report</Button>
      </div>
    </div>
  );
}

function FilterSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 px-2.5 rounded-[8px] border border-[var(--line)] bg-white text-[13px] mono focus:border-[var(--primary)] focus:outline-none"
    >
      {options.map((o) => (
        <option key={o.v} value={o.v}>{o.l}</option>
      ))}
    </select>
  );
}
