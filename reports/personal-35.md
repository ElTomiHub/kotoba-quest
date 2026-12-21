# Kotoba Quest · Greenbelt at 35% offline efficiency

**Two five-minute visits a day finish in 8.5 days when the player pursues full recovery, or 13 days with three questions per visit.** The earlier Debrief run took 12.5 days. The previous two-week design target is now closer to the lighter study routine.

## Recover first, then earn KP

The player answers until recovery finishes, then answers up to three more questions for KP. A visit ends on time even with an unfinished offer. All five finish-time changes exceed 10%.

| Schedule | Previous days | New days | Change | Over 10% | KP earned | Cache PD | Quiz min/day |
|---|---:|---:|---:|---:|---:|---:|---:|
| Active all day | 8.13 | 6.65 | -18.2% | **Yes** | 28 | 100 | 2.93 |
| Two visits | 12.50 | 8.50 | -32.0% | **Yes** | 67 | 124 | 5.71 |
| Three visits | 11.67 | 7.00 | -40.0% | **Yes** | 83 | 164 | 8.55 |
| Overnight only | 15.00 | 12.00 | -20.0% | **Yes** | 47 | 92 | 2.61 |
| Six short visits | 12.13 | 6.63 | -45.4% | **Yes** | 89 | 158 | 17.36 |

**The largest workload is six short visits.** Each visit lasts 180 seconds. The final 16-answer pool alone needs 160 seconds at the modeled pace. It can leave time for only two KP answers. Across the volume, 604 out of 690 questions went to Debrief. The simulated 17.36 quiz minutes per day leave very little room for navigating the app.

## Keep the old three-question budget

This comparison holds the previous question budget fixed. The player chooses recovery whenever offered. None of these changes exceed 10%.

| Schedule | Previous days | New days | Change | Over 10% | KP earned | Cache PD | Quiz min/day |
|---|---:|---:|---:|---:|---:|---:|---:|
| Active all day | 8.13 | 8.16 | +0.4% | No | 4 | 4 | 0.55 |
| Two visits | 12.50 | 13.00 | +4.0% | No | 4 | 4 | 1.00 |
| Three visits | 11.67 | 12.33 | +5.7% | No | 4 | 4 | 1.50 |
| Overnight only | 15.00 | 15.00 | 0.0% | No | 4 | 4 | 0.50 |
| Six short visits | 12.13 | 12.00 | -1.0% | No | 4 | 4 | 3.00 |

Three correct answers buy three shares. At the first tier, that covers three quarters of a pool. At the last tier it covers less than a fifth. With this strict recovery-first choice, only the opening round earns KP, so every schedule earns 4 KP and exchanges it for 4 PD. A player can always choose ordinary Study instead.

**Recommendation.** Keep recovery optional. The Offers panel now estimates the time needed before a player starts. I would test a shorter final tier if restoring the previous short-visit experience matters. The shipped requirements remain 4, 8 and 16.

## Method

- The comparison baseline predates answer-based Debrief. The [previous result rows](../reference/previous-35.json) come from [the prior release](https://github.com/ElTomiHub/kotoba-quest/commit/2e578202ac157062f84db485a69fb23f011719ec), using its Debrief policy. Changes use unrounded elapsed seconds. Negative values mean an earlier finish. The flag is strictly greater than 10% in absolute value.
- Greenbelt has 76 names. Six names are initially available. Each first mastery unlocks another name. The model skips optional field partner training. Sessions start at 09:00 JST. Active means 16 foreground hours and eight away. Two and three visits are five minutes each, 12 or eight hours apart. Overnight only is one five-minute visit. Six three-minute visits start at offsets 0, 3, 6, 9, 12 and 15 hours.
- A seeded run (79) assumes correct first tries and ten seconds per question. Scheduled reviews take priority, then introductions, then weak-name practice. Quiz minutes per day use actual elapsed time through binding the fifth page. The model counts quiz time inside each visit and does not charge separate navigation or preview time. It is an optimistic scenario.
- Whenever affordable and eligible, the player uses Data Cache first and then Focus. Supply Drop and Hatch Assist are unchanged and unused in this comparison. The old run spent KP on the old Debrief. Changes include the new spending choices and study workload. They cannot be attributed to the daily KP cap alone.
- KP earned and Data Cache PD are totals to completion. Each run checks RP, PD and KP conservation. The 35% tail, full-rate reserve, generator costs, facility costs, PD clock, mastery bonus and review delays are unchanged.

Run `node src/personal.ts --write` on Node 24 to reproduce the [full CSV](personal-35.csv). See the [Appendix A notes](../reference/appendix-a-notes.md) for the revised rules.
