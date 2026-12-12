# Sahej design system: Mineral Index

**Status:** Adopted for the manual-first Android/iOS MVP. This is the current design baseline and can evolve.  
**Decision:** [Decision 12](decisions.md).

## Purpose and precedence

Mineral Index makes saved links easy to scan, categorize, tag, and revisit. Its character comes from compact domain-first records, cool obsidian surfaces, mineral-green controls, and editorial serif headings.

- [Product specification](product-spec.md) governs behavior and acceptance criteria.
- [Decisions log](decisions.md) governs decided and open scope.
- This document governs the adopted visual system and shared component rules.
- This adoption does not approve a dependency, select a backend/sync provider, or implement a feature governed by an open decision.

## MVP boundaries

- Capture links only and save locally before organization.
- Manually assign one category and multiple optional free-form tags.
- Manual tags are confirmed directly. A saved link can remain unresolved until categorized.
- Lists can contain items across categories.
- Notes and memories remain private by default.
- Parse the domain locally. Use a user-entered title, otherwise the URL/path.
- Metadata extraction, automatic organization, and AI are later work. No remote thumbnails, favicons, summaries, or locations are needed for the base UI.
- The approved future uncertain-tag pop-up is not part of manual entry.
- Receiving a shared link does not imply outbound sharing.

## Visual principles

- Put the link and its organization ahead of imagery.
- Use consistent metadata positions instead of decorative category illustrations.
- Spend serif emphasis on screen headings and personal memories.
- Use deep accents sparingly, with readable neutral text.
- Let hairlines express structure without boxing every compact record.
- Keep navigation and content in separate layout regions.
- Preserve plain language: Inbox, Lists, Notes, Category, Tags, Unresolved, Private.
- Use no pastel fills, skeuomorphic icons, floating pill navigation/search stacks, Saves/Library toggles, progress onboarding cards, or photo-masonry primary views.

## Color tokens

| Token | Exact hex | Usage |
| --- | --- | --- |
| canvas | #080B0C | Screen background |
| surface | #101719 | Fields, modal sheets, structured cards |
| border | #293237 | Decorative 1px hairlines |
| text.primary | #E5E9E8 | Titles, controls, state labels, icons on fills |
| text.muted | #9BA8AB | Domains, timestamps, supporting text |
| accent | #163C36 | Selected-control and primary-action fill |
| state.confirmed | #163C36 | Confirmed badge fill with a check and text |
| state.unresolved | #3B2B17 | Unresolved badge/triage fill with an open circle and text |
| state.private | #252B36 | Private label or personal-content fill with a lock and text |

These are six foundation tokens and three semantic aliases/fills. Confirmed intentionally reuses the accent.

- Dark accent/state tokens are backgrounds, not small foreground text colors.
- Use primary text over accent/state fills.
- Color never carries meaning alone; pair it with text and an icon.
- Decorative borders do not substitute for visible control selection or keyboard focus.
- Representative computed contrast: muted text on surface is about 7.4:1; primary text on the listed deep state fills is at least 9.8:1. Validate actual component combinations during implementation.

## Typography

**Newsreader:** screen headings, section headings, and personal memories.  
**Public Sans:** link titles, controls, inputs, body text, and metadata.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Screen heading | 32 / 38 | Newsreader 400 |
| Section heading | 22 / 28 | Newsreader 400 |
| Link title | 16 / 22 | Public Sans 600 |
| Body/input | 16 / 24 | Public Sans 400 |
| Personal memory | 20 / 30 | Newsreader 400 |
| Metadata/state | 13 / 18 | Public Sans 500 |

- Use sentence case, left alignment, and natural word spacing.
- Keep labels and action names in the UI sans.
- Allow system text scaling and wrapping. Text containers must grow instead of clipping.
- Load explicit font weights; verify rendering on Android and iOS.
- Do not use all-caps labels, decorative monospace metadata, or isolated accent-colored words.

## Spacing, geometry, and layout

| Element | Rule |
| --- | --- |
| Screen gutters | 20dp |
| Spacing scale | 4, 8, 12, 16, 24, 32dp |
| Fields and structured cards | 8dp corner radius |
| Sheet top corners | 16dp corner radius |
| Decorative separators | 1px design rule, consistently mapped to native borders |
| Touch targets | At least 48dp |
| Compact records | Content-driven height; divider-separated |
| Structured cards | Full-width single-column surfaces |
| Navigation | Full-width reserved region with safe-area accommodation |

Use neutral surfaces for categories. A category is a text classification, not a large colored tile.

Selected controls need an explicit indicator and readable label. Keyboard focus needs a clear high-contrast outline, even when decorative separators remain subtle.

## Navigation

- **Inbox:** saved links and Unresolved triage.
- **Lists:** cross-category collections.
- **Notes:** personal notes and memories.
- Keep the bottom navigation in normal screen layout, outside the scroll region.
- On detail screens, show a back action in the header.
- Present capture as one modal sheet; underlying navigation is not interactive.
- Sheet content, active inputs, and actions remain reachable with the keyboard open.
- Places and later Planning can join navigation when their scope is decided. Do not show disabled placeholder tabs now.

## Component rules

### LinkRecord

Show domain, optional user title or URL fallback, category, free-form tags, organization state, and a private-content indicator when applicable.

- Category is singular; tags are optional and can wrap.
- Preserve tag labels across every view of the same item.
- Display Unresolved when no category has been selected.
- Show the domain without fetching a favicon.
- A lock indicates attached private personal content; it does not assert that the entire link has a particular sharing policy.
- Screen-reader label for the lock: “Private personal content attached.”
- Do not show private memory/note excerpts in Inbox or list records.

### UnresolvedBar and manual triage

- Show the count of links without a category and a Review action.
- Hide the bar when the count is zero.
- Review opens a link with category selection, optional tag editing, Save details, and Later.
- A saved category removes that link from triage; tags are not required.
- Later retains the link and unresolved state.
- Offline capture alone does not make a link unresolved.
- No confidence check, automated suggestion, or reminder pop-up is needed for manual triage.

### CaptureDetailsSheet

- Check the applicable capture permission before saving.
- Persist the raw URL locally first.
- Only then show “Saved on this device.”
- Offer optional title, category, tags, and a private note section within one sheet.
- Save details persists entered organization and personal content.
- Distinguish raw-link capture success from later edit persistence.
- Dismissing the sheet must not remove an already saved link.
- Exact handling of unsaved field edits on dismissal is an interaction detail to settle before implementing that behavior.
- Keep an explicit Later action; do not require categorization to preserve the link.

### CategoryField and TagEditor

- CategoryField is a single-select control. Wireframe category names are illustrative, not an approved catalog.
- TagEditor accepts multiple free-form tags; allow line wrapping.
- Manually entered tags are confirmed directly.
- Do not display the deferred uncertain state or its pop-up for manual input.
- Later automation must preserve manual or user-confirmed tags.

### ViewSwitcher and SavedTimeline

- Compact is the default; Cards and Timeline are available presentations.
- The switcher sits in the content layout with a clear selected indicator.
- All three views use the same item identities, membership, permissions, and saved data.
- Cards are full-width structured records.
- Timeline groups by date saved, not travel dates.
- Switching views must not modify a category, tag, list membership, or privacy state.

### PrivatePersonalSection

- Separate personal content from link metadata using a labeled section and subtle hairline.
- Display a lock and Private label.
- Use Newsreader for memory text and Public Sans for editing controls.
- Show personal content only in its authorized context.
- An item/list share does not include personal content without its own explicit authorization.
- A visual privacy label is not an enforcement mechanism.

### Buttons, fields, and interaction states

| State | Rule |
| --- | --- |
| Default | Readable primary label on canvas or surface |
| Primary action | Accent fill with primary text |
| Selected | Explicit indicator plus readable label; fill is supplementary |
| Pressed | Brief surface feedback; preserve label contrast |
| Focused | Visible high-contrast outline and appropriate semantics |
| Disabled | Mark disabled semantically and visually; no color-only explanation |
| Input error | Plain error text associated with the field; preserve entered content |
| Persistence failure | State exactly what failed; never imply the save succeeded |

Do not use a low-contrast decorative hairline as the only cue that a field or action is interactive.

## Screen patterns

The following are the adopted Mineral Index wireframes. Sample counts, domains, titles, categories, and personal text are illustrative.

### A1: Inbox and Unresolved Triage

```text
+--------------------------------------+
| Inbox                     [Add link] |
| 24 saved links                       |
|--------------------------------------|
| [circle] Unresolved 4        [Review] |
| Choose categories when you're ready. |
|--------------------------------------|
| example.org                          |
| Kyoto reading room            [lock] |
| Category: Not set                    |
| Tags: Japan, architecture            |
| Unresolved       Saved on this device|
|--------------------------------------|
| goodreads.com                        |
| The Book of Tea                      |
| Book [check]                         |
| Tags: reading, Japan                 |
|--------------------------------------|
|         Scrollable records           |
|======================================|
|   Inbox        Lists        Notes    |
+--------------------------------------+
```

The unresolved bar is an organization affordance, not onboarding progress. Review opens the manual triage flow described above.

### A2: Quick Link Capture and Private Note Sheet

Shown after capture permission succeeds and the raw URL is saved locally.

```text
+--------------------------------------+
|          Dimmed underlying screen    |
|                                      |
|+------------------------------------+|
|| Capture details             [Close]||
|| Saved on this device               ||
|| example.org/reading-room           ||
||                                    ||
|| Title       [Kyoto reading room   ]||
|| Category    [Choose one          v]||
|| Tags        [Japan] [+ Add tag]     ||
||------------------------------------||
|| [lock] Private note                ||
|| [Remember this for a quiet         ||
||  afternoon with family.          ] ||
|| Visible only to you                ||
||                                    ||
|| [Later]              [Save details]||
|+------------------------------------+|
+--------------------------------------+
```

Use one sheet with an optional private note section. Save details persists organization and entered personal content; it is separate from the already completed raw-link save.

Exact close/dismiss handling for unsaved edits must be specified during interaction design. Dismissing this sheet must not remove the captured link.

### A3: List Detail with View Switcher

```text
+--------------------------------------+
| [Back] Lists                         |
| Japan references                     |
| 12 links across categories           |
|                                      |
| Compact     Cards     Timeline       |
| _______                              |
|--------------------------------------|
| example.org                          |
| Kyoto reading room            [lock] |
| Place [check]     Japan, architecture|
|--------------------------------------|
| goodreads.com                        |
| The Book of Tea                      |
| Book [check]      reading, Japan     |
|--------------------------------------|
|              [+ Add saved link]      |
|======================================|
|   Inbox        Lists        Notes    |
+--------------------------------------+
```

Compact is the default. The view switcher is in the content layout, with an explicit selected indicator. It changes presentation, not the collection.

### A4: Item Detail and Personal Memory

```text
+--------------------------------------+
| [Back]                        [Edit] |
| example.org                          |
| Kyoto reading room                   |
|                                      |
| [Open link]                          |
|--------------------------------------|
| Category    Place [check]            |
| Tags        Japan, architecture      |
| Lists       Japan references         |
|--------------------------------------|
| [lock] Personal memory      Private  |
|                                      |
| "A place to return to when           |
|  we have an unhurried afternoon."    |
|                                      |
| [Edit memory]                        |
|======================================|
|   Inbox        Lists        Notes    |
+--------------------------------------+
```

The memory is a distinct private section, separate from bookmark metadata. Opening the original link is an explicit user action.

## Copy, accessibility, and motion

| Situation | Copy or behavior |
| --- | --- |
| Empty Inbox | “Share a link to Sahej to start.” |
| Pending manual organization | “Unresolved” and “Choose categories when you're ready.” |
| Local persistence success | “Saved on this device” |
| Private note | “Visible only to you” |
| Raw-link save failure | “Couldn't save this link. Try again.” |
| Later edit failure | Distinguish unsaved edits from the already saved link |

- Announce save and organization changes accessibly.
- Expose selected tabs, labels, required choices, and disabled states with native accessibility semantics.
- Keep focus in a presented modal and return it appropriately when the modal closes.
- Pair state colors with labels and icons.
- Use brief motion in response to user actions; respect reduced-motion preferences.
- Do not use decorative entrance animations on each record.
- “Saved on this device” makes no promise of synchronization or cloud storage.

## Implementation guidance

Use app-owned components and semantic visual tokens so the presentation can change without changing the item model.

- NativeWind is the proposed styling approach already listed in the project instructions.
- Native View, Text, TextInput, and Pressable cover basic layout and controls.
- Relevant @rn-primitives packages are candidates for single-select and view-control behavior.
- @gorhom/bottom-sheet is a candidate for the single capture/triage modal.
- lucide-react-native is a candidate for flat line icons.
- @shopify/flash-list is a candidate for larger collections and capture-date grouping.

These remain candidates, not approved installations. Review the selected Expo/React Native versions and the dependency rules before adding them. Keep feature and persistence logic independent of presentation components.

## Design verification checklist

- Domain-first records render without fetched metadata or imagery.
- A locally saved link remains available while organization is postponed.
- A category resolves triage without requiring tags.
- Manual tags are confirmed without a confidence pop-up.
- Offline status and unresolved organization are independent.
- Cross-category lists work in all three views.
- Lock indicators reveal no private text on records.
- Navigation, list content, keyboard, and modal actions do not overlap.
- Contrast, text scaling, reading order, touch targets, and reduced motion are checked on Android and iOS.
- No future AI, planning, map, or outbound-sharing behavior is implied by decorative UI.

## Reassessment

Mineral Index is the chosen baseline, not a permanent restriction.

If the direction changes later, update this document, the decision log, agent instructions, and README together. Revise tokens and component presentation without changing privacy, permission, or organization behavior merely to fit a visual treatment.

The product specification remains a draft where marked; choosing this visual direction does not approve unrelated open product or technical decisions.
