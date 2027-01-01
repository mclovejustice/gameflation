# Gameflation design rules

Colours, fonts and radii live in `src/css/theme.css`. The shared interface layer is `src/css/theme-ui.css`. Charcoal (#171819) is the default and ivory is the light mode.

## Magazine: every individual game page (approved by Daniel, 1 January 2027)

The default and only look for `/games/<id>/`. New games get it with no extra work, because it comes from `gamePage()` and `pricePanel()` in `scripts/build.js` and `src/css/game.css`. Other page types don't use it.

| Part | Rule |
|---|---|
| Cover | Full original artwork, never cropped, in its own shape. A slim platform strip sits directly above it. |
| Strip colour | `platforms` in `data/maker-tones.json` first (PS1 and PS2 are #244986), then the maker's colour, then grey (#33383A). |
| Price panel | Cream #F5EAD0. Launch price on the left in ink #212A28, today's money on the right in brick #B33924. |
| Bars | Launch #345E93, today #B33924. One scale for both, starting at zero. |
| Strip under the prices | Deep green #254C3B. Hours of work on the left, inflation since the price year on the right. |
| My Childhood button | Coral #FF785E. Every other button stays quiet. |
| Territory table | Coral rule beside the heading, slate header #34393E, the row used in the panel in #23392F with its adjusted figure in #A8E7BF. Light mode has its own versions of the last two. |

Gifts on a game page are a row you swipe, or move with arrows on a computer: up to 12, the game's own first, then the series, then the console. Every gift after the third must have a photo.

Content rules:
- The percentage comes from the unrounded figures, so it can differ slightly from what you get by dividing the two prices shown.
- It is called inflation. Never suggest it is what a copy is worth now.
- Labels: "launch price" for a sourced one, "typical launch price" for an estimate, "earliest price found" for a price seen after release.
- No price means no panel. No index or wage means that part is left out. Never show a zero in place of something missing.
- The written answer stays in the HTML directly after the question, for search engines, and shows under the panel.

## Shop shelf: /insights/ (approved 1 January 2027)

Full-width panels in red, paper, green, sky and charcoal with white price stickers, each question a dropdown. Pictures are made from box art, console photos and real prices (`scripts/insights-art.js`, `src/css/insights.css`). Share pictures come from `scripts/insights-graphics.js`.

## Gift store: /retro-store/ (Daniel, 1 January 2027)

- One helper only: "Help me buy" (the Gift Goblin). No random "Surprise me" button.
- Yellow #FFC83D belongs to Help me buy and nothing else, so it stands out.
- Gifts come first. Help me buy sits after the first run of gifts, or after the results of a search. The yellow button at the top jumps to it.
- "Shop by console and type" (green #264B3C) and "Gifts by franchise" (blue #9CC9E6) are drop-downs that start closed. Their links stay in the HTML for search engines.
- Anything a shopper can set can be cleared from where they are: Clear inside Help me buy, and a Clear button that stays on screen while a search or filter is on.
