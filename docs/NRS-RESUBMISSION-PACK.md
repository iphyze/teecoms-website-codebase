# NRS Technical Capabilities — updated evidence inventory (10 December 2026)

**Internal review only — verify before resubmission.** The SI ingress and APP receiver are implemented at source level. Apply the migration, run the disposable integration checks, regenerate the specimens with the actual app renderer and verify the built website. The technical documentation gate checks the matching specimens, not NRS issuance or accreditation. Project review and architecture remain unchanged.

## Technical Capabilities upload inventory (after blockers are resolved)

Part 3 refreshes the twelve scenario payloads and specimen layouts without changing the published filenames. Regenerate all three app-rendered PDF/PNG pairs and their manifest hashes before uploading; do not reuse Part 2 exports with the new JSON. Verify the local export after the build (specimen PNGs are excluded from image optimization). The credit note references the B2B invoice, and the named B2C and government parties use distinct fictional identities. See the data-structure page for the scenario tax assumptions and exemption resource entry.

Website origin: https://teecomsintegratedsolutions.ng — these are intended publication links, not confirmation of deployment.

- API PDF: `/docs/digitalinvoice-api-documentation-v1.3.pdf` and `/developers/api/`.
- Schema: `/docs/digitalinvoice-nrs-invoice-schema-v1.2.json`.
- Mapping: `/docs/digitalinvoice-field-mapping-v1.2.csv` and `/developers/data-structure/`.
- Complete reference invoice: `/docs/sample-payloads/digitalinvoice-complete-reference-v1.2.json`; all 12 v1.2 files linked on the data structure page.
- QR specimens: `/docs/samples/digitalinvoice-b2b-tax-invoice-specimen-v1.2.pdf`, `/docs/samples/digitalinvoice-b2c-simplified-invoice-specimen-v1.2.pdf`, `/docs/samples/digitalinvoice-credit-note-specimen-v1.2.pdf`, and corresponding `.png` files; `/developers/samples/`.

## Reviewer response (send only after local integration, specimen and release checks pass)

Thank you for the review. The updated API reference documents DigitalInvoice’s ERP create, submit, status, download, payment, credit-note and reference-data routes, plus the protected APP notification receiver. The invoice schema and populated examples have been reconciled with the supplied NRS v1.1 documentation, including conditional fields and reference codes. The B2B invoice, B2C invoice and credit-note specimens are generated from their corresponding JSON payloads by DigitalInvoice’s PDF renderer. Each carries its IRN and a QR generated with the public sample key and certificate from the NRS QR guide. These are fictional specimens, not invoices issued or validated by NRS. Authenticated NRS operation remains subject to the applicable enablement and credentials.
