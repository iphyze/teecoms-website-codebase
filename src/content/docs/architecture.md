---
title: System architecture and data flow
description: Standard DigitalInvoice system architecture and numbered NRS MBS data flows for the System Integrator and Access Point Provider application.
version: 1.1
updated: 2026-12-08
status: published
pdf: /docs/digitalinvoice-architecture-v1.1.pdf
---

# System architecture and data flow

DigitalInvoice is a multi-organisation invoicing service by Teecoms Integrated Solutions Limited, applying for both **System Integrator (SI)** and **Access Point Provider (APP)** roles in the Nigeria Revenue Service (NRS) Merchant Buyer Solution (MBS) programme. The diagrams below explain the logical connection with NRS MBS, including the data exchanged, security boundaries and conditional integration lifecycle. They do not disclose private addresses, credentials or customer information.

:::info Implementation and verification status — 8 December 2026
Solid lines describe local application capabilities or local processing; dashed lines identify external NRS exchanges, sandbox-gated requests and planned operations. The core invoicing service is deployed according to the project records. The updated payload, sandbox lifecycle and QR rendering are offline implementation candidates, not independently verified deployments. No NRS sandbox access is available, no production licence has been granted, and no successful NRS clearance or transmission is claimed. Hosting-level TLS, tenant isolation and independent VAPT retest remain outstanding.
:::

## Standard system diagram — numbered data flow

![DigitalInvoice and NRS MBS: system components, trust boundaries, numbered data flows and protocol legend](/docs/diagrams/digitalinvoice-nrs-system-data-flow-v1.1.svg)

Download the [two-page A3 landscape PDF v1.1](/docs/digitalinvoice-architecture-v1.1.pdf), [editable system SVG](/docs/diagrams/digitalinvoice-nrs-system-data-flow-v1.1.svg) or [300 dpi system PNG](/docs/diagrams/digitalinvoice-nrs-system-data-flow-v1.1.png). The print sheet includes the numbered protocol legend on the same page. The diagrams retain a white background in both site themes for consistent print and review.

### Components and boundaries

- **Taxpayer staff and buyers:** browser sessions support invoice creation, approval, customer access and document downloads. The ERP client is a separate authorised, scoped read-only integration; invoice creation and approval remain in the application workflow.
- **Teecoms:** the React application, PHP API and MySQL/MariaDB database enforce role and organisation boundaries. The NRS integration service builds UBL JSON, checks reference codes and manages the sandbox lifecycle. The document service renders PDFs and eligible QR evidence. The reporting queue tracks B2C deadlines and notifications provide secure document delivery.
- **NRS MBS:** external reference lists, IRN validation, invoice validation, signing, confirmation, encrypted download, payment updates, APP exchange and reporting. MBS360 is operated externally and provides QR verification.
- **Third parties:** Paystack supports subscription payments; authenticated email services deliver notifications. Google identity verification is an additional optional sign-in dependency, not part of the fiscal data flow.

### Numbered connections and security

| Step | From → to | Data exchanged | Protocol / security |
| --- | --- | --- | --- |
| 1 | Staff ↔ web app | Invoice data, approval inputs | HTTPS; TLS 1.2+ design target; protected session |
| 2 | Web app ↔ API | JSON, document data, role and status | HTTPS, session cookies, CSRF, RBAC |
| 3 | ERP ↔ API | Read requests/results; outbound events | HTTPS, OAuth 2.0 client credentials and scopes; HMAC-SHA256 signed webhooks |
| 4 | API ↔ database | Tenant records, reference cache, lifecycle events | Parameterised SQL; encrypted designated secrets; hosting storage encryption unverified |
| 5 | API ↔ integration | Approved snapshot, IRN, payload preflight | Internal PHP calls; permissions and validation |
| 6 | Integration ↔ NRS resources | Authorised code lists and dated snapshots | HTTPS JSON; NRS API headers; sandbox-gated |
| 7 | Integration ↔ NRS SI | IRN, UBL payload, sign/confirm, encrypted download; planned update | HTTPS JSON; `x-api-key` and `x-api-secret`; durable sign claim |
| 8 | API → reporting queue | Approved invoice and deadline | Internal database queue; dry-run tracking |
| 9 | Queue → integration | Due report, retries and reconciliation | Planned worker; not operational |
| 10 | Integration ↔ NRS APP | Health, lookup, transmit, notifications, pull and acknowledgement; reporting | HTTPS JSON; NRS headers; planned |
| 11 | Integration → QR/PDF | Accepted evidence, matched IRN, QR data | Encrypted evidence; environment and identity gates |
| 12 | Document service → buyer via UI | PDF and verification status | HTTPS; authorised portal or document access |
| 13 | Document workflow → email service | Notification and document link | Authenticated SMTP/TLS; no NRS credentials |
| 14 | API ↔ Paystack | Subscription checkout and webhook | HTTPS; provider signature validation |
| 15 | Buyer ↔ MBS360 | Genuine QR scan and verification result | External NRS application; verification not tested by Teecoms |

The public-facing HTTPS design targets TLS 1.2 or later; actual protocol support and hosting configuration must be independently verified. NRS credentials are server-held and separate from ERP tokens, with separate sandbox and production configuration. A line crossing in the diagram is not an additional connection.

## Clearance and reporting — sequence design

![B2B and B2G clearance sequence with NRS endpoints and B2C 24-hour reporting flow, exception handling and evidence legend](/docs/diagrams/digitalinvoice-nrs-clearance-reporting-v1.1.svg)

Download the [editable workflow SVG](/docs/diagrams/digitalinvoice-nrs-clearance-reporting-v1.1.svg) or [300 dpi workflow PNG](/docs/diagrams/digitalinvoice-nrs-clearance-reporting-v1.1.png). Both flows are also included on page 2 of the A3 PDF.

### B2B / B2G clearance

The intended flow is create and approve an invoice, build the UBL payload and check current NRS resource data, complete preflight, validate the IRN, validate the invoice, sign, confirm and download. The sandbox candidate is manually advanced and guarded by approved configuration, verified reference data and explicit contract checks. A durable sign-attempt claim prevents automatic duplicate signing after an uncertain response. Downloaded NRS data is encrypted, not a ready-made PDF; decryption and matching IRN checks are required before evidence is presented. B2G is presently demonstrated at adapter level only, not as an end-to-end workflow.

The planned APP exchange uses the health and lookup endpoints, `POST /transmit/{irn}`, notification handling, `GET /transmit/pull` and `PATCH /transmit/{irn}` for acknowledgement. All participating parties must acknowledge under the NRS exchange contract. Automatic submission on approval, live APP receipt processing and `PATCH /update/{irn}` payment updates remain outstanding. JAdES/CSID signing responsibilities require confirmation against the official contract before production activation. See the [API guide](/developers/api/) for the current endpoint inventory.

### B2C reporting

NRS use cases specify reporting issued B2C receipts within 24 hours. The existing local queue records an approval-based due time (approval + 24 hours) and dry-run events only. It makes no remote reporting calls. The future worker must use the authorised reporting contract, enforce the actual issue-time deadline, reconcile acceptance and uncertain responses, and alert on failures. The precise fiscalization request contract and reporting host still require confirmation. A local queue entry or a locally rendered PDF is not evidence of regulatory reporting.

### QR and evidence boundary

The offline candidate prepares NRS QR data using the documented cryptographic approach and requires accepted signing evidence with matching-IRN confirmation before sandbox QR display. Sandbox evidence is clearly marked as not valid for tax purposes. Production verification requires separately authorised, verified production evidence. Unsigned documents display pending validation rather than a fabricated official QR. MBS360 verification and the actual rendered sandbox PDF remain untested.

## Supporting diagrams — historical reference (v1.0)

The following older diagrams provide additional design context. They predate the Batch 1–3 candidate changes and are not the primary resubmission diagrams. Use the v1.1 sheets above for the current status and data flow.

- [Layered system architecture SVG](/docs/diagrams/digitalinvoice-system-architecture-v1.0.svg) and [Mermaid source](/docs/diagrams/digitalinvoice-system-architecture-v1.0.mmd).
- [Original B2B clearance SVG](/docs/diagrams/digitalinvoice-b2b-clearance-v1.0.svg) and [Mermaid source](/docs/diagrams/digitalinvoice-b2b-clearance-v1.0.mmd).
- [Original B2C reporting SVG](/docs/diagrams/digitalinvoice-b2c-reporting-v1.0.svg) and [Mermaid source](/docs/diagrams/digitalinvoice-b2c-reporting-v1.0.mmd).
- [Buyer verification SVG](/docs/diagrams/digitalinvoice-buyer-verification-v1.0.svg) and [Mermaid source](/docs/diagrams/digitalinvoice-buyer-verification-v1.0.mmd).
- [Historical A3 PDF v1.0](/docs/digitalinvoice-architecture-v1.0.pdf).

## References and release history

The [NRS MBS project review](/developers/project-review/) contains the programme scope, assurance and readiness gates; the [data structure](/developers/data-structure/) describes the implementation schema; the [security overview](/developers/security/) describes controls and unresolved assurance items. See the [approved SLA](/sla/) for conditional service targets and the [implementation timeline](/developers/timeline/) for dependencies.

Official source references: [NRS v1.1 documentation](https://einvoice.nrs.gov.ng/docs/), [invoice schema](https://einvoice.nrs.gov.ng/docs/system-integrator/invoice-schema), [APP exchange](https://einvoice.nrs.gov.ng/docs/access-point-providers/exchange), [download](https://einvoice.nrs.gov.ng/docs/access-point-providers/download), [QR code](https://einvoice.nrs.gov.ng/docs/system-integrator/qr-code?version=1.1), [B2C use cases](https://einvoice.nrs.gov.ng/docs/introduction/use-cases) and [SI signing responsibilities](https://einvoice.nrs.gov.ng/serivce-providers/system-integrators). Official contracts and actual regulatory acceptance remain authoritative.

**Version 1.1 — 8 December 2026:** standard numbered A3 system diagram, protocol legend, clearance sequence and B2C reporting flow. **Version 1.0 — November 2026:** original architecture and target sequences; retained as historical supporting material.
