---
title: 'DigitalInvoice: NRS MBS Project Review'
description: Project scope, delivery governance, integration design, assurance evidence and conditional readiness for the System Integrator and Access Point Provider application.
version: 1.1
updated: 2026-12-08
status: published
pdf: /docs/digitalinvoice-nrs-mbs-project-review-v1.1.pdf
---

# DigitalInvoice: NRS MBS Project Review

## 1. Executive summary

DigitalInvoice is an electronic invoicing and business-document platform developed by Teecoms Integrated Solutions Limited (RC 1100464) for Nigerian organisations. It brings customer and catalogue management, invoice preparation and approval, payments, credit notes, reporting and secure document distribution into one multi-organisation application. A scoped ERP interface allows authorised client systems to retrieve business records and receive event notifications.

Teecoms is applying to the Nigeria Revenue Service (NRS) Merchant Buyer Solution (MBS) programme for both **System Integrator (SI)** and **Access Point Provider (APP)** roles. The intended SI service prepares compliant structured invoices, validates data and participates in the authorised signing workflow. The intended APP service supports secure invoice exchange, retrieval and acknowledgement between authorised participants under NRS rules.

| Workstream | Position at 8 December 2026 |
| --- | --- |
| Core DigitalInvoice service | Deployed; existing business workflows operational according to deployment records |
| NRS payload, lifecycle and QR development | Offline implementation candidates delivered; local integration and acceptance pending |
| NRS sandbox | Access not issued to Teecoms; no authenticated NRS test results |
| NRS production | Licence not granted; transmission remains disabled |
| Security assurance | Independent assessment received; code-side remediation deployed and checked; infrastructure remediation and independent retest outstanding |

The review addresses invoice schema, integration interfaces, QR verification and system design. The implementation profile follows NRS v1.1 documentation, subject to the complete official contracts and actual interoperability testing. An approved accounting invoice is not an NRS-cleared invoice. No production accreditation, accepted fiscal document or regulator-verified QR is claimed.

The next release gates are official reference-data retrieval, verification of the complete SI and APP contracts, sandbox acceptance, security remediation evidence, pilot user acceptance and NRS authorisation. Management approval is required before production activation. The [implementation timeline](/developers/timeline/) and [SLA](/sla/) define the programme and service commitments.

## 2. Company and project team

Teecoms Integrated Solutions Limited is a Nigerian company, registration RC 1100464. Its documented office is No. 12 Olayiwola Liasu Street, Polar Bed, along Sadiku Road, off Oshodi–Apapa Expressway, Lagos, Nigeria. The company is responsible for the DigitalInvoice software, customer service, operating processes and management of the integration programme.

| Project lead | Role and accountability |
| --- | --- |
| Babalola Oluwatobi Samuel | Managing Director and executive sponsor; programme direction, risk acceptance and go-live approval |
| Azuka Adoh | Chief Technology Officer; technical delivery, integration, security remediation and recovery readiness |
| Ayotunde Odusanya | Operations Manager; operating procedures, pilot UAT, incident escalation and hypercare |
| Tolulope Babalola | Finance and Administration; NRS licensing coordination, commercial arrangements and billing readiness |
| Juliet Onyinyechi Ugochukwu | Human Resources; staffing, training, awareness and role readiness |

The CTO coordinates code reviews, validation of regulatory contracts, release decisions and technical evidence. Operations owns support readiness and the business acceptance process. Finance and Administration coordinates the onboarding submission and tracks regulatory dependencies. HR coordinates access and operational training. The MD is accountable for approving the launch once technical, security and commercial prerequisites have been satisfied.

Changes affecting invoice semantics, signing, credentials, tenant boundaries or production delivery require documented review. Test evidence, migration results, approval decisions and open issues form the release record. External responsibilities remain with their respective organisations: NRS controls access and accreditation; the hosting provider controls shared service configuration and patching; independent assessors provide retest evidence.

Official enquiries and support are coordinated through [info@teecomsintegratedsolutions.ng](mailto:info@teecomsintegratedsolutions.ng). The [SLA](/sla/) specifies escalation channels and response objectives.

## 3. Product overview

DigitalInvoice serves organisations issuing invoices and credit notes, their accounting and sales personnel, administrators, authorised ERP integrators and buyers receiving documents. Feature availability depends on the subscribed plan, organisation and permission assignments.

| Module | Business purpose |
| --- | --- |
| Customers and catalogue | Maintain customer identity, addresses, contacts, products, services, prices and classification data |
| Invoices and approvals | Prepare drafts, review line amounts and tax, approve or reject, and retain document history |
| Credit notes | Record adjustments to original invoices and retain their references |
| Payments and receipts | Record and allocate payments, track balances and generate receipts |
| Supporting documents | Proforma invoices and delivery notes; not presented as fiscal clearance evidence |
| Reports | Invoice, payment and VAT reporting from local records |
| Customer portal | Secure access to shared documents, subject to document access controls |
| ERP API and webhooks | Scoped read access and signed outbound event notifications |
| Platform administration | Subscription, workspace and integration configuration, including NRS readiness controls |

Organisation owners and administrators manage permitted workspace settings and user access. Authorised staff prepare invoices, approve documents or record payments according to assigned permissions. Platform administrators manage service-level settings separately from customer workspaces. Buyers receive access only to documents made available through the portal. ERP clients use organisation-scoped OAuth 2.0 client credentials; their existing API is read-only and does not grant browser administration or invoice approval rights.

A local invoice progresses through preparation, review and approval before it is eligible for a regulatory operation. A payment or credit note updates business records through the accounting workflow. Regulatory state is tracked separately to prevent local approval, a queued job or an illustrative identifier from being interpreted as clearance.

## 4. Scope and service objectives

The intended fiscal scope includes B2B and B2G tax invoices, B2C simplified invoices and credit notes linked to original invoices. B2B clearance and B2C reporting are distinct workflows. B2G is demonstrated at adapter level; end-to-end handling is subject to NRS confirmation and acceptance. G2B is recognised in the implementation profile but is not an accepted operational use case. Receipts, proforma invoices and delivery notes are supporting business documents, not substitutes for signed tax invoices.

| Measure | Approved SLA target |
| --- | --- |
| Monthly covered production availability | 99.5% |
| B2B clearance queue | Within 5 minutes of eligible approval |
| B2C reporting | Within 1 hour of eligible approval/issue; applicable 24-hour deadline at go-live |
| Dependency outage | Eligible retries with backoff for up to 24 hours, subject to limits and NRS rules |
| Failed-submission alert | Within 15 minutes of detecting a failure requiring intervention |
| Verified returned identifiers | Display within 5 minutes of processing a successful response, where supplied |

The NRS-specific targets apply **only after licensed production go-live** and do not guarantee NRS processing times or availability. The approved SLA contains no committed invoice-volume or throughput figure. Capacity planning must establish peak invoice rates, queue depth, document sizes, external throttling, concurrent tenants and recovery backlog through controlled load and resilience tests before production. No unmeasured capacity is asserted.

B2B and B2G clearance must respect the authorised exchange sequence; eligible B2C invoices must be tracked to the applicable reporting deadline. Credit notes must preserve the relationship to the original document and be accepted by NRS under the confirmed contract. Payment status updates, where authorised, must distinguish a new instalment from cumulative settlement and reconcile reversals without inventing fiscal status.

## 5. Solution architecture

The service is separated into public documentation, the browser application and the application API. The public website uses Next.js and React with static export. The DigitalInvoice application uses React and Vite. The backend uses PHP 8 and a MySQL/MariaDB relational database. The existing deployment is managed shared cPanel hosting with LiteSpeed; development and candidate testing occur in separate local or authorised test environments.

| Component / boundary | Responsibility |
| --- | --- |
| Browser application | User workflows, approval, document previews and authorised status actions |
| PHP application API | Authentication, permission enforcement, business rules and orchestration |
| Relational database | Organisation-scoped records, events, queue state and encrypted designated secrets |
| NRS integration service | UBL payload preparation, preflight, reference cache and sandbox-gated client |
| Document service | Local PDF output, controlled QR evidence and secure customer document access |
| Reporting / event queues | B2C deadline tracking and ERP webhook delivery; regulatory worker not live |
| External services | Google sign-in, Paystack subscription payments, email delivery and authorised ERP receivers |
| NRS MBS | External resource, validation, signing, download, update and exchange services |

The browser communicates with the API over HTTPS using protected sessions. ERP consumers are separated by OAuth scopes and organisation constraints; outbound webhooks are HMAC-signed. Only the backend may call approved NRS HTTPS destinations with server-held credentials. The NRS sandbox is separated from production and currently disabled. Production fiscal traffic requires a separate activation decision and valid authorisation.

The [standard architecture v1.1](/developers/architecture/) explains the numbered system exchanges and security boundaries. The diagram is included below and in Annex A of the PDF. Full-size [A3 sheets](/docs/digitalinvoice-architecture-v1.1.pdf) are available for review. Hosting geography, tenant isolation at the hosting layer and actual TLS capabilities require provider confirmation.

![Standard system architecture: numbered data exchanges and security boundaries between DigitalInvoice and NRS MBS](/docs/diagrams/digitalinvoice-nrs-system-data-flow-v1.1.svg)

## 6. NRS integration design

The candidate SI lifecycle begins with an approved invoice or credit note. The backend creates a UBL-style payload, validates it against local rules and authenticated resource snapshots, then allows an authorised operator to advance the sandbox stages. The target production design automates eligible operations only after verified contracts, licensing and release approval.

| Stage | Data and control |
| --- | --- |
| Reference synchronisation | Retrieve code lists; store dated authenticated snapshots; reject stale or unverified inputs as applicable |
| Prepare and preflight | Check identity, classification, totals, references, required values and code membership |
| IRN validation | Check proposed identifier against the approved format and NRS contract |
| Validate and sign | Submit the populated payload; claim the sign operation durably before sending |
| Confirm and download | Match IRN; retrieve encrypted invoice data and verify decrypted identity |
| Display evidence | Show eligible verified status, IRN and QR in document and portal; preserve environment label |
| Exchange and report | Target APP transmit, pull and acknowledgement; B2C deadline tracking and payment updates |

The IRN uses invoice identifier, NRS Service ID and date. Accounting numbers are preserved. A separate collision-checked alphanumeric sandbox alias is disabled until NRS accepts the approach. A sign timeout or uncertain result requires reconciliation; it must not trigger a blind second sign. Transport and state-transition failures are recorded with protected evidence and redacted operational metadata.

The QR candidate encrypts JSON containing the IRN with Unix timestamp and the issued certificate using the authorised RSA public key, then encodes the ciphertext in Base64. QR reference encryption is not a substitute for invoice digital signing. The NRS ECDSA/JAdES signing responsibility and any local signer requirement must be confirmed. Sandbox QR is displayed only after accepted signing and matching-IRN confirmation, with a tax-validity disclaimer. Unsigned documents remain pending. NRS-signed samples and MBS360 interoperability are not yet evidenced.

APP exchange, automatic payment updates and automatic B2C network reporting are not active. The local B2C queue tracks the 24-hour deadline; its worker remains dry-run. A future authorised connector must reconcile duplicate delivery, acknowledgements and deadline failures. See the [API guide](/developers/api/) for exact candidate paths and current limitations.

## 7. Data structure and conformance

The implementation uses the NRS v1.1 invoice payload profile with mandatory business ID, IRN, issue date, invoice type and kind, document and tax currencies, supplier party, tax total, monetary total and invoice lines. The local profile also requires customer data for applicable transaction types and original IRN/date for credit notes. Missing optional values are omitted rather than emitted as null. Missing required values must prevent regulatory submission.

| Data group | Validation approach |
| --- | --- |
| Document identity | Authorised Business ID and Service ID, issue date and IRN format |
| Parties and address | Required party values, identifier format, email/telephone, country, state and LGA |
| Classification | Invoice kind/type, goods HS or service classification, unit and payment codes |
| Tax | Tax categories, rates, exemption references and subtotal reconciliation |
| Monetary amounts | Line totals, discounts, taxes and payable amount reconcile to accounting values |
| Credit notes | Original invoice IRN and issue date with correct document relationship |

The adapter produces a structured projection without changing the original accounting record. Authenticated NRS lists are authoritative for code membership. Documentation examples are separated from synced catalogues and cannot pass the live code gate. Full nested required flags, current Tax ID rules and official classifications still require verification with NRS. Fields not captured by the accounting model are omitted if optional and blocked if required.

The [data structure page](/developers/data-structure/) provides the [JSON Schema v1.1](/docs/digitalinvoice-nrs-invoice-schema-v1.1.json), [field mapping CSV v1.1](/docs/digitalinvoice-field-mapping-v1.1.csv) and eight populated illustrative JSON payloads. The samples represent different transaction types, discounts, services and tax treatments; their identifiers and parties are fictional. Local schema validation does not establish acceptance by NRS. Actual remote validation and accepted reference exports remain authoritative.

## 8. Security and compliance

Teecoms Integrated Solutions Limited is certified to ISO/IEC 27001:2022 (Information Security Management System), certificate SCK/05/TIS/26/23/9804, issued by SCK Certifications Pvt. Ltd. Initial registration: 20 November 2026; valid until 19 November 2029, subject to annual surveillance audits. The certificate and its verification details are available on the security page.

| Control area | Application design and assurance status |
| --- | --- |
| Identity | Password hashing, session binding, CSRF protection, authenticator MFA and recovery codes |
| Authorisation | Organisation-scoped permissions, separate platform administration and ERP scopes |
| Secrets | AES-256-GCM for designated secrets, protected credentials and rotation utilities |
| Transport and browser | HTTPS, security headers, CSP, restricted CORS and no-store sensitive responses |
| Abuse prevention | Database-backed throttling, request limits, protected API web root and route guards |
| Audit and evidence | Protected integration evidence, redacted audit summaries and environment-specific QR gates |

An independent vulnerability assessment and penetration test (VAPT) of the website, the DigitalInvoice application and the hosting infrastructure was carried out by CYBERGON LIMITED (report CYB/SRV/TCMS/VAPT/ROE/01, 30 November 2026). All application-level findings have been remediated: security headers, the vulnerability disclosure policy (security.txt), protection of the API web root, rate limiting and request-size limits, removal of the non-production test environment, and the email domain's DMARC policy. The remediation was verified on the live services (57 of 57 automated checks passing on 1 and 8 December 2026). The remaining findings concern the hosting provider's shared server infrastructure (mail server and SSH patching, closing unused ports, TLS OCSP stapling and tenant isolation) and DNS hardening (DNSSEC and CAA records); these are being addressed with the hosting provider. An independent retest by CYBERGON LIMITED will follow.

The Nigeria Data Protection Act 2023 informs privacy governance, access limitation, lawful processing, retention, incident notification and processor obligations. The SLA defines customer and service-provider responsibilities. A completed independent NDPA compliance assessment, disk-wide encryption and verified backup operations are not asserted. Production launch requires review of those controls and the outstanding infrastructure evidence.

## 9. Testing and quality assurance

The release process uses unit checks, negative fixtures, contract tests and security regression checks, followed by database, browser, sandbox and pilot acceptance. The offline counts below are recorded results from the delivery handovers; they are not fresh independent tests or regulator acceptance.

| Recorded suite | Result / scope |
| --- | --- |
| Batch 1 illustrative JSON Schema | 8/8 samples; local validation |
| Resource/preflight | 30/30 offline assertions |
| NRS client and queue | 24/24 and 20/20 offline assertions |
| Batch 2 lifecycle | 63/63 mock/static/crypto assertions |
| Batch 3 QR/encryption | 29/29 offline assertions; independent QR round-trip reported |
| ERP and integration contracts | 53/53 and 12/12 assertions |
| VAPT web exposure / Admin / website | 230/230; 12/12; 27/27 recorded after Batch 3 |

### Sandbox acceptance matrix

| Sample | Preflight | IRN | Validate | Sign | Confirm | Download | QR | Date |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| B2B multi-line | NR | NR | NR | NR | NR | NR | NR | — |
| B2C simplified | NR | NR | NR | NR | NR | NR | NR | — |
| B2G | NR | NR | NR | NR | NR | NR | NR | — |
| Credit note | NR | NR | NR | NR | NR | NR | NR | — |
| Multiple tax | NR | NR | NR | NR | NR | NR | NR | — |
| Two-level discount | NR | NR | NR | NR | NR | NR | NR | — |
| VAT-exempt | NR | NR | NR | NR | NR | NR | NR | — |
| Service invoice | NR | NR | NR | NR | NR | NR | NR | — |

NR = not run against authorised sandbox data or endpoints. No test dates exist.

No sandbox credentials are available. APP transmission, acknowledgement, pull, payment update and B2C reporting acceptance are also not run. Full Admin and website builds, database concurrency and actual rendered-PDF decoding were outstanding in the preceding delivery records. The CTO must collect real redacted requests and responses, observed outcomes and dates for each applicable step. Operations must run pilot UAT covering approval, rejection, duplicate-sign recovery, payments, customer access, PDF/QR, tenant isolation and interruption/recovery. Acceptance requires signed business and technical results with unresolved critical issues closed.

## 10. Deployment, operations and support

Production fiscal activation is separate from ordinary application deployment. The CTO reviews the approved migration, configuration, rollback plan and release verification. An isolated authorised sandbox workspace is used for synthetic test documents. Production credentials must never be placed in website assets, client code, shared logs or test evidence. Environment gates must prevent production transmission until the licence and go-live approval are recorded.

| Operating area | Approved SLA commitment |
| --- | --- |
| Monitoring | Once per minute; two consecutive failed checks investigated and confirmed |
| Maintenance | Sunday 00:00–04:00 WAT; 72 hours notice where practicable |
| Severity 1 | 30-minute response, 4-hour workaround, 24-hour resolution target |
| Severity 2 | 2-hour response, 1-business-day resolution target |
| Severity 3 / 4 | 8 business hours / 2 business days first response |
| Backup | Daily full backup at 01:00 WAT; hourly incrementals; quarterly restore testing |
| Recovery | RPO 1 hour; RTO 4 hours for qualifying disasters |
| Retention | Daily backups 30 days; monthly backups 12 months |

The support desk coordinates incidents, traceable records, classification and communications. Staffed support is Monday–Friday 08:00–18:00 WAT and Saturday 09:00–14:00 WAT; the SLA provides 24/7 Severity 1 escalation. Critical incidents escalate to the CTO, Operations Manager and MD according to the approved matrix. NRS/provider outages must be distinguished from service failures within Teecoms' control.

Operational readiness includes monitoring and alert evidence, backup encryption and separation, restore drills, incident exercises, queue reconciliation and documented credential rotation. The above service commitments are not proof that every operational control has been independently exercised. The [approved SLA](/sla/) is effective 27 November 2026 and sets the detailed terms, exclusions and service reporting process.

## 11. Project plan and timeline

The programme follows the published [implementation timeline](/developers/timeline/) with a separate assurance path and an NRS-dependent integration path. Recorded milestones and planned dates are distinguished below; updated VAPT progress supersedes the earlier fieldwork/report targets of the November timeline.

| Milestone | Accountable owner | Date / status |
| --- | --- | --- |
| Platform design and build | CTO | October 2026; completed recorded milestone |
| UBL, ERP and MFA foundations | CTO | November 2026; implemented |
| ISMS certification | MD | 20 Nov 2026; documented |
| SLA effective | MD | 27 Nov 2026; approved |
| Independent VAPT report | CTO | 30 Nov 2026; received per handover |
| Code security remediation | CTO | 1 Dec 2026; deployed/checks recorded |
| NRS resubmission candidates | CTO | 8 Dec 2026; offline batches delivered |
| Infrastructure remediation and retest | CTO / provider | Outstanding; 22 Jan 2027 original target, not confirmed appointment |
| NRS sandbox access | Finance and Administration / NRS | External dependency; not issued |
| Sandbox interoperability | CTO | Target four weeks after credentials |
| Pilot UAT | Operations | After sandbox acceptance |
| Licensing and readiness | Finance and Administration / MD / NRS | Before go-live; externally dependent |
| Production go-live / hypercare | MD / Operations | Q1 2027 target (31 Mar); conditional; 30 days hypercare |

The critical path is authorised access, sandbox acceptance, remaining integration implementation, licensing and management release approval. Infrastructure remediation and independent retest run in parallel; both must be complete before launch. The MD approves schedule revisions if external dates move. No credential-issue, licensing or go-live date is promised by NRS.

## 12. Risks and mitigations

The programme tracks integration, infrastructure, operational and compliance risks. The owners below are proposed delivery accountabilities consistent with the documented project roles. Risk treatment is reviewed before sandbox activation and again before production launch.

| Risk | Mitigation / required evidence | Owner |
| --- | --- | --- |
| NRS API changes or incomplete contracts | Versioned adapter, official Postman/schema review, contract tests and authenticated code snapshots | CTO |
| Sandbox or licensing delay | Obtain authorised access; retain disabled gates; revise conditional schedule | Finance / MD |
| NRS downtime and duplicate signing | Durable operation claim, controlled retries, manual reconciliation of uncertain signs, deadline alerts | CTO / Operations |
| Hosting exposure and multi-tenancy | Provider patch/firewall evidence, isolation checks, DNS and TLS verification, independent retest | CTO / provider |
| Key leakage or wrong taxpayer | Encrypted environment-specific credentials, scoped access, rotation and multi-tenant key design before wider use | CTO |
| Incorrect fiscal classification | Official resources, preflight, test matrix, financial reconciliation and acceptance by NRS | CTO / Finance |
| Personal data exposure | Minimisation, tenant checks, retention controls, protected audit evidence and breach response | CTO / Operations |
| Insufficient staffing or training | Role-based training, escalation drills, named owners, on-call readiness and hypercare | HR / Operations |
| Recovery or backlog failure | Restore and load tests, measured queue throughput and tested recovery runbooks | CTO / Operations |

No risk is accepted merely because a local test passes. Issues affecting official evidence, authorisation, signing idempotency or data confidentiality must be resolved before production. Residual risks require documented management review and cannot override regulatory or security release conditions.

## 13. Current status and next steps

The project has a deployed core invoicing service and a documented security and governance baseline. NRS development has progressed through local payload conformance, a manually advanced sandbox lifecycle candidate and environment-aware QR rendering. These candidates require application builds, database and browser testing, authorised resource data and real NRS interoperability evidence. The current public invoice samples are unsigned and are not a substitute for signed test invoices.

| Readiness gate | Required evidence / status |
| --- | --- |
| SI contract | Full schema, official lists, signing responsibility and approved IRN format; outstanding |
| SI interoperability | Accepted validate/sign/confirm/download, genuine sandbox QR and matching decoded data; not run |
| APP readiness | Implemented and accepted transmit/pull/acknowledgement, party lookup and reporting contracts; outstanding |
| Payment / B2C automation | Accepted status updates and scheduled reporting/reconciliation; outstanding |
| Security | Provider remediation, staging protection, TLS/DNS evidence, independent retest; outstanding |
| Operations | Load, recovery, support and UAT evidence; outstanding |
| Licensing and go-live | NRS authorisation, management decision and verified production configuration; not granted |

The next priority is to obtain official sandbox access and current contract documentation while finishing implementation and local acceptance. Regulatory samples must be regenerated from genuine authorised test results and labelled with the environment. The final resubmission should contain a versioned API guide, populated schema and mapping, accepted sample evidence, project review and standard system data-flow diagrams. The updated diagram set is included in Annexes A and B and remains a conditional design, not evidence of regulatory acceptance.

DigitalInvoice must not issue or market documents as NRS-cleared until an authorised production flow is operational and verified. The production activation gate remains closed.

## 14. Appendix: endpoint and evidence references

The candidate routes below are documented in the [DigitalInvoice API guide v1.2](/docs/digitalinvoice-api-documentation-v1.2.pdf). Paths are relative to `/api/v1/invoice` unless explicitly stated. Exact envelopes and authorisation remain subject to NRS confirmation.

| Method | Route / use |
| --- | --- |
| GET | `/resources/` lists: invoice-types, payment_means, tax-categories, currencies, vat-exemptions, hs-codes, services-codes, invoice-quantity-codes, states, lgas and countries (verify exact contracts) |
| POST | `/irn/validate`, `/validate`, `/sign` |
| GET | `/confirm/{irn}`, `/download/{irn}` |
| PATCH | `/update/{irn}` (payment update not active) |
| GET | `/transmit/self-health-check`, `/transmit/lookup/{irn}`, `/transmit/lookup/tin/{tin}`, `/transmit/pull` |
| POST / PATCH | `/transmit/{irn}` (exchange / acknowledgement; not operational) |
| POST | `/api/v1/utilities/authenticate` (separate taxpayer onboarding contract; not implemented) |

### Supporting documents and examples

- [Data structure and all eight populated payloads](/developers/data-structure/); [B2B example](/docs/sample-payloads/digitalinvoice-b2b-multi-line-discount-vat-v1.1.json); [B2C example](/docs/sample-payloads/digitalinvoice-b2c-simplified-v1.1.json); [credit note](/docs/sample-payloads/digitalinvoice-credit-note-v1.1.json).
- [Standard architecture and data-flow PDF v1.1](/docs/digitalinvoice-architecture-v1.1.pdf), including the numbered system diagram (Annex A) and the clearance/reporting sequence (Annex B). These are conditional designs, with historical diagrams retained on the architecture page.
- [Unsigned document samples](/developers/samples/), [security overview](/developers/security/), [timeline](/developers/timeline/) and [approved SLA](/sla/).
- [Official NRS documentation](https://einvoice.nrs.gov.ng/docs), [invoice schema](https://einvoice.nrs.gov.ng/docs/system-integrator/invoice-schema), [QR guide](https://einvoice.nrs.gov.ng/docs/system-integrator/qr-code?version=1.1) and [changelog](https://einvoice.nrs.gov.ng/changelog).

The source basis for this review is the published DigitalInvoice technical documentation, approved SLA, milestone register, remediation handover and offline implementation/test records available at the document date. The official NRS contracts and regulator acceptance remain authoritative.


### Annex B — Clearance and reporting

![B2B and B2G clearance sequence and B2C 24-hour reporting flow with exception handling](/docs/diagrams/digitalinvoice-nrs-clearance-reporting-v1.1.svg)
