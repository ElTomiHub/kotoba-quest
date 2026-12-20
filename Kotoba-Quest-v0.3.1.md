# Kotoba Quest v0.3.1
## Kanto study load and visit pacing

**Two five-minute check-ins a day can cover all 76 Greenbelt names by the end of the volume.** That takes 51 minutes of quizzes over 14 days, or **3.64 minutes a day**. With one round at each visit, that same player spends 1 minute a day on quizzes and masters 21 names. A full dex is optional.

The simulation assumes every first answer is correct and takes 10 seconds. These times exclude preview reading, feedback and menu navigation. Learners who miss questions or take longer to type will need more time. At 15 seconds per answer, the same 306 answers alone would take 76.5 minutes. That arithmetic does not predict completion with a different review schedule.

## What stayed fixed

The balance version remains **0.3.0**. The only content changes in the configuration are the course items and the two dex lists. The offline tail remains **35%**, with a 300-second full-rate reserve and a 24-hour RP cap. The tail foreground multiplier is 2.8571×. The original eight-hour probe at the end of Appendix A gives 2.8029× effective productivity and a night multiple of 17.9134×.

- All 115 Greenbelt no-study runs matched every field present in the previous saved results. With no quizzes, two visits take 15.00 days and three visits take 14.33 days.
- Appendix A has no diff. All 32 checkpoints and the original file digest pass.
- Costs, PD sources, bonus tiers, grants, timers, six daily introductions, review delays and the 16 KP daily cap are unchanged. Trade max runs the existing Lab exchange in bulk. The simulated buyer continues to buy single analyses only when needed to file pages.
- Each region still pays `floor(2000 × mastered / rosterSize)` basis points on automated RP. A Gold word counts once. An existing 12/12 Greenbelt player keeps all twelve achievements and moves to 12/76, or +3.15%. Previously earned RP stays in the wallet. The first return settles the saved absence with the prior bonus before applying the new fraction.

## One scheduled round per visit

These are the original sweep rules at 35%, with no KP spent. A round contains up to three questions. Completion means filing the fifth page. Values are rounded for display.

| Daily visits | Greenbelt days | Quiz min/day | Mastered / 76 | Tideglass days | Quiz min/day | Mastered / 75 |
|---|---:|---:|---:|---:|---:|---:|
| One 16-hour foreground session | 8.47 | 0.53 | 6 | 10.00 | 0.50 | 9 |
| Two × 5 min | 14.50 | 1.00 | 21 | 17.00 | 1.00 | 24 |
| Three × 5 min | 14.00 | 1.50 | 30 | 16.33 | 1.50 | 33 |
| Overnight only, one × 5 min | 16.00 | 0.50 | 12 | 18.00 | 0.50 | 12 |
| Scroll-replacer, six × 3 min | 13.38 | 2.99 | 59 | 15.38 | 2.99 | 62 |

In Greenbelt, two daily visits previously took 14 days with study. They now take 14.5. Three visits moved from 13.33 to 14 days. The larger denominator builds the same maximum bonus more gradually. The two-visit run ends at +5.52% and the three-visit run at +7.89%.

## Continuing through available rounds

The second policy starts another scheduled round while the same visit has at least 30 seconds left and there are due or new names available. It uses the same six-name daily limit and keeps the original visit lengths. Reviews continue to build mastery after the KP cap. There is no continuous training experiment for the 16-hour session.

| Region and visits | Days | Quiz min/day | Peak min on a Tokyo day | Mastered | With Debrief, days | With Debrief, min/day | With Debrief, mastered |
|---|---:|---:|---:|---:|---:|---:|---:|
| Greenbelt · twice | 14.00 | 3.64 | 5.00 | 76/76 | 11.00 | 3.55 | 60/76 |
| Greenbelt · three | 13.67 | 3.73 | 5.00 | 76/76 | 10.67 | 3.75 | 60/76 |
| Greenbelt · overnight | 15.00 | 3.40 | 4.67 | 76/76 | 12.00 | 3.33 | 60/76 |
| Greenbelt · scroll | 13.25 | 3.85 | 5.00 | 76/76 | 10.13 | 3.85 | 60/76 |
| Tideglass · twice | 16.00 | 3.41 | 5.00 | 75/75 | 12.50 | 3.68 | 72/75 |
| Tideglass · three | 15.67 | 3.48 | 5.00 | 75/75 | 12.00 | 3.83 | 72/75 |
| Tideglass · overnight | 17.00 | 3.21 | 4.50 | 75/75 | 14.00 | 3.43 | 72/75 |
| Tideglass · scroll | 15.13 | 3.54 | 5.00 | 75/75 | 12.00 | 3.71 | 66/75 |

**Pacing decision.** Keep both rosters. In the twice-daily Greenbelt run, mastery reaches 18 on Tokyo day 4, 36 on day 7, 54 on day 10, 72 on day 13 and 76 on day 14. Debrief can finish the book before the introduction schedule reaches every name. A 76-word roster requires at least 13 Tokyo dates just to introduce everyone. The visit screen therefore celebrates zero due reviews independently of optional new names and dex completion.

## Sweep and units

The main matrix contains 690 runs across two regions, five schedules, three plans and 23 efficiencies. Sensitivity runs use 9%, every whole percent from 15 through 35, and 33.34%. Each uses an isolated configuration copy. The app ships at 35%. The additional 16 runs at 35% vary the round policy only.

| Tested tail | Foreground / tail | Eight-hour night multiple | Greenbelt days, twice daily | Quiz min/day | Mastered |
|---|---:|---:|---:|---:|---:|
| 15% | 6.6667× | 7.9760× | 20.0 | 1.00 | 26 |
| 20% | 5.0000× | 10.4604× | 18.5 | 1.00 | 24 |
| 25% | 4.0000× | 12.9447× | 17.0 | 1.00 | 24 |
| 30% | 3.3333× | 15.4290× | 15.5 | 1.00 | 23 |
| 33.34% | 2.9994× | 17.0886× | 15.0 | 1.00 | 22 |
| **35%** | **2.8571×** | **17.9134×** | **14.5** | **1.00** | **21** |

This excerpt uses a single round per visit and no spending. A smaller tail leaves more calendar days to study. It also increases the foreground advantage. No sensitivity setting is applied to a save.

- `reports/quiz.csv` includes all 706 runs. Filter `tailPct = 35`, then choose `roundPolicy` of `one` or `queue`. The plans are `plain` for no quizzes, `study` for keeping KP and `debrief` for redeeming eligible offers when affordable.
- `quizMinPerDay = questionCount × 10 ÷ 60 ÷ (finishSec ÷ 86400)`. The denominator includes the last partial day. Thus a nine-round run over 8.47 elapsed days averages 0.53 minutes per day even though each individual session takes 0.50 minutes of quizzes. Quiz minutes are included within `attentionMin`.
- `reports/daily.csv` lists actual answer counts, quiz minutes, cumulative seen, mastered and Gold by Tokyo date for all 46 production-setting cases. The clock starts at 09:00 JST. Visit offsets in hours are 0 and 12, 0/8/16, or 0/3/6/9/12/15. A final visit may bind immediately with zero answers.
- `nightMultiple` is eight-hour absence RP divided by lifetime earned RP at the fixed Greenbelt ledger checkpoint before departure. `nightWithDebrief` includes the potential restoration. Both regions reuse that control. `firstVisitNight` uses each run's own first visit. The PD percentage columns divide gross intake by source before spending.
- Region 2 is an isolated fresh start with its own prices and roster. These runs exclude permit time, carried KP and grants. Greenbelt remains the playable vertical slice.

## Course and save compatibility

The local course contains National Dex 001–151 exactly once, in number order. Greenbelt starts with the same twelve names as v0.3. Tideglass Coast includes both Nidoran signs. The two lists are disjoint. The old sample of non-Kanto names is outside this course.

The source is the [PokéAPI species names table](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv). The checked-in extract records the source blob in `data/source.json`. The importer reads Japanese kana and English names, derives the romaji from kana and makes doubled-vowel aliases. It retains written vowel sequences and uses macrons for the long sound mark.

**Save → Copy save to clipboard** copies a versioned JSON snapshot. To move devices, paste into **Restore a backup**, choose **Check backup**, verify the timestamp and balances, then choose **Replace save**. A failed check leaves the current game intact. A backup replaces the local snapshot. Balances never merge. The previous raw version-3 station format remains readable.

**Station → Visit summary** opens on demand and after at least one minute away, even when no RP was earned. It shows outstanding reviews, optional names, the next scheduled review when available and a shortcut back to an unfinished round. **Atlas → Fossil Lab → Trade max** previews the count, total RP, PD award and remaining RP. A changed price or count requires a new quote.
