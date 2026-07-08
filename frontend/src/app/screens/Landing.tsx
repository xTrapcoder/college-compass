import { motion } from "motion/react";
import { ArrowRight, ShieldCheck, Database, Sparkles } from "lucide-react";
import { Button, FadeIn, ProbabilityMeter, RankCardShell, StatusPill, TypeBadge } from "../components/kit";
import { colleges, sampleStudent } from "../data";
import { useState } from "react";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 0.61, 0.36, 1] } } };

export default function Landing() {
  const preview = colleges.slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="max-w-[1160px] mx-auto px-5 md:px-8 pt-10 md:pt-20 pb-16">
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid gap-10 md:grid-cols-2 md:gap-14 items-center">
          <div>
            <motion.div variants={item} className="eyebrow mb-5">JoSAA · 2026 · Shortlisting aid</motion.div>
            <motion.h1 variants={item} className="display-xl">
              Know exactly where your rank can take you.
            </motion.h1>
            <motion.p variants={item} className="mt-5 text-[18px] leading-7 max-w-lg" style={{ color: "var(--ink-500)" }}>
              College Compass reads years of JoSAA seat data to rank the colleges you can realistically get into, sorted by your real chances.
            </motion.p>
            <motion.div variants={item} className="mt-7 flex flex-col sm:flex-row gap-3">
              <Button as="link" to="/rank-card" size="lg">Find my colleges <ArrowRight size={18} /></Button>
              <Button as="link" to="/#how" variant="secondary" size="lg">How it works</Button>
            </motion.div>
            <motion.div variants={item} className="mt-8 flex items-center gap-6 text-[13px]" style={{ color: "var(--ink-500)" }}>
              <div className="flex items-center gap-2"><ShieldCheck size={16} /> Free during counselling</div>
              <div className="flex items-center gap-2"><Database size={16} /> Real JoSAA data</div>
            </motion.div>
          </div>
          <motion.div variants={item}>
            <HeroCard />
          </motion.div>
        </motion.div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-6 flex flex-col md:flex-row items-start md:items-center gap-3 md:gap-8">
          <div className="eyebrow">Why it's different</div>
          <p className="text-[15px]" style={{ color: "var(--ink-700)" }}>
            We do not just show last year's cutoff. We read years of real JoSAA seat allocations to estimate where a student like you actually ends up.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-[1160px] mx-auto px-5 md:px-8 py-20">
        <FadeIn>
          <div className="eyebrow mb-3">How it works</div>
          <h2>Three steps to your shortlist.</h2>
        </FadeIn>
        <div className="grid gap-6 md:grid-cols-3 mt-10">
          {[
            { n: "01", t: "Enter your rank card", d: "Rank, category, home state, and the branches you're open to.", icon: "📝" },
            { n: "02", t: "We rank real chances", d: "Years of JoSAA seat data model where your profile lands, not just last year's cutoff.", icon: "📊" },
            { n: "03", t: "Get shortlist, report, answers", d: "Grouped by Likely, Fair chance, and Reach. Download a report. Ask a counsellor.", icon: "🎯" },
          ].map((s, i) => (
            <FadeIn key={s.n} delay={i * 0.07}>
              <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-6 h-full" style={{ boxShadow: "var(--shadow-rest)" }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="mono text-[13px]" style={{ color: "var(--primary)" }}>{s.n}</span>
                  <div className="w-10 h-10 rounded-[10px] bg-[var(--primary-tint)] flex items-center justify-center text-[20px]">{s.icon}</div>
                </div>
                <h3 className="mb-1">{s.t}</h3>
                <p className="text-[15px]" style={{ color: "var(--ink-500)" }}>{s.d}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Sample shortlist */}
      <section className="max-w-[1160px] mx-auto px-5 md:px-8 py-10">
        <FadeIn>
          <div className="eyebrow mb-3">Sample shortlist</div>
          <h2>What your results look like.</h2>
          <p className="mt-3 text-[16px] max-w-xl" style={{ color: "var(--ink-500)" }}>
            Grouped by real chance. Every card shows your probability, expected closing rank, and why we chose it.
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {preview.map((c, i) => (
            <FadeIn key={c.id} delay={i * 0.07}>
              <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] p-5" style={{ boxShadow: "var(--shadow-rest)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <TypeBadge type={c.type} />
                  <StatusPill tier={c.tier} />
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink-900)" }}>{c.name}</div>
                <div className="text-[14px] mb-3" style={{ color: "var(--ink-700)" }}>{c.branch}</div>
                <ProbabilityMeter value={c.probability} tier={c.tier} />
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-[1160px] mx-auto px-5 md:px-8 py-20">
        <FadeIn>
          <div className="eyebrow mb-3">FAQ</div>
          <h2>The questions worth asking.</h2>
        </FadeIn>
        <div className="mt-10 grid gap-3 max-w-3xl">
          {[
            { q: "Is this accurate?", a: "We model years of real JoSAA seat allocations. It's a shortlisting aid, not a guarantee. Final seats depend on official JoSAA allotment." },
            { q: "What data is it based on?", a: "Public JoSAA seat-allocation data across recent years, along with home-state and category signals." },
            { q: "Is it free?", a: "Yes, during counselling. Reports and counsellor chat are included." },
            { q: "What about home-state quota?", a: "Home-state quota is factored into your probability, not shown as a separate cutoff." },
          ].map((f, i) => (
            <FaqRow key={i} q={f.q} a={f.a} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-[1160px] mx-auto px-5 md:px-8 pb-20">
        <FadeIn>
          <div className="bg-[var(--ink-900)] rounded-[14px] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div>
              <h2 style={{ color: "#fff" }}>Turn your rank into a shortlist.</h2>
              <p className="mt-2" style={{ color: "#B8C0D6" }}>Takes about a minute. No sign-up required for a preview.</p>
            </div>
            <Button as="link" to="/rank-card" size="lg" className="bg-white text-[var(--ink-900)] hover:bg-[#F5F6F8]">
              Find my colleges <ArrowRight size={18} />
            </Button>
          </div>
        </FadeIn>
      </section>
    </>
  );
}

function HeroCard() {
  return (
    <RankCardShell refNo={sampleStudent.refNo}>
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div>
          <div className="eyebrow">Exam</div>
          <div className="mono text-[15px] mt-1" style={{ color: "var(--ink-900)" }}>JEE MAIN 2026</div>
        </div>
        <div>
          <div className="eyebrow">CRL Rank</div>
          <div className="mono text-[24px] mt-0.5" style={{ color: "var(--ink-900)" }}>12,480</div>
        </div>
        <div>
          <div className="eyebrow">Category</div>
          <div className="mono text-[15px] mt-1" style={{ color: "var(--ink-900)" }}>GENERAL</div>
        </div>
        <div>
          <div className="eyebrow">Home state</div>
          <div className="mono text-[15px] mt-1" style={{ color: "var(--ink-900)" }}>DELHI</div>
        </div>
      </div>
      <div className="border-t border-dashed border-[var(--line)] pt-4">
        <div className="eyebrow mb-3">Top matches</div>
        <div className="space-y-3">
          {colleges.slice(0, 3).map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 + colleges.indexOf(c) * 0.15, ease: [0.22, 0.61, 0.36, 1] }}
              className="p-3 rounded-[10px] border border-[var(--line)]"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="min-w-0">
                  <div className="text-[14px] truncate" style={{ color: "var(--ink-900)", fontWeight: 500 }}>{c.name}</div>
                  <div className="text-[12px] truncate" style={{ color: "var(--ink-500)" }}>{c.branch}</div>
                </div>
                <StatusPill tier={c.tier} />
              </div>
              <ProbabilityMeter value={c.probability} tier={c.tier} />
            </motion.div>
          ))}
        </div>
      </div>
    </RankCardShell>
  );
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] overflow-hidden">
      <button
        className="w-full text-left px-5 py-4 flex items-center justify-between gap-3"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span style={{ color: "var(--ink-900)", fontWeight: 500 }}>{q}</span>
        <span className="mono text-[18px]" style={{ color: "var(--ink-500)" }}>{open ? "−" : "+"}</span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="px-5 pb-4 text-[15px]" style={{ color: "var(--ink-500)" }}>{a}</div>
      </motion.div>
    </div>
  );
}
