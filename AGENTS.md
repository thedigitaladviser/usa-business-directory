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

## Skill & Plugin Resolution

When these instructions reference a skill or plugin by name, resolve it in this order.

1. **Native First.** Check your agent's local skill folders or plugin registry. Use the version packaged for your agent (such as Claude Code, Codex, OpenClaw, or Hermes) when available.
2. **Universal Fallback.** If no native version is installed, use the shared version packaged in a format common to all agents.
3. **Do Not Cross-Load.** Never load another agent's platform-specific variant if a native or universal version exists.
