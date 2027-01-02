# Daily game descriptions

STATUS: APPROVED

King Daniel asked for this on 31 December 2026: about 40 games a day get a proper "About the game", starting with games that have none or one line. 691 games were thin on day one.

STATUS is one of: FIRST BATCH NOT WRITTEN / WAITING FOR HIS OK (first batch done, write nothing more) / APPROVED (carry on every day) / FINISHED.
Only King Daniel's own yes in a chat changes WAITING to APPROVED. If he asks for changes to the style, add them under "His notes" and fix the first batch before anything new.

## How it works
- Branch `descriptions-daily`. Never main. It goes live only when he says so in a chat.
- `node scripts/thin-games.js 45` prints the next games, most famous first. The list shrinks by itself.
- Text goes in `data/editorial.json` under the game's id: one string, plain text, no HTML. The page puts it on the coloured card.
- Where each fact came from goes in `data/description-sources.json` (not shown on the site). A game with nothing good to say goes in its `skipped` list with the reason.
- Never edit `data/catalogue.json` here: the price runs change it all day. If a one-line description, date, publisher or developer in it looks wrong, note it under "To fix".

## Writing rules
- 60 to 120 words. British English, plain words, short sentences, like a person who loves old games telling a mate about one.
- Every write-up needs at least two real, checkable facts special to that game: how it was made, what nearly happened, what changed between versions, what was unusual about it, what people argued about.
- Two different sources read in that run. Where they disagree, leave it out or say so. Never from memory alone.
- The same game on another console gets its own text about that version. Never reuse sentences.
- No prices, sales figures or review scores unless a source is read for them; launch prices never (they live in the catalogue).
- Own words only. No copied or lightly changed sentences, no quoted passages.
- No filler and nothing that could describe any game: no "iconic", "beloved", "timeless", "stands as", "a testament to", "whether you're", "it's not just X, it's Y", no rows of three adjectives, no closing line about its legacy, no em dashes, no emojis. Don't start two write-ups in a batch the same way.
- Don't repeat the one-line description that already sits above it.

## His notes
- 31 December 2026, going live: no push before 13 January 2027, when his Netlify credits reset, so don't ask about one before then (this replaces "every seventh day, or when 200 or more are waiting"). On the 13 January run, ask him for one big push: every description waiting, plus the new prices waiting on branch `price-round3`. After that, ask once a week. If he says yes, merge both branches into the latest main, build and test with 0 failed, and push once. He can still ask for a push sooner at any time.
- 1 January 2027: he read the first batch and said yes, carry on every day in this style.

## To fix
- nba-jam-mega-drive: publisher is listed as Acclaim. Wikipedia says the Mega Drive version came out under its Arena Entertainment label.

## Log
- 1 January 2027: first batch. 31 written, 0 skipped, 660 thin games left. Stopped at 31 because the limit of 100 web calls was used up. IGN, Eurogamer, PC Gamer and the Internet Archive refused to open, so other sources were used.
- 2 January 2027: 43 written, 0 skipped, 617 thin games left. About 55 web pages and searches used. WWF SmackDown! 2 (PS1) left for another day: the only detailed page on how it was made gave no sources for its claims. Build and tests passed.
