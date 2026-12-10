import fs from 'node:fs/promises'
import path from 'node:path'
import { readFileSync } from 'node:fs'
const lists = Object.fromEntries(JSON.parse(readFileSync(new URL('../public/docs/digitalinvoice-nrs-reference-doc-examples-v1.1.json',import.meta.url),'utf8')).lists.map(x=>[x.key,new Set(x.payload.map(y=>y.code))]))
import { pathToFileURL } from 'node:url'

export const payloadNames = ['b2b-multi-line-discount-vat','b2c-simplified','b2g-invoice','credit-note','multiple-tax-categories','service-invoice','two-level-discount','vat-exempt','debit-note','buyer-rn','g2b-invoice','complete-reference'].map(n => `digitalinvoice-${n}-v1.2.json`)
const required = ['business_id','irn','issue_date','invoice_type_code','invoice_kind','document_currency_code','tax_currency_code','accounting_supplier_party','tax_total','legal_monetary_total','invoice_line']
export function validateNrsExample(payload, name = 'payload') {
  const fail = msg => { throw new Error(`${name}: ${msg}`) }
  function visit(value, location) {
    if (value === null) fail(`null at ${location}`)
    if (typeof value === 'string' && (!value.trim() || /00000000|TEST_|example\.test|Seller Ltd|Buyer Ltd/i.test(value))) fail(`empty or legacy placeholder at ${location}`)
    if (value && typeof value === 'object') for (const [key, entry] of Object.entries(value)) visit(entry, `${location}.${key}`)
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) fail('expected invoice object')
  visit(payload, '$')
  for (const field of required) if (!(field in payload)) fail(`missing ${field}`)
  const supplier = payload.accounting_supplier_party?.tin, customer = payload.accounting_customer_party?.tin
  if (!supplier || (payload.invoice_kind !== 'B2C' && !customer)) fail('missing party identifier')
  if (customer && String(customer).toUpperCase() === String(supplier).toUpperCase()) fail('identical party identifiers')
  if (!Array.isArray(payload.invoice_line) || !payload.invoice_line.length) fail('empty invoice lines')
  if (!Array.isArray(payload.tax_total) || !payload.tax_total.length) fail('empty tax totals')
  if (['380','384'].includes(payload.invoice_type_code) && !payload.billing_reference?.[0]?.irn) fail('missing original invoice reference')
  const cents = x => Math.round(Number(x)*100)
  const equal = (a,b,where) => { if (!Number.isFinite(Number(a)) || cents(a)!==cents(b)) fail(`arithmetic mismatch: ${where}`) }
  const code = (key,v) => {if (!lists[key]?.has(v)) fail(`unknown documentation code ${key}: ${v}`)}
  code('invoice_types',payload.invoice_type_code)
  for (const k of ['document_currency_code','tax_currency_code']) code('currencies',payload[k])
  for (const p of payload.payment_means||[]) code('payment_means',p.payment_means_code)
  for (const [key,party] of Object.entries(payload).filter(([k])=>k.endsWith('_party'))) {
    for (const field of ['party_name','tin','email','postal_address']) if (!party[field]) fail(`missing ${key}.${field}`)
    const a=party.postal_address; code('countries',a.country); if(a.state) code('states',a.state); if(a.lga) {code('lgas',a.lga); if(!a.lga.startsWith(a.state+'-')) fail('LGA/state mismatch')}
  }
  let lineTotal=0,taxTotal=0
  for (const l of payload.invoice_line) {
    if (l.hsn_code) {code('hs_codes',l.hsn_code); if(!l.product_category) fail('missing product category')}
    else {code('service_codes',l.isic_code); if(!l.service_category) fail('missing service category')}
    code('quantity_codes',l.price?.price_unit)
    if (!l.item?.name||!l.item?.description||!(l.price?.base_quantity>0)||!(l.invoiced_quantity>0)) fail('missing line data')
    equal(l.line_extension_amount,l.price.price_amount*l.invoiced_quantity/l.price.base_quantity-(l.discount_amount||0)+(l.fee_amount||0),'line')
    lineTotal+=cents(l.line_extension_amount)
  }
  for (const t of payload.tax_total) {let sub=0; for(const x of t.tax_subtotal||[]) {code('tax_categories',x.tax_category.id); equal(x.tax_amount,x.taxable_amount*x.tax_category.percent/100,'tax subtotal'); sub+=cents(x.tax_amount)} equal(t.tax_amount,sub/100,'tax total'); taxTotal+=cents(t.tax_amount)}
  const totals=payload.legal_monetary_total; equal(totals.line_extension_amount,lineTotal/100,'line total')
  const adjustment=(payload.allowance_charge||[]).reduce((sum,a)=>sum+(a.charge_indicator?1:-1)*cents(a.amount),0)
  equal(totals.tax_exclusive_amount,(lineTotal+adjustment)/100,'tax exclusive'); equal(totals.tax_inclusive_amount,totals.tax_exclusive_amount+taxTotal/100,'tax inclusive'); equal(totals.payable_amount,totals.tax_inclusive_amount,'payable')
  return true
}
export async function validatePublishedNrsPayloads(root = path.join(process.cwd(),'public')) {
  const dir = path.join(root,'docs','sample-payloads')
  const files = (await fs.readdir(dir)).filter(n => n.endsWith('.json')).sort()
  if (payloadNames.some(n=>!files.includes(n)) || files.some(n=>!payloadNames.includes(n)&&!payloadNames.includes(n.replace('-v1.1','-v1.2')))) throw new Error('Unexpected or missing published NRS payload file')
  for (const name of files) validateNrsExample(JSON.parse(await fs.readFile(path.join(dir,name),'utf8')),name)
  for(const name of files.filter(n=>n.endsWith('-v1.1.json'))) { const a=await fs.readFile(path.join(dir,name)); const b=await fs.readFile(path.join(dir,name.replace('-v1.1','-v1.2'))); if(!a.equals(b)) throw new Error('Stale compatibility alias: '+name) }
  for (const old of ['digitalinvoice-invoice-schema-v1.0.json','digitalinvoice-field-mapping-v1.0.csv']) {
    try { await fs.access(path.join(root,'docs',old)); throw new Error(`Remove obsolete document: ${old}`) } catch (e) { if (e.code !== 'ENOENT') throw e }
  }
  const schema = JSON.parse(await fs.readFile(path.join(root,'docs','digitalinvoice-nrs-invoice-schema-v1.2.json'),'utf8'))
  if (!schema.examples?.length) throw new Error('NRS schema example missing')
  for (const example of schema.examples) validateNrsExample(example,'schema example')
  return payloadNames.length
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log(`PASS: ${await validatePublishedNrsPayloads(process.argv[2])} published NRS payloads and schema examples`)
}
