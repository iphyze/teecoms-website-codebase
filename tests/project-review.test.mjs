import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
const root = process.cwd()
const read = (name) => fs.readFile(path.join(root, name), 'utf8')
const review = await read('src/content/docs/project-review.md')
const route = '/developers/project-review/'
const pdf = '/docs/digitalinvoice-nrs-mbs-project-review-v1.1.pdf'

test('review uses the existing server-rendered documentation route and metadata', async () => {
  assert.match(await read('src/lib/docs/index.js'), /VALID_SLUGS[^\n]*'project-review'/)
  const page = await read('src/app/developers/project-review/page.js')
  assert.ok(page.includes("getDocumentation('project-review')"))
  assert.ok(page.includes(`docsMetadata(document, '${route}')`))
  assert.ok(page.includes('<DocsLayout'))
  assert.match(review, /^---\n[\s\S]*?\nstatus: published\n/)
})

test('review is discoverable via navigation, hub and sitemap', async () => {
  const nav = await read('src/content/docs/navigation.js')
  assert.ok(nav.includes(`id: 'project-review'`))
  assert.equal(nav.split(route).length - 1, 2)
  assert.ok((await read('src/app/sitemap.js')).includes(`['project-review', '${route}']`))
  assert.ok((await read('src/content/docs/developers.md')).includes(route))
})

test('versioned PDF is present and release verification requires it', async () => {
  assert.ok(review.includes(`pdf: ${pdf}`))
  const file = await fs.readFile(path.join(root, 'public', pdf.slice(1)))
  assert.equal(file.subarray(0, 5).toString(), '%PDF-')
  const verifier = await read('scripts/verify-docs-release.mjs')
  assert.ok(verifier.includes(`'project-review': '${route}'`))
  assert.ok(verifier.includes(`path: '${pdf}', kind: 'pdf', doc: 'project-review'`))
  assert.ok(verifier.includes('NRS gate: app-rendered specimen payload and asset hashes'))
})

test('review has every section, both application roles and explicit absence of remote acceptance', () => {
  assert.equal([...review.matchAll(/^## \d+\./gm)].length, 14)
  assert.ok(review.includes('System Integrator (SI)'))
  assert.ok(review.includes('Access Point Provider (APP)'))
  assert.ok(review.includes('No sandbox credentials are available'))
  assert.ok(review.includes('NR = not run'))
  assert.equal([...review.matchAll(/^\| [^\n]+ \| NR \| NR \| NR \| NR \| NR \| NR \| NR \| — \|$/gm)].length, 8)
  assert.ok(review.includes('An independent retest by CYBERGON LIMITED will follow.'))
})

test('all internal review download and route references resolve in source', async () => {
  const links = [...review.matchAll(/\]\((\/[^)]+)\)/g)].map(m => m[1])
  for (const url of links) {
    const target = url.startsWith('/docs/') ? path.join(root, 'public', url.slice(1)) : path.join(root, 'src/app', url.slice(1), 'page.js')
    await fs.access(target)
  }
})

test('SLA targets are grounded in the approved source', async () => {
  const sla = await read('src/content/docs/sla.md')
  for (const term of ['99.5%', 'within 5 minutes', 'within 1 hour', 'up to 24 hours', 'within 15 minutes']) assert.ok(sla.toLowerCase().includes(term))
  for (const term of ['99.5%', 'Within 5 minutes', 'Within 1 hour', 'up to 24 hours', 'Within 15 minutes']) assert.ok(review.includes(term))
})
