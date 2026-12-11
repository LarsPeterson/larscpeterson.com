import { describe, expect, it } from "vitest";
import { getProductionRedirectUrl, isLocalDevelopmentHost } from "../src/redirect";

describe("isLocalDevelopmentHost", () => {
	it("treats localhost and loopback as local", () => {
		expect(isLocalDevelopmentHost("localhost")).toBe(true);
		expect(isLocalDevelopmentHost("127.0.0.1")).toBe(true);
		expect(isLocalDevelopmentHost("foo.localhost")).toBe(true);
	});
});

describe("getProductionRedirectUrl", () => {
	it("redirects www to https apex preserving path and query", () => {
		const input = new URL(
			"https://www.larscpeterson.com/projects/foo?bar=1",
		);
		const target = getProductionRedirectUrl(input);
		expect(target?.href).toBe("https://larscpeterson.com/projects/foo?bar=1");
	});

	it("redirects http apex to https apex", () => {
		const input = new URL("http://larscpeterson.com/about");
		const target = getProductionRedirectUrl(input);
		expect(target?.href).toBe("https://larscpeterson.com/about");
	});

	it("collapses http www to https apex in one step", () => {
		const input = new URL("http://www.larscpeterson.com/x?y=z");
		const target = getProductionRedirectUrl(input);
		expect(target?.href).toBe("https://larscpeterson.com/x?y=z");
	});

	it("does not redirect canonical https apex", () => {
		const input = new URL("https://larscpeterson.com/");
		expect(getProductionRedirectUrl(input)).toBeNull();
	});

	it("does not redirect workers.dev preview host", () => {
		const input = new URL(
			"https://larscpeterson.lars-788.workers.dev/index.html",
		);
		expect(getProductionRedirectUrl(input)).toBeNull();
	});

	it("does not redirect localhost", () => {
		expect(
			getProductionRedirectUrl(new URL("http://localhost:8787/")),
		).toBeNull();
		expect(
			getProductionRedirectUrl(new URL("http://127.0.0.1:8787/")),
		).toBeNull();
	});
});