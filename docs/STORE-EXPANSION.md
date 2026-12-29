# Retro store expansion: progress

Branch `store-expansion` (from main). Not merged, not deployed. Brief received 29 Dec 2026; the copy received stops part-way through Phase 4 ("Avoid products"), so later phases are not yet known.

## Baseline (before)
53 gifts: 45 Amazon, 8 Etsy. Bands: under $25 19, $25-60 24, $60-150 8, $150+ 2. Franchise tags: Super Mario 7, Zelda 6, Pac-Man 3, Pokémon 1, Sonic 1, Doom 1, Tetris 1; 33 untagged.

## Tranche 1 (added 29 Dec)
65 gifts added, none removed: 118 in total. Every one was named in a source read that day (LEGO.com gaming range, Bitmap Books catalogue, My Arcade catalogue, and gift guides from GamesRadar, Engadget, Retro Dodo, Gizmodo and Insider Gaming). Bands come from the prices those sources showed.
- Handhelds and plug-in consoles 19, controllers and add-ons 7, LEGO 10, books 19, small gifts and showpieces 10.
- New filter types: Handhelds, Ornaments. New franchise tags: Donkey Kong, Final Fantasy, Resident Evil, Galaga, Bubble Bobble, Contra, Streets of Rage.
- Left out on purpose: LEGO.com exclusives and Pokémon Center or Nintendo-store exclusives (not sold on Amazon), and anything whose price the sources did not show.

## Tranche 2 (added 29 Dec)
70 more gifts: 188 in total (174 Amazon, 14 Etsy). Sources read that day: My Arcade catalogue (pages 2-4), Arcade1Up catalogue, Numskull Quarter Arcades, 8BitDo shop, iam8bit vinyl, Bitmap Books, GamesRadar and Gizmodo guides, and six Etsy market pages.
- Home arcade machines 12, quarter-scale cabinets 9, mini cabinets and plug-in players 18, books 12, controllers and readers 5, new consoles 3, Etsy handmade categories 6, others 5.
- New filter types: Arcade cabinets, Music. New franchise tags: Street Fighter, Mortal Kombat, Mega Man, Space Invaders, Teenage Mutant Ninja Turtles, Halo, Metroid, Kirby.
- Stopped at 188 rather than 200: the remaining priced candidates were near-duplicates of machines already listed.
- Amazon itself cannot be read from here, so nothing has been checked against Amazon stock, reviews or sales rank.

## Phase 2 (29 Dec, branch store-phase-2)
- [x] 198 gifts: 53 original kept (tests/run.js checks every original id), 145 added. Amazon 174, Etsy 24.
- [x] Ten more Etsy handmade categories (Hylian Shield, forged Master Sword, Majora's Mask, Game Boy teardown frames, restored Game Boys, Pip-Boys, shadow boxes, ornaments, bead keychains, Zelda leather). Bands from the Etsy market pages read 29 Dec.
- [x] Occasion filter: Stocking fillers (32 gifts). Shareable as /retro-store/?for=stocking.
- [x] Homepage links to the store: top menu, phone menu, quick links.
- [x] Gift picks under game, console and franchise pages (scripts/store-page.js `recs`): exact game, then franchise, then console, then maker as a top-up. Two or three gifts or nothing. Year pages have none: no gift is tagged to a year.
- [x] data/affiliate.json: one place for the Amazon tracking ID and the Etsy deep-link pattern. Both null. `asin` on an item gives a direct product link; `url` always wins.
- [x] Links are marked sponsored, and the commission and Associates lines appear, only once an ID or affiliate url exists.
- [x] Outbound click event `store_click` to the existing Google Analytics tag: product id, shop, type, franchise, console, band, placement, position, page path.
- [x] Items can carry several franchises or consoles (arrays) and a `games` list.
- [x] docs/store-inventory.csv.
- [ ] Verified ASINs: none. Amazon cannot be opened from the build environment.
- [ ] Real product photos (brief phase 7): none. Needs Amazon's Product Advertising API or its replacement once the Associates account qualifies, or written permission from makers.
- [ ] Copy pass in the cheekier voice (phase 11) for all 198.
- [ ] Statues and figures (First 4 Figures, Nendoroid, NECA), collector accessories, watches: not researched yet.
- [ ] Per-item scoring sheet (phase 5): not written down.

Counts by type: {'Books': 41, 'Mini consoles': 26, 'Handhelds': 21, 'Arcade cabinets': 21, 'Toys and games': 17, 'Controllers and add-ons': 15, 'LEGO': 13, 'Lights': 10, 'Wall art': 10, 'Replicas': 7, 'Desk and storage': 7, 'Drinkware': 4, 'Ornaments': 3, 'Clocks and watches': 2, 'Music': 1}
By franchise: {'Super Mario': 12, 'Zelda': 12, 'Pac-Man': 10, 'Sonic': 6, 'Pokémon': 6, 'Tetris': 4, 'Doom': 4, 'Space Invaders': 3, 'Street Fighter': 3, 'Galaga': 2, 'Bubble Bobble': 2, 'Final Fantasy': 2, 'Resident Evil': 2, 'Mega Man': 2, 'Mortal Kombat': 2, 'Teenage Mutant Ninja Turtles': 2, 'Kirby': 2, 'Halo': 2, 'Donkey Kong': 1, 'Streets of Rage': 1, 'Contra': 1, 'Metroid': 1, 'Fallout': 1}
By console: {'Arcade': 45, 'Game Boy': 13, 'PlayStation': 7, 'Nintendo 64': 6, 'Genesis': 6, 'Atari': 6, 'Super Nintendo': 5, 'NES': 4, 'Game Boy Advance': 4, 'Xbox': 4, 'Neo Geo': 3, 'Game & Watch': 1, 'Commodore 64': 1, 'Saturn': 1, 'GameCube': 1}
By band: {'b': 90, 'd': 42, 'a': 35, 'c': 31}

## Phase 3 (29 Dec, branch store-figures)
- [x] 241 gifts. 43 added: 24 statues and figures (First 4 Figures in-stock list, Bandai S.H.Figuarts, Jakks, Funko, Dark Horse, amiibo), 4 Casio Pac-Man watches, 7 collector accessories, 8 consoles and controllers for original hardware (Hyperkin, Retro Fighters).
- [x] Two new store sections and gift types: Statues and figures, Collector accessories.
- [x] scripts/import-asins.js: bulk import of verified Amazon product codes from a CSV. docs/amazon-asin-sheet.csv is the sheet to fill in.
- [ ] Left out for lack of a price or stock I could read: G-Shock Pokemon, Wand Company Pip-Boy, Hot Toys Sonic Cosbaby, Timex Space Invaders and Pac-Man (2020-21 releases), TUBBZ Solid Snake, NECA and McFarlane lines (no price pages reachable), Good Smile Nendoroids (none from classic series on the current list), Young Link and Young Zelda amiibo (out 31 Dec 2026).
- [ ] Real product photos.

## Still to do
- Franchises with nothing yet: Metal Gear Solid, Crash Bandicoot, Tomb Raider, Castlevania, Final Fantasy collectibles. Figures and statues need a source that shows prices.
- Re-tag the original 53 where a franchise or console is missing.
- Affiliate links: `url` on each item in data/store.json takes an Amazon or Etsy affiliate link. No tracking IDs have been added.
