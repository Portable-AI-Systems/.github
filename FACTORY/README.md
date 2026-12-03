# Portable AI Factory 2077 — single repository publishing

Canonical repository: **Portable-AI-Systems/.github**, branch **main**. Cloudflare Worker: **portable-ai-catalog**.

## Create or update from ChatGPT
1. Ask for the product idea or source. Identify the category and prepare the product copy, cover and authorized release files.
2. Present the cover and product page contents for approval. Record whether the user has expressly authorized public redistribution of each release asset. Existing artwork remains unchanged unless replacement is approved.
3. Create or update only PRODUCTS/<CATEGORY>/<slug>/ in the canonical repository. PRODUCT.json is the editorial source. A valid cover (COVER.svg, COVER.png or COVER.webp) is required. Follow PRODUCT.template.json.
4. For catalog-only products, publish:true, public_release_approved:false and resources:{} publish the page but no runtime. Never upload private material to this public repository. For approved public resources, store only approved DOWNLOAD.zip, SKILL.md, MASTER.md and/or INSTALL.md beside the manifest and record the SHA-256 digest for every file. Approval cannot be inferred merely from publish:true.
5. Check the latest main revision, validate the schema, globally unique slug, cover and release assets. Commit the complete product update atomically. Do not create a repository per product or edit generated HTML manually.
6. Cloudflare runs node scripts/build.mjs automatically on pushes to main and deploys site/. Confirm the exact commit, successful build, and the live product page. Report PENDING if deployment is incomplete; do not claim success prematurely.

For a new product: copy the template and replace every placeholder. For updates: edit the existing manifest and assets; preserve unaffected data. To unpublish: set publish:false; for formerly public files, remove them from the working tree, noting Git history and caches may retain public copies.

The public site groups and filters products by type. Examples and guide sections are optional public material. Download and copy controls appear only for approved release assets. GitHub is the sole editorial source; no Drive, no external repository scans, no scheduled synchronization dependency.

This is the publishing workflow, not a reconstruction of any private product-creation engine. Creation tools may be used in ChatGPT before publication.
