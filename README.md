# Measured

Installable mission-prep web app for Mac, with a Dad admin view. Cloudflare Pages serves the app (`public/`) and the sync API (`public/_worker.js`). Data lives in one KV namespace. No accounts for Mac: access is by private invite link.

## Cloudflare setup (same as the library app)
Workers & Pages > Create > Pages tab ("Looking to deploy Pages? Get started") > Connect to Git > pick this repo. Project name `measured-app`. Framework preset: None. Build command: empty. Build output directory: `public`. Save and Deploy.

Everything else is declared in `wrangler.toml`: the `KV` namespace binding and the two invite tokens (`MAC_TOKEN`, `DAD_TOKEN`). No dashboard settings are needed. Keep this repo private.

## Invite links
- Mac: `https://measured-app.pages.dev/?k=<MAC_TOKEN>`
- Dad: `https://measured-app.pages.dev/?k=<DAD_TOKEN>`

Opening a link stores the token on that phone. Then Share > Add to Home Screen (iPhone Safari) or Install app (Android Chrome). To revoke a link, change its token in `wrangler.toml`, push, and send the new link.

## What the API enforces
- Mac token: read everything, write only Mac's data (`son/*`).
- Dad token: read and write everything, including `parent/*` (notes, goals from Dad, checklist, settings).

## Updating
Push to `main`. Cloudflare redeploys. The app is network first, so phones pick up updates the next time they open it. Data lives in KV and is not touched by deploys.
