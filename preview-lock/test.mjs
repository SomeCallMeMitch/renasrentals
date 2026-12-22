// Checks the lock on this computer. Usage: node preview-lock/test.mjs
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import lock from "./worker.js";

const HOST = "https://preview.example";
const PASSWORD = "correct horse battery";
let seen;
const SITE = { fetch: async (r) => ((seen = r), new Response("SITE", { headers: { "Content-Type": "text/html", "Cache-Control": "public, max-age=60" } })) };
const TRIES = { limit: async () => ({ success: true }) };
const go = (path, env, init) => lock.fetch(new Request(HOST + path, init), { SITE, TRIES, ...env });
const post = (password, path = "/__unlock?to=%2F_emdash%2Fadmin") => [path, { method: "POST", body: new URLSearchParams({ password }), redirect: "manual" }];
const shut = async (response, why) => {
	assert.ok([401, 429].includes(response.status), why);
	assert.ok(!(await response.text()).includes("SITE"), why);
	assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
};

const everywhere = ["/", "/5005-63rd-st-details/", "/_emdash/admin/setup", "/_emdash/api/setup", "/_emdash/api/setup/admin", "/_emdash/api/mcp", "/.well-known/oauth-protected-resource", "/_astro/x.js", "/__unlock"];
for (const env of [{}, { PREVIEW_PASSWORD: "short" }, { PREVIEW_PASSWORD: PASSWORD }])
	for (const path of everywhere) await shut(await go(path, env), `${path} ${JSON.stringify(env)}`);
await shut(await go(...((p) => [p[0], {}, p[1]])(post(""))), "empty password, none set");
await shut(await go(...((p) => [p[0], { PREVIEW_PASSWORD: "short" }, p[1]])(post("short"))), "short password");
await shut(await go(...((p) => [p[0], { PREVIEW_PASSWORD: PASSWORD }, p[1]])(post("wrong"))), "wrong password");
await shut(await go(...((p) => [p[0], { PREVIEW_PASSWORD: PASSWORD, TRIES: { limit: async () => ({ success: false }) } }, p[1]])(post(PASSWORD))), "too many tries");

const [path, init] = post(PASSWORD);
const opened = await go(path, { PREVIEW_PASSWORD: PASSWORD }, init);
assert.equal(opened.status, 303);
assert.equal(opened.headers.get("Location"), "/_emdash/admin");
const cookie = opened.headers.get("Set-Cookie").split(";")[0];
const inside = await go("/", { PREVIEW_PASSWORD: PASSWORD }, { headers: { Cookie: `a=1; ${cookie}` } });
assert.equal(await inside.text(), "SITE");
assert.equal(inside.headers.get("Cache-Control"), "private, no-store");
assert.equal(seen.headers.get("Cookie"), "a=1");
await shut(await go("/", { PREVIEW_PASSWORD: `${PASSWORD}!` }, { headers: { Cookie: cookie } }), "password was changed");
const [k, ends, s] = cookie.split(".");
await shut(await go("/", { PREVIEW_PASSWORD: PASSWORD }, { headers: { Cookie: `${k}.${Number(ends) + 1}.${s}` } }), "altered pass");

for (const to of ["https://evil.example/", "//evil.example", "/\\evil.example", "/__unlock"]) {
	const r = await go(...((p) => [p[0], { PREVIEW_PASSWORD: PASSWORD }, p[1]])(post(PASSWORD, `/__unlock?to=${encodeURIComponent(to)}`)));
	assert.equal(r.headers.get("Location"), "/", to);
}

const ai = { PREVIEW_PASSWORD: PASSWORD, AI_DOOR: "open" };
for (const p of ["/_emdash/api/mcp", "/.well-known/oauth-protected-resource", "/_emdash/api/oauth/token"]) assert.equal((await go(p, ai)).status, 200, p);
for (const p of ["/", "/_emdash/admin/setup", "/_emdash/api/setup/admin", "/_emdash/oauth/authorize", "/_emdash/api/mcp/../setup", "/_emdash/api/content/homes"]) await shut(await go(p, ai), p);

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const TEST_KEY = publicKey.export({ format: "jwk" }).x;
const pass = (until) => `__Host-preview=test.${until}.${sign(null, Buffer.from(`test.${until}`), privateKey).toString("base64url")}`;
assert.equal((await go("/", { TEST_KEY }, { headers: { Cookie: pass(Date.now() + 60000) } })).status, 200);
const door = (value) => `/__unlock?to=%2F5005&test=${value.replace("__Host-preview=", "")}`;
const good = await go(door(pass(Date.now() + 60000)), { TEST_KEY });
assert.equal(good.status, 303);
assert.equal(good.headers.get("Location"), "/5005");
await shut(await go(door(pass(Date.now() - 1)), { TEST_KEY }), "test link ended");
await shut(await go(door(pass(Date.now() + 60000)), {}), "test link, key removed");
await shut(await go(door(cookie), { TEST_KEY, PREVIEW_PASSWORD: PASSWORD }), "visitor pass is not a test link");
await shut(await go("/", { TEST_KEY }, { headers: { Cookie: pass(Date.now() - 1) } }), "test pass ended");
await shut(await go("/", {}, { headers: { Cookie: pass(Date.now() + 60000) } }), "test key removed");
console.log("The lock passed every check.");
