// Load the built site in Chromium and fail on console errors, page errors,
// or Content-Security-Policy violations. curl cannot see these.
import { chromium } from 'playwright'

const base = process.env.SITE_URL || 'http://127.0.0.1:8080'
const paths = [
  '/',
  '/docs/getting-started',
  '/docs/concepts/protection',
  '/docs/reference/generated/protection',
  '/docs/platform/install',
  '/docs/reference/',
]

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || undefined,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const failures = []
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
    if (!/kubeWAF|Protection|Getting started/.test(body)) {
      errors.push('page did not render')
    }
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
console.log(`browser check passed (${paths.length} pages)`)
