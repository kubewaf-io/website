---
title: Blog
description: Release notes for kubeWAF.
---

<script setup>
import { data as posts } from './posts.data'
import { formatPostDate } from './format'
</script>

# Blog

Release notes for kubeWAF.

<ul class="blog-list">
  <li v-for="post in posts" :key="post.url">
    <a :href="post.url">{{ post.title }}</a>
    <time :datetime="post.date">{{ formatPostDate(post.date) }}</time>
    <p>{{ post.description }}</p>
  </li>
</ul>
