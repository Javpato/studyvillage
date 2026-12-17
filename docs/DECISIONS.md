# Development decisions

## Start with one playable study desk

The planning council compared single-owner delivery, nine parallel streams, a
playable end-to-end milestone and independent test-first review. The playable
milestone won because it tests both the art direction and study workflow before
producing the entire village. Shared study schemas, application lifecycle and a
single default browser server make nine simultaneous changes risky. Use disjoint
workers and independent review. Revisit concurrency after measuring integration rework.

## Scheduling boundary

The core architecture test restricts dependencies to core and Zod. Keep ts-fsrs
in the runtime adapter. Revisit if a second platform needs a different scheduler.
