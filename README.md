# Sahej

> **सहेजना** (*sahejna*) — *gathering and keeping things safely with care.*

Sahej is an offline-first personal knowledge library built with React Native, Expo, and TypeScript. Save links anywhere—even without a connection—organize them with categories, lowercase tags, cross-category folders, and private notes, and keep explicit control over what ever reaches the network or AI.

## Why Sahej?

Most useful things we find online end up scattered across half a dozen apps. Sorting links into Instagram Saved folders works for a couple of weeks before turning into an unsearchable pile, and maintaining personal Google Sheets becomes tedious fast.

**Sahej** replaces those workarounds with one calm, local-first home: a place where links (and later screenshots and media from any app) live together with enough personal context—category, tags, folders, and private notes—to actually find them when you need them.

---

## Current MVP Status

**Active platforms:** Android (with standalone local APK builds & Android `text/plain` share receipt) and Web (local UI review).  
**Deferred:** iOS / IPA packaging and Xcode Share Extension setup are intentionally removed/deferred for a clean separate restart later.

### What works today
- **Offline-first link capture (`Home`):** Save HTTP(S) URLs directly into local SQLite (`expo-sqlite`, v6 migrations) without waiting on network requests or AI, with duplicate URL detection inside the save transaction.
- **Granular consent scopes:** Separate local permission records for `offline-capture`, `online-capture`, `online-processing`, `ai-processing`, `sharing`, `note-capture`, and foreground device location.
- **Manual organization & platform filters:** Searchable single-select dropdown with 48 curated `Content` and `Places` categories (`features/capture/categories.ts`), legacy custom category preservation, normalized comma-separated lowercase tags, offline URL-host detection, and confirmed deletion.
- **Custom folders & private notes:** Flat cross-category collections with custom icons, rename, inline folder creation while editing a link, atomic folder deletion (retaining items by default, with opt-in permanent deletion), and standalone local private notes.
- **Five-tab dark UI (`Home`, `Plan`, `Map`, `Social`, `Profile`):** Responsive adaptive grid, compact floating navigation pill, `Bitcount Grid Double` / `Bitcount Grid Single` typography, left navigation drawer, `/settings`, and a replayable `/onboarding` UI preview.
- **Local profile media & link-only exports:** Upload/crop a local profile picture or pick an emoji/background avatar stored only on-device; export links and organization as JSON, CSV, HTML bookmarks, or a sanitized link-only SQLite database (notes, avatars, consent, and tokens excluded).
- **Offline globe (`Map`):** Locally bundled Natural Earth outlines rendered with `d3-geo` spherical clipping, drag/zoom/reset controls, optional one-shot foreground **Locate me** (`expo-location`, held in memory only), and local saved-place search.
- **Prepared backend & optional previews:** Supabase Google PKCE auth client, owner-scoped PostgreSQL RLS migration (`supabase/migrations/`), and a consent-gated `link-preview` Edge Function (oEmbed for Spotify/YouTube/Vimeo/SoundCloud + Open Graph for allowlisted hosts) cached locally in SQLite v4. Live Supabase deployment, cloud sync, and AI planning remain next steps ([docs/decisions.md](docs/decisions.md)).

---

## Tech Stack

- **App:** React Native, Expo, Expo Router, TypeScript (strict), NativeWind
- **Local persistence & device APIs:** `expo-sqlite`, `expo-sharing`, `expo-location`, `expo-image-picker`, `expo-image-manipulator`, `expo-secure-store`, `d3-geo`
- **Backend (prepared):** `@supabase/supabase-js`, Supabase Postgres + RLS + Edge Functions, `@electric-sql/pglite` (migration/RLS tests)
- **Tests:** Jest + Node's built-in SQLite (`node:sqlite`, Node 22.13+ required)

---

## Getting Started

```bash
npm install
```

### Run locally (Web review)

```bash
npm run web
```

Preview the standalone onboarding flow on a separate origin/port (`http://localhost:8082/onboarding`):

```bash
npm run web:onboarding
```

### Android development & standalone test APK

Share-intent testing requires a custom binary rather than Expo Go:

```bash
npx expo run:android --device
# or build a standalone sideloadable test APK (requires JDK 17/21 + Android SDK):
npm run build:android:apk
```

See [docs/android-apk-build.md](docs/android-apk-build.md) for APK build isolation, signing, and device checklist details.

### Verification scripts

```bash
npm run typecheck
npm run lint
npm test
npm run test:backend
npm run types:backend
```

---

## Project Docs

- [DEVLOG.md](DEVLOG.md) — Dated engineering log, verification status, and open integration questions
- [docs/product-spec.md](docs/product-spec.md) — Functional specification and acceptance criteria
- [docs/decisions.md](docs/decisions.md) — Architectural decisions and open scope items
- [docs/design-system.md](docs/design-system.md) — Dark UI tokens, typography, and component rules
- [docs/android-apk-build.md](docs/android-apk-build.md) — Standalone local Android test APK build guide
- [supabase/README.md](supabase/README.md) — Supabase setup, Google OAuth callbacks, migrations, and Edge Function notes
- [AGENTS.md](AGENTS.md) & [CLAUDE.md](CLAUDE.md) — Repository guardrails and coding conventions
