---
title: Invoice data structure and field mapping
description: NRS v1.1 schema reconciliation and populated adapter-generated samples.
version: 1.2
effective:
updated: 2026-12-10
status: published
pdf: 
---

# Invoice data structure and field mapping

The DigitalInvoice v1.2 schema maps the NRS v1.1 invoice field cards. All eleven mandatory top-level fields are required; goods and service classifications are conditional. The implementation additionally requires buyer details for B2B, B2G and G2B and billing references for credit and debit notes. Optional values are omitted when unavailable. All examples use fictional parties and IDs, not NRS-issued documents.

| File | Contents |
| --- | --- |
| [Invoice JSON Schema v1.2](/docs/digitalinvoice-nrs-invoice-schema-v1.2.json) | Required fields, conditional rules, populated example |
| [Field mapping v1.2](/docs/digitalinvoice-field-mapping-v1.2.csv) | NRS mandatory conditions, types, examples and code-list sources |
| [Reference data examples](/docs/digitalinvoice-nrs-reference-doc-examples-v1.1.json) | Non-exhaustive documentation entries; not authenticated snapshots |
| [B2B Multi Line Discount Vat](/docs/sample-payloads/digitalinvoice-b2b-multi-line-discount-vat-v1.2.json) | Populated adapter output |
| [B2C Simplified](/docs/sample-payloads/digitalinvoice-b2c-simplified-v1.2.json) | Populated adapter output |
| [B2G Invoice](/docs/sample-payloads/digitalinvoice-b2g-invoice-v1.2.json) | Populated adapter output |
| [Buyer Rn](/docs/sample-payloads/digitalinvoice-buyer-rn-v1.2.json) | Populated adapter output |
| [Complete Reference](/docs/sample-payloads/digitalinvoice-complete-reference-v1.2.json) | Populated adapter output |
| [Credit Note](/docs/sample-payloads/digitalinvoice-credit-note-v1.2.json) | Populated adapter output |
| [Debit Note](/docs/sample-payloads/digitalinvoice-debit-note-v1.2.json) | Populated adapter output |
| [G2B Invoice](/docs/sample-payloads/digitalinvoice-g2b-invoice-v1.2.json) | Populated adapter output |
| [Multiple Tax Categories](/docs/sample-payloads/digitalinvoice-multiple-tax-categories-v1.2.json) | Populated adapter output |
| [Service Invoice](/docs/sample-payloads/digitalinvoice-service-invoice-v1.2.json) | Populated adapter output |
| [Two Level Discount](/docs/sample-payloads/digitalinvoice-two-level-discount-v1.2.json) | Populated adapter output |
| [Vat Exempt](/docs/sample-payloads/digitalinvoice-vat-exempt-v1.2.json) | Populated adapter output |

## Reference data and arithmetic

Commercial invoice 381; credit note 380; debit note 384. Tax categories use uppercase codes, including EXEMPTED. Source endpoints and response entry fields are listed in the [API reference](/developers/api/). Invoice lines use HS or ISIC classifications and quantity codes; the schema and fixture checks validate populated data. Production preflight still requires authenticated resource snapshots. Example tax rates demonstrate arithmetic, not a tax determination.

The B2B goods and credit note use non-food riding horses and pack donkeys (HS 0101.29 and 0101.30, NRS HS resource). Rice (HS 1006.30, XBG) and live sheep (HS 0104.10, EA) are zero-rated in these examples, in line with the basic food/live livestock treatment in section 186 of the Nigeria Tax Act 2025. The distinct EXEMPTED resource example uses HS 2915.31, ethyl acetate, specifically the medical, veterinary and pharmaceutical raw materials and products entry in the NRS VAT-exemptions resource. This illustrates the documentation code, not a binding classification under current tax legislation; actual pharmaceutical supplies may be zero-rated. No sample applies STANDARD_VAT to that HS code. The mixed-tax example combines standard VAT and zero VAT; STAMP_DUTY remains a supported reference code, not a blanket tax applied to goods.

The credit-note specimen allocates the original invoice-level discount in proportion to the returned gross value: NGN 100,000.00 / NGN 1,600,000.00 = 6.25%. Returning one horse valued at NGN 600,000.00 therefore credits NGN 37,500.00 of the discount, leaving NGN 562,500.00 taxable, NGN 42,187.50 STANDARD_VAT (7.5%) and NGN 604,687.50 payable. The allowance is rounded to two decimal places.

The named B2C buyer has a unique fictional-format TIN because the NRS customer-party field cards require TIN when that object is supplied. An anonymous B2C invoice can omit the entire optional customer-party object. The named buyer has no purchase order. B2G and G2B reuse the same fictional government identity, and G2B uses its own fictional business and service IDs.

Sources: [NRS HS codes](https://einvoice.nrs.gov.ng/docs/resources/get-products-codes?version=1.1), [NRS service codes](https://einvoice.nrs.gov.ng/docs/resources/get-service-codes?version=1.1), [NRS VAT exemptions](https://einvoice.nrs.gov.ng/docs/resources/get-vat-exemptions?version=1.1), [NRS quantity codes](https://einvoice.nrs.gov.ng/docs/resources/invoice-quantity-codes?version=1.1), [NRS customer party](https://einvoice.nrs.gov.ng/docs/access-point-providers/sign/accounting-customer-party), [Nigeria Tax Act 2025, section 186](https://accountants.ng/acts/nigeria-tax-act-2025/186/).

## Complete reference invoice

```json
{
  "business_id": "6389237e-4f6e-4371-aece-aea5d2536df3",
  "irn": "DI20261211-A7F4C2D9-20261201",
  "issue_date": "2026-12-01",
  "due_date": "2026-12-31",
  "issue_time": "09:30:00",
  "tax_point_date": "2026-12-01",
  "actual_delivery_date": "2026-12-01",
  "payment_terms_note": "Payment due by the stated due date.",
  "invoice_type_code": "381",
  "invoice_kind": "B2B",
  "payment_status": "PENDING",
  "note": "Supply under agreed terms; values in Nigerian naira.",
  "document_currency_code": "NGN",
  "tax_currency_code": "NGN",
  "buyer_reference": "PROC-2026-0489",
  "order_reference": "PO-2026-0489",
  "accounting_supplier_party": {
    "party_name": "Aldercrest Agro-Industrial Trading Limited",
    "tin": "76348219-0001",
    "email": "accounts@aldercrest.example.com",
    "telephone": "+2348025550148",
    "business_description": "Livestock, food and specialist industrial supplies; contract cultivation",
    "postal_address": {
      "street_name": "24 Cedar Trade Avenue",
      "city_name": "Aba",
      "postal_zone": "450102",
      "lga": "NG-AB-ANO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "accounting_customer_party": {
    "party_name": "Meridian Grove Procurement Limited",
    "tin": "83419572-0001",
    "email": "procurement@meridiangrove.example.com",
    "telephone": "+2348035550193",
    "business_description": "Agricultural and equestrian supplies procurement and distribution",
    "postal_address": {
      "street_name": "18 Willow Commerce Road",
      "city_name": "Aba",
      "postal_zone": "450211",
      "lga": "NG-AB-ASO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "payment_means": [
    {
      "payment_means_code": "30",
      "payment_due_date": "2026-12-31"
    }
  ],
  "allowance_charge": [
    {
      "charge_indicator": false,
      "amount": 20000
    }
  ],
  "tax_total": [
    {
      "tax_amount": 60750,
      "tax_subtotal": [
        {
          "taxable_amount": 810000,
          "tax_amount": 60750,
          "tax_category": {
            "id": "STANDARD_VAT",
            "percent": 7.5
          }
        }
      ]
    }
  ],
  "legal_monetary_total": {
    "line_extension_amount": 830000,
    "tax_exclusive_amount": 810000,
    "tax_inclusive_amount": 870750,
    "payable_amount": 870750
  },
  "invoice_line": [
    {
      "invoiced_quantity": 1,
      "line_extension_amount": 650000,
      "discount_amount": 0,
      "discount_rate": 0,
      "fee_rate": 0,
      "fee_amount": 0,
      "item": {
        "name": "Recreational riding horse",
        "description": "Adult trained riding horse, not for food or breeding",
        "sellers_item_identification": "HORSE"
      },
      "price": {
        "price_amount": 650000,
        "base_quantity": 1,
        "price_unit": "EA"
      },
      "hsn_code": "0101.29",
      "product_category": "Horses; live, other than pure-bred breeding animals"
    },
    {
      "invoiced_quantity": 1,
      "line_extension_amount": 180000,
      "discount_amount": 0,
      "discount_rate": 0,
      "fee_rate": 0,
      "fee_amount": 0,
      "item": {
        "name": "Rice cultivation service",
        "description": "Contract crop cultivation per agreed work package",
        "sellers_item_identification": "RICE-SVC"
      },
      "price": {
        "price_amount": 180000,
        "base_quantity": 1,
        "price_unit": "EA"
      },
      "isic_code": "0112",
      "service_category": "Growing of rice"
    }
  ],
  "payee_party": {
    "party_name": "Aldercrest Agro-Industrial Trading Limited",
    "tin": "76348219-0001",
    "email": "accounts@aldercrest.example.com",
    "telephone": "+2348025550148",
    "business_description": "Livestock, food and specialist industrial supplies; contract cultivation",
    "postal_address": {
      "street_name": "24 Cedar Trade Avenue",
      "city_name": "Aba",
      "postal_zone": "450102",
      "lga": "NG-AB-ANO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "bill_party": {
    "party_name": "Meridian Grove Procurement Limited",
    "tin": "83419572-0001",
    "email": "procurement@meridiangrove.example.com",
    "telephone": "+2348035550193",
    "business_description": "Agricultural and equestrian supplies procurement and distribution",
    "postal_address": {
      "street_name": "18 Willow Commerce Road",
      "city_name": "Aba",
      "postal_zone": "450211",
      "lga": "NG-AB-ASO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "ship_party": {
    "party_name": "Meridian Grove Procurement Limited",
    "tin": "83419572-0001",
    "email": "procurement@meridiangrove.example.com",
    "telephone": "+2348035550193",
    "business_description": "Agricultural and equestrian supplies procurement and distribution",
    "postal_address": {
      "street_name": "18 Willow Commerce Road",
      "city_name": "Aba",
      "postal_zone": "450211",
      "lga": "NG-AB-ASO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "tax_representative_party": {
    "party_name": "Northfern Trading and Advisory Limited",
    "tin": "RN-847789",
    "email": "accounts@northfern.example.com",
    "telephone": "+2348075550162",
    "business_description": "Agricultural procurement and commercial advisory",
    "postal_address": {
      "street_name": "31 Northfern Lane",
      "city_name": "Aba",
      "postal_zone": "450102",
      "lga": "NG-AB-ANO",
      "state": "NG-AB",
      "country": "NG"
    }
  },
  "accounting_cost": "CC-AGRI-001",
  "invoice_delivery_period": {
    "start_date": "2026-11-28",
    "end_date": "2026-12-01"
  },
  "dispatch_document_reference": {
    "irn": "DI20261101-A7F4C2D9-20261101",
    "issue_date": "2026-11-01"
  },
  "receipt_document_reference": {
    "irn": "DI20261101-A7F4C2D9-20261101",
    "issue_date": "2026-11-01"
  },
  "originator_document_reference": {
    "irn": "DI20261101-A7F4C2D9-20261101",
    "issue_date": "2026-11-01"
  },
  "contract_document_reference": {
    "irn": "DI20261101-A7F4C2D9-20261101",
    "issue_date": "2026-11-01"
  },
  "additional_document_reference": [
    {
      "irn": "DI20261101-A7F4C2D9-20261101",
      "issue_date": "2026-11-01"
    }
  ],
  "billing_reference": [
    {
      "irn": "DI20261101-A7F4C2D9-20261101",
      "issue_date": "2026-11-01"
    }
  ]
}
```


The B2B, B2C and credit-note specimen generator consumes these published v1.2 JSON files directly. Quantity units reflect the supplied NRS examples and changelog (including LTR, XBG, KGM and EA); resource excerpts do not establish that an authenticated full catalogue has been retrieved.
