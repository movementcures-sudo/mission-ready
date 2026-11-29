# Measured

Installable mission-prep web app for Mac, with a Dad admin view. Static app in `public/`, sync API in `functions/` (Cloudflare Pages Functions + one KV namespace). No accounts for Mac: access is by private invite link.

## Cloudflare Pages settings
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `public`
- Root directory: `/`

## One-time setup after the first deploy
1. Workers & Pages > KV > Create namespace `measured-kv`.
2. The KV binding is declared in `wrangler.toml` (binding `KV`). If you create a new namespace, put its ID there. (Alternative: add it by hand in Pages > Settings > Bindings and delete the `kv_namespaces` block.)
3. Pages project > Settings > Variables and Secrets > add two secrets for Production: `MAC_TOKEN` and `DAD_TOKEN` (any long random strings, 16+ characters, letters, digits, `-` and `_` only).
4. Redeploy once so the bindings take effect (Deployments > Retry deployment).

## Invite links
- Mac: `https://<project>.pages.dev/?k=<MAC_TOKEN>`
- Dad: `https://<project>.pages.dev/?k=<DAD_TOKEN>`

Opening a link stores the token on that phone. Then use Share > Add to Home Screen (iPhone Safari) or Install app (Android Chrome). To revoke a link, change the token in Cloudflare and send the new link.

## What the API enforces
- Mac token: read everything, write only Mac's data (`son/*`).
- Dad token: read and write everything, including `parent/*` (notes, goals from Dad, checklist, settings).

## Updating
Push to `main`. Cloudflare redeploys. The app is network-first, so phones pick up the update the next time they open it. Data lives in KV and is not touched by deploys.
