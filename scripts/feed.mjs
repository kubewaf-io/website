// Atom feed for blog/*.md. Runs after the VitePress build. No client script.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const origin = 'https://kubewaf.io'
const root = new URL('..', import.meta.url).pathname
const blogDir = join(root, 'blog')
const outDir = join(root, 'dist', 'blog')

function frontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---/)
  const data = {}
  if (!match) return data
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const key = line.slice(0, idx).trim()
    let value = line.slice(idx + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    data[key] = value
  }
  return data
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

const names = (await readdir(blogDir)).filter((name) => name.endsWith('.md') && name !== 'index.md')
const posts = []
for (const name of names) {
  const fm = frontmatter(await readFile(join(blogDir, name), 'utf8'))
  if (!fm.title || !fm.date) continue
  const slug = name.replace(/\.md$/, '')
  posts.push({
    title: fm.title,
    date: fm.date.slice(0, 10),
    author: fm.author || 'kubeWAF team',
    description: fm.description || '',
    url: `${origin}/blog/${slug}`,
  })
}
posts.sort((a, b) => b.date.localeCompare(a.date))

const updated = posts[0] ? `${posts[0].date}T00:00:00Z` : new Date().toISOString()
const entries = posts.map((post) => `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${escapeXml(post.url)}"/>
    <id>${escapeXml(post.url)}</id>
    <updated>${post.date}T00:00:00Z</updated>
    <author><name>${escapeXml(post.author)}</name></author>
    <summary>${escapeXml(post.description)}</summary>
  </entry>`).join('\n')

const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>kubeWAF</title>
  <link href="${origin}/blog/"/>
  <link rel="self" type="application/atom+xml" href="${origin}/blog/feed.xml"/>
  <updated>${updated}</updated>
  <id>${origin}/blog/</id>
${entries}
</feed>
`

await mkdir(outDir, { recursive: true })
await writeFile(join(outDir, 'feed.xml'), xml)
console.log(`feed ${posts.length} posts`)
