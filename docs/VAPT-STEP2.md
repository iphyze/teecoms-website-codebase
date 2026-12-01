# VAPT remediation — Step 2 (2026-12-01)

Scope: corporate website only. Apply together with the separate DigitalInvoice app Step 2 package. No API source or database changes. This is implementation evidence, not a live VAPT pass or certification.

| Finding | Change | Files | Expected verification |
|---|---|---|---|
| VAPT-08 | Enforced HTTPS, canonical non-www origin, nine security headers including CSP, removal of X-Powered-By, no directory listing/dotfiles | `public/.htaccess`, `scripts/build-csp.mjs`, `scripts/build.mjs`, `src/config/site.js` | HTTPS returns one policy; HTTP and HTTPS www redirect 308 preserving path/query; protected dotfiles are 403 |
| VAPT-12 (application part) | HTML no-cache; contact no-store; images/PDFs one day; fingerprinted Next static assets immutable for one year; errors no-store | `public/.htaccess` | Header checker and curl below |
| VAPT-15 | Public policy via existing documentation pipeline, security.txt, footer/security links and sitemap | `public/.well-known/security.txt`, `src/app/security/disclosure/page.js`, `src/content/docs/disclosure.md`, navigation, docs loader, sitemap, release verifier | `200`, text/plain UTF-8, both contacts, canonical, valid expiry; disclosure indexed |

## Before publishing

- Confirm the `security@teecomsintegratedsolutions.ng` mailbox receives mail and is monitored; management must approve the safe-harbour commitment and three-business-day acknowledgement target before publishing. No bug bounty.
- Confirm HTTPS works on **every** subdomain before enabling the requested one-year HSTS with `includeSubDomains`. In particular confirm both www and non-www certificate coverage. No HSTS preload is enabled.
- Production is Apache 2.4 or compatible LiteSpeed with equivalent `mod_rewrite`, `mod_headers`, MIME and `.htaccess` support, including `AllowOverride` for FileInfo, Options and AuthConfig. The existing cPanel PHP handler and contact directory ACL must remain. Use full/strict origin TLS if proxied; the rewrite trusts the server's HTTPS indicator, not client-supplied forwarded headers. Ask the hosting provider to verify proxy configuration if there is a redirect loop.
- Back up the current deployed website and its hidden configuration separately. Never upload the source project, `.env`, or test fixtures. Preserve any cPanel-generated PHP handler blocks and host-specific certificate configuration. `Server` suppression is attempted but the server can reinsert it after mod_headers; ask hosting to minimise/remove its banner (`ServerTokens Prod` at server level reduces detail, not complete removal). Do not add unsupported global server directives to `.htaccess`.

## Build and deploy

1. Merge the changed files into the website root. Use the existing Node/Next versions and install locked dependencies (`npm ci` if needed).
2. In the existing production environment set `NEXT_PUBLIC_SITE_URL=https://teecomsintegratedsolutions.ng`. Do not change contact-mailer/Turnstile secrets. The production default is now the non-www HTTPS origin; the CSP generator also checks the exported disclosure canonical and fails if it differs.
3. Run `node --test tests/*.test.mjs`, `npm run build`, then `node scripts/verify-docs-release.mjs local`. The existing image optimisation, Next static build, mailer env generation and image restoration remain; CSP generation is the last build operation before cleanup. Do not deploy any failed build, even if an `out/` directory exists.
4. Confirm `out/.htaccess`, `out/api/.htaccess`, `out/.well-known/security.txt`, `out/security/disclosure/index.html` and `out/404.html` exist. Upload **all contents of the successful `out/`** to the corporate hostname document root, including dotfiles and any generated nested `.htaccess`. cPanel File Manager → Settings → Show Hidden Files. Ensure PHP executes the existing `api/contact.php`; do not expose mailer configuration or source code. Use a clean static release rather than overlaying stale files: remove obsolete generated page-level `.htaccess` files when changing CSP modes, preserve unrelated host-managed config, and keep a backup of the previous release. Restore the complete prior static release (including hidden files) if rollback is required; HSTS already cached by browsers will persist until expiration unless cleared over HTTPS with `max-age=0` by an authorised operator.
5. Publish the separate app package, then run the live checker from the website source root:

```bash
node scripts/check-security-headers.mjs https://teecomsintegratedsolutions.ng https://app.teecomsintegratedsolutions.ng
node scripts/verify-docs-release.mjs live https://teecomsintegratedsolutions.ng
```

The checker is read-only, no authentication or payments, exits nonzero on failure. It checks public pages, the returned inline hashes, a sample of each referenced built asset type, representative images/PDFs, contact token/no-store, security.txt, the custom 404 and redirects. It reports remaining `Server` headers as hosting action rather than failing that optional check. Step 5 will add API and consolidated retest checks.

## CSP design

`public/.htaccess` is a **template** with a fail-closed script policy. `scripts/build-csp.mjs` walks every exported HTML file (including 404), hashes the inline script data as parsed by HTML (normalises CRLF/CR to LF; no trimming or entity decoding), deduplicates hashes and writes the final root policy. It uses a shared policy if within 7,000 bytes; otherwise it generates per-file `<Files>` policies in the relevant directories, with a strict default policy for other resources. A single page over the budget fails the build; there is no script `unsafe-inline` or `unsafe-eval` fallback. The scanner is designed for generated Next markup and refuses ambiguous legacy script data. Keep generated HTML bytes unchanged; disable CDN/host inline-script rewriting, HTML minification and automatic injected scripts (e.g. Rocket Loader) unless explicitly tested with the policy. A changed HTML export requires regeneration, not a manually guessed hash. Inline styles remain allowed for React style attributes, animations, Next font/bootstrap styling and documentation table alignment. All scripts are restricted to the same origin, generated hashes and the Turnstile source. The actual theme bootstrap in `src/app/layout.js` and Turnstile integration are unchanged.

## Exact post-deploy examples

```bash
curl -I http://teecomsintegratedsolutions.ng/security/disclosure/
curl -I https://www.teecomsintegratedsolutions.ng/security/disclosure/
curl -I https://teecomsintegratedsolutions.ng/
curl -I https://teecomsintegratedsolutions.ng/security/disclosure/
curl -I https://teecomsintegratedsolutions.ng/.well-known/security.txt
curl -fsS https://teecomsintegratedsolutions.ng/.well-known/security.txt
curl -I https://teecomsintegratedsolutions.ng/docs/digitalinvoice-api-documentation-v1.1.pdf
curl -I https://teecomsintegratedsolutions.ng/images/brand/teecoms-logo-dark.webp
curl -i https://teecomsintegratedsolutions.ng/api/contact.php
curl -I https://teecomsintegratedsolutions.ng/vapt-missing-verification-page/
```

Expect 308 redirects to non-www HTTPS preserving the path; public pages and assets 200; missing page 404; contact GET without action 405 and `Cache-Control: no-store`. Contact token GET with `?action=token` returns 200 and no-store. HTTPS responses include HSTS `max-age=31536000; includeSubDomains`, CSP, `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`, COOP `same-origin`, CORP `same-origin`, cross-domain policies `none`, and no X-Powered-By. PDFs/images use `public, max-age=86400`, HTML `no-cache`, fingerprinted Next static assets `public, max-age=31536000, immutable`. `security.txt` expires 2027-12-01T00:00:00Z; set a calendar reminder to renew both host files and eventually the API host file before expiry. The legacy `interest-cohort` directive is included as requested; browser support varies.

## Mandatory manual acceptance

Using the actual built site behind Apache/LiteSpeed, inspect DevTools CSP errors and check homepage and every documentation route, persisted light/dark theme before first paint, mobile header, carousel, service expansion, docs copy/print/PDF links, contact token and real Turnstile challenge/valid test submission, invalid submission handling and no exposed mailer configuration. Verify app Google Sign-In, Paystack redirect/popup and PDF downloads with the app's package instructions. Do not claim live success based on source tests.

Local validation for this delivery: 18 website source/unit tests passed (14 existing + 4 new); Apache 2.4 HTTPS static fixtures exercised shared/per-page policy generation, per-page selection on actual HTTP responses, cache rules, 404s, contact directory ACL and redirect rules. Browser navigation was blocked by the execution environment and full Next build was blocked by missing `sharp`; no actual production export, live contact, Google, Paystack or PDF workflow was tested. No dependency additions. API lockdown, API headers, API security.txt, limiter, nonproduction and final verification are later steps. DNS, TLS/OCSP, server ports/services, WAF/CDN/DDoS infrastructure and hosting tenancy remain outside this patch.
