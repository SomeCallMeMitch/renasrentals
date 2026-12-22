// When Rena connects Claude, EmDash asks her to approve a list of permissions.
// By default the list has everything, up to "Full administrative access". This
// cuts the offer down to homes and photos. Her "Author" role in EmDash is what
// enforces the limit; this keeps the approval screen short and clear.
import { defineMiddleware } from "astro:middleware";

const OFFERED = ["content:read", "content:write", "media:read", "media:write"];

export const onRequest = defineMiddleware(async (context, next) => {
	const response = await next();
	if (!context.url.pathname.startsWith("/.well-known/oauth-") || !response.ok) return response;
	const details = (await response.json()) as Record<string, unknown>;
	if (Array.isArray(details.scopes_supported)) details.scopes_supported = OFFERED;
	const headers = new Headers(response.headers);
	headers.delete("content-length");
	return new Response(JSON.stringify(details), { status: response.status, headers });
});
