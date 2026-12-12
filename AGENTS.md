# Sahej: Agent Instructions

Personal knowledge management app, with shared AI trip planning planned for later. The first MVP prioritizes receiving shared links, manual categories/tags, lists, personal notes/memories, and application structure/UI. Metadata/detail extraction, tool integrations, automatic organization, and AI are later work. AI trip generation and planning begin only after the base application is complete. Selective sharing and maps remain subject to their scope decisions.

## Read first
- `docs/product-spec.md`: the product spec. Source of truth for behavior and acceptance criteria.
- `docs/design-system.md`: adopted Mineral Index visual system and component rules.
- `docs/decisions.md`: open product decisions. **Do not implement behavior that depends on an open decision. Ask the user instead.**

## Stack (proposed; items marked OPEN are not final)
- Delivery priority (Decided): build the base link-organization application first. AI trip generation/planning, its chat, and itinerary generation are deferred; trip-only decisions and schemas must not block or expand the base MVP. Decision 11 confirms manual organization first; enrichment, tools, and AI come after the base structure and UI.
- MVP platforms and core stack (Decided): Android and iOS first, using TypeScript (strict), React Native + Expo. Expo Router remains proposed.
- Web and Desktop: deferred to post-MVP Phase 2. Desktop implementation is OPEN; proposed: wrap the Expo web build in Tauri. This choice does not block the mobile MVP.
- Visual direction (Decided, decision 12): Mineral Index for the first MVP. Follow `docs/design-system.md`. Design adoption does not approve new dependencies or other Open decisions.
- UI: NativeWind. Server state: TanStack Query. Local UI state: Zustand.
- Local storage: SQLite (`expo-sqlite`) as the primary store on device. Sync layer: OPEN (candidate: PowerSync with Supabase).
- Backend: Supabase (Postgres, auth, storage, Edge Functions, Row Level Security).
- Enrichment/tools/AI (Decided timing, decision 11; providers OPEN): implement manual organization and structure/UI first. Add metadata/detail extraction, tool integrations, auto-organization, and AI later. Claude API via Edge Functions remains a proposal; user tool ideas must be considered before selecting integrations.
- Maps and directions: OPEN.
- Future itinerary privacy (Decided, decision 4; applies when deferred planning is built): itineraries are private by default. Track contributing personal records and check explicit sharing authorization for those data and the intended audience before sharing. Missing or uncertain authorization blocks sharing that itinerary; planning permission never grants sharing permission.
- Future automated tag uncertainty (Decided, decision 3; applies when suggestions are introduced): initial configurable cutoff 0.8; suggestions below it or without a usable confidence score require confirmation. Scores are not accuracy guarantees. Show the confirm / tag manually / tag later pop-up while active, or on next app open if inactive, never in the background. Deferral keeps the item saved with unresolved tagging; automation never overwrites manual or user-confirmed tags.
- Capture and organization (Decided, decision 2): MVP capture accepts links only; image, screenshot, and file uploads are deferred. Personal notes and memories remain in scope. Each classified item has one category and may have multiple free-form tags; pending classification can remain unresolved. Lists are separate collections and can span categories.
- Permission model (Decided, decision 1): five independent operations—offline capture, online capture, online processing, AI processing, and sharing—with records containing user, operation, scope, and grant state. Granting one never grants another; denial blocks only that operation. Saving a shared URL locally does not authorize fetching its destination or sending it to AI.

## Commands
Confirm these against `package.json` and update here if they differ.
- Install: `npm install`
- Run: `npx expo start`
- Type-check: `npx tsc --noEmit`
- Lint: `npx expo lint`
- Tests: `npm test`
- Supabase types: `supabase gen types typescript --local > types/supabase.ts`
- Dev build (needed for share sheet and native features; Expo Go is not enough): `eas build --profile development`

## Structure
```
app/            Expo Router screens
components/     Reusable UI, one component per file
features/       One folder per implemented feature; plan is deferred until after the base MVP
lib/            Helpers: supabase client, local db, permissions, sync
supabase/       migrations/, functions/ (Edge Functions), seed.sql
types/          Generated and shared types
docs/           product-spec.md, decisions.md, design-system.md
```

## Non-negotiable rules
These come directly from the product spec. Breaking one is a bug.

1. **Offline-first capture.** Saving writes to the local database first. Capture must never wait on the network or on AI. A processing failure never deletes the saved source.
2. **Permissions are separate scopes.** Offline capture, online capture, online processing, AI processing, and sharing are each checked on their own. Granting one never grants another. Denial blocks only that operation. Store each decision as a permission record (user, operation, scope, grant state).
3. **Enforce sharing on the server.** Use Row Level Security and Edge Function checks where data is read or sent. Hidden buttons are not security. Every table has RLS scoped to `auth.uid()` or an explicit share grant.
4. **Notes, memories and personal data are never shared by default.** Sharing an item or list does not include its personal data. Include it only with explicit authorization for both the data and the audience. The same applies to personal information inside AI-generated itineraries. Track contributing personal records; if authorization for their data and the intended audience is missing or uncertain, block sharing that itinerary. For other shared content, leave unauthorized personal data out.
5. **AI gets only authorized inputs (when an AI feature is implemented).** Build AI inputs from an allowlist of authorized item IDs. If AI-processing permission is missing, send nothing. If AI is unavailable, tell the user no itinerary was generated. Never show a partial result as success.
6. **Tagging states.** Each tag is `confirmed`, `uncertain` or `unresolved`. In the first MVP, manual tags are confirmed directly and a saved link can remain uncategorized until later manual organization. The following confidence and pop-up rules apply only to future automated suggestions, not manual entry. Suggestions below the configurable confidence cutoff (initially 0.8), or without a usable score, require the confirm / tag manually / tag later flow. Show the pop-up only while the app is active; if inactive, show it on next app open. Tag later keeps the saved item with unresolved tagging. User-confirmed or manual tags are never overwritten by automation.
7. **Deferred work resumes (when online processing is introduced).** Offline-saved links are processed later when connectivity and permission allow, without the user saving again. The manual-first MVP saves and organizes links without fetching destination details or running extraction/AI jobs.
8. **Places.** Only show a saved place on the map when its location is resolved. Never present unresolved locations as confirmed coordinates.
9. **Secrets.** No API keys in app code, git or logs. Use `.env` locally (git-ignored) and Supabase secrets for functions. Keep `.env.example` current.

## Code conventions
- Small files, clear names, explicit types. No `any` without a comment explaining why.
- Use generated Supabase types for all database data.
- Validate inputs at Edge Function boundaries (for example with zod).
- Database changes only through migrations in `supabase/migrations/`. Never edit the schema in the dashboard.
- Prefer a maintained library over custom code. Say which one and why before adding a dependency.

## Testing
- Each feature maps to acceptance criteria in the spec (CAP, ORG, RECEIVE, LIST, PLAN, PERSONAL, SHARE, MAP, PLATFORM). Name tests after the criterion, for example `CAP: offline capture saves locally`.
- Always test the negative path: permission denied, offline, AI unavailable, sharing without authorization.
- Before saying a task is done, run type-check, lint and tests, and give the user the exact steps to try it on a device.

## Git
- One logical change per commit, for example `feat(capture): save link offline`.
- Work on a branch per feature. Never commit `.env` or secrets.

## Ask before
- Deleting files or data, dropping tables, force-pushing, or changing auth or RLS policies.
- Adding a major dependency or changing the stack.
- Implementing anything that depends on an open decision in `docs/decisions.md`.
- A fix that failed twice: stop, explain the suspected cause, and ask.

## Keeping this file useful
Update this file when a command, convention or decision changes. When a decision in `docs/decisions.md` is resolved, update the Stack section here too.
