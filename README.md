# Nexus

A dark, interactive gaming knowledge website for beginners. Includes mobile and PC game guides, rank ladders, dated event announcements, local practice profiles, and a six-language interface.

## Local preview

Requires Node.js. No third-party packages are needed.

```sh
node scripts/build.cjs
node server.cjs
```

Open http://localhost:4173 and keep the server running. Press Ctrl+C to stop it.

## Checks

```sh
npm test
npm run check
```

## Vercel deployment

Import `luffycode2201/Nexus` into Vercel and select the repository root. The checked-in `vercel.json` uses the Other framework preset, builds with `node scripts/build.cjs`, and publishes `dist`. Account actions run as Node.js functions in `api/auth`. No third-party dependencies are required. Keep `.html` URLs enabled because the website uses real HTML pages.

The Node preview server is for local development; production serves static files and the account API through Vercel. Connecting the GitHub repository lets Vercel deploy future pushes automatically.

## Accounts and the single admin

Copy `.env.example` to `.env.local` and set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (or the legacy `SUPABASE_ANON_KEY`), and `NEXUS_SITE_URL`. The local server loads this file automatically. Never use a Supabase secret or service-role key here. On Vercel, configure the same variables in project settings, with `NEXUS_SITE_URL` set to your exact HTTPS site origin, then redeploy.

In Supabase Authentication → URL Configuration, set the production Site URL and add redirect URLs for `http://localhost:4173/api/auth/callback**` and `https://YOUR-VERCEL-DOMAIN/api/auth/callback**`. Keep email/password sign-in, signups, and email confirmations enabled. Configure a production email provider in Supabase before opening public registration; the default mailer has delivery restrictions and rate limits.

Open `/auth.html` to create an account. Open verification and recovery links in the same browser that requested them. Login, signup, password recovery, password updates, logout and session refresh use the server API. Tokens are held in HttpOnly, SameSite cookies (Secure, host-only cookies in production); they are never stored in browser localStorage or returned in account JSON. Account responses are not cached. Supabase is authoritative for identity; browser role fields are ignored.

The sole administrator is the **verified** account whose email is `nithinkochutharayil@gmail.com`. Register that email, verify it, and sign in to open `/admin.html`. Supabase enforces unique email identities. There is no public role selector or promotion API. The server independently verifies identity before every admin response. Optionally set `NEXUS_ADMIN_USER_ID` to that user's single UUID to pin the role to both email and ID; malformed or multiple UUIDs fail closed. If the admin changes their email, access is removed.

The admin page provides the community review queue as well as a protected account view. Game IDs and training plans remain local to the browser and are not synchronized to accounts. Basic per-instance request throttling supplements Supabase's provider-side limits.

## Community pictures and moderation

Run `supabase/migrations/20261215_community_feed.sql`, then `supabase/migrations/20261215_community_pictures.sql`, then `supabase/migrations/20261215_instant_publishing.sql` in the Nexus Supabase SQL editor. Deploying the frontend does not apply these migrations. The media API is in `api/media`; it uses the existing verified account cookies and publishable key, never a service-role key.

Community posts can include one picture. Account pages let users submit a profile picture. The browser accepts JPEG, PNG, and WebP up to 10 MB and re-encodes them to JPEG with a maximum side of 1280 pixels (512 for avatars), removing the source metadata in the normal upload flow. The server bounds uploads to 512 KB, checks JPEG structure and dimensions, and rejects SVG and other types. For this initial community, compressed pictures are stored in a private database table with no direct public table access. Monitor database capacity as the community grows.

**New posts, comments, post pictures, and profile pictures publish immediately without prior admin approval.** Profile photos and their upload previews display as circles. Admins can remove inappropriate content afterward from Community moderation → Published content; picture responses use `no-store` so removed pictures cannot be fetched from the application cache. Existing queued or rejected content is not automatically published by this migration. Content rules prohibit sexual/18+ content, nudity, graphic violence, harassment, and private information. Moderation is manual after publication; no automated NSFW classifier is configured.

The database sets ownership and publication status for every upload or post; submitted author/status fields cannot grant moderation access or restore removed content. The moderation function checks the verified admin identity. If enabling the optional `NEXUS_ADMIN_USER_ID` pin, also add that UUID requirement to the `nexus_feed_admin()` database function so direct database requests follow the same policy. Picture uploads are limited to five per user per ten minutes in the database. The local-only UI fixture in `research/media-ui-preview.cjs` must never be deployed.

## Content and privacy

- Language, theme, checklist progress and self-assessment profiles are saved in the visitor's browser. Email accounts are managed by Supabase Auth. There is no live game-stat API.
- Interface controls and quick-start summaries support English, Hindi, Tamil, Telugu, Kannada and Malayalam. Detailed guides and publisher announcements may remain in English.
- Event announcements are a dated snapshot, not a live news feed. Dates and official sources are in `dist/events-data.js`.
- Game names, logos and artwork belong to their publishers. Nexus is an independent learning hub.

Edit the individual JavaScript and CSS files in `dist`, then run the build script to regenerate the page bundles and asset hashes. Core controls load on all pages; game learning tools load only on guide/library pages; community/profile tools load on their pages. Translation dictionaries load when a non-English language is selected. Versioned scripts and styles use immutable browser caching.
