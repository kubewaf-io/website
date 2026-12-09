import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url)
const origin = 'https://kubewaf.io'

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await walk(path))
    else if (entry.name.endsWith('.html')) files.push(path)
  }
  return files
}

const root = dist.pathname
const files = await walk(root)
const urls = files
  .map((file) => {
    let rel = file.slice(root.length).replace(/index\.html$/, '').replace(/\.html$/, '')
    if (!rel.startsWith('/')) rel = `/${rel}`
    if (rel !== '/' && rel.endsWith('/')) rel = rel.slice(0, -1)
    return rel
  })
  .sort()

const body = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${origin}${url}</loc></url>`),
  '</urlset>',
  '',
].join('\n')

await writeFile(new URL('./sitemap.xml', dist), body)
const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8')
await writeFile(new URL('./robots.txt', dist), robots)
console.log(`sitemap ${urls.length} urls`)
