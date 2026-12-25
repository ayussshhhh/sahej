# Sahej Notes

Simple log of what's built, what's next, and local preview links.

---

## Right Now (`v0.1.1`)

- **Working MVP:** Offline-first Android & Web app with email sign-in, automatic cloud backup on login, local-only mode, custom folders, private notes, and the new Sahej app icon.
- **Next up:**
  - Check launcher icon padding on Android (`v0.1.1` build) before tweaking the adaptive icon.
  - Add two-way cloud sync (downloading saves & syncing deletions across devices).
  - Connect live link previews, plan persistence, and place search (`docs/decisions.md`).
  - Revisit iPhone (`iOS / IPA`) support once Android + sync are solid.

### Local Web Preview
- Main app: `http://localhost:8081` (`npm run web -- --port 8081`)
- Onboarding preview: `http://localhost:8082/onboarding` (`npm run web:onboarding`)

---

## History

### Dec 15 — Onboarding Gate, Email Auth & Cloud Backup (`v0.1.1`)
- Added first-run setup (sign in with email or continue locally) and multi-select app preferences.
- Connected Supabase email login + private library backup so existing local saves upload automatically on sign-in.
- Updated app icons and built the `0.1.1` Android test APK.

### Dec 14 — Open-Source Cleanup
- Focused the current release on Android + Web (pausing iOS/Xcode setup for later).
- Cleaned up repo docs, updated `README.md`, and published the Android preview release on GitHub.

### Dec 13 — Folders, Private Notes, Exports & Native Polish
- Added cross-category folders, private notes, duplicate-link alerts, local profile avatars, and JSON/CSV/HTML/SQLite exports.
- Fixed Android button/tab styling, note editor sizing, and offline globe rendering.

### Dec 12 — Initial App Shell
- Built the five-tab dark layout (`Home`, `Plan`, `Map`, `Social`, `Profile`), local SQLite storage, and consent prompts.
