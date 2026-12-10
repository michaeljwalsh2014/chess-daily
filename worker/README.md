# Chess Daily human matchmaking service

This Worker pairs live Chess Daily browser sessions by time control and closest locally stored rating estimate, then relays moves and game actions through one Durable Object. The service does not create accounts or store profiles, ratings, or completed games. A rating is supplied by the browser for matching and is not verified.

## Deploy

1. Create a Cloudflare account and install Wrangler (`npm install --global wrangler`).
2. From this directory, run `wrangler login`, then `wrangler deploy`.
3. Copy the `workers.dev` address from the deployment. In `dist/human-match-config.js`, set `HUMAN_MATCH_URL` to that HTTPS Worker URL, then publish the Chess Daily Pages site.
4. Keep `ALLOWED_ORIGIN` in `wrangler.toml` set to the public Chess Daily origin.

The site connects to `/match` over WebSocket. `GET /health` is available for a basic availability check.

## Limitations

This first version provides guest pairing and move relay only. It does not provide authenticated identities, persistent rating updates, server-side chess validation, or abuse controls. Both players' browsers validate and display chess moves locally. Do not treat these guest games as rated games.
