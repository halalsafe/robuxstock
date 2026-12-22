# Cookie Robux v4.0 — Complete Package (Storefront + Global Analytics Worker)

## Included Files
- `index.html` — Full revamped storefront + Admin Panel (`Mango@1234`, zero saved auth, re-locks on reload)
- `config.js` — Individual rates (`$3.90` Gamepass, `$3.90` Account, `$6.00` Group Payout), stock, links, and art paths
- `assets/mascot.png`, `assets/method-gamepass.png`, `assets/method-account.png`, `assets/method-group.png` — All 4 anime illustrations
- `cloudflare-worker/worker.js` — 1-file free Cloudflare Worker for real worldwide visitor, demand heatmap, and click/conversion tracking
- `.nojekyll` — Clean static deploy on GitHub Pages / Cloudflare Pages

## Enabling Worldwide Live Analytics (2 Minutes, 100% Free)
1. Go to **Cloudflare Dashboard → Storage & Databases → KV** → Create a namespace named **`ANALYTICS_KV`**.
2. Go to **Workers & Pages → Create Worker**, paste the contents of `cloudflare-worker/worker.js`, and deploy.
3. In your Worker's **Settings → Bindings**, add a KV Namespace binding:
   - **Variable name:** `ANALYTICS_KV`
   - **KV Namespace:** `ANALYTICS_KV`
4. Copy your Worker URL (e.g. `https://cookie-analytics.yourname.workers.dev`) into `config.js` under `analyticsEndpoint` (or inside **Admin → Publish / Export**).
