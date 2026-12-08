import { test } from "node:test";
import assert from "node:assert/strict";
import { triage, reply, facts } from "../triage/triage.js";
import { SAMPLES } from "../triage/samples.js";

const top = (t) => triage(t).matches[0]?.rule.id;

test("every sample lands on the cause it was written for", () => {
  const want = { oom: "oom", probe: "probe", start: "start", image: "image", e503: "e503", sockets: "resets" };
  for (const s of SAMPLES) assert.equal(top(s.text), want[s.id], s.id);
});

test("OOM beats the generic crash loop and the bare 137", () => {
  const r = triage(SAMPLES.find((s) => s.id === "oom").text);
  assert.equal(r.matches[0].rule.id, "oom");
  assert.ok(r.symptoms.some((h) => h.rule.id === "crashloop"));
});

test("137 without memory signs is a shutdown problem", () => {
  assert.equal(top("container web exited with code 137 during rollout"), "sigkill");
});

test("exit 127 is a bad start command", () => {
  assert.equal(top("Error: container exited with exit code: 127"), "start");
});

test("a crash loop alone still gets an answer", () => {
  const r = triage("Warning BackOff kubelet Back-off restarting failed container\nCrashLoopBackOff");
  assert.equal(r.matches[0].rule.id, "crashloop");
});

test("facts pulls app, exit code and restarts", () => {
  const f = facts(SAMPLES[0].text);
  assert.equal(f.app, "invoice-worker");
  assert.equal(f.exit, "137");
  assert.equal(f.restarts, "14");
});

test("reply names the app, links the doc and asks one question", () => {
  const out = reply(triage(SAMPLES[1].text), "Marco");
  assert.match(out, /^Hi Marco/);
  assert.match(out, /docs\.porter\.run\/applications\/debug\/common-errors#failing-liveness/);
  assert.match(out, /To make sure:/);
});

test("unknown text asks for the events tab instead of guessing", () => {
  assert.match(reply(triage("it is broken pls help")), /Events tab/);
});

test("the OOM reply doesn't blame shutdown for the 137 it caused", () => {
  const out = reply(triage(SAMPLES[0].text), "Priya");
  assert.doesNotMatch(out, /shutdown/i);
});

test("app name only comes from an app: or service: line", () => {
  assert.equal(facts("HTTP/2 503\n503 Service Temporarily Unavailable").app, undefined);
  assert.equal(facts("service: web\nboom").app, "web");
});
