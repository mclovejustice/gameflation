# What each of the 12 daily runs does (Sofia time)

One scheduled task, one run at a time, so runs never compete. Roles come from the hour the run starts. If a role has nothing to do, do an EXTRACT run.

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

## EXTRACT
`python3 scripts/research/issues.py next US 4`, then `next UK 4`. Read them in that order. The list already weighs what each series has paid, how many missing prices the issue could fill, top-100 games, and one exploration pick in four. Don't read an issue it doesn't offer.

## SOURCES
Find things that print many prices at once: publisher catalogues, distributor and trade price lists, trade papers (Playthings, Leisure Line, CTW, MCV), annual buying guides, encyclopaedias, review indexes with prices, release schedules. Up to 20 searches. Test the best one or two. **US runs start with the newspaper columns** in `docs/PRICE-SOURCES-MORE.md`: 53 articles gave 33 prices with no scans. Record each in `docs/PRICE-SOURCES-MORE.md`: address, games, platforms, region, price type, reliability, access, how hard to extract, likely missing prices filled, overlap. Extract a good one whole. Five runs in a row with nothing: say so in this file and make that slot EXTRACT.

## SECOND LOOK
`python3 scripts/research/issues.py retry 8`. Use the private cache first (below). Try the other upload of the same issue if the register has an `alt`. If position reading still fails and the series is known to print prices, open the price pages as pictures.

## FAMOUS GAMES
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
Dan's private dashboard is the Claude artifact "Gameflation price research" (`e02b37ec-395f-4ae4-996f-b3d755ec45aa`).
1. `python3 scripts/research/dashboard.py --write` writes `research/weekly/<date>.json`, `latest.md`, and the six dashboard files in `research/weekly/board/` (not committed).
2. Upload those six with the artifact tool `upload_asset`, then `python3 scripts/research/dashboard.py datasets summary=<url> history=<url> regions=<url> platforms=<url> sources=<url> famous=<url>`.
3. Write each `research/weekly/board/docs/<name>.json` over `datasets/<name>` with `db_write_files`, op `update`, passing the current version from `db_get`. The page itself (`research/dashboard/index.html`) does not change.
