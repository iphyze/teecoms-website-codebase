import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {payloadNames} from '../scripts/verify-nrs-payloads.mjs'
const read = async p => JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'))
test('reference examples use consistent identities, codes and tax treatment',async()=>{
  const resources=await read('../public/docs/digitalinvoice-nrs-reference-doc-examples-v1.1.json')
  const exempt=new Set(resources.lists.find(x=>x.key==='vat_exemptions').payload.map(x=>x.code))
  const parties=new Map(), tins=new Map(), classifications=new Map(), scenarios={}
  for(const file of payloadNames){
    const p=await read(`../public/docs/sample-payloads/${file}`);scenarios[file]=p
    for(const [key,party] of Object.entries(p).filter(([key])=>key.endsWith('_party'))){
      if(parties.has(party.party_name)) assert.deepEqual(party,parties.get(party.party_name))
      if(tins.has(party.tin)) assert.equal(party.party_name,tins.get(party.tin))
      parties.set(party.party_name,party);tins.set(party.tin,party.party_name)
    }
    const taxes=new Set(p.tax_total.flatMap(t=>t.tax_subtotal.map(s=>s.tax_category.id)))
    for(const line of p.invoice_line){
      assert.notEqual(line.price.price_unit,'10')
      if(exempt.has(line.hsn_code)) assert.deepEqual([...taxes],['EXEMPTED'])
      if(['1006.30','0104.10'].includes(line.hsn_code)) assert.ok(taxes.has('ZERO_VAT'))
      if(taxes.size===1){const code=line.hsn_code||line.isic_code;if(classifications.has(code))assert.equal(classifications.get(code),[...taxes][0]);classifications.set(code,[...taxes][0])}
    }
  }
  assert.equal(parties.size,5)
  const get=key=>scenarios[`digitalinvoice-${key}-v1.2.json`]
  assert.notEqual(get('b2c-simplified').accounting_customer_party.tin,get('b2b-multi-line-discount-vat').accounting_customer_party.tin)
  assert.ok(!('order_reference' in get('b2c-simplified')))
  assert.deepEqual(get('g2b-invoice').accounting_supplier_party,get('b2g-invoice').accounting_customer_party)
  assert.notEqual(get('g2b-invoice').business_id,get('b2g-invoice').business_id)
  assert.equal(get('credit-note').billing_reference[0].irn,get('b2b-multi-line-discount-vat').irn)
})
