---
title: DigitalInvoice API documentation
description: NRS v1.1 system integrator and access point reference; DigitalInvoice ERP and browser interfaces.
version: 1.3
effective:
updated: 2026-12-10
status: published
pdf: /docs/digitalinvoice-api-documentation-v1.3.pdf
---

# DigitalInvoice API documentation

**Teecoms Integrated Solutions Limited · DigitalInvoice · Version 1.3 · 10 December 2026**

Teecoms is completing NRS accreditation. Examples use test data. Calls to NRS MBS are enabled after NRS issues Teecoms' credentials.

## 1. Integration architecture and authentication

DigitalInvoice maps taxpayer invoice data to the NRS v1.1 schema, prepares an IRN, validates, signs, confirms and retrieves the invoice using the configured MBS service. Access Point Provider (APP) exchange is a separate interface. See the [architecture](/developers/architecture/) for the system context. ERP OAuth access supports existing read operations and the dedicated SI source-document write routes described in section 6. Browser sessions retain the native accounting workflow. The protected inbound APP receiver stores notifications for gated sandbox processing.

NRS base URL: the HTTPS origin assigned by NRS, represented as `NRS_BASE_URL`. Each request sends `x-api-key` and `x-api-secret` server-side; JSON requests use `Content-Type: application/json`. DigitalInvoice API root: `https://api.teecomsintegratedsolutions.ng/digitalinvoice-server/api`. Do not reuse NRS credentials as ERP credentials.

## 2. Reference data

Use `GET NRS_BASE_URL/api/v1/invoice/resources/{resource}` with the NRS headers. The following entries are from the supplied NRS documentation; they are not authenticated snapshots and are not exhaustive. The backend accepts bare lists and `code/data` envelopes, normalises keys, and requires authenticated snapshots for production preflight.

| Resource | Invoice field | Response entry fields |
| --- | --- | --- |
| invoice-types | invoice_type_code | code, value |
| tax-categories | tax_total[].tax_subtotal[].tax_category.id | code, value |
| payment_means | payment_means[].payment_means_code | code, value |
| currencies | document_currency_code; tax_currency_code | symbol, name, symbol_native, decimal_digits, rounding, code, name_plural |
| invoice-quantity-codes | invoice_line[].price.price_unit | code, name, description |
| hs-codes | invoice_line[].hsn_code; product_category | hscode, description |
| services-codes | invoice_line[].isic_code; service_category | code, description |
| vat-exemptions | exemption classification | heading_no, harmonized_system_code, tariff_category, tariff, description |
| states | postal_address.state | name, code |
| lgas | postal_address.lga | name, code, state_code |
| countries | postal_address.country | name, alpha_2, alpha_3, country_code, iso_3166_2, region, sub_region |

### GET /api/v1/invoice/resources/invoice-types

Response format (per NRS documentation):

```json
[
  {
    "code": "380",
    "value": "Credit Note"
  },
  {
    "code": "381",
    "value": "Commercial Invoice"
  },
  {
    "code": "384",
    "value": "Debit Note"
  }
]
```

### GET /api/v1/invoice/resources/tax-categories

Response format (per NRS documentation):

```json
[
  {
    "code": "STANDARD_GST",
    "value": "Standard Gst"
  },
  {
    "code": "REDUCED_GST",
    "value": "Reduced Gst"
  },
  {
    "code": "ZERO_GST",
    "value": "Zero Gst"
  }
]
```

### GET /api/v1/invoice/resources/payment_means

Response format (per NRS documentation):

```json
[
  {
    "code": "10",
    "value": "Cash"
  },
  {
    "code": "20",
    "value": "Cheque"
  },
  {
    "code": "30",
    "value": "Credit Transfer"
  }
]
```

### GET /api/v1/invoice/resources/currencies

Response format (per NRS documentation):

```json
[
  {
    "symbol": "$",
    "name": "US Dollar",
    "symbol_native": "$",
    "decimal_digits": 2,
    "rounding": 0,
    "code": "USD",
    "name_plural": "US dollars"
  },
  {
    "symbol": "₦",
    "name": "Nigerian Naira",
    "symbol_native": "₦",
    "decimal_digits": 2,
    "rounding": 0,
    "code": "NGN",
    "name_plural": "Nigerian nairas"
  }
]
```

### GET /api/v1/invoice/resources/invoice-quantity-codes

Response format (per NRS documentation):

```json
[
  {
    "code": "10",
    "name": "group",
    "description": "A unit of count defining the number of groups"
  },
  {
    "code": "11",
    "name": "outfit",
    "description": "A unit of count defining the number of outfits"
  }
]
```

### GET /api/v1/invoice/resources/hs-codes

Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": [
    {
      "hscode": "0101.29",
      "description": "Horses; live, other than pure-bred breeding animals"
    },
    {
      "hscode": "0101.30",
      "description": "Asses; live"
    },
    {
      "hscode": "0104.10",
      "description": "Sheep; live"
    },
    {
      "hscode": "2915.31",
      "description": "Ethyl acetate"
    }
  ]
}
```

### GET /api/v1/invoice/resources/services-codes

Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": [
    {
      "code": "0112",
      "description": "Growing of rice"
    },
    {
      "code": "0114",
      "description": "Growing of sugar cane"
    }
  ]
}
```

### GET /api/v1/invoice/resources/vat-exemptions

Response format (per NRS documentation):

```json
[
  {
    "heading_no": "29.15",
    "harmonized_system_code": "2915.31",
    "tariff_category": "MEDICAL, VENTIRINARY AND PHARMACEUTICAL RAW MATERIALS AND PRODUCTS",
    "tariff": "Ethyl acetate",
    "description": "Saturated acyclic monocarboxylic acids and their derivatives."
  }
]
```

### GET /api/v1/invoice/resources/states

Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": [
    {
      "name": "Abia",
      "code": "NG-AB"
    },
    {
      "name": "Adamawa",
      "code": "NG-AD"
    }
  ]
}
```

### GET /api/v1/invoice/resources/lgas

Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": [
    {
      "name": "Aba North",
      "code": "NG-AB-ANO",
      "state_code": "NG-AB"
    },
    {
      "name": "Aba South",
      "code": "NG-AB-ASO",
      "state_code": "NG-AB"
    }
  ]
}
```

### GET /api/v1/invoice/resources/countries

Response format (per NRS documentation):

```json
[
  {
    "name": "Afghanistan",
    "alpha_2": "AF",
    "alpha_3": "AFG",
    "country_code": "004",
    "iso_3166_2": "ISO 3166-2:AF",
    "region": "Asia",
    "sub_region": "Southern Asia",
    "intermediate_region": "",
    "region_code": "142",
    "sub_region_code": "034",
    "intermediate_region_code": ""
  }
]
```

Invoice type codes: **381 Commercial Invoice, 380 Credit Note, 384 Debit Note**. The NRS invoice-type summary and JSON examples differ for certain secondary types; the JSON list is used for the documentation snapshot. Tax identifiers include `STANDARD_VAT`, `EXEMPTED`, `WITHHOLDING_TAX`, and `STAMP_DUTY`. Preserve leading zeroes in classification codes. The official HS response uses `hscode`; `alpha_2` is the country code.

## 3. IRN and QR

IRN = alphanumeric invoice number + hyphen + eight-character NRS service ID + hyphen + invoice issue date (`YYYYMMDD`), maximum 80 characters. Example: `DI20261211-A7F4C2D9-20261201`. The timestamp in the QR is a Unix timestamp in seconds, separate from the issue date. Obtain `crypto_keys.txt` from the taxpayer portal; decode its Base64 public key to PEM, retain the certificate string, encrypt the compact JSON object `{"irn":"IRN.timestamp","certificate":"certificate string"}` with RSA PKCS#1 v1.5, Base64-encode the ciphertext, and render the result as a QR. RSA-2048 yields 344 Base64 characters. Store credentials encrypted; do not publish real keys. Production verification remains subject to the evidence gate; the QR does not itself prove NRS issuance. See [QR specimens](/developers/samples/).

## 4. System integrator lifecycle

Each row is relative to the NRS HTTPS origin; the full request URL is `NRS_BASE_URL` plus the path. All requests use the NRS headers specified in section 1. GET calls have no request body. Error response format is in section 7.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /api/v1/invoice/irn/validate | Validate generated IRN |
| POST | /api/v1/invoice/validate | Validate full invoice |
| POST | /api/v1/invoice/sign | Create (sign) invoice |
| GET | /api/v1/invoice/confirm/{irn} | Confirm state |
| GET | /api/v1/invoice/download/{irn} | Retrieve encrypted invoice |
| PATCH | /api/v1/invoice/update/{irn} | Update payment state |

### Validate IRN

The supplied documentation describes IRN generation, but not the IRN validation request contract. The existing adapter sends the following body; verify this route and its field names with NRS before use.

```json
{
  "business_id": "6389237e-4f6e-4371-aece-aea5d2536df3",
  "irn": "DI20261211-A7F4C2D9-20261201",
  "invoice_number": "DI20261211"
}
```
A success response for this endpoint is not established by the supplied source.

### Validate invoice

`POST /api/v1/invoice/validate` — full populated adapter-generated reference invoice.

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
Response format (per NRS documentation):

```json
{
  "code": 201,
  "data": {
    "ok": true
  }
}
```
The supplied document also shows HTTP 200 on its separate validation page. The adapter recognises both success statuses and rejects error results.

### Create (sign) invoice

`POST /api/v1/invoice/sign` — same schema and full populated request body as validation. No separate CSID or QR is promised by the response.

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
Response format (per NRS documentation):

```json
{
  "code": 201,
  "data": {
    "ok": true
  }
}
```
### Invoice field table (validate and sign)

The [complete mapping CSV](/docs/digitalinvoice-field-mapping-v1.2.csv) supplies nested field types, mandatory conditions, examples and source fields. Top-level requirements are reproduced here.

| Field | Type | Mandatory | Meaning / example |
| --- | --- | --- | --- |
| business_id | string | Y | 6389237e-4f6e-4371-aece-aea5d2536df3 |
| irn | string | Y | DI20261211-A7F4C2D9-20261201 |
| issue_date | string | Y | 2026-12-01 |
| due_date | string | N | 2026-12-31 |
| issue_time | string | N | 09:30:00 |
| tax_point_date | string | N | 2026-12-01 |
| actual_delivery_date | string | N | 2026-12-01 |
| payment_terms_note | string | N | Payment due by the stated due date. |
| invoice_type_code | string | Y | 381 |
| invoice_kind | string | Y | B2B |
| payment_status | string | N | PENDING |
| note | string | N | Supply under the agreed purchase order; values in Nigerian naira. |
| document_currency_code | string | Y | NGN |
| tax_currency_code | string | Y | NGN |
| buyer_reference | string | N | PROC-2026-481 |
| order_reference | string | N | PO-2026-481 |
| accounting_supplier_party | object | Y | Populated object |
| accounting_customer_party | object | Conditional | Populated object |
| payment_means | array | N | Populated list |
| allowance_charge | array | N | Populated list |
| tax_total | array | Y | Populated list |
| legal_monetary_total | object | Y | Populated object |
| invoice_line | array | Y | Populated list |
| payee_party | object | N | Populated object |
| bill_party | object | N | Populated object |
| ship_party | object | N | Populated object |
| tax_representative_party | object | N | Populated object |
| accounting_cost | string | N | CC-AGRI-001 |
| invoice_delivery_period | object | N | Populated object |
| dispatch_document_reference | object | N | Populated object |
| receipt_document_reference | object | N | Populated object |
| originator_document_reference | object | N | Populated object |
| contract_document_reference | object | N | Populated object |
| additional_document_reference | array | N | Populated list |
| billing_reference | array | Conditional | Populated list |

### Confirm invoice

`GET /api/v1/invoice/confirm/{irn}`. No request body; IRN is the path parameter. Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": {
    "issue_date": "2026-12-01",
    "due_date": "2026-12-31",
    "sync_date": "2026-12-02",
    "payment_status": "PENDING",
    "transmitted": false,
    "delivered": true
  }
}
```
The response contains no IRN; retain the requested identifier and check the response fields and issue date.

### Download invoice

`GET /api/v1/invoice/download/{irn}`. No request body. Response format (per NRS documentation), with locally generated encrypted test data:

```json
{
  "code": 200,
  "data": {
    "iv_hex": "0123456789abcdef0123456789abcdef",
    "pub": "ExamplePublicKey12345678",
    "data": "jJtCRL9t_m5H5N38zhcclGjX-AL62l1k3ZUDoHmcnRRVHQkvYZcMXscEHmbPRVFsYn5M--aXr9Zc6OH4T14f_RIUGThO5ivuKNyRyC68oIwhqmSUUPDNpfjoMqfTdrmmD6NwTe1N8D9xjALR1Tcsf4ROqy_NKxYkDalenlOXGN1XqE8XHCp0usOnTliAHQqVpSUJAyPeOOoVyU5ehE9j7LSiRMqLEnI79FfkeVGv6tkfmA9U8LMmfhPZQWUehxxq5Gl51a3VCn0nNXZq9iILDAuo7EWvGiHdPajNK8_uwnOqjisxuksVB-RViyoYD3g54t5YOqVjL3vC3hwv1bd86Gq-dQQ9uy38fI6lxhBPnKXT8d9Pda-bEAmydn-MCaC1L-MnMRtz8QsoJBxoOI-r30N0a9of8QzKiaDQNgut8ICOHhY78UjTXQjX4EAkqSm33qemRMmZNZc4dN-4NTrGEL73wFnP0YlyTFuX4xZ6rZsEntohsQ_sxDexyiqXg3CqbGLGnPK1Klazuj2ujvBvX1uDxInVIIRptyHGe7fPrC5N1R3drU4UQz7O2eVkA5vNI6IhJSITcb1wTTEv41J9HAQhIcP1zO_y74fWZdRJNx_-k2SNR-VQ2zYNp_yo56ffWwoRKGCWyV8eoHMsOxsrw4xxD2AMOGItYlMoEVQa3KEaXx8HZdBE4JkXsFKSmEWW5mKoqPDencle_FgEGMPqXr7BL9YMMkFqpNGCDZh8Z9tveAs5OxPTfUWwMnYadM2QvdOtDOpa92JUwJ3JaRQ_2MoKJ7Kur6F72m3PSJrPgrzvNqlkZyiIuKRiLF6Aq4eTHTaotcQ-ID0veqRmKOfm0lTr2H7ynI6Nl0jBbl7Ow51pdCd0bjc7GLPuPYHIb4dMous9C3p3geu3-rh0Pnkc-OdNpeUUtBZBf94azaQ1KdBKcfCg-8MvbgvwEgcjRNAxIslJ3ADemDywJoDn6RQVwe1fX_0hgoHnLoKc-6OGKJCdSiw016QYgD-t4dRj7aCzT1-dEU0f-jjaRLmN7GzuFE1hDjKZBr-_mzgYc9B1r43h8pdn_ScPh6C8QYQvzeR3rTh60Tzh-RK42tIhDrzJ72IOV6A2NXl-HvbSwkjLpjAgPsbHLo5ytY7sRroxBWmolRWMCoVmC6jGAf8n7lsv9aIOKgbL22occRweJuIy9Bbe3UzTy2vuLu6kjG4LdBtPWyZGsSnnwiVjGIHY4m8TYa6YqvAq-RWj-N_bo94O_jpGlGhbYrRf3j7DPrpOXZhLniTnzAbotq_1gF4QGyqdCF4Yui3LlV8h2FeGj4c-lcBc7CjvcCfbRQX9hoPcPXzZet2cw8uzaZPQBdyiOWY00FPGoDpn5stqubgWYzY2m_lCfy6QYu5coAaApSqz3Va4NHl6_sYs3jO24DbIJMdXHhmuLjzS5CeB8_YmKLK068ZHckJj3XTapY5hmaSyqlp6h4yOVksbX4zdN_Z3kjPHgWgVfeKcF_45nsmezIsOJR6a1NdfoXT8FuqzLpVHVmsbsBo1D329CMcY1QgwYPLH17LAL41njIxFTeJD-9YFUPJWhUueUEGw2f15ST9MkxhAn0RqU8X0J9iFBGE9e6-YuQrt4xrAYVIdscw9wdjcI4IHuRj56m84eP98G2L73eOGWpaCYIh3FoCD8EYIL0fKafcOzQ8RpUf5zyHHiyxFdJp39rTi0XGoAhDwFOX7qbXavj8_KQg3xA7yDg7E_N2rGUC8lHlIvDsW2TZ3pA5XPdcHts4nttjFIrJc4kfHNqk7ifYRSBBpMIfwPXFQ8L9wFvvk4ecH82q6fW3MuyxLHtiIwnbQSEE3WYV-EO-uPYgob8ZdDD5mVkg3OTv8-KI3l8NHK2lLJG7I4t6nRGPQHplsGOuknyybCRMeJaZP9grSWx-yBkO_Vuo3Rq1hStfCTC2NgR3IxqVx0hW3FSdLbhMlLN8ent8MVVMm_5w2kSmsZsoRG14kA0zx_TqhOBFxk6HF7oBs9Z1BeB1zecv1qQXdJFjjuHP3303GdXL2_3McjT-RbLWjKmq6I8hOQgKp8Cf-IHz3AN2Gww-NFHNihXkb3_edVdxMHykP0szAtN2SppBg4blFc7Rre4YV6UzjzGV_xe2EjCxooI54_5xTDGpVnIalQn74GhUCSxLkW1_9Lo2z-e558-ndteC2IhGtHCEqqG18dgvZwCvcHlDnvM_qlYCDey12PDtz_1vllrlA-3vLi4xOkOL0eD_PJ0plGvKvEniWCsTGvbQ46Xrg9F43bFZ8C-X2ebXtQ0w4ywqTsXUlGG_W1JxCyxKdBbGJ7zCH2bcKANgdPJrm6lVNG6XxMZDpb6xLooqwnKbBsQVEnrXcVPeer6RCePuEtTVLEPIFK9ffHoSl5mVMb9D865Puo4Wg020GCiEwiREPqOQYdbFnLiFIZjrSXnKvaZIhWwKn63amFrTKp0wZ8T1hmMvBQGUzJViRKVUFUmk-lCJC_NzRHlhkFcHNvvLj3ETF0B6Hnfn26LzIbPbAtcqrPXc_FTNycJY7UNHf8JyZ-TTDjcdGSgBHMpbBWA7EOowJdYBFRlRLM8_10JYlEcMfEKDvif2y576k7pmFqpscwXqMHpo3aB4eblOVqkIdSeVLdn8TxDv0utdDpjJreo0qlugMKoAPL948GAFXc2nDp7Kfr8Cv5ixtEA2fSPJjvsFVW48YUko82FaxobyigvugVK52bUqbWIYRDfZ9j9BBjUogqIF0K2ZDmFBqMfjptUuLj6_ufcX_v7k1FFPUpuoSyrKsSafPWabmD3LgaUCrNjFYnUEW6-OeQ6M2X98YuwRTNVA1i6K3SPn_3jI9XLEafV_Ey4hDlk8H4pvAPmvmMFe5Riqzo4hhhPZiaoDyGJ9IHNpGWkQHp8LD7kuQtHFl7b_wXAS91iRBV7wzsKeqoLmPqGFCl-bO2qwkBAdmHDIdBl4btghYqPgyFMGi9AzF7ePy1istJ3sSw82Sb2q52ROjDg2DoFNfi3iY-V0F5Yexomdb-bI7hL2kd7i0Za_T2zdNrp5ORI2F1eB1GWn-gi30rViQWnyzabG_Rax3HAfRez8oPf6qDZ40i3to76BIkWuVgAROb3AgrZaaK96ZQ749_Yn38C7y3ZwNZZEX2NPizkWeWFe5SFeiTjFVXmSAcPnFrqZ-zO3KfoAkPWfctXCBj5a0KsH0QDHjQoQUj3TV3gaZ7eGoYMcCx2jBS6DtWk7TtPyT-nkL499QsUxmfOvyQQEtKEH3j_oRH_-P0L1L2Ll7zVMe5LHJgR6oJf1wIKlGL94BqElkzlOC7ebg53Umf_pnO59vkWo4S6sEU4bPS_MqsppMNqqOF2-ABjGG8POWAaACDOO7wv1N75CSckRk0lOECir1JAZpagbO-R-gG-a3b7PXrQse1MUafm9K3PSEH0nIGxqHcXFGQpvXWFXRjxNM0eN3m_fHSx5bo9Bm4hnlgjbihhPVoVSzWG26ARONQr5TzRuIGK1zy1RKumRuKV9FZwEIWoQ673lr3qFZ7YD4a6e5fjQJqrFXXIVyiD5tFlmMNUO1KusSWrepKBwXrTngvtVu-Chb-BLkOfcnXEJjjvkmFccB3XSgPTvPWX0Qxz1Db2rRx-inayUJHUUSJVuKovXtPjQvHZT2nJ4SalhvW6jrMrYKegD82E6X-n4Dd_NbwhEFhSXP5klvgI82x9k-BXiIEdXBKhGoLPDDBOx1-6Rt4azfAXVer1gi5YLqObU-wdKklFZ6srEy81pVKCMnMQv5W6x-7LwGsYPK3s3dIVM0bQkyL_xAFAsiV14_a02P-YrD6WNsjGryDvX66gbMBA5LV8grGSMEZSuzpvoXsb_UnI5Sy6ivRA6MGJT8hbG0h3im6TZvTzNEehdDUSlU-ionMlZTNwtnRT_YVrHeaqZx4Fjh1KnPwFxHXCayb6qbbDL4g1jgbVZr7mZeM_eI339suocxmMY2rHcfZmBeK4amAAh0FB1T_7jzLfqB10RXgsbDIssjrZP8_ZC11925smsjetr5OfV4mLNM89qjtJtkZsCgMi4hy0NErOXmE-v55JENew6p74YGfPjEskS4HrgkamDmgKhKQA4kgglaMYWtGT0tkMjYpFScy1uSt2yUE-gHmJwotl1zRv28STryBnE9l3JglYRqh5msIQ2vJsddpXs_CNnkpwikAWh6GmctcSGwYfx85l2hO_8T01miXRmcr-lOLZPviE1MuGa51TDas6m1V0oSmDy5rYTExjXqtrhAiuicFbUeVovMQTOKqV_-p4LxT-OqbEflbxPzTeobvu8ZcRKxNhbeCCOzVGiFN9VaonDPTSsNfPLs4sZG8sLOOSqmiKi9HG1Zrjwvwa3zhbQdo8qSa3x_5Xd_iU6St5VlvbU8puckNBV01bfuOuqD6kr7EiYHPENALaX0jZnvdoczfGvOnftUfwvtyJRuPRkMXBkGl60-Cx3K1ibYCLaHlh2aSdQAWPsk2YwhpFQpb153KkIazL4EVe1wW6tRibZRRYDxVU7tsPro96EOnlrF06c5i614qv0tYPWMR-Bv29rIM9ZaFRfKoCb6JkrHnfiPKkC_t6hB96XOw_IaS9KA8b4tB0vAW6rziqQYigHCl643FJsQ4Apyp3EAWwaEg1luNHGCpmJoZSvp8OcFk-iImxCgfneAAHJkzwp1WNuqlCzFVzMh8uYqtSn-HYA8H1I-abuaqoBMM1K1UtH5ytBrkmcNgOkLfTNrJVoTarl1alivAg_zGxG_WOSblALDY0yaqgSz8lV7QVLJarD_VEuElrPlT1Y40nCfRCnwyHTRAK4YjLbS0SM9-6tPWacRP86dL2EzqqZNS24F_Y2dBt0NNw42M2q11R1XQ4No3LBoV8REDKATgqEVq7HZ6T3qEjK4IdlSSGp7IILp5gTe5DtSbmrrTAu0tncrShJU4_EPuZlvp6TFpyDkreQL8iO0zVAgaa8V7iUlaYHldbFVZ2ZM5Q2HlOAkzzT0Er7L21_LlBJUJQ4GkQ0Uj035dCMTyNwowbtcATkQ-PzHjt7yYI0kGoloIlANhlqtMa1b2HprpaSHaSJWNRsfeNfbav2F9AmJXmFOJNbiqR9oU-8i0ApJ4FMU41jsR2c6Yx3c4NFF2tSUarJR4R1epnJ-tbQbARWoNWnj3yFh_LnWDpm-6rdHLMics_bGWBrbT5OI1NSfcaRuXk1Sx0rGcw4eIVktau9eRzfkvazTi8PqHsGm3PTx4vgLoKh__V6HzgDJxwZT91AzgHKtVslSK2z2OKvtUJ3GQx7D76jTpeokC-5cdTA4Pha1QBYwa2bL7jsgmiEby-eVtxhcoJaw-qCb1KA1t2lBkuL5Qog-aMlw9k1vD221zN_SgaDQi_Dj3dU5BhVxnFks7oq_UTv3Av4zteMg6lFTIAmeNxW0gzrXsT-rg0ZiudFMDdxf5rsmrmcfmYmuXsYuX9wSl-UhVbIbZWFUtppsvCdtD8DL57yffUgtxG75LGAnghM_Z4_ovEv1xN9_-bZsnIXYBkfs9lWTWfayYWQgG1Z-Asb8m9lbS_P-G8DDUlKuaLkYYfKk3HxLUXfJ1vr8pNPHLk5D0zYWkLqitk6RiMJh_ZOMBtkfm-JU8TER6UyZNK0iTS-VnTCM57KeaN1lh09fd6LpnKPI24lnBWKcqm5IpKptWAI2zMF1C4HpTUnyvNC5j7HDAjvmWpnP4_mmazPLhs4N41OJxm402_Oa__Mqi0oQCU7B71wEQ8U_XqEt1qpu2gVYaFpk0JgRkwpzR3CpFCNQzKBiVUn-QthMIPdb3nERycym-WbvWEmvCuNO9CwAiQe1EP4RJgJApQvKupXbP9jwW4BTnwUFeoLiTcHGDfM1JH4QSnCJeMTrX6HK7x4c8yx_ZDKKBwsCmzLs-erGQN0cNcCkNmc95ZTGM7lk5cPnN44ZMMDTk4W5_mNjzOXX1lwI0tETEFBcFh0QOWFDqdmViloj96YIe1Z5x0qKerpq_W3g-EJx1yL70s34mq9WhPP_tNlXtiJhy5EZT2aibKE8i68TFmZ6EPZ9KFKAuUNEUYDSQwFp3QBpOaKjeM0Hg-ykagQp_mZEDFe_Qadsbr5--c7nQLj3GZrjzcxOwfYBRzlv_FsWoo9PnjQBXaqARM_6H03jnCz8h8zeMqOHwtCdqKlSMYz2eZZaZwjhGkf7CZszUmuN5hhXjkOayz_n60E8H4QzSPkpA-jaTyajzO6gnlgx9RHZpRN2rHlAhcbZUDVcHyO-k2Or5emn4dQFc4Wc_ZqmwdU76xi5Wg_34eqhJ7Io1lkNwFLQysgifZE"
  }
}
```
`iv_hex`: hexadecimal IV decoded to 16 bytes; `pub`: key prefix; `data`: Base64-URL ciphertext. The AES-256-CFB key is the `pub` string followed by the first hyphen-separated segment of the API key UUID (here the fictional segment is `55ca14d0`). Decode strictly, decrypt and check the invoice identity against the request. The supplied documentation's sample IV is malformed; the example above uses a valid IV.

### Update payment status

`PATCH /api/v1/invoice/update/{irn}` — payment status is PENDING, PARTIAL, PAID or REJECTED. Amount is required for PARTIAL, reference is optional. PAID omits amount.

```json
{
  "payment_status": "PARTIAL",
  "amount": 4000,
  "reference": "PAY-2026-001"
}
```

```json
{
  "payment_status": "PAID",
  "reference": "PAY-2026-002"
}
```
Response format (per NRS documentation):

```json
{
  "code": 200,
  "data": {
    "ok": true
  }
}
```
### Credit and debit notes

Use type 380 or 384 respectively, with a populated `billing_reference` containing the original IRN and issue date. See the [credit note JSON](/docs/sample-payloads/digitalinvoice-credit-note-v1.2.json) and [debit note JSON](/docs/sample-payloads/digitalinvoice-debit-note-v1.2.json).

## 5. APP exchange

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/v1/invoice/transmit/self-health-check | Check registered webhook readiness |
| GET | /api/v1/invoice/transmit/lookup/{irn} | Lookup invoice and parties |
| GET | /api/v1/invoice/transmit/lookup/tin/{tin} | Lookup taxpayer |
| POST | /api/v1/invoice/transmit/{irn} | Initiate exchange |
| PATCH | /api/v1/invoice/transmit/{irn} | Acknowledge receipt |
| GET | /api/v1/invoice/transmit/pull | Pull invoice |

The exchange page specifies these methods and paths but does not provide a complete request/response schema for each. No unspecified fields or successful responses are asserted here. Register an HTTPS POST webhook in the APP Developer section. Incoming notification format (per NRS documentation):

```json
{
  "irn": "DI20261211-A7F4C2D9-20261201",
  "message": "TRANSMITTING"
}
```
Messages may be TRANSMITTING, TRANSMITTED, ACKNOWLEDGED or FAILED. The receiver must respond HTTP 200, deduplicate events and log/retry processing; acknowledge and pull via the gated client. DigitalInvoice stores incoming events through its protected APP receiver; a separately enabled sandbox worker performs acknowledgement and pull. Complete transmission requires acknowledgement by all parties.

## 6. DigitalInvoice ERP integration

The ERP SI endpoints accept NRS-named documents from authenticated accounting systems. They store an immutable, organisation-scoped source-document snapshot in a dedicated SI registry, not a native accounting invoice or ledger posting. Existing native approval and posting rules remain unchanged. OAuth scopes are granted by the workspace administrator. Examples below are **DigitalInvoice response formats**, not responses received from NRS.

| Method | Route | Scope / behavior |
| --- | --- | --- |
| POST | /integrations/v1/invoices | invoices.write; invoice preparation; 201 |
| POST | /integrations/v1/invoices/{id}/submit | invoices.write; credit notes also require credit_notes.write; 202 |
| GET | /integrations/v1/invoices/{id}/nrs | nrs:read; local lifecycle timeline |
| GET | /integrations/v1/invoices/{id}/download?format=json or pdf | invoices:read; credit notes also require credit_notes:read |
| PATCH | /integrations/v1/invoices/{id}/payment | payments.write; local payment status |
| POST | /integrations/v1/credit-notes | credit_notes.write; linked source invoice; 201 |
| GET | /integrations/v1/resources/{name} | resources.read; dated reference list |
| POST | /nrs/webhook/{token} | public HTTPS endpoint; secret path token and approved IPs |

Every ERP request uses `Authorization: Bearer <token>`; JSON writes also use `Content-Type: application/json`. Create and payment writes require `Idempotency-Key` (client-generated 1–128 safe characters; use a UUID). Same client, scope of operation, key and equivalent body return the original result; a changed body with the same key returns 409. A unique invoice number/IRN collision returns 409. Tenant identity comes exclusively from OAuth. Documents are referenced by opaque `si_` IDs; they are not native invoice IDs. Request bodies are limited to 1 MB; responses use no-store and rate limiting.

### Create an ERP invoice — POST /integrations/v1/invoices

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| invoice_number | string | Yes | Alphanumeric, 1–60 characters |
| issue_date | YYYY-MM-DD | Yes | Used to generate IRN |
| business_id, irn | server assigned | Omit | Derived from the authenticated organisation's NRS profile |
| invoice_type_code, invoice_kind, document_currency_code, tax_currency_code | string | Yes | Official reference values |
| accounting_supplier_party | object | Yes | Supplier tax identifier must match the organisation |
| accounting_customer_party | object | Conditional | Buyer details for B2B/B2G/G2B |
| tax_total, invoice_line | array | Yes | Populated and reconciled |
| legal_monetary_total | object | Yes | Reconciled monetary values |
| billing_reference | array | Conditional | Credit/debit note references in same organisation |
| other NRS fields | per schema | Conditional/optional | See full invoice mapping and schema |

Request example (include an Idempotency-Key):

```json
{
  "invoice_number": "DI20261201",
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
  "buyer_reference": "PROC-2026-0481",
  "order_reference": "PO-2026-0481",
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
      "amount": 100000
    }
  ],
  "tax_total": [
    {
      "tax_amount": 112500,
      "tax_subtotal": [
        {
          "taxable_amount": 1500000,
          "tax_amount": 112500,
          "tax_category": {
            "id": "STANDARD_VAT",
            "percent": 7.5
          }
        }
      ]
    }
  ],
  "legal_monetary_total": {
    "line_extension_amount": 1600000,
    "tax_exclusive_amount": 1500000,
    "tax_inclusive_amount": 1612500,
    "payable_amount": 1612500
  },
  "invoice_line": [
    {
      "invoiced_quantity": 2,
      "line_extension_amount": 1200000,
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
        "price_amount": 600000,
        "base_quantity": 1,
        "price_unit": "EA"
      },
      "hsn_code": "0101.29",
      "product_category": "Horses; live, other than pure-bred breeding animals"
    },
    {
      "invoiced_quantity": 1,
      "line_extension_amount": 400000,
      "discount_amount": 0,
      "discount_rate": 0,
      "fee_rate": 0,
      "fee_amount": 0,
      "item": {
        "name": "Pack donkey",
        "description": "Adult working donkey for non-food transport",
        "sellers_item_identification": "DONKEY"
      },
      "price": {
        "price_amount": 400000,
        "base_quantity": 1,
        "price_unit": "EA"
      },
      "hsn_code": "0101.30",
      "product_category": "Asses; live"
    }
  ]
}
```
HTTP 201 response:

```json
{
  "status": "success",
  "data": {
    "id": "si_0123456789abcdef0123456789abcdef",
    "invoice_number": "DI20261201",
    "irn": "DI20261201-A7F4C2D9-20261201",
    "status": "prepared",
    "nrs_status": "prepared",
    "validation": {
      "schema_valid": true,
      "code_lists_valid": true,
      "authenticated_resource_check": false,
      "nrs_validated": false
    },
    "links": {
      "status": "/integrations/v1/invoices/si_0123456789abcdef0123456789abcdef/nrs",
      "submit": "/integrations/v1/invoices/si_0123456789abcdef0123456789abcdef/submit",
      "download": "/integrations/v1/invoices/si_0123456789abcdef0123456789abcdef/download"
    }
  }
}
```

`authenticated_resource_check: false` means the local check used documentation excerpts; authenticated resource data must be available before sandbox transmission. NRS validation is not inferred from local success.

### Create a credit note — POST /integrations/v1/credit-notes

Same field table and idempotency rules as create, with `invoice_type_code: "380"` and nonempty `billing_reference`. Every original IRN and issue date must match an existing invoice in this organisation's SI registry. Create the original first. A missing or foreign reference is 422. In the example below, the original invoice-level allowance is allocated proportionally (6.25% of the returned gross amount): NGN 37,500.00 of the original discount, NGN 562,500.00 taxable, NGN 42,187.50 VAT and NGN 604,687.50 payable.

```json
{
  "invoice_number": "CN20261201",
  "issue_date": "2026-12-02",
  "issue_time": "09:30:00",
  "tax_point_date": "2026-12-02",
  "actual_delivery_date": "2026-12-02",
  "invoice_type_code": "380",
  "invoice_kind": "B2B",
  "note": "Credit for one returned riding horse, including its share of the original discount.",
  "document_currency_code": "NGN",
  "tax_currency_code": "NGN",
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
  "allowance_charge": [
    {
      "charge_indicator": false,
      "amount": 37500
    }
  ],
  "tax_total": [
    {
      "tax_amount": 42187.5,
      "tax_subtotal": [
        {
          "taxable_amount": 562500,
          "tax_amount": 42187.5,
          "tax_category": {
            "id": "STANDARD_VAT",
            "percent": 7.5
          }
        }
      ]
    }
  ],
  "legal_monetary_total": {
    "line_extension_amount": 600000,
    "tax_exclusive_amount": 562500,
    "tax_inclusive_amount": 604687.5,
    "payable_amount": 604687.5
  },
  "invoice_line": [
    {
      "invoiced_quantity": 1,
      "line_extension_amount": 600000,
      "discount_amount": 0,
      "discount_rate": 0,
      "fee_rate": 0,
      "fee_amount": 0,
      "item": {
        "name": "Recreational riding horse",
        "description": "One returned riding horse from the original supply.",
        "sellers_item_identification": "HORSE"
      },
      "price": {
        "price_amount": 600000,
        "base_quantity": 1,
        "price_unit": "EA"
      },
      "hsn_code": "0101.29",
      "product_category": "Horses; live, other than pure-bred breeding animals"
    }
  ],
  "billing_reference": [
    {
      "irn": "DI20261201-A7F4C2D9-20261201",
      "issue_date": "2026-12-01"
    }
  ]
}
```
HTTP 201 response format is the same as create, with the new credit-note ID and IRN.

```json
{
  "status": "success",
  "data": {
    "id": "si_1123456789abcdef0123456789abcdef",
    "invoice_number": "CN20261201",
    "irn": "CN20261201-A7F4C2D9-20261202",
    "status": "prepared",
    "nrs_status": "prepared",
    "validation": {
      "schema_valid": true,
      "code_lists_valid": true,
      "authenticated_resource_check": false,
      "nrs_validated": false
    },
    "links": {
      "status": "/integrations/v1/invoices/si_1123456789abcdef0123456789abcdef/nrs",
      "submit": "/integrations/v1/invoices/si_1123456789abcdef0123456789abcdef/submit",
      "download": "/integrations/v1/invoices/si_1123456789abcdef0123456789abcdef/download"
    }
  }
}
```

### Submit — POST /integrations/v1/invoices/{id}/submit

No request body required. The ID is the opaque ERP SI document ID. HTTP 202 returns the current local status; disabled access results in `awaiting_nrs_enablement`. When existing sandbox gates and authenticated catalogues permit, it becomes `queued_sandbox`. An explicitly enabled operator worker advances the durable lifecycle one operation at a time (IRN validate, validate, sign, confirm, download). It never signs in production or retries ambiguous signing automatically.

```json
{
  "status": "success",
  "data": {
    "id": "si_0123456789abcdef0123456789abcdef",
    "invoice_number": "DI20261201",
    "irn": "DI20261201-A7F4C2D9-20261201",
    "status": "prepared",
    "nrs_status": "awaiting_nrs_enablement",
    "payment_status": "PENDING",
    "csid": null,
    "qr_code": null,
    "signed_at": null,
    "confirmed_at": null,
    "nrs_issued": false
  }
}
```

### Status — GET /integrations/v1/invoices/{id}/nrs

No body. HTTP 200 returns local status, payment state, timeline, optional CSID, optional QR, timestamps and issuance flag. Null means unavailable, not fabricated evidence.

```json
{
  "status": "success",
  "data": {
    "id": "si_0123456789abcdef0123456789abcdef",
    "invoice_number": "DI20261201",
    "irn": "DI20261201-A7F4C2D9-20261201",
    "status": "prepared",
    "nrs_status": "awaiting_nrs_enablement",
    "payment_status": "PENDING",
    "csid": null,
    "qr_code": null,
    "signed_at": null,
    "confirmed_at": null,
    "nrs_issued": false,
    "timeline": [
      {
        "event_type": "created",
        "outcome": "prepared",
        "created_at": "2026-12-01 09:30:00"
      },
      {
        "event_type": "submit",
        "outcome": "awaiting_nrs_enablement",
        "created_at": "2026-12-01 09:31:00"
      }
    ]
  }
}
```

### Download — GET /integrations/v1/invoices/{id}/download

| Parameter | Required | Description |
| --- | --- | --- |
| id | Yes | Tenant-scoped SI document ID |
| format | No | json (default) or pdf |

JSON HTTP 200 wraps the full stored NRS-format invoice; if a genuine sandbox download has been received and decrypted, returns that snapshot. The status and environment remain explicit. For PDF, HTTP 200 returns `Content-Type: application/pdf` and attachment filename derived from the invoice number; the prepared PDF is not NRS-issued. A confirmed sandbox QR requires a configured local qrencode executable. No JSON body is sent for a GET.

```json
{
  "status": "success",
  "data": {
    "invoice": {
      "business_id": "6389237e-4f6e-4371-aece-aea5d2536df3",
      "irn": "DI20261201-A7F4C2D9-20261201",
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
      "buyer_reference": "PROC-2026-0481",
      "order_reference": "PO-2026-0481",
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
          "amount": 100000
        }
      ],
      "tax_total": [
        {
          "tax_amount": 112500,
          "tax_subtotal": [
            {
              "taxable_amount": 1500000,
              "tax_amount": 112500,
              "tax_category": {
                "id": "STANDARD_VAT",
                "percent": 7.5
              }
            }
          ]
        }
      ],
      "legal_monetary_total": {
        "line_extension_amount": 1600000,
        "tax_exclusive_amount": 1500000,
        "tax_inclusive_amount": 1612500,
        "payable_amount": 1612500
      },
      "invoice_line": [
        {
          "invoiced_quantity": 2,
          "line_extension_amount": 1200000,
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
            "price_amount": 600000,
            "base_quantity": 1,
            "price_unit": "EA"
          },
          "hsn_code": "0101.29",
          "product_category": "Horses; live, other than pure-bred breeding animals"
        },
        {
          "invoiced_quantity": 1,
          "line_extension_amount": 400000,
          "discount_amount": 0,
          "discount_rate": 0,
          "fee_rate": 0,
          "fee_amount": 0,
          "item": {
            "name": "Pack donkey",
            "description": "Adult working donkey for non-food transport",
            "sellers_item_identification": "DONKEY"
          },
          "price": {
            "price_amount": 400000,
            "base_quantity": 1,
            "price_unit": "EA"
          },
          "hsn_code": "0101.30",
          "product_category": "Asses; live"
        }
      ]
    },
    "nrs_status": "awaiting_nrs_enablement",
    "environment": null,
    "nrs_issued": false
  }
}
```

### Payment — PATCH /integrations/v1/invoices/{id}/payment

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| payment_status | string | Yes | PENDING, PARTIAL, PAID, REJECTED |
| amount | number | For PARTIAL | Positive amount strictly below remaining balance |
| reference | string | No | Up to 120 characters |
| Idempotency-Key | header | Yes | Protects against duplicate payment records |

Local payment events update the SI registry only. A separate gated sandbox worker can transmit the recorded NRS payment update following confirmation. PAID omits amount. A payment reversal must be reconciled by the originating ERP.

```json
{
  "payment_status": "PARTIAL",
  "amount": 10000,
  "reference": "BNK-20261201-001"
}
```

```json
{
  "status": "success",
  "data": {
    "id": "si_0123456789abcdef0123456789abcdef",
    "invoice_number": "DI20261201",
    "irn": "DI20261201-A7F4C2D9-20261201",
    "status": "prepared",
    "nrs_status": "awaiting_nrs_enablement",
    "payment_status": "PARTIAL",
    "csid": null,
    "qr_code": null,
    "signed_at": null,
    "confirmed_at": null,
    "nrs_issued": false,
    "paid_amount": "10000.00",
    "nrs_update_payload": {
      "payment_status": "PARTIAL",
      "amount": 10000,
      "reference": "BNK-20261201-001"
    }
  }
}
```

```json
{
  "payment_status": "PAID",
  "reference": "BNK-20261202-002"
}
```

### Resources — GET /integrations/v1/resources/{name}

Accepted names: invoice-types, tax-categories, payment-means, currencies, invoice-quantity-codes, states, lgas, hs-codes, services-codes, vat-exemptions, countries. No request body. The response identifies the source and retrieval time; documentation excerpts have `retrieved_at: null` and are not a complete authenticated NRS catalogue.

```json
{
  "status": "success",
  "data": {
    "name": "invoice-types",
    "source": "nrs_documentation_excerpt",
    "retrieved_at": null,
    "entries": [
      {
        "code": "381",
        "value": "Commercial Invoice"
      },
      {
        "code": "380",
        "value": "Credit Note"
      }
    ]
  }
}
```

### Incoming APP notifications — POST /nrs/webhook/{token}

An authorised platform administrator obtains the read-only HTTPS webhook URL from Platform → FIRS/MBS. Configure the secret path token and verified NRS IP/CIDR allow-list server-side, then register the exact URL in the NRS APP portal Developer section. Do not publish the token or log it. No ERP bearer token is used. Wrong token, disabled receiver or unapproved source returns 404. The receiver persists an event and replies 200 without making a synchronous NRS call. Duplicate IRN/message pairs are ignored; a gated sandbox worker handles acknowledgement of TRANSMITTING and pull; other statuses are recorded. Review ambiguous requests before retrying.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| irn | string | Yes | Valid IRN and issue-date suffix |
| message | string | Yes | TRANSMITTING, TRANSMITTED, ACKNOWLEDGED, FAILED |

```json
{
  "irn": "DI20261201-A7F4C2D9-20261201",
  "message": "TRANSMITTING"
}
```

```json
{
  "status": "success",
  "data": {
    "received": true,
    "duplicate": false
  }
}
```

```json
{
  "status": "success",
  "data": {
    "received": true,
    "duplicate": true
  }
}
```

### ERP SI errors

| HTTP | Error | Meaning |
| --- | --- | --- |
| 401 | request_failed | Invalid or expired token |
| 403 | insufficient_scope | Required scope not granted |
| 404 | not_found | Unknown or cross-organisation document |
| 409 | conflict | Idempotency mismatch or duplicate invoice number |
| 422 | validation_failed | Missing or invalid invoice/payment field |
| 503 | unavailable | ERP capability disabled or reference data unavailable |

```json
{
  "status": "failed",
  "message": "Invoice validation failed.",
  "error": "validation_failed",
  "errors": [
    {
      "field": "invoice_number",
      "message": "Use an alphanumeric invoice number (1\u201360 characters).",
      "code": "invalid"
    }
  ]
}
```

```json
{
  "status": "failed",
  "message": "ERP token does not include the required scope: invoices.write",
  "error": "insufficient_scope"
}
```

```json
{
  "status": "failed",
  "message": "Idempotency key was already used with a different request.",
  "error": "conflict"
}
```

### ERP access — OAuth 2.0 client credentials

A workspace owner or administrator creates a named ERP client, with only the scopes it needs. The client identifier (`di_...`) and secret (`di_secret_...`) are returned on creation; the secret is shown **once**. Send these using **HTTP Basic** to [[METHOD:POST]] `/oauth/token` with `Content-Type: application/x-www-form-urlencoded`, `grant_type=client_credentials` and, optionally, a space-separated `scope` subset. The response is an OAuth bearer token; include it in `Authorization: Bearer ...` on versioned ERP requests.

Access tokens are opaque, hashed in storage, and valid for **300–900 seconds** (default **900 seconds**); there is **no refresh token** in this flow. Client revocation, secret rotation and scope changes invalidate outstanding tokens. Requests are authorised against the database-assigned organisation, active/onboarded workspace, eligible subscription and requested scope. No client-provided organisation ID is trusted.

```bash
# Configure the actual deployed API root before running; no credentials in source control.
API_BASE_URL="${DIGITALINVOICE_API_BASE_URL:?Set your confirmed HTTPS API root}"
curl --request POST "${API_BASE_URL%/}/oauth/token" \
  --user "$ERP_CLIENT_ID:$ERP_CLIENT_SECRET" \
  --header 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'grant_type=client_credentials' \
  --data-urlencode 'scope=customers:read invoices:read'
```

**Example token response** (the token is deliberately a placeholder; the response has no `status` wrapper):

```json
{
  "access_token": "<REDACTED_EXAMPLE_ACCESS_TOKEN>",
  "token_type": "Bearer",
  "expires_in": 900,
  "scope": "customers:read invoices:read"
}
```

### Current ERP scopes

| Scope | Permitted resources |
| --- | --- |
| `customers:read` | Customers list |
| `items:read` | Products and services list |
| `invoices:read` | Invoices list and invoice detail |
| `credit_notes:read` | Credit notes list and detail |
| `payments:read` | Payments list and detail |
| `nrs:read` | Local invoice/NRS queue readiness view, not external NRS operations |

| `invoices.write` | Prepare and submit SI invoices |
| `credit_notes.write` | Prepare SI credit notes |
| `payments.write` | Record SI payment status |
| `resources.read` | Read NRS reference lists |

ERP OAuth cannot approve, reject or void native accounting invoices, post native ledger payments, manage clients or bypass NRS transport gates. No public client self-registration or browser authorization-code flow is provided.

### Web application sessions, CSRF and MFA

Browser users authenticate with password or Google Sign-In, with authenticator-based TOTP MFA where required/enabled. A successful full sign-in issues an HS256 JWT access cookie (configured default **15 minutes**), a rotating refresh-session cookie (configured default **12 hours**, subject to inactivity and absolute session limits), and a readable CSRF cookie. Session cookies are HttpOnly; the CSRF token is readable so the frontend can send it with state-changing requests. `Secure` and `SameSite` cookie attributes are set by server configuration. The browser workflow uses:

1. [[METHOD:GET]] `/auth/csrf` to obtain the CSRF token.
2. [[METHOD:POST]] `/auth/login` or `/auth/google`; if MFA is required, complete [[METHOD:POST]] `/auth/mfa/verify` before receiving an authenticated session.
3. Send `X-CSRF-Token` with cookie-authenticated writes. [[METHOD:GET]] `/auth/session` reads the current session, [[METHOD:POST]] `/auth/refresh` renews it, and [[METHOD:POST]] `/auth/logout` ends it.

Workspace roles and feature permissions restrict browser operations. These cookie/CSRF/MFA rules **do not replace** OAuth authentication for ERP clients. The backend enforces HTTPS when `REQUIRE_HTTPS` is enabled, emits HSTS on HTTPS requests and restricts permitted browser origins. Actual TLS protocol versions and the deployed certificate must be verified at the hosting layer.

## API conventions

- **Transport:** HTTPS. Browser business routes primarily accept and return JSON; the OAuth token request takes URL-encoded form data. Outbound webhooks deliver JSON.
- **Standard business response:** `{"status":"success", "data":{...}}`, sometimes with `message`. Failures use `{"status":"failed", "message":"..."}`. **OAuth token and OAuth errors use OAuth-specific fields instead.**
- **ERP wrapper:** successful reads return `data.<resource_key>` plus `data.organization_id` and `data.api_version` (`v1`). A list resource includes its own `pagination` object.
- **Pagination:** `page` defaults to `1`; `limit` defaults to `20`, minimum `1`, maximum `100`; `pagination` includes `page`, `limit`, `total`, `total_pages`. Optional filters differ by resource.
- **Dates and amounts:** invoice/payment dates use `YYYY-MM-DD` and timestamps are returned as stored by the service; monetary amounts are decimal values (often serialized as strings) and accompanied by `currency` such as `NGN`. Do not assume timestamps are UTC unless specified.
- **Consistency:** lists are ordered by the resource service. Fetch current resource state when processing a webhook; do not infer it from an event alone.
- **Idempotency:** ERP SI create and payment require `Idempotency-Key`; identical requests replay the original response, conflicts return 409. For webhook consumers, deduplicate by delivery ID or event ID. Do not retry non-idempotent browser writes automatically without checking the resource state.

## Errors and limits

| HTTP status | Meaning | Relevant context |
| --- | --- | --- |
| `400` | Bad request / invalid grant or input | OAuth form/grant validation; JSON parse errors |
| `401` | Invalid client credentials or missing/expired bearer token | OAuth token or ERP read |
| `403` | Insufficient scope or permission / transport restriction | Scope and browser access checks |
| `404` | Route or organisation-scoped resource not found | Missing record or wrong tenant |
| `419` | Browser CSRF validation failed | Cookie-authenticated state-changing call |
| `422` | Invalid ID, filters or business input | ERP resource argument validation |
| `429` | Rate limit reached | OAuth token issuance or browser sign-in |
| `500` | Unhandled/server error | Contact support with request context, not secrets |
| `503` | ERP integration disabled | ERP feature flag not enabled |

**Example ERP error:**

```json
{
  "status": "failed",
  "message": "ERP token does not include the required scope: invoices:read"
}
```

**Example OAuth error:**

```json
{
  "error": "invalid_client",
  "error_description": "Invalid client credentials."
}
```

The backend currently limits OAuth token issuance to **60 requests per client per rolling minute** (counted from issued-token records). Password sign-in also has configurable failed-attempt throttling. **No general per-resource ERP request quota or response-rate guarantee is established in the supplied code.** Handle `429` and transient `5xx` with bounded exponential backoff and jitter; never retry bad credentials indefinitely.

## Invoice lifecycle

The following is the **browser business workflow**, **not** an ERP write capability. Invoice numbers are assigned on approval. A rejected invoice may be corrected according to browser permissions. Payment status (`unpaid`, `partially_paid`, `paid`) is separate from approval status. The database also recognises `void`, but this archive does not expose a verified ERP or browser endpoint that voids an approved invoice; no such transition is depicted.

![Invoice approval lifecycle with separate payment and NRS readiness boundaries](/docs/digitalinvoice-api-invoice-lifecycle-v1.0.svg)

```mermaid
stateDiagram-v2
    [*] --> draft: Create invoice
    draft --> pending_approval: Submit for approval
    pending_approval --> approved: Approve; assign invoice number
    pending_approval --> rejected: Reject
    rejected --> draft: Correct / resubmit workflow
    note right of approved
      Payment allocation and NRS readiness are separate.
      ERP v1 can READ but cannot change these states.
    end note
```

| Action | Browser route | Required access / constraint |
| --- | --- | --- |
| Create or edit draft | [[METHOD:POST]] `/invoices`; [[METHOD:PUT]] `/invoices` | Workspace invoice create/edit permission and workflow validation |
| Submit | [[METHOD:POST]] `/invoices/submit-for-approval` | `invoices.edit`, subject to editable state |
| Approve / reject | [[METHOD:POST]] `/invoices/approve`; [[METHOD:POST]] `/invoices/reject` | Approver permissions and valid pending state |
| Record and allocate payment | [[METHOD:POST]] `/payments`; [[METHOD:POST]] `/payments/allocate` | Payment permissions; invoice payment state updated locally |
| Read state (ERP) | [[METHOD:GET]] `/integrations/v1/invoice?id=123` | `invoices:read` only |

## ERP integration endpoint reference

:::info Paths and feature gates
All ERP paths below are relative to the **confirmed API root**. The OAuth token request and read endpoints require `ERP_INTEGRATIONS_ENABLED=1`; outbound delivery additionally requires `ERP_WEBHOOKS_ENABLED=1` and a scheduled dispatch worker. Workspace owners/admins configure clients and webhooks through **browser-session + CSRF** management routes, not machine bearer tokens.
:::

### POST /oauth/token

[[METHOD:POST]] `/oauth/token`

**Authentication:** HTTP Basic using the one-time ERP client identifier and secret. **Body:** `application/x-www-form-urlencoded` with `grant_type=client_credentials` (required) and optional `scope` (space-separated subset of granted scopes). **Response:** `access_token`, `token_type` (`Bearer`), `expires_in` and `scope`; `Cache-Control: no-store`. The sample request and response appear under [ERP access](#erp-access-oauth-20-client-credentials).

### GET /integrations/v1/customers

[[METHOD:GET]] `/integrations/v1/customers`

**Scope:** `customers:read`. Optional `page`, `limit`, `search`, `type` (`business`, `individual`, `government`, `international`), `status` (`active`, `inactive`, `archived`, `all`; default `active`). Returns a `customers` array and `pagination` object.

```bash
curl --get "${API_BASE_URL%/}/integrations/v1/customers" \
  --header "Authorization: Bearer $ERP_ACCESS_TOKEN" \
  --data-urlencode 'page=1' --data-urlencode 'limit=20' \
  --data-urlencode 'status=active'
```

**Example successful response** (fictional records and IDs):

```json
{
  "status": "success",
  "data": {
    "customers": {
      "customers": [{
        "id": 101,
        "customer_code": "CUS-000101",
        "customer_type": "business",
        "name": "Example Buyer Limited",
        "email": "buyer@example.invalid",
        "preferred_currency": "NGN",
        "city": "Lagos",
        "country": "NG",
        "is_active": 1
      }],
      "pagination": {"page": 1, "limit": 20, "total": 1, "total_pages": 1}
    },
    "organization_id": 42,
    "api_version": "v1"
  }
}
```

### GET /integrations/v1/items

[[METHOD:GET]] `/integrations/v1/items`

**Scope:** `items:read`. Optional `page`, `limit`, `search`, `type` (`product` or `service`), `status` (`active`, `inactive`, `archived`, `all`; default `active`). Response resource key: `data.items`, containing an `items` array and `pagination`.

### GET /integrations/v1/invoices

[[METHOD:GET]] `/integrations/v1/invoices`

**Scope:** `invoices:read`. Optional `page`, `limit`, `search`, `status` (`all`, `draft`, `pending_approval`, `approved`, `rejected`, `void`), `customer_id`, `date_from`, `date_to` (`YYYY-MM-DD`), and `firs_compliance` (`all`, `not_checked`, `ready`, `blocked`). Response resource key: `data.invoices`, containing an `invoices` array and `pagination`.

```bash
curl --get "${API_BASE_URL%/}/integrations/v1/invoices" \
  --header "Authorization: Bearer $ERP_ACCESS_TOKEN" \
  --data-urlencode 'status=approved' --data-urlencode 'page=1'
```

### GET /integrations/v1/invoice

[[METHOD:GET]] `/integrations/v1/invoice`

**Scope:** `invoices:read`. Required positive integer query parameter `id`. Returns `data.invoice` with the invoice and its details; always filtered to the ERP client's organisation. If the invoice is missing or archived, the route responds with `404`.

```bash
curl --get "${API_BASE_URL%/}/integrations/v1/invoice" \
  --header "Authorization: Bearer $ERP_ACCESS_TOKEN" \
  --data-urlencode 'id=123'
```

**Example response excerpt** (fictional invoice; additional fields are omitted below for readability):

```json
{
  "status": "success",
  "data": {
    "invoice": {
      "id": 123,
      "invoice_number": "INV-000123",
      "status": "approved",
      "customer_name_snapshot": "Example Buyer Limited",
      "currency": "NGN",
      "total_amount": "107500.00",
      "payment_status": "unpaid",
      "nrs_submission_status": "not_submitted",
      "items": [{
        "item_name_snapshot": "Example service",
        "quantity": "1.0000",
        "unit_price": "100000.00",
        "taxable_amount": "100000.00",
        "tax_amount": "7500.00",
        "total_amount": "107500.00"
      }],
      "status_history": [],
      "payment_allocations": []
    },
    "organization_id": 42,
    "api_version": "v1"
  }
}
```

### GET /integrations/v1/credit-notes

[[METHOD:GET]] `/integrations/v1/credit-notes`

**Scope:** `credit_notes:read`. Optional `page`, `limit`, `search`, `status` (`all`, `draft`, `pending_approval`, `approved`, `rejected`, `void`), `date_from`, `date_to`. Response resource key: `data.credit_notes`, containing `credit_notes` and `pagination`.

### GET /integrations/v1/credit-note

[[METHOD:GET]] `/integrations/v1/credit-note`

**Scope:** `credit_notes:read`. Required positive integer query parameter `id`. Response resource key: `data.credit_note` with the local credit-note details, including original-invoice context where available. This does **not** mean an NRS-accepted credit note.

### GET /integrations/v1/payments

[[METHOD:GET]] `/integrations/v1/payments`

**Scope:** `payments:read`. Optional `page`, `limit`, `search`, `status` (`all`, `received`, `partially_allocated`, `allocated`, `void`), `method` (configured payment-method values), `customer_id`. Response resource key: `data.payments`, containing `payments` and `pagination`.

### GET /integrations/v1/payment

[[METHOD:GET]] `/integrations/v1/payment`

**Scope:** `payments:read`. Required positive integer query parameter `id`. Response resource key: `data.payment` (includes available allocation records). No ERP payment-posting route exists.

### GET /integrations/v1/nrs-status

[[METHOD:GET]] `/integrations/v1/nrs-status`

**Scope:** `nrs:read`. Required positive integer query parameter `id` for an invoice. Response resource key: `data.nrs_status`. This is a **local** invoice/queue status view. Its response explicitly contains `queue_mode: "dry_run"` and `external_submission_enabled: false`; official evidence is returned only if the backend's existing evidence-verification gate permits it.

```json
{
  "status": "success",
  "data": {
    "nrs_status": {
      "invoice_id": 123,
      "invoice_number": "INV-000123",
      "workflow_status": "approved",
      "local_readiness": "not_checked",
      "queue": null,
      "nrs_evidence": {"verified": false, "message": "Not yet submitted to NRS"},
      "queue_mode": "dry_run",
      "external_submission_enabled": false
    },
    "organization_id": 42,
    "api_version": "v1"
  }
}
```

:::warning Local status is not clearance
A local `ready` result or queued job must **never** be presented as NRS acceptance. Do not generate, invent or persist official IRN, CSID or QR evidence from example values.
:::

## Integration administration — browser session only

The following **implemented** management routes use the **web user's session and CSRF token** and require an active, completed workspace, eligible subscription, and role `owner` or `admin`. They are not callable using an ERP bearer token.

| Method | Route | Request / outcome |
| --- | --- | --- |
| [[METHOD:GET]] | `/integrations/clients` | List up to 100 clients; includes allowed scopes, no secrets |
| [[METHOD:POST]] | `/integrations/clients` | JSON `{"name":"Example ERP", "scopes":["customers:read","invoices:read"]}`; returns client ID/secret **once**, HTTP `201` |
| [[METHOD:PUT]] | `/integrations/clients` | JSON `{"id":12,"action":"rotate_secret"}` or `revoke`; `update_scopes` also accepts `scopes` array; revokes issued tokens |
| [[METHOD:GET]] | `/integrations/webhooks` | List up to 100 destinations and supported event types; no secrets |
| [[METHOD:POST]] | `/integrations/webhooks` | JSON with `name`, public HTTPS `url`, nonempty `events` array; returns signing secret **once**, HTTP `201` |
| [[METHOD:PUT]] | `/integrations/webhooks` | JSON with `id`, `action` (`update`, `disable`, `rotate_secret`); update requires `url` and `events` |
| [[METHOD:GET]] | `/integrations/webhooks/deliveries` | Latest 100 deliveries with status, attempts, next attempt and HTTP result |

Clients and webhooks cannot be self-provisioned anonymously. New and rotated client credentials or webhook secrets should be stored immediately in a secret manager. Keep web application CSRF credentials separate from machine OAuth tokens.

## Outbound signed webhooks

### Events and delivery contract

The implementation supports these outbound event types: `customer.created`, `customer.updated`, `invoice.created`, `invoice.updated`, `invoice.approved`, `credit_note.approved`, `payment.recorded`, `payment.voided`.

Events are placed in a database outbox when eligible business audit events occur **and both ERP feature gates are enabled**. A separate CLI worker dispatches selected events to registered **public HTTPS** destinations (port 443, no redirect; private, loopback and other prohibited addresses are rejected). The delivery worker is not a continuously running server process automatically started by the website.

The worker retries eligible failures with exponential backoff, up to **8 attempts**, and stops for most permanent `4xx` responses (except `408`/`429`). Delivery is **at least once**. Webhook consumers must deduplicate and use a scoped ERP `GET` to retrieve current state. Never interpret an event as proof of NRS submission.

### Headers and HMAC-SHA256 signature

| Header | Purpose |
| --- | --- |
| `X-DigitalInvoice-Event` | Event type, e.g. `invoice.approved` |
| `X-DigitalInvoice-Delivery` | Numeric unique delivery ID (deduplication) |
| `X-DigitalInvoice-Timestamp` | Unix seconds used in signature |
| `X-DigitalInvoice-Signature` | `v1=` followed by lowercase hex HMAC-SHA256 |
| `Content-Type` | `application/json` |

Compute the HMAC using the **exact raw request body**, not re-serialized JSON. The message to sign is `<timestamp>.<raw_json_body>`, keyed by the one-time `whsec_...` secret. Compare in constant time; reject old timestamps (for example, older than 300 seconds) and duplicate delivery IDs. Keep the signing secret out of browser code and logs.

```javascript
import { createHmac, timingSafeEqual } from 'node:crypto'

function verifyDigitalInvoiceWebhook({ timestamp, rawBody, signature, secret }) {
  const sentAt = Number(timestamp)
  if (!Number.isSafeInteger(sentAt) || Math.abs(Date.now() / 1000 - sentAt) > 300) return false
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
  const supplied = /^v1=([0-9a-f]{64})$/.exec(signature || '')
  if (!supplied) return false
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(supplied[1], 'hex'))
}
// Additionally store X-DigitalInvoice-Delivery durably and reject repeats.
```

**Example event body** (fictional ID):

```json
{
  "id": "evt_314",
  "type": "invoice.approved",
  "api_version": "v1",
  "created_at": "2026-11-07T12:00:00+00:00",
  "data": {"object": "invoice", "id": 123},
  "note": "Fetch current resource state using a scoped ERP access token."
}
```


### DigitalInvoice browser API: create, approve, submit, status, download and payment

The routes below use authenticated browser cookies; writes require the existing `X-CSRF-Token` header and workspace permissions. They are **not** available with an ERP OAuth bearer token. The examples are example and require existing workspace customer, catalogue, invoice and payment IDs. Response examples show the envelope and relevant fields; normal database-backed responses also contain full document, snapshot and workflow fields. No sandbox evidence is implied by local approval.

#### Create an invoice — POST /invoices

Permission: `invoices.create`. The service resolves the authorised customer, catalogue and tax-rate records and calculates totals on the server. Do not send a taxpayer-supplied total or external IRN as an authoritative value.

Example request:

```json
{
  "customer_id": 17,
  "invoice_date": "2026-12-08",
  "due_date": "2027-01-07",
  "currency": "NGN",
  "bank_account_id": null,
  "reference": "PO2026481",
  "firs_transaction_type": "b2b",
  "firs_document_type": "tax_invoice",
  "firs_invoice_type_code": "commercial_invoice",
  "firs_payment_means_code": "direct_transfer",
  "discount_type": "fixed",
  "discount_value": "100.00",
  "items": [
    {
      "item_id": 41,
      "quantity": "1",
      "unit_price": "1000.00",
      "tax_rate_id": 3
    },
    {
      "item_id": 42,
      "quantity": "1",
      "unit_price": "500.00",
      "tax_rate_id": 3
    }
  ]
}
```
Example HTTP 201 response envelope (invoice object excerpt):

```json
{
  "status": "success",
  "message": "Invoice draft created successfully.",
  "contract_version": "invoice-api-v3",
  "invoice_id": 123,
  "invoice": {
    "id": 123,
    "status": "draft",
    "currency": "NGN",
    "total_amount": "1505.00"
  },
  "data": {
    "contract_version": "invoice-api-v3",
    "invoice_id": 123,
    "invoice": {
      "id": 123,
      "status": "draft",
      "currency": "NGN",
      "total_amount": "1505.00"
    }
  }
}
```
#### Submit for approval and approve

`POST /invoices/submit-for-approval` requires invoice edit access; `POST /invoices/approve` requires `invoices.approve`. Approval assigns the accounting document number, not an NRS IRN. Use the same request body for each operation, in order.

```json
{
  "id": 123
}
```
Example approval response (invoice object excerpt):

```json
{
  "status": "success",
  "message": "Invoice approved successfully.",
  "data": {
    "invoice": {
      "id": 123,
      "invoice_number": "INV-000123",
      "status": "approved",
      "currency": "NGN",
      "total_amount": "1505.00"
    }
  }
}
```
Credit notes use `POST /credit-notes/submit-for-approval` and `POST /credit-notes/approve` with `id`, and their corresponding edit/approve permissions. The original invoice reference must be genuine and available to the issuing sandbox workspace.

#### Advance sandbox lifecycle — POST /firs/sandbox-lifecycle

Permission: `invoices.approve` or `credit_notes.approve` according to document kind. The server requires non-production environment, explicit feature and contract-review switches, a matching test organisation and business ID, actual NRS sandbox credentials, and passing preflight. The request contains a document identifier and the expected next step from status; it cannot select an arbitrary provider operation, URL or request body. A stale step returns HTTP 409. Each successful call advances one step; the caller refreshes status before deciding whether to continue. Signing failures do not expose a retry action.

```json
{
  "document_kind": "invoice",
  "document_id": 123,
  "expected_operation": "irn_validate"
}
```
Example successful first-step response (local response contract):

```json
{
  "status": "success",
  "data": {
    "environment": "sandbox",
    "enabled": true,
    "state": "irn_validated",
    "next_operation": "validate",
    "irn": "DI20261201-A7F4C2D9-20261201",
    "issued_number": "DI20261201",
    "events": [
      {
        "operation": "irn_validate",
        "outcome": "accepted",
        "http_status": 200,
        "provider_code": "200",
        "created_at": "2026-12-08 14:00:00"
      }
    ],
    "production_evidence": false,
    "download_available": false
  }
}
```
#### Lifecycle status — GET /firs/sandbox-lifecycle

`GET /firs/sandbox-lifecycle?document_kind=invoice&document_id=123` requires invoice view permission; use `credit_note` and the credit-note ID for a credit note. No external request is made. The response uses the same local timeline structure as above. When the gate is disabled, the actual disabled response is:

```json
{
  "status": "success",
  "data": {
    "environment": "sandbox",
    "enabled": false,
    "state": "pending",
    "next_operation": null,
    "events": [],
    "production_evidence": false,
    "download_available": false
  }
}
```
The timeline is a sandbox status indicator only, not a fiscal clearance state. Uncertain sign states are `sign_running` (interrupted/in progress) or `sign_review` (requires reconciliation). No automatic sign replay is allowed.

#### Download invoice PDF or retrieved NRS JSON

`GET /invoices/document?id=123` requires `invoices.view`. The response includes `contract_version: invoice-output-v1` and the document data consumed by the browser PDF renderer. The API returns JSON, not PDF bytes. Example response envelope (document object excerpts):

```json
{
  "status": "success",
  "contract_version": "invoice-output-v1",
  "data": {
    "invoice": {"id": 123, "invoice_number": "INV-000123", "status": "approved", "total_amount": "1505.00", "nrs_evidence": {"verified": false, "message": "Not yet submitted to NRS"}},
    "organization": {"id": 12, "name": "Aldercrest Agro-Industrial Trading Limited"},
    "delivery_history": []
  }
}
```

The user can download the PDF in Invoice details; approval is required by the UI. Credit notes use `GET /credit-notes/document?id=45`.

`GET /firs/sandbox-lifecycle?document_kind=invoice&document_id=123&download=1` uses the corresponding view permission and returns the stored, credential-redacted NRS JSON only after successful sandbox download/identity check. It does not recontact NRS. Example response below uses an excerpt of the retrieved document for readability; the actual response contains the complete stored redacted JSON object.

```json
{
  "status": "success",
  "data": {
    "environment": "sandbox",
    "production_evidence": false,
    "document": {
      "business_id": "6389237e-4f6e-4371-aece-aea5d2536df3",
      "irn": "DI20261201-A7F4C2D9-20261201",
      "invoice_kind": "B2B",
      "invoice_type_code": "381"
    }
  }
}
```
The PDF and portal QR implementation permits matching sandbox signing and confirmation evidence, with a clear sandbox disclaimer. Unsigned documents have no QR. Actual PDF rendering and NRS/MBS360 interoperability remain unverified. Never present a locally rendered PDF as NRS-signed data.

#### Record payment — POST /payments

Permission: `payments.record`. The backend validates the customer, currency, payment amount and allocation. The local transaction posts the payment and recalculates the invoice settlement state without calling NRS.

```json
{
  "customer_id": 17,
  "payment_date": "2026-12-08",
  "currency": "NGN",
  "amount": "500.00",
  "payment_method": "bank_transfer",
  "bank_account_id": null,
  "reference": "RCPT20261208",
  "allocations": [
    {
      "invoice_id": 123,
      "amount": "500.00"
    }
  ]
}
```
Example HTTP 201 response envelope (payment object excerpt):

```json
{
  "status": "success",
  "message": "Payment recorded successfully.",
  "data": {
    "payment": {
      "id": 87,
      "receipt_number": "REC-000087",
      "currency": "NGN",
      "amount": "500.00",
      "allocated_amount": "500.00",
      "unallocated_amount": "0.00",
      "status": "allocated",
      "allocations": [
        {
          "invoice_id": 123,
          "amount": "500.00"
        }
      ]
    }
  }
}
```

## 7. Errors

NRS error response format (per NRS documentation):

```json
{
  "error": {
    "code": 400,
    "message": "Invalid request parameters",
    "details": "Invalid invoice field"
  }
}
```
| HTTP status | Meaning |
| --- | --- |
| 400 | Bad request |
| 401 | Invalid or missing credentials |
| 403 | Forbidden |
| 404 | Resource not found |
| 500 | Server error |
| 502 | Gateway error |

DigitalInvoice uses its own OAuth and application error envelopes described in the ERP reference above; do not confuse these with NRS error responses. SI write routes return field errors on invalid input and reject missing scopes with HTTP 403.

## 8. NRS change coverage

| Change | Current coverage |
| --- | --- |
| April 2026: partial payment | Update payload supports PARTIAL with amount; PAID omits amount. ERP SI payment route records the update locally; transmission uses the gated worker. |
| April 2026: quantity codes | price_unit and resource mapping; documented subset. |
| February 2026: tax categories | Full documented category code list; sample stamp-duty arithmetic is fictional. |
| December 2025: invoice kind | B2B, B2C, B2G, G2B in schema and adapter samples. |
| November 2025: direct reporting | DigitalInvoice reports as SI; no integrator_service_id field added without a confirmed v1.1 schema definition. |
| October 2025: buyer identifier | RN example; foreign buyer IDs supported by the field format. |
| April 2025: state and LGA | Postal address codes and LGA state-prefix check. |

Source: supplied NRS v1.1 documentation, and the changelog details supplied with the implementation request. The live pages did not expose readable content in this review. See [NRS documentation](https://einvoice.nrs.gov.ng/docs/?version=1.1) and [changelog](https://einvoice.nrs.gov.ng/changelog). Full authenticated resource data and live interoperability are not established by these examples.
