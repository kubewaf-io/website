import { createContentLoader } from 'vitepress'

export interface Post {
  title: string
  date: string
  author: string
  description: string
  url: string
}

function isoDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  const match = String(value ?? '').match(/\d{4}-\d{2}-\d{2}/)
  return match ? match[0] : ''
}

export default createContentLoader('blog/*.md', {
  transform(raw) {
    return raw
      .map((page) => {
        const fm = page.frontmatter
        return {
          title: String(fm.title ?? ''),
          date: isoDate(fm.date),
          author: String(fm.author ?? ''),
          description: String(fm.description ?? ''),
          url: page.url.replace(/\.html$/, ''),
        }
      })
      .filter((post) => post.date && post.title)
      .sort((a, b) => b.date.localeCompare(a.date))
  },
})
