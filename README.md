# Porter support triage

A job sample by Dhruv Paleja for Porter's **DevOps Support Engineer** role. Not affiliated with Porter.

Live: https://dhruvpaleja.github.io/porter-support-triage/

Paste what a user sends into a support thread (kubectl events, app logs, an alert, curl output). The desk finds the cause, shows the lines it matched, lists the fix steps with the Porter dashboard tab to use, links the exact section of docs.porter.run, and drafts a reply that asks one follow-up question.

- `triage/rules.js`: 12 causes taken from Porter's docs (common errors, zero-downtime deployments, advanced networking, Docker registry). Each has signals, steps, a doc link, a follow-up question and a severity. A cause can `cover` the symptoms it explains (OOM explains the 137 and the crash loop).
- `triage/triage.js`: scores the rules, separates causes from symptoms, pulls the app name / exit code / restart count, writes the reply.
- `triage/samples.js`: six made-up tickets. No customer data.
- `test/triage.test.js`: 10 tests with `node --test`.

```
npm test
npm run dev
```

No model in the loop: everything runs in the browser and nothing pasted leaves the page.
