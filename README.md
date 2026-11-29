# Measured

Installable mission-prep web app for Mac, with a Dad admin view. One Cloudflare Worker serves the app (`public/`) and the sync API (`src/worker.js`). Data lives in one KV namespace. No accounts for Mac: access is by private invite link.

## Cloudflare setup
- Connect this repo as a Worker (Workers & Pages > Create > Import a repository). Build command: none. Deploy command: `npx wrangler deploy`.
- `wrangler.toml` declares the static assets and the `KV` binding (put your namespace ID there).
- Add two secrets under the Worker's Settings > Variables and Secrets: `MAC_TOKEN` and `DAD_TOKEN` (long random strings, 16+ characters, letters, digits, `-` and `_` only). Type: Secret.
- Retry the deploy after adding secrets.

## Invite links
- Mac: `https://<worker>.workers.dev/?k=<MAC_TOKEN>`
- Dad: `https://<worker>.workers.dev/?k=<DAD_TOKEN>`

Opening a link stores the token on that phone. Then Share > Add to Home Screen (iPhone Safari) or Install app (Android Chrome). To revoke a link, change the token in Cloudflare and send the new link.

## What the API enforces
- Mac token: read everything, write only Mac's data (`son/*`).
- Dad token: read and write everything, including `parent/*` (notes, goals from Dad, checklist, settings).

## Updating
Push to `main`. Cloudflare redeploys. The app is network first, so phones pick up updates the next time they open it. Data lives in KV and is not touched by deploys.
