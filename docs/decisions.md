# Decisions Log

Open product and technical decisions from `product-spec.md`. Agents must not implement behavior that depends on an **Open** decision. Ask the user first. When a decision is made, fill in "Decision", set Status to **Decided**, and update AGENTS.md.

"Proposed default" is a suggestion to react to, not a decision.

## Confirmed delivery scope

- **Decided (2026-12-15)** First launch requires completing setup using email login or local mode. Local mode has no cross-device library. App preferences support multiple selections.

- **Decided:** The active MVP targets Android first (with Web as the review surface) using React Native + Expo + TypeScript (strict). iOS / IPA packaging and Xcode share-extension hooks are deferred (updated 2026-12-14).
- **Decided:** The first MVP prioritizes capturing, organizing, and structuring saved links and related content, including categories, tags, lists, and personal notes/memories. AI trip generation and planning are deferred until the base application is complete.
- Trip-only decisions do not block the base MVP. Decision 4 remains approved for the future planning feature; it does not require building itinerary storage or sharing logic now. Decision 11 now confirms manual organization first; metadata extraction, tools, and AI-assisted organization are later work.
- **Decided:** Web and Desktop are deferred to post-MVP Phase 2. Decision 10 remains Open for that later milestone and does not block mobile MVP planning.
- **Decided:** Dark UI presentation and five floating-pill tabs replace the earlier Mineral Index layout restrictions (decision 12, updated 2026-12-12); see [the active design system](design-system.md).
- The initial decision walkthrough is complete for the scaffold. On 2026-12-12 the user approved local SQLite, incoming native-share setup, dark charcoal presentation, and five floating-pill pages. The latest user request expands those pages to a local chat UI, offline globe, empty Community feed, and a local profile layout. Web is the current testing surface; native feature testing follows later.

## Product and technical decisions

| # | Decision | Blocks | Proposed default | Status | Decision |
|---|---|---|---|---|---|
| 1 | Meaning and granularity of offline vs online permissions | CAP, RECEIVE | One permission record per operation: offline capture, online capture, online processing, AI processing, sharing | Decided | Five independent operations: offline capture, online capture, online processing, AI processing, and sharing. Each record contains user, operation, scope, and grant state. Granting one never grants another; denial blocks only that operation. Locally saving a shared URL does not authorize fetching its destination or sending it to AI. |
| 2 | Categories vs tags, and supported capture formats | ORG, CAP | Start with links only. One category per item plus free tags | Decided | MVP capture accepts links only; image, screenshot, and file uploads are deferred. Personal notes and memories remain in scope. One category per classified item plus multiple free-form tags; classification may remain unresolved while pending. Lists are separate collections and may contain items across categories. The 2026-12-12 follow-up adopts the 48-label curated dropdown in features/capture/categories.ts, including content and place groups (`All` remains a filter). Preserve legacy custom categories. Tags are comma-separated, trimmed, stored lowercase, and deduplicated case-insensitively. |
| 3 | Uncertainty threshold and pop-up timing when app is not active | ORG, RECEIVE (automated suggestions, later) | Model confidence below a set value triggers the pop-up. Show it on next app open, never in the background | Decided | Initial configurable confidence cutoff: 0.8. Suggestions below the cutoff or without a usable confidence score require confirmation; the score is not a guarantee of accuracy. Show the pop-up while the app is active, otherwise on next app open, never in the background. Offer Confirm, Tag manually, and Tag later. Deferral preserves the saved item with unresolved tagging. Automation never overwrites manual or user-confirmed tags. |
| 4 | Handling personal info inside AI output | PLAN, SHARE | Itinerary is private by default. Sharing it re-checks personal data against the audience | Decided | Itineraries are private by default. Track which personal records contributed to each itinerary. Planning permission does not grant sharing permission. Before sharing, require explicit authorization for the contributing personal data and intended audience; if authorization is missing or uncertain, block sharing that itinerary. |
| 5 | Trip requirement fields and itinerary structure (after base MVP) | PLAN (after base MVP only) | Fields: destination, dates, travelers, budget, interests. Itinerary is a list of days, each with timed stops | Open | |
| 6 | Sharing audiences, resharing, permission changes | SHARE, LIST | Share with named users only. No resharing. Revoking stops future access, not copies already delivered | Open | |
| 7 | Include sharing automations? Exact rules | SHARE | Out of scope for v1 | Open | |
| 8 | Storage location, sync, conflict, retention, deletion rules | CAP, PERSONAL | Local SQLite; sync policy to be decided | Partially decided | Local SQLite through expo-sqlite approved for app data on 2026-12-12. Initial versions run locally without backend or sync. Web review uses SQLite in browser storage. Confirmed local link deletion is now approved: remove the selected link and its tag/folder associations transactionally, preserving other records, folders, notes, and consent. Sync, conflicts, broader retention/deletion, backup, and recovery policies remain Open. |
| 9 | AI, auth, storage and maps providers | Core auth/storage; MAP/SHARE as scoped; extraction/AI later | Supabase Google auth and private PostgreSQL library | Partially decided | 2026-12-13: Supabase Auth with Google and owner-private cloud library tables are approved. Client, migration and tests are prepared; deployment and live sign-in await project/MCP access and Google provider configuration. Preview metadata may use a permissioned Supabase Edge Function with local caching. AI providers, sync/account linking, public sharing and external maps remain Open. |
| 10 | Desktop operating systems and limits (post-MVP Phase 2) | PLATFORM (Phase 2 only) | Tauri wrapper of the web build on macOS and Windows | Open | |
| 11 | Manual organization before enrichment and automation | CAP, ORG, RECEIVE, LIST, PERSONAL | Manual tagging/categorization and application structure/UI first | Decided | The first MVP accepts shared links and supports manual categories, free-form tags, lists, and related notes/memories. Save locally before organization; links may remain uncategorized until the user returns to them. Metadata/detail extraction, tool integrations, automatic organization, and AI are deferred until the base structure and UI are complete. Manual tags are confirmed directly; confidence scoring and uncertain-suggestion pop-ups apply only when automated suggestions are later introduced. Tool choices remain open for the user's ideas. |
| 12 | First-MVP visual direction | UI and presentation | Dark charcoal UI with floating navigation | Decided | Updated 2026-12-12: use a dark UI and a floating pill with Home, Plan, Map, Community, Profile from the beginning. Follow-up expands UI review to a basic local chat, an offline globe, an empty Community tile feed, and a private local profile. Use Bitcount Grid Double for page headings and Bitcount Grid Single elsewhere, compact top spacing, and the Home toolbar above the floating pill. AI planning, online maps, posting, and account/sharing services remain unimplemented. See docs/design-system.md. |

## Decision applicability

- 2026-12-13 clarification supersedes earlier notification and plan-placeholder presentation: bells belong at the top right on Home/Plan/Map/Community only. Profile, Chats, and Settings have none. Explicitly labelled local sample plans/history are approved for UI verification; they do not enter SQLite or represent AI output. Gemini is a candidate for later testing, not an implemented or selected AI service.
- 2026-12-13 folder deletion clarification: default removal keeps saved items. An unchecked-by-default option may explicitly authorize permanently deleting the folder's linked saved links and private notes, including their memberships in other folders. Show scope and irreversible consequences before confirmation; use one transaction and preserve unrelated records and consent. This expands the authorized local portion of decision 8 without deciding sync or remote deletion.
- Preview fetching remains on hold while UI/base features are completed. Future previews should fetch once and cache eligible metadata/media locally rather than consume provider credits on every app open. A Supabase Edge Function with ordinary Open Graph retrieval is a candidate alternative; provider, security, permission, and cache-retention details remain pending.

- 2026-12-13: requested folder editing/deletion is approved local library scope. SQLite version 3 adds icons; rename and confirmed folder-only deletion preserve saved links, private notes, other folders, and consent. Broader sync/retention remains open under decision 8.
- 2026-12-13: Settings, empty notifications, local avatars/filter icons, full-page globe/floating controls, and plan/history presentation are authorized UI changes. Real previews require selecting/configuring a processing service under decision 9; Supabase Auth and Supadata are researched recommendations, not adopted providers. Durable chats/manual-plan creation and fields await clarification; plan UI has no seeded or persisted plan data. See `../DEVLOG.md`.

- 2026-12-12 account UI request: Chat/Explore and the Home drawer are approved UI work. A replayable onboarding preview demonstrates the logo, name/app/age questions and future Google step without storing answers or connecting auth. Required fields, age purpose/eligibility, first-run gating and retention need confirmation. Private/open requires defining public fields/content/audiences under decisions 6 and 9; the lock currently opens guidelines without publication. See `../DEVLOG.md`.

- Decision 5 remains Open for later AI trip planning and is not a base-MVP blocker.
- Decision 9 must be resolved only for services used in the base MVP. Metadata extraction, tool integration, and AI provider selection are deferred under decision 11; none blocks manual capture and organization.
- Sharing and map requirements have not been removed by the trip-planning deferral. Their first-release scope remains subject to the relevant decisions; this clarification does not approve the remaining proposed defaults.

## First-MVP scope and later integrations

- First: receive/save links, manually categorize/tag them, organize lists and related personal content, and build the application structure and UI. Saving must work without fetching destination details.
- Later: gather metadata/details and introduce user-selected tools, automatic organization, and AI. Decision 3 remains approved for future automated suggestions, not a required pop-up for manual entry.
- Sharing to the app means receiving a link; it does not itself require implementing outbound sharing or a social network. Decisions 6 and 7 govern outbound sharing when included.
- Storage/synchronization and any services actually used remain Open until explicitly resolved. No remaining proposed defaults are approved by this scope clarification.

## Also needed before release
- Performance targets, supported content sizes and delivery phases (spec: required before reliable estimates).
- Privacy obligations and provider data handling once deployment regions and providers are chosen.
- Retention, deletion and consent-withdrawal rules.

## Initial implementation choices (2026-12-12)

- SDK-compatible `expo-sqlite` and `expo-sharing` implement local storage and Android single `text/plain` share receipt. Xcode / iOS Share Extension hooks (`withXcodeProject`, `expo-sharing.ios`, `group.com.sahej.app`) were removed on 2026-12-14 while iPhone / IPA work is deferred.
- Expo Router is retained from the scaffold. A local device-owner record identifies local consent and saved links; it does not select an authentication provider.
- Application identifier `com.sahej.app` is a development default, not a registered store identity.

## Follow-up library and page scope (2026-12-12)

- User-requested custom folders are flat private collections and can hold saved links across categories and standalone private notes. Folders replace the former Unresolved top tab; Saved now contains Unresolved as a filter. All includes links and notes.
- Confirmed local link deletion is authorized by the requested Delete option. Cancel does not mutate anything; database failure rolls back source, tag, and folder changes. This does not decide sync tombstones or remote deletion.
- The Create note toolbar action stores private notes with a separate local-capture note scope; manual-link consent does not grant note capture or sharing.
- The Profile editor stores only local display name and username. These are not credentials or a selected auth provider. Plan uses the configured name or “there”; messages are session-only and explicitly report that no AI plan was generated.
- Half preview currently means a half-height sheet of saved details, with no web-page or image fetch. The optional clarification was unanswered; this is the stated offline implementation assumption.
- Globe uses locally bundled Natural Earth land outlines. The latest request approves smooth drag/animated rotation, wheel/pinch and button zoom, and one-shot foreground device location. Locate me requests an independent local device-location capture scope plus platform permission. Coordinates stay only in Map screen memory and clear when leaving it. No background tracking, geocoding, remote tiles, saved-place coordinates, or directions are selected.
- The static category catalog in `features/capture/categories.ts` ships locally and does not rely on any external server or account data.

## Typography and map controls follow-up (2026-12-12)

- Bitcount Grid Double is used only for page headings; Bitcount Grid Single is used for section headings, cards, controls, body/input, metadata, and navigation. Both are bundled locally.
- Open buttons remain icon-only with accessible labels. Link editing always exposes searchable folder selection and inline creation, even with no existing folders. Newly created folders persist independently; membership is committed by Save details.
- Profile category tiles derive from current library records and update after saves, category changes, and deletion. The world count includes the full place-category group and recognized legacy labels.
- Device location is an explicit requested platform capability, not selection of a map/geocoding service. Expo Location handles native foreground requests; the browser uses one Geolocation API request on localhost/HTTPS. Only foreground permission is declared; background/Always/motion permissions are disabled.
- Saved-place search currently matches local classified place links by title, URL, category, tags, and folder. All current records remain Location not set because no saved-coordinate model/provider is approved. Device GPS must never resolve saved links implicitly. The user's question about mapping is answered with a proposal for separate confirmed place records; service selection and worldwide search remain open.
- Rich card previews are a recommendation only: permissioned background Open Graph metadata/image retrieval for eligible public pages, provider-appropriate cache policy, and source-specific official embeds. Existing capture/render/preview code performs no destination fetch. Instagram oEmbed is for front-end display of eligible public posts; it is not selected as an extraction/AI data source.

## Google auth, private schema and preview/platform follow-up (2026-12-13)

- Google/Supabase auth and a private schema mirroring persisted library entities are authorized. No automatic upload/sync or reassignment of existing local data is implied by sign-in; account linking/conflicts remain decision 8 work. No project credentials or Supabase MCP are available in this session, so live configuration/deployment is pending.
- Online preview metadata is now authorized as an optional, separately consented operation after local capture. Cache eligible metadata/image bytes locally; rendering/opening the app does not refetch. No Supadata integration or AI auto-tagging is selected. Initial endpoints support public Spotify/YouTube/Vimeo/SoundCloud and a trusted HTML-host allowlist; unsupported sources keep clearly identified local artwork.
- Platform identification and search filters are derived offline from exact URL hosts, including Spotify and known short domains; they do not fetch a destination or silently change manual tags.
- Upcoming cards use two compact columns and local globe artwork, with the greeting before them. Samples remain labelled and session-only.
- Community reviews/ratings/photos are a future product proposal only. Audience, public fields, moderation, photos, and deletion rules must be decided before public tables, storage or posting policies are implemented.

## Responsive device tools follow-up (2026-12-13)

- The user approves responsive/rotating layouts, outside-popup back actions, matching private-note previews, category fallback artwork, and cross-checking native single-link receipt with a prefilled capture field. Keep local capture first and preserve discard/consent protections.
- The local portion of decision 8 now includes user-initiated saved-link exports as JSON, CSV, HTML bookmarks and a sanitized link-only SQLite database. Include link organization; exclude private notes, account details, consent and cached media. Full backup, restore/import and sync remain open.
- A local profile-photo picker is authorized; resize/crop and store a JPEG only in SQLite v5 and consistently show it in app avatars. This does not authorize general photo capture/uploads, community media or public/cloud profile publication.

## Plan chat and duplicate receipt follow-up (2026-12-13)

- The user requests upcoming tiles above the greeting; sample/AI disclosure moves to each opened plan detail pop-up. Sending the first message hides the tiles; Upcoming plans opens a separate page and Back preserves the current session. New chat discards the current in-memory conversation/draft and restores the greeting. This does not resolve plan schemas, durable chat history or AI generation.
- Local capture now warns and blocks an already-saved URL, offering existing details or a different link. Shared receipt checks early, and saving checks again transactionally. Compare syntactically normalized URLs; preserve meaningful query/path/fragment differences. No automatic record merging, deletion or remote fetching.

## Compact navigation and local avatar follow-up (2026-12-13)

- User approves a shorter floating navigation pill, Social label, paired responsive tiles, renamed/styled Settings actions and a local profile picture menu. Explicit removal and emoji/background avatars expand only the local profile portion of decision 8. They do not authorize media upload, public profiles or Social posting.
- User requests a locally built Android APK via Android Studio CLI tooling. Use installed JDK/SDK and a standalone development-signed test build; production signing/store publication remain outside scope.
