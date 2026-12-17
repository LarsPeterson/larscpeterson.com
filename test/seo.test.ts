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
	const response = await worker.fetch(
		request as Parameters<NonNullable<typeof worker.fetch>>[0],
		env as Env,
	);
	await waitOnExecutionContext(ctx);
	return response;
}

describe("SEO and Search Console hygiene", () => {
	it("serves sitemap.xml with application/xml containing the canonical URL", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/sitemap.xml",
		);
		expect(response.status).toBe(200);
		const contentType = response.headers.get("content-type") ?? "";
		expect(
			contentType.includes("application/xml") || contentType.includes("text/xml"),
		).toBe(true);
		const body = await response.text();
		expect(body).toContain("https://larscpeterson.com/");
	});

	it("serves robots.txt with required directives", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/robots.txt",
		);
		expect(response.status).toBe(200);
		expect(response.headers.get("content-type")).toMatch(/text\/plain/);
		const body = await response.text();
		expect(body).toContain("User-agent: *");
		expect(body).toContain("Allow: /");
		expect(body).toContain("Sitemap: https://larscpeterson.com/sitemap.xml");
	});

	it("includes canonical link and meta description on the homepage", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/",
		);
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain(
			'<link rel="canonical" href="https://larscpeterson.com/">',
		);
		expect(html).toContain(
			'<meta name="description" content="Lars Peterson — Software Engineer focused on Agentic AI, cloud-native web development, APIs, cybersecurity, and microservices.">',
		);
	});

	it("sets X-Robots-Tag on preview hosts but not on production apex", async () => {
		const preview = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/",
		);
		expect(preview.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

		const production = await fetchViaWorker("https://larscpeterson.com/");
		expect(production.status).toBe(200);
		expect(production.headers.get("X-Robots-Tag")).toBeNull();
	});
});