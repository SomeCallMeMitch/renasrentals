# Stage 2 report: the finished pages

December 22, 2026. Branch `claude/project-thread-2af9q3`, made from `claude/desktop-design`.

**In short:** the desktop homepage and details page are built and match your pictures, apart from the differences listed below. The homepage on phones now has videos, common questions and contact. Phones keep their layout and now use the same font as desktop. Nothing was deployed, and `main`, the live site, the WordPress files and the other branches were not touched.

## Changed after your answers

- **Photos.** 5005 now starts with the five photos in your picture. 5011 starts with the counter and stools, then the front of the house, the large room and the kitchen. Your pictures only settled 5011's first photo; the next three are my choice, so that a bathroom is no longer the large photo on phones. No photo was removed.
- **5005's features** use the shorter wording from your picture. I moved the BBQ, washer and dryer, and A/C up, so the homepage card shows the same four features as your picture, each on one line at 1440 wide.
- **One font.** Every page uses Figtree, on phones too. Nothing runs off the screen at 390 or 360.

These changes are in the starting facts (`scripts/homes.json`) on this branch. The private test site has its own copy of the homes, so it does not have them yet.

## What works

- **Desktop homepage:** header, top section, home cards, "More room and more privacy", videos, common questions, request a tour and footer.
- **Desktop details page:** five photos with a "View all" button, facts, features, good to know, the rent panel and "Another home on 63rd Street".
- **Phone homepage:** the new sections, with Text, Call and Email buttons. I included "More room and more privacy", because it is in your phone picture.
- **One record per home.** I changed 5005's rent to $7,555 in the editor. While it was a draft, visitors still saw $7,450 and `/see-change` showed $7,555. After publishing, the card, the details page and the "Another home" box all showed $7,555. I then put it back to $7,450.
- **3 and 7 homes.** I used temporary test homes with awkward facts: a long name, no video, few or no photos, no rent, rented. The same card and page handled them on desktop. With an odd number of homes, the empty spot says "Not sure which home fits? Text us", as your design notes suggest. The test homes are deleted.
- **Phones at 390 and 360 wide.** Nothing runs off the screen. Before the font change, both details pages, and the homepage from the top through the last home card, were identical to stage 1. The font change kept the layout; some lines wrap differently. Swiping and arrows still work.
- **Buttons.** I clicked through the photo viewer, video window, share, back, menu links and "See details". The text, call and email buttons carry the number and address on the live site.
- **Saved pages.** Tested on the finished build with a stand-in for Cloudflare's storage. The second visit got the saved copy, a draft left it alone, and publishing replaced it.
- **Type check and build** pass with no errors.

I also updated [the instruction sheet for Rena's Claude](RENA-CLAUDE-INSTRUCTIONS.md), because desktop and phones show a different photo large.

## Where it differs from the pictures

The site shows what is in each home's record, so these differ:

| Place | Picture | Site |
| --- | --- | --- |
| 5005's card | "Large backyard with BBQ", "Dual central A/C" | "Large backyard with built-in BBQ", "Dual central A/C system", as in your details picture. The card and the page share one list |
| Extra-person fee | "Additional fee for each additional person" | Nothing, because the fee is empty |
| Top section | "One to six bedroom homes" | "Five to six bedroom homes", worked out from the two homes loaded. It changes by itself when more are added |
| Name line in the header | "SDSU off-campus housing" | "SDSU Off-Campus Housing", as stored in the site settings |

The phone footer keeps its current words.

## What doesn't work, or needs care

- **Computing time is still close to the limit.** The free plan allows 10 milliseconds a page. This is my rough measurement on this computer:

| Page | Before stage 2 | Now |
| --- | --- | --- |
| Homepage | 12 to 13 | 11 to 14 |
| Details page | 9 to 11 | about 11 |
| "Another home" box | did not exist | about 11, on its own |

  Saved pages skip this work, so it matters only when a page is first built or after a publish. "Another home" first added about 5 milliseconds to every details page, so I made it a separate small piece that only desktop screens fetch. Only an online test can show Cloudflare's real numbers.
- **"Another home" shows one of the first two available homes**, not a different one on every page.
- **On phones, a home with only one or two photos leaves empty space in the photo group.** It was like that in stage 1, and I left it because you asked for that page to stay the same. Your two homes are not affected.
- **A home with 0 bedrooms, such as a studio, says "0 beds".** Decide how a studio should read before adding one.
- **The questions, "More room" and top-section words are in the page code**, not in the editor, so Rena cannot change them. The "10-minute walk" in the headline is one of these.

## What I could not test

- Videos playing. This test network blocks YouTube. The window opens with the right video address.
- A real phone or tablet, including whether the Text and Call buttons open the right apps. I used an imitation phone screen.
- Safari and Firefox. I tested in Chromium, the base of Chrome.
- Anything on Cloudflare itself.
- I did not save a photo through `/add-photos` again. The page opens and lists the homes, and its working code did not change.

## Question for you

Still open from stage 1: 5005's baths (4 or 5), the extra-person fees, and Aug 5, 2027. I left all three as they were.

## Screenshots

- Side by side, your picture on the left: [homepage](stage-2-screenshots/compare-homepage.jpg), [5005 details](stage-2-screenshots/compare-5005-details.jpg)
- Desktop at 1440: [homepage](stage-2-screenshots/desktop-1440-homepage.jpg), [5005](stage-2-screenshots/desktop-1440-5005-details.jpg), [5011](stage-2-screenshots/desktop-1440-5011-details.jpg)
- Desktop at 1024: [homepage](stage-2-screenshots/desktop-1024-homepage.jpg), [5005](stage-2-screenshots/desktop-1024-5005-details.jpg)
- Phone: [homepage at 390](stage-2-screenshots/phone-390-homepage.jpg), [homepage at 360](stage-2-screenshots/phone-360-homepage.jpg), [5005 at 390](stage-2-screenshots/phone-390-5005-details.jpg), [5011 at 390](stage-2-screenshots/phone-390-5011-details.jpg)
- Tests, taken before the photo and feature changes: [3 homes](stage-2-screenshots/test-3-homes.jpg), [7 homes](stage-2-screenshots/test-7-homes.jpg)

To run it, follow "How to run it" in the [stage 1 report](STAGE-1-REPORT.md), using this branch.
