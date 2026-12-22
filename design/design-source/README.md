# Rena's Rentals mockup source (Dec 22, 2026)

Mitch looked at the pictures on Dec 22 and said they look fine.

**Phone: keep what is already built.** The phone version on this branch (`astro-site`) stays as it is, because Mitch chose to keep the current phone layout. Use these files for the desktop pages. The two phone pictures only show small font, size and spacing fixes for reference; don't rebuild the phone layout from them.

Pictures are one folder up. `build.py` writes the four pages from one list of homes; `render.mjs` turns them into PNGs. Look only, nothing is wired up.

## Design rules
- One font everywhere (Figtree). Desktop sizes: 50 main headline, 42 home address, 34 section, 26 card title, 17 body, 15 smallest. Phone: 28 / 24 / 22 / 16 / 14.
- Colors: blue #0050a8, navy #0b2748, pale blue #eef5fd, green badge #dcf2e4 with #0d5b36 text.
- Desktop content is 1240 wide with one shared left edge. 56 between sections, 14 between rows inside a card, 24 between cards.
- One solid blue button per group, the rest outlined. Exceptions: phone details keeps today's two solid buttons. Buttons are 44 to 48 tall.
- Every home uses the same card and the same details page, filled from one record (address, type, rent, date, beds, baths, vehicles, features, photos, video link, apply link).
- With all seven homes, the eighth grid spot can hold a "Not sure which home fits? Text us" tile, so no card sits alone or stretches.
- Phone keeps the live layout; only the faults below were fixed.

## Faults on the live site and the fix
Desktop
1. Headings jump from about 20 to about 60 with nothing between: four fixed sizes.
2. Left edges shift between sections (about 18 to 52 from the edge) and some video cards touch or sit lower than their neighbors: one edge, one gap.
3. The seventh video is stretched across the full page: equal video tiles.
4. Fact boxes stick out to the card's border and are laid out differently from home to home; 5005's details page shows bare 5 and 5: one labeled row, inside the padding.
5. Big empty gaps inside cards and on the details page, where everything hangs on the left: tighter rows, rent and buttons in a panel on the right.
6. Card buttons are small (about 32 tall) and there is no link to the details page: 48 tall, "See details" added.
7. FAQ questions are jammed against the edges of their blue bars: plain rows with even space.
8. Leftover words "Scannable comparison" and "SDSU House Living V2": removed. The dorm comparison is folded into the "More room and more privacy" section.
Phone
9. Two fonts on one page (cards in Arial, the rest in the site font): one font.
10. Blank bands above and below the top picture, tiny words in its bottom strip: edge to edge, strip cropped off.
11. Two headings the same size, one after the other: one heading.
12. Date tag stretched wide on the left of the address: compact tag on the right, as on the details page.
13. FAQ headings and footer line touch the screen edge: 16 margin everywhere.
14. "Interested in this home?" runs into the Share link on a narrow screen: Share stands alone.

## To confirm with Rena
- 5005: heading says 4 baths, its details page fact box says 5. Mockup uses 4.
- Phone cards show no rent (today's choice); desktop does.
- 5005's front-of-house photo is only 640 wide; a bigger one is needed if it leads the page.
