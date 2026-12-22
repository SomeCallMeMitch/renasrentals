# Stage 1 report: the groundwork

December 22, 2026. Branch `claude/project-thread-jsy6be`, folder `astro-site`.

**In short:** the new site runs on a computer with both homes loaded, and the phone version is rebuilt. All five edits worked, both by hand in the editor and by Claude through the AI connection. Rena can also edit by chatting with Claude, limited to homes and photos; see the next section. Nothing was deployed. `main`, the live site and the WordPress files were not changed. The biggest open question is whether Cloudflare's free plan gives the site enough computing time.

## How Rena will edit

Rena's main way to edit is chatting with Claude. The editor and its photo box are the backup. Everything here was tested on the local copy with a test program standing in for the Claude app.

**What an edit looks like.** Rena says what she wants. Claude saves it as a private draft and describes it. Claude also gives her a link that opens the real page with the change on it. Only a signed-in person can open that link, and the page it opens stops working after an hour. Nothing is live until she says yes.

**Photo labels.** I looked at all 47 photos and gave each a plain label, such as "Kitchen with three wicker bar stools". No two photos of the same home share a label, so Rena can name a photo in words.

**The instruction sheet** is [RENA-CLAUDE-INSTRUCTIONS.md](RENA-CLAUDE-INSTRUCTIONS.md). I followed its steps to add, move and remove a photo, change a rent, throw away a draft and undo a published change. All of them worked, and the removed photo was still in the library.

### Adding a new photo

Attaching a photo in the chat will not work in a practical way. EmDash's upload tool wants the whole file as text, which is about 1.3 million characters for a 1 MB photo, and Claude's help pages say custom connections [cannot transfer files](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors).

The simplest way I found is a private page at `/add-photos`. Rena opens it on her phone, picks the home, picks or takes photos, types what each one shows and taps Save. The page then gives her a short message to paste to Claude, and Claude puts the photos on the home. The page also shrinks each photo and removes the hidden location a phone stores in it.

### What Rena's sign-in can and cannot do

| Action | Result in the test |
| --- | --- |
| Change, publish and undo her own homes | Allowed |
| Add photos | Allowed |
| Change or delete a home that belongs to someone else | Refused |
| Change or delete a library photo someone else added | Refused |
| Site settings, users, menus, categories, site structure, export | Refused |

Three limits you should know about:

- She could still create a home, take one off the site, or move one to the trash. EmDash has no setting that allows editing but blocks these. The instruction sheet tells Claude not to, and an administrator can bring a home back from the trash.
- She can delete photos she uploaded herself. The sheet tells Claude not to.
- "Get her yes before publishing" is a rule in the sheet, not a lock. See step 5 below for a second safeguard.

### Setting it up, once the site is online

1. In EmDash, invite Rena with the role **Author**. A higher role would let her into more than homes and photos.
2. Open each home in the editor and set **Ownership** to Rena. Without this she cannot change it.
3. In Rena's Claude account, add a custom connector with the address `https://<the site>/_emdash/api/mcp`. Claude's help pages say every plan allows this, and the free plan allows one.
4. Rena signs in and approves. The approval page lists only reading and changing content and photos. Its wording also mentions menus and taxonomies (categories), but her Author role refuses those.
5. If her Claude settings offer a choice for each tool, set publishing to "Always ask" and deleting to "Blocked". The help page describes these choices for business accounts; I could not confirm them for a personal one.
6. Paste the instruction sheet into a project in her account, with the real site address filled in.

### What I could not test

- The real Claude app connected to the site. It needs the site to be online.
- Attaching a photo in a real Claude chat.
- A real phone's camera. I tested with an imitation of an iPhone screen and ordinary JPEG photos. iPhone's own photo format (HEIC) should work on an iPhone, but it is not proven. A photo the phone cannot open gets a clear message.
- Rena's real sign-in on her phone. The test used the local copy's automatic sign-in.
- Whether photo uploads fit in Cloudflare's free computing limit.

## What works

- **One record per home.** The homepage card and the details page read the same record. A rent change showed on both.
- **Two homes loaded.** 5005 63rd St has 23 photos and 5011 63rd St has 24. The details pages keep their current web addresses, such as `/5005-63rd-st-details/`.
- **The phone version.** Swiping, photo arrows, See Details, Apply Now, the full-screen photo viewer, Text Us, Watch Video, Apply and Back were tested. Nothing runs off the side at 320 or 390 dots wide. Share This Home was built but not tested, because it needs a real phone.
- **One settings file.** Fonts, sizes, colors and spacing are in `astro-site/src/styles/settings.css`. The one exception is the screen width where the desktop layout starts (768), because CSS does not allow a named setting there.

### Editing as Rena

I made each edit by clicking through the editor on a computer, using a full administrator sign-in.

| Edit | Result | How it goes |
| --- | --- | --- |
| Change a rent | Works | Open Homes, open the home, type the number, click Publish changes, then confirm. |
| Change text | Works | Same steps. |
| Add a photo | Works | Click any photo, then Add Images. Several can be added at once. |
| Reorder photos | Works on a computer, **not on a phone** (Claude can do it from a phone) | Click any photo, then drag the small pictures. Number 1 is the main photo. |
| Undo | Works | Open Revisions, pick an earlier time, click Restore, then Publish changes. |

Changes save as a private draft first. Visitors see nothing until Publish changes is confirmed.

**Photo reordering was clumsy at first.** My first version listed photos as tall cards, one under another. Moving the last photo to the top took an 11-second drag and landed one place off. I replaced it with EmDash's own photo grid, where nearby moves take about a second.

Weak spots that remain:

- On a phone, dragging a photo scrolls the page instead. Rena would need a computer, or could ask Claude.
- The photo grid sits in a text box with buttons she does not need, and has a red button that removes the whole grid. Undo brings it back.
- A brand-new home starts with an empty photo box, so a grid has to be inserted first. I did not test that step.
- The editor's side menu has many items she will never use. An "Editor" sign-in may shorten it; I did not test that.

Now that Claude is the main way to edit, I would leave the editor as it is. If it proves too much as a backup, the simpler option is a custom photo box with only "add", "move left", "move right" and "make main photo" buttons. That would also work on a phone.

### Claude through the AI connection

I made the same five changes through EmDash's AI connection (its "MCP server"), and all five worked. Changes were drafts until published. A key limited to homes and photos was refused when it tried to change the site's structure, and a request with no key was refused. This was tested on the local copy with a test program. Connecting the Claude app itself needs the site to be online first.

## What doesn't work yet, or isn't proven

- **The free plan is still a risk, but a smaller one.** Cloudflare's free plan allows 10 milliseconds of computing each time the site builds a page. My rough measurement on this computer is 10 to 13, including the overhead of the test setup. See "How the site saves computing time" below for what lowers the risk. The editor and photo uploads always do live work, so they are the likeliest to hit the limit. If they do, the paid plan starts at $5 a month. Only an online test can settle it.
- **Photo storage asks for a card.** Cloudflare's storage (R2) is free up to 10 GB, but it asks for a payment card or PayPal at sign-up.
- **The homepage is not complete.** It has the top pictures and the home cards. It also has the short introduction from the live site. Contact, "Why a house", the comparison, video tours, questions and the final call to action are not built. The live top slider has 8 pictures and moves by itself; mine has the 4 pictures found in the repo and moves by swiping.
- **Only two homes are loaded.** The desktop layout is plain on purpose.
- **Videos did not play here.** The test network blocks YouTube. The window opens with the right video address.
- **Small differences from the live phone pages.** I compared both homes' pages with the live site side by side, and the layout matches. The live header has a menu button (left out, because the notes say you wanted it removed) and a slightly different lettering style. On the live details pages "Interested in this home?" and "Share This Home" print on top of each other in my test browser; the new pages do not have that problem.

## How the site saves computing time

- **Finished pages are saved.** Cloudflare keeps a copy of each finished page and hands it to visitors. Its documentation says a saved copy uses none of the computing limit. Resized photos are saved too.
- **Publishing replaces the saved copy.** I tested this on the finished build with a stand-in for Cloudflare's storage, because the real one only exists online. The second visit got the saved copy. A private draft left it alone. After publishing a new rent, the next visit to both the homepage and the details page showed the new rent.
- **There is a safety net.** If replacing a copy ever fails, it counts as old after an hour. The next visitor may still get the old copy once while a new one is made.
- **Each page does a little less work.** I trimmed how photo addresses are made, which saved a little under 10 percent. Most of the remaining work is EmDash and Astro themselves, so there is little more to trim.
- **Saved pages still count as visits.** The free plan allows 100,000 requests a day, and with saving turned on, pictures and style files count too.

## Facts that disagree

"Loaded" is what the new record holds now. Nothing here was settled by guessing: where a fact was missing, the field is empty.

| Home | Fact | What the pages say | Loaded |
| --- | --- | --- | --- |
| 5005 | Baths | Homepage and details heading say 4. The details fact box says 5. | 4 |
| 5005 | Extra-person fee | Live details page mentions a fee with no amount. The old repo site says $600. | Empty |
| 5011 | Extra-person fee | The live site shows none. The old repo site says $600. | Empty |
| Both | Available date | Live homepage says Aug 5, 2027. Details pages say August 2027. An older repo copy says Aug 15, 2027. | Aug 5, 2027 |
| 5005 | Rent | Live pages say $7,450. An old test copy says $8,000. | $7,450 |
| 5011 | Rent | Live pages say $8,400 for the home. Old ad pages say $1,300 per room. | $8,400 |
| 5005 | Status | Live says Available. The old repo site says Rented. | Available |
| 5011 | Status | Live says Available. An old ad page says only 3 rooms remain. | Available |
| 5011 | Type | Homepage says Full-Home Lease. Details page says 2400 SF House. | Full-Home Lease |
| 5005 | Features | Homepage lists 5. Details page lists 9, including hardwood floors and balconies. | The 9 |
| 5005 | BBQ | "Large backyard with BBQ" on one page, "Built in BBQ" on the other. | Built in BBQ |
| Both | Walk to SDSU | "Short walk" in one place, "10-minute walk" in another. | Both: "10-minute" beside the rent and on the card, "Short walk" in the description |
| Both | Parking | Home pages list 4 and 5 vehicles. The questions section says driveway parking may be billed monthly. | 4 and 5 vehicles |

Two photos on the live 5011 page have "bathroom" in their file names but appear to be the kitchen photos. I labeled them as kitchen.

## How to run it

You need [Node.js](https://nodejs.org) 22.16 or newer. It is free and needs no account.

1. Get the branch `claude/project-thread-jsy6be` and open a terminal in its `astro-site` folder.
2. Type `npm install` and wait for it to finish.
3. Type `npm run dev` and leave it running.
4. Open a second terminal in the same folder and type `npm run load-homes`. This is needed only the first time.
5. See the site at http://localhost:4321
6. Open the editor at http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin. This link signs you in by itself, and works only while testing on your own computer.

Changes you make there stay on your computer. To put both homes back to their starting facts, type `npm run load-homes -- --reset`.

## Questions for you

1. Does 5005 have 4 baths or 5?
2. What is the extra-person fee for each home, if any?
3. Is Aug 5, 2027 the right date for both homes?
4. Should "2400 SF" appear for 5011?
5. The details page shows photo 2 large and photo 1 small, as the live site does. For 5011 that makes a bathroom the big picture. Should photo 1 be the large one instead?
6. Do both Apply links open for you? They answered "not found" to my automated check, which may only mean the site blocks robots: [5005](https://renasrentals.tenantcloud.com/listing/596156) and [5011](https://renasrentals.tenantcloud.com/listing/610773).
7. 5011's photos mix an older kitchen with plain counters (photos 1, 17 and 18) and a newer one with marble-look counters (photos 21 and 22). The first photo shows the old one. Which is right today, and should the old ones come off?
8. For a private test online, may I use a Cloudflare account, and is it OK to put a card on file for photo storage? That test would also show whether the free plan is enough.

## Screenshots

- Rena's phone: [adding photos](stage-1-screenshots/phone-add-photos.jpg), [the message for Claude](stage-1-screenshots/phone-add-photos-done.jpg), [seeing a change before it is live](stage-1-screenshots/phone-see-change.jpg), [the approval page](stage-1-screenshots/claude-approval.jpg)
- Phone: [homepage](stage-1-screenshots/phone-homepage.jpg), [5005 details](stage-1-screenshots/phone-5005-details.jpg), [5011 details](stage-1-screenshots/phone-5011-details.jpg)
- Desktop: [homepage](stage-1-screenshots/desktop-homepage.jpg), [5005 details](stage-1-screenshots/desktop-5005-details.jpg), [5011 details](stage-1-screenshots/desktop-5011-details.jpg)
- Editor: [changing a rent](stage-1-screenshots/editor-rent-change.jpg), [photo grid](stage-1-screenshots/editor-photos.jpg), [moving a photo](stage-1-screenshots/editor-moving-a-photo.jpg), [undo](stage-1-screenshots/editor-undo.jpg)

## Sources

[EmDash on Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/emdash/), [saved pages](https://developers.cloudflare.com/workers/cache/), [Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/), [Cloudflare prices](https://developers.cloudflare.com/workers/platform/pricing/), [photo storage sign-up](https://developers.cloudflare.com/r2/get-started/), [photo storage prices](https://developers.cloudflare.com/r2/pricing/)
