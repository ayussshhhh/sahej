# Overview

**Product:** Personal knowledge management and shared planning application  
**Status:** Draft for approval  
**Source:** The user's application description and PRD instructions, with previously stated platform and offline constraints retained.

The first MVP helps people capture information, organize and structure saved links and related content, and recall it later. AI-generated trip planning with friends and family will be added after the base application is complete. Shared chat sessions and simultaneous itinerary editing are not specified. It supports personal notes, memories, and other personalized data while keeping capture, AI processing, and sharing permissions distinct.

The MVP targets Android and iOS using React Native + Expo + TypeScript (strict). Its priority is the base link-organization application; AI trip planning is deferred and is not a first-MVP release gate. Web and Desktop are deferred to post-MVP Phase 2. Mineral Index is the adopted visual direction (decision 12); use [the design system](design-system.md) for its current rules. Other technology choices remain subject to the decisions log. Unresolved product decisions are identified explicitly; they must be resolved before implementing the affected behavior.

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
- MVP platform coverage: Android and iOS first, using React Native + Expo + TypeScript (strict).
- Post-MVP Phase 2: Web and Desktop. Their delivery and platform-specific acceptance checks do not block the mobile MVP. The implementation plan will separately number Phase 0 and subsequent mobile feature slices.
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
- The adopted visual baseline, screen patterns, and component rules are defined in [the Mineral Index design system](design-system.md). Additional content integrations and a configurable automation builder are not specified.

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
| Category/tag association | Content reference, one category when classified, multiple free-form tags, uncertainty or confirmation state | Category describes the item type; tags provide flexible labels. Pending classification may remain unresolved. Lists group items independently of category. Place, Book, Movie, and Article are examples, not a finalized category catalog. |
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
| Clients | MVP: Android and iOS. Web and Desktop: post-MVP Phase 2. | React Native + Expo + TypeScript (strict) decided for the mobile MVP; later platform implementation remains unresolved. |
| Capture integration | Receive and capture links through supported platform mechanisms; no image, screenshot, or file uploads in the MVP | Links-only scope decided; per-platform integration details remain to be planned. |
| Local storage | Durable storage of authorized offline captures and unresolved tags | Storage technology unresolved. |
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
| PLATFORM: Coverage | For the MVP, the applicable capture, organization, personal-data, and sharing flows are validated on Android and iOS. Planning validation applies after the base MVP. Web and Desktop validation is deferred to post-MVP Phase 2 and does not block mobile acceptance. |

# Decisions Required Before Implementation

| Decision | Why it matters |
| --- | --- |
| Trip requirement fields and itinerary structure (after base MVP) | Makes future itinerary generation testable; does not block the base organization application. |
| Sharing audiences, resharing, and permission changes | Defines access enforcement and prevents an undefined Instagram analogy from becoming an implementation assumption. |
| Whether sharing automations are included, and their exact rules | Determines conditional scope without implying an automation platform. |
| Storage location, synchronization, retention, and deletion rules | Determines offline durability, shared-data consistency, and privacy behavior. |
| AI, authentication, storage, and mapping providers | Resolve only the services included in the first MVP before their implementation. Metadata extraction, tool integrations, and all AI are deferred; their provider decisions do not block manual organization. |
| Desktop operating systems and platform-specific limitations (post-MVP Phase 2) | Defines the later platform delivery and verification matrix; does not block the Android/iOS MVP. |

# Requirements Verification

- Each feature above traces to the latest description or the previously stated platform, list, map, and offline constraints.
- Explicit sharing boundaries and personalized-data exclusions are required.
- Instagram-style policies remain optional; automations remain conditional on defined rules.
- The uncertain-tag workflow explicitly includes a pop-up, confirmation, manual correction, and deferral without losing the saved item.
- The Android/iOS MVP stack is explicitly decided as React Native + Expo + TypeScript (strict). Mineral Index is the adopted visual baseline; other proposed technology choices remain unapproved unless explicitly decided.
- This draft is ready for product and design review. Implementation of affected areas depends on resolving the decisions above; the document does not claim those decisions have already been made.
