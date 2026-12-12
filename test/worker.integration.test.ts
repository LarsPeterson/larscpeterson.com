import {
	SELF,
	createExecutionContext,
	env,
	waitOnExecutionContext,
} from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

async function fetchViaWorker(url: string): Promise<Response> {
	const request = new Request(url);
	const ctx = createExecutionContext();
	// Vitest pool Request typings omit full IncomingRequestCfProperties.
	const response = await worker.fetch(
		request as Parameters<NonNullable<typeof worker.fetch>>[0],
		env as Env,
	);
	await waitOnExecutionContext(ctx);
	return response;
}

describe("Worker integration", () => {
	it("serves index.html on preview host without redirect", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/",
		);
		expect(response.status).toBe(200);
		expect(response.url).toBe("https://larscpeterson.lars-788.workers.dev/");
		const html = await response.text();
		expect(html).toContain("Lars Peterson");
		expect(html).toContain('src="posthog.js"');
	});

	it("serves static assets", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/styles.css",
		);
		expect(response.status).toBe(200);
		expect(response.headers.get("content-type")).toMatch(/text\/css/);
	});

	it("serves favicon assets without 404", async () => {
		const svg = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/favicon.svg",
		);
		expect(svg.status).toBe(200);
		expect(svg.headers.get("content-type")).toMatch(/image\/svg\+xml/);
		const svgBody = await svg.text();
		expect(svgBody).toContain('viewBox="0 0 32 32"');

		const ico = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/favicon.ico",
		);
		expect(ico.status).toBe(200);
		expect(ico.headers.get("content-type")).toMatch(/image\/vnd\.microsoft\.icon|image\/x-icon/);
	});

	it("serves Open Graph image without 404", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/og-image.png",
		);
		expect(response.status).toBe(200);
		expect(response.headers.get("content-type")).toMatch(/image\/png/);
		const bytes = await response.arrayBuffer();
		expect(bytes.byteLength).toBeGreaterThan(1000);
	});

	it("includes social and Open Graph metadata in index.html", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/",
		);
		const html = await response.text();
		expect(html).toContain('rel="canonical" href="https://larscpeterson.com/"');
		expect(html).toContain('property="og:image" content="https://larscpeterson.com/og-image.png"');
		expect(html).toContain('property="og:image:width" content="1200"');
		expect(html).toContain('property="og:image:height" content="630"');
		expect(html).toContain('name="twitter:card" content="summary_large_image"');
		expect(html).not.toMatch(/\bstyle\s*=/);
		expect(html).not.toMatch(/<script(?![^>]*\ssrc=)/);
	});

	it("returns 301 for www production host", async () => {
		const response = await fetchViaWorker(
			"https://www.larscpeterson.com/path?q=1",
		);
		expect(response.status).toBe(301);
		expect(response.headers.get("location")).toBe(
			"https://larscpeterson.com/path?q=1",
		);
	});

	it("returns 301 for http production host", async () => {
		const response = await fetchViaWorker("http://larscpeterson.com/foo");
		expect(response.status).toBe(301);
		expect(response.headers.get("location")).toBe(
			"https://larscpeterson.com/foo",
		);
	});

	it("applies security headers to HTML responses", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/",
		);
		expect(response.headers.get("Content-Security-Policy")).toContain(
			"default-src 'self'",
		);
		expect(response.headers.get("X-Frame-Options")).toBe("DENY");
	});
});