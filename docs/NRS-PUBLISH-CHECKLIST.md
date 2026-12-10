# DigitalInvoice documentation release checklist
**Current revision: 8 December 2026**

The November D8 checklist is superseded by [NRS-RESUBMISSION-PACK.md](./NRS-RESUBMISSION-PACK.md). Do not follow earlier directions to publish mock QR evidence, eight mock/current PDF pairs, six JSON examples or obsolete API PDFs. The approved SLA remains unchanged.

Current ordinary publication checks: eight populated illustrative payloads, four unsigned PDF/PNG pairs, API v1.2, project review v1.1 and two-page A3 architecture v1.1. The 19 retired assets must be removed from source and, after approval, deployed docroot. Historical architecture and timeline PDFs are intentionally retained. No private gap-analysis page, secrets or private logs may be published.

Use the current pack's local test sequence, deployment instructions, URL/upload matrix and outstanding gate register. Normal publication is not final NRS submission. `npm run build -- --nrs` and `node scripts/verify-docs-release.mjs local --nrs` intentionally fail until an evidence-backed update; never bypass that refusal or relabel unsigned samples.
