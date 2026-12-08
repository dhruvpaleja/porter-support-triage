import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SmoothScroll, Reveal, Arrow, easeOut } from "./motion";
import Desk from "./Desk";
import { triage } from "../triage/triage.js";
import { SAMPLES } from "../triage/samples.js";
import { RULES } from "../triage/rules.js";

const word = (w, i) => (
  <motion.span key={i} className="inline-block mr-[0.22em]" initial={{ opacity: 0, y: "0.5em", filter: "blur(10px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.15 + i * 0.08, ease: easeOut }}>{w}</motion.span>
);

/* live element: tickets arrive, get read, get an answer */
function Feed() {
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage((s) => { if (s === 2) { setI((n) => (n + 1) % SAMPLES.length); return 0; } return s + 1; }), 1300);
    return () => clearInterval(t);
  }, []);
  const s = SAMPLES[i];
  const r = triage(s.text).matches[0]?.rule;
  return (
    <div className="bg-white border border-ink w-full max-w-[440px] shadow-[8px_8px_0_#000]">
      <div className="flex justify-between items-center px-4 py-2.5 border-b border-ink mono text-[11px] uppercase">
        <span>#support</span><span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-leaf" />on call</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={s.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .3 }} className="p-4">
          <div className="mono text-[11px] text-steel">{s.from}</div>
          <div className="text-[15px] font-semibold">{s.subject}</div>
          <pre className="mt-2 mono text-[11px] leading-snug text-steel bg-mist p-2 overflow-hidden max-h-[64px] whitespace-pre-wrap break-all">{s.text.split("\n").slice(0, 3).join("\n")}</pre>
          <div className="mt-3 min-h-[44px] mono text-[12px]">
            {stage === 0 && <span className="text-steel">reading<span className="caret">_</span></span>}
            {stage >= 1 && r && <div><span className="bg-sun px-1">{r.title}</span></div>}
            {stage >= 2 && r && <div className="mt-1 text-steel truncate">reply drafted · {r.link.replace("https://docs.porter.run", "docs")}</div>}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Pixels({ y }) {
  const cells = [[0, 0], [1, 0], [1, 1], [2, 1], [0, 2], [3, 2], [2, 3], [3, 3], [4, 1]];
  return (
    <motion.div style={{ y }} aria-hidden className="absolute right-[4%] top-[18%] hidden md:grid grid-cols-5 gap-0 opacity-90 pointer-events-none">
      {Array.from({ length: 20 }).map((_, k) => {
        const on = cells.some(([x, yy]) => x === k % 5 && yy === Math.floor(k / 5));
        return <div key={k} className={`w-12 h-12 ${on ? "bg-sky" : ""}`} />;
      })}
    </motion.div>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const py = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const fy = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const l1 = "Paste the logs.".split(" ");
  const l2 = "Get the fix.".split(" ");
  return (
    <section ref={ref} className="relative overflow-hidden border-b border-ink">
      <Pixels y={py} />
      <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-16 md:pt-24 pb-20 md:pb-28">
        <p className="mono text-[12px] uppercase text-steel">For the DevOps Support Engineer role · a working tool</p>
        <h1 className="kin mt-5 text-[clamp(48px,9vw,132px)]">
          <span className="block">{l1.map(word)}</span>
          <span className="block"><span className="bg-sun px-[0.08em] -mx-[0.08em]">{l2.map((w, i) => word(w, i + l1.length))}</span></span>
        </h1>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-10 md:gap-16 items-end">
          <motion.div initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: .9, ease: easeOut }}>
            <p className="text-[19px] md:text-[22px] leading-snug text-slate max-w-[36ch]">
              A support desk built from Porter's own docs. It reads what a user pastes, finds the cause, and writes the reply with the right doc link, so the answer goes out in minutes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#desk" className="btn bg-ink text-white">Try the desk <Arrow className="w-4 h-4" /></a>
              <a href="https://github.com/dhruvpaleja/porter-support-triage" className="btn border border-ink">Read the code</a>
            </div>
          </motion.div>
          <motion.div style={{ y: fy }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.1 }}><Feed /></motion.div>
        </div>
      </div>
    </section>
  );
}

const SHOTS = ["d2", "d3", "d6", "d4", "d7", "d5", "d8"];
function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section className="py-14 md:py-20 overflow-hidden border-b border-ink">
      <Reveal className="max-w-[1280px] mx-auto px-5 md:px-8">
        <p className="mono text-[12px] uppercase text-steel">Where the answers point</p>
        <p className="mt-3 text-[18px] md:text-[20px] text-slate max-w-[60ch]">Every fix lands the user on a real screen in Porter: logs, the DevOps Agent, resources, health checks, networking.</p>
      </Reveal>
      <div className="mt-9 flex gap-5 w-max marq">
        {row.map((s, i) => <img key={i} src={`./img/${s}.jpg`} alt="A screen from Porter's docs" loading="lazy" className="h-[170px] md:h-[250px] w-auto border border-ink" />)}
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="bg-slate text-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-12 lg:gap-20 items-start">
        <Reveal>
          <p className="mono text-[12px] uppercase text-sky">Why build this</p>
          <h2 className="kin mt-4 text-[clamp(32px,4.8vw,60px)]">Most tickets already have an answer in the docs.</h2>
          <div className="mt-8 space-y-5 text-[17px] md:text-[19px] leading-relaxed text-white/75 max-w-[50ch]">
            <p>Porter's alerts fire on crash loops, out of memory and non-zero exits. The common errors page already explains each one, down to which exit code means what. The slow part is matching a messy paste to the right section and writing it up kindly.</p>
            <p>So the desk does the matching, shows the lines it matched on, and hands the engineer a reply to check and send. The engineer stays in charge; the first answer just gets there faster.</p>
            <p>Your DevOps Agent reads the cluster. This reads the ticket. They'd sit well side by side.</p>
          </div>
        </Reveal>
        <Reveal delay={.1}>
          <div className="border border-white/30">
            <div className="mono text-[11px] uppercase px-4 py-3 border-b border-white/30">{RULES.length} causes it knows, from docs.porter.run</div>
            {RULES.map((r) => (
              <a key={r.id} href={r.link} target="_blank" rel="noreferrer" className="flex justify-between gap-4 px-4 py-2.5 border-b border-white/10 last:border-0 hover:bg-white/5">
                <span className="text-[15px]">{r.title}</span><span className="mono text-[11px] text-sky shrink-0">{r.severity}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const TESTS = [
  "every sample lands on the cause it was written for",
  "OOM beats the generic crash loop and the bare 137",
  "137 without memory signs is a shutdown problem",
  "exit 127 is a bad start command",
  "a crash loop alone still gets an answer",
  "facts pulls app, exit code and restarts",
  "reply names the app, links the doc and asks one question",
  "unknown text asks for the events tab instead of guessing",
  "the OOM reply doesn't blame shutdown for the 137 it caused",
  "app name only comes from an app: or service: line",
];
function Code() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 items-start">
      <Reveal>
        <p className="mono text-[12px] uppercase text-steel">How it works</p>
        <h2 className="kin mt-4 text-[clamp(30px,4.4vw,54px)]">Plain rules, tested, no model in the loop.</h2>
        <ul className="mt-8 space-y-4 text-[16px] md:text-[17px] text-slate max-w-[48ch]">
          <li><b>Rules from the docs.</b> Each cause has the signals that point to it, the steps, the doc section and the follow-up question.</li>
          <li><b>Causes explain symptoms.</b> OOM explains the 137 and the crash loop, so the reply talks about memory, not three things.</li>
          <li><b>Honest when unsure.</b> If nothing matches, it asks for the Events tab instead of guessing.</li>
          <li><b>Easy to grow.</b> A new rule is one object. Next ones I'd add: build failures and pre-deploy job errors.</li>
        </ul>
      </Reveal>
      <Reveal delay={.1}>
        <div className="border border-ink">
          <div className="mono text-[11px] uppercase px-4 py-3 border-b border-ink bg-mist flex justify-between"><span>npm test</span><span className="text-leaf">{TESTS.length} passing</span></div>
          <ul className="p-4 mono text-[12.5px] space-y-1.5">
            {TESTS.map((t) => <li key={t} className="flex gap-2"><span className="text-leaf">✔</span><span>{t}</span></li>)}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

const ROLE = [
  ["Your on-call hours are my evening", "Eastern Time business hours fall in the Indian evening and night. I am happy to work those hours every day."],
  ["I talk to people for a living", "5+ years of sales and community work at Go Shoonya, starting at 15. Over 20,000 consultations came in through word of mouth."],
  ["I build and ship", "5 years building for the web: NestJS backends, the WhatsApp API, AI automations and MCP servers. I built the Jyotish app at Soul Yatri, used by 5,000 astrologers."],
  ["Honest about the gap", "I haven't run Kubernetes in production for three years. I learn fast, and this desk is how I'd learn your product: one ticket at a time."],
];
function Role() {
  return (
    <section id="me" className="border-t border-ink bg-mist">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-steel">Why me</p>
          <h2 className="kin mt-4 text-[clamp(32px,5vw,64px)] max-w-[16ch]">Kind on the reply, fast on the fix.</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 border-t border-l border-ink">
          {ROLE.map(([h, t], i) => (
            <Reveal key={h} delay={i * .05} className="border-r border-b border-ink p-6 md:p-8 bg-white">
              <h3 className="text-[20px] font-bold tracking-[-0.02em]">{h}</h3>
              <p className="mt-2 text-[16px] text-slate leading-relaxed">{t}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="bg-sun border-t border-ink">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <h2 className="kin text-[clamp(40px,7vw,96px)] max-w-[14ch]">Put me on the support rota.</h2>
          <p className="mt-6 text-[18px] text-slate max-w-[50ch]">I'm Dhruv Paleja, 20, from Mumbai. I can join immediately and cover Eastern Time hours.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="mailto:chindhru@gmail.com?subject=Porter%20DevOps%20Support%20Engineer" className="btn bg-ink text-white">chindhru@gmail.com <Arrow className="w-4 h-4" /></a>
            <a href="https://github.com/dhruvpaleja/porter-support-triage" className="btn border border-ink bg-white">The code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <div className="bg-sun text-ink text-[13px] text-center px-4 py-2.5 mono border-b border-ink">Not Porter's website. A job sample by Dhruv Paleja for the DevOps Support Engineer role.</div>
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-ink">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between">
          <span className="mono text-[14px]"><span className="bg-sun px-1">support desk</span> <span className="text-steel">for Porter</span></span>
          <nav className="flex items-center gap-5 mono text-[13px]">
            <a href="#desk" className="hidden sm:inline text-steel hover:text-ink">Desk</a>
            <a href="#me" className="btn !py-2 bg-ink text-white">About me</a>
          </nav>
        </div>
      </div>
      <main>
        <Hero />
        <Marquee />
        <Desk />
        <Why />
        <Code />
        <Role />
        <Final />
      </main>
      <footer className="max-w-[1280px] mx-auto px-5 md:px-8 py-8 mono text-[12px] text-steel">Made by Dhruv Paleja as a job sample. Not affiliated with Porter. Screens are from docs.porter.run. Sample tickets are made up.</footer>
    </>
  );
}
