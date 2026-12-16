# Daily game updates

The `Daily game updates` GitHub Actions workflow runs daily at `18:30 UTC`, which is **12:00 AM India Standard Time** the next calendar day. It also supports **Run workflow** in GitHub Actions. It runs in GitHub's cloud, independently of the user's computer. Scheduled Actions and Vercel deployment can be delayed; this is a midnight schedule, not an exact-second publication guarantee.

`scripts/refresh-game-updates.cjs` checks all 50 game entries. Mobile entries import developer release notes or update dates from the official Google Play listing. Steam entries import only the publisher announcement feed. Riot games use official patch/news pages. Fortnite uses the official Fortnite YouTube announcement feed. Each game links its sources.

The script saves `dist/live-news.json`. Successful checks record `lastSuccessfulAt`; failed sources keep their last successful items and are visibly marked unavailable. A completely failed refresh never overwrites the snapshot. The workflow commits this data file to the existing main branch, which triggers the existing Vercel Git integration. The workflow requests repository contents write access only; it needs no new secret or external AI service.

The site shows publisher publication dates separately from event start/end dates. Dates are imported as event timings only when a publisher supplies an explicit structured Event record. Human-checked event windows in `dist/events-data.js` remain separate. A release note, trailer publication date, season name, or fetched timestamp never becomes an inferred event start/end date. Latest announcements are bounded to three per game, with official links for full details.

The client fetches the small snapshot when needed and checks again after 15 minutes while the update page is visible. It does not send a visitor request to 50 publisher sites. `tests/game-updates.test.cjs` checks source parsing, link restrictions, 25/25 counts, preservation of the original 12 games, and failure handling.

To run locally:

```powershell
node scripts/build.cjs
node scripts/refresh-game-updates.cjs
node --test tests/game-updates.test.cjs
```

If a publisher changes its layout, fix its parser and manually run the workflow. Do not mark old data fresh or invent an event schedule.
