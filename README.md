<div align="center">

<img src="icons/brand/masters/icon-squircle.png" alt="Sahej" width="112" />

# Sahej

### **सहेजना** *(sahejna)* — *gathering and keeping things safely with care.*

A calm, offline-first personal library for saving links, places, ideas, and private notes from anywhere—without losing why you saved them.

<p>
  <img src="https://img.shields.io/badge/Platform-Android%20%26%20Web-163C36?style=for-the-badge" alt="Android and Web" />
  <img src="https://img.shields.io/badge/Storage-Offline--First%20SQLite-5B3FD9?style=for-the-badge" alt="Offline-First SQLite" />
  <img src="https://img.shields.io/badge/Privacy-Explicit%20Consent-202020?style=for-the-badge" alt="Explicit Consent" />
  <img src="https://img.shields.io/badge/Release-v0.1.1-343434?style=for-the-badge" alt="Release v0.1.1" />
</p>

<p>
  <a href="https://github.com/ayussshhhh/sahej/releases/tag/v0.1.0-android-test"><strong>Android Preview APK</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/product-spec.md"><strong>Product Vision</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/design-system.md"><strong>Design System</strong></a>
  &nbsp;·&nbsp;
  <a href="DEVLOG.md"><strong>Devlog</strong></a>
</p>

</div>

---

## Why Sahej?

Most useful things we come across online end up scattered across half a dozen places:

- **Instagram Saved folders** start neatly, then turn into an unsearchable pile within weeks.
- **Google Sheets** work for a while, until maintaining rows and columns feels like a chore.
- **Browser tabs, chats, and screenshots** hold great recommendations, but strip away the context of *why* you saved them.

**Sahej** is built to replace those workarounds with one quiet, intentional space. Whether it's a café link, an article, a reel, a film, or a personal thought—everything lands in one place with just enough structure (**a category, tags, folders, and a private note**) so you can actually find and use it later.

> *Visual previews and screenshots of the five-tab dark interface are being added as the UI settles.*

---

## What You Can Do

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>📥 Save Anywhere, Even Offline</h3>
      <p>Capture links directly from your browser or Android Share menu. Saves write straight to your device first—never waiting on a connection or AI.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🗂️ Organize Without Friction</h3>
      <p>Sort items with 48 curated <strong>Content</strong> and <strong>Places</strong> categories, lowercase tags, and flat folders that span across categories—or leave things <em>Unresolved</em> for later.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🔒 Private Notes &amp; Memories</h3>
      <p>Attach personal thoughts or keep standalone private notes alongside your saves. Personal notes stay private by default and are never auto-shared.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🌍 Five Calm Spaces</h3>
      <p>Navigate with a floating dark pill across <strong>Home</strong>, <strong>Plan</strong>, <strong>Map</strong> (an interactive offline globe), <strong>Social</strong>, and your customizable <strong>Profile</strong>.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🛡️ Granular Consent Control</h3>
      <p>Saving locally never silently triggers web scraping, AI, or sharing. Online previews, location, and cloud backup each ask for separate permission.</p>
    </td>
    <td width="50%" valign="top">
      <h3>📦 Your Data Stays Portable</h3>
      <p>Use Sahej completely offline or back up via email login. Export your link library anytime as JSON, CSV, HTML bookmarks, or portable SQLite.</p>
    </td>
  </tr>
</table>

---

## How Your Library Is Structured

Sahej is designed around a simple local-first model so your saved thoughts stay clean, fast, and independent from any single app or service:

```mermaid
flowchart LR
    S["🔗 Saved Link"] --> C["🏷️ Category (1 per item)"]
    S --> T["# Tags (flexible labels)"]
    S --> F["📁 Folders (cross-category)"]
    S -.-> N["🔒 Private Note (stays separate)"]
    P["🛡️ Consent Scopes"] --> S
    P --> N
```

| Layer | What it holds | Why it's kept separate |
| --- | --- | --- |
| **Saved Links** | URL, optional title, source platform, capture date | Saved raw on-device first so nothing is lost if you're offline. |
| **Categories & Tags** | One curated category + normalized `#tags` | Lets you browse by broad topic (`Places`, `Movies`, `Recipes`) or specific vibe. |
| **Folders** | Named collections with custom icons | Groups links and notes across *any* category (e.g., *"Goa Trip"* or *"Weekend Reads"*). |
| **Notes & Permissions** | Private notes + per-action consent records | Ensures personal context and network/AI actions stay strictly under your control. |

---

## Where It's Heading

- **Rich Capture:** Expanding beyond links to screenshots, images, and shared media from any app.
- **Smart Previews:** Opt-in, fetch-once thumbnails and summaries cached locally on-device.
- **Cross-Device Sync:** Seamless two-way sync alongside local-first offline reliability.
- **Thoughtful Planning:** Private-by-default trip and project planning built from the places and links you've already saved.

---

<div align="center">
  <sub>Built with care around offline-first principles · <a href="docs/decisions.md">Product Decisions</a> · <a href="DEVLOG.md">Latest Progress</a></sub>
</div>
