import { RULES } from "./rules.js";

// Pull a few facts out of whatever the user pasted, so the reply can name them.
export function facts(text) {
  const exit = text.match(/exit(?:ed with)?(?: code)?:?\s*(\d{1,3})\b/i)?.[1];
  const app = text.match(/(?:^|\n)\s*(?:app|application|service)\s*[:=]\s*["']?([a-z0-9][a-z0-9-]{1,40})/i)?.[1];
  const pod = text.match(/\b([a-z0-9-]+-[a-z0-9]{8,10}-[a-z0-9]{5})\b/)?.[1];
  const restarts = text.match(/restart(?:s| ?count|ed)?[\s:=]+(\d+)/i)?.[1];
  const status = text.match(/\b(4\d\d|5\d\d)\b(?= [A-Z])/)?.[1];
  return { exit, app, pod, restarts, status };
}

// Score every rule; return the matches, strongest first.
export function triage(text) {
  const hits = [];
  for (const r of RULES) {
    const found = r.match.map((rx) => text.match(rx)?.[0]).filter(Boolean);
    if (found.length) hits.push({ rule: r, evidence: [...new Set(found)].slice(0, 3), score: r.weight + found.length * 5 });
  }
  hits.sort((a, b) => b.score - a.score);
  // a cause explains its own side effects (OOM is why there's a 137 and a crash loop)
  const covered = new Set(hits.flatMap((h) => h.rule.covers || []));
  const causes = hits.filter((h) => !covered.has(h.rule.id));
  const side = hits.filter((h) => covered.has(h.rule.id));
  // a crash loop or a bare exit code is the symptom; drop it when a real cause was also found
  const strong = causes.filter((h) => h.rule.weight >= 50);
  const main = strong.length ? strong : causes;
  return { matches: main, symptoms: [...side, ...causes.filter((h) => !main.includes(h))], facts: facts(text) };
}

// A reply a support engineer could send as-is, then edit.
export function reply(result, name = "there") {
  const top = result.matches[0];
  if (!top) {
    return `Hi ${name}, thanks for sending this over. I couldn't spot a known error in what you pasted. Could you share the Events tab for one failing instance, and the last 30 lines of logs before it stops? That'll tell us where to look.`;
  }
  const r = top.rule;
  const f = result.facts;
  const where = f.app ? ` on ${f.app}` : "";
  const lines = [
    `Hi ${name}, thanks for the logs${where}. This looks like: ${r.title.toLowerCase()}.`,
    "",
    r.cause,
    "",
    "What I'd try:",
    ...r.steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    `More detail here: ${r.link}`,
  ];
  if (result.matches[1]) lines.push("", `I also see signs of ${result.matches[1].rule.title.toLowerCase()}, so if the first fix doesn't hold, that's next.`);
  if (r.ask.length) lines.push("", `To make sure: ${r.ask[0]}`);
  return lines.join("\n");
}
