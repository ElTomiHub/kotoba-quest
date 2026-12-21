# Two five-minute visits per day

**Johto took 11.5 days** in the full-recovery simulation. With a budget of three answers per visit it took about 17 days. These are estimates for a fresh region, measured from entry to filing the fifth page. Permit time before entry is separate.

| Region | Names only | Alternating courses | Quiz minutes/day, alternating | Pokémon / terms mastered | Combined study bonus at finish |
|---|---:|---:|---:|---:|---:|
| Greenbelt | 8.5009 d | 8.5012 d | 5.74 | 15 / 6 | +4.38% |
| Tideglass Coast | 10 d | 10 d | 5.68 | 17 / 3 | +4.74% |
| Johto | 11.5 d | 11.5 d | 5.58 | 22 / 6 | +4.84% |

## How to read the differences

A visit begins every 12 hours. The player recovers as much RP as possible, then answers up to three more questions for KP within the five-minute window. The same generator, facility, Lab, Data Cache and Focus choices apply in all runs. In the mixed runs, visits alternate courses, starting with Pokémon. A pending round keeps its course. Each answer is correct and takes ten seconds. Audio playback, reading the examples and navigating between views add no extra time in the model. The comparison uses seed 79 and 35% tail efficiency. Each region starts with an empty notebook and no grants to isolate the template. Actual carryover, errors and spending choices will change the result.

The second course trades some regional mastery for term mastery. In Greenbelt the mixed run took 20 seconds longer than names alone. Disabling just the term multiplier in that same rotation took 10 seconds longer than the mixed run. The other two volumes finished on the same visit for all three strategies. A small RP gain can save a whole visit when a filing threshold falls near the end of a session. With only three answers per visit, mixed Greenbelt took 13.0003 days with the term multiplier and 13.5 days without it.

| Three answers per visit | Names only | Alternating, bonus disabled | Alternating, bonus enabled |
|---|---:|---:|---:|
| Greenbelt | 13 d | 13.5 d | 13.0003 d |
| Tideglass Coast | 15.5 d | 15.5 d | 15.5 d |
| Johto | 17 d | 17.0031 d | 17.0003 d |

## Caps and rounding

The regional name multiplier remains 1 + 20% × the mastered share of the region. The additional multiplier is 1 + 5% × the mastered share of 69 terms. Both count permanent Mastered and Gold badges once. Round each bonus down to basis points and round down again after multiplication. Full mastery yields 1.20 × 1.05 = 1.26. A player who only studies names gets the previous bonus. The 5% cap keeps terms optional and limits the extra benefit to a quarter of the regional cap. Card progress carries across regions and does not shorten permits.

Run `node src/course-sweep.ts --write` with Node 24 to regenerate the [18 cases](courses.csv). The [five-schedule comparison](personal-35.md) uses names only.
