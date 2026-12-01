---
title: Vulnerability disclosure policy
description: How to report security vulnerabilities to Teecoms Integrated Solutions Limited responsibly.
version: 1.0
updated: 2026-12-01
status: published
---

# Vulnerability disclosure policy

Teecoms Integrated Solutions Limited welcomes good-faith security research and responsible reporting of vulnerabilities in the systems we operate.

## Scope

This policy covers Teecoms-controlled applications and services on:

- `https://teecomsintegratedsolutions.ng` — the corporate website and developer documentation.
- `https://app.teecomsintegratedsolutions.ng` — the DigitalInvoice web application.
- `https://api.teecomsintegratedsolutions.ng` — the DigitalInvoice API.

Only systems and data under Teecoms' control are in scope. Shared hosting infrastructure and third-party systems are not authorised targets under this policy.

## How to report

Send your report to [security@teecomsintegratedsolutions.ng](mailto:security@teecomsintegratedsolutions.ng). Please include:

- The affected hostname, URL or feature, and a concise description of the issue.
- Steps to reproduce using your own account or test data, and the potential impact.
- Minimal redacted evidence, such as screenshots or request details; do not send passwords, tokens, or other people's personal or financial information.
- Your preferred contact details and any relevant disclosure timing considerations.

If sensitive evidence is essential, contact us first to arrange an appropriate secure transfer. Avoid publicly disclosing the vulnerability before we have had a reasonable opportunity to investigate and remediate it.

## Safe harbour and research conduct

Teecoms considers good-faith research within this policy authorised by Teecoms and will not initiate legal action against researchers solely for activities that comply with it. This commitment applies only to systems and rights Teecoms controls; it cannot bind third parties or waive applicable law.

Use only the minimum testing necessary to establish the issue. Use accounts and data you own or are authorised to access. Do not disrupt services, access or retain other users' information, alter production data, establish persistence or attempt further access once a vulnerability is demonstrated. If you encounter sensitive information, stop testing, avoid copying it and notify us promptly.

## Out of scope

- Denial-of-service, distributed denial-of-service and load or stress testing.
- Social engineering, phishing, impersonation and physical attacks.
- Third-party services, payment providers, and systems not controlled by Teecoms.
- The hosting provider's shared infrastructure, including other tenants and shared network or server services.

## Response and coordination

We aim to acknowledge reports within **three business days**. We will assess the issue, prioritise it according to risk and coordinate next steps with the reporter. Remediation timelines depend on severity, complexity and any third-party dependencies. Please give us a reasonable opportunity to address the issue before public disclosure.

## Rewards

Teecoms does not operate a bug bounty programme under this policy. No monetary reward is offered or implied for a report.

For related information, see our [security and compliance overview](/developers/security/).
