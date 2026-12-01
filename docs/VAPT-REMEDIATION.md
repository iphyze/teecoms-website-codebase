# VAPT remediation / retest evidence — Teecoms corporate website

2026-12-01 — Steps 1–5 source implementation. Deployment, acceptance testing and independent Cybergon retest pending. This is not a security certification.

| Finding | Change | Files | Verification and expected result |
|---|---|---|---|
| VAPT-08 | Strict headers, canonical HTTPS, build-time inline script hashes | `public/.htaccess`, `scripts/build.mjs`, `scripts/build-csp.mjs` | `curl -I https://teecomsintegratedsolutions.ng/` → 200 + all website headers; `curl -I http://teecomsintegratedsolutions.ng/` → 308 HTTPS; `curl -I https://www.teecomsintegratedsolutions.ng/security/disclosure/` → 308 non-www. Checker validates hashes from HTML. |
| VAPT-12 | HTML, contact, PDF/image and immutable asset cache controls | `public/.htaccess`, `public/api/.htaccess` | `curl -I https://teecomsintegratedsolutions.ng/` → no-cache; `curl -I https://teecomsintegratedsolutions.ng/api/contact.php` → no-store (use GET to verify 405); `curl -I https://teecomsintegratedsolutions.ng/docs/digitalinvoice-api-documentation-v1.1.pdf` → max-age=86400. Checker discovers real hashed assets. |
| VAPT-15 | Host disclosure file, policy page, sitemap/footer/security link | `public/.well-known/security.txt`, `src/app/security/disclosure/page.js`, `src/content/docs/disclosure.md` | `curl -I https://teecomsintegratedsolutions.ng/.well-known/security.txt` → 200 text/plain; `curl -I https://teecomsintegratedsolutions.ng/security/disclosure/` → 200. GET and verify Contact/Policy/Canonical/Expires. |
| VAPT-10 | Private-stage template + contact ACL; noindex | `deploy/nonprod.htaccess.example`, `deploy/nonprod-contact.htaccess.example`, `docs/ENVIRONMENTS.md` | After replacing with actual private stage host, `curl -I https://STAGING_HOST/` and `curl -I https://STAGING_HOST/api/contact.php?action=token` → 401/noindex. Also test nested docs and static assets. |

## Expected HTTPS headers (no duplicate values)

| Header | Website | App | API |
|---|---|---|---|
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` | same | same |
| X-Content-Type-Options | `nosniff` | same | same |
| X-Frame-Options | `DENY` | same | same |
| Referrer-Policy | `strict-origin-when-cross-origin` | same | `no-referrer` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()` | same | `camera=(), microphone=(), geolocation=()` |
| Cross-Origin-Opener-Policy | `same-origin` | `same-origin-allow-popups` | `same-origin` |
| Cross-Origin-Resource-Policy | `same-origin` | `same-origin` | `same-site` |
| X-Permitted-Cross-Domain-Policies | `none` | same | same |
| Content-Security-Policy | strict self + exact inline SHA-256 hashes + Turnstile; inline styles only | original integration-compatible CSP, including WASM/data/blob, Google and Paystack | `default-src 'none'; frame-ancestors 'none'; base-uri 'none'` |
| X-Powered-By | absent | absent | absent |
| Server | absent where host permits; otherwise record residual | same | same |

The website HTML and contact API must have no-cache / no-store respectively; API always no-store; hashed assets immutable. Verify browser integration flows manually in addition to headers. The checker treats a visible Server header as a hosting warning, not a code-level pass for suppression.


## Combined public checker

Run from the **website source directory** using Node.js 20+ (no external dependencies), after deploying Steps 2–5 and the Step 4 migration:

```bash
node scripts/check-security-headers.mjs https://teecomsintegratedsolutions.ng https://app.teecomsintegratedsolutions.ng https://api.teecomsintegratedsolutions.ng/digitalinvoice-server/api
```

Pass/fail rows, exit code 1 for any failure, no credentials, no real payment, no load generation. API checks use HEAD for blocked private paths, read-only GET for welcome, unknown route, disclosure and missing-token portal (track=0), and verify HTTP redirects. Server header is reported as a hosting warning. Protected paths are not downloaded. The checker verifies the exact approved production hosts only; it does not test staging access, legitimate portal data, browser integration or live rate-limit exhaustion. `curl -I` sends HEAD; the PHP router registers GET, not HEAD, for most logical endpoints, so use `curl -i` for their JSON/status checks. STAGING_HOST is a placeholder for your actual private host. Stage Basic Auth is TLS-only; the host must redirect HTTP before auth, otherwise the template rejects HTTP without a challenge.

## Manual acceptance

Verify all documentation and homepage routes, theme first paint/switching, Turnstile challenge + contact submission with test configuration, custom 404, CSP console (including Next hydration), disclosure page and links, PDFs and images.

Keep the disclosure mailbox monitored and renew each security.txt before expiry (2027-12-01); confirm safe-harbour wording and scope with management. Record actual response headers and screenshots without credentials, private data or tokens. See `docs/ENVIRONMENTS.md` and the earlier step-specific guides.

## Infrastructure findings outside these codebases

| Finding | Owner / pending verification |
|---|---|
| VAPT-01 Exim; VAPT-02 MySQL port 3306; VAPT-03 OpenSSH; VAPT-04 Node.js port 3000; VAPT-07 open ports | Hosting provider: patch or restrict exposed services; request evidence and retest. |
| VAPT-05 DDoS and VAPT-06 WAF (infrastructure portion) | Cloudflare / hosting provider: edge filtering, DDoS and WAF; app limits are not a substitute. |
| VAPT-09 DMARC; VAPT-13 DNSSEC; VAPT-14 CAA | DNS / domain administrators; verify published records and signing. |
| VAPT-10 public non-production hosts | Hosting owner: deploy access gate or retire staging DNS/vhost; production app and API are intentional. |
| VAPT-11 multi-tenancy | Hosting provider: isolation assurance. |
| VAPT-12 TLS versions / OCSP | Hosting provider: TLS policy, certificate chain, OCSP configuration. |
| Server header and early server errors | Hosting provider: virtual-host/edge control; `.htaccess` cannot guarantee suppression or headers on pre-routing malformed requests. |
| app. → app.digitalinvoiceng.com redirect | Hosting/DNS owner: investigate actual live destination and remove unintended redirects. |

The original Cybergon screenshots/report archive was not supplied; the mapping is based on the user's remediation brief (CYB/SRV/TCMS/VAPT/ROE/01, 30 Nov 2026). Source implementation does not establish a passing external retest. Record actual deployed evidence, dates, residual issues and reviewer sign-off. Do not run destructive/load tests against production; use isolated staging and authorised testers.
