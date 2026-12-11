import { getProductionRedirectUrl } from "./redirect";
import { applySecurityHeaders } from "./security-headers";

export interface Env {
	ASSETS: Fetcher;
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		const redirectTarget = getProductionRedirectUrl(url);
		if (redirectTarget) {
			return Response.redirect(redirectTarget.toString(), 301);
		}

		const assetResponse = await env.ASSETS.fetch(request);
		return applySecurityHeaders(assetResponse);
	},
} satisfies ExportedHandler<Env>;