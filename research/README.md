# Price research archive

Everything here is for research. The site build never reads or publishes this folder.

| What | Where |
| --- | --- |
| Every price seen in a magazine, for games we list or not | `evidence/magazines.jsonl` |
| Japanese list readings for our games, accepted and held | `evidence/japan.jsonl` |
| Reviewed entries that feed the catalogue | `data/sources/price-research/` |
| One line per source read: yield and time | `runs.jsonl` |
| Page layouts | `templates/` |
| Names magazines print for our games | `title-aliases.json` |
| Japanese names | `japan-names.txt` |

`python3 scripts/research/evidence.py` builds one searchable SQLite database from all of it: `stats`, `leads UK`, `search <title>`, `match`.
**After adding games to the catalogue run `evidence.py match`, then `evidence.py leads`.** The two-hourly research run does this too.

A candidate is a lead, never proof. Read the page (or its picture) before a price goes in the catalogue.

## Reading a magazine (one request)

1. File list: `https://archive.org/metadata/<id>/files`. Take the name ending `_djvu.xml`.
2. Fetch `https://archive.org/download/<id>/<name, URL-encoded>` with Parallel Search web_fetch, full_content and _save_result_to_file. It holds every word with its position, page by page (3 to 7 MB; it goes to a file, not into the chat).
3. `python3 scripts/research/layout_harvest.py <file> --id <id> --publication "<name>" --issue <n> --date <YYYY-MM> --region UK|US --platforms snes,nes,gb --write --text /tmp/issue.txt`
4. Run the older finder on `/tmp/issue.txt` as well: it catches review boxes this one misses.

NEEDED lines are games we still need. "high" is a clean price on a guide or review page. "biggest text on page" means the title is a guess: look.
Pages are classed CRITICAL (price guides), HIGH (reviews with prices), SECONDARY (adverts, kept but never used as list prices), LOW (no prices). A price the scan missed entirely cannot be seen by this check.

`ocr_template.py` reads titles from a saved page picture when the scan loses them (Nintendo Game Zone). Use only rows marked "both reads agree", and look at every CHECK row.

## Benchmarks, 31 December 2026

| Test | Result |
| --- | --- |
| PlayStation Plus 55: 7 prices confirmed by hand earlier | 5 of 7 found; 374 prices kept (7 kept before); 1 new price the hand read missed |
| PlayStation Plus 34: 2 confirmed by hand | 1 of 2 found; A to Z prices logged as "drifted" now sit beside their titles, though pence are often misread (.55 for .99) |
| GamePro 41: 3 confirmed by hand | 2 of 3 found; 14 clean title and price pairs |
| Nintendo Game Zone 08: 22 confirmed from pictures | 2 of 22 by position alone (titles do not scan), but all 7 guide pages picked out of 100 |
| Nintendo Game Zone 08 page 89, half-page picture, Tesseract | 28 priced games on the crop; every price was right where both reads agreed; the one misread price was flagged as a single read. Titles need checking |

So the harvester adds to the older finders and does not replace them. PaddleOCR and Docling were not tried: positions plus Tesseract covered the cases that mattered.

## Japanese lists

| List | Family | Notes |
| --- | --- | --- |
| nintendo.co.jp/n01/n64/software/allsoft.html, 1999, 1998, 1997, 1996 .html | official | all N64 games, before tax |
| sega.jp/history/hard/megadrive/software.html and software_l.html | official | Sega and third-party Mega Drive games |
| kakuseix.com/ziten/soft/{sfc,ps,fc,gb,md,gba,xbox,n64}.html | kakusei | |
| super-famicom.jp/etc00/gamelist/ and /data/ | kakusei | never differs from the one above in about 2,800 shared rows, so not separate evidence |
| cf276763.cloudfree.jp/game/list/ | kakusei (SFC), gdr (PS1) | matches those lists almost exactly |
| tk-nz.game.coocan.jp/gamedatabase/ (GAME Data Room) | gdr | has product codes. Its owner asks that whole tables are not republished, so only rows for our games are kept here |
| github.com/game-soft and webcyou-org/famicom-soft-list | github | same as kakusei for Game Boy and N64 |

Checked against official prices: 374 of 378 shared Mega Drive titles and 160 of 161 N64 titles agree with the kakusei list.

Held, needing one more source: run `evidence.py leads JP`.

Japanese release dates that look wrong in the catalogue (two families give another date; the prices were not applied): Super Mario Bros. 2 NES 1992-09-14, Baseball NES 1983-12-07, Xevious NES 1984-11-08, Donkey Kong NES 1983-07-15, Ogre Battle SNES 1993-03-12, Mortal Kombat Mega Drive 1994-05-27, Mortal Kombat Trilogy PS1 1998-04-02, Derby Stallion PS1 1997-07-17, Densha de Go! PS1 1997-12-18.

## Productivity log

`python3 scripts/research/evidence.py log publication="GamePro" id=<id> issue=41 pages=240 pagesWithPrices=30 candidates=64 accepted=2 corroborated=1 duplicates=0 conflicts=0 failedMatches=3 minutes=4 method=layout`
