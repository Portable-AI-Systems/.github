# Portable AI Factory 2077 — publish a product

One repository: **Portable-AI-Systems/.github** (main). One product folder. One public website.

## Every production
1. Create the complete deliverable and package it in DOWNLOAD.zip. Identify its category and unique slug.
2. Generate an original 16:9 cover and write PRODUCT.json: name, description, intended users, capabilities, quick start, examples, version and license.
3. Show the cover and concise product-page preview in ChatGPT. Obtain approval of the page, artwork and public distribution of the actual package. Never commit private material to this public repository.
4. Save the approved cover, PRODUCT.json and DOWNLOAD.zip in PRODUCTS/<CATEGORY>/<slug>/ in one atomic commit. The manifest must set publish:true, public_release_approved:true, and resources.zip with path DOWNLOAD.zip and the actual SHA-256 digest. Optional approved SKILL.md, MASTER.md and INSTALL.md are supported.
5. Cloudflare automatically builds the product page. Its primary button downloads the ZIP directly from GitHub's raw file URL, pinned to the deployed commit. A second action copies an AI import command containing the product folder, exact commit, ZIP URL, SHA-256, safe extraction and activation instructions, and fallback if the host lacks access. No duplicate package is hosted on Cloudflare.
6. Verify the commit, build, live product page, copy action and actual GitHub ZIP download (HTTP success and SHA-256). Return the product page, direct GitHub ZIP URL and import command. If not verified, report PENDING or BLOCKED, never completed.

## Exceptions and updates
A catalog-only preview is not a finished production: use publish:true, public_release_approved:false and resources:{} only for a separately approved preview. Do not claim a download exists. Unapproved/private packages stay outside this public repository. Existing catalog-only entries remain previews until their release rights are cleared.

Use the existing slug for updates. Preserve approved cover art unless a replacement is approved. Maximum ZIP size: 25 MiB. Keep category folders and website URLs stable. No additional repository, Google Drive, manual upload to Cloudflare or cross-repository synchronization.

Categories: PORTABLE-SYSTEMS, SKILLS, PLUGINS, MASTER-PROMPTS, WEB-APPS.

See PRODUCT.template.json for fields. This is the publication workflow; the product creation itself takes place in ChatGPT or an appropriate creation tool.

## Fixed product-page layout
The first screen shows cover, title, concise description and two primary actions: Download ZIP from GitHub and Copy GitHub import command. Copy acts immediately, without scrolling or opening another page. Both actions remain visibly disabled in catalog previews. Further instructions, examples and technical information are expandable; never bury the main actions below the fold.
