# NocticLaw deployment

## GitHub Pages

The [public project site](https://meomuop21.github.io/nocticlaw/) uses the root of the `gh-pages` branch. Source lives on `main`. The site uses GitHub's HTTPS hostname and has no custom domain.

1. Use Node 24 and run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run e2e`.
2. Commit the verified source on main, then run `npm run build:github` again to embed the seven-character source commit in the V3 footer. The build needs a Git checkout. The output in `dist-pages/` includes the /nocticlaw/ asset prefix, per-page directories, metadata, 404 page and .nojekyll. The root-hosted dist/ build uses different paths.
3. For an authorized release, publish only the contents of dist-pages/ to the root of gh-pages, preserving its history. Include .nojekyll and omit the Cloudflare-only _headers. Check the Pages branch settings before publishing. A push to main alone does not update the live site.
4. Wait for the GitHub Pages deployment for that commit to succeed, then run `npm run check:github` from a network with access to the site. This tests mobile navigation, locale switching, all three guided lessons in 2D and WebGL, key moments, symbol highlights, interactive graph cursors, free-mode controls and the desktop three-column layout in Chromium. Pass a staging URL with the same base path ending in /nocticlaw/ as a positional argument to test a staged copy.
5. Run `gh workflow run check-pages.yml --ref main` at the published source revision. A manual run checks the V3 footer against the triggering commit and verifies there is no registered service worker in the fresh browser. For a local check with a known deployment revision set EXPECT_SOURCE to its seven-character hash. If the CDN still returns an older index, wait for revalidation and rerun the check before announcing the release.
6. To roll back, revert the affected release commit on gh-pages and verify the new deployment.

## Cloudflare Pages (alternative for root hosting)

1. From the project root on Node 24, run `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npm run e2e`. Use `npm run preview` for a final local check.
2. After owner authorization, create a Pages project connected to the approved GitHub repository and select the branch containing the reviewed code. Use the repository root, Node 24 (NODE_VERSION=24), build command `npm run build` and output directory `dist`. Alternatively upload the contents of dist as a direct upload deployment. No server, secrets or database.
3. Verify the Pages hostname over HTTPS. Check /lab and each experiment after refresh, the VI/EN switch, /social.png, /robots.txt, /sitemap.xml and a nonexistent path. The build emits per-route HTML metadata. Pages resolves extensionless paths and serves the app shell in 404.html for unknown paths with HTTP 404. Vite preview uses its own fallback and can return 200 on unknown paths. On another host, resolve existing files and extensionless HTML first and configure dist/404.html as the custom error response.
4. Only with domain-owner approval, add nocticlaw.com in Pages → Custom domains. For the apex, use a Cloudflare zone in the same account. Review existing DNS records, preserve mail records and follow the dashboard verification process. Review certificate status and repeat smoke checks. The canonical URLs assume HTTPS on nocticlaw.com.
5. If a regression appears, roll back to the last validated Pages deployment and rerun the checks. Avoid caching HTML indefinitely. Hashed assets can be cached long term.

## Local Pages check

With dist built, start a local Pages emulator using `npx wrangler@4 pages dev dist --ip 127.0.0.1 --port 8793`. In another terminal run `npm run check:pages`. This exercises the seven pages, the 3D canvases, sitemap entries, canonical and Open Graph URLs, content types, and top-level and nested 404s. No domain or account is required. This check does not validate DNS, TLS or the live CDN.

Keep _headers in the upload. It sets an immutable cache policy on Vite's hashed assets only. Avoid a catch-all rewrite to index.html on Pages. Wrangler rejects that rule as a loop.

Use **Actions → Check published NocticLaw site → Run workflow** to repeat the public HTTPS and Chrome checks for mobile and desktop layouts from a GitHub-hosted Linux runner. This workflow has read-only repository access and does not deploy changes.
