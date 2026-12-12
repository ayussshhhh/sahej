@AGENTS.md

## Claude Code specifics
- Use the `vibe-build-loop` skill for every feature, fix or refactor.
- Use plan mode for any change touching more than 3 files, and wait for approval before editing.
- Before each commit, run the type-check, lint and test commands listed in AGENTS.md.
- Run `/compact` when a long session gets slow, and keep decisions and conventions in AGENTS.md, not in chat.
