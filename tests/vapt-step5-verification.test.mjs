import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { headerFailures, inspectApi } from '../scripts/check-security-headers.mjs'
const api = 'https://api.teecomsintegratedsolutions.ng/digitalinvoice-server/api'
const origin = new URL(api).origin
const read = file => readFile(new URL(`../${file}`, import.meta.url), 'utf8')
const headers = () => new Headers({
  'strict-transport-security':'max-age=31536000; includeSubDomains', 'x-content-type-options':'nosniff', 'x-frame-options':'DENY',
  'referrer-policy':'no-referrer', 'permissions-policy':'camera=(), microphone=(), geolocation=()', 'cross-origin-opener-policy':'same-origin',
  'cross-origin-resource-policy':'same-site', 'x-permitted-cross-domain-policies':'none',
  'content-security-policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'", 'cache-control':'no-store, no-cache, must-revalidate, max-age=0',
})
function fixture({broken = false} = {}) {
  const calls = []
  const request = async (url, method) => {
    calls.push([url, method]); const h = headers(); const path = new URL(url).pathname
    if (url.startsWith('http:')) return new Response(null, {status: broken ? 200 : 308, headers: {location: url.replace('http:', 'https:')}})
    if (path === '/.well-known/security.txt') {
      h.set('content-type','text/plain; charset=UTF-8')
      const text = `Contact: mailto:security@teecomsintegratedsolutions.ng\nContact: https://teecomsintegratedsolutions.ng/security/disclosure/\nExpires: ${new Date(Date.now()+30*86400000).toISOString().replace(/\.\d{3}Z$/, 'Z')}\nPreferred-Languages: en\nCanonical: ${origin}/.well-known/security.txt\nPolicy: https://teecomsintegratedsolutions.ng/security/disclosure/\n`
      return new Response(text, {status:200, headers:h})
    }
    if (method === 'HEAD') return new Response(null, {status: broken && path.endsWith('composer.json') ? 200 : 404, headers:h})
    h.set('content-type','application/json; charset=utf-8')
    if (url === api + '/') return new Response(JSON.stringify({status:'success', data:{environment:broken?'dev':'production'}}), {status:200, headers:h})
    if (broken && path.endsWith('customer-portal')) h.delete('cache-control')
    return new Response(JSON.stringify({status:'failed'}), {status:404, headers:h})
  }
  return {calls, request}
}
test('API policy is restrictive and no-store; missing or mismatched headers fail', () => {
  assert.deepEqual(headerFailures(headers(), 'api'), [])
  for (const [name, value] of [['cache-control','public'],['x-powered-by','PHP'],['cross-origin-resource-policy','same-origin'],['content-security-policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'"]]) {
    const h = headers(); h.set(name,value); assert.ok(headerFailures(h,'api').length)
  }
})
test('combined API checks exercise private paths only with HEAD, portal without token and both redirects', async () => {
  const f = fixture(); const rows = await inspectApi(api, f.request)
  assert.equal(rows.length, 22); assert.ok(rows.every(r => r.result === 'PASS'), JSON.stringify(rows))
  for (const path of ['/composer.json','/tests/nrs_ubl_unit.php','/migrations/']) assert.ok(f.calls.some(([url,method]) => url === api + path && method === 'HEAD'))
  assert.ok(f.calls.some(([url,method]) => url === api + '/public/customer-portal?track=0' && method === 'GET'))
  assert.ok(f.calls.every(([url,method]) => ['HEAD','GET'].includes(method) && !url.includes('token=')))
  const bad = await inspectApi(api, fixture({broken:true}).request)
  for (const term of ['composer.json','customer-portal','HTTPS redirect']) assert.ok(bad.some(r => r.target.includes(term) && r.result === 'FAIL'))
  assert.ok(bad.some(r => r.detail.includes('environment is not production')))
})
test('staging contact ACL cannot override root access gate with a public exception', async () => {
  const root = await read('deploy/nonprod.htaccess.example'), contact = await read('deploy/nonprod-contact.htaccess.example')
  assert.match(root, /SSLRequireSSL/); assert.match(root, /Require valid-user/); assert.match(root, /X-Robots-Tag "noindex, nofollow"/)
  assert.match(contact, /Require all denied/); assert.match(contact, /<Files "contact\.php">\s+Require valid-user/)
  assert.doesNotMatch(contact, /Require all granted/)
  assert.match(root, /Keep the generated Content-Security-Policy/)
})
