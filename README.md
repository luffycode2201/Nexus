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

Import `luffycode2201/Nexus` into Vercel and select the repository root. The checked-in `vercel.json` uses the Other framework preset, builds with `node scripts/build.cjs`, and publishes `dist`. No environment variables or dependency installation are required. Keep `.html` URLs enabled because the website uses real HTML pages.

The Node preview server is for local development; production serves static files directly through Vercel. Connecting the GitHub repository lets Vercel deploy future pushes automatically.

## Content and privacy

- Language, theme, checklist progress and self-assessment profiles are saved in the visitor's browser. There is no account connection or live game-stat API.
- Interface controls and quick-start summaries support English, Hindi, Tamil, Telugu, Kannada and Malayalam. Detailed guides and publisher announcements may remain in English.
- Event announcements are a dated snapshot, not a live news feed. Dates and official sources are in `dist/events-data.js`.
- Game names, logos and artwork belong to their publishers. Nexus is an independent learning hub.

Edit the individual JavaScript and CSS files in `dist`, then run the build script to regenerate the shared bundle and asset hashes.
