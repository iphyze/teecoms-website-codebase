#!/usr/bin/env node
/** VAPT-08/12/15 — Steps 2–5: public, non-authenticated checks for all three hosts.
 * node scripts/check-security-headers.mjs https://teecomsintegratedsolutions.ng https://app.teecomsintegratedsolutions.ng https://api.teecomsintegratedsolutions.ng/digitalinvoice-server/api
 */
import { inlineScriptHashes, policy } from './build-csp.mjs'
import { pathToFileURL } from 'node:url'

const WEBSITE = 'https://teecomsintegratedsolutions.ng'
const APP = 'https://app.teecomsintegratedsolutions.ng'
const API = 'https://api.teecomsintegratedsolutions.ng/digitalinvoice-server/api'
const EMAIL = 'mailto:security@teecomsintegratedsolutions.ng'
const DISCLOSURE = `${WEBSITE}/security/disclosure/`
const WEBSITE_PAGES = ['/', '/developers/', '/developers/api/', '/developers/data-structure/', '/developers/samples/', '/developers/architecture/', '/developers/security/', '/developers/timeline/', '/sla/', '/security/disclosure/']
const PERMISSIONS = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
const COMMON = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': PERMISSIONS,
  'cross-origin-resource-policy': 'same-origin', 'x-permitted-cross-domain-policies': 'none',
}
const normalized = (s) => s?.replace(/\s+/g, '').toLowerCase()
const directives = (s) => new Map(s.split(';').map((d) => d.trim().split(/\s+/)).filter(([key]) => key).map(([key, ...v]) => [key, v]))
export function headerFailures(headers, kind, html) {
  const failures = []
  const expectedHeaders = { ...COMMON, 'cross-origin-opener-policy': kind === 'app' ? 'same-origin-allow-popups' : 'same-origin' }
  if (kind === 'api') Object.assign(expectedHeaders, {
    'referrer-policy': 'no-referrer', 'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'cross-origin-resource-policy': 'same-site',
  })
  for (const [name, value] of Object.entries(expectedHeaders)) {
    if (normalized(headers.get(name)) !== normalized(value)) failures.push(name)
  }
  if (headers.has('x-powered-by')) failures.push('x-powered-by still present')
  const csp = headers.get('content-security-policy') || ''
  const map = directives(csp)
  const script = map.get('script-src') || []
  // Reject duplicate policies/directives and unrestricted script execution.
  const names = csp.split(';').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)
  if (!csp || csp.includes(',') || names.length !== new Set(names).size || script.includes("'unsafe-inline'") || script.includes("'unsafe-eval'")) failures.push('CSP missing, duplicated or unsafe')
  if (kind === 'api') {
    const expected = directives("default-src 'none'; frame-ancestors 'none'; base-uri 'none'")
    if (map.size !== expected.size || [...expected].some(([name, values]) => map.get(name)?.join(' ') !== values.join(' '))) failures.push('API CSP must be exactly restrictive')
    if (!cache(headers, 'no-store')) failures.push('API Cache-Control expected no-store')
  } else if (kind === 'website') {
    const baseline = directives(policy())
    if ([...map.keys()].some((name) => !baseline.has(name))) failures.push('Unexpected website CSP directive')
    for (const [name, expected] of baseline) {
      const actual = map.get(name) || []
      if (name === 'script-src') {
        if (expected.some((v) => !actual.includes(v)) || actual.some((v) => !expected.includes(v) && !/^'sha256-[A-Za-z0-9+/]{43}='$/.test(v))) failures.push('website script-src')
      } else if (actual.length !== expected.length || expected.some((v) => !actual.includes(v))) failures.push(`website CSP ${name}`)
    }
    if (html !== undefined) for (const hash of inlineScriptHashes(html)) if (!script.includes(hash)) failures.push(`inline hash missing ${hash}`)
  } else {
    const expected = directives("default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://checkout.paystack.com https://*.paystack.co; script-src 'self' 'wasm-unsafe-eval' https://accounts.google.com https://*.gstatic.com https://js.paystack.co https://*.paystack.co; style-src 'self' 'unsafe-inline' https://accounts.google.com https://*.gstatic.com; img-src 'self' data: blob: https://api.teecomsintegratedsolutions.ng https://accounts.google.com https://*.gstatic.com https://*.googleusercontent.com https://*.paystack.co; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' data: https://api.teecomsintegratedsolutions.ng https://accounts.google.com https://*.googleapis.com https://api.paystack.co https://*.paystack.co; frame-src https://accounts.google.com https://*.google.com https://*.paystack.co https://checkout.paystack.com; worker-src 'self' blob:; upgrade-insecure-requests")
    if (map.size !== expected.size) failures.push('App CSP directive count')
    for (const [name, values] of expected) {
      const actual = map.get(name) || []
      if (actual.length !== values.length || values.some((v) => !actual.includes(v))) failures.push(`app CSP ${name}`)
    }
  }
  return failures
}
export function disclosureFailures(text, origin, contentType, now = Date.now()) {
  const failures = []
  if (!/^text\/plain(?:\s*;\s*charset\s*=\s*"?utf-8"?)?$/i.test(contentType || '')) failures.push('security.txt MIME type')
  const values = (name) => text.split(/\r?\n/).filter((line) => line.startsWith(`${name}: `)).map((line) => line.slice(name.length + 2))
  for (const [name, value] of [['Contact', EMAIL], ['Contact', DISCLOSURE], ['Canonical', `${origin}/.well-known/security.txt`], ['Policy', DISCLOSURE], ['Preferred-Languages', 'en']]) if (!values(name).includes(value)) failures.push(`security.txt ${name}`)
  const expires = values('Expires')
  const end = Date.parse(expires[0])
  if (expires.length !== 1 || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(expires[0] || '') || !(end > now && end <= now + 366 * 86400000)) failures.push('security.txt expiry')
  return failures
}
const cache = (headers, expect) => {
  const value = headers.get('cache-control') || ''
  return expect.split(',').every((part) => value.toLowerCase().split(',').map((s) => s.trim()).includes(part.trim()))
}
const request = (url, method = 'GET') => fetch(url, { method, redirect: 'manual', signal: AbortSignal.timeout(15000) })
const sameOriginAssets = (html, origin, prefix) => [...new Set([...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map((m) => {
  try { const url = new URL(m[1], origin); return url.origin === origin && url.pathname.startsWith(prefix) ? url.pathname : null } catch { return null }
}).filter(Boolean))]
/** API checks deliberately use HEAD for private paths and invalid/no token for portal. */
export async function inspectApi(api, requestFn = request) {
  const rows = []
  const origin = new URL(api).origin
  const add = (target, failures, server) => rows.push({ target, result: failures.length ? 'FAIL' : 'PASS', detail: failures.join('; ') || (server ? `Server exposed (hosting action): ${server}` : '') })
  const inspect = async (url, method, expected, { disclosure = false, jsonStatus, welcome = false } = {}) => {
    try {
      const response = await requestFn(url, method)
      const failures = headerFailures(response.headers, 'api')
      if (response.status !== expected) failures.push(`HTTP ${response.status}, expected ${expected}`)
      if (disclosure) failures.push(...disclosureFailures(await response.text(), origin, response.headers.get('content-type')))
      else if (jsonStatus && response.status === expected) {
        if (!/^application\/json(?:;|$)/i.test(response.headers.get('content-type') || '')) failures.push('Expected JSON MIME type')
        const data = await response.json()
        if (data?.status !== jsonStatus) failures.push(`Expected JSON status ${jsonStatus}`)
        if (welcome && data?.data?.environment !== 'production') failures.push('API environment is not production')
      } else await response.body?.cancel()
      add(`${method} ${url}`, failures, response.headers.get('server'))
    } catch (error) { add(`${method} ${url}`, [error.message]) }
  }
  await inspect(api + '/', 'GET', 200, { jsonStatus: 'success', welcome: true })
  await inspect(api + '/nonexistent-vapt-route', 'GET', 404, { jsonStatus: 'failed' })
  // Missing token is invalid; track=0 makes the intent explicitly read-only.
  await inspect(api + '/public/customer-portal?track=0', 'GET', 404, { jsonStatus: 'failed' })
  await inspect(origin + '/.well-known/security.txt', 'GET', 200, { disclosure: true })
  for (const path of ['/composer.json', '/composer.lock', '/tests/nrs_ubl_unit.php', '/migrations/', '/routes/', '/includes/', '/docs/', '/schemas/', '/storage/', '/vendor/', '/scripts/', '/utils/', '/deploy/', '/.env', '/backup.sql', '/backup.zip']) {
    await inspect(api + path, 'HEAD', 404)
  }
  for (const path of ['/', new URL(api).pathname + '/']) {
    const insecure = origin.replace('https:', 'http:') + path + '?vapt=1'
    try {
      const response = await requestFn(insecure, 'HEAD')
      const failures = [301, 308].includes(response.status) && response.headers.get('location') === origin + path + '?vapt=1' ? [] : ['Expected permanent HTTPS redirect preserving path/query']
      if (response.headers.has('x-powered-by')) failures.push('x-powered-by still present')
      await response.body?.cancel()
      add(`${insecure} HTTPS redirect`, failures, response.headers.get('server'))
    } catch (error) { add(`${insecure} HTTPS redirect`, [error.message]) }
  }
  return rows
}
async function run(website, app, api) {
  const rows = []
  const add = (target, failures, server) => rows.push({ target, result: failures.length ? 'FAIL' : 'PASS', detail: failures.join('; ') || (server ? `Server exposed (hosting action): ${server}` : '') })
  const inspect = async (origin, kind, route, expected, { html = false, caching, securityTxt = false, method = 'GET' } = {}) => {
    try {
      const response = await request(origin + route, method)
      const body = (html || securityTxt) ? await response.text() : undefined
      if (body === undefined) await response.body?.cancel()
      const failures = headerFailures(response.headers, kind, html ? body : undefined)
      if (response.status !== expected) failures.push(`HTTP ${response.status}, expected ${expected}`)
      if (caching && !cache(response.headers, caching)) failures.push(`Cache-Control expected ${caching}`)
      if (securityTxt) failures.push(...disclosureFailures(body, origin, response.headers.get('content-type')))
      add(`${method} ${origin}${route}`, failures, response.headers.get('server'))
      return body || ''
    } catch (error) { add(`${method} ${origin}${route}`, [error.message]); return '' }
  }
  for (const [origin, kind] of [[website, 'website'], [app, 'app']]) {
    let html = ''
    for (const route of kind === 'website' ? WEBSITE_PAGES : ['/', '/portal/vapt-verification-placeholder']) html += await inspect(origin, kind, route, 200, { html: true, caching: 'no-cache' })
    await inspect(origin, kind, '/.well-known/security.txt', 200, { securityTxt: true, caching: 'no-cache' })
    await inspect(origin, kind, '/.well-known/vapt-missing-verification.txt', 404)
    if (kind === 'website') {
      await inspect(origin, kind, '/api/contact.php', 405, { caching: 'no-store' })
      await inspect(origin, kind, '/api/contact.php?action=token', 200, { caching: 'no-store' })
      await inspect(origin, kind, '/docs/digitalinvoice-api-documentation-v1.2.pdf', 200, { caching: 'max-age=86400', method: 'HEAD' })
      await inspect(origin, kind, '/images/brand/teecoms-logo-dark.webp', 200, { caching: 'max-age=86400', method: 'HEAD' })
      await inspect(origin, kind, '/sitemap.xml', 200, { method: 'HEAD' })
      await inspect(origin, kind, '/robots.txt', 200, { method: 'HEAD' })
      await inspect(origin, kind, '/vapt-missing-verification-page/', 404, { html: true, caching: 'no-store' })
    } else {
      await inspect(origin, kind, '/theme-init.js', 200, { caching: 'no-cache', method: 'HEAD' })
      await inspect(origin, kind, '/site.webmanifest', 200, { caching: 'no-cache', method: 'HEAD' })
      await inspect(origin, kind, '/favicon.svg', 200, { method: 'HEAD' })
    }
    const prefix = kind === 'website' ? '/_next/static/' : '/assets/'
    const assets = sameOriginAssets(html, origin, prefix)
    // Fonts and background assets can be referenced from CSS rather than HTML.
    for (const sheet of assets.filter((asset) => asset.endsWith('.css'))) {
      try {
        const response = await request(origin + sheet)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const css = await response.text()
        for (const match of css.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/gi)) {
          const url = new URL(match[1] || match[2] || match[3], origin + sheet)
          if (url.origin === origin && url.pathname.startsWith(prefix) && !assets.includes(url.pathname)) assets.push(url.pathname)
        }
      } catch (error) { add(`${origin}${sheet} CSS asset discovery`, [error.message]) }
    }
    if (!assets.length) add(`${origin} built assets`, ['No build assets discovered in HTML'])
    // Check one actual referenced asset of each available type (JS, CSS, font, etc.).
    const byType = new Map(assets.map((p) => [p.split('.').at(-1), p]))
    for (const route of byType.values()) await inspect(origin, kind, route, 200, { caching: /\.(js|css|woff2|svg|png|ico|webp)$/.test(route) || kind === 'website' ? 'max-age=31536000, immutable' : undefined, method: 'HEAD' })
    try {
      const http = origin.replace('https:', 'http:')
      const response = await request(http + '/?vapt=1', 'HEAD')
      add(`${http} HTTPS redirect`, [301, 302, 307, 308].includes(response.status) && response.headers.get('location') === `${origin}/?vapt=1` ? [] : ['Unexpected redirect status or destination'])
    } catch (error) { add(`${origin} HTTP redirect`, [error.message]) }
  }
  try {
    const response = await request('https://www.teecomsintegratedsolutions.ng/security/disclosure/?vapt=1', 'HEAD')
    add('www canonical redirect', [301, 302, 307, 308].includes(response.status) && response.headers.get('location') === `${website}/security/disclosure/?vapt=1` ? [] : ['Unexpected redirect status or destination'])
  } catch (error) { add('www canonical redirect', [error.message]) }
  if (api) rows.push(...await inspectApi(api))
  console.table(rows)
  if (rows.some((r) => r.result === 'FAIL')) process.exitCode = 1
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const args = process.argv.slice(2)
  const [website = WEBSITE, app = APP, api = API, ...extra] = args
  // Keep the original explicit two-host invocation working for Step 2 deployments.
  if (extra.length || website !== WEBSITE || app !== APP || api !== API) {
    console.error(`Checker accepts only the approved production hosts: ${WEBSITE} ${APP} ${API}`)
    process.exitCode = 1
  } else await run(website, app, args.length === 2 ? undefined : api)
}
