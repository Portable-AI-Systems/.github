# Portable AI Systems — publication pipeline

The public site is generated entirely as static HTML, local images, CSS and JavaScript. GitHub is the editorial source, Cloudflare is the public hosting layer. Visitors do not fetch GitHub data.

## Product source
Each product repository has CATALOG_PUBLIC/PRODUCT.json and CATALOG_PUBLIC/COVER.svg. Only explicitly opted-in manifests (publish: true) and the cover are read. Never include confidential instructions or private source in these files. Gino 2077 and repositories without a public manifest are excluded. Existing private snapshots are retained if no read token is configured.

## Synchronization
The workflow Synchronize Portable catalog runs every 30 minutes and can be dispatched manually. It reads product manifests at a fixed commit, updates the public catalog, builds static pages and commits only if content changes. Cloudflare's connected Git integration then deploys site/. Confirm the first workflow run and the subsequent Cloudflare deployment.

For private repositories, configure the GitHub Actions secret CATALOG_READ_TOKEN in this repository with a fine-grained read-only token for Contents and Metadata of the organization product repositories. Do not paste the token into chat or commit it. The built-in GITHUB_TOKEN writes only the central catalog. Without the read token, private snapshots remain available but are not refreshed. Scheduled workflow times are approximate.

## Downloads
Private ZIPs stay in their private repository; the landing page offers an authenticated GitHub link. Public ZIPs are copied to Cloudflare only when the repository is public, the manifest explicitly records redistribution_approved: true, filename/path, access: public, and the archive SHA-256, with a maximum size of 25 MiB. No archive is made public merely because the landing page exists.

## Deployment
Production Worker: portable-ai-catalog. Repository Portable-AI-Systems/.github, branch main, no build command, root /, deployment command:
npx wrangler deploy --assets=./site --name=portable-ai-catalog --compatibility-date=2026-12-03

For manual updates run node scripts/sync.mjs && node scripts/build.mjs and commit changes. Never publish private source, guides or ZIPs unless their public release is expressly approved.

## Shared product-page standard

The product repository is the editorial source. A root README.md is mandatory: a complete Product Super Guide for a released candidate, or an explicitly marked catalog edition when the runtime is not available in that repository. CATALOG_PUBLIC/PRODUCT.json is the only structured input for public page generation. Its existing audience, capabilities, workflow, outputs, quick-start and guide sections automatically render the same sales-page layout. A full presentation.sales object may supply richer copy and real activation resources when those resources exist and access is authorized. A catalog edition renders unavailable ZIP, Skill and activation controls disabled; it never links to missing runtime files. Do not copy private source into public repositories. Existing covers are preserved; new or replaced artwork requires approval. Target cover variants are PNG, WebP and SVG; do not claim a missing variant exists. Gino 2077 remains excluded pending a separately authorized product repository and public metadata. The synchronized generated site is not a separate editorial source.
