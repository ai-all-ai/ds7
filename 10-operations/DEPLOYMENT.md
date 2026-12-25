# Deployment, preview, rollback and feature flags

---

## 1. Environments

| Environment | Source | Purpose | Who can deploy |
|---|---|---|---|
| Preview | every pull request | review the change on a real URL | anyone with write access |
| Staging | `main` | final check with real content and forms (forms go to a test inbox) | automatic |
| Production | a release tag | the public site | the owner, after the checklist |

Preview and staging use the same build as production. Only the environment variables differ.

## 2. Build and Containerization

- The build is static (`nuxt generate`). Every route is prerendered, including `404.html`.
- The build fails when a referenced asset, a locale key or a structured-data value is missing (see `ALL.md` sections 5 and 7).
- The build output is not committed. The host builds it from the commit.

### Containerized Deployment (Docker)
For environments requiring containerized execution, DS7 provides multi-stage starter files (`templates/Dockerfile` and `templates/compose.yml`):
- **Stage 1 (Builder):** Uses `node:22-alpine` to install dependencies and run `npm run generate`. Only `generate` is accepted, and the stage checks that `index.html` exists: a failed generation fails the image build instead of shipping an image without pages.
- **Stage 2 (Runner):** Ubuntu's nginx with the Brotli modules and the installed package's `node_modules/@ai.all/ds7/templates/nginx.conf`, `nginx-brotli.conf` and `nginx-security.conf`: pre-compressed Brotli and gzip files, the site's `404.html` with status 404, cache and baseline security headers, plus CSP in Report-Only mode. HSTS remains commented for HTTPS-only enablement after deployment verification (`03-performance-web-vitals/DELIVERY-AND-CACHING.md`).
- **Run command:** `docker compose up -d` mapping the project's port specified in `docs/BRAND.md`.
- Copy `templates/Dockerfile` and `templates/compose.yml` from `node_modules/@ai.all/ds7/` to the project root. The Dockerfile reads the Nginx configuration from the installed package; update the dependency to receive upstream changes. A project that needs its own configuration can copy the file and change the `COPY` line.

### A server without Docker

`templates/Caddyfile` serves the build with automatic HTTPS, HTTP/3 and the same headers. Deploy as in section 5.

## 3. Release checklist

1. The CI checks are green: tests, format, axe, i18n parity, asset references.
2. The staging URL works at 390, 820 and 1440 px. The 404 page and the three main flows are checked.
3. Security and cache headers are present on staging (see `09-security-errors/SECURITY-AND-ERRORS.md` and `03-performance-web-vitals/DELIVERY-AND-CACHING.md`, section 6).
4. The CHANGELOG has a section for the release. Breaking content changes are listed.
5. The owner approves the tag. Then the production deploy runs.

## 4. After deploy

- Check the headers and the 404 status on the production URL.
- Check the home page and one flow in each locale.
- Watch the error rate and the Web Vitals for 30 minutes (see `OBSERVABILITY.md`).

## 5. Rollback

- Keep the last three production builds available on the host. Each build is named by its commit.
- Rollback means: point production to the previous build. No code change is needed.
- On a server of your own, switch builds atomically with a symbolic link, so visitors never see a half-copied site:

```bash
SITE=/var/www/example.com
REL=$SITE/releases/$(git rev-parse --short HEAD)
mkdir -p "$REL" && cp -R .output/public/. "$REL/"
ln -sfn "$REL" "$SITE/current.tmp" && mv -Tf "$SITE/current.tmp" "$SITE/current"   # atomic switch (GNU mv)
ls -1dt "$SITE"/releases/* | tail -n +4 | xargs -r rm -rf                         # keep three builds
```

  Rollback: `ln -sfn <previous release> "$SITE/current.tmp" && mv -Tf "$SITE/current.tmp" "$SITE/current"`. The web server's root points at `$SITE/current` (`templates/Caddyfile`).
- Target: rollback in under 10 minutes. Rehearse it once per quarter on staging.
- A rollback is recorded in `docs/DECISIONS.md` with the reason and the commit that was removed.
- Do not roll back database or form data. Fix the content or the code forward.

## 6. Feature flags

- A flag is a typed value in one file, for example `app/data/flags.ts`. Default is `false`.
- Flags exist for a launch, an experiment or a risky change. Each flag has an owner and a removal date in its comment.
- Flags are read in one composable. Components do not read raw environment variables.
- Flags are evaluated at build time for pages that are prerendered. A flag change needs a new build.
- Remove a flag after the feature is live for two releases. Record the removal in the CHANGELOG.
- Never hide a security or consent behaviour behind a flag.

## 7. Checks

| Check | How | When |
|---|---|---|
| Production build is reproducible | Build twice from the same commit; output hashes for routes match | Monthly |
| Rollback works | Deploy build N-1 on staging, run the checklist, restore | Quarterly |
| Flags have owners and dates | Lint or review: each flag has `owner:` and `remove-by:` in its comment | Each release |
