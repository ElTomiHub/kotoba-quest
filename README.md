# Kotoba Quest

**[Play Kotoba Quest](https://eltomihub.github.io/kotoba-quest/)** · v0.3.1

Learn katakana in short study rounds as your research station grows. Read Japanese names, match them to English, then type the sounds in romaji. Check in twice a day or play at your own pace.

Progress lives in your browser. To bring a save from Kana Fieldwork v0.3.1, use **Save → Copy save to clipboard** there, then **Save → Restore a backup** here. The old save format and economy are preserved.

## What's included

This package includes the portable game, an installable PWA, TypeScript source, 151 Kanto readings and a reproducible simulator. The [pacing report](Kotoba-Quest-v0.3.1.md) describes the frozen v0.3 economy, the two roster sizes and the quiz workload. Greenbelt is playable. The regional template, Tideglass Coast and prestige rules also run in the simulator.

## Play and keep your progress

Open **Kotoba-Quest-v0.3.1.html** in a modern browser for the self-contained edition. It makes no network requests for course data. File-based storage can depend on the browser and file location. Copy your save before moving a file or clearing browser data.

For the PWA, extract the full archive and run the following in this directory with Node 24.

```sh
node serve.mjs
```

Open [the station on this computer](http://127.0.0.1:4173/). The server listens only on loopback. The PWA caches its assets after the first successful load. The portable file has no service worker. To install on a separate device, serve the contents of **docs/** from an HTTPS origin.

### Upgrading from v0.3

1. Keep the old files and save until you have confirmed your progress. Close any old tabs. A PWA on the same browser, origin and port reads the same version-3 save. Reload after the new service worker activates if an older copy is still visible.
2. To move a v0.3 portable save to the new standalone file, keep the old path and name for the new file after backing up the original file, using the same browser and profile. If the browser isolates file storage, open the old game and copy the value of `kana.fieldwork.v3` from the browser's Local Storage panel. The new version accepts that raw JSON.
3. In v0.3.1, use **Save → Copy save to clipboard**. If the browser denies access, copy the selected text. On the destination, paste into **Restore a backup**, then choose **Check backup**. Review the date and balances before **Replace save**. Copy the destination's current save first if you want to keep it.

A backup has format `kana-fieldwork`, backup version 1, game version 3 and economy version 0.3.0. It includes the pending question and already-awarded answers. It contains no executable content, account credentials or external account link. Local backups are editable, unencrypted game data. Validation checks compatibility and structural integrity. A backup is not proof of fair play.

### First visit

Start the notebook and run three five-second surveys to hire the first manager. Use **Ledger** for the separate 30-minute replay. The Study badge counts due reviews. Tap the Station’s study row for new names, reviews or a paused round. New names offered in a scheduled round count toward the existing daily limit. The three free practice modes leave KP and scheduling unchanged. **Trade max** becomes available after opening the Fossil Lab and affording at least one analysis.

### Reading a generator

The badge shows units owned. Tap an idle green bar for a manual survey. Its amount is fixed on launch. Buying more units while it runs affects the next survey. A manager starts a continuous income stream. The green bar shows how much one cycle would produce at the current rate, including milestone, Garden, mastery, grant and active Focus effects. The countdown uses game time since the hire, modulo cycle duration. A floating number marks each visible completion. It never credits RP. A rate change during a cycle can make that full-cycle quote differ from actual earnings for the mixed interval. Background settlement still uses the existing offline rules.

The thinner blue bar shows units owned, the next target, the multiplier applied at that target and its one-time PD award. A possible later experiment would turn milestones into shorter cycles. It would need a separate balance review and timing tests. For now all durations, multipliers, costs and awards are unchanged.

Hire times are a device preference per save and region. They survive closing and reopening on that device. A version-3 backup has no individual hire dates. On a fresh device or for older rows we use game time zero, with the saved final-manager time where available. This only affects bar position. Save validation and backups are unchanged.

### Visits and study

After a minute away, tap the five-second welcome message to expand it, or turn it off in Settings. Dismissing a Debrief chip only hides that receipt. Find the offer under **Study → Offers** until it expires. The palette follows the system theme.

Scheduled reviews favor directions without a clean win and avoid repeating the last layout. Image-only prompts require stage 3. Seven layouts mix English, kana, typing and original illustrated field marks. The course has 150 attributed origin notes. Expand **Name origin** in a preview or after an answer. **Dex → Word bank** gathers parts from names you have seen. **Study → Practice → Word parts** is unscored in both directions. See [attribution and reuse](ATTRIBUTION.md).

No character sprites are bundled. The optional **data/illustrations.json** maps item IDs to art and front image URLs for artwork you supply and can use. The PWA caches these on demand. A failed image shows a kana initial in the list or the original mark where revealing kana would give away the answer.

## Publishing

GitHub Pages serves the **docs/** directory on **main**. After editing the source run **node build.mjs** and commit the regenerated directory and portable HTML alongside the changes. The site uses relative asset paths so it works under the project URL.

## Reproduce

The build, data import from the snapshot, headless runs, server and core tests use Node 24 directly.

```sh
node src/import.ts --sync
node src/validate.ts
node src/simulate.ts --write
node src/compare.ts --write
node --test test/*.test.ts
node build.mjs
```

For the optional browser and static checks, install the development dependencies in **package.json**. The browser test uses installed Chrome by default. Set `CHROME_CHANNEL` to select another Playwright Chromium channel. The disposable test context uses an isolated clipboard stub so the user's clipboard is untouched.

```sh
npm install
npm run typecheck
node test/browser.mjs
node test/visual.mjs ../kotoba-captures
```

The visual test uses a disposable browser profile, a seeded quiz session, a fixed clock and synthetic saves. It checks phone and desktop layouts in both themes, minimum target sizes, toast behavior while typing, manual and managed cycles, and exports screenshots and session.json. The cycle tests compare summed visible RP labels with the actual per-row wallet delta over eight cycles, allowing half a thousandth of an RP per label.

The importer rebuilds **data/course.json** from **data/species.json** and the ordered hint manifest. The `--sync` flag replaces the matching course in the config after validation. To refresh from the PokeAPI species endpoint, use `node src/import.ts --live --refresh --out candidate.json` with network access. Review upstream differences before syncing. Fixture rebuilds remain independent of the live network.

## Files and checks

| Path | Purpose |
|---|---|
| data/config.json | Region rosters and frozen economy, with the local course embedded |
| data/source.json | PokéAPI table path, source blob and locale keys |
| reference/frozen.json | v0.3 config with the course items and dex lists omitted |
| reference/appendix-a.md | Original byte-checked opening ledger |
| reference/v3-save.json | Synthetic fixture emitted by the v0.3 code with a pending round and a Debrief |
| reference/v0.3-design.md | Archived design for historical context. The v0.3.1 report supersedes sample roster sizes and study timing |
| reports/quiz.csv | 690 sweep runs plus 16 production-setting queue runs |
| reports/daily.csv | Per-date quiz and mastery histories for the 46 production-setting cases |
| reports/regions.csv | The 690 one-round comparison cases |
| reports/sweep.csv, reports/results.json | Original-format Greenbelt matrix with extra learning metrics |
| reports/rosters.json, reports/traces.json | Production-setting comparisons and Greenbelt event traces |
| reports/compare.json | Additional historical sensitivity and grant experiments |
| test/core.test.ts, test/update.test.ts | Economy, study, import, save, ledger and simulation acceptance cases |
| test/browser.mjs | Chrome checks for offline startup, return, copy and restore, Lab, responsive widths and standalone play |
| test/cycles.test.ts | Per-row wallet reconciliation, launch snapshot and phase across reload |
| test/presentation.test.ts, test/visual.mjs | Review variants, practice, aliases, origins, screenshots and UI checks |
