import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const read = (name, enc) => fs.readFile(new URL(`../${name}`, import.meta.url), enc)
const architecture = await read('src/content/docs/architecture.md', 'utf8')
const review = await read('src/content/docs/project-review.md', 'utf8')
const verifier = await read('scripts/verify-docs-release.mjs', 'utf8')
const names = ['system-data-flow', 'clearance-reporting']
const prefix = name => `docs/diagrams/digitalinvoice-nrs-${name}-v1.1`

test('v1.1 primary architecture appears before historical reference and links to both sheets', () => {
  assert.match(architecture, /pdf: \/docs\/digitalinvoice-architecture-v1\.1\.pdf/)
  const first = architecture.indexOf(`![DigitalInvoice`)
  assert.ok(first >= 0 && first < architecture.indexOf('historical reference'))
  for (const name of names) {
    for (const ext of ['svg', 'png']) assert.ok(architecture.includes(`/${prefix(name)}.${ext}`))
    assert.ok(review.includes(`/${prefix(name)}.svg`))
  }
})
test('editable SVGs are A3, self-contained, print-white and have identical dark-mode companions', async () => {
  for (const name of names) {
    const svg = await read(`public/${prefix(name)}.svg`, 'utf8')
    assert.match(svg, /width="420mm" height="297mm" viewBox="0 0 1680 1188"/)
    assert.match(svg, /<title id="title">/)
    assert.match(svg, /<desc id="desc">/)
    assert.match(svg, /<rect x="0" y="0" width="1680" height="1188"[^>]+fill="#ffffff"/)
    assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\b(?:href|src)=/i)
    assert.equal(svg, await read(`public/${prefix(name)}-dark.svg`, 'utf8'))
  }
})
test('PNG sheets have A3 raster dimensions and 300 dpi physical resolution', async () => {
  for (const name of names) {
    const b = await read(`public/${prefix(name)}.png`)
    assert.equal(b.readUInt32BE(16), 4961); assert.equal(b.readUInt32BE(20), 3508)
    let offset = 8, density = null
    while (offset + 12 <= b.length) {
      const len = b.readUInt32BE(offset), type = b.toString('ascii', offset+4, offset+8)
      if (type === 'pHYs') density = [b.readUInt32BE(offset+8), b.readUInt32BE(offset+12), b[offset+16]]
      offset += len + 12
    }
    assert.deepEqual(density, [11811, 11811, 1])
  }
})
test('download and release registrations retain primary and historical versions', async () => {
  for (const f of ['digitalinvoice-architecture-v1.1.pdf','digitalinvoice-architecture-v1.0.pdf','digitalinvoice-nrs-mbs-project-review-v1.1.pdf']) {
    assert.equal((await read(`public/docs/${f}`)).subarray(0,5).toString(), '%PDF-')
    assert.ok(verifier.includes(`/docs/${f}`))
  }
  assert.ok(verifier.includes("...['system-data-flow', 'clearance-reporting'].flatMap"))
  for (const ext of ['svg','-dark.svg','png']) assert.ok(verifier.includes(ext))
  const build = await read('scripts/build.mjs','utf8')
  assert.match(build, /!PRINT_DIAGRAMS\.has\(filePath\)/)
  assert.ok(verifier.includes('NRS gate: app-rendered specimen payload and asset hashes'))
})
test('numbered data legend covers all 15 exchanges; gated paths and issuance deadline remain explicit', async () => {
  assert.deepEqual([...architecture.matchAll(/^\| (\d+) \|/gm)].map(m=>Number(m[1])), Array.from({length:15},(_,i)=>i+1))
  for (const phrase of ['read-only','No NRS sandbox access','no production licence','approval + 24 hours','issue-time deadline','not evidence of regulatory reporting','JAdES/CSID']) assert.ok(architecture.includes(phrase), phrase)
  const sheet = await read(`public/${prefix('system-data-flow')}.svg`,'utf8')
  for (const phrase of ['x-api-key / x-api-secret','OAuth 2.0','HMAC webhooks','MBS360 verification','TLS 1.2+','No live sender']) assert.ok(sheet.includes(phrase), phrase)
})
