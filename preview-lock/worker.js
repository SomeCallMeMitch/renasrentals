// The lock in front of the private test site.
//
// This small Worker is the only one with a public web address. The real site
// (Worker "renas-rentals") has no address of its own and can be reached only
// through here. That matters because Cloudflare hands out saved pages without
// running the site's own code, so a lock inside the site would be skipped.
//
// Settings, all kept in Cloudflare and never in this public repository:
//   PREVIEW_PASSWORD  secret. No password, or fewer than 12 characters: shut.
//   AI_DOOR           "open" lets AI apps reach EmDash's connection addresses,
//                     which ask for EmDash's own key. Leave it out until the
//                     administrator account exists.
//   TEST_KEY          public half of a throwaway key for automatic tests.
//                     Remove it when testing is done.

const COOKIE = "__Host-preview";
const UNLOCK = "/__unlock";
const DAYS = 30;
const text = new TextEncoder();

const AI_PATHS = new Set([
	"/_emdash/api/mcp",
	"/_emdash/api/oauth/register",
	"/_emdash/api/oauth/token",
	"/_emdash/api/oauth/token/refresh",
	"/_emdash/api/oauth/token/revoke",
]);

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (url.protocol === "http:") {
			url.protocol = "https:";
			return Response.redirect(url.href, 301);
		}
		if (url.pathname === UNLOCK && request.method === "POST") return unlock(request, env, url);
		if (url.pathname === UNLOCK && url.searchParams.has("test")) return testDoor(url, env);
		if (aiDoor(url, env) || (await unlocked(readCookie(request), env))) return visitSite(request, env);
		return lockPage(url, env, 401);
	},
};

const ready = (env) => typeof env.PREVIEW_PASSWORD === "string" && env.PREVIEW_PASSWORD.length >= 12;

const aiDoor = (url, env) =>
	env.AI_DOOR === "open" && (AI_PATHS.has(url.pathname) || url.pathname.startsWith("/.well-known/oauth-"));

async function sign(secret, message) {
	const key = await crypto.subtle.importKey("raw", text.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	return new Uint8Array(await crypto.subtle.sign("HMAC", key, text.encode(message)));
}

function same(a, b) {
	if (a.length !== b.length) return false;
	let difference = 0;
	for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
	return difference === 0;
}

const toText = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

function toBytes(value) {
	try {
		return Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
	} catch {
		return new Uint8Array();
	}
}

function readCookie(request) {
	for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
		const [name, ...value] = part.trim().split("=");
		if (name === COOKIE) return value.join("=");
	}
	return "";
}

// A pass looks like "visitor.<when it ends>.<signature>".
async function unlocked(pass, env) {
	const [kind, ends, signature] = pass.split(".");
	if (!signature || !(Number(ends) > Date.now())) return false;
	if (kind === "visitor" && ready(env)) {
		return same(toBytes(signature), await sign(env.PREVIEW_PASSWORD, `visitor.${ends}`));
	}
	if (kind === "test" && env.TEST_KEY) {
		const key = await crypto.subtle.importKey("raw", toBytes(env.TEST_KEY), { name: "Ed25519" }, false, ["verify"]);
		return crypto.subtle.verify("Ed25519", key, toBytes(signature), text.encode(`test.${ends}`));
	}
	return false;
}

const passCookie = (pass, seconds) => `${COOKIE}=${pass}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;

// A signed test pass, which ends by itself, opens the site in a test browser.
async function testDoor(url, env) {
	const pass = url.searchParams.get("test") ?? "";
	if (!pass.startsWith("test.") || !(await unlocked(pass, env))) return lockPage(url, env, 401);
	return new Response(null, {
		status: 303,
		headers: { Location: backTo(url), "Set-Cookie": passCookie(pass, 60 * 60), "Cache-Control": "no-store" },
	});
}

async function unlock(request, env, url) {
	if (!ready(env)) return lockPage(url, env, 401);
	// Fail shut: with no working counter, nobody can guess endlessly.
	const visitor = request.headers.get("CF-Connecting-IP") ?? "unknown";
	const { success } = await env.TRIES.limit({ key: visitor });
	if (!success) return lockPage(url, env, 429, "Too many tries. Wait a minute, then try again.");
	const form = await request.formData().catch(() => null);
	const typed = String(form?.get("password") ?? "");
	const [a, b] = await Promise.all([sign("compare", typed), sign("compare", env.PREVIEW_PASSWORD)]);
	if (!same(a, b)) return lockPage(url, env, 401, "That password did not match.");

	const ends = Date.now() + DAYS * 24 * 60 * 60 * 1000;
	const pass = `visitor.${ends}.${toText(await sign(env.PREVIEW_PASSWORD, `visitor.${ends}`))}`;
	return new Response(null, {
		status: 303,
		headers: {
			Location: backTo(url),
			"Set-Cookie": passCookie(pass, DAYS * 24 * 60 * 60),
			"Cache-Control": "no-store",
		},
	});
}

// Only ever go back to a page on this same site.
function backTo(url) {
	const wanted = url.pathname === UNLOCK ? (url.searchParams.get("to") ?? "/") : url.pathname + url.search;
	try {
		const target = new URL(wanted, url.origin);
		if (target.origin === url.origin && target.pathname !== UNLOCK) return target.pathname + target.search;
	} catch {}
	return "/";
}

async function visitSite(request, env) {
	if (!env.SITE) return new Response("The site is not connected yet.", { status: 503, headers: { "X-Robots-Tag": "noindex" } });
	const headers = new Headers(request.headers);
	const cookies = (headers.get("Cookie") ?? "").split(";").map((c) => c.trim()).filter((c) => c && !c.startsWith(`${COOKIE}=`));
	if (cookies.length > 0) headers.set("Cookie", cookies.join("; "));
	else headers.delete("Cookie");

	const response = await env.SITE.fetch(new Request(request, { headers }));
	if (response.webSocket) return response; // the editor's live connection
	const answer = new Response(response.body, response);
	answer.headers.set("X-Robots-Tag", "noindex, nofollow");
	// Nothing between here and the visitor may keep a copy to show someone else.
	const keep = answer.headers.get("Cache-Control") ?? "";
	if (!keep || /public|s-maxage/.test(keep)) {
		const page = (answer.headers.get("Content-Type") ?? "").startsWith("text/html");
		answer.headers.set("Cache-Control", page ? "private, no-store" : "private, max-age=3600");
	}
	answer.headers.delete("CDN-Cache-Control");
	answer.headers.delete("Cloudflare-CDN-Cache-Control");
	return answer;
}

const escape = (value) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function lockPage(url, env, status, problem = "") {
	const body = ready(env)
		? `<form method="post" action="${escape(`${UNLOCK}?to=${encodeURIComponent(backTo(url))}`)}">
<label for="password">Password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
<button>Open the site</button>
${problem ? `<p role="alert">${escape(problem)}</p>` : ""}</form>`
		: "<p>This site is closed for now.</p>";
	return new Response(
		`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Private site</title>
<style>body{font:18px/1.4 system-ui,sans-serif;max-width:20rem;margin:15vh auto;padding:0 1rem}h1{font-size:1.4rem;margin:0 0 .75rem}form{display:grid;gap:.5rem}input,button{font:inherit;min-height:44px;padding:0 .75rem;border:1px solid #888;border-radius:6px}button{background:#174a5c;color:#fff;border:0}p{margin:.25rem 0}</style>
<h1>This site is private</h1>${body}</html>`,
		{
			status,
			headers: {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "no-store",
				"X-Robots-Tag": "noindex, nofollow",
				"Referrer-Policy": "same-origin",
				"Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
			},
		},
	);
}
