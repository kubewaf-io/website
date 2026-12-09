<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { computed } from 'vue'
import { formatPostDate } from '../../blog/format'

const { Layout } = DefaultTheme
const { page, frontmatter } = useData()

const isPost = computed(() => {
  const path = page.value.relativePath
  return path.startsWith('blog/') && path !== 'blog/index.md' && Boolean(frontmatter.value.date)
})

const dateLabel = computed(() => formatPostDate(String(frontmatter.value.date || '')))
</script>

<template>
  <Layout>
    <template #doc-before>
      <header v-if="isPost" class="blog-post-head">
        <a class="blog-back" href="/blog/">Blog</a>
        <h1>{{ frontmatter.title }}</h1>
        <p class="blog-byline">
          <time :datetime="String(frontmatter.date)">{{ dateLabel }}</time>
          <span>{{ frontmatter.author }}</span>
        </p>
      </header>
    </template>
  </Layout>
</template>
