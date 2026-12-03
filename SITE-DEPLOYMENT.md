# Single-repository deployment

Repository Portable-AI-Systems/.github · main. The existing Worker portable-ai-catalog is connected to this repository. Build: `node scripts/build.mjs`. Deploy: `npx wrangler deploy --assets=./site --name=portable-ai-catalog --compatibility-date=2026-12-03`.

Every build reads only local PRODUCTS/ manifests, validates covers and release assets, then generates site/index.html, site/products/<slug>/index.html, site/assets/. Approved downloads link directly to GitHub raw files at the exact deployed commit; Cloudflare does not host duplicate archives. A copy-ready import command uses the same commit, ZIP and SHA-256. Stable product URLs are retained. GitHub Actions validates changes; it does not push a second commit. No cross-repository sync or read token is needed. The site/ directory contains shared static styles, scripts and headers; generated files are ignored.

To recover from a failed build, inspect logs and fix the manifest or restore the last good revision. Do not claim a deployment until its build and live content are confirmed.
