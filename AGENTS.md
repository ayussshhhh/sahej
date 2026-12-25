# AGENTS.md — Sahej Project Rules

Mandatory rules for every AI agent (Codex, Claude, Antigravity/Gemini) working in this repository.

## Read First (only when relevant)

- `DEVLOG.md` — Current status, open items, and latest agent handoff.
- `docs/product-spec.md` — Behavior and acceptance criteria.
- `docs/decisions.md` — Open vs decided scope. **Do not implement behavior that depends on an Open decision; ask first.**
- `docs/design-system.md` — Dark UI tokens, Bitcount Grid typography, and component rules.

## 1. Strict Scope — Do Only What Was Asked

- Implement **only** the explicit user request.
- Do **not** add unrequested features, refactors, cleanups, renames, abstractions, dependency changes, formatting passes, or doc updates.
- Do **not** update `DEVLOG.md`, `README.md`, or comments unless explicitly asked — **except** for the mandatory blocker/limit handoff in Section 5.
- If you notice an unrelated bug, warning, or improvement, mention it in **one short line** at the end. Do not touch it.
- If the request is ambiguous or blocked, ask **one** focused question before editing instead of guessing.

## 2. No Automatic Checks After Changes

- After completing edits, **stop**.
- Do **not** automatically run `npm test`, `npm run typecheck`, `npm run lint`, `npm run test:backend`, `npm run build:android:apk`, `npx expo`, Gradle, or `adb` unless the user **explicitly asks** for that check in the current request.
- The user decides when and what to verify. Simply note what you did not run (one line max) and suggest the command only if useful.
- Building the Android APK (`npm run build:android:apk`) or running `adb install` on a phone always requires explicit user permission first.

## 3. Model Routing (Token Optimization)

| Tier | GPT / Codex | Claude | Allowed Use |
| :--- | :--- | :--- | :--- |
| **Execution (default)** | **5.6 Luna** | **Haiku** | All code edits, targeted fixes, config/UI updates, boilerplate, focused reads, requested docs |
| **Advisor** | **Soul** | **Sonnet** | Complex understanding, architecture/RLS analysis, root-cause diagnosis, multi-file planning — **advisory only**, not routine edits |
| **Higher tiers** | — | — | **Forbidden** unless the user explicitly approves escalation |

- Keep implementation work on the Execution tier (**5.6 Luna** / **Haiku**).
- Do not spawn subagents unless clearly needed; never inherit a higher-tier model blindly — pin subagents to the lowest sufficient tier above.

## 4. Token & Context Discipline

- Read only the exact files and line ranges needed. Do not scan the whole repo, `apks/`, `icons/archive/`, or `docs/design/`.
- Use targeted patches/edits instead of full-file rewrites.
- Batch independent reads/edits in parallel instead of serial loops.
- Keep final replies short: changed files + brief summary (+ 1-line note of skipped checks or spotted issues). No filler or echoed diffs.

## 5. 5-Hour Usage Limit & Handoff Rules

Never exhaust the 5-hour token limit mid-task — always reserve buffer for small, critical fixes. (Apply based on the user-reported or tool-visible 5-hour quota.)

| Remaining (5-hr window) | Mode | Required Behavior |
| :--- | :--- | :--- |
| **> 50%** | Normal | Rules 1–4 apply as written. |
| **≤ 50% (≥ 50% used)** | **Strict** | Zero wasted tokens: Execution tier only (**5.6 Luna** / **Haiku**) unless explicitly overridden, no subagents, exact line-range reads only, no exploratory searches, ultra-short replies (≤5 lines). |
| **< 30%** | **Critical (Approval Gate)** | Before starting any non-trivial / big task, **stop and ask approval** with: (1) concise plan, (2) rough expected token usage, (3) implementation approach, (4) whether it safely fits in the remaining quota. Act **only** after explicit approval. |
| **Near limit / hit a hurdle** | **Handoff First** | **Before** stopping or continuing further risky calls, update `DEVLOG.md` concisely (1–4 bullets) with current state, exact files touched, blocker/hurdle, unrun checks, and the exact next step so another AI agent can resume immediately. |

- Exception: updating `DEVLOG.md` **is** required (without waiting to be asked) when hitting a hurdle/blocker or nearing the 5-hour limit. Keep the entry short, calm, and dated.

## 6. Repository Guardrails & Stack

- **Stack:** TypeScript (strict), React Native + Expo Router + NativeWind, local `expo-sqlite` (v8), Supabase (email auth, owner-scoped Postgres RLS, `link-preview` Edge Function). Active targets: **Android** + **Web review** (`iOS / IPA` deferred). Active branding: `icons/brand/`.
- **Offline-first & privacy invariants:**
  - Saving writes to local SQLite first; capture never waits on network or AI, and processing failures never delete the saved source.
  - Permission scopes (`offline-capture`, `online-capture`, `online-processing`, `ai-processing`, `sharing`, `note-capture`, `device-location`) are checked independently; granting one never grants another.
  - Enforce sharing on the server (`auth.uid()` RLS + Edge Function checks); private notes/memories are never shared or sent to AI by default.
  - Never fabricate map coordinates for unresolved places (`Location not set`); never overwrite manual/confirmed tags; keep `plugins/with-link-share.js` before `expo-sharing` in `app.json`.
- **Forbidden without asking:** Never modify `apks/`, `docs/design/`, or `docs/*-evaluation.md`. Never commit `.env*` or secrets. Never run `git commit`, `git push`, branch/reset, drop tables, or change auth/RLS policies unless explicitly asked.

## 7. Commands (Run Only When Explicitly Asked)

- Web: `npm run web` (`http://localhost:8081`) / `npm run web:onboarding` (`http://localhost:8082/onboarding`)
- Checks: `npm run typecheck`, `npm run lint`, `npm test -- --watch=false --watchman=false`, `npm run test:backend`
- Android APK: `npm run build:android:apk`
- Supabase types: `npm run types:backend`

## 8. Commit, Comment & Devlog Style

- Write like a solo builder, not an AI status report — plain, short, and natural.
- **Commit messages:** One plain, human-sounding line (e.g., `Add email login`, `Adjust launcher icon padding`). Avoid `chore(meta):`-style prefixes, multi-paragraph AI summaries, or internal test counts.
- **Commit frequency:** Keep `main` tidy—aim for at most 1–2 clean commits per day rather than noisy micro-commits.
- **Code comments:** Explain *why* only when non-obvious; never narrate what the code does.
- **`DEVLOG.md` notes:** 1–3 short plain-English bullets per update (what changed for the user + what's next). Avoid internal file paths, hash strings, or robotic jargon.
- **Pushing to GitHub:** Only commit and push when explicitly asked; keep `main` clean and free of local-only artifacts.
