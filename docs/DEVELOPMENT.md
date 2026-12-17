# Working on Study Village

Run `git status -sb`, `npm run check:plan` and read [verification](VERIFICATION.md).
The [roadmap](ROADMAP.md) explains the outcome. [tasks.json](tasks.json) is the
source of truth for assignments. A listed role is a responsibility, not a running process.

## Orchestrator

1. Reconcile active tasks against the working tree and last handoff. Inspect the relevant
   tests first. Capture current screenshots or timings before replacing behavior.
2. Select the lowest numbered eligible priorities. Assign literal repository-relative
   files or directory roots. Reserve shared schemas, entry points, lockfiles, translations,
   manifests, CI and release files for one integrator. Only verified dependencies unlock work.
3. Set tasks active, run `npm run check:plan`, then dispatch separate Codex workers with
   objective, paths, fixtures, constraints, acceptance checks and handoff format. Use isolated
   worktrees when available. Otherwise use disjoint paths. The checker validates declared
   assignments. Compare actual diffs against them before integration.
4. Start with up to three writers. Expand to five for independent paths when type checks,
   test contention and integration time permit. Reduce concurrency after ownership conflicts
   or repeated rework. Keep Playwright port 3100, shared test output, builds and real inference
   benchmarks under one coordinator. Run focused unit checks in parallel.
5. Worker handoff includes changed paths, behavior, commands and results, remaining risks.
   Workers do not publish. Move to review, retaining the path reservation. Send a fresh
   reviewer the requirements and diff. Reproduce failures and return fixes to the owner.
   Blocked tasks need a reason. Verified tasks require another reviewer and evidence
   (test output, screenshot or checkpoint reference). Review means pending verification.
6. Run `npm run check:contracts`, targeted tests and type checking. Push a substantial
   testable candidate on the existing branch before lengthy verification. Record the SHA,
   workflow URLs, results and remaining work in VERIFICATION.md. Run `npm run check`,
   relevant Chromium/WebKit journeys and production checks against that exact revision.
   Separate local, pushed, verified and published status. Remove obsolete generated output.

For each milestone record elapsed time, number of writers, overlapping edits, failed
checks, integration fixes and resource usage when available. Compare like-sized tasks
before increasing concurrency. Never claim a speedup without measurements.

See [specialists](agents/roles.md), [council](agents/council.md) and [decisions](DECISIONS.md).
