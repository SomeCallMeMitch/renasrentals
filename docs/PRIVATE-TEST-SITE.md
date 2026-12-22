# The private test site

December 22, 2026. Branch `claude/private-test-site`, made from `claude/project-thread-jsy6be`. Not on `main`. The live WordPress site was not touched.

The new site is online in Mitch's Cloudflare account, behind a lock. The web address, ids and password are kept out of this public repository; ask Mitch.

## How it fits together

| Part | What it is |
| --- | --- |
| `renas-rentals-preview` | The lock, a small Worker in `preview-lock/`. The only part with a public address. |
| `renas-rentals` | The site itself, from `astro-site/`. It has no address of its own and answers only through the lock. |
| `renas-rentals` database, `renas-rentals-photos` storage, `renas-rentals-session` | Facts, photos and sign-ins |

The lock is separate because Cloudflare hands out saved pages without running the site's own code. A lock inside the site would be skipped. For the same reason, never turn on `workersDev` or `previewUrls`, or add a domain to `renas-rentals`, while the site is meant to be private.

## The lock's settings

They live in Cloudflare: Workers & Pages, `renas-rentals-preview`, Settings, Variables and Secrets.

| Name | What it does |
| --- | --- |
| `PREVIEW_PASSWORD` | Secret. Without it, or with fewer than 12 characters, the site is shut to everyone. Changing it signs everyone out. |
| `AI_DOOR` | `open` lets an AI app reach `/_emdash/api/mcp` and its sign-in addresses. EmDash's own key then protects them. Add it only after the administrator account exists, because until then whoever opens setup becomes the administrator. |
| `TEST_KEY` | Public half of a throwaway key for automatic tests. Normally absent. |

After any change here, wait a minute before opening the site. Cloudflare swaps the lock over gradually, and for about 45 seconds on December 22 some of its machines still ran the old lock, which had no password. They refused the style file and two pictures, so the homepage looked broken until it was reloaded.

`node preview-lock/test.mjs` checks the lock. Changes to `preview-lock/` are not put online automatically; the site is.

## Putting a change online

A push to `claude/private-test-site` that changes `astro-site/` makes Cloudflare build the site and put it online. No other branch does.

## What was tested online

- Signed out, every address answered "private": pages, a photo, the setup page, the AI address.
- Homepage and both details pages at 500 and 1300 dots wide, with photos, and the photo viewer.
- Saved pages: a second visit was answered from the saved copy in about 10 ms, without running the site.
- The setup page opens. Setup keeps the homes already loaded (tested on a local copy).

## Computing time

Cloudflare's free plan allows 10 ms for each request. In Cloudflare's own log, pages took 41 to 129 ms, a photo 23 ms and the setup page 49 to 88 ms, all measured on a site that had just started or had few visits. Nothing was refused. Cloudflare says it tolerates going over now and then and stops a site that does so consistently, so this is still open. The sign of trouble is "Error 1102".

## Still to test, after the administrator signs in

Rent change, photo move, photo upload, undo, `/add-photos`, `/see-change`, a publish replacing the saved page, and an AI app connecting.
