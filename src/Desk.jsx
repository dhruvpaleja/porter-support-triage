import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { triage, reply } from "../triage/triage.js";
import { SAMPLES } from "../triage/samples.js";
import { Reveal } from "./motion";

const SEV = { high: "bg-red text-white", medium: "bg-sun text-ink", low: "bg-sky text-ink" };

function mark(text, evidence) {
  if (!evidence.length) return text;
  const esc = evidence.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`, "g"));
  return parts.map((p, i) => (evidence.includes(p) ? <mark key={i} className="bg-sun text-ink px-0.5">{p}</mark> : p));
}

export default function Desk() {
  const [pick, setPick] = useState(SAMPLES[0].id);
  const [text, setText] = useState(SAMPLES[0].text);
  const [copied, setCopied] = useState(false);
  const sample = SAMPLES.find((s) => s.id === pick);
  const res = useMemo(() => triage(text), [text]);
  const top = res.matches[0];
  const name = sample ? sample.from.split(",")[0] : "there";
  const out = reply(res, name);
  const evidence = [...res.matches, ...res.symptoms].flatMap((h) => h.evidence);

  const choose = (s) => {
    setPick(s.id); setText(s.text);
    if (window.innerWidth < 1024) setTimeout(() => {
      const el = document.getElementById("paste");
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -20 }); else el?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  return (
    <section id="desk" className="border-y border-ink">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-steel">The desk · try it</p>
          <h2 className="kin mt-4 text-[clamp(34px,5.2vw,68px)] max-w-[17ch]">Pick a ticket, or paste your own logs.</h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)_minmax(0,1fr)] gap-0 border border-ink">
          <div className="border-b lg:border-b-0 lg:border-r border-ink">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-ink bg-mist">Inbox</div>
            <div className="flex lg:block overflow-x-auto">
              {SAMPLES.map((s) => (
                <button key={s.id} onClick={() => choose(s)}
                  className={`shrink-0 w-[220px] lg:w-full text-left px-4 py-3.5 border-r lg:border-r-0 lg:border-b border-ink/15 transition-colors ${pick === s.id ? "bg-sun" : "hover:bg-mist"}`}>
                  <div className="mono text-[11px] text-steel">{s.from}</div>
                  <div className="mt-1 text-[14px] font-semibold leading-snug">{s.subject}</div>
                </button>
              ))}
              <button onClick={() => { setPick("own"); setText(""); setTimeout(() => document.getElementById("paste-box")?.focus(), 30); }}
                className={`shrink-0 w-[220px] lg:w-full text-left px-4 py-3.5 mono text-[13px] ${pick === "own" ? "bg-sun" : "hover:bg-mist"}`}>+ paste your own</button>
            </div>
          </div>

          <div id="paste" className="border-b lg:border-b-0 lg:border-r border-ink flex flex-col scroll-mt-4">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-ink bg-mist flex justify-between"><span>What the user pasted</span><span className="text-steel">edit me</span></div>
            <textarea id="paste-box" value={text} onChange={(e) => { setText(e.target.value); if (pick !== "own") setPick("own"); }}
              spellCheck={false} placeholder="Paste logs, kubectl events, an alert or curl output…"
              className="mono text-[12.5px] leading-relaxed p-4 min-h-[220px] flex-1 resize-y outline-none focus:bg-mist/40" />
            <div className="border-t border-ink/15 p-4 mono text-[12px] leading-relaxed text-steel max-h-[170px] overflow-auto whitespace-pre-wrap break-words">
              <span className="uppercase text-[11px] text-ink">signals found</span>{"\n"}{evidence.length ? mark(text, evidence) : "none yet"}
            </div>
          </div>

          <div className="flex flex-col">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-ink bg-mist">Diagnosis</div>
            <AnimatePresence mode="wait">
              <motion.div key={(top?.rule.id || "none") + text.length} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: .35 }} className="p-4 md:p-5">
                {top ? (
                  <>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`mono text-[11px] uppercase px-2 py-1 ${SEV[top.rule.severity]}`}>{top.rule.severity}</span>
                      <h3 className="text-[22px] font-bold tracking-[-0.03em]">{top.rule.title}</h3>
                    </div>
                    <p className="mt-2 text-[15px] text-slate leading-relaxed">{top.rule.cause}</p>
                    <ol className="mt-4 space-y-2 text-[14px] text-slate">
                      {top.rule.steps.map((s, i) => <li key={i} className="flex gap-3"><span className="mono text-steel">{i + 1}</span><span>{s}</span></li>)}
                    </ol>
                    <a href={top.rule.link} target="_blank" rel="noreferrer" className="mt-4 inline-block mono text-[12px] underline underline-offset-4 break-all">{top.rule.link.replace("https://", "")}</a>
                    {res.symptoms.length > 0 && <p className="mt-3 mono text-[11px] text-steel">also seen, explained by the above: {res.symptoms.map((h) => h.rule.title.toLowerCase()).join(", ")}</p>}
                  </>
                ) : (
                  <p className="text-[15px] text-steel">Nothing I recognise yet. The reply below asks for the Events tab instead of guessing.</p>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="mt-auto border-t border-ink">
              <div className="mono text-[11px] uppercase px-4 py-3 bg-ink text-white flex justify-between items-center">
                <span>Reply, ready to send</span>
                <button onClick={() => { navigator.clipboard?.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1300); }} className="bg-sun text-ink px-2 py-1">{copied ? "copied" : "copy"}</button>
              </div>
              <pre className="p-4 text-[13px] leading-relaxed whitespace-pre-wrap font-sans text-slate max-h-[300px] overflow-auto">{out}</pre>
            </div>
          </div>
        </div>
        <p className="mt-4 mono text-[12px] text-steel">Runs in your browser. Nothing you paste leaves the page.</p>
      </div>
    </section>
  );
}
