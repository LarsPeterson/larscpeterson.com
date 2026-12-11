export const CONTENT_SECURITY_POLICY = [
	"default-src 'self'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'none'",
	"object-src 'none'",
	"script-src 'self' https://us-assets.i.posthog.com",
	"style-src 'self' https://fonts.googleapis.com",
	"font-src 'self' https://fonts.gstatic.com data:",
	"img-src 'self' data:",
	"connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com",
].join("; ");

export const PERMISSIONS_POLICY =
	"accelerometer=(), autoplay=(), camera=(), cross-origin-isolated=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), usb=(), web-share=()";

export function applySecurityHeaders(response: Response): Response {
	const headers = new Headers(response.headers);

	headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);
	headers.set(
		"Strict-Transport-Security",
		"max-age=31536000; includeSubDomains; preload",
	);
	headers.set("X-Frame-Options", "DENY");
	headers.set("X-Content-Type-Options", "nosniff");
	headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	headers.set("Permissions-Policy", PERMISSIONS_POLICY);

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}