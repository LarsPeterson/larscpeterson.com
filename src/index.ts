import { getProductionRedirectUrl } from "./redirect";
import { applySecurityHeaders } from "./security-headers";

export interface Env {
	ASSETS: Fetcher;
}

const PRODUCTION_INDEXABLE_HOST = "larscpeterson.com";

function applyPreviewRobotsTag(response: Response, hostname: string): Response {
	if (hostname.toLowerCase() === PRODUCTION_INDEXABLE_HOST) {
		return response;
	}

	const headers = new Headers(response.headers);
	headers.set("X-Robots-Tag", "noindex, nofollow");
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		const redirectTarget = getProductionRedirectUrl(url);
		if (redirectTarget) {
			return Response.redirect(redirectTarget.toString(), 301);
		}

		const assetResponse = await env.ASSETS.fetch(request);
		const secured = applySecurityHeaders(assetResponse);
		return applyPreviewRobotsTag(secured, url.hostname);
	},
} satisfies ExportedHandler<Env>;