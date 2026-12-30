# Gift store upgrade: progress

Brief: "Gameflation gamer gift store", 29 December 2026. Branch `store-upgrade`. **Do not merge or deploy without Dan's approval.**

## Done in the first preview
| Area | Before | Now | Check |
|---|---|---|---|
| Shop labels | Six Sega links said "See it on Amazon" | Label, filter and disclosure come from where the link really goes: "View on Amazon" (direct), "Find on Amazon" (search), "View at Sega Shop", "Find on Etsy". An unknown shop or an Amazon tag on another shop fails the build | tests/run.js "every button names the shop" |
| Budget heading | "Gifts for gamers under $25" held 17 gifts from higher bands | Section renamed "Small gifts and stocking fillers"; "Under $25" is a quick collection built from the budget band | tests/run.js "no section heading promises a price" |
| Search | Exact letters only; "pokemon" in the Goblin found nothing; gameboy 94 vs Game Boy 43 | One engine (`src/js/gf-store.js`) for store and Goblin: accents, hyphens, plurals, console names, character names, "under $25", "for kids", stocking fillers | tests/run.js "store search" |
| No results | Dead end | Offers the franchise, the gift type, dropping a filter, or the Goblin | browser run |
| Gift Goblin budget | Fixed $25/$50/$150/$300 costs, $20 returned nothing | Uses band ranges, shows a range not a total, says so when the budget is under the lowest band, never pads with unrelated gifts (wildcards are labelled) | browser run |
| Gift Goblin extras | None | Recipient question, lock a pick, shuffle the rest, remove one, save all to Wishlist | browser run |
| Age filter | None | "Who is it for?": Kids (under 12), Teens, Grown-ups. An editorial guide, labelled as such | tests/run.js |
| Sorting | None | Recommended, budget both ways, name both ways; remembered | browser run |
| Surprise me | None | Random gift from the current results, avoids repeats | browser run |
| Wishlist | None | Heart on every card (store, Goblin, search, game/console/franchise picks), count, page at /retro-store/wishlist/, undo, clear, no account | browser run in two clean sessions |
| Sharing | None | Link carries product IDs only in the fragment; opens read-only; "Save all" merges without touching the sender | browser run |
| Poster | None | 1080 x 1350 canvas with the list's game box art, most wanted gift, next two, "+ N more"; share, save, copy link | exported in test |
| Phone layout (390 wide) | Search at 1,196px, first product at 1,395px | Search at 278px, first product at 610px; filters fold away; bottom bar with Search, Filters, Wishlist, Top | measured |

## Measured (390 x 844, local build)
- h1 207px, search 278px, filters 496px, first card 610px, first button 879px, page height about 63,240px.
- No sideways scroll at 320, 360, 390, 412, 768, 1280.
- Tests: 1,216 data checks pass (1,212 before, four added).

## Not done yet
- [ ] Verified Amazon product IDs for the 320 search links (queue: `scripts/store-asins.py`; Amazon is closed to the browser, Firecrawl is out of credits, Bright Data next).
- [ ] Photos: 5 gifts without a working photo (30 Dec 2026): patent-prints, womier-retro-75, etsy-master-sword, collector-craft-gb-tray, zelda-throw.
- [ ] Mobile filter bottom sheet (currently a fold-away panel), sticky header.
- [ ] Shared-wishlist default 1200 x 630 link preview image.
- [ ] Poster: product photo only appears when the photo's host allows it; otherwise an initial tile.
- [ ] Catalogue growth (clothing, socks, Zelda encyclopedias, kitchen, home), coverage matrix regeneration.
- [ ] Collection pages, monthly research workflow, analytics events beyond those added (wishlist_save, wishlist_share, store_surprise, store_no_results, gift_helper_lock, gift_helper_shuffle).
- [ ] Widths 375, 430, 1024, 1440 and landscape not yet checked. Assistive-technology pass not yet done.
- [ ] "funny / weird" searches return everything: needs a Weird & Wonderful tag on products.

## Decisions for Dan
- Age guide is our own judgement, not the maker's rating. Mature-rated series and anything in the top budget band are Grown-ups only. School and bedtime things (backpacks, lunch boxes, pencil cases, pyjamas, slippers, puppets) always count as kids' gifts, whatever the budget band.
- Box art on the Wishlist cover and poster is the same publisher artwork already used on game pages.

## Next step
Amazon product check through Bright Data, then photos, then the wearables and Zelda books batch.
