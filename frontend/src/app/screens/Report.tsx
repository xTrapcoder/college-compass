import { useMemo, useState } from "react";
import { Download, FileText, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Button, FadeIn, ProbabilityMeter, RankCardShell, StatusPill, TypeBadge, tierMeta } from "../components/kit";
import { toDisplayCollege, useSession, type DisplayCollege } from "../state/SessionContext";
import type { Tier } from "../data";

export default function Report() {
  const { recommendResponse, recommendStatus, lastRequest, downloadReport } = useSession();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const allColleges = useMemo<DisplayCollege[]>(() => {
    if (!recommendResponse || !lastRequest) return [];
    const rows = [...recommendResponse.safe, ...recommendResponse.moderate, ...recommendResponse.dream];
    return rows.map((r) => toDisplayCollege(r, lastRequest.jee_rank));
  }, [recommendResponse, lastRequest]);

  const counts = {
    likely: allColleges.filter((c) => c.tier === "likely").length,
    fair: allColleges.filter((c) => c.tier === "fair").length,
    reach: allColleges.filter((c) => c.tier === "reach").length,
  };

  const handleDownload = async () => {
    setError("");
    setDownloading(true);
    try {
      await downloadReport();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate the report.");
    } finally {
      setDownloading(false);
    }
  };

  if (recommendStatus !== "done" || !recommendResponse || !lastRequest) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center">
        <h2 className="mb-3">No report to build yet.</h2>
        <p className="mb-6" style={{ color: "var(--ink-500)" }}>
          Fill in your rank card first - the report is built from your real shortlist.
        </p>
        <Button as="link" to="/rank-card" size="lg">Fill in your rank card</Button>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-10 md:py-16">
      <div className="grid md:grid-cols-[1fr_360px] gap-10">
        <div>
          <FadeIn>
            <div className="eyebrow mb-3">Your report</div>
            <h1>A personal shortlist you can share with your parents.</h1>
            <p className="mt-4 max-w-xl" style={{ color: "var(--ink-500)" }}>
              A clean PDF built from your rank card. It includes your profile, the grouped shortlist, cutoff context, and clear next steps for JoSAA counselling.
            </p>
            <div className="mt-6 flex gap-3">
              <Button size="lg" onClick={handleDownload} disabled={downloading}>
                <Download size={18} /> {downloading ? "Generating…" : "Download my report"}
              </Button>
              <Button as="link" to="/results" variant="secondary" size="lg">Back to shortlist</Button>
            </div>
            {error && (
              <p className="mt-3 text-[14px]" style={{ color: "var(--reach-text)" }} role="alert">{error}</p>
            )}
          </FadeIn>

          <div className="mt-10 relative">
            <FadeIn delay={0.1}>
              <motion.div
                initial={{ rotate: -1 }}
                whileHover={{ rotate: 0, y: -4 }}
                transition={{ duration: 0.3 }}
              >
                <RankCardShell refNo={`CC-2026-JEE-${lastRequest.jee_rank}`} className="relative z-10">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <div className="eyebrow">College Compass · Report</div>
                      <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink-900)", fontSize: 22 }} className="mt-1">JoSAA · Shortlist</div>
                    </div>
                    <FileText size={22} color="var(--ink-500)" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <Info label="Exam" value="JEE Main" />
                    <Info label="Rank" value={lastRequest.jee_rank.toLocaleString("en-IN")} />
                    <Info label="Category" value={lastRequest.category} />
                    <Info label="Home state" value={lastRequest.home_state ?? "Not specified"} />
                    <Info label="Forecast year" value={String(recommendResponse.based_on_year)} />
                    <Info label="Total matches" value={String(allColleges.length)} />
                  </div>
                  <div className="border-t border-dashed border-[var(--line)] pt-4">
                    <div className="eyebrow mb-3">Shortlist summary</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(["likely", "fair", "reach"] as const).map((t) => (
                        <div key={t} className="rounded-[10px] p-3" style={{ backgroundColor: tierMeta[t].tint }}>
                          <div className="mono text-[22px]" style={{ color: tierMeta[t].text }}>{counts[t]}</div>
                          <div className="text-[11px] mono uppercase mt-1" style={{ color: tierMeta[t].text, letterSpacing: "0.06em" }}>{tierMeta[t].label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </RankCardShell>
              </motion.div>
            </FadeIn>

            {/* Preview pages */}
            <FadeIn delay={0.2}>
              <div className="mt-6 grid gap-4">
                {([
                  { title: "Likely colleges", tier: "likely" as Tier },
                  { title: "Fair chance", tier: "fair" as Tier },
                  { title: "Reach", tier: "reach" as Tier },
                ]).map((p) => (
                  <div key={p.title} className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-5" style={{ boxShadow: "var(--shadow-rest)" }}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="eyebrow">{p.title}</div>
                      <StatusPill tier={p.tier} />
                    </div>
                    <div className="grid gap-3">
                      {allColleges.filter((c) => c.tier === p.tier).length === 0 ? (
                        <p className="text-[13px]" style={{ color: "var(--ink-500)" }}>None in this band.</p>
                      ) : (
                        allColleges.filter((c) => c.tier === p.tier).slice(0, 2).map((c) => (
                          <div key={c.routeId} className="flex items-center justify-between gap-4 py-2 border-b border-dashed border-[var(--line)] last:border-0">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <TypeBadge type={c.type} />
                                <span className="text-[14px] truncate" style={{ color: "var(--ink-900)", fontWeight: 500 }}>{c.name}</span>
                              </div>
                              <div className="text-[12px] truncate" style={{ color: "var(--ink-500)" }}>{c.branch}</div>
                            </div>
                            <div className="w-36 shrink-0">
                              <ProbabilityMeter value={c.probability} tier={c.tier} />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>

        <aside className="md:sticky md:top-24 md:self-start space-y-4">
          <FadeIn>
            <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6" style={{ boxShadow: "var(--shadow-rest)" }}>
              <div className="eyebrow mb-3">What's inside</div>
              <ul className="space-y-3 text-[14px]">
                {[
                  "Your rank card, exactly as you entered it",
                  "Full shortlist grouped by Likely, Fair chance, and Reach",
                  "Model estimates and quota context for every college",
                  "A short note on JoSAA rounds and choice filling",
                ].map((s) => (
                  <li key={s} className="flex gap-2" style={{ color: "var(--ink-700)" }}>
                    <span className="mono text-[12px] mt-1" style={{ color: "var(--primary)" }}>·</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
          <FadeIn delay={0.05}>
            <div className="bg-[var(--primary-tint)] rounded-[14px] p-6">
              <h3 style={{ color: "var(--ink-900)" }} className="mb-2">Take it into JoSAA.</h3>
              <p className="text-[14px] mb-4" style={{ color: "var(--ink-700)" }}>
                Bring the report when you fill choices. It helps you and your parents decide together.
              </p>
              <Button size="sm" className="w-full" onClick={handleDownload} disabled={downloading}>
                {downloading ? "Generating…" : "Download my report"} <ArrowRight size={16} />
              </Button>
            </div>
          </FadeIn>
          <p className="text-[12px]" style={{ color: "var(--ink-500)" }}>
            This report is a shortlisting aid. Final seats depend on official JoSAA allotment.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow mb-1">{label}</div>
      <div className="mono text-[15px]" style={{ color: "var(--ink-900)" }}>{value}</div>
    </div>
  );
}
