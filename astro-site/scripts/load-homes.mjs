// Puts the starting homes and their photos into EmDash.
// Usage: start the site (npm run dev), then in a second window: npm run load-homes
// A home that is already in EmDash is left alone, so Rena's edits are never
// overwritten. Add --reset to put the homes in scripts/homes.json back to
// their starting facts and photos.
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { EmDashClient } from "emdash/client";

const repo = resolve(fileURLToPath(import.meta.url), "../../..");
const baseUrl = process.env.SITE_URL ?? "http://localhost:4321";
const token = process.env.EMDASH_TOKEN;
const reset = process.argv.includes("--reset");

// On this computer the site signs the script in by itself. Anywhere else it
// needs an access token made in the EmDash admin.
const client = new EmDashClient(token ? { baseUrl, token } : { baseUrl, devBypass: true });

// The first run on a new computer also has to create the empty database.
if (!token) {
	const setup = await fetch(new URL("/_emdash/api/setup/dev-bypass", baseUrl)).catch(() => null);
	if (!setup?.ok) {
		console.error(`Could not set up the editor at ${baseUrl}. Is "npm run dev" running?`);
		process.exit(1);
	}
}

const homes = JSON.parse(await readFile(new URL("./homes.json", import.meta.url), "utf8"));
const { items } = await client.list("homes", { limit: 100 });

for (const { slug, data, photos } of homes) {
	const existing = items.find((item) => item.slug === slug);
	if (existing && !reset) {
		console.log(`${data.address}: already loaded, left alone`);
		continue;
	}
	const images = [];
	for (const { file, caption } of photos) {
		const bytes = await readFile(resolve(repo, file));
		const media = await client.mediaUpload(bytes, basename(file), {
			alt: caption,
			contentType: "image/jpeg",
		});
		images.push({
			_type: "image",
			_key: media.id,
			asset: {
				_type: "reference",
				_ref: media.id,
				url: `/_emdash/api/media/file/${media.storageKey}`,
			},
			alt: caption,
			width: media.width,
			height: media.height,
		});
	}
	const gallery = { _type: "gallery", _key: "photos", columns: 3, images };
	const full = { ...data, photos: [gallery] };
	const saved = existing
		? await client.update("homes", existing.id, { data: full, overrideLock: true })
		: await client.create("homes", { slug, data: full });
	await client.publish("homes", saved.id, { overrideLock: true });
	console.log(`${data.address}: loaded with ${images.length} photos`);
}
