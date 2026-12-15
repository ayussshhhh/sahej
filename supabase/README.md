# Sahej private backend setup

The app client, migration and preview function are prepared locally. Nothing has been applied to a remote project from this session: Antigravity's Supabase MCP is not exposed here, and this workspace has no linked project or credentials.

## Database and ownership

Apply `migrations/202612130001_private_library.sql` through your connected Supabase MCP's migration tool, or Supabase CLI after selecting the intended development project. Inspect existing tables first; do not drop or overwrite a conflicting schema.

```sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push --dry-run
npx supabase db push
npx supabase gen types typescript --linked > types/supabase.ts
```

Every table is private to `auth.uid()`: profiles, permissions, categories, links, tags, link_tags, folders, notes, folder_links, folder_notes, and link_previews. Composite owner/entity foreign keys prevent cross-user associations. Platform values are generated from URL hosts; manual tags are lowercase and tagging state is explicit. Folder deletion cascades memberships, preserving source links and notes. The optional destructive folder flow remains local until a server transaction/import policy is implemented.

This mirrors the data model, not a working sync layer. Existing SQLite records, local consent, notes, and the device-local owner are not automatically uploaded or assigned to whoever signs in. Account linking, manual import, multi-account local isolation, conflicts, retention and sync need separate decisions. Sample plans, sample history, onboarding age/app preference and foreground GPS are not persisted cloud records. There are no public community or photo-upload tables/policies.

## Google sign-in

1. Create a Google OAuth **Web application** client in Google Cloud. Configure the consent screen and test users while the application is in testing.
2. Set Google's authorized redirect URI to `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` (use the callback shown by your project's Google provider settings).
3. In Supabase Authentication → Providers → Google, enable Google and enter the client ID and secret. The Google secret belongs only in provider configuration, never the app or chat.
4. In Supabase Authentication → URL Configuration, set the development Site URL and allow these exact app callbacks: `http://localhost:8081/auth/callback`, `http://localhost:8082/auth/callback`, and `sahej://auth/callback`. Add production HTTPS callbacks when deploying.
5. Copy `.env.example` to a local ignored `.env`, then set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (a legacy anon key is also accepted). Never use a service-role/secret key. Restart both Metro servers after environment changes.
6. Open Settings → Continue with Google. The client uses PKCE, checks callback origin/path, exchanges the code, and removes OAuth query parameters from the browser address. Cancel/error never counts as success. Native session values use SecureStore; browser sessions use origin-local storage. Native secure randomness uses Expo's polyfill; install a fresh development binary and verify actual device behavior.
7. Sign out on this device leaves the independent SQLite library intact. Signing in does not turn a local library into that account's private cloud vault.

For native testing use `npx expo run:android --device` or `npx expo run:ios --device`; Expo Go is not the configured custom-scheme/share-target acceptance surface.

## Fetch-once website previews

Deploy the function after the database and auth configuration:

```sh
npx supabase functions deploy link-preview
```

The function verifies the user's session and their owner-scoped `online-processing` / `link-previews` grant, independently of capture or AI. Google sign-in alone is not processing permission. The client records explicit local/cloud consent before requesting the URL, then stores metadata and eligible raster image bytes in SQLite v4. Reopening the app or a cached preview makes no extraction request. Raw capture never waits for previews; failures preserve manual title/category/tags and the saved URL.

Initial providers: Spotify, YouTube, Vimeo and SoundCloud public oEmbed metadata. Trusted public HTML hosts default to Wikipedia, MDN and GitHub. Other hosts, including Instagram without its additional provider setup, retain local platform artwork instead of a fabricated thumbnail. This is not a universal scraper or auto-tagging service, and it uses no Supadata credits.

Optional server secrets:
- `SAHEJ_ALLOWED_ORIGINS`: comma-separated allowed web origins; development defaults are ports 8081 and 8082 on localhost.
- `SAHEJ_PREVIEW_HOSTS`: explicit trusted public HTML hosts. Do not add private/internal destinations, arbitrary user-controlled domains or wildcard entries. Generic redirects are rejected; images are fetched only from a separate known CDN allowlist, with timeouts, byte limits and raster signatures.

The function uses the project-provided Supabase URL/anon key plus the requesting user's bearer token, never service-role access. If your project uses new JWT signing keys, verify gateway compatibility before deployment; the function's own `getUser()` and database-consent checks must remain enabled.

## Local validation

```sh
npm run test:backend
npm run types:backend
npm run typecheck
npm run lint
npm test -- --watch=false
```

`test:backend` uses development-only PGlite PostgreSQL with a test auth schema, verifies cross-user RLS/anonymous denial and owner-safe foreign keys, and exercises preview denial/URL routing without network. Generated types come from the local migration; regenerate using the linked Supabase project after deployment. These checks do not prove Google Console configuration, deployed RLS or a live sign-in. Node 24 is the verified test runtime.
