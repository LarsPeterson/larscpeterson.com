const PRODUCTION_HOSTS = new Set(["larscpeterson.com", "www.larscpeterson.com"]);

export function isLocalDevelopmentHost(hostname: string): boolean {
	const host = hostname.toLowerCase();
	return (
		host === "localhost" ||
		host === "127.0.0.1" ||
		host.endsWith(".localhost") ||
		host.endsWith(".local")
	);
}

/**
 * Returns a canonical HTTPS apex URL when the request should be redirected, or null.
 * Redirects apply only to larscpeterson.com / www.larscpeterson.com (not workers.dev or local dev).
 */
export function getProductionRedirectUrl(requestUrl: URL): URL | null {
	const host = requestUrl.hostname.toLowerCase();

	if (isLocalDevelopmentHost(host)) {
		return null;
	}

	if (!PRODUCTION_HOSTS.has(host)) {
		return null;
	}

	const needsHttps = requestUrl.protocol === "http:";
	const needsApex = host === "www.larscpeterson.com";

	if (!needsHttps && !needsApex) {
		return null;
	}

	const target = new URL(requestUrl.href);
	target.protocol = "https:";
	target.hostname = "larscpeterson.com";
	return target;
}