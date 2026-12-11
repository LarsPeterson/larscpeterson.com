import { describe, expect, it } from "vitest";
import {
	CONTENT_SECURITY_POLICY,
	applySecurityHeaders,
} from "../src/security-headers";

describe("applySecurityHeaders", () => {
	it("sets required security headers", () => {
		const response = applySecurityHeaders(new Response("ok"));
		expect(response.headers.get("Content-Security-Policy")).toBe(
			CONTENT_SECURITY_POLICY,
		);
		expect(response.headers.get("Strict-Transport-Security")).toBe(
			"max-age=31536000; includeSubDomains; preload",
		);
		expect(response.headers.get("X-Frame-Options")).toBe("DENY");
		expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
		expect(response.headers.get("Referrer-Policy")).toBe(
			"strict-origin-when-cross-origin",
		);
		expect(response.headers.get("Permissions-Policy")).toContain(
			"geolocation=()",
		);
		expect(response.headers.get("Permissions-Policy")).not.toContain(
			"web-share",
		);
	});

	it("CSP allows PostHog and Google Fonts without unsafe-inline scripts", () => {
		expect(CONTENT_SECURITY_POLICY).toContain(
			"https://us-assets.i.posthog.com",
		);
		expect(CONTENT_SECURITY_POLICY).toContain("https://us.i.posthog.com");
		expect(CONTENT_SECURITY_POLICY).toContain("https://fonts.googleapis.com");
		expect(CONTENT_SECURITY_POLICY).toContain("https://fonts.gstatic.com");
		expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'none'");
		expect(CONTENT_SECURITY_POLICY).not.toContain("script-src 'unsafe-inline'");
	});
});