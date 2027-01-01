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

## 19 Dec 2026 — bug-fix release + Handhelds (branch `release/handhelds-and-fixes`)

Brief: "Gameflation — Claude implementation prompt" (Drive). Daniel asked for section 9 (Handhelds) in the same release, plus more handheld models.

* **Shared childhood links** (`src/js/gf-tools.js`): `?i=` opens a read-only preview with a "Viewing a shared collection" banner and Add to mine / Replace mine / Back to mine. Nothing is saved while previewing (refresh, back, close, market change, malformed links). Merge is by id, keeps local edits, asks on mode conflicts and on a different country. Replace asks first, keeps a backup (`gfChildhoodBackup`, last 3) and offers Undo. Old links (`.g`, `.b`) still work; unknown ids are skipped and reported; input is bounded (4,000 chars, 60 items) and escaped; no-storage browsers get a warning.
* **Money input**: one parser, `GF.parseMoney` (gf-core.js), used by the calculator, hourly pay and remembered prices. Saved list is now v2: remembered price/year stored per item *and* market (`mem.USD`), so $25 is never shown as £25 or ¥25. v1 lists with typed prices ask which currency they were in (never guessed), with a backup first.
* **Bundles**: "Came in the box" needs a compatible console (`platforms.json` `compat`); otherwise the row offers the console(s) or undo, is left out, and empty totals/download/share are suppressed.
* **Homepage**: compact first screen (whole banner kept, smaller), desktop nav row, tool shortcuts, combobox search over hardware + games (exact models/aliases first), Handhelds in menus.
* **Share card**: `netlify/edge-functions/lib/gf-card.js` draws a pixel-font till receipt (no fonts or images, so no canvas/CORS failures) in the browser (1200×630, 1080×1350) and at the edge. Opt-in `&s=` summary (totals and counts only) gives personalised OG/Twitter tags (`childhood-share.js`) and image (`og-card.js`); shared variants are noindex, canonical to the tool, not in the sitemap. Static default card: `/og/childhood-card.png`.
* **SEO/assets**: every console and handheld now has a canonical page (`/consoles/<slug>/`, `/handhelds/<slug>/`; the six library consoles keep their hub, now with a price block). Generated local SVG fallbacks for every console photo (`/art/consoles/fallback/`). Tables are labelled scroll regions with a sticky first column. 589 sitemap URLs (was 509).
* **Handhelds**: 25 models added (40 handhelds). Every price is from Wikipedia or a cited source; prices not found are left blank ("No price yet"), never estimated. Photos are hotlinked from Wikimedia Commons (couldn't be downloaded from the build workspace) with a credit link and the local fallback. `/handhelds/` gallery (country + sort, crawlable without JS), hybrids strip (Switch, OLED, Switch 2) outside the rankings, 10 new handheld match-ups.

**Tests**: `node tests/run.js` (537, runs on Netlify), `node tests/serve.js 8765` then `node tests/browser.js` (68) and `node tests/browser-release.js` (483). Chromium only: WebKit couldn't be downloaded in the build workspace. Phone sizes are emulated, not real devices.

**Rollback**: revert the merge commit on main (or redeploy the previous production deploy in Netlify). Saved lists upgrade to v2 on first visit; v1 code ignores the `v`/`mem` fields and would show the items without remembered prices, so a rollback loses no items.

## 19 Dec 2026 — "The story behind it" (branch `content/story-behind-it`)

* New `data/history.json`: 12 hardware pages (NES, Mega Drive, Game Boy, PlayStation and N64 hubs; Virtual Boy, Saturn, Dreamcast, GameCube, Game Gear, Game & Watch, WonderSwan) and 9 game pages (Donkey Kong, Gradius, Gyromite, Hogan's Alley, Kirby's Adventure, Mike Tyson's Punch-Out!!, Punch-Out!!, Super Mario Bros. 2, Tetris NES) get a short history section.
* Written in our own words from Daniel's private Gaming Historian transcript archive (Desktop\gaming-historian), facts kept to what the videos say, no prices. Every section credits and links the video. Don't paste transcript text into the site.
* Rendered by `storyBlock()` in `scripts/build.js`; styles `.gf-story` in `src/css/pages.css`.

## 19 Dec 2026 — NES hand-picked layer (branch `content/nes-hand-picked`)

* 25 NES cult classics / collector favourites / price stories from DeepSeek research (`data/sources/hand-picked/nes-2026-12-19.json`, kept verbatim) imported with `scripts/import-hand-picked.js`. NES 63 → 88, catalogue 430 → 455.
* Games carry `layer: "hand-picked"` and `pick`; pages show a "Hand-picked for Gameflation" line and the source name in Evidence notes.
* Checked: all 23 Japanese prices and dates match the Famicom Soft List; spot-checked US prices for Crystalis ($59.95) and Pool of Radiance ($69.95) against the archive.org magazine text.
* Box art: libretro-thumbnails (USA) covers, resized to 480px, in `art/nes/`.

## Game Boy hand-picked layer (19 Dec 2026)

- 30 Game Boy / Game Boy Color games added as `layer: "hand-picked"` from DeepSeek research, raw file kept verbatim at `data/sources/hand-picked/gb-2026-12-19.json`. Imported with `scripts/import-hand-picked.js` (same mapping as the NES layer), box art from libretro-thumbnails (Game Boy and Game Boy Color sets) in `art/gb/`.
- GBC-only titles stay on platform `gb`, as the existing Game Boy list already mixes GB and GBC. No new platform.
- Known caveats kept in the evidence notes, not changed: several US prices come from GamePro's Dec 1990 / Fall 1991 catalogues after launch; UK prices are shop or import adverts, not RRPs; Japanese prices are before consumption tax.
- Counts: 485 games, 80 Game Boy.

## PS2 best-sellers (19 Dec 2026)

- New platform `ps2` (console `c-26`, already in hardware.json): 100 best-selling PS2 games ranked by PS2-only lifetime sales (Wikipedia's list, accessed 19 Dec 2026). Raw research kept verbatim at `data/sources/best-sellers/ps2-2026-12-19.json`.
- Imported as best-sellers, not as a hand-picked layer: `node scripts/import-hand-picked.js data/sources/best-sellers/ps2-2026-12-19.json "/art/ps2/" "2026-12-19" best-sellers`.
- Prices: JP 88 documented (tax-inclusive list prices from Japanese Wikipedia PS2 lists). US/UK: top five from the original research, then a second pass (`data/sources/price-research/ps2-us-uk-2026-12-19.json`, applied with `scripts/apply-price-research.js`, which only fills `unknown` releases) found 49 more US and 7 UK prices from launch-period news and press releases. Bundle-only prices (Guitar Hero II/III, SOCOM headset pack), an NPD average (God of War) and an all-format EA Store price (Madden 2003) were rejected and left unknown. Now US 54/99 priced, UK 12/97. No platform-typical estimate was filled in. The rest, especially UK, need archived retailer pages (web.archive.org is not reachable from Claude's sessions).
- Box art: 97 of 100 from libretro-thumbnails (PS2 set, some via its symlinks). The three World Soccer Winning Eleven International games have no US cover there and show a title card.
- Homepage "By console" now has a PS2 tab; the console price-ratio chart knows PS2.
- Counts: 585 games, 100 PS2.

## GameCube (28 Dec 2026, branch `content/gamecube`)

- New platform `gc` (console `c-28`, slug `gamecube`, art in `art/gc/`): 75 games. Homepage "By console" has a GameCube tab; the console price-ratio chart knows GameCube.
- **36 best-sellers**: every game on Wikipedia's list of best-selling GameCube games (1 million copies or more, accessed 28 Dec 2026), in sales order. Raw file `data/sources/best-sellers/gc-2026-12-28.json`, imported as best-sellers.
- **39 hand-picked** (`data/sources/hand-picked/gc-2026-12-28.json`): well-known and well-reviewed games that sold under a million or have no published figure (F-Zero GX, Eternal Darkness, Viewtiful Joe, Tales of Symphonia, Fire Emblem: Path of Radiance...). No sales figure is claimed for these. Each has a one-line note in our own words.
- Dates: North America, Europe (used for the UK) and Japan from Wikipedia's "List of GameCube games"; Japanese dates for Nintendo's own games from nintendo.co.jp.
- Prices: **Japan 40 documented** — Nintendo's official suggested retail prices from nintendo.co.jp (`/ngc/before/n2005_b.html` and `/ngc/index.html`), all before consumption tax; bundles (bongos, GBA cable, memory card, microphone) are noted. Third-party Japanese prices are unknown. **US 8 documented** from publisher press releases archived at Nintendo World Report (Mario Kart: Double Dash!!, Mario Party 5, 1080° Avalanche, The Wind Waker, Metroid Prime 2, Ikaruga, Beyond Good & Evil, The Simpsons: Hit & Run). **UK 0.** Everything else is `unknown`; nothing was estimated. A follow-up price pass (same method as the PS2 rounds, `data/sources/price-research/`) is still to do.
- Box art: all 75 from libretro-thumbnails (GameCube set, USA covers), resized to 480px, 7 MB in total.
- `tests/run.js`: the "never shows free" check now ignores the developer name "Free Radical Design" (TimeSplitters 2).
- Counts: 660 games, 75 GameCube. 804 data checks and 66 browser checks passed at this point.

## Five more consoles (28 Dec 2026, same branch `content/gamecube`)

Game Boy Advance, Xbox, Dreamcast, Saturn and Master System added the same way as GameCube. 222 games; catalogue is now 882 games on 13 platforms.

| Platform (key) | Games | How chosen | Japan prices | US prices |
| --- | --- | --- | --- | --- |
| Game Boy Advance (`gba`) | 51 | 40 best-sellers (Wikipedia list, 1M+; Ruby/Sapphire and FireRed/LeafGreen are one entry each) + 11 hand-picked | 29 from nintendo.co.jp | 4 (Nintendo press releases) |
| Xbox (`xbox`) | 48 | 21 best-sellers (Wikipedia list) + 27 hand-picked | 0 | 2 (Microsoft press releases) |
| Dreamcast (`dc`) | 43 | all hand-picked (no reliable per-game sales list) | 34 from Sega | 0 |
| Saturn (`saturn`) | 40 | all hand-picked | 29 from Sega | 0 |
| Master System (`sms`) | 40 | all hand-picked | 18 from Sega | 0 |

- Dates come from Wikipedia's per-console game lists (accessed 28 Dec 2026); the PAL date is used for the UK. Some Master System and Saturn dates are month- or year-only.
- Japanese prices: Nintendo's Game Boy Advance software pages (`nintendo.co.jp/n08/`, before tax) and Sega's own Sega Hard Encyclopedia software lists (`sega.jp/history/hard/...`). Each was matched to the game by Japanese release date and title; where the list had no clear match the price is left unknown. Japanese Master System prices are the Mark III / Master System releases (Black Belt's is the Hokuto no Ken original).
- **No UK price was found for any of the five consoles, and almost no US prices.** Nothing was estimated. This is the biggest gap: 13 documented US/UK prices across 297 GameCube-and-later games. Needs the same follow-up price rounds PS2 had.
- Hand-picked notes are our own one-line descriptions; no sales figures are claimed for hand-picked games.
- Box art: libretro-thumbnails, 480px. No cover found for GTA: Double Pack (Xbox) and Mega Man Battle Network 4 (GBA); they show a title card.
- Homepage "By console" now has 13 tabs.
- Halo: Combat Evolved's $49.99 comes from an April 2002 release, so it carries `observed: 2002-04-08`.
- 1,078 data checks and 66 browser checks pass; every new tab, hub and a sample of game pages checked at 390px.

## Price research round, 28 Dec 2026 (branch `prices-segaretro`)

- **Sega Retro release tables** are the bulk source for Sega platforms. Raw wikitext (`https://segaretro.org/index.php?title=<Page>&action=raw`) has `| dc_rrp_us=49.95{{magref|odmus|1|103}}` style fields (prefixes: dc, sat, sms, gc, gba, xbox) with a citation per price. `data/sources/price-research/segaretro-2026-12-28.json` holds 278 lookups, 210 prices applied. Only cited figures used; a budget re-release (Hang-On UK), a bundle (Samba de Amigo UK) and a conflicting pair (Master of Darkness UK) left unknown. JP figures are pre-tax.
- **Nintendo World Report press-release archive** (`/pr/<id>/…`, `/news/<id>/…`) carries 2001–2006 publisher press releases with MSRPs, including multi-platform ones that name Xbox. `us-press-releases-2026-12-28.json`: 11 US prices, each checked on the page. Next step: walk the NWR archive by year (20 per page, `?start=N&year=YYYY`), match headlines to games still missing a US price, scrape and read the MSRP line.
- Plain web searches for "<game> MSRP" do not work (results are resale listings). Don't repeat.
- Coverage after this round (US/UK/JP priced of total): GC 22/3/49 of 75, GBA 6/1/31 of 51, Xbox 8/2/2 of 48, Dreamcast 36/36/37 of 43, Saturn 25/26/39 of 40, Master System 9/34/18 of 40.
- Still open: UK for GC/GBA/Xbox (needs magazine review boxes: CUBE, NGC, Official Xbox Magazine UK), Xbox JP (Famitsu or Japanese Wikipedia lists), Master System US.
- `tests/run.js`: hand-picked releases may now be filled by price research when the original was `unknown` (same rule the best-seller files had).
- Round 2 (`us-press-releases-round2-2026-12-28.json`): 27 more US prices, each read on the page. Firecrawl credits ran out mid-round, so this was done with plain web search + page fetch, which works fine: search `"<game>" ships "retail price"` and open the GameSpot "ships" story, the WorthPlaying reprint, the Microsoft press release or the Nintendo World Report page. Nintendo's own launch releases often price several games at once (e.g. the 15 Nov 2001 launch release, the 22 Jul 2003 "Nintendo Product Update").
- IGN pages cannot be opened from Claude's sessions; two IGN-only prices (Ninja Gaiden Black, Jade Empire) are recorded as unknown with a note. ja.wikipedia's Xbox list has no prices.
- `scripts/apply-price-research.js` is now safe to re-run on a file that was already applied.
- Coverage after round 2 (US/UK/JP priced of total): GC 38/3/49 of 75, GBA 10/1/31 of 51, Xbox 16/2/2 of 48, Dreamcast 36/36/37 of 43, Saturn 25/26/39 of 40, Master System 9/34/18 of 40.
- Round 3 (`us-nwr-archive-2026-12-28.json`, branch `prices-nwr-crawl`): the whole Nintendo World Report 2001–2006 news and press-release archive was crawled with Apify's cheerio-scraper (2,749 pages, 445 with a dollar price). Matching game titles against the price sentences gave 13 more US prices. The archive is now exhausted for GC/GBA; what is left needs other sources.

## Franchise pages redesign, 28 Dec 2026 (branch `franchise-pages`)

- `scripts/franchise-pages.js` builds the 31 franchise pages and the `/franchises/` preview cards; `src/css/franchise.css` styles them. Each page is themed from the franchise's own `color`/`color2` (ground, panel, accent derived in code, contrast checked).
- Page: hero (title, stats, three-cover fan), price chart open on the page (rows on phones so long series never clip, columns on desktop for nine games or fewer), fact panels, then every game by decade with cover, then-and-now price, story (editorial.json, else catalogue desc), catalogue fact and Gaming Historian story where they exist, plus a shelf of other catalogue games from the series.
- Entries without a `ref` are linked to a catalogue game when title and year agree; a linked game's sourced US price is used over the franchise list's own figure.
- Nothing is invented and no holder text can ship: blocks with no data are left out, the build throws if a page contains bracketed holder text, and `tests/run.js` checks every franchise page.
- Homepage Franchises tab cards now show the same three-cover fan (`f.fan`, added to the browser data at build time).
- Still to do: credited facts from the transcript library (waiting on the YouTube pull), longer per-game stories for games with no editorial text yet.

## 28 Dec 2026 (late): console art, galleries, facts, calculator, Genesis growth

- Console photos: all 75 are local cut-outs in `art/consoles/c-XX.webp` (`imgCut`, `imgW/H`, `imgCredit` in hardware.json). 69 from Wikimedia Commons (licence recorded), 6 maker product shots (`imgCredit.via:false`). Fetched through the user's PC; the cloud session cannot reach Wikimedia.
- Console/handheld cards use maker colours (`MAKER_TONE`, `hwAttrs` in build.js); consoles page has hero, dearest-launches strip, era sections and a maker filter. Year index uses `yearTiles()`. Fun facts tab redrawn (`FF_LOOK`, `ffVisual` in src/index.html). Calculator shows a picture block (`GF_CALC`, `picture()` in gf-tools.js).
- Genesis: +35 hand-picked games (`data/sources/hand-picked/genesis-2026-12-28.json`), dates and cited prices from Sega Retro release tables. Sega Retro now sits behind a bot check: it only loads in a real browser (the user's built-in browser pane), not via fetch tools. Uncited prices and one flagged US price (Lightening Force $29.99) were not used. QuackShot left out: no cover found.
- Data fix: 41 facts removed from 25 games where a game carried another game's facts (e.g. Castlevania: Bloodlines had Streets of Rage 2 facts).
- "Evidence notes" heading renamed "Source notes".
- Growth round 2 (branch `grow-gba-xbox`): +25 GBA, +32 Xbox, +QuackShot (Genesis). Files `data/sources/hand-picked/{gba,xbox,genesis}-2026-12-28b.json`. Dates from each game's English Wikipedia infobox; prices only for the Sega titles with a cited Sega Retro figure (9 US, 2 UK, 6 JP); the rest are unknown. Covers from libretro-thumbnails (file lists via `git clone --filter=blob:none --no-checkout`, then `git ls-tree`). Dead or Alive Ultimate left out (no cover).
- Facts: the 41 mis-attached legacy facts were moved back to the games they describe (36 moved, 4 placed by hand, 1 dropped for an unsourced price claim). 19 new facts written for 17 games that had carried another game's facts. Catalogue: 975 games.
- Open question for the owner: Phantasy Star IV has a legacy "estimated" US entry of $99.99 dated 1993; its own fact says $84.99 in 1995. Needs a sourced price.
- Phantasy Star IV corrected: US release February 1995 (was 1993); US price now unknown with a note (EGM 69 says "just under $100", no exact figure confirmed); UK £49.99 documented; JP estimate removed. Fun fact reworded to match. New data check: a fact may not name another catalogue game without naming its own.
- Retro store (`/retro-store/`, `scripts/store-page.js`, `data/store.json`): 40 hand-picked gifts in five sections with budget and fan filters, FAQ and ItemList/FAQPage markup. Each item links to `url` when set (the owner will add affiliate links) and otherwise to an Amazon search for `search`. No price figures, only bands. Cards use drawn glyphs, not product photos. Etsy's affiliate programme exists (applications via etsy.com/affiliates).
- 1,208 legacy "estimated" prices remain on 428 games (SNES, N64 and PS1 have no sourced prices). Owner's decision 28 Dec 2026: leave them until they are sourced.
- Etsy section: 8 handmade gift types (shop: etsy) linking to Etsy searches; Shop filter added. 53 gifts.

## 28 Dec 2026 (evening): franchise covers + DeepSeek GameCube batch 1
- Franchise pages: 173 series entries that showed a year tile now have a cover (`art/franchises/games/<slug>-<index>.webp`, `art`/`artW`/`artH`/`artSource` on the entry in `data/franchises.json`; each from that game's own English Wikipedia article, checked by eye). `gameCard` in `scripts/franchise-pages.js` falls back to `e.art` when the catalogue game has no cover.
- Still no cover: GTA Double Pack (Xbox) and Winning Eleven 6/7/8 International (PS2).
- Facts: Tetris facts moved off Pokémon Red & Blue onto Tetris (Game Boy); Contra fact moved off Double Dribble (its price line dropped); Rainbow Road line removed from Banjo-Tooie. The facts test now also catches short titles.
- DeepSeek batch 1 (100 GameCube rows): 72 applied via `data/sources/price-research/deepseek-gc-batch1-2026-12-28.json` after reading each source (archive.org scan text or the article). 23 held: 7 archive.org links that do not exist, 9 where the price is not beside the game in the scan text, 7 pages that could not be opened or give "around" figures. Donkey Kong Jungle Beat US entered as $39.99 game-only (source gives $54.99 with bongos).

## 29 Dec 2026: no game without a cover
- All 975 catalogue games now have box art. Last four added from TheGamesDB (US fronts): Winning Eleven 6/7/8 International (PS2), GTA Double Pack (Xbox).
- `art()` in `scripts/build.js` now throws if a game has no cover file, so the site cannot build with a bare card. New data test checks every game and every franchise entry has a cover and that no built page carries a year tile or "no box art yet".
- Also on this branch (`back-to-top`, not merged): back-to-top button, styled console art on the home Consoles tab + four cut-out fixes, Franchises index search/filter/sort, collapsible Source notes.

## 29 Dec 2026: audit remediation (branch audit-remediation, PR open, not merged)
See docs/AUDIT-REPORT.md, docs/AUDIT-PROGRESS.md, docs/audit-date-corrections.csv, docs/audit-unresolved.csv. Key code: `resolveFranchisePrices` (build.js), `GF.readMarket/writeMarket`, `priceFacts().releaseYear/observedLater`, `data/date-exceptions.json`. Catalogue is now 974 games (SNES "Super Street Fighter II Turbo" never existed; URL redirects).

## 31 Dec 2026 — Charcoal redesign with light mode (branch `gameflation-charcoal-redesign`)

* **Rollback:** the site before this release is commit `50ae47fc68008fc9ba32264eb636c82b7b08b893`, kept as branch `backup/before-redesign-2026-12-31` (and zipped in Daniel's Drive, Claude and Chat > Gameflation).
* Colours, fonts and radii come from `src/css/theme.css` (dark by default, `data-theme="light"` on `<html>`). `src/css/theme-ui.css` is the shared interface layer, loaded last. The 8-bit/normal switch and `gfMode` are retired; the sun/moon button stores `gfTheme`.
* Fonts: Inter for everything functional, Press Start 2P for the wordmark and game titles, VT323 for receipts. No emoji in menus, buttons or headings.
* Franchise pages keep their own colours in both themes (`.fx` remaps the tokens to `--fx-*`).
* Browser tests: `node tests/browser-theme.js` (themes, persistence, 11 widths, AA contrast).
* Price sources that disagree, kept at the live figure until checked: Sonic & Knuckles US, Sonic 3 UK, The G.G. Shinobi II UK, Lemmings Game Gear UK (see `supersededBy` in the research files).

## Visual touches branch (31 December 2026, not live)
Branch `visual-touches`: pictures on the three homepage tools, product pictures on the gift store series buttons, handheld photo tiles in the childhood calculator, source notes printed as receipts (`sourceReceipt` in scripts/build.js), and the original colours back on the fun facts tiles. Gameplay screenshots are a trial only: docs/gameplay-screenshots.md.

Released together on 31 December 2026: `visual-touches` + `console-cards` + Bubsy (Mega Drive and SNES; US and UK SNES launch prices still to find). Previous live commit, for rollback: 52d31a7.

Branch `ds-photo` (31 December 2026, evening): own photo for the original DS; `scripts/pictures.js` draws the homepage inflation coins and the kid blowing on a cartridge (original art, no game characters); "About the game" sits on a card in the console maker's colour.

## 1 January 2027: SEO pass (branch `seo/gift-pages-2027-01`, not live)
- Googlebot reads only the first 2 MB of a page's HTML. `/retro-store/` was 2.63 MB, so the Etsy section, the links to the franchise gift pages and the structured data were never read. Repeated icons are now drawn once per page (`slim` in `scripts/store-page.js`), the guide links sit after the first section, and the page is 1.92 MB. A test fails the build if any page passes 2.05 MB. The store will hit that again at roughly 90 more gifts: then the figures section should move to its own guides.
- 14 new gift guides (`GUIDES` in `scripts/store-page.js`): Nintendo, PlayStation, Sega, Game Boy, NES and SNES, Nintendo 64, arcade, LEGO, amiibo, Funko Pop, books, mugs, stocking stuffers, big gifts.
- Game pages ask and answer "How much did X cost in YEAR?" and titles lead with the price.

## 1 January 2027: Insights as dropdowns, Magazine game pages, gift slider, store helper (live; rollback: branch `backup/before-magazine-2027-01-01`)
- Design rules for both are in docs/DESIGN.md. Read it before changing how a game page or /insights/ looks.
- After prices or the inflation month change, run `node scripts/insights-graphics.js` (usage at the top of the file). Until then the build hides any share picture that no longer matches.

## GRID Studio affiliate (1 January 2027)
- Code lives in `data/affiliate.json` (`grid.referral`). Every gridstudio.cc link gets it at build time, in the exact form the GRID affiliate page hands out.
- Items in `data/store.json` use `https://gridstudio.cc/products/<product number>`; the number comes from the GRID affiliate page. The build stops on any other form.
- `pinFor` puts a console's frame on all its game pages. Sold out on 1 January, add when back: NES, SNES, N64, DualShock 2 and DualSense controllers, DS Lite, 3DS, PS Vita, Xbox Series S.
