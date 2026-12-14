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

The admin page currently provides a protected account and access-policy view; content editing and user-management actions are not implemented. Game IDs and training plans remain local to the browser and are not synchronized to accounts. Basic per-instance request throttling supplements Supabase's provider-side limits; production deployments should also enable the platform's distributed abuse controls.

## Content and privacy

- Language, theme, checklist progress and self-assessment profiles are saved in the visitor's browser. Email accounts are managed by Supabase Auth. There is no live game-stat API.
- Interface controls and quick-start summaries support English, Hindi, Tamil, Telugu, Kannada and Malayalam. Detailed guides and publisher announcements may remain in English.
- Event announcements are a dated snapshot, not a live news feed. Dates and official sources are in `dist/events-data.js`.
- Game names, logos and artwork belong to their publishers. Nexus is an independent learning hub.

Edit the individual JavaScript and CSS files in `dist`, then run the build script to regenerate the shared bundle and asset hashes.
