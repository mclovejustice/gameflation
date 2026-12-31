# Price methodology: proposals for Dan's approval

Written 31 December 2026. **Dan's decision, 31 December 2026:** 1 yes, if not visually confusing; 4 no (keep one label); 5 yes; 6 yes, if unobtrusive. 1, 5 and 6 are built on `price-round3` and not live. The rule for the printed-when sentence is `printedWhen` in `src/js/gf-core.js`; it stays silent when a note already says it or a month is missing. The counts below are from before the correction at the end.

## What the check found (1,664 sourced prices)

| How close to launch | Prices |
| --- | --- |
| Publisher or official price | 491 |
| Magazine or paper within about a month of launch | 258 |
| 2 to 3 months | 80 |
| 4 to 6 months | 37 |
| 7 to 12 months | 34 |
| More than a year later | 13 (all UK) |
| Printed before launch | 13 |
| Later database, no print date | 426 (Japan) |
| Print date or launch month not recorded precisely enough | 312 |

## Proposals

1. **Say when the price was printed.** Add a short line to each source note: "Printed the month it came out" or "Printed five months after launch". Recommended.
2. **Fewer timing groups than ChatGPT suggested.** Its "within 30 days" group can't be proved from a magazine: the cover month usually runs ahead of the day it went on sale, so a month either way is guesswork. Use: publisher price; launch period (within about a month); first half-year; first year; later. Recommended.
3. **Review the 13 UK prices printed more than a year after launch**, one by one, and look for something closer. Keep them meanwhile.
4. **Tell visitors which Japanese prices come from later databases.** The notes already say so. A separate label (for example "FROM GAME DATABASES") would be clearer than sharing one with magazine reviews. Your call: it changes a public label on several hundred prices.
5. **Round the inflation figure.** "$104.01 today" looks more exact than any inflation index is. Show whole dollars and pounds. Recommended.
6. **One line on tax on the methodology page.** US prices leave out sales tax, which varies by state. UK prices include VAT. Japanese prices are shown before consumption tax where the source allows (3% from April 1989, 5% from April 1997; shops had to show the tax-inclusive price from April 2004).
7. **Bundles, special editions and budget re-releases** stay out of launch prices, as now. Where the only launch version was a bundle (Mario Kart 64 in Japan came with a controller), the note says so.
8. **Circular sourcing.** Lists that never differ over hundreds of rows count as one source. Already in force for research.

No existing price is removed or downgraded by any of this.

## Correction, 31 December 2026

Only 4 of the 13 UK prices in "more than a year later" really were printed that late (Onimusha: Warlords, NBA Street, Wave Race: Blue Storm, Wario Land 4). Eight were older reviews on pages reposted years afterwards, so their print date is unknown, and Light Crusader's date came from a second-hand citation. `timing.py` now files all nine as unknown.
