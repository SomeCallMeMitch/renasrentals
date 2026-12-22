import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

// Finished pages are kept ready to serve, so most visits do not have to
// build the page again. Publishing a home in EmDash clears the saved copy.
const homePages = { maxAge: 3600, swr: 86400, tags: ["homes", "all"] };

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	routeRules: {
		"/": homePages,
		"/[slug]-details": homePages,
		"/another-home": homePages,
	},
	integrations: [
		react(), // the EmDash editor needs this
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			toolbar: "client",
		}),
	],
	devToolbar: { enabled: false },
});
