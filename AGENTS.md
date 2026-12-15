# Sahej: Agent Instructions

Personal knowledge management app, with shared AI trip planning planned for later. The first MVP prioritizes receiving shared links, manual categories/tags, lists, personal notes/memories, and application structure/UI. Metadata/detail extraction, tool integrations, automatic organization, and AI are later work. AI trip generation and planning begin only after the base application is complete. Selective sharing and maps remain subject to their scope decisions.

## Read first
- `DEVLOG.md`: dated engineering notes, current review status, server URLs, and unresolved design/backend questions.
- `docs/product-spec.md`: the product spec. Source of truth for behavior and acceptance criteria.
- `docs/design-system.md`: current dark UI, floating navigation, and component rules.
- `docs/decisions.md`: open product decisions. **Do not implement behavior that depends on an open decision. Ask the user instead.**

## Stack (proposed; items marked OPEN are not final)
- Delivery priority (Decided): build the base link-organization application first. AI trip generation/planning and itinerary generation are deferred; a session-only chat UI is approved for presentation review; trip-only decisions and schemas must not block or expand the base MVP. Decision 11 confirms manual organization first; enrichment, tools, and AI come after the base structure and UI.
- MVP platforms and core stack (Decided, updated 2026-12-14): Android first (with Web review), using TypeScript (strict), React Native + Expo. Expo Router is used by the initial scaffold and five-page shell. iOS / IPA packaging and Xcode Share Extension hooks (`withXcodeProject`, `expo-sharing.ios`) are removed/deferred while Android and open-source delivery stabilize.
- Web: enabled now as the UI/capture review surface, per user clarification; this does not claim full web platform delivery. Web and Desktop product delivery: deferred to post-MVP Phase 2. Desktop implementation is OPEN; proposed: wrap the Expo web build in Tauri. This choice does not block the mobile MVP.
- Visual direction (Decided, decision 12, updated 2026-12-12): dark UI with a floating pill for Home, Plan, Map, Community, Profile. The requested page scaffolds include session-only chat, an offline globe, an empty Community feed, and an editable private local profile. Use Bitcount Grid Double for page headings and Bitcount Grid Single for all other text, with compact top spacing. Follow `docs/design-system.md`; preserve manual-first capture and privacy rules.
- Current implementation: NativeWind is installed; React state/context manages the local UI and library. TanStack Query and Zustand remain proposals and are not installed.
- Local storage (Decided, local part of decision 8): SQLite (`expo-sqlite`) for app data, including browser SQLite for current web review. Initial versions are local-only. Confirmed local link deletion is approved and must preserve unrelated records; broader sync, conflicts, retention/deletion, backup, and recovery remain OPEN.
- Library follow-up (2026-12-13): SQLite version 6 retains folder icons/preview cache/photo and adds nullable local emoji-avatar/background fields without losing existing records. Folder rename/icon editing and confirmed folder-only deletion are authorized; deleting a folder preserves its links, private notes, other collections, and consent. Settings and empty notifications are local UI. Plan/history views are presentation-only pending the user's storage/creation decision; chat remains session-only.
- Latest clarification (2026-12-13): folder deletion defaults to retaining items; an unchecked checkbox may explicitly include permanent deletion of linked saved links/private notes from the library and all other folders. Warn and transact atomically; preserve unrelated records/consent. Local sample plans/history with disclosure in detail pop-ups are approved for UI verification and never enter SQLite or invoke AI. Latest request authorizes optional preview fetching after separate online-processing consent; cache metadata/images locally and never refetch on app open. Live service deployment is pending project access. Bells appear top right only on Home/Plan/Map/Community. Globe horizon clipping uses the small `d3-geo` utility on bundled geometry, with no map service. Gemini remains a later testing candidate.
- Backend (auth/private library approved 2026-12-13): Supabase email/password Auth client, private PostgreSQL migration, generated types, and consent-gated preview function are prepared. Private library migration deployed to the Sahej project. The live email provider requires new users to confirm their address. SQLite v8 binds the device library to its first signed-in account and uploads existing library records automatically. Bidirectional synchronization remains open.
- Enrichment/tools/AI (Decided timing, decision 11; providers OPEN): implement manual organization and structure/UI first. Add metadata/detail extraction, tool integrations, auto-organization, and AI later. Claude API via Edge Functions remains a proposal; user tool ideas must be considered before selecting integrations.
- Maps: local globe drag/animated rotation/zoom and explicit foreground Locate me are approved. Device position remains in memory only, with independent local device-location consent and OS/browser permission. External map/geocoding providers, saved-place coordinate resolution, and directions remain OPEN. Saved-place search currently filters local place links without fabricating pins.
- Future itinerary privacy (Decided, decision 4; applies when deferred planning is built): itineraries are private by default. Track contributing personal records and check explicit sharing authorization for those data and the intended audience before sharing. Missing or uncertain authorization blocks sharing that itinerary; planning permission never grants sharing permission.
- Future automated tag uncertainty (Decided, decision 3; applies when suggestions are introduced): initial configurable cutoff 0.8; suggestions below it or without a usable confidence score require confirmation. Scores are not accuracy guarantees. Show the confirm / tag manually / tag later pop-up while active, or on next app open if inactive, never in the background. Deferral keeps the item saved with unresolved tagging; automation never overwrites manual or user-confirmed tags.
- Capture and organization (Decided, decision 2): MVP capture accepts links only; image, screenshot, and file uploads are deferred. Personal notes and memories remain in scope. Each classified item has one dropdown category from the curated catalog (preserve legacy categories), and comma-separated free-form tags normalized to lowercase; pending classification can remain unresolved. Lists are separate collections and can span categories.
- Permission model (Decided, decision 1): five independent operations—offline capture, online capture, online processing, AI processing, and sharing—with records containing user, operation, scope, and grant state. Granting one never grants another; denial blocks only that operation. Saving a shared URL locally does not authorize fetching its destination or sending it to AI.

## Commands

Current account UI scope: Settings offers a replayable onboarding preview using the bundled logo; name, app preference and optional age are discarded on close. Onboarding and Settings offer email login and account creation through the configured Supabase client. Profile's lock opens proposed privacy guidelines. First-run setup requires email login or an explicit local choice before entering the UI. SQLite v7 stores completion and multiple app preferences on this device. Age retention/eligibility, local-account/cloud linking and private/open publication remain pending product decisions; see `DEVLOG.md`. Plan's Chat/Explore and Home's local drawer are implemented presentation/navigation features.

Confirm these against `package.json` and update here if they differ.
- Install: `npm install`
- Run: `npx expo start`
- Type-check: `npx tsc --noEmit`
- Lint: `npx expo lint`
- Tests: `npm test`
- Supabase types: `supabase gen types typescript --local > types/supabase.ts`
- Web review: `npm run web` (restart Metro after configuration changes). The app uses async SQLite. `metro.config.js` requests isolation headers, but current Expo HTML responses omit COOP/COEP; verify actual document/worker headers before synchronous SQLite APIs or hosted web delivery.
- Separate onboarding review: `npm run web:onboarding`, then open `http://localhost:8082/onboarding`. Keep the existing app on port 8081. Browser data is separate per origin/port; preview answers are still session-only.
- Local native build (share menu needs a custom binary; Expo Go is not enough): `npx expo run:android --device` or `npm run build:android:apk`. iOS / IPA builds and EAS profiles are currently deferred.
- Tests use Node’s built-in SQLite; Node 22.13+ is required (verified locally with Node 24).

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
- Use generated Supabase types for backend database data. Keep local SQLite records and repository interfaces explicitly typed.
- Validate inputs at Edge Function boundaries (for example with zod).
- Backend database changes only through migrations in `supabase/migrations/`. Never edit the schema in the dashboard. Local SQLite changes use versioned migrations in `lib/db/schema.ts` and dedicated migration modules; preserve existing records and test upgrades.
- Prefer a maintained library over custom code. Say which one and why before adding a dependency.

## Testing
- Each feature maps to acceptance criteria in the spec (CAP, ORG, RECEIVE, LIST, PLAN, PERSONAL, SHARE, MAP, PLATFORM). Name tests after the criterion, for example `CAP: offline capture saves locally`.
- Always test the negative path: permission denied, offline, AI unavailable, sharing without authorization.
- Before saying a task is done, run type-check, lint and tests, and give the user the exact steps to try it on a device.

## Git
- The consolidated MVP baseline is on `main`. Start future feature branches from `main`, and commit verified logical changes as work progresses. Do not assume legacy branch names were independent feature snapshots.
- One logical change per commit, for example `feat(capture): save link offline`.
- Work on a branch per feature. Never commit `.env` or secrets.

## Ask before
- Deleting files or data, dropping tables, force-pushing, or changing auth or RLS policies.
- Adding a major dependency or changing the stack.
- Implementing anything that depends on an open decision in `docs/decisions.md`.
- A fix that failed twice: stop, explain the suspected cause, and ask.

## Keeping this file useful
Update this file when a command, convention or decision changes. When a decision in `docs/decisions.md` is resolved, update the Stack section here too.

## Local device tools (2026-12-13)

- Settings exports saved links and organization as JSON, CSV, browser bookmarks or a link-only SQLite database. Exclude notes, profile/avatar, consent, cached media and auth credentials. This does not implement app restore/import or cloud backup. Explicit local export does not grant online processing or publication.
- Profile photos are an explicitly authorized exception to deferred general image capture: use the system image picker, resize/crop to a small JPEG and persist only on this device. All avatar placements read the shared local profile. Do not upload it or connect it to Google/Supabase profile data automatically.
- Layout adapts to portrait/landscape, safe insets and text scale. Shared sheets and capture have outside dismissal using the same back/discard/busy rules; preserve unsaved data when confirmation is required.
- Native receiver uses raw payloads and a unique route per delivery. `plugins/with-link-share.js` must precede `expo-sharing` in `app.json` so its Android manifest cleanup runs after Expo generation and removes an empty `SEND_MULTIPLE` filter. Xcode / iOS Share Extension hooks (`withXcodeProject`, `expo-sharing.ios`) were removed while IPA development is deferred. Check prebuilt Android projects with `node scripts/check-native-share.mjs /path/to/prebuilt-project`.

## Plan chat / duplicate capture (2026-12-13)

- Upcoming tiles sit above the initial greeting. Sending a message hides both and shows Upcoming plans/New chat. The separate upcoming page returns to the existing in-memory chat; New chat clears that session/draft and restores the greeting. Keep sample/AI notices inside opened plan details as requested; never persist samples or imply an AI response. Stored chat history remains empty/unimplemented.
- Local duplicate URLs alert rather than insert a second source. Shared receipt checks early, but the repository must also check inside the save transaction after capture consent. Existing organization is preserved; offer viewing/editing the saved record or a different URL. URL normalization preserves query/fragment/protocol/path-case differences; no network or record merging. Existing historical duplicates are not deleted.

## Social, avatar and APK follow-up (2026-12-13)

- User-facing Community is now Social, retaining the community route. Floating navigation is 76px in portrait and 60px in short viewports. Grids use two adaptive columns at normal widths; retain a single column for very narrow/larger-accessibility text layouts.
- Profile picture controls support upload, explicit removal and a locally stored emoji/background avatar. SQLite v6 preserves existing pictures; replacing a photo clears emoji/background and vice versa. Keep all placements consistent and exclude avatars from link-only exports. No cloud/publication scope is added. Settings uses Upload profile picture and Export data labels.
- `npm run build:android:apk`: generate/build Android in an isolated temporary workspace with installed JDK/SDK tools. Output ignored APK/manifest under apks/sahej; development signing only. See docs/android-apk-build.md. Native acceptance still requires installed-device checks.
- If Watchman cannot create its sandboxed state directory, run tests using `npm test -- --watch=false --watchman=false`; verify the Jest suite/count output rather than trusting Watchman's exit status.

## Backend validation

- `npm run test:backend`: actual PostgreSQL migration/RLS tests via development-only PGlite plus network-free preview-handler security tests.
- `npm run types:backend`: regenerate `types/supabase.ts` from the local PostgreSQL migration until connected Supabase CLI generation is available. Regenerate from the linked project after deployment.
- See `supabase/README.md` for email setup, migrations and preview function deployment. A Supabase MCP connected to another IDE is not automatically exposed to this session. Never claim a live sign-in/deployment without verification.
