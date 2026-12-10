/** Source and publication safeguards. These are documentation checks, not NRS validation. */
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { payloadNames, validatePublishedNrsPayloads } from './verify-nrs-payloads.mjs'

export const SI = Object.freeze([
  ['POST','irn/validate'], ['POST','validate'], ['POST','sign'],
  ['GET','confirm/{irn}'], ['GET','download/{irn}'], ['PATCH','update/{irn}'],
].map(([method, route]) => [method, `/api/v1/invoice/${route}`]))
export const APP = Object.freeze([
  ['GET','transmit/self-health-check'], ['GET','transmit/lookup/{irn}'],
  ['GET','transmit/lookup/tin/{tin}'], ['POST','transmit/{irn}'],
  ['PATCH','transmit/{irn}'], ['GET','transmit/pull'],
].map(([method, route]) => [method, `/api/v1/invoice/${route}`]))
export const RESOURCE_NAMES = Object.freeze(['invoice-types','payment_means','currencies','tax-categories','invoice-quantity-codes','countries','states','lgas','hs-codes','services-codes','vat-exemptions'])
export const SAMPLE_TYPES = Object.freeze(['b2b-tax-invoice','b2c-simplified-invoice','credit-note','payment-receipt'])
export const RETIRED = Object.freeze([
  'docs/digitalinvoice-invoice-schema-v1.0.json', 'docs/digitalinvoice-field-mapping-v1.0.csv',
  ...payloadNames.filter(n => !n.includes('b2g-invoice') && !n.includes('service-invoice')).map(n => `docs/sample-payloads/${n.replace('-v1.2','-v1.0')}`),
  ...SAMPLE_TYPES.flatMap(n => ['pdf','png'].map(ext => `docs/samples/digitalinvoice-${n}-mock-post-validation-v1.0.${ext}`)),
  'docs/digitalinvoice-api-documentation-v1.0.pdf', 'docs/digitalinvoice-api-documentation-v1.1.pdf',
  'docs/digitalinvoice-nrs-mbs-project-review-v1.0.pdf',
])
export const CURRENT_ASSETS = Object.freeze([
  'docs/digitalinvoice-api-documentation-v1.3.pdf', 'docs/digitalinvoice-nrs-invoice-schema-v1.2.json',
  'docs/digitalinvoice-field-mapping-v1.2.csv', 'docs/digitalinvoice-nrs-reference-doc-examples-v1.1.json',
  'docs/digitalinvoice-nrs-mbs-project-review-v1.1.pdf','docs/digitalinvoice-architecture-v1.1.pdf',
  ...['system-data-flow','clearance-reporting'].flatMap(n => ['.svg','-dark.svg','.png'].map(ext => `docs/diagrams/digitalinvoice-nrs-${n}-v1.1${ext}`)),
  ...payloadNames.map(n => `docs/sample-payloads/${n}`), 'docs/samples/samples-manifest.json',
])
const assert = (ok, msg) => { if (!ok) throw new Error(msg) }
export function verifyApiCoverage(source, html = false) {
  const rows = html ? [...source.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m => m[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()) : source.split(/\r?\n/).filter(l=>l.startsWith('|')).map(l=>l.replace(/[`|]/g,' ').replace(/\s+/g,' ').trim())
  for (const [method, route] of [...SI,...APP]) {
    assert(rows.some(row=>row.startsWith(`${method} ${route} `) || row===`${method} ${route}`), `Missing API method/path table row: ${method} ${route}`)
  }
  assert(source.includes('/api/v1/invoice/resources/'), 'Missing resource base path')
  for (const name of RESOURCE_NAMES) assert(rows.some(row=>row.startsWith(`${name} `) && !row.startsWith(`${name} array `) && !row.startsWith(`${name} object `)), `Missing resource documentation: ${name}`)
  return SI.length+APP.length+RESOURCE_NAMES.length
}
export function validateUnsignedManifest(manifest) {
  assert(Array.isArray(manifest?.items) && manifest.items.length===SAMPLE_TYPES.length,'Expected four fictional sample entries')
  for (const type of SAMPLE_TYPES) {
    const specimen=type!=='payment-receipt'
    const base=`digitalinvoice-${type}-${specimen?'specimen-v1.2':'current-v1.0'}`
    const matches=manifest.items.filter(i=>i.pdf===`${base}.pdf`)
    assert(matches.length===1,`Missing or duplicate layout: ${type}`)
    const item=matches[0]
    assert(item.preview===`${base}.png` && item.state===(specimen?'specimen':'current'),`Unexpected layout filename/state: ${type}`)
    assert(item.fictional===true && item.nrsIssued===false && item.nrsValidated===false,`Specimen must not claim NRS evidence: ${type}`)
    assert(item.qrPresent===specimen,`Incorrect QR flag: ${type}`)
    if(specimen) assert(item.specimen===true && /^[A-Za-z0-9+/]{342}==$/.test(item.qrPayload) && /^[A-Za-z0-9]+-[A-Za-z0-9]{8}-[0-9]{8}$/.test(item.irn) && manifest.disclaimer?.includes('Not issued by NRS.'),`Invalid QR specimen metadata: ${type}`)
  }
  return manifest.items.length
}
export async function verifyRetiredAbsent(publicRoot) {
  for (const relative of RETIRED) {
    const exists=await fs.access(path.join(publicRoot,relative)).then(()=>true,e=>{if(e.code==='ENOENT') return false; throw e})
    assert(!exists,`Retired public asset must be removed: ${relative}`)
  }
}
export async function verifyPublicationAssets(publicRoot) {
  await verifyRetiredAbsent(publicRoot)
  await validatePublishedNrsPayloads(publicRoot)
  const manifest=JSON.parse(await fs.readFile(path.join(publicRoot,'docs/samples/samples-manifest.json'),'utf8'))
  validateUnsignedManifest(manifest)
  const assets=[...CURRENT_ASSETS,...manifest.items.flatMap(i=>[i.pdf,i.preview].map(n=>`docs/samples/${n}`))]
  for (const file of assets) {
    const bytes=await fs.readFile(path.join(publicRoot,file))
    assert(bytes.length>0,`Empty public asset: ${file}`)
    if(file.endsWith('.pdf')) assert(bytes.subarray(0,5).toString()==='%PDF-',`Invalid PDF: ${file}`)
    if(file.endsWith('.png')) assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),`Invalid PNG: ${file}`)
    if(file.endsWith('.svg')) assert(/<svg\b/.test(bytes.toString('utf8')),`Invalid SVG: ${file}`)
    if(file.endsWith('.json')) JSON.parse(bytes.toString('utf8'))
  }
  return assets.length
}
export const SUBMISSION_BLOCKER = 'Fresh app-rendered specimens matching the published payloads are required. Run admin/scripts/render-nrs-specimens.mjs before submission.'
export async function verifyFreshSpecimens(publicRoot) {
  const docs=path.join(publicRoot,'docs'), dir=path.join(docs,'samples')
  const manifest=JSON.parse(await fs.readFile(path.join(dir,'samples-manifest.json'),'utf8'))
  validateUnsignedManifest(manifest)
  const mapping={'b2b-tax-invoice':'b2b-multi-line-discount-vat','b2c-simplified-invoice':'b2c-simplified','credit-note':'credit-note'}
  const hash=b=>createHash('sha256').update(b).digest('hex')
  for(const [type,fixture] of Object.entries(mapping)) {
    const item=manifest.items.find(i=>i.pdf===`digitalinvoice-${type}-specimen-v1.2.pdf`)
    const expected=`digitalinvoice-${fixture}-v1.2.json`
    assert(item.renderedBy==='admin/src/components/documents/pdf.jsx' && item.payloadFile===expected,SUBMISSION_BLOCKER)
    const raw=await fs.readFile(path.join(docs,'sample-payloads',expected))
    assert(item.payloadSha256===hash(raw)&&item.irn===JSON.parse(raw).irn,`Specimen payload mismatch: ${type}`)
    assert(item.pdfSha256===hash(await fs.readFile(path.join(dir,item.pdf)))&&item.previewSha256===hash(await fs.readFile(path.join(dir,item.preview))),`Specimen file mismatch: ${type}`)
  }
  return 3
}
export async function verifyResubmissionSource(root=process.cwd(), {strict=false}={}) {
  const api=await fs.readFile(path.join(root,'src/content/docs/api.md'),'utf8')
  const endpoints=verifyApiCoverage(api)
  for(const route of ['project-review','architecture']) {
    const doc=await fs.readFile(path.join(root,`src/content/docs/${route}.md`),'utf8')
    assert(/^status: published$/m.test(doc),`Missing published documentation: ${route}`)
    await fs.access(path.join(root,`src/app/developers/${route}/page.js`))
  }
  const sitemap=await fs.readFile(path.join(root,'src/app/sitemap.js'),'utf8')
  assert(sitemap.includes("['project-review', '/developers/project-review/']"),'Missing project review sitemap registration')
  const assets=await verifyPublicationAssets(path.join(root,'public'))
  // Technical documentation gate only; hashes bind fresh specimen assets to JSON, not remote evidence.
  if(strict) {
    for(const endpoint of ['POST | /integrations/v1/invoices |','POST | /integrations/v1/invoices/{id}/submit |','GET | /integrations/v1/invoices/{id}/nrs |','GET | /integrations/v1/invoices/{id}/download?format=json or pdf |','PATCH | /integrations/v1/invoices/{id}/payment |','POST | /integrations/v1/credit-notes |','GET | /integrations/v1/resources/{name} |','POST | /nrs/webhook/{token} |']) assert(api.includes(endpoint),`Missing SI/APP route: ${endpoint}`)
    await verifyFreshSpecimens(path.join(root,'public'))
  }
  return {endpoints,assets,retired:RETIRED.length}
}
if(process.argv[1] && import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const args=process.argv.slice(2)
    if(args.some(a=>a!=='--nrs')) throw new Error('Usage: verify-nrs-resubmission.mjs [--nrs]')
    const result=await verifyResubmissionSource(process.cwd(),{strict:args.includes('--nrs')})
    console.log(`PASS: ${result.endpoints} endpoint/resource entries, ${result.assets} current assets, ${result.retired} retired assets absent. Ordinary documentation checks only.`)
    console.log(args.includes('--nrs') ? 'Technical Capabilities source gate passed; not NRS issuance or accreditation evidence.' : 'Strict technical gate not requested.')
  } catch(error) { console.error(`FAIL: ${error.message}`); process.exitCode=1 }
}
