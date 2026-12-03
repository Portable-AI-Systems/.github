# Cloudflare catalog deployment

The production Worker is portable-ai-catalog. Import Portable-AI-Systems/.github, branch main, no build command, root /, deploy command:
```sh
npx wrangler deploy --assets=./site --name=portable-ai-catalog --compatibility-date=2026-12-03
```

For Pages instead, set output directory site with no build command.

Catalog source: profile/CATALOG.json. Covers: profile/ASSETS/. The site reads the public catalog at runtime. Homepage cards link to /product.html?id=<slug>; each valid catalog entry automatically has a dedicated product page without adding HTML files. New entries must use a unique slug, matching GitHub repository URL and SVG cover path. Gino 2077 is excluded. Private product contents, guides and archives are never mirrored into the public website. Product links open the corresponding repository with its existing GitHub access controls. GitHub raw caching and network access may affect freshness; if unavailable the site links to GitHub. No credentials in the site.
