# Kotoba Quest

**[Play Kotoba Quest](https://eltomihub.github.io/kotoba-quest/)** · v0.6.0

Catch Pokémon by reading their Japanese names. Swipe along the Trail, evolve what you catch, win gym battles and grow your research station.

Progress lives in your browser. To bring a save from Kana Fieldwork v0.3.1, use **Save → Copy save to clipboard** there, then **Save → Restore a backup** here. Existing version-3 saves are upgraded in place.

## The Trail

The game opens on the Trail, a walk of 12 cards. Read or hear a Japanese name to catch the Pokémon, then swipe up. The mouse wheel, arrow keys and keys 1 to 4 also work.

* **First meetings** show the reading above each character. Later meetings hide it.
* **Due words come first.** A due word's first answer is its normal review. Every other meeting is free and leaves the review dates, stages and mastery alone. The six learning places are unchanged.
* **A miss** compares both names and gives one more try. A second miss ends the meeting. A shiny gives one extra try.
* **Shinies** have a 1 in 60 chance, and the 120th meeting in a row without one is certain. **Settings → How the odds work** lists every chance.
* **A combo** of clean catches raises the odds of rare Pokémon. A berry saves it once.
* **Camp** ends each walk. **Settings → Your last walks** keeps a private log of walks, minutes and names read.
* **Return chest.** Clean catches also recover the RP missed while away.

## Growing, gyms and goals

* **Hearts and candy.** Every catch gives candy to the whole family. Clean first-try reads grow hearts at 1, 3, 6, 10 and 15 reads. KP also buys candy in the Dex.
* **Evolution** costs 12 candy for a first form and 30 for a second, plus two hearts. Read the new name to finish. The earlier form stays in the Dex.
* **Crew.** Tap the equipment picture on the Station to give a caught Pokémon a job. Its bonus depends on hearts, rarity and form, and applies to that row only.
* **Gyms.** Each region has five. They open as the regional Dex fills. Answers are attacks: speed, combo, power and type decide the damage, and a miss or slow answer lets the rival strike. Types are shown in Japanese. Battles never change the review schedule, and losing costs nothing.
* **Goals.** Three at a time with no deadline. A finished set is replaced on a later day.
* **Card words** from the TCG course appear on the Trail under the normal review rules. Turn them off in Settings.

The rules live in **src/bond.ts**, **src/gym.ts**, **src/goals.ts**, **src/lab.ts** and **src/drill.ts**, and their screens in the matching **view** files. Saves from 0.4 are upgraded when opened: past catches count as candy and clean reads.

Add `#station` to the address to open on the Station instead. The rules live in **src/trail.ts**, the cards in **src/trailview.ts** and the sounds in **src/feel.ts**. **data/wild.json** holds a rarity and color for each Pokémon, derived from the PokéAPI species table, with its types and earlier form. **data/types.json** is the type chart.

## What's included

This package includes the portable game, an installable PWA, TypeScript source, 251 Pokémon names, 69 Japanese TCG terms and a reproducible simulator of the station economy. See the [current 35% results](reports/personal-35.md) and [two-visit results](reports/courses.md). Play through Greenbelt, Tideglass Coast and Johto.

## Play and keep your progress

Open **Kotoba-Quest.html** in a modern browser for the portable edition. The filename stays stable for existing file-based saves. It makes no network requests for course data. File-based storage can depend on the browser and file location. Copy your save before moving a file or clearing browser data.

For the PWA, extract the full archive and run the following in this directory with Node 24.

```sh
node serve.mjs
```

Open [the station on this computer](http://127.0.0.1:4173/). The server listens only on loopback. The PWA caches its assets after the first successful load. The portable file has no service worker. To install on a separate device, serve the contents of **docs/** from an HTTPS origin.

### Upgrading from v0.3

1. Keep the old files and save until you have confirmed your progress. Close any old tabs. A PWA on the same browser, origin and port reads the same version-3 save. Reload after the new service worker activates if an older copy is still visible.
2. To move a v0.3 portable save to the new standalone file, keep the old path and name for the new file after backing up the original file, using the same browser and profile. If the browser isolates file storage, open the old game and copy the value of `kana.fieldwork.v3` from the browser's Local Storage panel. The new version accepts that raw JSON.
3. Use **Save → Save a backup file**, and **Open a backup file** on the destination. You can also use **Copy save to clipboard**. If the browser denies access, copy the selected text. On the destination, paste into **Restore a backup**, then choose **Check backup**. Review the date and balances before **Replace save**. Copy the destination's current save first if you want to keep it.

A backup has format `kana-fieldwork`, backup version 1, game version 3 and economy version 0.3.2. This build also imports economy 0.3.0. It includes the pending question and already-awarded answers. It contains no executable content, account credentials or external account link. Local backups are editable, unencrypted game data. Validation checks compatibility and structural integrity. A backup is not proof of fair play.

### First visit

The game opens on the Trail. At the Station, start the notebook and run three five-second surveys to hire the first manager. **Trade max** becomes available after opening the Fossil Lab.

### Reading a generator

The badge shows units owned. Tap an idle green bar for a manual survey. Its amount is fixed on launch. Buying more units while it runs affects the next survey. A manager starts a continuous income stream. The green bar shows how much one cycle would produce at the current rate, including milestone, Garden, mastery, grant and active Focus effects. The countdown uses game time since the hire, modulo cycle duration. A floating number marks each visible completion. It never credits RP. A rate change during a cycle can make that full-cycle quote differ from actual earnings for the mixed interval. Background settlement still uses the existing offline rules.

The thinner blue bar shows units owned, the next target, the multiplier applied at that target and its one-time PD award. A possible later experiment would turn milestones into shorter cycles. It would need a separate balance review and timing tests. Generator durations, multipliers, costs and awards are unchanged.

Hire times are a device preference per save and region. They survive closing and reopening on that device. A version-3 backup has no individual hire dates. On a fresh device or for older rows we use game time zero, with the saved final-manager time where available. This only affects bar position. The backup includes live mastery, partner selection, training and Debrief progress. Existing groups larger than six keep their places. The former daily setting is ignored.

### Reviews

The Trail runs the review schedule. A name returns after 10 minutes, then 1, 3, 7, 14 and 30 days. Up to six names are learned at once, and each first mastery opens another place. The 69 card game terms follow the same rules with four question types. Mastered names add up to 20% station income in their region, and card terms up to 5% more.

### Lab

* **Boosts** cost KP. Each purchase doubles the price, which halves again after a set time. There is no hard cooldown or daily limit. A closed button always says why.
* **Upgrades** are permanent: shiny odds, candy, battle power, Trail RP and berry space.
* **Practice** has eight ten-question exercises, including look-alike kana, types and listening. They never change KP, reviews or hearts.

### Dex and Atlas

* **Dex** filters the region's Pokémon and shows growth, evolution and memory on one sheet. Track one Pokémon to meet it more often. Filling the Dex pays rewards.
* **Atlas** holds the goals and gyms, the habitat facilities and pages, and travel to the next region. After binding a volume the permit takes 36 hours. Each mastered name saves two hours and Gold saves another, down to 12 hours.

The Study tab, Debrief and field partner ended with 0.6. A round left open there is dropped and its words stay due on the Trail. The simulator and its reports still model the older study rounds and boost prices.

**Settings → Load PKMN.NETSR4.zip** installs the 251 Black and White front sprites locally for offline use. The archive stays on the device. The web build uses the matching PokéAPI series when a local pack is absent and caches images on demand. The supplied personal HTML edition embeds the 251 PNGs. No sprites or sprite ZIPs are committed to this repository. If the two image sources fail, a kana monogram appears where safe, or an anonymous mark to avoid giving away an answer.

## Publishing

GitHub Pages serves the **docs/** directory on **main**. After editing the source run **node build.mjs** and commit the regenerated directory and portable HTML alongside the changes. The site uses relative asset paths so it works under the project URL.

## Reproduce

The build, data import from the snapshot, headless runs, server and core tests use Node 24 directly.

```sh
node src/import.ts --sync
node src/validate.ts
node src/personal.ts --write
node src/course-sweep.ts --write
node --test test/*.test.ts
node build.mjs
```

For the optional browser and static checks, install the development dependencies in **package.json**. The browser test uses installed Chrome by default. Set `CHROME_CHANNEL` to select another Playwright Chromium channel. The disposable test context uses an isolated clipboard stub so the user's clipboard is untouched.

```sh
npm install
npm run typecheck
node test/browser.mjs
node test/trail.mjs
node test/layout.mjs ../study-captures
node test/visual.mjs ../kotoba-captures
```

The layout test checks purchases, focus, scroll position, the return message and every Lab, Dex and Atlas view. It uses a Layout Instability observer in Chromium at 320×568, 360×640, 390×844 and 1280×900 in both themes, and rejects total shift over 0.02. The trail test plays walks, evolution, a gym battle, Lab purchases and an exercise with real input.

The visual test uses a disposable browser profile, a seeded quiz session, a fixed clock and synthetic saves. It checks phone and desktop layouts in both themes, minimum target sizes, answer selection while the return message is visible, manual and managed cycles, and exports screenshots and session.json. The cycle tests compare summed visible RP labels with the actual per-row wallet delta over eight cycles, allowing half a thousandth of an RP per label.

For an optional full historical parameter sweep, run **node src/simulate.ts --write** and **node src/compare.ts --write**. These write to **reports/current/**. To exercise the ZIP reader and offline images, give **test/visual.mjs** the original ZIP path as its second argument after the capture directory.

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
| reports/personal-35.csv | Current five schedules with two quiz policies |
| Archive · reports/quiz.csv | 690 sweep runs plus 16 production-setting queue runs |
| Archive · reports/daily.csv | Per-date quiz and mastery histories for the 46 production-setting cases |
| Archive · reports/regions.csv | The 690 one-round comparison cases |
| Archive · reports/sweep.csv, reports/results.json | Original-format Greenbelt matrix with extra learning metrics |
| Archive · reports/rosters.json, reports/traces.json | Production-setting comparisons and Greenbelt event traces |
| Archive · reports/compare.json | Additional historical sensitivity and grant experiments |
| test/core.test.ts, test/update.test.ts | Economy, study, import, save, ledger and simulation acceptance cases |
| test/browser.mjs | Chrome checks for offline startup, return, copy and restore, Lab, responsive widths and standalone play |
| test/cycles.test.ts | Per-row wallet reconciliation, launch snapshot and phase across reload |
| test/presentation.test.ts, test/visual.mjs | Review variants, practice, aliases, origins, screenshots and UI checks |
| test/learning.test.ts | Unlocks, old saves, changing mastery, repeat reviews and partner training |
| test/personal.test.ts | Answer shares, no double rewards, practice, cache rollover, Focus and both 35% policies |
