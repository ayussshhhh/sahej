# Sahej Devlog

## 2026-12-15 — Private cloud library

Verified the Sahej project, deployed its 11-table private library migration, regenerated the linked PostgreSQL types, and verified public Auth settings. Google provider was disabled. Signed-in sessions now trigger automatic uploads from SQLite and retry failed writes. Cloud downloads, deletion propagation and account switching between separate local libraries remain future work.


Single dated log of engineering notes, prototype scopes, verification status, and open product questions.

---

## 2026-12-14 — Open-Source Cleanup & Android-First Scope

- **Platform scope (Android + Web active; iOS / IPA deferred):** Removed Xcode and iOS Share Extension hooks (`withXcodeProject` / `@expo/plist` from `plugins/with-link-share.js`, `expo-sharing.ios` from `app.json`, and iOS project checks from `scripts/check-native-share.mjs`) so iOS / IPA development can restart cleanly later without blocking Android and open-source maintenance. Android single `text/plain` share receipt (`withAndroidManifest`) and `npm run build:android:apk` remain active.
- **Physical Samsung SM-S921E audit & repair build (`fix/samsung-native-ui-audit`):** Resolved NativeWind `Pressable` style-callback flattening (`components/NativePressable.tsx` for tabs, `Button`, `IconButton`, `NoteCard`, and Explore tiles), explicit multiline `Field` height for notes, inline page-heading color, and per-build isolated Metro caches with bundle source-map verification (`scripts/verify-android-bundle.mjs`). Verified on-device with `apks/sahej/Sahej-0.1.0-2026-12-13T17-23-49-019Z-android-test.apk` (SHA-256 `4f12f563ce4122388a2278a648a45339f68867cc616474fa963ab00bbca5fd10`), keeping local user data intact. Low-priority remaining UI item: compact landscape toolbar overlap polish + maximum system text size testing.
- **Code & doc hygiene:** Removed unused `@expo-google-fonts/newsreader` and `@expo-google-fonts/public-sans` packages and unused `components/PlaceholderScreen.tsx`; consolidated stale audit/handoff/proposal docs out of Git tracking into this devlog and aligned `README.md`, `AGENTS.md`, `docs/product-spec.md`, `docs/decisions.md`, and `docs/design-system.md`.

---

## 2026-12-13 — Compact Social navigation, paired tiles, local avatars, Android APK

- Branch `feat/social-avatar-android-apk` follows the committed chat/duplicate work. The floating pill is 12px shorter in portrait (76px) and 4px shorter in short landscape (60px); dependent search/composer offsets use the same layout values. Community is now labelled Social; the existing route remains compatible.
- Grids keep two columns at ordinary 280px+ device widths, adapting card widths through tablet dimensions. Very narrow or accessibility text above 1.5× stacks tiles. Narrow link-card actions wrap while retaining 48dp targets. Upcoming tiles follow the same threshold.
- Settings Upload profile picture and Export data use the standard button styling. Export scope remains saved links/organization only; the rename does not silently include private notes/account data.
- Edit profile shows a clickable picture; Profile also exposes direct picture editing. The menu supports upload, explicit removal and Select Avatar with 24 bundled emoji choices and eight background colours. Settings, Profile, Edit profile, drawer and navigation all render the same local profile representation.
- SQLite v6 adds nullable avatar emoji/colour columns. A photo and emoji avatar are mutually exclusive, replaced/removed in a single statement; upgrades preserve the previous photo and other local data. Name drafts survive picture-menu navigation. No image/avatar is uploaded or included in exports. Busy actions cannot race picture removal or replacement.
- Type-check/lint and 90 tests pass, including v5→v6 preservation, validation/failure/removal, avatar cancellation, name-draft preservation and Social navigation. Browser review at 320×780 confirms avatar selection/placement, compact pill and two-column Explore tiles with no captured page errors.
- `npm run build:android:apk` produced a standalone ARM64/ARMv7 development-signed release APK: `apks/sahej/Sahej-0.1.0-2026-12-13T15-21-52-215Z-android-test.apk` (54.3 MiB). File/source hashes and build workspace are in the companion `.apk.json`. Installed JDK 17/Android SDK are reused; `.env` and local databases/account data are excluded. Details: `docs/android-apk-build.md`.
- First attempt hit slow Maven transfers/DNS failure. Network restoration and retry were explicitly authorized; the retained 171,569,627-byte React Native runtime was reassembled and verified against published SHA-256/SHA-1 before caching. No unchecked dependency bytes were used.
- Final `assembleRelease` passed (11m 13s). SDK apksigner confirms v2 signature; APK inspection confirms `com.sahej.app` / Sahej / version 0.1.0, min API 24 / target 36, both ARM ABIs, embedded Hermes JS/assets/current UI labels, single text/plain SEND intent, no SEND_MULTIPLE/camera/microphone and no private data files. SHA-256 `228d5523ea0af9cf638bf45dc6ac930018a5f90baff1ba4beac2d8da1ef23158`. Physical-device runtime/share/picker checks still pending. Existing web instances remain intact.



## 2026-12-13 — Plan chat states and duplicate capture

- Branch `feat/plan-chat-duplicate-links` follows the committed device tools work. Upcoming tiles precede the greeting. Sample/AI notices move into plan detail pop-ups; tile display omits the Sample title prefix but sample records remain nonpersistent and noneditable as real saves.
- After the first sent message, hide tiles/greeting and show Upcoming plans and New chat. The upcoming page returns to the existing in-memory conversation. New chat explicitly clears the current session/draft, dismisses the keyboard and returns to the greeting. No chat persistence or AI generation was added. View chat history opens the honest empty stored-history view; explicitly requested sample-history URLs still work.
- Shared-link receipt checks the local repository and alerts Already saved before capture when possible. Manual and shared saves repeat the owner-local duplicate check inside the serialized save transaction, preventing repeated/concurrent inserts. Open existing details, enter a different link or close; no existing source/category/tags/folders are overwritten automatically.
- Identity uses URL syntax normalization (scheme/host casing, default ports and root slash). Path case, HTTP versus HTTPS, query parameters/order and fragments remain distinct; no destination fetch, provider resolution or tracking-parameter stripping. Existing historical duplicate rows are untouched. No SQLite migration is needed.
- Type-check/lint and 87 tests pass, including shared preflight, transactional/concurrent duplicate rejection, consent denial, original organization preservation and chat/upcoming/new-chat navigation. Browser walkthroughs at 390×844 confirm the chat state flow and a repeated manual URL leaving exactly one saved record, with no page errors. Native share acceptance remains verified by Android preflight checks and physical-device test runs.

## 2026-12-13 — Responsive library and device tools

- Branch `feat/responsive-library-device-tools` follows the committed auth/preview work. Preserve pre-existing staged documentation removals and category-comment cleanup.
- Removed the fixed 430px app shell. Adaptive 1–4-column grids account for font scale and safe insets; short/landscape viewports use compact navigation and horizontal map controls. Folder browsing no longer renders the saved-platform strip; horizontal filter rows cannot collapse into the Saved/Folders switch.
- Shared modal frame provides outside/back dismissal, bounded 640px sheets and scrollable short-screen forms. Busy/discard/delete protections remain; outside back from a confirmation returns to editing.
- Notes now show a local private excerpt in matching cards. Category icons replace platform-generic fallback artwork; Albums uses a record icon. Cached remote thumbnails still take precedence.
- Settings exports JSON/CSV/HTML bookmarks/sanitized link-only SQLite, with link organization only. Private notes, profile/avatar, consent, previews and auth are never exported. Browser SQLite export exercised successfully; no import/restore or cloud backup.
- SDK-compatible image picker/manipulator/filesystem added. A square 384px JPEG persists in SQLite v5, shared by Profile/Settings/drawer/nav. No broad storage/camera/microphone permissions, cloud upload or account ownership changes. Cancellation/denial/failure keeps the prior photo.
- Native review found Expo-generated iOS extension naming and empty Android SEND_MULTIPLE registration issues; ordered config-plugin corrections verified in isolated prebuild. Android text/plain single receiver, iOS extension embedding/name/URL activation/matching App Groups and orientation checks pass. Unique delivery routing fixes warm repeated shares; capture remains raw/offline and prefilled. Device execution and Expo's experimental iOS mechanism remain limitations.
- Verification: type-check/lint pass, 82 tests across 21 suites pass, and web/Android production exports pass. Android manifest checks pass; physical-device photo/export acceptance remains pending. Browser evidence covers 390×844 portrait, 844×390 landscape, outside sheet dismissal and browser SQLite download, with no captured page errors.

## 2026-12-13 — Google auth, private backend, cached previews, platforms

- Work branch: `feat/google-auth-platform-previews`; preserve the user's pre-existing staged documentation removals and category-comment cleanup.
- Added optional Google PKCE client/callback, native SecureStore and secure-randomness support, origin-local browser sessions, Settings/onboarding account actions, cancellation/error handling and public-key validation. Missing configuration leaves local saving usable.
- Supabase project/MCP credentials are not available to this session. No remote migration/provider/Edge Function has been deployed and no live Google sign-in has been verified. Antigravity's MCP does not automatically expose tools here. Setup: `supabase/README.md`.
- Private schema covers persisted profiles, permissions, categories, links/tags, folders/memberships, private notes and preview cache. Owner RLS and composite-owner FKs are verified with PGlite. Local data is not automatically uploaded/assigned to an account; sync/import/ownership decisions remain separate. Sample plans/chat and foreground location are not cloud records.
- SQLite v4 adds preview metadata and bounded raster-image cache with permission checks and source-delete cascading. Rendering/cached reads make no provider requests. A manual Load website preview action checks separate online-processing consent and signed-in service access. No AI or Supadata is used.
- Public oEmbed previews support Spotify/YouTube/Vimeo/SoundCloud; trusted public HTML hosts use a bounded parser. Unsupported websites, including Instagram without extra provider access, use explicitly local platform artwork. Real fetched thumbnails require deploying/configuring the backend.
- URL-host detection now recognizes Spotify and other platforms offline, including existing records; Home supports platform filters combined with search/category filters. Labels never silently become manual tags.
- Coming-up samples are two colourful compact cards using local globe art; the chat greeting is above them and visible without scrolling.
- Local tests include denial/offline/cache/upgrade/ownership paths. Backend scripts, generated types, and device setup are documented. Native/real OAuth acceptance remains pending.
- Final verification: type-check and lint passed; 72 tests across 17 suites passed; PostgreSQL RLS/ownership and preview handler checks passed; Edge Function Deno type-check passed; web/Android/iOS production exports passed. A live public Spotify example returned its title and a 21,319-character cached raster data URI without Supadata. Browser review at 390×844 confirmed the greeting, compact plan cards and platform artwork/filter. This does not verify a deployed Supabase service or Google sign-in.

### Future social direction — proposal only

Build reviews, ratings and photos as explicit published content, separate from the private library. A review may reference a public place/link target, but it must not expose a saved item's personal notes, private caption, signed URL or folder memberships. Start with opt-in reviews/ratings, then photos after upload scope, moderation, reporting/blocking and deletion rules are decided. Consider private media until publication, EXIF removal, and moderation before public photo access. Do not turn existing saves into posts or create a public profile automatically on Google sign-in. Audience and resharing remain open decisions 6/7; no public tables, storage policies or posting UI were added.


### Two-instance local web review setup
Run each server in a separate terminal from the repo root:

| Instance | Command | URL |
| --- | --- | --- |
| Main app | `npm run web -- --port 8081` | `http://localhost:8081` |
| Onboarding preview | `npm run web:onboarding` | `http://localhost:8082/onboarding` |

Each origin (`:8081` vs `:8082`) keeps separate browser SQLite storage. Do not reset site data if preserving existing local test saves.

### Open product & architecture questions (pending decision)
1. **Rich link previews & caching:** Client + Edge Function (`link-preview`) and SQLite v4 cache are prepared (`online-processing` consent-gated). Live Supabase project configuration and deployment are pending.
2. **Plans & chat durability:** Currently session-only (`Chat`) plus labelled read-only local sample plans (`Explore` / `Coming up`). Needs decision on SQLite persistence, creation flow, and itinerary fields (`docs/decisions.md` #5).
3. **Auth, age handling, and account visibility:** Google PKCE auth client and private PostgreSQL RLS migration exist, while onboarding answers remain session-only and local data is not auto-uploaded. Real accounts, Private/Open profile rules, and age-eligibility/retention rules remain open (`docs/decisions.md` #6, #8, #9).
4. **Saved-place geocoding & map provider:** External map/geocoding services, venue resolution, and directions remain open (`docs/decisions.md` #9).
5. **iOS / IPA restart:** Deferred until Android and core cloud sync stabilize; requires registering an Apple team/App Group when re-enabled.

---

## 2026-12-13 — Globe Clipping, Folder Deletion, and Baseline Consolidation

- **Map & UI:** Fixed globe horizon polygon clipping (`d3-geo` 3.1.2) on bundled Natural Earth geometry so hidden coastlines never fill visible ocean. Placed empty notification bells top-right on Home, Plan, Map, and Social only (absent on Profile, Settings, and Chats). Added labelled session-only sample plans (`samplePlans` / `/chat-history`) with relative local dates and a Hide toggle restoring empty states.
- **Folders & SQLite v3:** Default folder deletion keeps saved links and private notes; an explicit unchecked checkbox opts into atomic permanent deletion of linked records across folders. Added stale-confirmation ID checks in the repository so concurrent folder membership changes block silent deletion.
- **Security & hygiene baseline:** Confirmed `expo install --check` clean, excluded local SQLite/WAL/SHM/build-cache files in `.gitignore`, and noted 26 moderate `npm audit` entries across 8 transitive tooling advisories (`0` high/critical; left as SDK-managed dependencies).
- **Web isolation & test surface:** `metro.config.js` requests COOP/COEP headers, though Expo HTML responses on port 8081 omit them (`AGENTS.md`); verify headers before enabling synchronous SQLite or hosted Web delivery.

---

## 2026-12-12 — Base Library, Folders, Five-Tab Shell, and Offline Capture

- Replaced early boilerplate with the five-option floating pill shell (`Home`, `Plan`, `Map`, `Community`, `Profile`) and Bitcount Grid typography (`Bitcount Grid Double` for page headings, `Bitcount Grid Single` elsewhere).
- Switched local persistence to async `expo-sqlite` with explicit per-operation consent records (`offline-capture` checked before first save; notes and foreground location each use distinct scopes).
- Added confirmed local link deletion, standalone private notes, custom flat folders, offline globe with one-shot foreground geolocation, and local unit/integration tests using Node's built-in SQLite.
