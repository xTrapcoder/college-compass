import { useState, useRef, useEffect } from "react";
import { Send, Database } from "lucide-react";
import { motion } from "motion/react";
import { Button, FadeIn } from "../components/kit";
import { useSession } from "../state/SessionContext";

type Msg =
  | { id: number; role: "student"; text: string }
  | { id: number; role: "counsellor"; text: string; sources?: string[]; blocked?: boolean }
  | { id: number; role: "error"; text: string };

const starters = [
  "What is the closing rank for CSE at NIT Warangal?",
  "Explain the JoSAA rounds.",
  "Which of my Reach colleges is most likely?",
  "How does home-state quota affect my chances?",
];

export default function Counsellor() {
  const { askCounsellor, meta } = useSession();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const sMsg: Msg = { id: Date.now(), role: "student", text: trimmed };
    setMessages((m) => [...m, sMsg]);
    setInput("");
    setTyping(true);
    try {
      const res = await askCounsellor(trimmed);
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, role: "counsellor", text: res.answer, sources: res.source_college_ids, blocked: res.blocked_ungrounded_figure },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, role: "error", text: err instanceof Error ? err.message : "Could not reach the counsellor." },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const counsellorUnavailable = meta && meta.counsellor_available === false;

  return (
    <div className="max-w-[880px] mx-auto px-5 md:px-8 py-8 md:py-12">
      <FadeIn>
        <div className="eyebrow mb-3">Counsellor</div>
        <h1>Ask about cutoffs, branches, or JoSAA rounds.</h1>
        <p className="mt-3 max-w-lg" style={{ color: "var(--ink-500)" }}>
          Answers are grounded in real JoSAA data, not guesses. Sources appear on every reply.
        </p>
      </FadeIn>

      {counsellorUnavailable && (
        <div className="mt-6 p-4 rounded-[10px] text-[14px]" style={{ backgroundColor: "var(--fair-tint)", color: "var(--fair-text)" }}>
          The counsellor's data hasn't finished loading on the server yet. Try again shortly.
        </div>
      )}

      <FadeIn delay={0.05} className="mt-8">
        <div className="bg-[var(--surface)] rounded-[14px] border border-[var(--line)] overflow-hidden" style={{ boxShadow: "var(--shadow-rest)" }}>
          <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between bg-[var(--paper)]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[8px] bg-[var(--primary)] text-white flex items-center justify-center mono text-[12px]">CC</div>
              <div>
                <div className="text-[14px]" style={{ color: "var(--ink-900)", fontWeight: 500 }}>Compass counsellor</div>
                <div className="text-[12px] mono" style={{ color: "var(--ink-500)" }}>JOSAA 2026</div>
              </div>
            </div>
          </div>

          <div className="min-h-[400px] max-h-[520px] overflow-y-auto p-5 md:p-6 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <div className="w-12 h-12 rounded-full bg-[var(--primary-tint)] flex items-center justify-center mx-auto mb-3">
                  <Database size={20} color="var(--primary)" />
                </div>
                <h3 className="mb-2">Start with a question.</h3>
                <p className="text-[14px] max-w-md mx-auto mb-6" style={{ color: "var(--ink-500)" }}>
                  Every reply cites the JoSAA data behind it.
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {starters.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="px-3 py-2 rounded-[8px] text-[13px] border border-[var(--line)] bg-white hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${msg.role === "student" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "error" ? (
                  <div className="max-w-[85%] rounded-[14px] px-4 py-3" style={{ backgroundColor: "var(--reach-tint)", color: "var(--reach-text)" }}>
                    <p className="text-[14px]">{msg.text}</p>
                  </div>
                ) : (
                  <div className={`max-w-[85%] rounded-[14px] px-4 py-3 ${
                    msg.role === "student"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--paper)] text-[var(--ink-900)] border border-[var(--line)]"
                  }`}>
                    <p className="text-[15px] leading-6 whitespace-pre-wrap">{msg.text}</p>
                    {msg.role === "counsellor" && msg.blocked && (
                      <p className="mt-2 text-[12px] italic" style={{ color: "var(--fair-text)" }}>
                        A figure without data backing it up was removed from this answer.
                      </p>
                    )}
                    {msg.role === "counsellor" && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[var(--line)] flex flex-wrap gap-1.5">
                        {msg.sources.map((s) => (
                          <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-white border border-[var(--line)] mono text-[11px]" style={{ color: "var(--ink-500)" }}>
                            <Database size={10} /> {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-[var(--paper)] border border-[var(--line)] rounded-[14px] px-4 py-3 flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-2 h-2 rounded-full bg-[var(--ink-300)]"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="border-t border-[var(--line)] p-3 flex items-center gap-2 bg-white"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cutoffs, branches, or counselling rounds."
              className="flex-1 h-11 px-3 rounded-[10px] border border-[var(--line)] bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-tint)] focus:outline-none"
            />
            <Button type="submit" disabled={!input.trim() || typing}>
              <Send size={16} /> Send
            </Button>
          </form>
        </div>
      </FadeIn>
    </div>
  );
}
