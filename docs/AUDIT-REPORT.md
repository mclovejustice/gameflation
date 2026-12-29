# Audit remediation report (29 December 2026)

Branch `audit-remediation`, from main at fdf5c99. Not merged, not deployed.
Source: independent audit brief of 29 Dec 2026. Progress checklist: docs/AUDIT-PROGRESS.md.

## Test results
| Suite | Before | After |
|---|---|---|
| Build | 1,141 pages | 1,140 pages (one non-existent game removed) |
| `node tests/run.js` | 1,201 pass | 1,211 pass, 0 fail (12 new audit checks) |
| `tests/browser.js` | 66 pass | 66 pass |
| `tests/browser-release.js` | 483 pass | 483 pass |
| Extra audit sweep (Chromium, widths 320/360/375/390/430/768/1280) | n/a | all pass: accent-free search, homepage calculator validation, saved country, handheld message, no sideways scroll |
| WebKit | n/a | NOT RUN: WebKit is not installed in the build environment |

## 1. Regional release dates
- Reproduced the audit: 61 priced regional records dated before the console reached that region; 596 of 975 games had one year copied to all three regions.
- Fixed 884 regional dates on 353 games (261 change the year). Every change, with before/after and the evidence URL, is in `docs/audit-date-corrections.csv`.
- Source: the release field of each game's English Wikipedia infobox, read on 29 Dec 2026. Guards: the article title must be the game; the platform block must name the console; a date earlier than the console's regional launch, more than 3 years (5 for the UK) from the recorded date, or from an article about a film or a different year's game is refused. 14 games were reverted after review because the article was about a different version (for example Ninja Gaiden Black, Battletoads on Game Boy, Rastan and Asterix on Master System).
- "UK" uses the UK date where Wikipedia gives one, otherwise the European/PAL date.
- Dates that an earlier research round had already sourced were left alone (8 disagreements are listed in the unresolved CSV).
- Confirmed examples: Super Mario World US 1991 / UK 1992; Pokémon Yellow US 1999 / UK 2000; Gran Turismo US and UK 1998; Street Fighter II Turbo (SNES) 1993; Super Mario Bros. UK 1987.
- Still open: 16 records still dated before the console (all carried-over, no source found) and 69 games that still share one unsourced year. They are in `docs/audit-unresolved.csv` and `data/date-exceptions.json`.
- New test: any regional date earlier than the console's regional launch fails the build unless it is listed in `data/date-exceptions.json` (5 Sega Mark III releases are genuine exceptions; 16 are marked UNVERIFIED).

## 2. Franchise price inconsistencies
- One resolver, `resolveFranchisePrices` in scripts/build.js, runs before both the homepage data and the franchise pages are generated. A linked entry takes the US price and status of its catalogue game.
- 23 of the audit's 24 entries are now consistent: 14 took a documented or verified catalogue price, 9 are still estimates on both sides (listed for research). The 24th, Doom 3, is deliberately unlinked (see 3).
- New test compares the homepage data with every franchise page.

## 3. Wrong franchise references
- Street Fighter II (1992, SNES) no longer points at the Game Boy port; it has its own SNES cover and no link, with its $69.99 figure listed as unverified.
- Fuzzy title matching removed from scripts/franchise-pages.js. All links are explicit refs in data/franchises.json (30 added). Doom 3 is not linked to the 2005 Xbox port; it shows the 2004 PC cover.
- Tony Hawk's Pro Skater now links to the 1999 PlayStation original, not the 2000 N64 port.
- Franchise entry years now follow the US release year of the linked game (12 changed), since those pages show US prices.
- New test: a ref must be the same title and the same US year.

## 4. Release year vs price year
- `GF.priceFacts` now returns `releaseYear` and `observedLater` beside `year` (the year the price applies to, still used for inflation and wages).
- Halo: "launched in North America in 2001. A 2002 source prices it at $49.99". Zelda (UK) is handled the same way. Only these two records have a later observation.

## 5. Estimated price labels
- Not done, by the owner's decision (29 Dec): estimates stay unlabelled until they are sourced.

## 6. Box art
- Replaced: Jet Moto 2, Dance Dance Revolution, DDR 2nd Remix, Arc the Lad, Arc the Lad II (all had another game's cover); Grand Theft Auto: Vice City, SOCOM, Call of Duty: Finest Hour, Ace Combat 5 (European or Japanese prints on US-released games); DDR Mario Mix (European "Dancing Stage" box); Virtua Fighter 2 on Genesis (European Mega Drive box); WarioWare, Inc. on GBA (Japanese box); F-1 Race on Game Boy (a fan-made cover).
- Checked and correct despite odd file names: Ocarina of Time, Halo 2.
- All 974 covers were looked at on contact sheets. New test: no two games may share a cover file.
- Removed: "Super Street Fighter II Turbo" for SNES. That game was never released on the SNES. Its URL redirects to Super Street Fighter II.

## 7. Search
- All games and Franchises now use the same normalisation as the homepage: accents, apostrophes, punctuation, case, numerals (7 / VII), plus console names and aliases.

## 8. Calculators
- A pound or yen amount typed with US dollars selected (and every other mismatch) is refused with a short message.
- The homepage calculator uses the strict parser: blank, zero and negative inputs give a message, not a figure. Its labels are real `<label>` elements.
- One saved-country setting for the calculator and Handhelds; both old storage formats are read.

## 9. Handhelds
- The status line no longer says handhelds without a price are "listed last" in launch order, where they are not.

## 10. Build
- No dependency on the first catalogue record. Methodology note corrected. Double full stops and "in United Kingdom" fixed. The old franchise generator was removed; the built site was byte-identical before and after.

## 11. Retro store
- Untouched. Needs the owner's affiliate links.

## 12. Tests added
Dates vs hardware; franchise refs; franchise price agreement; duplicate covers; accent-free search; currency symbols, negatives and blanks; saved country; build order; sentence punctuation; every internal link and image.
A GitHub Actions browser run was not added: the two browser suites need a served build and a browser download, and are best kept as a manual pre-release step until the owner wants CI minutes spent on them.

## Needs the owner
- Affiliate links for the store.
- A decision on the 9 franchise prices that are estimates on both sides (listed in the CSV).

## Limits
- Wikipedia is a secondary source. Each corrected date carries its article URL so it can be checked against primary sources later.
- European dates stand in for UK dates where no UK date is given.
- No prices were changed in this work.
