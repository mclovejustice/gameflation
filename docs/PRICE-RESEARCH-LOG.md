# Price research log

One line per issue attempted: date and time (Sofia) | archive.org id | result | prices applied | prices held.

2026-12-30 18:21 | mean-machines-sega-magazine-02 | no usable prices (review prices not in the scanned text; only adverts) | 0 | 0
2026-12-30 18:23 | Mean_Machines_Issue_11_1991-08_EMAP_Images_GB | no usable prices for catalogue games | 0 | 0
2026-12-30 18:24 | Mean_Machines_Issue_10_1991-07_EMAP_Images_GB | read | 1 | 0
2026-12-30 18:27 | nintendo-magazine-system-uk-26-november-1994 | read | 2 | 0
2026-12-30 18:42 | playstation-plus-issue-040-january-1999 | read (A to Z price directory) | 2 | 0
2026-12-30 18:42 | play-uk-issue-37-august-1998 | no usable prices (adverts only) | 0 | 0
2026-12-30 18:42 | total-issue-37-january-1995 | sampled only, review boxes still to be read | 0 | 0

## Test run notes (30 December 2026, 18:18 to about 18:28 Sofia)

Time per issue (approximate, including the 45-second waits):

| Issue | Time | Usable prices |
| --- | --- | --- |
| Mean Machines Sega 2 (Nov 1992) | about 2 min | 0: review prices are not in the scanned text, only mail-order adverts |
| Mean Machines 11 (Aug 1991) | about 2 min | 0 for catalogue games needing a price |
| Mean Machines 10 (Jul 1991) | about 1 min | 1: review boxes scan well |
| Nintendo Magazine System 26 (Nov 1994) | about 3 min | 2: review boxes scan well, but columns need care to match platform |

Refused: nothing. Parallel web_fetch served every archive.org request; no fallback service was needed.

Unclear or did not work as written:
- add_repo was not available in this session. The repository was already cloned and push worked.
- Commit messages must end with [skip netlify], but the session also asks for attribution lines at the end. The first commit has [skip netlify] on its subject line only; the second also has it as the last line of the message.
- The log times first written were typed by hand and a few minutes out; they are corrected above from file times.
- The method file suggests Mean Machines Sega and Nintendo Magazine System without archive.org ids, so each new series needs one search request first.

Next to try: Mean Machines 9, 12 and 13; Nintendo Magazine System 17 to 21 and 27 (27 has a review-guide supplement). Mean Machines Sega may be a poor source for text searching, judging from one issue.
2026-12-30 18:49 | playstation-plus-31 | read (review boxes) ; Resident Evil 2 UK corrected from 49.99 (issue 40) to 44.99, closer to launch | 1 | 0
2026-12-30 18:50 | playstation-plus-34 | read (review boxes; shop advert lists rejected; A to Z prices drifted: Final Fantasy VII, Crash Bandicoot 2, Cool Boarders 2, Monopoly, NASCAR 98, Ace Combat 2, Grand Theft Auto) | 2 | 0
2026-12-30 18:51 | playstation-plus-37 | read (review boxes; shop adverts rejected; A to Z prices drifted) | 1 | 0
2026-12-30 18:51 | playstation-plus-43 | read (review boxes; shop adverts rejected) | 3 | 0
2026-12-30 18:52 | playstation-plus-46 | read (review boxes; shop adverts rejected; Ape Escape box not clearly matched) | 1 | 0
2026-12-30 18:52 | playstation-plus-49 | read (review boxes; shop adverts rejected) | 2 | 0
2026-12-30 18:53 | playstation-plus-52 | read (review price boxes; shop adverts rejected; 007: Tomorrow Never Dies price garbled) | 1 | 0
2026-12-30 18:54 | playstation-plus-55 | read (A to Z price directory, very good; unclear: Resident Evil 3, Grand Theft Auto 2) | 7 | 0

## Test run 2 notes (30 December 2026, about 18:47 to 18:55 Sofia)

The request for a 4-issue test arrived after this run had already read 8 issues under the normal limit, so the notes cover all 8. The first 4 (31, 34, 37, 43) are the ones the test asked for. All 8 took about 8 minutes. No archive.org request was refused and no fallback service was needed.

| PlayStation Plus issue | New prices | Corrections | Held or unclear (no price changed) |
| --- | --- | --- | --- |
| 31 | 0 | 1 (Resident Evil 2, 49.99 to 44.99) | none |
| 34 | 2 | 0 | A to Z prices detached: Final Fantasy VII, Crash Bandicoot 2, Cool Boarders 2, Monopoly, NASCAR 98, Ace Combat 2, Grand Theft Auto |
| 37 | 1 | 0 | A to Z prices detached |
| 43 | 3 | 0 | none noted |
| 46 | 1 | 0 | Ape Escape (price box not clearly matched; settled by issue 55) |
| 49 | 2 | 0 | none noted |
| 52 | 1 | 0 | 007: Tomorrow Never Dies (price garbled) |
| 55 | 7 | 0 | Resident Evil 3, Grand Theft Auto 2 |

First 4 issues: 6 new prices and 1 correction. All 8: 17 new prices and 1 correction.

Unclear or did not work as written:
- The reading order expects a price list in every issue. In 31 to 49 the usable prices were in review boxes, which the finder script does not pick up. Only issue 55 had a usable A to Z list. Details are now in the method file.
- "When a later issue prints a different price, prefer the issue closest to launch" also says nothing about how to change a price already applied: the apply script will not overwrite it. Resident Evil 2 was edited directly in the research file and catalogue.json. The task also says to hold a price when sources conflict, so please confirm that 44.99 is the right choice.
- Unmatched or detached titles were noted in the log and not added to the research file as held entries.
- Commit messages have [skip netlify] on the first line, with the attribution lines after it.

2026-12-30 19:10 | game-pro-issue-135-december-1999_202301 | read (US; holiday shopping guide and review boxes) | 11 | 1
2026-12-30 19:10 | retrocdn GamePro_US_044 (March 1993) | read (US review boxes) | 1 | 0
2026-12-30 19:10 | retrocdn GamePro_US_023 (June 1991) | no prices for games we need (US) | 0 | 0
2026-12-30 19:10 | GamePro_Issue_064_November_1994 | no usable prices (US; boxes scan badly) | 0 | 0
2026-12-30 19:10 | game-pro-issue-180-september-2003 | sampled only (US) | 0 | 0
2026-12-30 19:20 | vgce_02 | sampled only (US), full read still to do | 0 | 0
2026-12-30 19:20 | Game_Players_Encyclopedia_of_Nintendo_Games_Vol_01 | no prices printed (US) | 0 | 0

2026-12-30 19:45 | check | all 17 new UK prices from PlayStation Plus 31 to 55, plus Resident Evil 2, compared with the scans: all correct
2026-12-30 20:15 | GamePro_Issue_113_December_1998 | read (US; review boxes, few print prices; shop adverts rejected) | 1 | 0
2026-12-30 20:17 | game-pro-issue-147-december-2000_202212 | read (US; review boxes; accessory prices rejected; Crash Bash price unreadable) | 5 | 0
2026-12-30 20:18 | game-pro-issue-158-november-2001 | read (US; review boxes; other boxes for games already sourced or not in catalogue) | 1 | 0
2026-12-30 20:20 | game-pro-issue-160-january-2002 | read (US; review boxes; no price found for Dead or Alive 3, Crash Bandicoot: The Wrath of Cortex, Agent Under Fire) | 4 | 0
2026-12-30 20:20 | GamePro_Issue_099_Volume_09_Number_12_1996-12_IDG_Publishing_US | no usable prices (US; only two dollar prices in the scanned text) | 0 | 0
2026-12-30 20:20 | playstation-plus-58 | read (UK; no usable prices for games we need: review boxes are for other games, price list is a shop advert) | 0 | 0
2026-12-30 20:21 | playstation-plus-61 | read (UK; no usable prices: review boxes are for other games, price list is a shop advert) | 0 | 0
2026-12-30 20:22 | playstation-plus-32 | read (UK; review boxes; shop adverts rejected; A to Z prices drifted; a £34.99 SCEE snowboarding box not clearly matched) | 2 | 0
2026-12-30 22:15 | GamePro_Issue_111_Volume_09_Number_12_1997-12_IDG_Publishing_US | read (US; review boxes; only ten dollar boxes scan; Resident Evil box is the Saturn version, already sourced) | 2 | 0
2026-12-30 22:16 | game-pro-issue-77-december-1995 | read (US; review boxes) | 2 | 0
2026-12-30 22:18 | game-pro-issue-53-december-1993 | read (US; review boxes checked by eye; other boxes are for games we do not need, adverts and accessories) | 1 | 0
2026-12-30 22:19 | game-pro-issue-41-december-1992 | read (US; review boxes) | 3 | 0
2026-12-30 22:20 | game-pro-issue-29-december-1991 | read (US; review boxes) | 4 | 0
2026-12-30 22:21 | playstation-plus-33 | read (A to Z price directory and review boxes; shop advert lists rejected) | 1 | 0
2026-12-30 22:22 | playstation-plus-35 | read (A to Z price directory and review boxes; shop advert lists rejected) | 1 | 0
2026-12-30 22:23 | playstation-plus-36 | read (review boxes and A to Z price directory; Final Fantasy VII, Cool Boarders 2 and Everybody's Golf list prices drifted) | 3 | 0
2026-12-31 00:15 | GamePro_Issue_017_December_1990 | read (US; Game Boy holiday catalogue; 1989 games such as Tennis, Golf, Baseball, Alleyway and Super Mario Land left alone as more than a year after launch) | 6 | 0
2026-12-31 00:15 | GamePro_Issue_005_December_1989 | read (US; no game prices printed in the scanned text) | 0 | 0
2026-12-31 00:16 | GamePro_Issue_100_Volume_09_Number_01_1997-01_IDG_Publishing_US | read (US; review boxes; only nine dollar boxes scan) | 1 | 0
2026-12-31 00:17 | GamePro_Issue_101_Volume_09_Number_02_1997-02_IDG_Publishing_US | read (US; review boxes) | 2 | 0
2026-12-31 00:18 | GamePro_Issue_102_Volume_09_Number_03_1997-03_IDG_Publishing_US | read (US; review boxes; only six dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 00:20 | playstation-plus-39 | read (UK; review boxes are for other games; price list is a shop advert; Test Drive 5 box not clearly matched) | 0 | 0
2026-12-31 00:21 | playstation-plus-41 | read (UK; review boxes and price list; shop adverts rejected; Devil Dice box £39.99 held) | 0 | 1
2026-12-31 00:21 | playstation-plus-42 | read (UK; review boxes; shop adverts rejected; A to Z prices drifted) | 1 | 0
2026-12-31 02:13 | GamePro_Issue_103_Volume_09_Number_04_1997-04_IDG_Publishing_US | read (US; review boxes; only six dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 02:14 | GamePro_Issue_104_Volume_09_Number_05_1997-05_IDG_Publishing_US | read (US; review boxes; only five dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 02:14 | playstation-plus-44 | read (UK; review boxes; shop advert lists rejected) | 1 | 0
2026-12-31 02:15 | game-pro-issue-116-may-1998 | read (US; review boxes; other boxes are for games we do not need, adverts and accessories) | 2 | 0
2026-12-31 02:15 | playstation-plus-45 | read (UK; review boxes are for other games or a Platinum re-release; price lists are shop adverts) | 0 | 0
2026-12-31 02:15 | GamePro_Issue_111_October_1998 | read (US; review boxes; only eight dollar boxes scan) | 1 | 0
2026-12-31 02:16 | GamePro_Issue_111_October_1998 | second pass: price for a title the scan spells 'FI World Grand Prix' | 1 | 0
2026-12-31 02:16 | playstation-plus-47 | read (UK; review boxes are for other games; price lists are shop adverts) | 0 | 0
2026-12-31 02:18 | game-pro-issue-126-march-1999_202308 | read (US; review boxes; shop price list at the back rejected) | 1 | 0
2026-12-31 04:15 | game-pro-issue-127-april-1999 | read (US; review boxes; only three dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 04:17 | game-pro-issue-128-may-1999 | read (US; review boxes; sweepstakes values rejected) | 3 | 0
2026-12-31 04:19 | GamePro_Issue_120_July_1999 | read (US; review boxes; only five dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 04:21 | GamePro_Issue_122_September_1999 | read (US; review boxes; only four dollar boxes scan, none for games we need) | 0 | 0
2026-12-31 04:23 | game-pro-issue-134-november-1999 | read (US; review boxes; Jet Force Gemini box prints 59.95 against our documented 49.99, left alone) | 1 | 0
2026-12-31 04:24 | playstation-plus-48 | read (UK; review boxes are for games we do not need; price lists are shop adverts) | 0 | 0
2026-12-31 04:26 | playstation-plus-50 | read (UK; Essential 101 price list and reviews; shop adverts rejected; Metal Gear Solid VR Missions review prints 18.99, possibly a misread, left alone; Devil Dice listed at 34.99 against 39.99 in issue 41, still held) | 5 | 0
2026-12-31 04:27 | playstation-plus-51 | read (UK; review boxes and Essential 101 list; shop adverts rejected; Devil Dice listed at 34.99 again, still held) | 1 | 0
2026-12-31 06:15 | game-pro-issue-137-february-2000 | read (US; review boxes; priced boxes are for games we do not need) | 0 | 0
2026-12-31 06:17 | playstation-plus-53 | read (UK; Essential 101 A to Z list; only needed game is Resident Evil 3, its 39.99 held until another issue confirms) | 0 | 1
2026-12-31 06:19 | game-pro-issue-139-april-2000 | read (US; review boxes) | 5 | 0
2026-12-31 06:20 | playstation-plus-54 | read (UK; A to Z list; Resident Evil 3 price box still cannot be matched with certainty, stays held; nothing else needed) | 0 | 0
2026-12-31 06:21 | game-pro-issue-141-june-2000 | read (US; review boxes; Perfect Dark box prints 69.95 but LA Times June 2000 says 60, held) | 2 | 1
2026-12-31 06:23 | playstation-plus-56 | read (UK; A to Z list and review boxes; settles Resident Evil 3 held from issue 53) | 2 | 0
2026-12-31 06:24 | game-pro-issue-142-july-2000 | read (US; review boxes; other boxes are for games we do not need) | 1 | 0
2026-12-31 06:25 | game-pro-issue-143-august-2000 | read (US; review boxes; Spec Ops: Stealth Patrol held, text says 9.99 and box scans as 559.99) | 1 | 1
2026-12-31 08:16 | game-pro-issue-144-september-2000 | read (US; review boxes; Chrono Cross: a $39.99 RPG box with no title or publisher line is probably its own, not applied, another issue needed) | 1 | 0
2026-12-31 08:17 | playstation-plus-57 | read (UK; review boxes; shop adverts rejected) | 1 | 0
2026-12-31 08:18 | game-pro-issue-145-october-2000 | read (US; review boxes; release-list price pages at the back rejected as a shop advert) | 1 | 0
2026-12-31 08:18 | playstation-plus-59 | read (UK; review boxes are for games we do not need; price lists are shop adverts) | 0 | 0
2026-12-31 08:19 | game-pro-issue-146-november-2000 | read (US; review boxes) | 2 | 0
2026-12-31 08:19 | playstation-plus-60 | read (UK; review boxes are for games we do not need; no price list usable) | 0 | 0
2026-12-31 08:19 | game-pro-issue-148-january-2001 | read (US; review boxes; Hey You, Pikachu! box scans as 2549.99, unclear whether it includes the microphone, not applied, another issue needed) | 1 | 0
2026-12-31 08:20 | game-pro-issue-149-february-2001 | read (US; review boxes) | 2 | 0
2026-12-31 09:25 | nintendo-game-zone-08 | read from page pictures (UK; games guide, pages 86 to 91; page 85 not read) | 22 | 2
2026-12-31 10:17 | web search (15 searches + article pages) | searched: God of War, Devil May Cry 3, Metal Gear Solid 3, Fable, Ninja Gaiden, Forza, Jade Empire, Tekken 4, Jak and Daxter, Ace Combat 04, Devil May Cry, Max Payne, Dynasty Warriors 3, Mario Kart Super Circuit, Wario Land 4, Golden Sun, Dead or Alive 3, Morrowind, RalliSport, Battlefront, NFS Underground, Mercenaries, Republic Commando, Soulcalibur II, KOTOR, Simpsons Hit & Run, Prince of Persia, Splinter Cell, Beyond Good & Evil, Driver 3, Ratchet & Clank, Blinx, MechAssault, Nightfire, God of War II, Dragon Quest VIII, Yakuza, Guitar Hero III, PES 2008, Metroid Zero Mission, Mario vs Donkey Kong, FF Tactics Advance, Destroy All Humans, Conker, Call of Duty Finest Hour, NFS Underground 2, Devil May Cry 2, Virtua Fighter 4, Onimusha 2. Guardian Games watch columns read: 2002-01-10, 2003-04-24/05-15/09-18/10-30/11-27, 2004-02-05/12/26, 03-04/11, 06-03/17, 08-12/26, 10-21, 11-04/25, 12-02/09, 2005-01-13, 02-24, 03-17/31, 06-16/30, 07-14, 08-11/25 | 7 | 0
2026-12-31 10:17 | vgce_02 | full read (US; review headings; other headings are for games we do not need or released more than a year earlier) | 1 | 0
2026-12-31 10:19 | game-pro-issue-7-february-1990 | read (US; review boxes are for games we do not need) | 0 | 0
2026-12-31 10:21 | Computer_and_Video_Games_Go_Magazine_01 | read (UK; Game Boy and Game Gear review prices; Out Run GG scans as 24.001, held; Punisher GB not in catalogue) | 0 | 1
2026-12-31 10:22 | Computer_and_Video_Games_Go_Magazine_02 | read (UK; review prices scan as 24.00 or 24.0C, unclear; no needed game among them) | 0 | 0
2026-12-31 10:23 | vgce_89-04 | read (US; review headings are for games we do not need) | 0 | 0
2026-12-31 10:24 | vgce_90-02 | read (US; review headings; other headings are for games we do not need) | 1 | 0
2026-12-31 10:26 | gb-action-10-march-1993 | read (UK; clear review price boxes, but all for games we do not need) | 0 | 0
2026-12-31 10:27 | gb-action-21 | read (UK; review price boxes are for games we do not need; price lists are shop adverts) | 0 | 0
2026-12-31 10:27 | nintendo-game-zone-05 | needs page pictures (no browser in this run; not a failed try) | 0 | 0
2026-12-31 12:15 | game-pro-issue-30-january-1992 | read (US; review boxes) | 4 | 0
2026-12-31 12:16 | web search (6 search calls + Guardian pages) | searched: Jet Set Radio Future, Doom 3, Psychonauts, Stranger's Wrath, Splinter Cell Chaos Theory, The Warriors, Full Spectrum Warrior (Guardian prints £35/£45 for Xbox, PC, order unclear, not used), Sonic Heroes, Advance Wars 1 and 2, Golden Sun 2, Sonic Advance 2, Fire Emblem, Hot Shots Golf 3, ATV Offroad Fury 2, Agent Under Fire, Crash Wrath of Cortex, Harvest Moon, Drill Dozer, WarioWare Twisted, Mario Golf, Pokemon Mystery Dungeon, Pokemon Emerald, Metroid Zero Mission, FF Tactics Advance: no usable list price | 0 | 0
2026-12-31 12:17 | Computer_and_Video_Games_Go_Magazine_03 | read (UK; review prices scan as 24.00 and are unclear, none for games we need; price lists are shop adverts) | 0 | 0
2026-12-31 12:19 | vgce_91-12 | read (US; review headings are for games we do not need; price lists are shop adverts) | 0 | 0
2026-12-31 12:21 | total-issue-19-july-1993 | read (UK; review price boxes are not in the scanned text; only adverts) | 0 | 0
2026-12-31 12:22 | game-pro-issue-52-november-1993 | read (US; review boxes; Zombies $49.95 box is Addams Family and was rejected; Mega Man IV box scans as $21.50, held) | 5 | 1
2026-12-31 12:24 | game-pro-issue-40-november-1992 | read (US; review boxes) | 1 | 0
2026-12-31 12:26 | gbx-02 | read (UK; GBA review boxes scan well as DAMAGE:.£xx.xx, but none for games we need; worth reading more GBX) | 0 | 0
2026-12-31 12:27 | gbx-2001-07-01 | read (UK; DAMAGE:.£xx.xx review boxes; GBX is a good GBA source for 2001 to 2002) | 1 | 0
2026-12-31 14:15 | web search (15 searches + article pages) | searched: Resident Evil 4, Lego Star Wars, Ace Combat 5, Munch's Oddysee, Gunvalkyrie, Fuzion Frenzy, Pandora Tomorrow, SSX 3, DOA Xtreme, KOTOR II, Mega Man Zero 2, Mario Party Advance, Sacred Stones, DKC2, The Getaway, Spider-Man, Virtua Fighter 4, Hot Shots Golf 3, Pokemon FireRed, Incredibles, Mario Tennis, Sword of Mana, FF IV/V/VI Advance, Drill Dozer, Christmas guides, SOCOM II, DBZ Budokai, SmackDown, PES 2 to 6, Simpsons Road Rage and Hit & Run, Call of Duty 2, NFS Most Wanted, Prince of Persia, Beyond Good & Evil, Sonic Heroes, Namco Museum, Crash Wrath of Cortex, NBA Street. BBC Sport 'Let's Play' game reviews (news.bbc.co.uk/sport2/hi/funny_old_game/game_reviews) print UK prices: search them next run. KOTOR and Max Payne 2 in the 2003 Christmas guide are PC, not used | 4 | 0
2026-12-31 14:16 | game-pro-issue-28-november-1991 | read (US; review boxes; Super R-Type box prints 69.95, held for a second source) | 0 | 1
2026-12-31 14:17 | game-pro-issue-42-january-1993 | read (US; review boxes; Prince of Persia box is the Turbo CD version) | 2 | 0
2026-12-31 14:17 | game-pro-issue-54-january-1994 | read (US; review boxes; priced boxes are for games we do not need) | 0 | 0
2026-12-31 14:18 | game-pro-issue-65-december-1994 | no text (item holds no scan files) | 0 | 0
2026-12-31 14:19 | game-pro-issue-48-july-1993 | read (US; review boxes; priced boxes are for games we do not need) | 0 | 0
2026-12-31 14:21 | gbx-2001-12-06 | read (UK; GBA DAMAGE review boxes; none for games we need) | 0 | 0
2026-12-31 14:22 | gbx-2002-02-08 | read (UK; review boxes; none matched to a game we need, Breath of Fire box not in the scanned text) | 0 | 0
2026-12-31 14:24 | Computer_and_Video_Games_Issue_146_1994-01_EMAP_Images_GB | read (UK; Christmas round-up of reviews prints prices as '£xx.xx by publisher'; very good, finder script misses these) | 5 | 0
2026-12-31 14:25 | Computer_and_Video_Games_Issue_170_1996-01_EMAP_Images_GB | read (UK; REVIEW price boxes; priced boxes are for games we do not need or cannot be tied to one game; shop adverts rejected) | 0 | 0
2026-12-31 16:14 | web search (15 searches + article pages) | searched: BBC Sport reviews (Madden, NBA Live, ESPN, PES, SmackDown, Spider-Man 2, Lego Star Wars, Fable, Doom 3, Forza, Ninja Gaiden, NFS), Sonic Mega Collection Plus, Hot Shots Fore, Finding Nemo, Frogger's Adventures, Mega Man BN 2/4 and Zero, Breath of Fire, Tactics Ogre, Ninja Five-O, Harvest Moon, NBA Street, Simpsons Road Rage, Midnight Club, Otogi 2, Kingdom Under Fire, ToeJam & Earl III, DBZ Budokai, Dynasty Warriors 4, SOCOM II, Ratchet & Clank, WarioWare Twisted, Drill Dozer, Mario Party Advance, FF IV-VI Advance. BBC Sport 'Let's Play' pages are a good UK source for sports games and are not all used yet | 3 | 0
2026-12-31 16:17 | Computer_and_Video_Games_Issue_141_1993-08_EMAP_Images_GB | read (UK; review prices are not in the scanned text; only shop adverts) | 0 | 0
2026-12-31 16:18 | game-pro-issue-36-july-1992 | read (US; review boxes; priced boxes are for games we do not need; the Prince of Persia box is the NES version) | 0 | 0
2026-12-31 16:19 | Computer_and_Video_Games_Issue_153_1994-08_EMAP_Images_GB | read (UK; 'REVIEWS OUT NOW' recommendations print 'TITLE / FORMAT / PUBLISHER PRICE:'; the finder script pairs these wrongly, read by hand) | 4 | 0
2026-12-31 16:22 | vgce_91-10 | read (US; Super NES preview list prints launch prices; other review headings are for games we do not need) | 3 | 1
2026-12-31 16:23 | Computer_and_Video_Games_Issue_155_1994-10_EMAP_Images_GB | read (UK; buyers' guide prints 'Title Publisher/£xx.xx'; other priced games are not needed) | 1 | 0
2026-12-31 16:23 | game-pro-issue-44-march-1993 | read (US; review boxes; other priced games are not needed or already sourced) | 1 | 0
2026-12-31 16:24 | Computer_and_Video_Games_Issue_168_1995-11_EMAP_Images_GB | read (UK; review price panels; other panels are for games we do not need; adverts rejected) | 0 | 1
2026-12-31 16:25 | game-pro-issue-21-april-1991 | read (US; review boxes are for games we do not need) | 0 | 0
2026-12-31 17:27 | Japanese software lists (Nintendo, Sega, and four compilers) | complete tables for SFC, PS1, N64, FC, GB, MD, GBA, GC, Xbox; a price needs an official list or two unrelated families; details in research/README.md | 349 | 27
2026-12-31 17:27 | playstation-plus-55 | second look with word positions; all 374 prices archived; Ace Combat 3 checked on the page picture | 1 | 0
2026-12-31 17:27 | playstation-plus-34 | second look with word positions; 444 prices archived; A to Z prices recovered but pence misread | 0 | 0
2026-12-31 17:27 | nintendo-game-zone-08 | second look with word positions; 385 prices archived; titles still need pictures | 0 | 0
2026-12-31 17:27 | game-pro-issue-41-december-1992 | second look with word positions; 64 prices archived | 0 | 0
2026-12-31 18:00 | Digitiser Teletext archive, all consoles | first and last screens read by eye; 8 imports and 3 double prices held; Super Metroid £49.99 disagrees with CVG £64.99 | 37 | 17
2026-12-31 18:00 | US newspapers: LA Times, Associated Press, Spokesman-Review, New York Daily News | price boxes and headlines read as text | 33 | 3
2026-12-31 18:10 | Nintendo 1995 press kit, UPI, WIRED, GameSpot | official and news prices; Ocarina of Time held ($70, $69 and $59.99 disagree) | 8 | 3
2026-12-31 18:17 | game-pro-issue-63-october-1994 | read (US; review boxes; priced boxes are for games or platforms we do not need; the Dynamite Headdy box is the Genesis version) | 0 | 0
2026-12-31 18:21 | game-pro-issue-50-september-1993 | read (US; review boxes read by hand, the older finder missed both; Super Bomberman 69.95 is a bundle with Super Multitap, not used) | 2 | 0
2026-12-31 18:17 | Video_Games_Computer_Entertainment_Issue_54_July_1993 | read (US; review headers print 'For the Super NES ($49.95)', a format both finders miss: search for 'For the'; none for games we need) | 0 | 0
2026-12-31 18:18 | Computer_and_Video_Games_Issue_192_1997-11_EMAP_Images_GB | read (UK; only shop adverts, no list prices) | 0 | 0
2026-12-31 18:18 | nintendo-magazine-system-uk-24-september-1994 | read (UK; review boxes; Sparkster 49.99 and the other priced boxes are for games we do not list) | 0 | 0
2026-12-31 18:20 | game-pro-issue-51-october-1993_202310 | read (US; review boxes; none for games we need; DuckTales 2 box says price not available) | 0 | 0
2026-12-31 18:21 | GamePro_Issue_055_February_1994 | read (US; review and Sega CD preview boxes; priced boxes are for games or platforms we do not need) | 0 | 0
2026-12-31 18:23 | playstation-plus-issue-24-september-1997 | read (UK; A to Z games guide; scan confuses 9 and 5, so 44.95 rows held; Resident Evil held, 13 months) | 2 | 4
2026-12-31 18:25 | Mean_Machines_Issue_12_1991-09_EMAP_Images_GB | read (UK; review boxes; Road Rash box lost its last digit and is held; other boxes are for games we do not need) | 0 | 0
2026-12-31 18:26 | nms23 | read (UK; review boxes; priced boxes are for games we do not need; Donkey Kong Game Boy box prints 24.99, ours is already sourced) | 0 | 0
2026-12-31 18:27 | Video_Games_Computer_Entertainment_Issue_53_June_1993 | read (US; review headers print the price after 'For the'; other priced games are not ones we need) | 1 | 0
2026-12-31 20:17 | game-pro-issue-35-june-1992 | read (US; review boxes) | 1 | 0
2026-12-31 20:17 | game-pro-issue-35-june-1992 | read (US; review boxes) | 1 | 0
2026-12-31 20:18 | GamePro_Issue_056_March_1994 | read (US; no priced review boxes in the scanned text) | 0 | 0
2026-12-31 20:19 | vgce_92-05 | read (US; review headers; none needed; Desert Strike 49.95 agrees) | 0 | 0
2026-12-31 20:23 | vgce_92-06 | read (US; review headers; none needed; Splatterhouse 2 54.95 agrees) | 0 | 0
2026-12-31 20:24 | Computer_and_Video_Games_Issue_190_1997-09_EMAP_Images_GB | read (UK; few list prices; a passing GoldenEye 59.99 remark, ours is sourced at 49.99, left) | 0 | 0
2026-12-31 20:25 | sega-pro-issue-036-september-1994 | read (UK; only shop adverts in the scanned text) | 0 | 0
2026-12-31 20:27 | playstation-plus-32 | second look with word positions; A to Z games guide | 1 | 0
2026-12-31 20:28 | playstation-plus-36 | second look with word positions; A to Z games guide; Parappa 29.99 not used (a year after launch) | 1 | 0
2026-12-31 20:28 | playstation-plus-38 | no archive.org item under this id | 0 | 0
2026-12-31 20:29 | playstation-plus-37 | second look with word positions; needed A to Z prices drifted | 0 | 0
2026-12-31 20:30 | N-Force_Issue_01_The_Lawnmower_Man_Ticket_Compos | upload holds only an insert card | 0 | 0
2026-12-31 20:32 | sega-force-mega-1-august-1993 | read (UK; no list prices for games) | 0 | 0
2026-12-31 20:33 | GamePro_Issue_106_Volume_09_Number_07_1997-07_IDG_Publishing_US | scan yields almost no prices; held Star Fox 64 price not checked | 0 | 0
2026-12-31 20:35 | game-pro-issue-039-october-1992 | read (US; review boxes; none for games we need) | 0 | 0
2026-12-31 20:36 | playstation-plus-42 | second look; review boxes, none for games we need | 0 | 0
2026-12-31 22:19 | super-gamer-presents-the-complete-nintendo-a-z-of-games | experiment (UK; A to Z of reviews with PRICE boxes; none for games we need) | 0 | 0
2026-12-31 22:19 | super-pro-issue-13-december-1993 | experiment (UK; review boxes: Plok; a news-page price chart held until its heading is seen; removed a junk £00.00 archive line that was failing the tests) | 1 | 5
2026-12-31 22:23 | megatech-29 | experiment (UK; new family: Game Index buyers' guide with a price per game; errors found, so doubtful ones held) | 5 | 5
2026-12-31 22:23 | megatech25 | experiment (UK; same guide; Mortal Kombat; shop RRP column used only as a check) | 1 | 0
2026-12-31 22:27 | game-pro-issue-26-september-1991 | read (US; review boxes; none for games we need) | 0 | 0
2026-12-31 22:28 | mega-tech-uk-06 | read (UK; review boxes; game index has no prices yet at this date; none for games we need) | 0 | 0
2026-12-31 22:28 | mega-tech-uk-11 | read (UK; review boxes and shop adverts; Phantasy Star II 49.99 too long after launch) | 0 | 1
2026-12-31 22:29 | game-pro-issue-127-april-1999 | second look with word positions (US; review boxes; none for games we need) | 0 | 0
2027-01-01 00:19 | game-pro-issue-4-november-1989 | read (US; no game list prices printed) | 0 | 0
2027-01-01 00:19 | game-pro-issue-27-october-1991 | read (US; review boxes; Streets of Rage) | 1 | 0
2027-01-01 00:20 | GamePro_Issue_064_November_1994 | second look (US; boxes scan badly; none for games we need) | 0 | 0
2027-01-01 00:20 | egm-2-issue-03-september-1994 | read (US; shop adverts only) | 0 | 0
2027-01-01 00:20 | Computer_and_Video_Games_Issue_189_1997-08_EMAP_Images_GB | read (UK; no list prices) | 0 | 0
2027-01-01 00:20 | N-Force_Issue_02_6th_International_Computer_Show_Advert_Coupon | upload holds only a coupon | 0 | 0
2027-01-01 00:20 | nintendo-game-zone-01 and -02 | needs page pictures | 0 | 0
2027-01-01 00:23 | game-pro-issue-46-may-1993 | read (US; review boxes; Batman Returns, X-Men) | 2 | 0
2027-01-01 00:23 | game-pro-issue-10-may-1990 | read (US; none needed) | 0 | 0
2027-01-01 00:23 | GamePro_Issue_057_April_1994 | read (US; boxes scan badly) | 0 | 0
2027-01-01 00:27 | game-informer-issue-65-september-1998 | read (US; reviews print no prices) | 0 | 0
2027-01-01 00:27 | Planet_Game_Boy_Autumn_2000 | read (UK; new family; no list prices) | 0 | 0
2027-01-01 00:27 | playstation-plus-50 | second look; Devil Dice 34.99 differs from the launch review 39.99, both left out | 0 | 1
2027-01-01 00:30 | Computer_and_Video_Games_Issue_193_1997-12_EMAP_Images_GB | read (UK; Christmas buyers' guide: N64 review prices). VERIFY: Super Mario 64 UK is sourced at 49.99 from after the price cut; this guide prints 59.99 for its March review | 4 | 0
2027-01-01 00:30 | game-pro-issue-9-april-1990 | read (US; none needed) | 0 | 0
2027-01-01 00:30 | game-pro-issue-23-june-1991 | read (US; none needed) | 0 | 0
2027-01-01 00:30 | nintendo-game-zone-03 and -04 | needs page pictures | 0 | 0
2027-01-01 00:31 | Computer_and_Video_Games_Issue_141_1993-08_EMAP_Images_GB | read (UK; shop adverts only) | 0 | 0
2027-01-01 00:31 | Computer_and_Video_Games_Issue_214_1999-09_EMAP_Images_GB | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 00:35 | mega-tech-26 | read (UK; buyers guide repeats issue 29; held prices stay held) | 0 | 0
2027-01-01 00:35 | Total_Game_Boy_Issue_01 | read (UK; new family; review PRICE boxes; none for games we need) | 0 | 0
2027-01-01 00:35 | playstation-plus-52 | second look; nothing new | 0 | 0
2027-01-01 00:39 | game-pro-issue-3-september-october-1989-600dpi | read (US; no game list prices) | 0 | 0
2027-01-01 00:39 | game-pro-issue-74-september-1995 | read (US; none needed; Rayman box is the Jaguar version) | 0 | 0
2027-01-01 00:39 | GamePro_Issue_108_July_1998 | read (US; boxes scan badly) | 0 | 0
2027-01-01 00:39 | ultra-game-players-issue-111-june-1998 | read (US; new family; reviews print no prices) | 0 | 0
2027-01-01 00:39 | Computer_and_Video_Games_Issue_199_1998-06_EMAP_Images_GB | read (UK; none needed) | 0 | 0
2027-01-01 00:39 | Computer_and_Video_Games_Issue_198_1998-05_EMAP_Images_GB | read (UK; Wario Land II review price unreadable) | 0 | 0
2027-01-01 02:21 | web search (US newspaper columns: LA Times/AP, Chicago Tribune, Deseret News, Orlando Sentinel, Sun-Sentinel, Spokesman-Review) | source hunt; new readings archived, nothing for a missing price. 1080 Snowboarding: LA Times 6 April 1998 prints 59.99, ours is sourced at 49.99, left. Mortal Kombat Genesis stays held | 0 | 0
2027-01-01 04:20 | total-issue-37-january-1995 | second look (UK; review boxes; needed games only in shop adverts) | 0 | 0
2027-01-01 04:21 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_56_Sept_1993 | read (US; review headings; Street Fighter II Turbo) | 1 | 0
2027-01-01 04:23 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_57_Oct_1993 | read (US; product info boxes; Super Bomberman held as a possible adapter bundle; Lost Vikings box is the PC version) | 0 | 1
2027-01-01 04:25 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_61_February_1994 | read (US; few product info boxes scan; none for games we need) | 0 | 0
2027-01-01 04:27 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_59_Dec_1993 | read (US; few product info boxes scan; none for games we need) | 0 | 0
2027-01-01 04:28 | video-games-the-ultimate-gaming-magazine-issue-69-october-1994 | read (US; review prices not in the scanned text) | 0 | 0
2027-01-01 04:28 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_60_Jan_1994 | read (US; few product info boxes scan; none for games we need) | 0 | 0
2027-01-01 04:30 | vgce_92-12 | read (US; review headings; Sonic 2 heading confirms 54.99; none for games we need) | 0 | 0
2027-01-01 04:30 | vgce_93-01 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:31 | vgce_93-02 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:34 | vgce_92-07 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:39 | Video_Games_Computer_Entertainment_Issue_52_May_1993 | read (US; review headings; Pocky & Rocky) | 1 | 0
2027-01-01 04:41 | video-games-computer-entertainment-april-1993 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:43 | video-games-computer-entertainment-march-1993 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:44 | vgce_91-09 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:46 | vgce_91-11 | read (US; review headings; Mega Man: Dr. Wily's Revenge) | 1 | 0
2027-01-01 04:47 | vgce_90-11 | read (US; review headings; Final Fantasy) | 1 | 0
2027-01-01 04:50 | vgce_90-09 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:51 | video-games-computer-entertainment-april-1990 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:53 | video-games-computer-entertainment-issue-12-january-1990 | read (US; only two review headings with prices scan; none for games we need) | 0 | 0
2027-01-01 04:54 | vgce_92-03 | read (US; review headings; The Lucky Dime Caper) | 1 | 0
2027-01-01 04:55 | vgce_90-06 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 04:57 | vgce_90-08 | read (US; review headings; Golden Axe on Master System) | 1 | 0
2027-01-01 06:16 | game-pro-issue-43-february-1993 | read (US; review boxes; Streets of Rage 2, Super Mario Land 2) | 2 | 0
2027-01-01 06:18 | game-pro-issue-8-march-1990 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 06:19 | GamePro_Issue_058_May_1994 | read (US; few boxes scan; none for games we need) | 0 | 0
2027-01-01 06:19 | nintendo-game-zone-06 | needs page pictures | 0 | 0
2027-01-01 06:19 | nintendo-game-zone-07 | needs page pictures | 0 | 0
2027-01-01 06:20 | playstation-plus-vol-1-issue-1 | read (UK, Oct 1995; only shop advert prices) | 0 | 0
2027-01-01 06:21 | Computer_and_Video_Games_Issue_215_1999-10_EMAP_Images_GB | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 06:22 | game-pro-issue-1-may-june-1989 | read (US; no game list prices) | 0 | 0
2027-01-01 06:25 | console-xs-01 | read (UK, June/July 1992; full software guide with list prices); disagrees with two verified prices, left as they are: Ninja Gaiden NES 34.99 vs 39.99, Castlevania: The Adventure 24.99 vs 19.99 | 16 | 0
2027-01-01 06:27 | console-xs-02 | read (UK; no price guide; adverts only or games not needed) | 0 | 0
2027-01-01 06:27 | console-xs-03 | read (UK; no price guide; adverts only or games not needed) | 0 | 0
2027-01-01 06:28 | console-xs-04 | read (UK, Christmas 1992; no price guide) | 0 | 0
2027-01-01 06:29 | game-pro-issue-78-january-1996 | read (US; none for games we need) | 0 | 0
2027-01-01 06:30 | playstation-plus-vol-2-issue-6 | read (UK, early 1997; article boxes print list prices) | 2 | 0
2027-01-01 06:31 | mega-tech-27 | read (UK, early 1994; Game Index with prices) | 2 | 0
2027-01-01 06:33 | mega-tech-36-1994-12 | read (UK; price index; NBA Jam £44.99 there not used) | 0 | 0
2027-01-01 06:33 | mega-issue-22-july-1994 | read (UK; chart with prices; NBA Jam) | 1 | 0
2027-01-01 06:35 | mega-issue-10-july-1993 | read (UK; chart with prices) | 2 | 0
2027-01-01 06:37 | mega-issue-27-december-1994 | read (UK; chart with prices) | 2 | 0
2027-01-01 06:37 | mega-issue-30-march-1995 | read (UK; chart with prices; none for games we need) | 0 | 0
2027-01-01 06:38 | mega-issue-17-february-1994 | read (UK; chart with prices; Aladdin) | 1 | 0
2027-01-01 06:39 | nintendo-magazine-system-uk-25-october-1994 | read (UK; prices not readable) | 0 | 0
2027-01-01 06:46 | search | archive leads checked after this run's reading; Road Rash (Mega Drive) confirmed by Console XS with the Mean Machines review for timing | 1 | 0
2027-01-01 08:30 | computer-entertainer (42 issues, 1986 to 1989) | US newsletter; game reviews print "(MSR $xx.xx)". PDF text from ataricompendium.com (some files answered with a bot check and were taken from archive.org instead) | 42 | 9 (approximate prices)
2027-01-01 08:30 | thegamesmachine-02 | read (UK, Dec 1987; review boxes print the cartridge price; page 125 is mail order) | 1 | 0
2027-01-01 08:31 | famous: pokemon-gold-and-silver UK, pokemon-red-and-blue UK and JP, super-mario-bros-nes US and UK, sonic-the-hedgehog US, ocarina-of-time US, the-legend-of-zelda US and JP | SMB US and UK and Zelda US found; others: no new list price (Ocarina of Time still disagrees) | 0 | 0
2027-01-01 08:43 | computer-entertainer (11 issues) | harvested from archive.org into the research archive; no new prices to apply | 0 | 0
2027-01-01 10:25 | search (GameSpot and IGN launch news, US) | new source: list prices in news stories; Diddy Kong Racing, ISS64, Yoshi's Story, Snowboard Kids, Pokémon Stadium, Driver 2, Max Payne 2 Xbox; Chrono Cross held (rounded) | 7 | 1
2027-01-01 10:26 | game-pro-issue-79-february-1996 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 10:26 | game-pro-issue-080-march-1996 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 10:26 | computer-entertainer-8-9 | read (US; review MSR lines; none for games we need) | 0 | 0
2027-01-01 12:23 | game-pro-issue-75-october-1995_202308 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 12:23 | game-pro-issue-14-september-1990 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 12:24 | GamefanVolume6Issue08August1998 | read (US; shop adverts only) | 0 | 0
2027-01-01 12:25 | game-pro-issue-18-january-1991 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 12:26 | game-pro-issue-15-october-1990 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 12:27 | Computer_and_Video_Games_Issue_196_1998-03_EMAP_Images_GB | read (UK; review boxes; shop adverts not used) | 0 | 0
2027-01-01 12:28 | Computer_and_Video_Games_Issue_197_1998-04_EMAP_Images_GB | read (UK; no list price for games we need) | 0 | 0
2027-01-01 12:30 | NextGeneration44Aug1998 | read (US; no list prices printed) | 0 | 0
2027-01-01 12:32 | computer-entertainer-8-6 | read (US; review MSR lines; none for games we need) | 0 | 0
2027-01-01 12:32 | game-pro-issue-20-march-1991 | read (US; review boxes; Mickey's Dangerous Chase GB) | 1 | 0
2027-01-01 12:34 | Computer_and_Video_Games_Issue_194_1998-01_EMAP_Images_GB | read (UK; no list price for games we need) | 0 | 0
2027-01-01 12:35 | Computer_and_Video_Games_Issue_195_1998-02_EMAP_Images_GB | read (UK; no list price for games we need) | 0 | 0
2027-01-01 12:36 | nms-31 | read (UK; review boxes mostly TBA; shop adverts not used) | 0 | 0
2027-01-01 12:37 | Mean_Machines_Issue_03_1990-12_EMAP_Images_GB | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 12:38 | Mean_Machines_Issue_04_1991-01_EMAP_Images_GB | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 12:40 | nintendo-magazine-system-uk-27-december-1994 | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 12:41 | computer-entertainer-8-3 | read (US; Game Boy launch games Alleyway, Baseball, Tennis, Super Mario Land) | 4 | 0
2027-01-01 12:41 | computer-entertainer-8-4 | read (US; none for games we need) | 0 | 0
2027-01-01 12:42 | game-pro-issue-45-april-1993 | read (US; review boxes; G.G. Shinobi II) | 1 | 0
2027-01-01 12:43 | computer-entertainer-8-2 | read (US; none for games we need) | 0 | 0
2027-01-01 12:44 | GamePro_Issue_031_February_1992 | read (US; review boxes; 4 prices) | 4 | 0
2027-01-01 12:44 | GamePro_Issue_033_April_1992 | read (US; review boxes; Kid Chameleon) | 1 | 0
2027-01-01 12:44 | GamePro_Issue_034_May_1992 | read (US; review boxes; Top Gear) | 1 | 0
2027-01-01 12:45 | GamePro_Issue_038_September_1992 | read (US; none for games we need) | 0 | 0
2027-01-01 12:45 | GamePro_Issue_047_June_1993 | read (US; few readable prices) | 0 | 0
2027-01-01 12:45 | GamePro_Video_Game_Greatest_Hits_1991-07_IDG_Publishing_US | read (US; none for games we need) | 0 | 0
2027-01-01 12:45 | GamePro_SWATPro_Issue_04_March_1992 | read (US; no price boxes) | 0 | 0
2027-01-01 12:47 | Video_Games_Computer_Entertainment_Issue_28_May_1991 | read (US; none for games we need) | 0 | 0
2027-01-01 12:49 | video-games-computer-entertainment-issue-10-november-1989 | read (US; review headings; Teenage Mutant Ninja Turtles) | 1 | 0
2027-01-01 12:51 | video-games-computer-entertainment-issue-09-october-1989 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 12:51 | vgce_89-09 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 12:53 | video-games-computer-entertainment-february-1989 | read (US; review headings; Fantasy Zone II held) | 0 | 1
2027-01-01 12:53 | vgce_89-09 | second look at the review headings: Ys: The Vanished Omens (Master System) | 1 | 0
2027-01-01 12:53 | video-games-computer-entertainment-december-1988 | read (US; none for games we need) | 0 | 0
2027-01-01 12:54 | video-games-computer-entertainment-may-1990 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 12:55 | VGCE23Dec1990 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 12:56 | VGCE23Dec1990 | second look at the review headings: TMNT II: The Arcade Game (NES) | 1 | 0
2027-01-01 12:56 | VGCE27Apr1991 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 12:57 | computer-entertainer-8-1 | read (US; Tecmo Bowl) | 1 | 0
2027-01-01 12:57 | computer-entertainer-7-3 | read (US; none for games we need) | 0 | 0
2027-01-01 12:58 | computer-entertainer-5-11 | read (US; none for games we need) | 0 | 0
2027-01-01 12:58 | computer-entertainer-5-12 | read (US; none for games we need) | 0 | 0
2027-01-01 13:00 | video-games-computer-entertainment-issue-44-september-1992 | read (US; review headings; none for games we need) | 0 | 0
2027-01-01 13:00 | Video_Games_The_Ultimate_Gaming_Magazine_Issue_67_August_1994 | read (US; scan hard to read) | 0 | 0
2027-01-01 14:28 | verify: 13 published prices re-read | 11 right, 2 unclear (prices left as they are), 0 wrong. Unclear: soccer-nes US (PDF host wanted a browser check; cached text mixes columns); castlevania-ii-belmonts-revenge-game-boy UK (its £24 is a US-import shop advert, not a UK list price: for Dan to decide). Two random picks citing Sega Retro (blocked) were swapped for other prices | 0 | 0
2027-01-01 14:30 | GamePro_Issue_111_October_1998 | read (US; review boxes; Devil Dice) | 1 | 0
2027-01-01 14:30 | GamePro_Issue_107_Volume_09_Number_08_1997-08_IDG_Publishing_US | read (US; scan hard to read) | 0 | 0
2027-01-01 14:33 | game-pro-issue-165-june-2002 | read (US; review boxes; Spider-Man PS2) | 1 | 0
2027-01-01 14:35 | game-pro-issue-169-october-2002 | read (US; review boxes; Mega Man Zero) | 1 | 0
2027-01-01 14:35 | Computer_and_Video_Games_Issue_202_1998-09_EMAP_Images_GB | read (UK; none for games we need) | 0 | 0
2027-01-01 14:35 | playstation-plus-38 | no archive.org item under this id | 0 | 0
2027-01-01 14:36 | game-pro-issue-166-july-2002 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 14:36 | Computer_and_Video_Games_Issue_203_1998-10_EMAP_Images_GB | read (UK; none for games we need) | 0 | 0
2027-01-01 14:38 | game-pro-issue-168-september-2002 | read (US; review boxes; Tekken 4) | 1 | 0
2027-01-01 14:38 | Game_Players_Issue_37_February_1994 | read (US; shop advert prices only) | 0 | 0
2027-01-01 14:38 | Computer_and_Video_Games_Issue_184_1997-03_EMAP_Images_GB | read (UK; none for games we need) | 0 | 0
2027-01-01 14:39 | game-pro-issue-170-november-2002 | read (US; none for games we need) | 0 | 0
2027-01-01 14:39 | GamePro_Issue_109_Volume_09_Number_10_1997-10_IDG_Publishing_US | read (US; none for games we need) | 0 | 0
2027-01-01 14:40 | GamePro_Issue_108_Volume_09_Number_09_1997-09_IDG_Publishing_US | read (US; review boxes; Ace Combat 2) | 1 | 0
2027-01-01 14:40 | Computer_and_Video_Games_Issue_188_1997-07_EMAP_Images_GB | read (UK; none for games we need) | 0 | 0
2027-01-01 14:40 | Electronic_Gaming_Monthly_63_October_1994_U | archive.org server error; try another run | 0 | 0
2027-01-01 16:18 | search: Guardian and Independent game reviews (UK, role=sources) | new source found; 51 pages read, 182 prices archived | 11 | 5
2027-01-01 16:20 | search: more Guardian and Independent reviews (UK, role=sources) | 26 more pages read, 74 prices archived | 3 | 0
2027-01-01 16:31 | game-pro-issue-164-may-2002 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 16:31 | Computer_and_Video_Games_Issue_185_1997-04_EMAP_Images_GB | read (UK; adverts only; none for games we need) | 0 | 0
2027-01-01 18:17 | GamePro_Issue_110_Volume_09_Number_11_1997-11_IDG_Publishing_US | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 18:17 | game-pro-issue-156-september-2001-1 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 18:17 | game-pro-issue-163-april-2002 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 18:17 | Computer_and_Video_Games_Issue_187_1997-06_EMAP_Images_GB | read (UK; shop adverts only; none for games we need) | 0 | 0
2027-01-01 18:17 | Electronic_Gaming_Monthly_064_November_1994_U | read (US; no review prices) | 0 | 0
2027-01-01 18:18 | Computer_and_Video_Games_Issue_0240 | read (UK; review boxes 'COST:'; Mario Party 3, Advance Wars) | 2 | 0
2027-01-01 18:19 | GamePro_Issue_095_Volume_08_Number_08_1996-08_IDG_Publishing_US | read (US; few boxes; none for games we need) | 0 | 0
2027-01-01 18:19 | Computer_and_Video_Games_Issue_169_1995-12_EMAP_Images_GB | read (UK; 67 catalogue matches, none for prices we need) | 0 | 0
2027-01-01 18:19 | Computer_and_Video_Games_Issue_178_1996-09_EMAP_Images_GB | read (UK; review boxes and adverts; none for prices we need) | 0 | 0
2027-01-01 18:21 | Playstation2OfficialMagazineUK033 | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 18:22 | Computer_and_Video_Games_Issue_171_1996-02_EMAP_Images_GB | read (UK; 34 catalogue matches, none for prices we need) | 0 | 0
2027-01-01 18:23 | Computer_and_Video_Games_Issue_172_1996-03_EMAP_Images_GB | read (UK; 33 catalogue matches, none for prices we need) | 0 | 0
2027-01-01 18:24 | game-pro-issue-159-december-2001 | read (US; review boxes; Ace Combat 04, Simpsons Road Rage PS2, Tony Hawk 3 PS1) | 3 | 0
2027-01-01 18:26 | game-pro-issue-161-february-2002 | read (US; review boxes; Dynasty Warriors 3, Golden Sun, Amped) | 3 | 0
2027-01-01 18:27 | game-pro-issue-157-october-2001 | read (US; review boxes; Mario Kart Super Circuit, Advance Wars) | 2 | 0
2027-01-01 18:29 | game-pro-issue-147-december-2000_202212 | second look (US; Midnight Club PS2); Crash Bash still has no readable price | 1 | 0
2027-01-01 18:30 | mega-tech-uk-01 | read (UK; review boxes; 15 catalogue matches, none for prices we need) | 0 | 0
2027-01-01 18:30 | Computer_and_Video_Games_Issue_179_1996-10_EMAP_Images_GB | read (UK; few list prices; none for prices we need) | 0 | 0
2027-01-01 18:31 | Computer_and_Video_Games_Issue_173_1996-04_EMAP_Images_GB | read (UK; adverts mostly; none for prices we need) | 0 | 0
2027-01-01 18:32 | game-pro-issue-171-december-2002 | read (US; holiday issue; TimeSplitters 2 box is the PS2 review, not GameCube) | 0 | 0
2027-01-01 18:34 | game-pro-issue-174-march-2003 | read (US; review boxes; Devil May Cry 2, Dead or Alive Xtreme Beach Volleyball) | 2 | 0
2027-01-01 18:35 | 64-magazine-31 | read (UK; review boxes mostly imports; none for games we need) | 0 | 0
2027-01-01 18:37 | GamePro_Issue_103_February_1998 | read (US; scan hard to read) | 0 | 0
2027-01-01 18:38 | game-pro-issue-152-may-2001 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 18:40 | Mean_Machines_Issue_05_1991-02_EMAP_Images_GB | read (UK; review boxes; Castle of Illusion) | 1 | 0
2027-01-01 18:40 | Mean_Machines_Issue_02_1990-11_EMAP_Images_GB | read (UK; review boxes; none for games we need) | 0 | 0
2027-01-01 18:41 | Mean_Machines_Issue_01_1990-10_EMAP_Images_GB | read (UK; review boxes and adverts; none for prices we need) | 0 | 0
2027-01-01 18:41 | GamePro_Issue_111_Volume_09_Number_12_1997-12_IDG_Publishing_US | second look (US; only needed box is the Saturn Resident Evil, not PS1) | 0 | 0
2027-01-01 20:30 | sources US: publisher press releases (SPOnG, IGN) | batch 1 | 2 | 1 (Yoshi's Island, rounded $70; TWINE PS1: EA release says $44.95, ours $39.99 from GamePro, left as is)
2027-01-01 20:32 | GamePro_Issue_122_September_1999 | second look (US; only four price boxes scan) | 0 | 0
2027-01-01 20:33 | game-pro-issue-173-february-2003 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 20:34 | game-informer-issue-16-may-june-1994 | read (US; no prices in reviews) | 0 | 0
2027-01-01 20:35 | GamePro_Issue_084_July_1996 | read (US; only seven price boxes scan; none for games we need) | 0 | 0
2027-01-01 20:36 | game-pro-issue-176-may-2003 | read (US; review boxes; none for games we need) | 0 | 0
2027-01-01 20:46 | GamePro_Issue_088_November_1996 | poor scan, no needed price | 0 | 0
2027-01-01 20:47 | NextGeneration45Sep1998 | no needed price | 0 | 0
2027-01-01 22:18 | super-play-001 | experiment: new family Super Play (UK SNES); launch round-up with UK Release boxes | 2 | 0
2027-01-01 22:18 | super-play-003-january-1993-uk | read (UK; review boxes; none for prices we need) | 0 | 0
2027-01-01 22:18 | super-play-014 | read (UK; few boxes scan; none for prices we need) | 0 | 0
2027-01-01 22:20 | super-play-022 | read (UK; few boxes scan; NHL 94 SNES) | 1 | 0
2027-01-01 22:20 | super-play-037 | read (UK; few boxes scan; Mortal Kombat 3 SNES) | 1 | 0
2027-01-01 22:21 | search: Wikipedia pass, 19 Mario games (full articles) plus web searches | no Wikipedia prices; Wario Land 4 US MSRP from a November 2001 review | 1 | 0 (lead: Super Mario Bros. 3 US $49.95, 1990 Sears catalogue, use only if no list price is found)
2027-01-01 22:26 | super-play-005 | read (UK; few boxes scan; none for prices we need) | 0 | 0
2027-01-01 22:26 | super-play-008 | read (UK; few boxes scan; none for prices we need) | 0 | 0
2027-01-01 22:26 | super-play-013 | read (UK; few boxes scan; none for prices we need) | 0 | 0
2027-01-01 22:26 | super-play-026 | read (UK; few boxes scan; none for prices we need) | 0 | 0
2027-01-02 00:27 | search: Wikipedia pass, 60 Mario and Pokémon games plus web searches | Wikipedia gave no new prices; Super Mario RPG US from Nintendo's 1996 press release; 9 series prices | 1 | 0
series price: super-mario | Super Mario Galaxy | $49.99 | Ars Technica, 2007 | https://arstechnica.com/gaming/2007/11/super-mario-galaxy-review
series price: super-mario | Super Mario Galaxy 2 | $49.99 | Ars Technica, 2010 | https://arstechnica.com/gaming/2010/05/mario-galaxy-2-review-embargo-friday
series price: super-mario | Super Mario 3D World | $59.99 | Nintendo announcement, 2013 | https://www.engadget.com/2013-08-28-zelda-a-link-between-worlds-and-mario-party-island-tour-hit-3d.html
series price: super-mario | Super Mario Bros. Wonder | $59.99 | Nintendo press release, 2023 | https://www.businesswire.com/news/home/20231020976343/en/Jump-Into-the-Unexpected-Super-Mario-Bros.-Wonder-Launches-Today-for-Nintendo-Switch
series price: pokemon | Pokémon Black & White | $34.99 | Nintendo press release, 2010 | https://purenintendo.com/pokemon-black-and-white-version-launching-in-north-america-on-march-6
series price: pokemon | Pokémon X & Y | $39.99 | PCMag, 2013 | https://www.pcmag.com/news/pokemon-xy-nintendo-2ds-bundles-arrive-dec-6
series price: pokemon | Pokémon Sun & Moon | $39.99 | Forbes, 2016 | https://www.forbes.com/sites/davidewalt/2016/11/10/whats-the-difference-between-pokemon-sun-and-moon
series price: pokemon | Pokémon Sword & Shield | $59.99 | Twinfinite, 2019 | https://twinfinite.net/guides/pokemon-sword-shield-how-much-it-costs-to-buy
series price: pokemon | Pokémon Scarlet & Violet | $59.99 | Nintendo news page, 2022 | https://www.nintendo.com/us/whatsnew/pokemon-scarlet-and-pokemon-violet-are-finally-here
2027-01-02 00:27 | Nintendo_Power_Issue001-Issue127 (issues 32, 40, 42, 44-68, 70) | new US source: release lists with suggested retail prices in issues 44 to 67 | 15 | 1 (Super Bomberman, Multitap included)
2027-01-02 00:31 | game-pro-issue-177-june-2003 | 41 prices archived, no needed game | 0 | 0
2027-01-02 02:28 | search: Wikipedia pass, 60 games (52 catalogue, 8 series entries) plus web searches | Pokémon Trading Card Game UK £29.99 (DVDfever, December 2000); 8 series prices, 1 of them changed (Sonic Generations 39.99 to 49.99); 1 open clash (Pokémon Red & Blue US) | 1 | 0
series price: the-legend-of-zelda | Tears of the Kingdom | $69.99 | https://www.nintendo.com/us/whatsnew/the-legend-of-zelda-tears-of-the-kingdom-sells-over-10-million-worldwide-in-first-three-days-becoming-the-fastest-selling-game-in-series
series price: the-legend-of-zelda | Skyward Sword | $49.99 | https://www.engadget.com/2011-08-29-nintendos-legend-of-zelda-skyward-sword-and-golden-wiimote-hea.html
series price: the-legend-of-zelda | A Link Between Worlds | $39.99 | https://www.engadget.com/2013-08-28-zelda-a-link-between-worlds-and-mario-party-island-tour-hit-3d.html
series price: the-legend-of-zelda | Breath of the Wild | $59.99 | https://www.ibtimes.co.uk/legend-zelda-breath-wild-will-launch-nintendo-switch-gets-stunning-new-trailer-1600872
series price: sonic-the-hedgehog | Sonic Frontiers | $59.99 | https://www.gematsu.com/2022/08/sonic-frontiers-launches-november-8-story-trailer
series price: sonic-the-hedgehog | Sonic Mania | $19.99 | https://www.forbes.com/sites/olliebarder/2017/05/31/sonic-mania-is-confirmed-for-release-this-august-and-is-priced-very-reasonably
series price: sonic-the-hedgehog | Sonic Generations | $49.99 | https://theflickcast.com/2011/11/23/game-review-sonic-generations-for-the-ps3
series price: pokemon | Pokémon Diamond & Pearl | $34.99 | https://www.foxnews.com/story/review-new-pokemon-games-for-nintendo-ds
2027-01-02 02:32 | GamePro 63, Super Pro 10, AP review, Grimsby Telegraph (via Wikipedia) | Mortal Kombat SNES UK, Mortal Kombat II SNES US, Mortal Kombat Mega Drive US, Super Street Fighter II SNES UK | 4 | 0
2027-01-02 02:33 | search: Wikipedia pass, Street Fighter and Mortal Kombat | 4 series prices | 4 | 0
2027-01-02 02:33 | series price: street-fighter | Street Fighter 6 | 59.99 | https://blog.playstation.com/2022/12/08/street-fighter-6-launches-june-2-2023
2027-01-02 02:33 | series price: street-fighter | Street Fighter V | 59.99 | https://www.gameindustry.com/news-industry-happenings/street-fighter-v-launches/5
2027-01-02 02:33 | series price: mortal-kombat | Mortal Kombat 1 | 69.99 | https://press.wbd.com/us/media-release/warner-bros-games-launches-mortal-kombat-1
2027-01-02 02:33 | series price: mortal-kombat | Deception | 49.99 | https://www.neowin.net/news/mortal-kombat-deception-enters-retail-arena
2027-01-02 02:40 | GamePro 124 (archive.org item gameproissue009april1990) and archive leads | requires-visual: page images only, no scanned text; no lead from the archive met the rules | 0 | 0
2027-01-02 04:26 | game-pro-issue-180-september-2003 | second look, whole issue (US; 28 prices archived; none for games we need) | 0 | 0
2027-01-02 04:29 | GamePro_Issue_099_Volume_09_Number_12_1996-12_IDG_Publishing_US | second look (US; few price boxes scan; none for games we need) | 0 | 0
2027-01-02 04:29 | GamePro_Issue_100_Volume_09_Number_01_1997-01_IDG_Publishing_US | second look (US; few price boxes scan; none for games we need) | 0 | 0
2027-01-02 04:29 | GamePro_Issue_102_Volume_09_Number_03_1997-03_IDG_Publishing_US | second look (US; few price boxes scan; none for games we need) | 0 | 0
2027-01-02 04:29 | GamePro_Issue_103_Volume_09_Number_04_1997-04_IDG_Publishing_US | second look (US; few price boxes scan; none for games we need) | 0 | 0
2027-01-02 04:29 | GamePro_Issue_104_Volume_09_Number_05_1997-05_IDG_Publishing_US | second look (US; few price boxes scan; none for games we need) | 0 | 0
2027-01-02 04:29 | Computer_and_Video_Games_Go_Magazine_02 | second look: needs page pictures, no browser this run | 0 | 0
2027-01-02 04:29 | Computer_and_Video_Games_Go_Magazine_03 | second look: needs page pictures, no browser this run | 0 | 0
2027-01-02 04:29 | mean-machines-sega-magazine-02 | second look: needs page pictures, no browser this run | 0 | 0
2027-01-02 04:29 | total-issue-19-july-1993 | second look: needs page pictures, no browser this run | 0 | 0
2027-01-02 04:29 | search: Wikipedia pass, Sonic, Street Fighter and Mortal Kombat entries (33) plus web searches | no new catalogue prices; Street Fighter IV series price sourced | 1 | 0
series price: street-fighter | Street Fighter IV | 59.99 | https://www.destructoid.com/reviews/destructoid-review-street-fighter-iv
2027-01-02 04:30 | search: Wikipedia pass, Mortal Kombat and Final Fantasy (15) plus web searches | no new catalogue prices; Mortal Kombat 11 series price sourced | 1 | 0
series price: mortal-kombat | Mortal Kombat 11 | 59.99 | https://warnerbrosgames.com/article/official-mortal-kombat-11-launch-announcement
2027-01-02 04:31 | search: Final Fantasy GBA and series entries, Mortal Kombat cross-checks | no new catalogue prices; Final Fantasy XV series price sourced | 1 | 0
series price: final-fantasy | Final Fantasy XV | 59.99 | https://press.na.square-enix.com/SQUARE-ENIX-ANNOUNCES-FINAL-FANTASY-XV-UNIVERSE-A-FULL-SCALE-CG-MOVIE-
2027-01-02 04:32 | gbx-2002-02-08 | second look (UK; no readable price for Breath of Fire or Pac-Man Collection) | 0 | 0
2027-01-02 06:20 | search: Wikipedia pass (52 articles: Final Fantasy, Resident Evil, GTA, Halo, Donkey Kong, Metal Gear, Metroid, Mega Man) plus web searches | no new catalogue prices (no article prints one we lack); 22 series prices sourced; Metal Gear Rising series price corrected 49.99 to 59.99 | 22 | 0
series price: mega-man | Mega Man 10 | 9.99 | https://news.capcomusa.com/lets/browse/mega-man-10-official-release-dates
series price: mega-man | Mega Man 11 | 29.99 | http://news.capcomusa.com/2018/10/02/ready-mega-man-11-is-out-now
series price: resident-evil | Resident Evil 5 | 59.99 | https://www.gamespress.com/en-US/Dead-Rising-2-Fact-Sheet
series price: resident-evil | Resident Evil 7 | 59.99 | https://www.dualshockers.com/resident-evil-7-launches-today-ps-vr-ps4-xbox-one-pc-launch-trailer-released
series price: resident-evil | Resident Evil 2 Remake | 59.99 | https://www.savingcontent.com/2019/01/25/resident-evil-2-the-reimagined-horror-classic-is-available-worldwide-on-pc-ps4-and-xbox-one
series price: resident-evil | Resident Evil Village | 59.99 | https://www.gematsu.com/2021/01/resident-evil-village-launches-may-7-adds-ps4-and-xbox-one-versions-ps5-visual-demo-now-available
series price: resident-evil | Resident Evil 4 Remake | 59.99 | https://www.gamespress.com/en-US/The-Reawakened-Resident-Evil-4-Arrives-Today-on-PlayStation5-PlayStati
series price: resident-evil | Resident Evil 9: Requiem | 69.99 | https://www.gematsu.com/2025/10/resident-evil-requiem-pre-orders-now-available
series price: metal-gear | Metal Gear Solid 4 | 59.99 | https://blog.playstation.com/2008/04/10/metal-gear-solid-4-guns-of-the-patriots-%E2%80%93-product-details-revealed
series price: metal-gear | Metal Gear Rising | 59.99 | https://www.gameindustry.com/news-industry-happenings/metal-gear-rising-revengeance-deploys-worldwide/5
series price: metal-gear | MGSV: The Phantom Pain | 59.99 | https://www.konami.com/games/ca/en/topics/64
series price: grand-theft-auto | Grand Theft Auto IV | 59.99 | https://www.cbsnews.com/news/grand-theft-auto-iv-hits-store-shelves
series price: grand-theft-auto | Grand Theft Auto V | 59.99 | https://variety.com/2013/digital/news/grand-theft-auto-v-earns-800-million-in-a-day-more-than-worldwide-haul-of-man-of-steel-1200616706
series price: donkey-kong | Donkey Kong Country Returns | 49.99 | https://arstechnica.com/gaming/2010/11/catching-bananas-throwing-controllers-ars-reviews-donkey-kong-country-returns
series price: donkey-kong | Donkey Kong Country: Tropical Freeze | 49.99 | http://nintendoeverything.com/donkey-kong-country-tropical-freeze-reunites-friends-for-a-new-wii-u-adventure
series price: metroid | Metroid Prime 3: Corruption | 49.99 | https://arstechnica.com/gaming/2007/09/beautiful-corruption-a-review-of-metroid-prime-3
series price: metroid | Metroid Dread | 59.99 | https://www.businesswire.com/news/home/20211008005064/en/Nintendo-Switch-OLED-Model-and-Metroid-Dread-Are-Now-Available-in-Stores
series price: halo | Halo 3: ODST | 59.99 | https://mb.cision.com/Public/MigratedWpy/93727/664830/ac741d36f1ec84dc.pdf
series price: halo | Halo: Reach | 59.99 | https://www.pcmag.com/archive/halo-reach-hits-stores-sept-14-251142
series price: halo | Halo 4 | 59.99 | https://news.microsoft.com/source/2012/11/06/the-biggest-entertainment-event-of-2012-is-here-halo-4-launches-worldwide-today
series price: halo | Halo 5: Guardians | 59.99 | https://news.xbox.com/en-us/2015/10/27/critically-acclaimed-halo-5-guardians-launches-worldwide-with-global-celebration
series price: halo | Halo Infinite | 59.99 | https://www.eurogamer.net/halo-infinite-pre-order-info-release-date-and-price
2027-01-02 06:21 | 1990-jcpenney-christmas-wishbook-catalog (text) | shop catalogue: Golden Axe US $59.99 and Michael Jackson's Moonwalker US $49.99 (Genesis), no list price found in searches; NES pages unreadable without page pictures | 2 | 0
2027-01-02 06:23 | 1994-jcpenney-christmas-wishbook-catalog (text) | shop catalogue: Mega Man 6 (NES) US $39.99 and Super Street Fighter II (SNES) US $69.99, no list price found in searches; Genesis pages too garbled in the text scan | 2 | 0
2027-01-02 06:24 | 1996-jcpenney-christmas-wishbook-catalog (text) | shop catalogue: Kirby's Block Ball (Game Boy) US $29.99, no list price found in a search; other titles printed there are already sourced, discounted or over a year old | 1 | 0
2027-01-02 06:27 | 1991-sears-christmas-wishbook-catalog (text) | shop catalogue: Mega Man 3 US $49.95, Dr. Mario (NES) US $34.95, Castle of Illusion (Genesis) US $46.99, Castle of Illusion (Game Gear) US $34.99; Game Boy prices lost in the text scan; MUSHA $29.99 not used (needs the page picture) | 4 | 0
2027-01-02 06:33 | 1988-sears-christmas-wishbook-catalog (text) | shop catalogue: After Burner (Master System) US $49.99; archive.org refused the file once, worked after 3 minutes | 1 | 0
2027-01-02 06:37 | GamePro_Issue_105_Volume_09_Number_06_1997-06_IDG_Publishing_US | read; 3 price boxes, none for games we need | 0 | 0
2027-01-02 08:21 | famous: donkey-kong-64, donkey-kong-country-gba, donkey-kong-country-2-gba, donkey-kong-country-3, resident-evil-gaiden, crash-bandicoot, tomb-raider, tekken-3 (web searches) | no list price found | 0 | 0
2027-01-02 08:21 | Arcade (UK) 2, 3 and 13 (new family: review boxes print the price) | South Park, WCW/nWo Revenge, Devil Dice, Turok 2, 1080, Jet Force Gemini, Mario Golf, Pac-Man World; Tomb Raider III and Crash 3 corrected to the launch price | 10 | 0 (clashes left open: Madden NFL 2000 UK 39.99 vs 35; Tomb Raider Chronicles US 39.99 vs 44.99)
2027-01-02 08:23 | US newspaper reviews (LA Times, New York Times, Spokesman-Review) web searches | found printed prices | 10 | Hey You, Pikachu! (LA Times $75, GameSpot $80: sources differ, left as is)
2027-01-02 08:24 | Arcade (UK) 1 and LA Times | review boxes | 4 | 0
2027-01-02 08:25 | Cleveland Scene, LA Times | Devil May Cry PS2 US set to the launch-nearest 49.99 (NYT later said 44.95); LA Times holiday gift guide of 30 Nov 2000 quotes shop prices, not used | 1 correction | 0
2027-01-02 08:27 | IGN holiday checklist 17 Nov 2005 | MSRP table checked against the catalogue | 2 | 0
2027-01-02 08:29 | Guardian and BBC game review columns (searches) | prices checked against UK gaps | 1 | 0 (Dancing Stage Party Edition £19.99 with mat wording unclear, not used)
2027-01-02 10:28 | search: LA Times game columns (Silent Hill, Final Fantasy VIII, Parasite Eve, Gex, Driver pages) | Driver PS1 US sourced | 1 | 0
2027-01-02 10:29 | search: GameSpot ship-day news and Sony press releases (PS2, GBA, DDR) | Dance Dance Revolution PS1 US sourced (catalogue shows its US date as 1998; GameSpot dates the US release to March 2001, date left unchanged) | 1 | 0
2027-01-02 10:30 | search: GameSpot ship-day news (Game Boy Advance) | Astro Boy: Omega Factor US sourced | 1 | 0
2027-01-02 10:30 | search: US buyer's guides on archive.org, GameSpot and Square Enix pages for GBA and N64 | Game Player's Nintendo Buyer's Guide prints no prices; no other new prices | 0 | 0
2027-01-02 12:28 | Wikipedia pass: 60 pages of famous series read in full, then web searches | 11 series-page prices sourced (3 old guesses corrected: Crash Twinsanity 39.99 to 49.99, Order of Ecclesia 34.99 to 29.99, Castlevania 64 49.99 to 59.95) and Tomb Raider UK (Independent, £45); Tomb Raider Chronicles US clash settled (kept) | 12 | 0
series price: mega-man | Mega Man 9 | 9.99 | https://www.ign.com/articles/2008/09/22/capcom-unleashes-mega-man-9-for-digital-download
series price: castlevania | Castlevania 64 | 59.95 | https://www.latimes.com/archives/la-xpm-1999-apr-05-fi-24314-story.html
series price: castlevania | Order of Ecclesia | 29.99 | https://arstechnica.com/gaming/2008/10/review-ecclesia-injects-fresh-blood-into-castlevania-formula
series price: castlevania | Lords of Shadow | 59.99 | https://www.gamesindustry.biz/castlevania-lords-of-shadow-available-in-the-states-now
series price: crash-bandicoot | Crash Twinsanity | 49.99 | https://www.gamespot.com/articles/crash-twinsanity-whirls-into-stores/1100-6109067
series price: crash-bandicoot | Crash N. Sane Trilogy | 39.99 | https://investor.activision.com/news-releases/news-release-details/crash-back-fur-realz-crash-bandicoot-n-sane-trilogy-spins-hands
series price: crash-bandicoot | Crash Bandicoot 4: It's About Time | 59.99 | https://investor.activision.com/news-releases/news-release-details/crash-bandicoottm-4-its-about-time-available-worldwide-now
series price: tomb-raider | Tomb Raider: Legend | 49.99 | https://www.gamespot.com/articles/tomb-raider-legend-golden/1100-6146872
series price: tomb-raider | Tomb Raider (2013) | 59.99 | https://www.usatoday.com/story/tech/gaming/2013/03/05/tomb-raider-review/1964153
series price: tomb-raider | Rise of the Tomb Raider | 59.99 | https://www.pcmag.com/reviews/rise-of-the-tomb-raider-for-xbox-one
series price: tomb-raider | Shadow of the Tomb Raider | 59.99 | https://www.windowscentral.com/shadow-tomb-raider-post-launch-content-and-editions-detailed-preorder-here
2027-01-02 12:31 | Series pages: web searches for modern entries (Tekken, Doom, Gran Turismo, Kirby) | 10 series-page prices sourced, all matching the old guesses | 10 | 0
series price: tekken | Tekken 8 | 69.99 | https://www.gematsu.com/2023/08/tekken-8-launches-january-26-2024
series price: tekken | Tekken 7 | 59.99 | https://www.bandainamcoent.com/news/tekken-7-is-now-available-on-ps4-xbox-one-and-steam
series price: tekken | Tekken 6 | 59.99 | https://www.gameindustry.com/news-industry-happenings/2-5-million-tekken-6-games-sell-from-launch
series price: doom | Doom (2016) | 59.99 | https://arstechnica.com/gaming/2016/02/new-doom-launches-may-13-including-120-collectors-edition
series price: doom | Doom Eternal | 59.99 | https://www.windowscentral.com/doom-eternal-and-64-launch-all-platforms
series price: gran-turismo | Gran Turismo 5 Prologue | 39.99 | https://sony.mediaroom.com/2008-04-15-Gran-Turismo-5-Prologue-Races-Onto-PLAYSTATION-3-in-North-America
series price: gran-turismo | Gran Turismo 6 | 59.99 | https://www.prnewswire.com/news-releases/the-spirit-of-racing-returns-gran-turismo-6-launches-exclusively-on-playstation3-234740491.html
series price: gran-turismo | Gran Turismo 7 | 69.99 | https://www.gran-turismo.com/us/products/gt7
series price: kirby | Kirby and the Forgotten Land | 59.99 | https://www.businesswire.com/news/home/20220112005336/en/5127441/Nintendo-News-Explore-a-Mysterious-World-With-Kirby-and-the-Forgotten-Land-on-March-25
series price: kirby | Kirby's Return to Dream Land Deluxe | 59.99 | https://www.pcmag.com/reviews/kirbys-return-to-dreamland-deluxe
2027-01-02 12:34 | cross-check: 51 famous-series games read on Wikipedia and searched | no source disagreed with a price shown; nothing new for the games still missing US or UK | 0 | 0
2027-01-02 12:45 | note for a later run: evidence.py match did not finish in 25 minutes (about 13,000 different titles to compare); stopped it, as no games were added this run. The leads command works without it | not run | 0 | 0
2027-01-02 14:17 | verify: 11 applied prices re-checked, 2 open clashes (Pokemon Red & Blue US, Madden NFL 2000 UK) | all 11 amounts confirmed, both clashes kept; Full Spectrum Warrior's cited page prints no price (GameSpot confirms $49.99: swapping the link fails the round2 file test, so left for a chat); a few archive.org pages were fetched closer together than 45 seconds, none refused | 0 | 0
2027-01-02 16:18 | search: UK trade paper MCV (issues 5 and 66) and the 1995 Monopolies and Mergers Commission games report | MCV prints only estimated street prices and none for games we need; no report text online | 0 | 0
2027-01-02 16:21 | search: The Northern Echo game reviews and publisher announcements | new regional newspaper source with printed UK prices | 8 | 0
2027-01-02 16:23 | search: Guardian and Times game review columns | printed UK prices found for games we lacked | 8 | 0
2027-01-02 16:24 | search: more Guardian game review columns | printed UK prices; Sonic Heroes left out (two prices for three formats) | 4 | 0
2027-01-02 16:25 | search: weekly Guardian columns fetched by date | no further matches; source notes updated | 0 | 0
series price: doom | Doom | 40 | https://en.wikipedia.org/wiki/Doom_(1993_video_game)
series price: doom | Doom II | 69.95 | https://www.nytimes.com/1994/10/04/science/personal-computers-as-game-thrills-climb-so-do-costs.html
series price: doom | Doom 3 | 54.99 | https://investor.activision.com/news-releases/news-release-details/raising-hell-id-softwares-doom-3-pc-ships-retail
series price: kirby | Kirby's Epic Yarn | 49.99 | https://kotaku.com/review-kirbys-epic-yarn-5664746
series price: tony-hawks | Tony Hawk's Pro Skater 4 | 49.99 | https://investor.activision.com/news-releases/news-release-details/tony-hawks-pro-skatertrrade-4-sequel-1-action-sports-video-game
series price: tony-hawks | Tony Hawk's Underground 2 | 49.99 | https://investor.activision.com/news-releases/news-release-details/activisions-tony-hawks-underground-2-catapults-retail-shelves
series price: tony-hawks | Tony Hawk's American Wasteland | 49.99 | https://investor.activision.com/news-releases/news-release-details/activisions-tony-hawks-american-wasteland-skates-retail-shelves
series price: tony-hawks | Tony Hawk's Pro Skater 1+2 | 39.99 | https://investor.activision.com/news-releases/news-release-details/tony-hawks-pro-skater-1-and-2-available-worldwide-now
series price: call-of-duty | Call of Duty 2 | 49.99 | https://investor.activision.com/news-releases/news-release-details/call-duty-2-storms-retail-shelves
series price: call-of-duty | Call of Duty: World at War | 59.99 | https://investor.activision.com/news-releases/news-release-details/call-dutyr-world-war-invades-retail-shelves-across-north-america
series price: call-of-duty | Modern Warfare 2 | 59.99 | https://investor.activision.com/news-releases/news-release-details/call-dutyr-modern-warfarer-2-storms-retail-stores
series price: call-of-duty | Black Ops | 59.99 | https://kotaku.com/review-call-of-duty-black-ops-redefines-modern-warfar-5684775
series price: call-of-duty | Modern Warfare 3 | 59.99 | https://www.masslive.com/entertainment/2011/11/video_game_review_call_of_duty.html
series price: call-of-duty | Black Ops II | 59.99 | https://www.usatoday.com/story/tech/gaming/2012/11/13/call-of-duty-black-ops-ii-review/1700649
series price: call-of-duty | Advanced Warfare | 59.99 | https://www.savingcontent.com/2014/11/11/call-of-duty-advanced-warfare-review
series price: call-of-duty | Modern Warfare (2019) | 59.99 | https://investor.activision.com/news-releases/news-release-details/call-duty-modern-warfare-available-now
series price: call-of-duty | Modern Warfare III | 69.99 | https://www.callofduty.com/blog/2023/08/call-of-duty-modern-warfare-III-pre-order-benefits-game-editions
series price: god-of-war | God of War III | 59.99 | https://www.gamespot.com/articles/god-of-war-iii-golden/1100-6252530
series price: god-of-war | God of War: Ascension | 59.99 | https://www.prnewswire.com/news-releases/god-of-war-ascension-the-playstation3-exclusive-prequel-to-critically-acclaimed-god-of-war-series-delivers-pulse-pounding-action-visually-stunning-graphics-exciting-new-multiplayer-and-one-of-gamings-greatest-icons---kr-197296931.html
series price: god-of-war | God of War (2018) | 59.99 | https://www.destructoid.com/reviews/review-god-of-war-ps4
series price: fallout | Fallout 3 | 59.99 | https://arstechnica.com/gaming/2008/10/fallout-3-review
series price: fallout | Fallout: New Vegas | 59.99 | https://arstechnica.com/gaming/2010/10/fallout-new-vegas-review
series price: fallout | Fallout 4 | 59.99 | https://arstechnica.com/gaming/2015/11/fallout-4-review-check-your-next-gen-expectations-at-the-vault-door
series price: fallout | Fallout 76 | 59.99 | https://www.forbes.com/sites/brianmazique/2018/11/10/fallout-76-release-date-pre-order-and-special-edition-info-which-version-should-you-buy
series price: fifa-ea-sports-fc | FIFA 2000 | 39.95 | https://www.gamespot.com/articles/ea-ships-fifa-2000/1100-2448764
series price: fifa-ea-sports-fc | FIFA Football 2004 | 49.95 | https://www.mobygames.com/game/10895/fifa-soccer-2004/adblurbs
series price: fifa-ea-sports-fc | EA Sports FC 24 | 69.99 | https://gamingbolt.com/ea-sports-fc-24-launches-on-september-29th-new-trailer-released
series price: fifa-ea-sports-fc | EA Sports FC 25 | 69.99 | https://fifauteam.com/fc-25-prices
series price: streets-of-rage | Streets of Rage 4 | 24.99 | https://www.pcmag.com/reviews/streets-of-rage-4-for-pc
2027-01-02 18:15 | Wikipedia pass: 59 games read, then web searches (series pages: Call of Duty, Fallout, God of War, Tony Hawk, Doom, FIFA, Kirby, Streets of Rage) | 29 series-page prices sourced; 4 estimates corrected (Doom II 44.99 to 69.95, FIFA 2000 49.99 to 39.95, FIFA Football 2004 49.99 to 49.95, Doom 39.99 to 40); left as they were because two launch prices exist by console: Black Ops Cold War, God of War Ragnarok, FIFA 22; nothing new for the catalogue games | 29 | 3
2027-01-02 18:17 | Wikipedia pass: 20 more games read, plus newspaper searches | Everybody's Golf UK 34.99 (Rochdale Observer, via Wikipedia); open clash: The Getaway UK, we show 39.99 and the Guardian printed 44.99 at launch (needs a chat, a file test blocks the change) | 1 | 0
2027-01-02 18:17 | GamePro_Issue_086_September_1996 | poor scan, no prices for games we need | 0 | 0
2027-01-02 18:18 | game-pro-issue-175-april-2003 | readable, no prices for games we need | 0 | 0
2027-01-02 18:19 | total-32 | adverts only, no list prices | 0 | 0
2027-01-02 20:20 | Wikipedia pass: 19 games read, then web searches for US PS2 and N64 prices | no prices (Retrovolve says GamePro 99 has Wave Race 64 at $64.95: lead only) | 0 | 0
2027-01-02 20:21 | GamePro_Issue_099_Volume_09_Number_12_1996-12_IDG_Publishing_US | poor scan, Wave Race 64 price not readable | 0 | 0
2027-01-02 20:23 | GamePro_Issue_102_January_1998 | Crash Bandicoot 2 $49.99, Fighting Force $49.95 | 2 | 0
2027-01-02 20:24 | game-pro-issue-182-november-2003 | readable, 25 review boxes, none for games we need | 0 | 0
2027-01-02 20:26 | GamePro_Issue_087_October_1996 | guide adverts only | 0 | 0
2027-01-02 20:26 | GamePro_Issue_083_June_1996 | a few review boxes, none for games we need | 0 | 0
2027-01-02 20:26 | Ultra_Game_Players_90_November_1996_U | mail-order prices only | 0 | 0
2027-01-02 20:27 | GamePro_Issue_071_June_1995 | no prices for games we need | 0 | 0
2027-01-02 20:27 | GamePro_Issue_105_April_1998 | no prices for games we need | 0 | 0
2027-01-02 20:27 | Computer_and_Video_Games_Issue_175_1996-06 | shop adverts only | 0 | 0
2027-01-02 20:28 | Mean_Machines_Issue_09_1991-06 | review box prices only for games we do not list | 0 | 0
2027-01-02 20:29 | game-pro-issue-181-october-2003 | readable, none for games we need | 0 | 0
2027-01-02 20:30 | search: 21 Guardian game columns, and Wikipedia for 12 more games | 2 UK Xbox prices (Oddworld: Stranger's Wrath, Star Wars: Republic Commando) | 2 | 0
2027-01-02 20:31 | search: more Guardian game columns | Ratchet & Clank: Up Your Arsenal UK £39.99 | 1 | 0
