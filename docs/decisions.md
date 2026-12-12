# Decisions Log

Open product and technical decisions from `product-spec.md`. Agents must not implement behavior that depends on an **Open** decision. Ask the user first. When a decision is made, fill in "Decision", set Status to **Decided**, and update AGENTS.md.

"Proposed default" is a suggestion to react to, not a decision.

## Confirmed delivery scope

- **Decided:** The MVP targets Android and iOS first, using React Native + Expo + TypeScript (strict).
- **Decided:** The first MVP prioritizes capturing, organizing, and structuring saved links and related content, including categories, tags, lists, and personal notes/memories. AI trip generation and planning are deferred until the base application is complete.
- Trip-only decisions do not block the base MVP. Decision 4 remains approved for the future planning feature; it does not require building itinerary storage or sharing logic now. Decision 11 now confirms manual organization first; metadata extraction, tools, and AI-assisted organization are later work.
- **Decided:** Web and Desktop are deferred to post-MVP Phase 2. Decision 10 remains Open for that later milestone and does not block mobile MVP planning.
- **Decided:** Mineral Index is the current first-MVP visual baseline (decision 12); see [the active design system](design-system.md).
- No application code is to be created during this decision walkthrough. After the relevant decisions are resolved, use the writing-plans skill to produce a phased MVP plan: Phase 0 is the minimal runnable skeleton only, followed by one vertical feature slice per phase.

## Product and technical decisions

| # | Decision | Blocks | Proposed default | Status | Decision |
|---|---|---|---|---|---|
| 1 | Meaning and granularity of offline vs online permissions | CAP, RECEIVE | One permission record per operation: offline capture, online capture, online processing, AI processing, sharing | Decided | Five independent operations: offline capture, online capture, online processing, AI processing, and sharing. Each record contains user, operation, scope, and grant state. Granting one never grants another; denial blocks only that operation. Locally saving a shared URL does not authorize fetching its destination or sending it to AI. |
| 2 | Categories vs tags, and supported capture formats | ORG, CAP | Start with links only. One category per item plus free tags | Decided | MVP capture accepts links only; image, screenshot, and file uploads are deferred. Personal notes and memories remain in scope. One category per classified item plus multiple free-form tags; classification may remain unresolved while pending. Lists are separate collections and may contain items across categories. Place, Book, Movie, and Article are illustrative categories, not a finalized category catalog. |
| 3 | Uncertainty threshold and pop-up timing when app is not active | ORG, RECEIVE (automated suggestions, later) | Model confidence below a set value triggers the pop-up. Show it on next app open, never in the background | Decided | Initial configurable confidence cutoff: 0.8. Suggestions below the cutoff or without a usable confidence score require confirmation; the score is not a guarantee of accuracy. Show the pop-up while the app is active, otherwise on next app open, never in the background. Offer Confirm, Tag manually, and Tag later. Deferral preserves the saved item with unresolved tagging. Automation never overwrites manual or user-confirmed tags. |
| 4 | Handling personal info inside AI output | PLAN, SHARE | Itinerary is private by default. Sharing it re-checks personal data against the audience | Decided | Itineraries are private by default. Track which personal records contributed to each itinerary. Planning permission does not grant sharing permission. Before sharing, require explicit authorization for the contributing personal data and intended audience; if authorization is missing or uncertain, block sharing that itinerary. |
| 5 | Trip requirement fields and itinerary structure (after base MVP) | PLAN (after base MVP only) | Fields: destination, dates, travelers, budget, interests. Itinerary is a list of days, each with timed stops | Open | |
| 6 | Sharing audiences, resharing, permission changes | SHARE, LIST | Share with named users only. No resharing. Revoking stops future access, not copies already delivered | Open | |
| 7 | Include sharing automations? Exact rules | SHARE | Out of scope for v1 | Open | |
| 8 | Storage location, sync, conflict, retention, deletion rules | CAP, PERSONAL | Local SQLite first, sync to Supabase. Last-write-wins except confirmed tags, which are never overwritten | Open | |
| 9 | AI, auth, storage and maps providers | Core auth/storage; MAP/SHARE as scoped; extraction/AI later | Claude API via Edge Functions, Supabase Auth and Storage, maps provider to be chosen | Open | |
| 10 | Desktop operating systems and limits (post-MVP Phase 2) | PLATFORM (Phase 2 only) | Tauri wrapper of the web build on macOS and Windows | Open | |
| 11 | Manual organization before enrichment and automation | CAP, ORG, RECEIVE, LIST, PERSONAL | Manual tagging/categorization and application structure/UI first | Decided | The first MVP accepts shared links and supports manual categories, free-form tags, lists, and related notes/memories. Save locally before organization; links may remain uncategorized until the user returns to them. Metadata/detail extraction, tool integrations, automatic organization, and AI are deferred until the base structure and UI are complete. Manual tags are confirmed directly; confidence scoring and uncertain-suggestion pop-ups apply only when automated suggestions are later introduced. Tool choices remain open for the user's ideas. |
| 12 | First-MVP visual direction | UI and presentation | Mineral Index | Decided | Adopt Direction A: Mineral Index for the manual-first MVP. Use docs/design-system.md for current tokens, typography, navigation, triage, views, and component rules. This choice does not approve dependencies or resolve other Open decisions. |

## Decision applicability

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
