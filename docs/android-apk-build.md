# Local Android test APK

Build with the installed Android SDK command-line tools and JDK:

```sh
npm run build:android:apk
```

The script selects `JAVA_HOME`, or the installed Homebrew JDK 17/21, and uses `ANDROID_HOME` / `ANDROID_SDK_ROOT` / `~/Library/Android/sdk`. The verified machine has Homebrew JDK 17, Gradle wrapper 9.4.1, Android build tools 37.0.0, compile SDK 37, target SDK 36, NDK 27.1.12297006 and CMake 3.22.1. Gradle can download required build dependencies; SDK licences must already be accepted.

The build copies only application source/configuration/assets into a temporary workspace, reuses installed `node_modules`, generates Android through Expo prebuild and runs `:app:assembleRelease`. Each workspace has isolated Metro caches. Before copying out an APK, the script checks the embedded bundle's source map against the snapshot and rejects stale application modules. Source `.env` files, browser/device databases, account sessions, reference APKs and Git state are excluded. Existing web servers/data on 8081 and 8082 are preserved. No EAS account or hosted build service is used.

Output appears under `apks/sahej/` with a timestamped filename and JSON manifest containing file/source SHA-256, size, architectures and build workspace. The APK contains ARM64 and ARMv7 code, bundled JavaScript and assets. It uses Expo's development test signing key in the release build configuration: suitable for sideloaded testing, not a production signing identity or Play Store release. No production key is generated or committed.

Inspect the result using the SDK's `apksigner verify --verbose` and `aapt dump badging`, and check that `assets/index.android.bundle` exists in the ZIP. Validate the final manifest's single `text/plain` SEND intent and Sahej label. Actual installed-device behavior remains a separate check.

## Device checks

1. Transfer the APK to an Android phone, open it and allow installation from that file source when Android asks. Alternatively use `adb install -r /absolute/path/to/the.apk` with an authorized USB-debugging device. Do not uninstall an existing installation just to bypass a signature/version error: that can delete its local library.
2. Launch with Metro stopped/unreachable; the app must open with its bundled fonts/assets. Rotate the device and check Home/Explore/Profile paired tiles, the compact navigation pill and Social tab. Very narrow widths or large accessibility text may stack cards.
3. Profile → Edit profile → Change profile picture. Upload/cancel a photo, choose Select Avatar → emoji/background → Save avatar, then remove the selected picture/avatar. Check Profile, Settings, drawer and navigation; relaunch to check persistence. Picture actions must not discard an unsaved display-name draft or write after a cancelled picker.
4. Settings shows Upload profile picture and Export data as normal buttons. Exports remain link-only, excluding profile photos, emoji avatars and private notes.
5. Save a URL and share it again from a browser → Sahej. Already saved must appear, with View saved link preserving its details. Share a new link cold and warm, verify the prefilled field, deny/allow local capture, organize it and reopen it offline.

Google sign-in still requires public Supabase configuration and provider setup; this local test build does not connect a backend or seed personal data. Sample plan details disclose their presentation-only status. No AI response or social posting service is implemented.

## Verified APK (2026-12-13)

See [DEVLOG.md](../DEVLOG.md) for the physical Samsung SM-S921E UI audit fixes and verification notes.

Latest repair build: [Samsung UI repair APK](../apks/sahej/Sahej-0.1.0-2026-12-13T17-23-49-019Z-android-test.apk).
It passed 103 embedded source comparisons, signature v2 verification and physical
Samsung launch/UI retesting. Installed as an update with existing local data
preserved. SHA-256: `4f12f563ce4122388a2278a648a45339f68867cc616474fa963ab00bbca5fd10`.
Candidate builds timestamped `17-11-45-685Z` and `17-20-16-650Z` were rejected for
stale source content; do not use them. The original baseline below is historical.

[Download the Android test APK](../apks/sahej/Sahej-0.1.0-2026-12-13T15-21-52-215Z-android-test.apk) — 54.3 MiB.

- Package `com.sahej.app`, version `0.1.0` / code `1`; minimum Android API 24, target API 36.
- ARM64 (`arm64-v8a`) and ARMv7 (`armeabi-v7a`).
- APK Signature Scheme v2 verified by Android SDK `apksigner`.
- Embedded Hermes JavaScript bundle and assets confirmed; bundled UI contains Social, Select Avatar, Upload profile picture, Export data and the SQLite avatar migration.
- Final manifest advertises one `text/plain` SEND receiver under Sahej; no SEND_MULTIPLE, camera or microphone permission. No `.env`, `.db` or `.sqlite` personal-data files are packaged.
- SHA-256: `228d5523ea0af9cf638bf45dc6ac930018a5f90baff1ba4beac2d8da1ef23158`. Companion `.apk.json` records file/source hashes, size, architecture and build workspace.
- Gradle `:app:assembleRelease` succeeded in 11m 13s after dependency recovery. Physical-device launch, receipt and picker acceptance remain unverified; use the checklist above. Development signing only.

The first attempt was interrupted by Maven DNS/download failures. After the user restored the connection and authorized retry, the retained React Native runtime ranges were completed and checked against the published SHA-256 before caching. The successful workspace is `/var/folders/lr/jcnm_hqn67sfbksx7qfm3h_80000gn/T/sahej-android-apk-CWQCLq`. Existing 8081/8082 review servers/data remain intact.
