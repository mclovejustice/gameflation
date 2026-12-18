# Gameflation rebuild — handoff (18 Dec 2026)

Branch `gameflation-catalogue-rebuild`, from main at **d0215a5** (the restore point: merging nothing, or reverting
the merge, puts the old single-file site back). Work order: section 08 of the brief
"Gameflation: Website audit, growth strategy and implementation plan".

**Not pushed, no pull request, no Netlify preview.** The scheduled run that did this work was not given push
access to `mclovejustice/gameflation`, so the branch was delivered as a git bundle. Nothing was merged or deployed.

## Built and tested

| Stage | Done | How it was checked |
| --- | --- | --- |
| 1 Catalogue + search | 466 homepage records → **430 games** (36 homepage duplicates merged; "Super Mario Land 2" = "…6 Golden Coins"). Stable ids = page URLs, aliases, old ids kept. Main search covers the whole catalogue (FF7, Final Fantasy 7, Pokemon, Genesis = Mega Drive, Tetris NES vs Game Boy), URL keeps `q`/`platform`/`era`, no-results suggestions + reset. "500+" replaced by the real count everywhere. | `tests/run.js`: lookup of every title and alias, platform filters, named searches; `tests/browser.js`: same in Chromium |
| 2 Prices + inflation | Per-territory releases with the five labels. Chrono Trigger UK = Not released. Zelda: JP 1986 (Disk System, price withheld), US/UK 1987, UK £39 Documented (C&VG review via Wikipedia). Fixed multipliers, the 1.01 uplift and the 2009 wage fallback removed; BLS / ONS / Statistics Bureau of Japan snapshots in `data/sources/`. Charts, How-it-works figures, share text and fact figures are computed. | Worked example $49.99 → $104.01 reproduced; missing index/wage → no figure; evidence-free Verified/Documented fails the build |
| 3 Pages + art | 430 game pages, 6 console hubs, 31 franchise pages, A–Z, methodology, 404, sitemap (472 URLs), robots.txt, canonicals, Open Graph, JSON-LD. Trial on 5 records first, then full run. Art: 414 reused, 3 paths repaired, 13 title-card fallbacks. | Link checker over every generated page; one h1 + canonical per game page |
| 4 Tests | 487 data/output checks (run on every Netlify build) + 68 browser checks: homepage, search, open → refresh → back, copied link in a fresh browser, share text, old `?game=` links (`ps1-002`, `12`, `nes-001`), console tabs, franchises, charts, both modes at 360/390/768/1280 px with no sideways scroll, missing cover, JavaScript off, 404. Offline build: `tests/offline-and-missing-art.sh`. | All passing |

## Not done / still open

* **Prices:** 1,211 of 1,290 territory prices are *Estimated* (carried over, unchecked), 77 *Unknown*. Only the named
  examples were sourced. `reports/price-evidence.csv` lists them all with the biggest same-price clusters first
  (PS1 $49.99/£39.99/¥5,800 ×63, Game Boy ×26, SNES ×17…). No price was invented.
* **Artwork:** 13 PlayStation covers missing (mostly Japan-only titles) — title cards shown. No licence/source is
  recorded for any existing cover (`data/art-register.json`); 50 image files are unused. Console hardware photos are
  still hotlinked from inflationstation.net.
* **Facts:** 29 per-game facts look attached to the wrong game (`reports/data-status.md`); they are stored but not shown.
  Some editorial claims are unsourced (Phantasy Star IV $99.99, Little Samson $54.99, UK-vs-US price fact).
* Not built from the brief's suggestions: `/years/` hubs, comparison pages. Out of scope by design: childhood calculator,
  new platforms, social, ads, affiliate links.

## Decisions for Daniel

1. **Deploy settings:** `netlify.toml` now builds into `dist/` (`node scripts/build.js && node tests/run.js`, Node 20,
   no installs). The first merge triggers one production build (15 credits).
2. **UK before 1988:** ONS CPI (D7BT) starts in 1988, so UK prices from 1985–87 show no adjusted figure. Option: add an
   ONS long-run series, which would mix methods.
3. **Japan:** adjusted to the 2025 annual average (2020 base) because Japan rebased its CPI in Aug 2026.
4. **Wages:** US BLS production & nonsupervisory hourly earnings (1966–2011 loaded); UK ONS ASHE full-time median hourly
   (1997–2012). Later years show "unavailable" until loaded.
5. `/art/index.html` is an old copy of the whole site and is still publicly reachable. Remove?

## How to run

```
node scripts/build.js          # validate data and write dist/
node tests/run.js              # data, search and output checks
node tests/browser.js http://localhost:8765   # needs Playwright; serve dist/ first
node scripts/art-inventory.js  # artwork register
node scripts/report.js         # reports/
```

Data lives in `data/` (see `data/README.md`). The page template is `src/index.html` plus `src/js/` and `src/css/`.

## Added 18 Dec 2026 (after the Sunset Cartridge restyle)

* **Fixed:** homepage had two h1s (hidden keyword block removed; it also carried stale prices); the old whole-site copy at `/art/index.html` is deleted; methodology page no longer scrolls sideways on phones; 8-bit small text raised from 6px to 8px; menu and button text on generated pages raised to 9px; "null" no longer shown for consoles without a sales figure.
* **Built from the brief (sections 03 and 05):** `/years/` + a hub per release year; `/video-game-inflation-calculator/`; `/compare/` (any two games or consoles, optional personal hourly pay, used on screen only) + 15 console match-ups such as `/compare/snes-vs-switch-2/`; `/what-did-your-childhood-cost/` (launch price or remembered price with year, gifts kept apart, bundled games counted once, partial totals labelled, downloadable receipt, share link without typed prices).
* Client code: `src/js/gf-tools.js`; styles: `src/css/tools.css`; page generators are in `scripts/build.js`. All figures go through `GF.adjust` / `GF.hours`.
* **Still not built (need decisions, accounts or evidence):** new platforms (PS2, GameCube…), Retro Store and Amazon/eBay links, ads, birthday timeline, daily quiz, saved collections, price sourcing for the 1,211 estimated prices, local copies of console photos.

## 18 Dec 2026 — fact-check pass
- Console launch prices checked against each console's Wikipedia page (infobox "Introductory price" or launch text). 101 of 136 console prices are now `documented` with `priceSource`/`priceChecked` in data/hardware.json; 58 figures changed. The 35 Wikipedia does not give stay as typical prices.
- `years` per market added to hardware (e.g. NES JPY 1983, GBP 1987); `GF.hwYear(h, cur)` is used for every console adjustment so each market is adjusted from its own launch year.
- Atari 5200 and Virtual Boy marked not released in the UK. Steam Deck year 2021 -> 2022.
- data/editorial.json: 10 corrections (sales figures, Tetris date, New Game Plus, Mega Man 2 best-seller claim).
- NOT done: the 1,211 unsourced game launch prices.
