# Rena's Rentals: Astro site

Astro site for Cloudflare Workers with EmDash as the editor. Read `../docs/STAGE-1-REPORT.md` and `../docs/STAGE-2-REPORT.md` first, then `../AGENTS.md`.

## Commands

- `npm run dev`: site at http://localhost:4321, editor at http://localhost:4321/_emdash/admin
- `npm run load-homes`: loads the homes in `scripts/homes.json` (`-- --reset` puts them back to the starting facts)
- `npm run typecheck`, `npm run build`, `npm run preview`

## Where things are

- `seed/seed.json`: the fields of a home. Applied only to an empty database. `status` is a reserved name in EmDash, so the field is `availability`.
- `src/lib/homes.ts`: turns one record into what the pages show. The card and the details page both use it.
- `src/styles/settings.css`: every font, size, color and gap. The first list is for phones; the second gives the same names their desktop values. Do not write one anywhere else. Exceptions: the 768px and 980px screen-width switches, because CSS cannot read a variable there, and layout proportions.
- `src/components/HomeCard.astro`, `src/pages/[slug]-details.astro`: card and details page. Slugs keep the live addresses, such as `/5005-63rd-st-details/`.
- `src/lib/words.ts`: wording about all the homes (questions, "More room"). `src/lib/site.ts`: phone, email, apply link.
- `src/components/VideoWindow.astro`: any link with `data-video` plays in it.
- `src/pages/another-home.astro`: the "Another home" box on desktop details pages, fetched separately to keep the details page light.
- `.wide-only` and `.phone-only` (`src/styles/base.css`) pick what shows on each screen.
- `src/pages/add-photos.astro`, `src/lib/add-photos.ts`: the private page where Rena adds photos to the library from her phone.
- `src/pages/see-change/[slug].astro`: the private link that shows an unpublished change on the home's page.
- `src/middleware.ts`: offers a connecting Claude only the content and media permissions.
- `../docs/RENA-CLAUDE-INSTRUCTIONS.md`: what Rena's Claude is told. Update it when a field, address or step in it changes.

## Rules

- The phone header, home cards and details page keep their approved layout. After a style change, compare phone screenshots before and after.
- A second EmDash lookup adds about 5 ms of computing to a page. Avoid one where the free plan's 10 ms matters.
- Do not deploy, and do not add anything that needs a paid plan or a new account, without Mitch's approval.
- Photos are one gallery block in the `photos` field, in display order. A list of photo cards (repeater) was tried and was too clumsy to reorder.
- Every photo needs a plain, specific label that no other photo of that home has (`caption` in `scripts/homes.json`, `alt` in the gallery). Look at the photo; do not go by its file name.
- Rena's main way to edit is chatting with Claude, with the EmDash role Author. The editor is the backup.
- Keep photos out of `seed/seed.json`: seed files are built into the Worker.
- Pages must stay server-rendered so that a published change shows without a rebuild.
- Check the EmDash docs (`.mcp.json`, https://docs.emdashcms.com) instead of relying on memory. General EmDash guides are in `.agents/skills/`.
