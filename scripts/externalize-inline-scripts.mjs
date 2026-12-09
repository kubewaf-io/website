// VitePress still inlines the dark-mode and platform boot scripts after
// metaChunk moves site data out of the page. script-src 'self' blocks those.
// Rewrite every executable inline script to a file under /assets/boot/.
import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve('dist')
const bootDir = path.join(dist, 'assets', 'boot')
const executableTypes = new Set(['module', 'text/javascript', 'application/javascript'])
const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi

function attr(attrs, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(attrs)
  return match ? match[2] ?? match[3] : null
}

async function htmlFiles(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) await htmlFiles(full, out)
    else if (entry.name.endsWith('.html')) out.push(full)
  }
  return out
}

const files = await htmlFiles(dist)
const written = new Map()
let rewritten = 0

for (const file of files) {
  const html = await readFile(file, 'utf8')
  let next = ''
  let cursor = 0
  scriptRe.lastIndex = 0
  for (const match of html.matchAll(scriptRe)) {
    const [full, attrs, body] = match
    const index = match.index
    next += html.slice(cursor, index)
    cursor = index + full.length
    if (/\bsrc\s*=/i.test(attrs)) {
      next += full
      continue
    }
    const type = attr(attrs, 'type')
    if (type && !executableTypes.has(type)) {
      next += full
      continue
    }
    const code = body.trim()
    if (!code) {
      next += full
      continue
    }
    const id = attr(attrs, 'id')
    const digest = createHash('sha256').update(code).digest('hex').slice(0, 12)
    const name = `${id || 'script'}.${digest}.js`
    if (!written.has(name)) written.set(name, code)
    else if (written.get(name) !== code) {
      throw new Error(`inline script ${name} has two different bodies`)
    }
    const extra = type ? ` type="${type}"` : ''
    const idAttr = id ? ` id="${id}"` : ''
    next += `<script${idAttr}${extra} src="/assets/boot/${name}"></script>`
    rewritten += 1
  }
  next += html.slice(cursor)
  if (next !== html) await writeFile(file, next)
}

if (written.size) {
  await mkdir(bootDir, { recursive: true })
  for (const [name, code] of written) {
    await writeFile(path.join(bootDir, name), code.endsWith('\n') ? code : `${code}\n`)
  }
}

const leftovers = []
for (const file of files) {
  const html = await readFile(file, 'utf8')
  scriptRe.lastIndex = 0
  for (const match of html.matchAll(scriptRe)) {
    const attrs = match[1]
    if (/\bsrc\s*=/i.test(attrs)) continue
    const type = attr(attrs, 'type')
    if (type && !executableTypes.has(type)) continue
    if (!match[2].trim()) continue
    leftovers.push(`${path.relative(dist, file)}: ${match[0].slice(0, 80)}`)
  }
}
if (leftovers.length) {
  console.error('inline scripts remain:\n' + leftovers.join('\n'))
  process.exit(1)
}

console.log(`externalized ${rewritten} inline scripts into ${written.size} files`)
