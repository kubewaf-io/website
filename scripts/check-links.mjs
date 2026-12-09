import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const broken = []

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

function candidates(pathname) {
  const rel = decodeURIComponent(pathname.replace(/^\//, ''))
  if (rel === '') return [join(dist, 'index.html')]
  return [join(dist, rel), join(dist, rel, 'index.html'), join(dist, `${rel}.html`)]
}

async function exists(paths) {
  for (const path of paths) {
    try {
      const info = await stat(path)
      if (info.isFile()) return path
    } catch {
      // try the next candidate
    }
  }
  return null
}

const files = await walk(dist)
const cache = new Map()

for (const file of files) {
  const html = await readFile(file, 'utf8')
  const hrefs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
  for (const href of hrefs) {
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('data:')) continue
    if (href.startsWith('http://') || href.startsWith('https://')) {
      if (cache.has(href)) {
        if (!cache.get(href)) broken.push(`${file} -> ${href}`)
        continue
      }
      let ok = false
      try {
        const res = await fetch(href, { method: 'GET', redirect: 'follow' })
        ok = res.status < 400
      } catch {
        ok = false
      }
      cache.set(href, ok)
      if (!ok) broken.push(`${file} -> ${href}`)
      continue
    }
    const [path, hash] = href.split('#')
    if (!path) continue
    const url = path.startsWith('/') ? path : new URL(path, `http://local/${file.slice(dist.length)}`).pathname
    const target = await exists(candidates(url))
    if (!target) {
      broken.push(`${file} -> ${href}`)
      continue
    }
    if (hash && target.endsWith('.html')) {
      const page = await readFile(target, 'utf8')
      const id = `id="${hash}"`
      if (!page.includes(id) && !page.includes(`href="#${hash}"`)) {
        broken.push(`${file} -> ${href} (missing anchor)`)
      }
    }
  }
}

if (broken.length) {
  console.error(broken.join('\n'))
  process.exit(1)
}
console.log(`checked ${files.length} pages, ${cache.size} external urls`)
