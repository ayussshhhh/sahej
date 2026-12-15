# Overview

**Product:** Personal knowledge management and shared planning application  
**Status:** Draft for approval  
**Source:** The user's application description and PRD instructions, with previously stated platform and offline constraints retained.

The first MVP helps people capture information, organize and structure saved links and related content, and recall it later. AI-generated trip planning with friends and family will be added after the base application is complete. Shared chat sessions and simultaneous itinerary editing are not specified. It supports personal notes, memories, and other personalized data while keeping capture, AI processing, and sharing permissions distinct.

The active MVP targets **Android** (with Web as the current review surface) using React Native + Expo + TypeScript (strict); iOS / IPA packaging is deferred for a separate restart after Android and open-source delivery stabilize. Its priority is the base link-organization application; AI trip planning is deferred and is not a first-MVP release gate. Desktop delivery is deferred to post-MVP Phase 2. The dark UI and five-option floating navigation are the adopted visual direction (decision 12, updated 2026-12-12); use [the design system](design-system.md) for its current rules. Other technology choices remain subject to the decisions log. Unresolved product decisions are identified explicitly; they must be resolved before implementing the affected behavior.

## Initial implementation clarification (2026-12-12)

The user approved SQLite for app data, a floating pill with Home, Plan, Map, Community, and Profile, and initially black/boilerplate content for the four new pages. The follow-up adds a basic session-only Plan chat, offline globe, empty Community feed, and a private local Profile layout. These are presentation scaffolds; AI, online map services, posting, and account/sharing services remain deferred. Web is the current UI and local-capture review surface, and Android is the active native mobile build target (with local APK verification); iOS / IPA packaging and Xcode share-extension configuration are deferred. See the updated design system and decision log.

# Vision and Target Users

- People whose saved links, articles, and other assets are scattered across different locations.
- People who want to organize and recall saved information.
- Friends and family who want to share lists of places, books, or movies and plan trips together.
- People who want personal notes and memories alongside saved information, with explicit control over disclosure.

**Product outcomes:**

- Content can be saved despite loss of connectivity.
- Saved content becomes categorized information that users can find and use.
- Manual categories and tags can be saved and revisited. When automated suggestions are introduced later, uncertain tagging remains visible and correctable.
- After the base MVP: AI can turn user requirements and authorized content into an itinerary.
- Sharing never includes personalized data beyond the user's explicit authorization.

# Scope and Constraints

**First-MVP priority (decision 11):** Receive/save shared links, manually categorize and tag them, organize lists and related notes/memories, and build the application structure and UI. Metadata/detail extraction, tool integrations, automatic organization, and AI follow after the base structure and UI are complete. Saving and manual organization work without fetching a link's destination.

**Required scope:**

- Separate permission handling for offline and online capture.
- Manual category/tag organization. User-entered tags are confirmed directly; links can remain uncategorized for later organization. AI-assisted suggestions and their confirmation pop-up are deferred.
- Storage of personal notes, memories, and other personalized data.
- Controlled sharing with explicit content and recipient boundaries.
- Saving and categorizing received shared links.
- MVP capture accepts links only; image, screenshot, and file uploads are deferred. Personal notes and memories remain in scope.
- Organization uses one category per classified item and multiple free-form tags. Pending classification may remain unresolved. Lists are separate collections and may span categories.
- MVP platform coverage: Android first (plus Web review), using React Native + Expo + TypeScript (strict). iOS / IPA packaging is deferred.
- Post-MVP Phase 2: iOS / IPA and Desktop. Their delivery and platform-specific acceptance checks do not block the Android MVP. The implementation plan will separately number Phase 0 and subsequent mobile feature slices.
- Previously stated place behavior: saved places on a map, with directions available from a selected location.

**Deferred until after the base MVP:**

- AI trip planning: planning chat, trip requirement collection, itinerary generation, and itinerary-specific storage and sharing behavior.
- Previously approved itinerary privacy controls remain requirements for that later feature; they do not require itinerary code or schemas in the base MVP.
- Metadata/detail extraction, tool integrations, automatic categorization/tagging, and AI-assisted organization are deferred under decision 11. Integration choices remain open for the user's tool ideas.
- Earlier sharing and map requirements remain in the wider product scope, subject to their decisions; accepting a link shared to the app does not itself require outbound sharing.

**Conditional scope:**

- Instagram-style sharing policies are a possible policy model, not a required implementation or a claim of compliance with Instagram.
- If sharing automations are defined, they must operate within explicitly authorized boundaries.

**Scope limits:**

- The mobile framework and language are decided: React Native + Expo + TypeScript (strict). Desktop operating systems and implementation, synchronization, AI, authentication, storage, and mapping details remain subject to the decisions log; proposed defaults are not approvals.
- No additional social behavior is implied by the phrase “Instagram-style.”
- The adopted visual baseline, screen patterns, and component rules are defined in [the current design system](design-system.md). Additional content integrations and a configurable automation builder are not specified.

# Features and User Stories

| ID | Feature | User story | Required behavior |
| --- | --- | --- | --- |
| CAP | Offline and online capture | As a user, I want to save links with control over local and online access. | First MVP: preserve authorized shared links locally without fetching destination details. Separate online-processing behavior is added later. |
| ORG | Categories and tagging | As a user, I want to organize saved links. | First MVP: manually set one category and multiple free-form tags; links may remain uncategorized. Later automated suggestions use the approved uncertain-tag confirmation flow. |
| LIST | Personal and shared lists | As a user, I want lists of places to visit, books to read, and movies to watch. | Support creating lists and associating saved content with them; sharing follows the explicit boundary rules. |
| PLAN (after base MVP) | AI trip planning | As a user, I want to describe a trip and receive an itinerary. | Provide chat, accept trip requirements, and generate an itinerary using only authorized inputs. |
| PERSONAL | Notes and memories | As a user, I want to retain personal context without automatically sharing it. | Store notes, memories, and personalized data; keep their disclosure within explicit sharing boundaries. |
| SHARE | Controlled sharing | As a user, I want to share selected content with intended people. | Enforce authorized content and audience boundaries for both direct sharing and any defined automation. |
| RECEIVE | Shared-link receipt | As a user, I want a link shared to the app saved and organized. | Save the authorized link locally and allow manual categorization/tagging now or later. Receiving a link does not imply fetching its destination, uploading it, or sharing it with others. |
| MAP | Saved places | As a user, I want to see saved places geographically and get directions. | Display saved places with resolved locations on a map and provide access to directions for a selected place. |

# User Workflows

## Capture and organization (first MVP)

1. The user shares a link to the app.
2. Check the applicable local capture permission; request it if missing. Denial prevents that operation.
3. Save the authorized link locally before organization, without fetching its destination or calling an extraction/AI service.
4. Let the user manually choose one category and multiple free-form tags, and organize the item into lists with related notes/memories.
5. Manual tags are confirmed directly. If the user chooses to organize later, preserve the saved link with unresolved classification.
6. The user can reopen the app and revisit or change the manual organization without recapturing the source.

```mermaid
flowchart TD
    A["Link shared to the app"] --> B{"Local capture permission granted?"}
    B -- No --> C["Request permission"]
    C --> D{"Granted?"}
    D -- No --> E["Stop the unauthorized operation"]
    D -- Yes --> F["Save link locally"]
    B -- Yes --> F
    F --> G{"Organize now?"}
    G -- Yes --> H["Manually choose category and tags"]
    H --> I["Persist user choices; manual tags confirmed"]
    G -- Later --> J["Keep saved link with unresolved classification"]
    J --> K["Revisit saved link"]
    K --> H
```

## Enrichment and automatic organization (later)

- After the base structure and UI are complete, gather metadata/details and integrate selected tools or AI to help organize links.
- The user's integration ideas must inform tool selection; no provider or automatic organization method is selected here.
- Once online processing is implemented, resume authorized work when connectivity and permissions permit without requiring recapture.
- Decision 3 applies to automated suggestions only: an initial configurable cutoff of 0.8, with scores below it or unusable scores requiring confirmation. Show Confirm / Tag manually / Tag later while active, otherwise on next app open, never in the background.
- A raw saved link without an automated suggestion does not trigger that pop-up. Automation never overwrites manual or user-confirmed tags.

## AI trip planning (deferred until after the base MVP)

1. The user opens the trip-planning chat and supplies requirements.
2. The application determines which saved content and personalized data are authorized for this planning request.
3. Check the authorization required by the selected AI execution method. If it uses an external service, also require permission to transmit the selected inputs and available connectivity.
4. Process only authorized requirements and content.
5. Generate and present an itinerary in the planning flow.
6. Itineraries are private by default. Track the personal records that contributed to each generated itinerary. Before sharing, check explicit authorization for the contributing personal data and the intended audience; missing or uncertain authorization blocks sharing that itinerary. Planning permission never grants sharing permission.

```mermaid
flowchart LR
    A["Planning chat"] --> B["User trip requirements"]
    B --> C["Check AI processing and content authorization"]
    C --> D{"Inputs authorized?"}
    D -- Yes --> H{"Selected AI execution method available?"}
    H -- Yes --> E["Generate itinerary"]
    E --> F["Present itinerary"]
    D -- No --> G["Explain unmet requirement; do not process unauthorized inputs"]
    H -- No --> I["Explain unavailability; preserve saved content"]
```

No particular chat layout, requirement form, itinerary format, AI model, or local versus external execution method is prescribed.

## Lists

- A user creates a list of places, books, movies, or other previously described saved information and adds saved items to it.
- The list organizes references to saved content; category/tag decisions remain part of the organization workflow.
- When the user shares a list, the sharing workflow evaluates its content, personalized data, and audience boundaries.

## Personal data and sharing

1. The user adds notes, memories, or other personalized data to their saved information.
2. For direct sharing, the user specifies the intended content and audience.
3. For a defined automation, the application checks its authorized content scope and audience before acting.
4. Evaluate personalized data separately from the saved item or list containing it, including personal information incorporated into a generated itinerary.
5. Share only the permitted content. Authorization to use personal information for planning does not authorize disclosing it in an itinerary. Generated itineraries are private by default and track contributing personal records. If explicit authorization for those data and the intended audience is missing or uncertain, block sharing that itinerary.
6. A recipient capturing a shared link enters the capture and tagging workflow above.

```mermaid
flowchart TD
    A["Direct share or defined automation"] --> B["Identify content and audience"]
    B --> C{"Explicit authorization covers both?"}
    C -- No --> D["Do not disclose unauthorized content"]
    C -- Yes --> E["Check included notes, memories, and personalized data"]
    E --> F["Enforce each applicable boundary"]
    F --> G["Share permitted content with authorized audience"]
```

# Data Models and Handling

The following are logical records needed to express the requirements, not a prescribed database schema. Trip-plan records belong to the deferred planning feature; do not create them merely to complete the base application.

| Record | Required information | Purpose and boundary |
| --- | --- | --- |
| User identity | User identifier | Associates ownership and sharing authorization with the correct user. |
| Saved content | Identifier, owner, original link, category association, tag associations, processing state | MVP capture stores links, including links to articles, places, books, and movies. Image, screenshot, and file uploads are deferred. Preserve the source independently of extraction success. |
| Category/tag association | Content reference, one category when classified, multiple free-form tags, uncertainty or confirmation state | Category describes the item type; tags provide flexible labels. Pending classification may remain unresolved. Lists group items independently of category. The curated category dropdown is now approved in `features/capture/categories.ts`. Preserve existing custom categories and keep folders independent of category. |
| List | Identifier, owner, associated content | Groups saved content for personal use or controlled sharing. |
| Personalized data | Identifier, owner, associated content where applicable, note/memory/other data, sharing boundary | Prevents association with an item from implicitly authorizing disclosure. |
| Trip plan | Owner, chat requirements, authorized input references, contributing personal record references, generated itinerary, private-by-default visibility | Track the relationship between personal inputs and generated output. Sharing requires explicit authorization for contributing personal data and the intended audience. |
| Permission decision | User, operation, resource or source scope, grant state | Distinguishes offline capture, online capture/processing, AI processing, and sharing authorization. |
| Sharing authorization | Authorizing user, content scope, personalized-data scope, audience | Expresses the required disclosure boundaries. |
| Defined automation, if used | Authorizing user, defined action or condition, content scope, audience | Limits automated sharing to its granted scope. |

**Data-handling requirements:**

- Persist an authorized offline save independently of later metadata or AI success.
- Keep a received link saved when its classification is deferred.
- Automation never overwrites user-confirmed or manually supplied tags. Deferring an uncertain suggestion preserves the saved item with unresolved tagging.
- Do not treat permission to capture locally as authorization to upload content.
- Do not treat permission to process with AI as authorization to share with other users.
- Do not include notes or memories in shared payloads merely because their parent item or list is shared. Apply the same rule to personal information incorporated into AI-generated output.
- Retention periods, storage quotas, deletion behavior, synchronization conflict rules, and recovery policies are not specified and remain implementation prerequisites.

# Permission Matrix and Sharing Policy

These are product authorization scopes. Platform-specific permission prompts should be used only where the operating system requires them; this PRD does not assume a universal internet permission dialog.

**Decided permission model (decision 1):** Maintain independent permission operations for offline capture, online capture, online processing, AI processing, and sharing. Each permission record contains user, operation, scope, and grant state. Granting one operation never grants another; denial blocks only that operation. Saving a shared URL locally does not authorize fetching its destination or sending it to AI.

| Operation | Required authorization | If absent or denied |
| --- | --- | --- |
| Capture local/offline content | Permission for the selected local source and capture operation; applicable OS permission | Do not read or save from the unauthorized source. |
| Capture online content | Separate online capture authorization for the relevant source or operation | Do not retrieve that content. |
| Process a locally saved link online | Authorization to send the link or content for online processing | Retain the local save; defer prohibited processing. |
| Process content with AI | Authorization covering AI processing and the selected inputs; transmission authorization if using an external service | Do not transmit unauthorized inputs. |
| Read personal notes or memories for planning | Authorization to use those personalized records for that planning purpose | Exclude them from the AI input. |
| Share an item, list, or itinerary | Authorization covering the content, any incorporated personal information, and intended audience | Do not disclose content outside the grant. |
| Share notes, memories, or other personalized data | Explicit authorization covering those data and the audience | Exclude unauthorized personalized data from the shared payload. |
| Execute a defined sharing automation | Applicable automation authorization plus current content/audience permissions | Do not perform actions beyond the authorization. |
| Capture a received shared link | Applicable recipient capture permission; sender must have authorized the shared payload | Do not bypass recipient permissions or sender boundaries. |

**Policy requirements:**

- Sharing controls are mandatory regardless of whether an Instagram-style model is adopted.
- Following someone or receiving a link does not itself authorize access to their private information.
- “Instagram-style” is not a complete permission schema. Audience rules, resharing, automation behavior, and changes to existing access must be defined before implementation.
- No integration with Instagram or use of Instagram APIs is required by this PRD.

# Technical Requirements and Dependencies

| Area | Required capability | Selection status |
| --- | --- | --- |
| Clients | MVP: Android (with Web review). iOS / IPA and Desktop: deferred. | React Native + Expo + TypeScript (strict) decided for the Android MVP; iOS / IPA and Desktop implementation are deferred. |
| Capture integration | Receive and capture links through supported platform mechanisms; no image, screenshot, or file uploads in the MVP | Links-only scope decided; per-platform integration details remain to be planned. |
| Local storage | Durable storage of authorized offline captures and unresolved tags | SQLite via expo-sqlite approved for initial local versions; sync, retention, deletion, backup, and recovery remain unresolved. |
| Connectivity handling | Manual capture and organization work offline; resume permitted deferred processing once processing is introduced later | Enrichment scheduling and retry mechanisms are deferred; they do not gate the manual-first MVP. |
| Organization/extraction | First MVP: manual categories and tags. Later: extract metadata and introduce tool-assisted or AI suggestions | Manual-first delivery decided. Future automated suggestions use the approved configurable cutoff of 0.8 and confirmation timing; extraction/tool providers remain open. |
| AI service | After the base MVP: AI-assisted organization and trip planning, using authorized inputs | All AI integrations are deferred under decision 11; provider, model, execution location, and limits remain unresolved. |
| Identity/authentication | Establish ownership and enforce authenticated access to shared resources | Provider and account flow unresolved. |
| Online storage and access | Support the online content and sharing required by the product, with enforced authorization | Backend and storage services unresolved. |
| Maps/directions | Resolve available place locations, render saved places, and provide directions access | Provider and integration method unresolved. |

**Operational requirements:**

- Capture success must not depend on completing AI processing.
- Processing failures must preserve the saved source and unresolved work.
- If AI planning is unavailable, communicate that no itinerary was generated; do not present an incomplete operation as successful.
- Enforce sharing permissions where data is retrieved or transmitted, not solely through hidden interface controls.
- Cross-platform functionality must respect each platform's source-access and execution restrictions.
- Performance targets, service budgets, supported content sizes, and delivery phases require decisions before engineering estimates can be reliable.

# Security, Privacy, and Compliance

- Protect stored personal content and content transmitted to storage, AI, or sharing services.
- Restrict access according to ownership and explicit sharing authorization.
- Keep local capture consent, online processing consent, AI input authorization, and recipient access distinct.
- Send external processing services only content within the user's authorized scope.
- Apply the same boundaries to automated and manually initiated sharing.
- Ensure authorization failures do not disclose private content through payloads or planning results.
- Define how permission changes affect pending operations and existing access before release.
- Confirm applicable privacy obligations, service-provider data handling, and third-party terms once deployment regions and providers are selected. This document does not claim legal or platform-policy compliance.
- Define retention, deletion, consent withdrawal, and handling of already delivered copies before release; technical revocation of a recipient's external copy must not be assumed.

# Acceptance Criteria

The first MVP is manual-first. PLAN, automatic enrichment/deferred-processing, and automated uncertain-tag pop-up criteria apply when those later features are introduced; they do not gate the base application. Manual input never triggers a confidence pop-up. Approved privacy and permission rules remain binding for each feature when it is built.

| Feature | Acceptance criteria |
| --- | --- |
| CAP: Capture formats | MVP capture accepts links. Image, screenshot, and file uploads are deferred; personal notes and memories remain available through their own storage flow. |
| CAP: Offline capture | Given the required local permission and no connectivity, capturing a link saves it locally. It remains available after reopening the application. No unapproved online request occurs. |
| CAP: Permission separation | Granting offline capture does not grant online capture, processing, AI use, or sharing. Denying a source permission prevents access to that source. |
| CAP: Deferred processing (later enrichment) | When connectivity returns and online processing is authorized, a deferred link is processed without requiring the user to save it again. A failure does not remove the saved link. |
| ORG: Classification | Users can manually set one category and multiple free-form tags on a saved link and retrieve those choices later. Manual tags are confirmed directly. A link remains saved if organization is deferred; lists can contain items across categories. Manual input does not require confidence scoring, extraction, or AI. |
| ORG: Uncertain-tag pop-up (later automated suggestions) | With the initial cutoff of 0.8, a suggestion scoring below 0.8 or lacking a usable confidence score requires confirmation. Show the pop-up while the app is active; if inactive, show it on next app open, never in the background. Offer Confirm, Tag manually, and Tag later. Confirming stores the suggestion; manual tagging stores the user's choice; deferring retains the saved item with unresolved tagging. Automation never overwrites manual or user-confirmed tags. |
| ORG: Later tagging | A user can save a link before choosing a category or tags, then return and organize it manually without recapturing the source. |
| RECEIVE: Shared link | An authorized link shared to the app is saved locally and remains available after reopening, including offline. The user can categorize/tag it manually now or later. Saving does not fetch destination metadata or send the link to an extraction/AI service. |
| LIST: Organization and sharing | A user can create lists of places, books, and movies and add saved items to them. Sharing a list enforces the same item, personalized-data, and audience boundaries as other sharing. |
| PLAN: Requirements and itinerary | The user can enter trip requirements through chat and receive an itinerary generated from those requirements and permitted content. |
| PLAN: Itinerary sharing privacy | A generated itinerary is private by default and records contributing personal sources. Sharing checks explicit authorization for their personal data and the intended audience. Missing or uncertain authorization blocks sharing the itinerary; authorization to generate it does not grant permission to share it. |
| PLAN: Input privacy | A planning request excludes any saved content, notes, or memories not authorized for that purpose. Missing AI-processing authorization prevents transmission. |
| PERSONAL: Storage | A user can save personal notes, memories, and personalized data and retrieve them later. Sharing their associated item does not expose those data without explicit authorization. |
| SHARE: Boundaries | For a share with specified content and audience, recipients receive only authorized content, including any personal information incorporated into a generated itinerary. Other users cannot retrieve it through the application's protected access paths. |
| SHARE: Automations | If an automation is defined, its execution is checked against its authorized action, content, personalized data, and audience. Missing authorization prevents the unauthorized disclosure. |
| SHARE: Optional policy model | Required sharing controls function without adopting Instagram-style policies. Any adopted policy model must explicitly map its rules to enforceable permissions. |
| MAP: Places and directions | A saved place with a resolved location appears on the map; selecting it provides directions access. Unresolved locations are not represented as confirmed coordinates. |
| PLATFORM: Coverage | For the MVP, the applicable capture, organization, personal-data, and sharing flows are validated on Android (plus Web review). Planning validation applies after the base MVP. iOS / IPA and Desktop validation are deferred and do not block Android MVP acceptance. |

# Decisions Required Before Implementation

| Decision | Why it matters |
| --- | --- |
| Trip requirement fields and itinerary structure (after base MVP) | Makes future itinerary generation testable; does not block the base organization application. |
| Sharing audiences, resharing, and permission changes | Defines access enforcement and prevents an undefined Instagram analogy from becoming an implementation assumption. |
| Whether sharing automations are included, and their exact rules | Determines conditional scope without implying an automation platform. |
| Storage location, synchronization, retention, and deletion rules | Determines offline durability, shared-data consistency, and privacy behavior. |
| AI, authentication, storage, and mapping providers | Resolve only the services included in the first MVP before their implementation. Metadata extraction, tool integrations, and all AI are deferred; their provider decisions do not block manual organization. |
| Desktop operating systems and platform-specific limitations (post-MVP Phase 2) | Defines the later platform delivery and verification matrix; does not block the Android MVP. |

# Requirements Verification

- Each feature above traces to the latest description or the previously stated platform, list, map, and offline constraints.
- Explicit sharing boundaries and personalized-data exclusions are required.
- Instagram-style policies remain optional; automations remain conditional on defined rules.
- The uncertain-tag workflow explicitly includes a pop-up, confirmation, manual correction, and deferral without losing the saved item.
- The Android MVP stack (with Web review) is explicitly decided as React Native + Expo + TypeScript (strict); iOS / IPA packaging is deferred. The dark UI and floating five-tab shell are approved; other proposed technology choices remain unapproved unless explicitly decided.
- This draft is ready for product and design review. Implementation of affected areas depends on resolving the decisions above; the document does not claim those decisions have already been made.

# Library follow-up acceptance (2026-12-12)

- ORG: Category is a searchable single-select dropdown populated from the curated Content/Places catalog (`features/capture/categories.ts`). Existing custom categories remain selectable. Comma-separated manual tags are trimmed, lowercased, deduplicated, and confirmed. Existing case variants migrate without losing source records or associations.
- CAP: The user can explicitly confirm deleting an accidentally saved local link. Cancellation does nothing; write failures roll back. Remove its link/tag/folder associations while preserving unrelated captures, folders, standalone notes, and consent records.
- LIST: Users can create named private folders, select saved links/notes for membership, and reopen those collections across categories. Reject blank and duplicate names and unavailable items without partially updating membership.
- PERSONAL: Create a private note from the Home toolbar, checking its independent local-capture scope. Notes persist across refresh, remain local, and are never supplied to chat or sharing automatically.
- PLATFORM/UI: Saved and Folders are Home's two top tabs. All, Unresolved, each category, and Notes show counts as filters. The Add link, Search, and Create note toolbar sits immediately above the floating five-option navigation pill. Reduce top content spacing and use locally bundled Bitcount Grid Double for page headings and Bitcount Grid Single elsewhere.
- PLATFORM/UI: Each link card has explicit Open, Edit, and half-height saved-details preview actions. Rendering, capture, and preview never fetch its destination. Instagram displays its friendly name and a small locally drawn mark.
- PLAN/UI: Greet the local display name with “hey {user_name}, so what are we planning for today?” Use “there” until a name is set. The composer holds only session UI messages and states that no plan is generated because AI is not connected.
- MAP/UI: Render a locally bundled globe with smooth rotation/zoom and explicit foreground Locate me. No remote tiles, saved-place pins, or directions are selected; provider and venue-resolution decisions remain open.
- SHARE/UI: Community uses an empty tile/feed layout with “No one has posted yet”; do not invent posts or perform sharing.
- PERSONAL/UI: Profile includes local editable identity, real saved/folder/note counts, Taste/Posts/Guides/Collections views, and a local category showcase. It does not select an auth provider, expose follower statistics, or publish personal data.

# Map controls and folder-editor follow-up (2026-12-12)

Latest 2026-12-13 clarification:
- PLATFORM/UI: notification controls move to the top right on Home/Plan/Map/Community and are absent on Profile, Settings and Chats.
- MAP: use spherical horizon clipping and correct polygon winding so hidden coastlines cannot fill visible ocean. Test known Pacific/Atlantic/Indian Ocean water, Arctic water, dateline views, and representative land; preserve offline rendering and GPS behavior. `d3-geo` is a small geometry utility, not an online map provider.
- LIST: folder-only deletion remains the default. An unchecked option explicitly includes linked saved links/private notes, with counts and warning that they disappear from other folders too. Delete included records and all their memberships/tag associations atomically. On failure, restore the folder, sources and memberships; preserve unrelated content and consent. Cancel never deletes and resets the option.
- PLAN/UI: labelled local samples are approved: two upcoming sample tiles, sample history, sample past plan, and detail/readonly item-preview flows. Dates are relative to the current local day. Do not seed SQLite, imply AI generation, send personal data, or allow editing sample records as saved items. Hide samples returns to the honest empty-data view. Real chat remains session-only.
- CAP: fetched rich previews are explicitly deferred while base/UI work proceeds. Future provider requests should occur on initial fetch or explicit refresh as governed by permission/cache policy, not every app open.

2026-12-13 follow-up acceptance:
- PLATFORM/UI: dedicated Settings route opens from the drawer and returns to the app; notification bells open an honest empty inbox on all five main pages and the new Settings/Chats pages. No OS notification permission or delivery service is implied.
- ORG/UI: Home filter labels/counts gain small bundled category icons. Drawer and Profile share the local avatar representation above/beside identity; no photo upload or third-party photo fetching is added.
- LIST: long press or visible menu opens folder editing. Trim/validate names, reject duplicates case-insensitively, persist a selected bundled icon, and confirm deletion. Delete only folder/memberships transactionally; preserve links, notes, other collections, and consent. Failures roll back; cancellation never deletes. SQLite version 3 adds default folder icons while preserving version-1/2 data.
- MAP/UI: full-page local globe with floating controls and saved-place search immediately above the navigation pill. Existing foreground permission and unresolved-location rules remain unchanged.
- PLAN/UI: Coming up supports the two nearest upcoming/ongoing supplied plans with live device time and local date formatting. Selecting a supplied plan opens dates/location/spot/activity counts and item details using Home's LinkPreview. No live plan source exists yet, so show an empty state. View chat history opens History/Past Plans sections; durable history/manual-plan storage and actual plan creation remain pending clarification, and no AI plan or synthetic history is shown.
- CAP/integration: actual thumbnail previews remain pending vendor/backend configuration and independent online-processing consent. See `../DEVLOG.md`; do not call the unchanged saved-details cards working web previews.

PLATFORM/UI review follow-up: retain the normal port-8081 entry and support a simultaneous port-8082 server with a full-screen `/onboarding` entry. Finishing/exiting returns to that instance's Home, and replay never clears data. Browser databases stay separate by origin. The Home menu button sits at the top left; a leftward main-content swipe opens the drawer without stealing category-strip scrolling or opening for taps/vertical/cancelled/multi-touch gestures.

Related UI follow-up: Plan now has Chat/Explore with session chat preservation and local category browsing/counts. Home has a dismissible left drawer with real identity/counts and library navigation. Settings includes a replayable onboarding preview using the bundled logo, name/app/optional-age questions, and a clearly labelled Google preview. Answers are discarded; no account is created. Invalid age input blocks Continue while Skip remains available. The Profile lock opens proposed privacy guidelines, with no enabled publication or visibility switch pending decisions 6 and 9. Production first-run gating, age purpose/eligibility/retention, and connected authentication are pending. See `../DEVLOG.md`.

- LIST: Every link editor supports searching existing folders by name and creating/selecting a new folder inline. Folder creation is separately persisted; Save details commits memberships. Failed creation or detail writes retain the source and entered values.
- ORG: Profile tiles/counts update from current saved links after capture, reclassification, and deletion, including all place categories in the world summary.
- PLATFORM/UI: Use Double only for page headings and Single for other text. Open is an arrow-only action with an accessible label and at least 48dp hit target.
- MAP: Smooth local globe rotation supports drag and animated buttons; bounded zoom supports wheel/pinch and buttons, with Reset and reduced-motion handling.
- MAP: Locate me requests independent local device-location capture consent, then foreground platform permission. Obtain one fresh fix, center/mark it with reported accuracy, retain it only for the Map screen lifetime, and send it nowhere through application services. Denial, timeout, unavailable service, invalid fixes, and unmount must never fabricate or retain a successful marker. Capturing links remains available regardless of location denial.
- MAP: Saved-place search lists local place-classified links by title/URL/category/tags/folder. Raw URLs do not resolve venues and current GPS never supplies a saved venue's coordinates. Existing unresolved records remain unpinned. Provider choice, a confirmed saved-place coordinate model, geocoding, worldwide search, and directions remain separate open decisions.
- CAP: Rich previews remain a proposal. Any future destination metadata/image processing must separately check online-processing permission, remain independent from raw capture, preserve offline fallback, and respect source-specific display/cache boundaries. No fetch is added by this UI request.

# Google auth/private-backend and preview follow-up (2026-12-13)

- PLATFORM/Auth: optional Google sign-in through Supabase with PKCE, exact callback validation, explicit cancellation/failure and local sign-out. Missing/invalid project configuration must not block SQLite capture. Authentication does not grant processing, AI, sharing or automatic cloud upload.
- Backend: private owner-scoped schema mirrors persisted library entities; anonymous and cross-user reads/writes fail, including cross-owner associations. Apply schema through migrations only after selecting the intended project. Existing local-owner/account mapping and sync remain undecided; no automatic transfer occurs.
- CAP/Previews: raw URL persists first. A separate explicit online-processing action may fetch eligible title/description/raster thumbnail via the authenticated preview service and cache them in SQLite v4. Cached rendering is offline, manual details are preserved, failures retain the source, and deleting a source removes its cache. No AI/autotagging occurs. Unsupported hosts retain honest local platform artwork.
- ORG: detect source platform from URL hosts offline, including Spotify and known short domains. Home filters by platform in combination with categories/search; spoofed lookalike hosts are not classified as the real platform.
- PLAN/UI: two compact coloured upcoming cards sit side by side with local globe art; keep greeting visible first. Samples remain clearly labelled with no persistent plan or AI claim.
- SHARE/Future: community reviews, ratings and photos are a proposal for later. Publishing must be explicit and separated from private saves/notes; define audiences, media scope and moderation before implementation.

# Responsive device tools acceptance (2026-12-13)

- PLATFORM/UI: filters must not overlap Home Saved/Folders. Grid widths adapt to viewport, safe area and text scale; portrait/landscape forms remain scrollable and navigation/search/map controls reachable. Outside taps follow the same back action, busy guard and discard protections as explicit dismissal.
- PERSONAL/UI: private-note cards preview a local excerpt with matching card structure. Link fallback artwork uses the category icon; cached website images retain precedence.
- RECEIVE: Android registration advertises the link-only `text/plain` receiver under Sahej (Xcode / iOS Share Extension hooks are removed while IPA development is deferred). Each cold/warm delivery opens a fresh capture form with the raw shared URL prefilled; no destination resolution occurs. Require local capture consent, preserve a committed raw source before organization, and reject unsupported payloads without saving. Verify installed-device behavior separately from configuration/tests.
- PERSONAL: Settings exports only saved links/category/tags/folder organization as JSON, CSV, bookmarks or portable SQLite. Cancellation and failures preserve app data and never claim export success. Never include notes, profile/avatars, account/session data or consent. This is not full backup/restore or cloud sync.
- PERSONAL: Settings may select a local profile image, crop/resize to a bounded JPEG, persist in SQLite v5 and update Profile/Settings/drawer/navigation consistently. Cancellation/denial/failure preserves the existing picture. No image is fetched remotely or uploaded. General image capture and social media publication remain deferred.

# Plan chat and duplicate capture acceptance (2026-12-13)

- PLAN/UI: Upcoming tiles precede the greeting before chat starts. Base chat has no sample/AI warning; each sample detail pop-up explicitly states it is not a saved/AI-generated plan. After the first message, hide the tiles/greeting and show Upcoming plans and New chat actions. Upcoming page/back retains the current in-memory messages; New chat clears messages/draft and restores greeting/tiles. Chats remain session-only.
- CAP/RECEIVE: Alert Already saved for a duplicate shared URL before capture when possible and at transactional save time for every capture source. Prevent another insert, preserve the existing organization and offer existing details/different-link/cancel paths. Permission denial still blocks capture. Normalize URL syntax without discarding path case, query/fragment or protocol differences; never fetch destinations for comparison.

# Social, local avatars and Android test build acceptance (2026-12-13)

- PLATFORM/UI: shorter floating pill; Social replaces Community labels. Normal device widths show paired tiles sized to the available content width; narrow card controls retain reachable 48dp targets. Very narrow/larger-text accessibility layouts may stack.
- PERSONAL/UI: Settings offers Upload profile picture and Export data with standard button styling. Edit profile includes a clickable current picture, upload/explicit removal and Select Avatar (emoji + background colour). Selection stays local and is consistent in all avatar placements; cancellation/failure preserves the prior representation and unsaved profile-name input. SQLite v6 upgrades retain photos and unrelated data.
- PLATFORM/Android: generate a standalone sideloadable test APK using installed JDK/Android CLI tools, preserving existing source/test instances. Include JS/assets and record artifact identity; do not include personal data, .env secrets or production signing keys. Packaging verification and physical-device acceptance are separate.
