# Appendix A notes for 0.3.2

The [original 30-minute ledger](appendix-a.md) and its 32 [numeric rows](rows.json) are preserved byte for byte. The no-study route still closes with 10,050,509 RP, 6 PD and 0 KP. No purchase time, price, milestone, rate or wallet entry changed.

The five-minute break in that replay uses the existing full-rate reserve. There is no missing RP and no Debrief at 26:15. The old Return Match example is archival. The current study route makes one Focus purchase and finishes at 10,482,909 RP and 5 KP. The longer cooldown never changes that opening.

## What applies after the opening

- KP has no daily or wallet ceiling. Earn one per correct first try and the existing one-point completion bonus for a full three-question KP round. Debrief questions never pay either bonus. A mixed round that included a Debrief answer cannot earn the completion point.
- New names default to six per Tokyo day. Choose 3–20. Lowering the setting never withdraws an introduced name. Raising it adds capacity immediately. Due reviews retain priority.
- Extra practice draws without replacement from seen names. Each weight is 1 + (6 − stage)² + 3 × (3 − clean directions). A miss brings the next review to the earlier of its current date or two minutes from now. Practice leaves clean directions, stage, rank and mastery dates unchanged.
- Data Cache keeps its 2 KP price, hour cooldown and 2 / 5 / 8 PD awards. It allows three uses per Tokyo day. Midnight resets the count while preserving the running cooldown. Focus costs 3 KP. Its 5 / 7 / 9 minute durations have 20 / 28 / 36 minute start-to-start cooldowns. Supply Drop and Hatch Assist are unchanged.

## Debrief

| Departure tier | Coverage | Clean answers |
|---|---:|---:|
| Station | 2 h | 4 |
| Lab | 4 h | 8 |
| Museum | 8 h | 16 |

These are the three existing tiers. A requirement of 12 is accepted in the data and tested. No fourth facility gate was added.

The pool is full production minus actual offline automated credit in the covered window, including the departure Focus interval. Full-rate reserve time contributes zero. A clean answer moves the cumulative payout to floor(pool × clean count / required count) in raw BigInt units. The last answer pays the exact remainder. Wrong answers and reveals release nothing. A new absence of 60 seconds or longer replaces the unpaid balance, even if it produces no pool. No wall-clock expiry applies.

The player can pause, keep every payment and resume. Due reviews precede new names, then weighted practice. A pending scheduled question is retained. Scheduled questions advance the normal review schedule. Practice cannot advance it. The review and wallet update in the same save. Existing unexpired version-3 receipts migrate to zero progress at the old tier with their original RP amounts. An already expired legacy receipt stays expired.

See the [five-schedule comparison](../reports/personal-35.md) for timing and study workload.
