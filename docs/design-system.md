# Sahej design system

Status: dark presentation, updated by the user's instructions on 2026-12-12. This supersedes the earlier Mineral Index layout restrictions while preserving the manual-first behavior, installed fonts, consent, and privacy requirements.

## Precedence and scope

The product specification governs behavior; the decisions log governs open scope. Rounded dark surfaces, compact top chrome, and the floating five-tab navigation pill define the layout across Home, Plan, Map, Community, and Profile.

The user explicitly requested all five navigation options from the beginning: **Home, Plan, Map, Community, Profile**. The latest request replaces the boilerplate with a basic Plan composer, offline globe, empty Community feed, and a local profile. Their presence does not implement or authorize planning, maps, social behavior, or account features. Private folders and standalone notes are now implemented as local manual-first features; sharing remains separate.

Web is the current review surface and Android is the active mobile delivery target; iOS / IPA packaging is deferred.

Plan uses a Home-style Chat/Explore segmented switch. Explore uses colored “Find something new” tiles backed by actual local saved counts and category browsing. Home's menu opens a left drawer with real local identity/counts, functional library destinations, and Settings. The replayable onboarding preview uses the bundled Sahej icon. The Profile lock opens guidelines while account visibility remains undecided; do not imply that a local UI preference grants public access. See `../DEVLOG.md`.

## Visual language

- Black/charcoal backgrounds, rounded surfaces, generous negative space, and a clearly selected floating pill segment.
- Use real saved data or honest empty states. Do not seed fabricated saved records, personal identity, social counts, or trip data for appearance.
- Save links without fetching imagery, favicons, metadata, locations, or summaries. Locally rendered link icons and domains stand in for remote media previews until fetch-once caching is introduced.
- This instruction replaces the former prohibition on floating pill navigation and two-column cards.

## Tokens

| Token | Hex | Role |
| --- | --- | --- |
| canvas | #101010 | Screen and new-page background |
| surface | #202020 | Cards, fields, and floating navigation |
| selected | #343434 | Selected pill segment and local icon backing |
| border | #303030 | Subtle structural boundaries |
| text.primary | #F5F5F5 | Text and selected icons |
| text.muted | #A3A3A3 | Supporting labels |
| accent | #163C36 | Restrained mineral-green accent |
| unresolved | #D5B582 | Unresolved label, always paired with text |
| error | #FFB4AB | Plain error text |

Keep shared colors in `lib/theme/tokens.ts`; NativeWind's theme mirrors these values. Selected controls need native selected semantics and a visible indicator. Keyboard focus must remain visible. Meaning cannot depend on color alone.

## Typography

Use locally bundled Bitcount Grid Double for page headings only and Bitcount Grid Single for section headings, body text, inputs, controls, cards, metadata, and navigation. Never load it from a remote font service at runtime.

| Role | Typeface | Size / line height |
| --- | --- | --- |
| Screen heading | Bitcount Grid Double 400 | 32 / 38 |
| Section heading | Bitcount Grid Single 400 | 22 / 28 |
| Link title | Bitcount Grid Single 600 | 16 / 22 |
| Body/input | Bitcount Grid Single 400 | 16 / 24 |
| Button | Bitcount Grid Single 600 | 15 / 21 |
| Metadata | Bitcount Grid Single 500 | 13 / 18 |

Use sentence case and left alignment. Allow body text to grow and wrap. At narrow widths or larger system text sizes, Home cards become one column. Navigation labels stay compact; accessible labels always expose each full tab name.

## Navigation and layout

Latest 2026-12-13 revision: notification bells are at the top right on Home, Plan, Map and Community. Remove bells entirely from Profile, Settings and Chats. Home keeps the drawer menu on the top left. Plan may show clearly labelled local sample plans/history for UI review; sample detail and item-preview screens must retain that label and cannot edit synthetic items as saved records.

- Render the floating pill inset 16dp from the viewport edges, above the safe-area/home indicator, with a maximum width of 450dp.
- Five equal touch regions, at least 48dp high: Home, Plan, Map, Community, Profile. The active segment has a rounded selected fill, icon, readable label, and selected semantics.
- Navigation overlays the bottom of the screen; scrolling content reserves at least 240dp on Home (180dp on other pages) so records are reachable above it.
- Capture uses one modal sheet. Underlying navigation is not interactive while the modal is open. Keep fields and actions reachable with the keyboard open.
- Use 20dp Home gutters, 26dp card corners, pill-shaped fields/controls, and 32dp sheet corners.
- Browser preview remains centered at a maximum width of 430px; mobile uses the available viewport.

## Home and link records

2026-12-13: Home filter pills include small local category icons alongside their labels/counts. A shared header places an empty-inbox notification bell on the left of each main page and Settings/Chats; Home keeps its menu at the far left. Settings is now a dedicated stacked route from the drawer. Drawer and Profile use the same local avatar component; do not substitute the app logo for a profile picture or invent a person's photo.

Map now uses a full-viewport globe canvas with floating rotation, zoom, reset, and locate controls. Place search sits above the floating navigation pill. The globe remains offline and unresolved saved places remain unpinned.

Folder cards support long press and a visible menu for renaming, selecting a bundled icon, and confirmed deletion. Deleting a folder removes only the collection and memberships; keep saved links and private notes.

Latest deletion revision: default deletion keeps saved items. The confirmation may expose an unchecked “Also permanently delete the saved items” checkbox. When selected, show link/private-note counts, explain that these records disappear from the library and other folders, and change the final action to Delete folder and saved items. Cancel resets the checkbox. Never perform the optional deletion implicitly.

The Home menu button is at the top left, preceding the Sahej heading. A deliberate leftward swipe across the main content opens the drawer. Keep category-strip horizontal scrolling separate; taps, vertical scrolls, cancelled gestures and multi-touch do not open it. The accessible menu button remains available without gestures.

Home contains the Sahej heading with compact 8dp top padding, local record counts, Saved/Folders controls, and counted filters: All, Unresolved, the curated category catalog, legacy categories, and Notes. Folders are a separate collection view. Add link, Search, and Create note sit in a toolbar directly above the floating pill. Category dropdown uses the catalog in `features/capture/categories.ts`.

Each card shows the domain, manual title or original URL fallback, one category or Unresolved, and confirmed manual tags. Cards provide an arrow-only Open button (with an accessible label), Preview, and Edit actions. Half preview opens a half-height saved-details sheet without loading a page. Instagram uses a locally drawn camera mark and friendly source name; no logo URL or favicon is fetched. A link icon and neutral surface fill stand in for imagery until enrichment is explicitly introduced later.

No private note or memory excerpts appear on Home. Future attached-personal-content indicators must use a lock labeled “Private personal content attached” and must not imply that sharing the parent link shares its personal data.

## Capture flow

1. Validate one HTTP(S) URL locally. Native receipt accepts raw URL/text payloads only; reject files and images.
2. Check the independent local-capture consent for manual entry or share receipt. Explain local storage and offer Allow and save / Not now. No broad storage permission prompt is needed for the app-private database.
3. Save the raw URL first. Only then announce “Saved on this device.”
4. Show optional title, category, and tags. Manual tags are confirmed directly; confidence popups belong to future automation.
5. Save details persists organization transactionally. Later keeps the captured source unresolved when no category exists.
6. If closing with changed fields, show Keep editing / Discard edits within the sheet. Discarding edits never removes the captured source.
7. Delete link opens a confirmation, with Keep link and Delete permanently. Cancel never mutates data; failure preserves the source and folder/tag associations.
8. A failed details save says that the link remains saved. A raw-save failure never shows success. Preserve entered values so the user can retry.

Offline capture and unresolved organization are independent. Saving a URL never authorizes fetching it, transmitting it, AI processing, or outbound sharing. Local persistence makes no promise about synchronization, backup, or recovery after uninstall/site-data removal.

## Page scaffolds

- Plan uses a greeting centered above a bottom composer. Read the display name from the local profile and use “there” when unset. Messages are session-only; clearly say no AI plan was generated.
- Map uses locally bundled land outlines on a dark blue globe with animated rotation, drag, wheel/pinch zoom, bounded plus/minus controls, and Reset. Honor reduced-motion preferences. Locate me requests local foreground location only on demand and displays the last reported fix and accuracy; coordinate data is never stored or shared. Saved-place search lists local place links and labels unresolved positions Location not set. No geocoding, remote tiles, saved pins, or directions are implied.
- Community uses a quiet tile/feed composition with “No one has posted yet.” There are no fabricated posts or publishing controls.
- Profile shows identity/avatar, actual local counts, Edit profile, Taste/Posts/Guides/Collections tabs, globe showcase, category tiles, and folder collection cards, labeled honestly as a Local profile rather than exposing social sharing controls.
- All pages keep 8dp top content padding, the same safe areas, locally bundled font, and floating navigation.

## Folders and private notes

Folders are flat local collections, independent of category. Create a folder, open it, and use Add or remove items to manage saved-link and private-note membership. Capture details always includes folder search, selected memberships, and inline create-and-select. Empty-folder and create-failure states preserve the raw link and pending detail edits. Save details commits membership; creating a folder alone does not commit the link edits. Empty, duplicate, and failed saves use plain errors without losing entered values.

The note composer labels content Private and visible only to you. Note capture has a distinct local scope. Home note cards show title and a lock, without body excerpts; opening the note is an explicit private reading/editing context.

## Accessibility and verification

- Minimum 48dp touch targets. Preserve keyboard focus outlines in the browser.
- Selected tabs and filters expose selected semantics; inputs have explicit accessible labels.
- Save success and persistence errors use accessible announcements.
- Modal focus stays within capture and returns appropriately on dismissal.
- Avoid decorative entrance motion and respect reduced-motion preferences.
- Validate browser refresh persistence, five-tab routing, narrow widths, text scaling, scroll clearance, and keyboard interaction.
- Verify Android/iOS share target and offline reopen behavior later on installed native builds; browser review does not establish native support.

Profile category tiles use the current library records as their only source of counts. Reclassification and deletion change the same tiles immediately; keep no parallel count cache.
