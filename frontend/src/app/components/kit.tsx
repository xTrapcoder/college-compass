import { motion } from "motion/react";
import { Link, useLocation } from "react-router";
import { useEffect, useRef, useState } from "react";
import type { Tier } from "../data";

export const tierMeta: Record<Tier, { label: string; color: string; tint: string; text: string }> = {
  likely: { label: "Likely", color: "var(--likely)", tint: "var(--likely-tint)", text: "var(--likely-text)" },
  fair: { label: "Fair chance", color: "var(--fair)", tint: "var(--fair-tint)", text: "var(--fair-text)" },
  reach: { label: "Reach", color: "var(--reach)", tint: "var(--reach-tint)", text: "var(--reach-text)" },
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  as,
  to,
  ...rest
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  as?: "link";
  to?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const sizeCls = size === "lg" ? "px-6 py-3 text-[16px]" : size === "sm" ? "px-3 py-2 text-[14px]" : "px-5 py-2.5 text-[15px]";
  const base =
    "inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-all duration-150 min-h-[44px] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2";
  const variants = {
    primary: "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] active:bg-[var(--primary-hover)] hover:-translate-y-px hover:shadow-[var(--shadow-raised)]",
    secondary: "bg-white text-[var(--ink-900)] border border-[var(--line)] hover:border-[var(--ink-500)] hover:-translate-y-px",
    ghost: "bg-transparent text-[var(--ink-700)] hover:bg-[var(--primary-tint)] hover:text-[var(--primary)]",
  };
  const cls = `${base} ${sizeCls} ${variants[variant]} ${className}`;
  if (as === "link" && to) {
    return (
      <Link to={to} className={cls}>{children}</Link>
    );
  }
  return <button className={cls} {...rest}>{children}</button>;
}

export function StatusPill({ tier }: { tier: Tier }) {
  const m = tierMeta[tier];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] mono"
      style={{ backgroundColor: m.tint, color: m.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: m.color }} aria-hidden />
      {m.label}
    </span>
  );
}

export function ProbabilityMeter({ value, tier, animate = true }: { value: number; tier: Tier; animate?: boolean }) {
  const m = tierMeta[tier];
  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="eyebrow">Chance</span>
        <span className="mono text-[16px]" style={{ color: m.text }}>{value}%</span>
      </div>
      <div className="relative h-2 rounded-full bg-[var(--line)] overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: m.color }}
          initial={{ width: animate ? 0 : `${value}%` }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.22, 0.61, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

export function CountUp({ end, duration = 800 }: { end: number; duration?: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) { setN(end); return; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const start = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - start) / duration);
            setN(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      });
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{n.toLocaleString("en-IN")}</span>;
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <span className="mono text-[11px] px-2 py-0.5 rounded border border-[var(--line)] text-[var(--ink-500)] bg-[var(--paper)]">
      {type}
    </span>
  );
}

export function Nav() {
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/how", label: "How it works" },
    { to: "/results", label: "Colleges" },
    { to: "/counsellor", label: "Counsellor" },
  ];
  return (
    <header className="sticky top-0 z-40 bg-[var(--paper)]/90 backdrop-blur border-b border-[var(--line)]">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-[8px] bg-[var(--primary)] text-white flex items-center justify-center mono text-[13px]">CC</div>
          <span className="font-display text-[17px]" style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink-900)" }}>College Compass</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="px-3 py-2 rounded-[8px] text-[15px] text-[var(--ink-700)] hover:bg-[var(--primary-tint)] hover:text-[var(--primary)] transition-colors">
              {l.label}
            </Link>
          ))}
          <Button as="link" to="/rank-card" size="sm" className="ml-2">Find my colleges</Button>
        </nav>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          <div className="w-5 h-0.5 bg-[var(--ink-900)] mb-1" />
          <div className="w-5 h-0.5 bg-[var(--ink-900)] mb-1" />
          <div className="w-5 h-0.5 bg-[var(--ink-900)]" />
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-3 flex flex-col gap-2">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="py-2 text-[15px] text-[var(--ink-700)]">{l.label}</Link>
          ))}
          <Button as="link" to="/rank-card" className="w-full mt-2">Find my colleges</Button>
        </div>
      )}
      {/* current path indicator (screenreader) */}
      <span className="sr-only">Current path: {loc.pathname}</span>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-10 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-[8px] bg-[var(--primary)] text-white flex items-center justify-center mono text-[12px]">CC</div>
            <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink-900)" }}>College Compass</span>
          </div>
          <p className="text-[14px] max-w-md" style={{ color: "var(--ink-500)" }}>
            A shortlisting aid for JoSAA counselling. Final seats depend on official JoSAA allotment.
          </p>
        </div>
        <div>
          <div className="eyebrow mb-3">Product</div>
          <ul className="space-y-2 text-[14px]">
            <li><Link to="/rank-card" className="hover:text-[var(--primary)]">Rank card</Link></li>
            <li><Link to="/results" className="hover:text-[var(--primary)]">Colleges</Link></li>
            <li><Link to="/report" className="hover:text-[var(--primary)]">Report</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-3">Help</div>
          <ul className="space-y-2 text-[14px]">
            <li><Link to="/counsellor" className="hover:text-[var(--primary)]">Counsellor</Link></li>
            <li><Link to="/#faq" className="hover:text-[var(--primary)]">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-[12px]" style={{ color: "var(--ink-500)" }}>
          <span className="mono">CC · 2026 · JoSAA COUNSELLING AID</span>
          <span>Not affiliated with JoSAA, NIC, or any institute.</span>
        </div>
      </div>
    </footer>
  );
}

export function RankCardShell({ children, refNo, className = "" }: { children: React.ReactNode; refNo?: string; className?: string }) {
  return (
    <div
      className={`relative bg-[var(--surface)] rounded-[14px] border border-[var(--line)] overflow-hidden ${className}`}
      style={{ boxShadow: "var(--shadow-rest)" }}
    >
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--line)] bg-[var(--paper)]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-[4px] bg-[var(--primary)]" />
          <span className="eyebrow">Rank card · JoSAA 2026</span>
        </div>
        {refNo && <span className="mono text-[11px]" style={{ color: "var(--ink-500)" }}>REF · {refNo}</span>}
      </div>
      <div className="p-6 md:p-8">{children}</div>
      <div className="absolute -right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--paper)] border border-[var(--line)]" aria-hidden />
      <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--paper)] border border-[var(--line)]" aria-hidden />
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="eyebrow">{label}</label>
      {children}
      {hint && <span className="text-[12px]" style={{ color: "var(--ink-500)" }}>{hint}</span>}
    </div>
  );
}

export function FadeIn({ children, delay = 0, y = 24, className = "" }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
