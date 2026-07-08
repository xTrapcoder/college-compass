import { Link } from "react-router";
import { MapPin, Bookmark, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import type { DisplayCollege } from "../state/SessionContext";
import { Button, ProbabilityMeter, StatusPill, TypeBadge, tierMeta } from "./kit";
import { useState } from "react";

export function ResultCard({ c, studentRank, compact = false }: { c: DisplayCollege; studentRank?: number; compact?: boolean }) {
  const [saved, setSaved] = useState(false);
  const m = tierMeta[c.tier];
  return (
    <motion.article
      className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-5 md:p-6"
      style={{ boxShadow: "var(--shadow-rest)" }}
      whileHover={{ y: -2, boxShadow: "var(--shadow-raised)" as any }}
      transition={{ duration: 0.15 }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <TypeBadge type={c.type} />
            <StatusPill tier={c.tier} />
          </div>
          <h3 className="text-[19px] leading-6" style={{ fontFamily: "var(--font-display)", color: "var(--ink-900)", fontWeight: 600 }}>
            {c.name}
          </h3>
          <div className="text-[15px] mt-0.5" style={{ color: "var(--ink-700)" }}>{c.branch}</div>
          {(c.city || c.state) && (
            <div className="flex items-center gap-1 mt-1 text-[13px]" style={{ color: "var(--ink-500)" }}>
              <MapPin size={14} /> {c.city && c.state ? `${c.city}, ${c.state}` : c.city ?? c.state}
            </div>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="eyebrow mb-0.5">Chance</div>
          <div className="mono text-[24px] leading-none" style={{ color: m.text }}>{c.probability}%</div>
        </div>
      </div>

      <ProbabilityMeter value={c.probability} tier={c.tier} />

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[var(--line)]">
        <div>
          <div className="eyebrow mb-1">Expected closing</div>
          <div className="mono text-[16px]" style={{ color: "var(--ink-900)" }}>{c.closingRank.toLocaleString("en-IN")}</div>
        </div>
        {studentRank && (
          <div>
            <div className="eyebrow mb-1">Your rank</div>
            <div className="mono text-[16px]" style={{ color: "var(--ink-900)" }}>{studentRank.toLocaleString("en-IN")}</div>
          </div>
        )}
      </div>

      {!compact && (
        <p className="mt-4 text-[14px] leading-6" style={{ color: "var(--ink-500)" }}>
          {c.why}
        </p>
      )}

      <div className="flex items-center gap-2 mt-4">
        <Button variant="secondary" size="sm" onClick={() => setSaved(!saved)}>
          <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          {saved ? "Saved" : "Save to shortlist"}
        </Button>
        <Button as="link" to={`/college/${c.routeId}`} variant="ghost" size="sm">
          See details <ArrowUpRight size={16} />
        </Button>
      </div>
    </motion.article>
  );
}
