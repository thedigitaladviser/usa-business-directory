# Repository Agent Instructions

These repository-level rules are authoritative; local agent instructions must not contradict them.

## Baseline Hard Rules
- Keep changes within the requested scope and preserve unrelated work.
- Protect secrets and sensitive customer data.
- Follow repository conventions and report checks honestly.
- Do not push, merge, or deploy without explicit authorization.

## Code Review Rules
- Focus on P0/P1 bugs, security flaws, race conditions, and breaking changes.
- Ignore minor formatting or style preferences handled by linters.
- Flag any unverified changes to CI workflows, auth logic, or environment configs.