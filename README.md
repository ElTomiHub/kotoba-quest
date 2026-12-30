# Kotoba Quest

**[Play Kotoba Quest](https://eltomihub.github.io/kotoba-quest/)** · v0.5.0

Learn katakana and Japanese card vocabulary in short rounds as your research station grows. Read Japanese names, match them to English, then tap the matching romaji reading. All quiz answers are multiple choice, including practice and Debrief. Check in twice a day or play at your own pace.

Progress lives in your browser. To bring a save from Kana Fieldwork v0.3.1, use **Save → Copy save to clipboard** there, then **Save → Restore a backup** here. Existing version-3 saves are upgraded in place.

## The Trail

The game opens on the Trail, a walk of 12 cards. Read or hear a Japanese name to catch the Pokémon, then swipe up. The mouse wheel, arrow keys and keys 1 to 4 also work.

* **First meetings** show the reading above each character. Later meetings hide it.
* **Due words come first.** A due word's first answer is its normal review. Every other meeting is free and leaves the review dates, stages and mastery alone. The six learning places are unchanged.
* **A miss** compares both names and gives one more try. A second miss ends the meeting. A shiny gives one extra try.
* **Shinies** have a 1 in 60 chance, and the 120th meeting in a row without one is certain. **Settings → How the odds work** lists every chance.
* **A combo** of clean catches raises the odds of rare Pokémon. A berry saves it once.
* **Camp** ends each walk. **Settings → Your last walks** keeps a private log of walks, minutes and names read.
* **Return chest.** Clean catches also recover the RP missed while away. The older Debrief remains under **Study → Offers**.

## Growing, gyms and goals

* **Hearts and candy.** Every catch gives candy to the whole family. Clean first-try reads grow hearts at 1, 3, 6, 10 and 15 reads. KP also buys candy in the Dex.
* **Evolution** costs 12 candy for a first form and 30 for a second, plus two hearts. Read the new name to finish. The earlier form stays in the Dex.
* **Crew.** Tap the equipment picture on the Station to give a caught Pokémon a job. Its bonus depends on hearts, rarity and form, and applies to that row only.
* **Gyms.** Each region has five. They open as the regional Dex fills. Answers are attacks: speed, combo, power and type decide the damage, and a miss or slow answer lets the rival strike. Types are shown in Japanese. Battles never change the review schedule, and losing costs nothing.
* **Goals.** Three at a time with no deadline. A finished set is replaced on a later day.
* **Card words** from the TCG course appear on the Trail under the normal review rules. Turn them off in Settings.
* **Practice room.** The former Study tab now opens from the Dex. The Trail covers the same reviews.

The rules live in **src/bond.ts**, **src/gym.ts** and **src/goals.ts**, and their screens in **src/gymview.ts**. Saves from 0.4 are upgraded when opened: past catches count as candy and clean reads.

Add `#station` to the address to open on the Station instead. The rules live in **src/trail.ts**, the cards in **src/trailview.ts** and the sounds in **src/feel.ts**. **data/wild.json** holds a rarity and color for each Pokémon, derived from the PokéAPI species table, with its types and earlier form. **data/types.json** is the type chart.

## What's included

This package includes the portable game, an installable PWA, TypeScript source, 251 Pokémon names, 69 Japanese TCG terms and a reproducible simulator. See the [current 35% results](reports/personal-35.md) and [Appendix A notes](reference/appendix-a-notes.md). The [earlier pacing report](Kotoba-Quest-v0.3.1.md) documents the previous balance. Play through Greenbelt, Tideglass Coast and Johto. File all five habitat pages in the Atlas. After binding, the permit starts at 36 hours. Each mastered regional name saves two hours and Gold saves another hour, down to 12 hours. On departure you can spend GP on grants or save them. Your notebook and KP travel with you. See the [two-visit results](reports/courses.md).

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

Start the notebook and run three five-second surveys to hire the first manager. Use **Ledger** for the separate 30-minute replay. The Study badge counts due reviews. Tap the Station’s study row for new names, reviews or a paused round. Each region starts with six names. Each first mastery unlocks one more, with no daily limit. The three free practice modes leave KP and scheduling unchanged. **Trade max** becomes available after opening the Fossil Lab and affording at least one analysis.

### Reading a generator

The badge shows units owned. Tap an idle green bar for a manual survey. Its amount is fixed on launch. Buying more units while it runs affects the next survey. A manager starts a continuous income stream. The green bar shows how much one cycle would produce at the current rate, including milestone, Garden, mastery, grant and active Focus effects. The countdown uses game time since the hire, modulo cycle duration. A floating number marks each visible completion. It never credits RP. A rate change during a cycle can make that full-cycle quote differ from actual earnings for the mixed interval. Background settlement still uses the existing offline rules.

The thinner blue bar shows units owned, the next target, the multiplier applied at that target and its one-time PD award. A possible later experiment would turn milestones into shorter cycles. It would need a separate balance review and timing tests. Generator durations, multipliers, costs and awards are unchanged.

Hire times are a device preference per save and region. They survive closing and reopening on that device. A version-3 backup has no individual hire dates. On a fresh device or for older rows we use game time zero, with the saved final-manager time where available. This only affects bar position. The backup includes live mastery, partner selection, training and Debrief progress. Existing groups larger than six keep their places. The former daily setting is ignored.

### Visits and study

After a minute away, tap the five-second welcome message to expand it, or turn it off in Settings. Dismissing a Debrief chip only hides that receipt. Find it under **Study → Offers** until the next absence of at least 60 seconds. Start a Debrief for RP, or study normally for KP. A clean Debrief answer pays one share immediately. Stop at any point. A partial recovery survives shorter trips. The next qualifying break replaces the remaining pool. The palette follows the system theme.

Scheduled reviews favor directions without a clean win and avoid repeating the last layout. Image-only prompts require stage 3. Seven layouts mix English, kana, romaji and Pokémon sprites. The course has 250 attributed origin notes. Expand **Name origin** in a preview or after an answer. **Dex → Word bank** gathers parts from names you have seen. **Study → Practice → Word parts** is unscored in both directions. See [attribution and reuse](ATTRIBUTION.md).

### Choose a course

In **Study → Course**, switch between **Pokémon names** and **Pokémon TCG (Japanese rules and card text)**. Finish or leave a pending drill first. The Study badge counts due items across both courses. The selected course supplies the questions for a shared Debrief pool. The rules for KP, paid practice, recovery and review timing are the same.

* **Pokémon names** has seven tap-only formats. Tap the speaker in previews and questions to hear Japanese at 0.85× speed. Turn on **Settings → Listen and choose** to add two more formats. They require a Japanese system voice. If playback fails, the screen gives a visual clue. The game never requires typing.
* **Card terms** covers the physical game. Learn the written form, then use furigana in previews, feedback, meaning questions and the Dex. Reading tests hide furigana. Choose meanings, written terms or kana readings, or supply the missing word in an original sentence. Each of the four directions needs a clean scheduled win. **Dex → Card terms** shows examples and sources for terms you have seen. See [all 69 terms and official references](reference/card-terms.md).
* Regional Pokémon mastery adds up to 20% RP. Mastering all 69 terms contributes up to another 5% on top, for a maximum study bonus of 26%. Card mastery is shared across regions and has no effect on the permit. Existing version-3 saves start with zero card bonus. No reset or conversion is needed.

### Unlocks and partner training

**New faces in Practice and Debrief.** When all six learning places are full, an unseen regional guest can join a round. Practice rotates guests through the remaining roster. Even when reviews fill a Debrief, the last recovery question leaves room for a new name. A guest earns the normal reward for that question and leaves the schedule unchanged. Only a first mastery opens a permanent place.

**Study** shows the next unlocked name. Due reviews go first. Reach stage 3 and answer all three question types cleanly in scheduled reviews to master a name. The first two successful reviews are spaced by ten minutes, then the next one is due a day later. The existing review waits still apply. Each first mastery adds one new name until the regional roster is exhausted. Midnight, Gold and repeat wins grant no extra names.

**Dex** shows live mastery separately from permanent badges. Before first mastery, the meter shows progress toward three stages and three clean directions, whichever is lower. Once mastered, a name starts at 100%. Each miss or reveal costs 25 percentage points. A correct first try restores 25, up to 100%. Scheduled reviews, Debrief, KP practice and partner training can all change this percentage. Regional mastery averages all names in that region, with unseen names at zero. Your badges, partner eligibility, RP bonus, permit progress and unlocked names are safe.

**Dex → Mastered or Gold name → Choose partner** selects a training partner. Use **Train together** on the Station, in the Dex or under **Study → Practice**. Each round mixes your partner with up to two other studied names with the lowest live mastery, breaking ties at random. Switching partners changes the guaranteed name. Training can restore lost mastery without changing review dates, stages, clean directions, KP or Debrief. Finish a pending round or leave practice first.

Once due reviews and unlocked introductions are done, **Practice round** offers unlimited KP rounds weighted toward weaker names. A miss can bring a review forward. Practice never awards a new badge or unlock. The three direction-specific drills and Word parts are unscored and leave live mastery unchanged.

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

The layout test checks purchases, unlocks, focus, scroll position, welcome and offer overlays, speech playback and fallback, complete rounds in both courses, and the term Dex. It uses a buffered Layout Instability observer in Chromium at 320×568, 360×640, 390×844 and 1280×900 in both themes. It rejects total eligible shift over 0.02 and checks that the preview, questions and feedback fit the viewport. An optional second argument is a local sprite JSON pack for screenshots. Test profiles use synthetic saves.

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
