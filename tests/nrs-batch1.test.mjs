import { fileURLToPath } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { validatePublishedNrsPayloads, validateNrsExample } from '../scripts/verify-nrs-payloads.mjs'
const example = JSON.parse(await fs.readFile(new URL('../public/docs/sample-payloads/digitalinvoice-b2b-multi-line-discount-vat-v1.2.json',import.meta.url),'utf8'))
test('all twelve published payloads and schema example pass release gate', async () => assert.equal(await validatePublishedNrsPayloads(fileURLToPath(new URL('../public',import.meta.url))),12))
for (const [name, mutate] of [['null', p=>p.note=null],['placeholder', p=>p.invoice_line[0].hsn_code='00000000'],['duplicate party', p=>p.accounting_customer_party.tin=p.accounting_supplier_party.tin],['missing identifier', p=>delete p.business_id],['empty lines', p=>p.invoice_line=[]]]) test(`reject ${name}`, () => {const p=structuredClone(example); mutate(p); assert.throws(()=>validateNrsExample(p))})
