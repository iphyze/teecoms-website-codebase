import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyApiCoverage, verifyResubmissionSource, verifyPublicationAssets, validateUnsignedManifest, RETIRED, SUBMISSION_BLOCKER } from '../scripts/verify-nrs-resubmission.mjs'
const root=fileURLToPath(new URL('..',import.meta.url))
const api=await fs.readFile(path.join(root,'src/content/docs/api.md'),'utf8')
const manifest=JSON.parse(await fs.readFile(path.join(root,'public/docs/samples/samples-manifest.json'),'utf8'))

test('full resubmission source passes ordinary checks; strict submission requires matching fresh specimens',async()=>{
  assert.deepEqual(await verifyResubmissionSource(root),{endpoints:23,assets:33,retired:23})
  if(manifest.items.filter(i=>i.specimen).every(i=>i.renderedBy==='admin/src/components/documents/pdf.jsx')) await verifyResubmissionSource(root,{strict:true})
  else await assert.rejects(verifyResubmissionSource(root,{strict:true}), e=>e.message===SUBMISSION_BLOCKER)
})
test('reject missing SI route, wrong method, missing APP acknowledgement and missing resource row',()=>{
  for(const row of ['| POST | /api/v1/invoice/sign','| GET | /api/v1/invoice/download/{irn}','| PATCH | /api/v1/invoice/transmit/{irn}','| payment_means | payment_means[].payment_means_code |']) {
    assert.ok(api.includes(row))
    assert.throws(()=>verifyApiCoverage(api.replace(row,'| DELETED |')),/Missing/)
  }
})
test('exported HTML table coverage accepts equivalent markup but rejects wrong method',()=>{
  // Small markup fixture models the relevant rendered tables, not a Next build.
  const rows=api.split('\n').filter(l=>l.startsWith('|')).map(l=>`<tr>${l.split('|').slice(1,-1).map(c=>`<td>${c.trim().replace(/`([^`]+)`/g,'<code>$1</code>')}</td>`).join('')}</tr>`).join('\n')
  const html=`<p>/api/v1/invoice/resources/</p><table>${rows}</table>`
  assert.equal(verifyApiCoverage(html,true),23)
  assert.throws(()=>verifyApiCoverage(html.replace('<td>PATCH</td><td>/api/v1/invoice/update/{irn}','<td>GET</td><td>/api/v1/invoice/update/{irn}'),true),/Missing API method/)
})
test('unsigned manifest rejects fabricated QR, validation and issuance flags or missing layout',()=>{
  assert.equal(validateUnsignedManifest(manifest),4)
  for(const field of ['nrsValidated','nrsIssued']) {
    const copy=structuredClone(manifest); copy.items[0][field]=true
    assert.throws(()=>validateUnsignedManifest(copy),/must not claim/)
  }
  const copy=structuredClone(manifest); copy.items.pop()
  assert.throws(()=>validateUnsignedManifest(copy),/four fictional/)
})
test('reject retired assets, missing project review, and modified payload with null',async()=>{
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'nrs-release-'))
  try {
    await fs.cp(path.join(root,'public/docs'),path.join(tmp,'docs'),{recursive:true})
    const retired=path.join(tmp,RETIRED[0]); await fs.writeFile(retired,'{}')
    await assert.rejects(verifyPublicationAssets(tmp),/Retired public asset/); await fs.unlink(retired)
    const project=path.join(tmp,'docs/digitalinvoice-nrs-mbs-project-review-v1.1.pdf'); await fs.rename(project,`${project}.bak`)
    await assert.rejects(verifyPublicationAssets(tmp),/ENOENT/); await fs.rename(`${project}.bak`,project)
    const payload=path.join(tmp,'docs/sample-payloads/digitalinvoice-b2c-simplified-v1.2.json')
    const p=JSON.parse(await fs.readFile(payload,'utf8')); p.note=null; await fs.writeFile(payload,JSON.stringify(p))
    await assert.rejects(verifyPublicationAssets(tmp),/null at/)
  } finally { await fs.rm(tmp,{recursive:true,force:true}) }
})
test('security and timeline reflect handover while SLA remains approval-date baseline',async()=>{
  const read=f=>fs.readFile(path.join(root,f),'utf8')
  const security=await read('src/content/docs/security.md'); assert.match(security,/57\/57/); assert.match(security,/31536000/); assert.match(security,/independent retest remain outstanding/)
  const timeline=await read('src/content/docs/timeline.md'); assert.match(timeline,/Historical planning baseline/); assert.match(timeline,/30 Nov 2026/)
  assert.match(await read('src/app/sla/page.js'),/does not amend the approved service terms/)
})
