## Appendix A · Frozen opening fixture

The following section is the v0.1.0 ledger, preserved as supplied. Its times are minutes and seconds. §3 inside the fixture refers to the original opening.

## 3. First 30 minutes

This is a reproducible purchase schedule for balance testing. It is deliberately relaxed after the opening. A player can buy earlier, leave at any time or ignore Study. All times are elapsed minutes and seconds. Where two actions share a timestamp, settle the preceding interval first, then take the listed actions in order.

### The first 15 seconds

| Time | Player action | Result |
|---|---|---|
| 00:00 | Spend the starting 10 RP on G1 and tap Survey. | 0 RP. One five-second bar starts. |
| 00:05 | Receive 5 RP and tap again. | 5 RP. Show the manager price. |
| 00:10 | Receive 5 RP and tap again. | 10 RP. Highlight the upcoming hire. |
| 00:15 | Receive 5 RP and hire the manager for 15 RP. | 0 RP, 1 RP/s and a running PD clock. The player may close the app. |

### Baseline ledger with zero quizzes

“G1 → 4” means reach four total units. Use one or more purchases at that instant. In a “+ hire” row, buy the first unit before hiring. Gain covers the preceding interval. Paid includes all RP purchases and hires at that time. The final three columns show balances and rate **after** the action. KP stays at zero.

| Time | Action | RP gained | RP paid | RP left | RP/s | PD left |
|---|---|---:|---:|---:|---:|---:|
| 00:30 | G1 → 2 | 15 | 12 | 3 | 2 | 0 |
| 00:45 | G1 → 4 | 30 | 30 | 3 | 4 | 0 |
| 00:50 | G1 → 5 · first milestone | 20 | 18 | 5 | 10 | 2 |
| 01:05 | G1 → 10 · G2 opens | 150 | 139 | 16 | 40 | 5 |
| 01:20 | G2 → 1 + hire | 600 | 450 | 166 | 45 | 4 |
| 01:35 | G1 → 15 | 675 | 275 | 566 | 65 | 4 |
| 01:50 | G1 → 20 | 975 | 551 | 990 | 85 | 4 |
| 02:05 | G1 → 25 | 1,275 | 1,106 | 1,159 | 205 | 9 |
| 02:15 | G2 → 5 | 2,050 | 1,724 | 1,485 | 250 | 11 |
| 02:35 | G2 → 10 · G3 opens | 5,000 | 4,071 | 2,414 | 400 | 14 |
| 03:00 | G3 → 1 + hire · offer study | 10,000 | 9,000 | 3,414 | 440 | 11 |
| 03:30 | G1 → 35 | 13,200 | 6,689 | 9,925 | 520 | 12 |
| 04:00 | G1 → 40 | 15,600 | 8,982 | 16,543 | 560 | 12 |
| 04:45 | G3 → 5 | 25,200 | 34,456 | 7,287 | 920 | 14 |
| 05:30 | G1 → 45 | 41,400 | 18,062 | 30,625 | 960 | 14 |
| 06:15 | G1 → 50 | 43,200 | 36,329 | 37,496 | 1,800 | 23 |
| 06:30 | Open Camp · 8 h cap | 27,000 | 30,000 | 34,496 | 1,900 | 15 |
| 07:05 | G2 → 15 | 66,500 | 8,185 | 92,811 | 2,000 | 15 |
| 07:45 | G2 → 25 | 80,000 | 49,569 | 123,242 | 2,700 | 20 |
| 08:20 | G3 → 10 · G4 opens | 94,500 | 81,372 | 136,370 | 3,900 | 23 |
| 09:05 | G4 → 1 + hire | 175,500 | 180,000 | 131,870 | 4,200 | 17 |
| 09:50 | Open Garden · focus G3 | 189,000 | 30,000 | 290,870 | 5,100 | 10 |
| 11:00 | G3 → 15 | 357,000 | 163,663 | 484,207 | 6,300 | 10 |
| 12:00 | G3 → 20 | 378,000 | 329,181 | 533,026 | 7,500 | 10 |
| 13:25 | G3 → 25 | 637,500 | 662,100 | 508,426 | 14,700 | 16 |
| 15:00 | G4 → 5 | 1,396,500 | 689,086 | 1,215,840 | 17,400 | 18 |
| 16:40 | Open Nursery · start hatch | 1,740,000 | 1,000,000 | 1,955,840 | 18,150 | 7 |
| 18:40 | G4 → 10 · G5 opens | 2,178,000 | 1,627,363 | 2,506,477 | 27,150 | 11 |
| 21:15 | G5 → 1 + hire · close app | 4,208,250 | 3,000,000 | 3,714,727 | 29,550 | 2 |
| 26:15 | Return · G5 → 5 | 8,865,000 | 11,484,763 | 1,094,964 | 51,150 | 5 |
| 28:00 | G4 → 15 | 5,370,750 | 3,273,205 | 3,192,509 | 57,150 | 6 |
| 30:00 | Read summary · keep saving | 6,858,000 | 0 | 10,050,509 | 57,150 | 6 |

**What the player sees.** At 03:00, Study offers a three-name field note. At 06:30, the two sites present a short-session versus overnight choice. Camp comes first in this example so the player can leave without losing a night. At 09:50, Garden adds 100 RP/s from the site and 800 RP/s from the G3 assignment. At 16:40 the first hatch starts. At 21:15, close the app for exactly five minutes. On return, credit **8,865,000 RP and 1 PD** automatically. At 30:00, the hatch has 46:40 remaining. The next major goal is the Fossil Lab.

**Accounting check.** Starting 10 RP + 32,780,905 produced − 22,730,406 spent = **10,050,509 RP**. Milestones give 45 PD and the shared clock gives 9. Managers consume 20 and three facilities consume 28, leaving **6 PD**. Final units are 50 / 25 / 25 / 15 / 5 with all five managers.

### Optional study route using the same purchase times

| Time | Action | KP after | Difference from baseline |
|---|---|---:|---|
| 03:00–03:30 | Preview the first three entries and answer the three kana-to-name prompts correctly on first try. | 4 | Production continues. The 30 seconds are an example, with no quiz timer. |
| 03:30 | Make the scheduled purchase and spend 3 KP on Focus. | 1 | Double managed RP from 03:30 up to 08:30, including new purchases. |
| 08:30 | Focus ends. | 1 | Extra RP equals the base production over those five minutes, **432,400**. |
| 13:35–14:05 | Review the same three entries in reverse. All are due by 13:30. Three correct first tries. | 5 | No new entries needed. |
| 26:15 | After automatic offline credit, spend 4 KP on Return Match, then make the scheduled purchase. | 1 | Extra **8,865,000 RP**. PD and hatch time stay unchanged. |
| 30:00 | Compare the same holdings. | 1 | **19,347,909 RP**, 57,150 RP/s and 6 PD. |

**A decision the bonus enables.** At 26:15 the study route has 10,392,464 RP after reaching five airships. Units six and seven cost 8,648,837 together. Buying both immediately raises output by 9,600 RP/s. With the scheduled 28:00 purchase, this alternative ends at **12,859,072 RP and 66,750 RP/s**. Keeping cash for the Lab is also viable.
