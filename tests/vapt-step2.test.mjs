import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, writeFile, readFile, rm, access } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCsp, inlineScriptHashes, policy } from '../scripts/build-csp.mjs'
import { headerFailures, disclosureFailures } from '../scripts/check-security-headers.mjs'

const hash = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`
const root = new URL('../', import.meta.url)
const read = (name) => readFile(new URL(name, root), 'utf8')
const website = 'https://teecomsintegratedsolutions.ng'
const approvedHeaders = (csp) => new Headers({
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Permitted-Cross-Domain-Policies': 'none',
})
test('hashes exact script text, preserving whitespace and entities, ignoring external scripts and inert lookalikes', () => {
  const a = '  window.test="&amp;";\n'
  const b = 'const x="<tag>";'
  const markup = `<!-- <script>bad()</script> --><div title="<script>bad()</script>"></div><textarea><script>bad()</script></textarea><style>/*<script>bad()</script>*/</style><script DATA-X=">" TYPE="application/javascript">${a.replaceAll('\n', '\r\n')}</script><SCRIPT>${b}</SCRIPT><script SRC=/asset.js>ignored()</script><script>${b}</script>`
  assert.deepEqual(inlineScriptHashes(markup), [hash(a), hash(b)].sort())
  assert.throws(() => inlineScriptHashes('<script>oops'), /Unclosed/)
  assert.throws(() => inlineScriptHashes('<script><!--<script></script>'), /Ambiguous/)
})
test('strict policy includes Turnstile, permits inline styles only and rejects missing hashes', () => {
  const html = '<script>theme()</script>'
  const good = approvedHeaders(policy(inlineScriptHashes(html)))
  assert.deepEqual(headerFailures(good, 'website', html), [])
  const bad = approvedHeaders(policy())
  assert.ok(headerFailures(bad, 'website', html).some((v) => v.includes('inline hash missing')))
  good.set('X-Powered-By', 'PHP'); assert.ok(headerFailures(good, 'website').includes('x-powered-by still present'))
  const unsafe = approvedHeaders(policy().replace("script-src 'self'", "script-src 'self' 'unsafe-inline'"))
  assert.ok(headerFailures(unsafe, 'website').length)
  assert.ok(headerFailures(approvedHeaders(policy() + "; script-src-elem 'unsafe-inline'"), 'website').length)
})
test('export generator covers all HTML, 404s and nested docs, preserves contact ACL and handles header budget/idempotency', async (t) => {
  const outDir = await mkdtemp(path.join(os.tmpdir(), 'vapt-csp-'))
  t.after(() => rm(outDir, { recursive: true, force: true }))
  const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
  await mkdir(path.join(outDir, 'security/disclosure'), { recursive: true })
  const pages = { 'index.html': '<script>one()</script>', '404.html': '<script>notFound()</script>', 'security/disclosure/index.html': `<link rel="canonical" href="${website}/security/disclosure/"><script>two()</script>` }
  for (const [name, html] of Object.entries(pages)) await writeFile(path.join(outDir, name), html)
  const shared = await buildCsp({ outDir, publicDir })
  assert.equal(shared.pages, 3); assert.equal(shared.perPage, false)
  const ht = await readFile(path.join(outDir, '.htaccess'), 'utf8')
  for (const html of Object.values(pages)) for (const h of inlineScriptHashes(html)) assert.ok(ht.includes(h))
  assert.equal(await readFile(path.join(outDir, 'api/.htaccess'), 'utf8'), await read('public/api/.htaccess'))
  assert.equal(await readFile(path.join(outDir, '.well-known/security.txt'), 'utf8'), await read('public/.well-known/security.txt'))
  const scoped = await buildCsp({ outDir, publicDir, maxBytes: Buffer.byteLength(policy()) + 100 })
  assert.equal(scoped.perPage, true)
  const child = path.join(outDir, 'security/disclosure/.htaccess')
  const childText = await readFile(child, 'utf8')
  assert.ok(childText.includes(hash('two()'))); assert.ok(!childText.includes(hash('one()')))
  await buildCsp({ outDir, publicDir, maxBytes: Buffer.byteLength(policy()) + 100 })
  assert.equal(await readFile(child, 'utf8'), childText)
  await buildCsp({ outDir, publicDir })
  await assert.rejects(access(child), { code: 'ENOENT' })
  await assert.rejects(buildCsp({ outDir, publicDir, maxBytes: 10 }), /CSP exceeds/)
  await writeFile(path.join(outDir, 'security/disclosure/index.html'), '<link rel="canonical" href="https://www.teecomsintegratedsolutions.ng/security/disclosure/">')
  await assert.rejects(buildCsp({ outDir, publicDir }), /NEXT_PUBLIC_SITE_URL/)
})
test('disclosure publication and RFC 9116 content are linked via existing docs pipeline', async () => {
  const txt = await read('public/.well-known/security.txt')
  assert.deepEqual(disclosureFailures(txt, website, 'text/plain; charset=UTF-8', Date.parse('2026-12-01T00:00:00Z')), [])
  assert.ok(disclosureFailures(txt, website, 'text/html', Date.parse('2027-12-02')).length >= 2)
  const md = await read('src/content/docs/disclosure.md')
  for (const term of ['status: published', 'three business days', 'Safe harbour', 'bug bounty', 'api.teecomsintegratedsolutions.ng', 'app.teecomsintegratedsolutions.ng']) assert.ok(md.includes(term))
  for (const name of ['src/content/docs/navigation.js', 'src/app/sitemap.js', 'src/content/docs/security.md', 'scripts/verify-docs-release.mjs']) assert.ok((await read(name)).includes('/security/disclosure/'))
  assert.ok((await read('src/lib/docs/index.js')).includes("'disclosure'"))
  assert.match(await read('scripts/build.mjs'), /await runNextBuild\(\)[\s\S]*await writeMailerEnv\(\)[\s\S]*await buildCsp\(\)/)
  assert.match(await read('src/app/security/disclosure/page.js'), /<DocsLayout document=\{document\}/)
})
