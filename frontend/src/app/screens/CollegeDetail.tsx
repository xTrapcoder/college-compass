import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, MapPin } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";
import { Button, FadeIn, ProbabilityMeter, StatusPill, TypeBadge, tierMeta } from "../components/kit";
import { parseCollegeRouteId, toDisplayCollege, useSession, type DisplayCollege } from "../state/SessionContext";
import type { CutoffHistoryPoint, SimilarCollege } from "../../types";

export default function CollegeDetail() {
  const { id } = useParams();
  const { lastRequest, findResult, fetchSimilar, fetchCutoffHistory } = useSession();

  const parsed = id ? parseCollegeRouteId(id) : null;
  const result = parsed ? findResult(parsed.collegeId, parsed.programId) : undefined;
  const c: DisplayCollege | null = result && lastRequest ? toDisplayCollege(result, lastRequest.jee_rank) : null;

  const [history, setHistory] = useState<CutoffHistoryPoint[] | null>(null);
  const [historyNote, setHistoryNote] = useState("");
  const [similar, setSimilar] = useState<SimilarCollege[]>([]);
  const [similarNote, setSimilarNote] = useState("");

  useEffect(() => {
    if (!result || !lastRequest) return;
    let cancelled = false;
    // category lives on the request, not the per-result row - every result
    // in one /recommend response was scored against the same student category.
    fetchCutoffHistory(result.college_id, result.program_id, lastRequest.category, result.quota_used)
      .then((res) => {
        if (cancelled) return;
        setHistory(res.history);
        setHistoryNote(res.note);
      })
      .catch(() => {
        if (!cancelled) {
          setHistory([]);
          setHistoryNote("Could not load closing-rank history right now.");
        }
      });
    fetchSimilar(result.college_id)
      .then((res) => {
        if (cancelled) return;
        setSimilar(res.similar);
        setSimilarNote(res.note);
      })
      .catch(() => {
        if (!cancelled) setSimilar([]);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.college_id, result?.program_id]);

  if (!c || !result || !lastRequest) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center">
        <h2 className="mb-3">This college isn't in your current shortlist.</h2>
        <p className="mb-6" style={{ color: "var(--ink-500)" }}>
          College detail pages come from your last shortlist. Fill in your rank card to see one.
        </p>
        <Button as="link" to="/rank-card" size="lg">Fill in your rank card</Button>
      </div>
    );
  }

  const m = tierMeta[c.tier];
  const chartData = (history ?? []).map((x) => ({ year: String(x.year), rank: x.closing_rank }));

  return (
    <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-8 md:py-12">
      <Link to="/results" className="inline-flex items-center gap-1 text-[14px] hover:text-[var(--primary)]" style={{ color: "var(--ink-500)" }}>
        <ArrowLeft size={16} /> Back to results
      </Link>

      <FadeIn>
        <div className="mt-6 bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6 md:p-8" style={{ boxShadow: "var(--shadow-rest)" }}>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <TypeBadge type={c.type} />
                <StatusPill tier={c.tier} />
              </div>
              <h1 style={{ fontSize: 36 }}>{c.name}</h1>
              <div className="mt-1 text-[17px]" style={{ color: "var(--ink-700)" }}>{c.branch}</div>
              {(c.city || c.state) && (
                <div className="mt-2 flex items-center gap-1 text-[14px]" style={{ color: "var(--ink-500)" }}>
                  <MapPin size={14} /> {c.city && c.state ? `${c.city}, ${c.state}` : c.city ?? c.state}
                </div>
              )}
            </div>
            <div className="md:w-[280px] w-full">
              <div className="flex items-baseline justify-between mb-2">
                <span className="eyebrow">Your chance</span>
                <span className="mono text-[28px]" style={{ color: m.text }}>
                  {c.probability}%{c.probabilityIsApproximate ? " (approx.)" : ""}
                </span>
              </div>
              <ProbabilityMeter value={c.probability} tier={c.tier} />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Stat label="Your rank" value={lastRequest.jee_rank.toLocaleString("en-IN")} />
                <Stat label="Expected closing" value={c.closingRank.toLocaleString("en-IN")} />
              </div>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Cutoff trend */}
      <FadeIn delay={0.05}>
        <div className="mt-6 bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6" style={{ boxShadow: "var(--shadow-rest)" }}>
          <div className="flex items-baseline justify-between mb-1">
            <h3>Closing rank trend</h3>
            <span className="mono text-[12px]" style={{ color: "var(--ink-500)" }}>{c.branch.toUpperCase()} · {result.quota_used}</span>
          </div>
          <p className="text-[14px] mb-5" style={{ color: "var(--ink-500)" }}>{historyNote || "Real closing ranks on file for this exact college, branch, category, and quota."}</p>
          {history === null ? (
            <p className="text-[14px]" style={{ color: "var(--ink-500)" }}>Loading…</p>
          ) : chartData.length === 0 ? (
            <p className="text-[14px]" style={{ color: "var(--ink-500)" }}>No historical closing-rank data on file for this exact combination.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer>
                <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="year" stroke="var(--ink-500)" tick={{ fontFamily: "var(--font-mono)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--line)" }} />
                  <YAxis stroke="var(--ink-500)" tick={{ fontFamily: "var(--font-mono)", fontSize: 12 }} tickLine={false} axisLine={{ stroke: "var(--line)" }} reversed />
                  <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 10, fontFamily: "var(--font-mono)", fontSize: 12 }}
                    formatter={(v: any) => [`${Number(v).toLocaleString("en-IN")}`, "Closing rank"]}
                  />
                  <Line type="monotone" dataKey="rank" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--primary)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </FadeIn>

      {/* Placement snapshot + why */}
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <FadeIn>
          <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6 h-full" style={{ boxShadow: "var(--shadow-rest)" }}>
            <h3 className="mb-4">Placement snapshot</h3>
            <p className="text-[14px]" style={{ color: "var(--ink-500)" }}>
              Verified placement data isn't published yet for this branch. We won't estimate it.
            </p>
          </div>
        </FadeIn>
        <FadeIn delay={0.05}>
          <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6 h-full" style={{ boxShadow: "var(--shadow-rest)" }}>
            <h3 className="mb-4">Why this chance</h3>
            <p className="text-[15px] leading-7" style={{ color: "var(--ink-700)" }}>{c.why}</p>
            <ul className="mt-4 space-y-2 text-[14px]" style={{ color: "var(--ink-500)" }}>
              <li>· Quota used: {result.quota_used}.</li>
              <li>· Category: {lastRequest.category}.</li>
              {c.feesAnnualLakhs !== null && <li>· Annual fees: ₹{c.feesAnnualLakhs.toFixed(1)} lakhs.</li>}
              {c.nirfRank !== null && <li>· NIRF rank: #{c.nirfRank}.</li>}
            </ul>
          </div>
        </FadeIn>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <div className="mt-10">
          <FadeIn>
            <div className="eyebrow mb-3">Similar colleges</div>
            <h2>Others like this one.</h2>
            {similarNote && <p className="mt-2 text-[13px]" style={{ color: "var(--ink-500)" }}>{similarNote}</p>}
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {similar.map((s, i) => (
              <FadeIn key={s.college_id} delay={i * 0.07}>
                <SimilarCard s={s} />
              </FadeIn>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        <Button as="link" to="/results" variant="secondary"><ArrowLeft size={16} /> Back to results</Button>
      </div>
    </div>
  );
}

// Similar colleges come from the item-to-item similarity index, not from
// the student's shortlist - it has no branch, probability, or closing rank
// for this student, so it gets its own compact display rather than being
// forced into ResultCard's student-scoped shape.
function SimilarCard({ s }: { s: SimilarCollege }) {
  return (
    <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-5" style={{ boxShadow: "var(--shadow-rest)" }}>
      <div className="flex items-center gap-2 mb-2">
        <TypeBadge type={s.institute_type} />
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink-900)" }}>{s.college_name}</div>
      <div className="text-[13px] mt-1" style={{ color: "var(--ink-500)" }}>
        {s.state ?? "State not on file"}{s.nirf_rank !== null ? ` · NIRF #${s.nirf_rank}` : ""}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow mb-1">{label}</div>
      <div className="mono text-[18px]" style={{ color: "var(--ink-900)" }}>{value}</div>
    </div>
  );
}
