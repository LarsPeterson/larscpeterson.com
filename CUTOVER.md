# larscpeterson.com — GitHub Pages to Cloudflare Workers cutover

Preview deploy (no custom domain attached yet):

```bash
npm ci
npx wrangler deploy
```

The Worker is available at `https://larscpeterson.lars-788.workers.dev` while `workers_dev: true` and no routes are configured.

## Pre-cutover checklist

1. Deploy from this branch and verify the preview URL (content, security headers, no PostHog on preview).
2. Confirm PostHog events only on `https://larscpeterson.com` after cutover (not on `*.workers.dev`).
3. Back up current GitHub Pages DNS settings.

## Cutover steps (when ready — do not run until Lars approves)

1. **Add Worker routes** in `wrangler.jsonc` (or Cloudflare dashboard), for example:
   - `larscpeterson.com/*`
   - `www.larscpeterson.com/*` (Worker returns 301 to apex; route still needed to hit the Worker)
2. Deploy: `npx wrangler deploy`
3. **DNS** (zone `larscpeterson.com` on Cloudflare):
   - Apex `larscpeterson.com`: `A` / `AAAA` or CNAME per Cloudflare Workers custom domain setup for the Worker.
   - `www`: CNAME to Workers or redirect at DNS level; the Worker also enforces `www` → apex HTTPS.
4. **Disable GitHub Pages** for this repository (remove Pages source or archive the old deployment).
5. Remove or keep `public/CNAME.github-pages-legacy` only as documentation; it is excluded from asset uploads.

## Rollback

- Re-enable GitHub Pages and restore prior DNS records.
- Remove Worker routes / custom domains from the `larscpeterson` Worker.

## Local development

```bash
npm run dev
```

Open `http://localhost:8787`. Redirect rules do not apply to `localhost` / `127.0.0.1`. PostHog stays disabled off `larscpeterson.com`.