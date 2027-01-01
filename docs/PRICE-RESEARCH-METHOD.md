# Gameflation launch prices for Claude

## Step 0: Wikipedia first, every time (Dan's rule, 1 January 2027)

Look at the game's Wikipedia article for a price before any magazine, shop list or newspaper. The steps are in `research/RUNS.md`, "Wikipedia first". Then one plain web search. Only then the sources below.

How we got this wrong: Street Fighter II (SNES, 1992) showed a guessed $69.99. Wikipedia says $74.99, and Electronics Boutique's 1992 holiday catalog agrees. We only used Wikipedia for names and dates, and the game had no page of its own, so nothing ever checked it.

**A famous game with no page is a fault.** If a series page lists a pre-2006 game we have no page for, note it in the log under "missing page".

## Start with one source that covers many games. Save magazine scans for gaps.

1\. Group missing prices by territory, platform and year. Use Wikipedia and Wikidata for local titles, dates and references. Follow citations to the original evidence.

2\. Japan first. Extract entire publisher tables once, then match by Japanese title, platform, date and product code. Search “ソフトウェア一覧 価格” with the console name. Check tax basis and reissues.  
Sega’s Mega Drive table lists Sonic 2 (G-4088) at ¥6,800. Gameflation currently shows ¥7,800. Review this first. Treat the retrospective table as official documentation and look for period evidence for Verified.  
https\://www\.sega.jp/history/hard/megadrive/software.html

3\. UK and US. Search the release month in newspaper archives and publisher press releases. Try the title, platform, year and “pounds” or “RRP” for the UK, “suggested retail price” or “will be sold for” for the US. Older UK archives spell out pounds. Search adjacent months too.  
UK example — The Independent, 17 December 1992\. Sonic 2 cost £39.99 on Mega Drive and £27.99 on Game Gear. Record as reported prices near launch.  
https\://www\.independent.co.uk/news/a-prickly-object-of-desire-zapped-sonic-the-hedgehog-beats-mario-the-italian-plumber-at-his-own-game-1564010.html  
US example — Microsoft, 8 November 2004\. Halo 2 standard \$49.99, limited \$54.99.  
https\://news.microsoft.com/source/2004/11/08/halo-2-invasion-causes-midnight-madness-frenzy/

4\. Save source URL, date, exact edition, territory and price type. Keep advertised prices separate from official RRPs. Follow Gameflation’s evidence labels. If text searches fail, search existing OCR for a whole batch and inspect only matching pages. Leave unresolved prices flagged.

## START HERE (31 Dec 2026, evening): how each issue is read now

**Before reading any issue, do Step 0 at the top of this file: Wikipedia first.**

Full detail and benchmarks: `research/README.md`. This section says HOW to read; the lists below say WHAT to read.

1. Fetch the issue's `_djvu.xml`, not its `_djvu.txt`. It is one request, and it gives page breaks and the position of every word, so prices that "drifted" are found beside their titles.
2. Run `scripts/research/layout_harvest.py ... --write --text /tmp/issue.txt`. It keeps EVERY price in the archive, needed today or not.
3. Run the older finder script on `/tmp/issue.txt` too. Each finds prices the other misses.
4. Record the result: `issues.py set`, `evidence.py log`, and the usual log line.
5. After any games are added to the catalogue, run `evidence.py match` and `evidence.py leads` before looking anywhere new.

**What to read is now decided by `python3 scripts/research/issues.py next US 4` (or UK).** It holds 1,250 issues that have readable text, and replaces every "read next" list below. Those lists stay only for their notes on how each magazine prints prices. Each run's job is in `research/RUNS.md`.

**A bad scan is not "no prices".** Use the right status: `poor-ocr` or `partially-extracted` when prices are there but unreadable, `no-relevant-content` only when the magazine was readable and had none. Better reading later brings the first two back by itself.

Sega Retro blocks automated reading: leave it.

**Lists copied from each other are one source.** Before counting two lists as agreement, compare a few hundred shared rows. If they never differ, they share an origin. Two readings of the same page are also one source.

**Japan is done from complete lists** (349 prices on 31 December). Only the held games are left: `evidence.py leads JP`.

## Round 3 (30 Dec 2026): estimated prices, most famous games first

- Working order: featured games, then by sales. Both US and UK.
- Best UK source type: magazines that print a list price for every game. Full scanned text is on archive.org at `https://archive.org/stream/<id>/<file>_djvu.txt`. Fetch ONE issue per request and wait 40 seconds or more; several at once gets every request refused.
- `64-magazine-NN` uses the file name `64 Magazine #NN_djvu.txt`. Tips pages print "Title: Publisher (£xx.xx)"; the directory at the back prints "Publisher, Reviewed, Price", but its titles and prices are in separate columns, so use an entry only when the title is unmistakable.
- `official-uk-playstation-magazine-issue-0NN-...` review boxes print PRICE beside PUBLISHER and RELEASE DATE.
- Not used as list prices: mail-order adverts, and list prices printed more than about a year after launch (ISS 64 fell from £64.99 to £34.99 inside six months).
- Issues to read next: 64 Magazine 11 to 17, 22 to 37; Official UK PlayStation Magazine 20 to 27, 42, 48, 54, 63, 65; PlayStation Plus 24 to 60; CVG 1990 to 1999; Mean Machines 1 to 21; Mean Machines Sega; Nintendo Magazine System 22 to 45; Nintendo Game Zone 1 to 18; CVG Go! 2 to 24 for Game Boy.
- US: Game Players and VideoGames & Computer Entertainment (1988 to 1995), Nintendo and Sony press releases (1996 on).

### READ FIRST: order from 31 Dec 2026 (comes before every list below)

The 1997 to 2001 PlayStation issues are down to about one new price each, while SNES, NES, Mega Drive and Game Boy still have hundreds of gaps. Read these first, then carry on with the older lists.

**Live web pages for PlayStation 2, Xbox and Game Boy Advance (2001 to 2007), every run, before the magazines**

Magazine scans are thin for these years, but articles from the time are still online and print list prices. Work through the missing and estimated PS2, Xbox and GBA games, about 15 searches per run, UK and US, with the Parallel Search web_search tool (fallback order as usual). These sites do not count towards the 45-second archive.org gap or the 8 issues.
- US: GameSpot news, "<game> ships": "suggested retail price of $49.99". Search `site:gamespot.com <game> ships retail price`. Read each price against its platform: one article often gives different prices for console, GBA and PC.
- UK: the Guardian's "Games watch" and "Games reviews" columns, with "Xbox, £39.99 Climax/Microsoft" under each title. Search `site:theguardian.com games <game> <year> £`. The Independent ran the same kind of column.
- The article must date from around that region's launch, and the title and platform must match. sourceType "news".
- Best single source found (31 Dec): the Guardian's Games watch columns, listed at `https://www.theguardian.com/games/series/gameswatch` (fetch with Parallel web_fetch, full content; pages 2 and 3 of the list gave network errors, so find older columns by search). Each game has its platform and price under the title. Columns read are linked in the research files and log.
- Do NOT use the Wayback Machine (web.archive.org): it is blocked here. Do not go round that.
- Official UK PlayStation 2 Magazine 2003 is on archive.org too: `Playstation2OfficialMagazineUK033` prints "PRICE: £39.99" in its review boxes. Look for other numbers with the same id pattern.

**Noted 31 Dec, afternoon run**
- **CVG Christmas round-ups are very good.** Issue 146 (January 1994) reprints its reviews with "£32.99 by SEGA" and "REVIEWED: AUGUST ISSUE" under each, and gave 5 prices. The finder script misses this format: search the text for "REVIEWED:". Try the January issue of other years.
- **BBC Sport "Let's Play" game reviews** (news.bbc.co.uk/sport2/hi/funny_old_game/game_reviews/) print "Price: £39.99" with the platform, about 2001 to 2005. Use them in the article searches.
- **CVG Go!** issues 01 to 03 gave no usable prices (they scan as 24.00). Leave the rest until the other UK lists are done.

**Noted 31 Dec, 16:13 run**
- CVG 1994 has 'REVIEWS OUT NOW' recommendations ('TITLE / FORMAT / PUBLISHER, PRICE:') and a buyers' guide ('Title Publisher/£xx.xx'). The finder script misses or mis-pairs both: search for "/£" and "PRICE:" and read by hand (issues 153 and 155).
- BBC Sport "Let's Play" pages still hold unused PS2 and Xbox sports prices; search by game title.

**UK**
1. **Nintendo Game Zone**, ids `nintendo-game-zone-01` to `-18` (no 10), issue 1 = November 1992, issue 8 = June 1993. Its games guide (pages 85 to 91 in issue 8) lists about 350 SNES, NES and Game Boy games as "Nintendo/£39.99". Issue 8 alone gave 22 prices. READ THE PAGE PICTURES, NOT THE TEXT: the titles are in display type and scan as gibberish, so matching prices from the text alone gives the wrong game. Open `https://archive.org/download/nintendo-game-zone-08/page/n88_w2000.jpg` in the cloud browser and take zoomed screenshots of each part of the page (n88 is page 89: picture number = page number minus 1). The title is ABOVE its price. Section logos mark NES, then Super NES, then Game Boy. Hold whole-pound prices such as £45, and skip "tba". Same 45-second gap. If this run has no browser tools, log "needs page pictures" and move on: it does not count as a failed try. Next: 05, 03, 01, 11, 13, 15, 17, then the rest.
2. **CVG Go!**, ids `Computer_and_Video_Games_Go_Magazine_01` to `_24`, for Game Boy and Game Gear. Reviews end "GAME GEAR- £24.99". Run the UK checker with `--boxes`.
3. **CVG** 1993 to 1996: `Computer_and_Video_Games_Issue_141_1993-08_EMAP_Images_GB`, 146, 153, 155, 168 to 181 (same id pattern), and 0191 onwards only after that. For PlayStation 2, Xbox and Game Boy Advance: `Computer_and_Video_Games_Issue_0240`, `_0246`, `_0259`, `_0271`, `_0272`, `_0273`, `_0276`, `_0277`. Untested: try one of each first.
4. **Specialist UK magazines** in `docs/PRICE-SOURCES-MORE.md`: test one issue of each family, starting with GB Action, GBX, Total Game Boy and Sega Master Force. Read this list alongside items 1 to 3, one family per run.
   GB Action tested 31 Dec (issue 10, March 1993): scanned text prints clear "PRICE • £24.99 / RELEASE DATE" review boxes. Keep it, and read the 1994 issues first (most Game Boy gaps launched then). Match each box to the review on the same page.
5. **TOTAL!** and **Nintendo Magazine System**, as listed below.
6. **Argos catalogues**, as a fallback only, once a game has been looked for in the magazines and news articles for its year. Rules and addresses are in `docs/PRICE-SOURCES-MORE.md`. US shop catalogues work the same way.

**US**
1. **GamePro 1990 to 1996** and **VideoGames & Computer Entertainment 1988 to 1993** (items 3 and 4 of the US list below).
2. Then finish GamePro 1997 to 2003. The checker now repairs dollar signs scanned as 5 or S and marks them "[misread $]", so the 1996 to 2000 issues that gave nothing before (102, 103, 104 and similar) can be read once more.

Tried on 31 Dec and rejected: CVG Complete Guide to Consoles 3 (shop adverts only), Mean Machines Sega 20 (poor scan, mostly adverts), Official UK PlayStation 2 Magazine 001 to 006 (clear prices, but every game in those months is already done).

### Reading order after the first test run (30 Dec 2026, replaces the list above)

One-off review issues gave 0 to 2 prices each. Magazines with a full A to Z price directory are far better, so read those first.

1. **PlayStation Plus (UK)**: the back pages list every PlayStation game as "Title £44.99, Company, Players". Issue 40 (January 1999) has been read. Read every third issue first, so each game is caught within a year of launch: `playstation-plus-31`, 34, 37, 43, 46, 49, 52, 55, 58, 61. Then fill the gaps with 32, 33, 35, 36, 39, 41, 42, 44, 45, 47, 48, 50, 51, 53, 54, 56, 57, 59, 60, 62. Then the earlier ones for 1995 to 1997 games: `playstation-plus-vol-1-issue-1`, 2, 3, 4, 8, 10, 11; `playstation-plus-vol-2-issue-6`, 7, 8, 10, 12; `playstation-plus-issue-24-september-1997`, `-november-1997`, `-december-1997`, `-january-1998`, `-february-1998`, `-march-1998`.
2. **Official UK PlayStation Magazine** 20 to 24 and 27 (1997), 55, 63, 65, and **64 Magazine** 11 to 17, 19, 20, 22 to 37.
3. **TOTAL! (UK)** for SNES, NES and Game Boy: `total-issue-12-december-1992` through `total-issue-56-august-1996`. Only the review box counts ("FROM: publisher, PRICE:, RELEASE:"). The long lists in it are shop adverts.
4. **Nintendo Magazine System (UK)** `nintendo-magazine-system-uk-13-october-1993` to 51, and **Mean Machines** 9, 12, 13 for Mega Drive: review boxes ("BY:, PRICE:, RELEASE:").

Not worth reading: Play (UK) issue 37 and Mean Machines Sega 2 print adverts, not list prices, in the scanned text. US magazines are in their own section below.

`python3 scripts/find-price-candidates.py <saved file> <platform> <YYYY-MM>` lists every price in an issue that we still need and that falls inside the one-year rule. DIRECTORY lines are the magazine's own list. CHECK lines are often shop adverts and usually have to be rejected. PRICE DETACHED lines have the title but the price has drifted away in the scan. MISREAD means the scan garbled the pound sign or pence: 244.99 for £44.99 is safe when the entry is otherwise clean, but pence such as .39 or .93 must be confirmed in another issue.

### What PlayStation Plus issues actually print (noted 30 Dec 2026, issues 31 to 55)

The finder script now lists review boxes as REVIEW lines, with the needed game named after the box. Still search the text by hand for respelled titles:

- Review boxes: "OUT APRIL BY VIRGIN COSTS £44.99" (issues 31 to 49, sometimes scanned as BOOSTS) or "PAY NO MORE THAN: £39.99" (issues 52 and 55). The box usually comes just before the game's title. Check that the publisher and description match.
- Lines like "Title . 86% PY . £34.99" or plain "Title . £29.99" lists are shop adverts. Reject them.
- The A to Z at the back of issue 55 prints "PRICE £39.99" for each game and is the best source so far. Issues 31 to 49 have an A to Z whose prices are mostly missing or drifted.


### US reading order (30 Dec 2026)

Two US magazines print prices for every game they review. Read these ids; many other GamePro uploads are images only, with no text (their file list has no `_djvu.txt`), so skip those rather than counting them as a failure.

1. **GamePro holiday shopping guides** first: the December issues. December 1999 gave 11 prices on its own, as "Donkey Kong 64 (Nintendo) $59.99". Skip its "Budget Blockbusters" list: those are reduced prices. Ids: `GamePro_Issue_113_December_1998`, `game-pro-issue-147-december-2000_202212`, `game-pro-issue-158-november-2001`, `game-pro-issue-160-january-2002`, `GamePro_Issue_099_Volume_09_Number_12_1996-12_IDG_Publishing_US`, `GamePro_Issue_111_Volume_09_Number_12_1997-12_IDG_Publishing_US`, `game-pro-issue-77-december-1995`, `game-pro-issue-53-december-1993`, `game-pro-issue-41-december-1992`, `game-pro-issue-29-december-1991`, `GamePro_Issue_017_December_1990`, `GamePro_Issue_005_December_1989`.
2. **GamePro 1997 to 2001** (PlayStation and N64, the biggest US gap): `GamePro_Issue_100_...1997-01` to `GamePro_Issue_111_...1997-12` (ids ending `_IDG_Publishing_US`), `game-pro-issue-116-may-1998`, `GamePro_Issue_111_October_1998`, `game-pro-issue-126-march-1999_202308`, 127, 128, `GamePro_Issue_120_July_1999`, `GamePro_Issue_122_September_1999`, `game-pro-issue-134-november-1999`, 137, 139, 141 to 149, 152, 155 to 158. The issue number and month in some file names are wrong: use the month printed on the contents page.
3. **GamePro 1990 to 1996** (NES, SNES, Genesis, Game Boy): `game-pro-issue-7-february-1990` to `game-pro-issue-80`. Boxes read "World of Illusion ... by Sega ... $49.99 ... Available March".
4. **VideoGames & Computer Entertainment** 1988 to 1993 for NES, Master System, Genesis and early SNES: `vgce_02`, `vgce_89-04`, `vgce_89-09`, `vgce_90-02` to `vgce_93-02`, and `video-games-computer-entertainment-<month>-<year>`. Headings read "Super Mario Bros. 2, Nintendo, For the Nintendo Entertainment System ($39.95)".
5. GamePro 2002 to 2003 for PlayStation 2, Xbox and Game Boy Advance: `game-pro-issue-161-february-2002` to 180.

Run `python3 scripts/find-us-review-prices.py <saved file> <YYYY-MM>`; add `--all` to list every box by eye. BOX and HEAD lines pair title and price directly. NEAR lines only mean the game is named somewhere in the text before that price: read the review and confirm it is that game and that platform. Retailer adverts (Target, Electronics Boutique, Best Buy, order forms) are not used. If the same issue prints two different prices for one game, hold it (Spyro 2 is $39.99 in the review and $44.99 in the guide).

Tried and not useful: Game Players Encyclopedia of Nintendo Games (no prices), GamePro November 1994 (boxes scan badly). Some GamePro and Ultra Game Players issues are also at `https://retrocdn.net/images/.../GamePro_US_0NN.pdf`, found by web search; that site is not subject to archive.org's one-a-minute limit.

### Game Gear (added 30 Dec 2026, platform key `gg`)

40 Game Gear games are in the catalogue. Japanese prices are complete; most US and all UK prices are missing. GamePro reviews carry a "Game Gear Game ProFile" heading, so check for that before using a price: the same title often has a dearer Genesis version. For the UK, try Mean Machines Sega, Sega Power and CVG review boxes. Fetch tools cannot read Sega Retro, but it opens in Daniel's built-in browser. Its two lists, `List_of_Game_Gear_games_in_the_United_States` and `..._in_the_United_Kingdom`, give most prices with a citation. Use only cited prices, and check the row is Game Gear, not Master System. Its magazine pages can be opened too: `https://segaretro.org/index.php?title=File:GamePro_US_062.pdf&page=136`. Both lists were worked through in full on 31 Dec 2026, so do not repeat them: games still blank have no cited price there and need another source.

GamePro 1997 (noted 31 Dec 2026): issues 102, 103 and 104 gave no usable prices because few review boxes scan. Read `game-pro-issue-116-may-1998` onwards first; come back to issues 105 to 110 after that.

GamePro 2000 (noted 31 Dec 2026, issues 137 to 143): the scan often reads the dollar sign as 5 ("539.99" is $39.99), and the finder script skips those boxes. Search the text for "Published by" and read each box by eye. Earlier GamePro issues that gave very few boxes may be worth a second look for the same reason.
