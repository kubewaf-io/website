// Load the built site in Chromium and fail on console errors, page errors,
// or Content-Security-Policy violations. curl cannot see these.
// Redirects are the nginx map in deploy/nginx.conf. This script expects the
// nginx image (port 8080), which answers 301 without following it.
import { chromium } from 'playwright'
import http from 'node:http'

const base = process.env.SITE_URL || 'http://127.0.0.1:8080'
const paths = [
  '/',
  '/blog/',
  '/blog/0.2.0-beta.1',
  '/blog/0.3.0-beta.1',
  '/docs/overview/',
  '/docs/overview/getting-started',
  '/docs/install/envoy-gateway',
  '/docs/install/helm',
  '/docs/install/upgrades',
  '/docs/install/headlamp',
  '/docs/configure/wafpolicy',
  '/docs/configure/rulesets',
  '/docs/configure/crowdsec',
  '/docs/configure/crs',
  '/docs/configure/exclusions',
  '/docs/configure/custom-rules',
  '/docs/configure/immich',
  '/docs/operate/score',
  '/docs/operate/minimum-score',
  '/docs/operate/rollout',
  '/docs/operate/observability',
  '/docs/operate/troubleshooting',
  '/docs/reference/',
  '/docs/reference/generated/wafpolicy',
  '/docs/reference/generated/ruleset',
  '/docs/reference/generated/crowdseccollection',
  '/docs/reference/generated/crs',
  '/docs/reference/generated/exclusion',
  '/docs/reference/generated/secrule',
  '/docs/reference/generated/secaction',
  '/docs/reference/generated/include',
  '/docs/reference/conditions',
  '/docs/reference/labels',
  '/docs/reference/metrics',
  '/docs/reference/score-api',
]

const redirects = {
  '/docs/': '/docs/overview/',
  '/docs/architecture': '/docs/overview/',
  '/docs/getting-started': '/docs/overview/getting-started',
  '/docs/versions': '/docs/install/upgrades',
  '/docs/platform/install': '/docs/install/envoy-gateway',
  '/docs/reference/helm': '/docs/install/helm',
  '/docs/concepts/protection': '/docs/configure/wafpolicy',
  '/docs/concepts/wafpolicy': '/docs/configure/wafpolicy',
  '/docs/apps/protect': '/docs/configure/wafpolicy',
  '/docs/concepts/rulesets': '/docs/configure/rulesets',
  '/docs/security/baselines': '/docs/configure/rulesets',
  '/docs/concepts/crs': '/docs/configure/crs',
  '/docs/security/exclusions': '/docs/configure/exclusions',
  '/docs/apps/custom-rules': '/docs/configure/custom-rules',
  '/docs/apps/immich': '/docs/configure/immich',
  '/docs/concepts/score': '/docs/operate/score',
  '/docs/apps/status': '/docs/operate/score',
  '/docs/security/minimum-score': '/docs/operate/minimum-score',
  '/docs/security/rollout': '/docs/operate/rollout',
  '/docs/platform/observability': '/docs/operate/observability',
  '/docs/platform/troubleshooting': '/docs/operate/troubleshooting',
  '/docs/reference/generated/protection': '/docs/reference/generated/wafpolicy',
  '/docs/reference/generated/secpolicy': '/docs/reference/generated/wafpolicy',
  '/docs/reference/generated/seclangpolicy': '/docs/reference/generated/wafpolicy',
}

function request(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      res.resume()
      resolve({ status: res.statusCode, location: res.headers.location })
    })
    req.on('error', reject)
  })
}

const failures = []
for (const [from, to] of Object.entries(redirects)) {
  const res = await request(new URL(from, base))
  if (res.status !== 301 || res.location !== to) {
    failures.push({ path: from, errors: [`expected 301 ${to}, got ${res.status} ${res.location}`] })
  } else {
    console.log(`redirect ${from} -> ${to}`)
  }
}

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

try {
  for (const pagePath of paths) {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
    })
    await page.addInitScript(() => {
      window.addEventListener('securitypolicyviolation', (event) => {
        const sample = event.sample ? ` sample=${event.sample}` : ''
        console.error(`CSP ${event.effectiveDirective} blocked ${event.blockedURI}${sample}`)
      })
    })
    const url = new URL(pagePath, base).toString()
    let status = 0
    try {
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 })
      status = response?.status() || 0
      await page.waitForSelector('h1, .kw-page', { timeout: 10000 })
    } catch (err) {
      errors.push(`load: ${err.message}`)
    }
    if (status < 200 || status >= 400) errors.push(`HTTP ${status}`)
    const siteReady = await page.evaluate(() => {
      const data = window.__VP_SITE_DATA__
      return Boolean(data && typeof data.cleanUrls === 'boolean' && window.__VP_HASH_MAP__)
    }).catch((err) => {
      errors.push(`site data: ${err.message}`)
      return false
    })
    if (!siteReady) errors.push('VitePress site data was not set')
    const body = await page.locator('body').innerText().catch(() => '')
    if (!/kubeWAF/.test(body)) errors.push('page did not render')
    if (errors.length) failures.push({ path: pagePath, errors })
    else console.log(`ok ${status} ${pagePath}`)
    await page.close()
  }
} finally {
  await browser.close()
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2))
  process.exit(1)
}
console.log(`browser check passed (${paths.length} pages, ${Object.keys(redirects).length} redirects)`)
