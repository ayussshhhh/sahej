# Sahej private backend setup

The private-library migration is deployed to the Sahej project `azwwhbxjculjkixsidfl`. Email login is enabled.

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

Signing in starts an automatic private upload of the existing SQLite library. SQLite v8 binds that library to its first account. Retries upsert links, notes, categories, tags, folders, memberships, cached previews and profile text. Device permissions and profile pictures stay local. This upload does not implement downloads, removal propagation or conflict resolution.

## Email login

The live project enables email/password registration and requires email confirmation. Set the project Site URL to your app landing page. In onboarding or Settings, choose Create an account, confirm the email in your inbox, then return to Sahej and log in with the same email and password. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the local build environment.

## Fetch-once website previews

Deploy the function after the database and auth configuration:

```sh
npx supabase functions deploy link-preview
```

The function verifies the user's session and their owner-scoped `online-processing` / `link-previews` grant, independently of capture or AI. Email login alone is not processing permission. The client records explicit local/cloud consent before requesting the URL, then stores metadata and eligible raster image bytes in SQLite v4. Reopening the app or a cached preview makes no extraction request. Raw capture never waits for previews; failures preserve manual title/category/tags and the saved URL.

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

`test:backend` uses development-only PGlite PostgreSQL with a test auth schema, verifies cross-user RLS/anonymous denial and owner-safe foreign keys, and exercises preview denial/URL routing without network. Generated types come from the local migration; regenerate using the linked Supabase project after deployment. These checks do not prove mail delivery, deployed RLS or a live sign-in. Node 24 is the verified test runtime.
