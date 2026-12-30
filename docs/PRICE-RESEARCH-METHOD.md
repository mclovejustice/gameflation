# Gameflation launch prices for Claude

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

## Round 3 (30 Dec 2026): estimated prices, most famous games first

- Working order: featured games, then by sales. Both US and UK.
- Best UK source type: magazines that print a list price for every game. Full scanned text is on archive.org at `https://archive.org/stream/<id>/<file>_djvu.txt`. Fetch ONE issue per request and wait 40 seconds or more; several at once gets every request refused.
- `64-magazine-NN` uses the file name `64 Magazine #NN_djvu.txt`. Tips pages print "Title: Publisher (£xx.xx)"; the directory at the back prints "Publisher, Reviewed, Price", but its titles and prices are in separate columns, so use an entry only when the title is unmistakable.
- `official-uk-playstation-magazine-issue-0NN-...` review boxes print PRICE beside PUBLISHER and RELEASE DATE.
- Not used: mail-order adverts, and list prices printed more than about a year after launch (ISS 64 fell from £64.99 to £34.99 inside six months).
- Issues to read next: 64 Magazine 11 to 17, 22 to 37; Official UK PlayStation Magazine 20 to 27, 42, 48, 54, 63, 65; PlayStation Plus 24 to 60; CVG 1990 to 1999; Mean Machines 1 to 21; Mean Machines Sega; Nintendo Magazine System 22 to 45; Nintendo Game Zone 1 to 18; CVG Go! 2 to 24 for Game Boy.
- US: Game Players and VideoGames & Computer Entertainment (1988 to 1995), Nintendo and Sony press releases (1996 on).

### Reading order after the first test run (30 Dec 2026, replaces the list above)

One-off review issues gave 0 to 2 prices each. Magazines with a full A to Z price directory are far better, so read those first.

1. **PlayStation Plus (UK)**: the back pages list every PlayStation game as "Title £44.99, Company, Players". Issue 40 (January 1999) has been read. Read every third issue first, so each game is caught within a year of launch: `playstation-plus-31`, 34, 37, 43, 46, 49, 52, 55, 58, 61. Then fill the gaps with 32, 33, 35, 36, 39, 41, 42, 44, 45, 47, 48, 50, 51, 53, 54, 56, 57, 59, 60, 62. Then the earlier ones for 1995 to 1997 games: `playstation-plus-vol-1-issue-1`, 2, 3, 4, 8, 10, 11; `playstation-plus-vol-2-issue-6`, 7, 8, 10, 12; `playstation-plus-issue-24-september-1997`, `-november-1997`, `-december-1997`, `-january-1998`, `-february-1998`, `-march-1998`.
2. **Official UK PlayStation Magazine** 20 to 24 and 27 (1997), 55, 63, 65, and **64 Magazine** 11 to 17, 19, 20, 22 to 37.
3. **TOTAL! (UK)** for SNES, NES and Game Boy: `total-issue-12-december-1992` through `total-issue-56-august-1996`. Only the review box counts ("FROM: publisher, PRICE:, RELEASE:"). The long lists in it are shop adverts.
4. **Nintendo Magazine System (UK)** `nintendo-magazine-system-uk-13-october-1993` to 51, and **Mean Machines** 9, 12, 13 for Mega Drive: review boxes ("BY:, PRICE:, RELEASE:").

Not worth reading: Play (UK) issue 37 and Mean Machines Sega 2 print adverts, not list prices, in the scanned text. No good US series has been found yet.

`python3 scripts/find-price-candidates.py <saved file> <platform> <YYYY-MM>` lists every price in an issue that we still need and that falls inside the one-year rule. DIRECTORY lines are the magazine's own list. CHECK lines are often shop adverts and usually have to be rejected. PRICE DETACHED lines have the title but the price has drifted away in the scan. MISREAD means the scan garbled the pound sign or pence: 244.99 for £44.99 is safe when the entry is otherwise clean, but pence such as .39 or .93 must be confirmed in another issue.

### What PlayStation Plus issues actually print (noted 30 Dec 2026, issues 31 to 55)

The finder script misses most of these, so also search the text by hand:

- Review boxes: "OUT APRIL BY VIRGIN COSTS £44.99" (issues 31 to 49, sometimes scanned as BOOSTS) or "PAY NO MORE THAN: £39.99" (issues 52 and 55). The box usually comes just before the game's title. Check that the publisher and description match.
- Lines like "Title . 86% PY . £34.99" or plain "Title . £29.99" lists are shop adverts. Reject them.
- The A to Z at the back of issue 55 prints "PRICE £39.99" for each game and is the best source so far. Issues 31 to 49 have an A to Z whose prices are mostly missing or drifted.
