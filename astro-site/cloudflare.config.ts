import { bindings, defineConfig, exports, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "renas-rentals",
		compatibilityDate: "2026-02-24",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "./src/worker.ts",
		// Private test site: no public address of its own. The lock in
		// ../preview-lock is the only way in. Cloudflare hands out saved pages
		// without running this Worker, so a lock in here would be skipped.
		workersDev: false,
		previewUrls: false,
		// Keep Cloudflare's own log of errors and computing time, without the
		// part of an address that can hold a private link's key.
		observability: { enabled: true, redactQueryString: true },
		// Site imports and exports need Workers Paid; Free's 10 ms CPU limit is unsuitable for media hashing.
		// For larger transfers, optionally set a higher CPU limit and redeploy after changing the plan or setting.
		// limits: {
		// 	cpuMs: 300000,
		// },
		triggers: [
			triggers.scheduled({
				schedule: "* * * * *",
			}),
		],
		env: {
			DB: bindings.d1({
				name: "renas-rentals",
				// The real ids are set in Cloudflare's build settings, not in this public repository.
				id: process.env.RENAS_D1_ID || undefined,
			}),
			SESSION: bindings.kv({
				id: process.env.RENAS_KV_ID || undefined,
			}),
			MEDIA: bindings.r2({
				name: "renas-rentals-photos",
			}),
			EMDASH_ROOMS: bindings.durableObject({
				worker: "renas-rentals",
				exportName: "EmDashRoom",
			}),
			// Sandboxed plugins require Worker Loader, available on Workers paid plans. Uncomment to enable:
			// LOADER: bindings.workerLoader(),
		},
		exports: {
			EmDashRoom: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
