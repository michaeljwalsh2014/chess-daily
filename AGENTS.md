# Chess Daily releases

For each player-facing release, update `dist/release-notes.json` in the same release as the change. Use the actual GitHub Pages release day in America/Chicago. If the release will go live after Central midnight, adjust the date before publishing.

- First release of a new day: replace the entire previous list, set the new date, and start at revision 1. Only describe player-facing changes released that day.
- More player-facing changes that same day: update that one day's list, group related changes, and increment the revision so players can see the new information. Keep it short.
- Days with no player-facing changes: leave the file alone. Tests, docs, and other internal-only changes do not get announcements. Prior notes stay in Git history, not in the popup.
- Before an approved GitHub Pages release, run `node --test tests/*.test.mjs`. Verify the live note matches the release.

- When featuring a new bot with a blue NEW badge, register its first public release time (UTC) in `dist/bot-newness.js`. The badge expires 48 hours later without changing access, ownership, or Store availability. Never reset that time on unrelated deployments.

- After changing or adding chess piece SVG artwork, run `node scripts/inline-pieces.mjs` to regenerate the embedded piece bundle. Keep it in the same release; the board uses immediate classic silhouettes while any image decodes.
