# Workspace cleanup

- After changes, remove obsolete generated builds, superseded release packages, stale bundled assets, and temporary test output created during the task.
- Keep the current working build. Do not accumulate old release versions in `deliverables/`.
- Preserve source code, reference materials, dependencies, and user data. Do not treat them as disposable build output.

# Verification checkpoints

- Commit only substantial changes or when the owner explicitly requests it. Do not create commits for routine small edits or progress updates.
- Push a testable candidate to the existing branch before lengthy verification so the owner can test it in GitHub while local checks continue.
- Before long checks or a usage-limit interruption, save the candidate commit, workflow links, completed checks and remaining work in `docs/VERIFICATION.md` so the next session can resume.
- Distinguish a pushed candidate from a verified and published release.

# Coordinated development

Start with `npm run check:plan`, docs/DEVELOPMENT.md and the latest verification checkpoint.
Consult docs/ART_DIRECTION.md for visual work. Use Codex subagents for substantial independent
work when supported. Keep the orchestrator responsible for integration. Respect user scope,
the current mode and available permissions. Do small changes directly.

Assign one writer per path in docs/tasks.json. Check the plan before dispatch. Never
overwrite uncommitted changes or reset someone else's work. Ask an independent reviewer
to check substantial work and record evidence before marking a task verified.
Run `npm run check:contracts` before candidate handoff.
