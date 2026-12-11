import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("posthog.js production gating", () => {
	it("only initializes on larscpeterson.com", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/posthog.js",
		);
		expect(response.status).toBe(200);
		const posthogSource = await response.text();
		expect(posthogSource).toMatch(
			/window\.location\.hostname\s*!==\s*["']larscpeterson\.com["']/,
		);
		expect(posthogSource).toContain(
			"phc_vFf3ueYYQmvKbJhjQabgqbULftd7gKSSx8GFcYv3hJm2",
		);
		expect(posthogSource).toContain("https://us.i.posthog.com");
	});

	it("returns before loading PostHog when hostname check fails", async () => {
		const response = await SELF.fetch(
			"https://larscpeterson.lars-788.workers.dev/posthog.js",
		);
		const posthogSource = await response.text();
		const gateIndex = posthogSource.indexOf("larscpeterson.com");
		const returnIndex = posthogSource.indexOf("return", gateIndex);
		const arrayIndex = posthogSource.indexOf("array.js");
		expect(returnIndex).toBeGreaterThan(-1);
		expect(returnIndex).toBeLessThan(arrayIndex);
	});
});