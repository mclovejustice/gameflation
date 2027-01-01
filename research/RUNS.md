# What each of the 12 daily runs does (Sofia time)

One scheduled task, one run at a time, so runs never compete. **Start every run with `python3 scripts/research/role.py` and do the role it prints.** It reads the table below by the hour, and changes three slots when the magazines dry up (see "When the magazines dry up"). If a role has nothing to do, do an EXTRACT run.

| Start | Role | Why this many |
| --- | --- | --- |
| 00:13, 02:13, 06:13, 12:13, 18:13, 20:13 | EXTRACT | Magazines still supply nearly every UK and US price |
| 10:13 | SOURCES, US | Worst gap, and no bulk source yet |
| 16:13 | SOURCES, UK (Japan's held games on Sundays) | Same |
| 04:13 | SECOND LOOK | Scans that failed under an older reader |
| 08:13 | FAMOUS GAMES | The top 100, only 57% sourced on 31 December |
| 14:13 | VERIFY | Measures accuracy instead of assuming it |
| 22:13 | EXPERIMENT | New magazine families and new methods |

ChatGPT's plan had 3 runs a day on Japanese sources. Japan reached 83% on 31 December from complete lists, so that time goes to the UK and US.

## Wikipedia first
Dan's rule, 1 January 2027: **Wikipedia is the first place we look for every price, in every role.** The site showed a guessed $69.99 for Street Fighter II (SNES) while Wikipedia had $74.99. That must not happen again.

For each game: open its English article, and read the whole text for "retail price", "priced at", "$", "£" and "MSRP" (usually under Release, Reception or Sales). Long articles are cut off, so read on to the end. Then:
1. Follow the citation to the original and use that as the source when it can be read.
2. If the original can't be reached, use Wikipedia's figure: status "documented", sourceType "encyclopedia (Wikipedia)", url = the article, and a note naming what Wikipedia cites, or saying it cites nothing.
3. Before using it, check it is the launch price, in that country, on that console. Not a later cut, a collector's edition, an arcade machine, or a "today's money" figure.
4. If a better source from the time disagrees, use the better source and say so in the note.
5. Nothing there: run one plain web search, "<game> <console> <year> launch price", before going to magazines. GameSpot, IGN and retro sites often quote it.
Never replace a sourced price with Wikipedia's only because they differ: record a clash (below).

**WIKIPEDIA PASS** (takes over the EXTRACT slots, and the three extra source-hunting slots, until the list is empty; `role.py` says when): `python3 scripts/research/wikipedia.py next 20`. Web_fetch takes up to 20 addresses in one call: ask for "launch or retail price in US dollars and pounds, with the citation". Read anything promising in full. Apply and save as usual, then mark every game read with `wikipedia.py done <id> ...`, found or not. Do about 60 games a run.

**CROSS-CHECK OF EVERY PRICE** (Dan, 1 January 2027: "cross-reference to all existing prices. We can't have errors."). The same list carries on through the games that already have a source, until every game has been compared. For each, compare Wikipedia's figure, and one plain web search for the top 100 games, with every price we show.
- Agrees, allowing a cent or a few pence ($69.95 and $69.99): mark it done.
- Differs: `wikipedia.py clash <id> <region> <other amount> url=<address> note="..."`, then look into it in the same run if there is time. Open both sources. Right game, console, country, edition and date? The one printed nearest launch wins; a list price beats a shop price. Then `wikipedia.py settle <id> <region> <kept|changed> note="why"`.
- An ESTIMATED price never wins against a source.
- If the sources can't be told apart, leave the price and the clash open. Open clashes go to Dan in the weekly report.
**VERIFY runs start with `wikipedia.py clashes`** and settle the open ones before their usual 10 checks.
A price changed in the catalogue must match everywhere. After applying, search `data/franchises.json`, `data/history.json`, `data/editorial.json` and `data/hardware.json` for the old figure beside that game's name.
The list also holds "series:" entries: games on a series page with no page of their own. Nothing checked them before. Put any price found in the log as "series price: <series> | <game> | <price> | <address>", and change `usd` and `usdStatus` for that game in `data/franchises.json`.

## When the magazines dry up
Dan's rule, 31 December 2026: there must always be a hunt for new sources, and it grows when we need it.
- When the last 30 magazine issues give fewer than 15 prices, 02:13, 12:13 and 20:13 stop reading magazines and hunt for sources, US, UK, US. With the two fixed SOURCES runs that makes five hunts a day.
- When a source run brings in 10 prices or more, those three slots finish that source first. When it is used up and the magazines are still dry, they go back to hunting.
- This only works if runs are logged properly: **every SOURCES run adds `role=sources` to its `evidence.py log` line, one line per source tested, `accepted=0` when it gave nothing.** EXPERIMENT runs add `role=experiment`.

## EXTRACT
`python3 scripts/research/issues.py next US 4`, then `next UK 4`. Read them in that order. The list already weighs what each series has paid, how many missing prices the issue could fill, top-100 games, and one exploration pick in four. Don't read an issue it doesn't offer.

## SOURCES
Find things that print many prices at once: publisher catalogues, distributor and trade price lists, trade papers (Playthings, Leisure Line, CTW, MCV), annual buying guides, encyclopaedias, review indexes with prices, release schedules. Up to 20 searches. Test the best one or two. **US runs start with the newspaper columns** in `docs/PRICE-SOURCES-MORE.md`: 53 articles gave 33 prices with no scans. Record each in `docs/PRICE-SOURCES-MORE.md`: address, games, platforms, region, price type, reliability, access, how hard to extract, likely missing prices filled, overlap. Extract a good one whole. Log it with `role=sources`.

**Change the hunting ground each time.** First read "Hunting grounds" at the end of `docs/PRICE-SOURCES-MORE.md`, take the one tried longest ago (never tried comes first) and update its line when you finish. Never repeat a search that is already listed as empty. Nothing found five times running means new ground is needed, not fewer hunts: add two new ideas to the list. A new magazine family goes into the register with `issues.py`, so the EXTRACT runs pick it up.

## SECOND LOOK
`python3 scripts/research/issues.py retry 8`. Use the private cache first (below). Try the other upload of the same issue if the register has an `alt`. If position reading still fails and the series is known to print prices, open the price pages as pictures.

## FAMOUS GAMES
**Most famous series first** (Dan, 1 January 2027: they will be the most scrutinised). `wikipedia.py next` is already in that order: Mario, Pokémon, Zelda, Sonic, Street Fighter, Mortal Kombat, Final Fantasy, Resident Evil and so on. Until those series have a source for every US and UK price, take this run's 6 games from the top of that list instead of `priority.py`, and use every kind of source, not only Wikipedia.
Tested 1 January 2027: 20 of the biggest games' Wikipedia pages were read in full and almost none gives a US launch price. Look there first, then go straight to the maker's press release (Activision investor site, news.microsoft.com, Nintendo via Business Wire) and GameSpot news of the time; for games from about 2005 on, one search usually finds it. Keep the source on the entry as `usdSource` {name, url}.
Leads not yet opened: Super Mario Bros. 3 (NES) $49.95 in the 1990 Sears catalogue, huguesjohnson.com/features/sears_catalog (our guess was $44.99; others say $49.99); Super Mario Galaxy $49.99, Austin Chronicle gift guide 14 December 2007, and UK £33 on nintendo.com/en-gb/News/2007/Super-Mario-Galaxy-lands-on-Wii-250077.html; Super Mario World on its own $54, Chips & Bits advert, Electronic Gaming Monthly 42, January 1993 (shop price, 16 months after launch; in the US it came with the console).
Done so far: series price: super-mario | New Super Mario Bros. | $34.99 | GameSpot, 2006 | https://www.gamespot.com/articles/new-mario-smashes-half-a-mil/1100-6153037; series price: super-mario | Super Mario Odyssey | $59.99 | Nintendo press release, 27 October 2017 | https://realotakugamer.com/nintendo-celebrates-the-launch-of-super-mario-odyssey-in-style/30375; series price: halo | Halo 3 | $59.99 | Microsoft, 24 September 2007 | https://news.microsoft.com/2007/09/24/starting-at-midnight-the-worldwide-wait-for-halo-3-ends; series price: call-of-duty | Call of Duty 4: Modern Warfare | $59.99 | Activision press release, 6 November 2007 | https://investor.activision.com/news-releases/news-release-details/call-dutyr-4-modern-warfaretm-now-available.
Guessed prices stay on the live site for now (Dan, 1 January 2027, late evening: no blank prices, the sweeps will find the sources). So every guess is still on show until a run replaces it. Do not merge `hide-guesses`. When a Wikipedia page does give a price, open the source it cites and record that, as with Street Fighter II.

`python3 scripts/research/priority.py`. Take the first 6 unfinished games not tried in the last 7 days (search the log for "famous:"). For each missing region look properly: publisher announcements, newspapers and news sites from the launch month (`docs/PRICE-SOURCES-MORE.md` lists the columns that print prices), the magazines from the two months around launch (`issues.py` shows which exist). Log one line starting "famous:" with the games tried. Target: every top-100 price sourced.

## VERIFY
Pick 10 prices applied in the last 7 days (all of them if fewer), and up to 3 of the prices `timing.py` marks "more than a year later" or "printed before launch". Open the source again and compare title, platform, region and amount. Record each: `python3 scripts/research/evidence.py check <game id> <region> <right|wrong|unclear> note="..."`. Wrong: correct it from the source and say so in the log. Unclear: leave the price, and list it in the log. Never delete or downgrade a price because of its timing.

## EXPERIMENT
Read one issue each of two families nobody has tried (`issues.py summary`, last line), or test one improvement to the reader on the benchmark issues in `README.md`. Keep it only if it finds more without losing any. When reading genuinely improves, raise VERSION in `layout_harvest.py`: failed issues are then offered again by themselves.

## Private cache
Folder "Gameflation price research cache" in Dan's Drive, id `11ZPGNs11eK9hkqc7Stzo0RK5MVLC_bq_`. It holds small copies of issues already fetched. Never put full magazine text in this public repository.
- Before fetching an issue: if its register entry has `cache`, download that file with the Google Drive tool (saved to a file) and give the saved file to `layout_harvest.py`. No archive.org request needed.
- After fetching one: run the harvester with `--pack /home/claude/<id>.json.gz`, upload it there (base64Content as a file reference, contentMimeType application/gzip, disableConversionToGoogleType true), then `issues.py set ... cache=<file id>`. If the upload tool won't take a file, skip it; never paste the content.

## No idle waiting
Archive.org needs 45 seconds between requests, one at a time. Ask for the next issue while you process and check the last one, instead of sleeping. Never shorten the gap.

## Weekly report (its own scheduled task, not one of the 12 runs)
Also run `python3 scripts/research/wikipedia.py clashes` and tell Dan, in one or two sentences: how many games are cross-checked and how many are left, how many prices were corrected, and any open clash, with both figures.
Dan's private dashboard is the Claude artifact "Gameflation price research" (`e02b37ec-395f-4ae4-996f-b3d755ec45aa`).
1. `python3 scripts/research/dashboard.py --write` writes `research/weekly/<date>.json`, `latest.md`, and the six dashboard files in `research/weekly/board/` (not committed).
2. Upload those six with the artifact tool `upload_asset`, then `python3 scripts/research/dashboard.py datasets summary=<url> history=<url> regions=<url> platforms=<url> sources=<url> famous=<url>`.
3. Write each `research/weekly/board/docs/<name>.json` over `datasets/<name>` with `db_write_files`, op `update`, passing the current version from `db_get`. The page itself (`research/dashboard/index.html`) does not change.
