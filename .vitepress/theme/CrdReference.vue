<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import CrdField from './CrdField.vue'

const props = defineProps({
  data: { type: Object, required: true },
})

const open = ref(new Set())
const route = useRoute()

function collect(nodes, into) {
  for (const node of nodes || []) {
    if ((node.children || []).length) into.add(node.path)
    collect(node.children, into)
  }
}

function expandAll() {
  const next = new Set()
  collect(props.data.spec, next)
  collect(props.data.status, next)
  open.value = next
}

function collapseAll() {
  open.value = new Set()
}

function toggle(path) {
  const next = new Set(open.value)
  if (next.has(path)) next.delete(path)
  else next.add(path)
  open.value = next
}

function expandTo(path) {
  const next = new Set(open.value)
  const parts = path.split('.')
  for (let i = 1; i < parts.length; i += 1) next.add(parts.slice(0, i).join('.'))
  next.add(path)
  open.value = next
}

function applyLocation() {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  if (params.get('expand') === 'all') {
    expandAll()
    return
  }
  const hash = decodeURIComponent((window.location.hash || '').replace(/^#/, ''))
  if (!hash) return
  expandTo(hash)
  nextTick(() => {
    document.getElementById(hash)?.scrollIntoView({ block: 'start' })
  })
}

onMounted(() => {
  applyLocation()
  window.addEventListener('hashchange', applyLocation)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', applyLocation)
})

watch(() => props.data.kind, () => {
  open.value = new Set()
  applyLocation()
})

watch(() => route.hash, applyLocation)
</script>

<template>
  <article class="crd">
    <header class="crd-head">
      <h1>{{ data.kind }}</h1>
      <p class="crd-id">
        <code>{{ data.group }}/{{ data.version }}</code>
        <span>scope {{ data.scope.toLowerCase() }}</span>
        <span v-if="data.shortNames.length">short {{ data.shortNames.join(', ') }}</span>
        <span>plural {{ data.plural }}</span>
      </p>
      <p class="crd-source">Schema {{ data.sourceCommit }}</p>
    </header>

    <pre v-if="data.example" class="crd-example"><code>{{ data.example }}</code></pre>

    <section v-if="data.spec.length" class="crd-section" aria-labelledby="crd-spec-title">
      <div class="crd-bar">
        <h2 id="crd-spec-title">Spec</h2>
        <div class="crd-actions">
          <button type="button" @click="expandAll">Expand all</button>
          <button type="button" @click="collapseAll">Collapse all</button>
        </div>
      </div>
      <ul class="crd-tree" role="tree" aria-label="Spec fields">
        <CrdField
          v-for="node in data.spec"
          :key="node.path"
          :node="node"
          :open="open"
          @toggle="toggle"
        />
      </ul>
    </section>

    <section v-if="data.status.length" class="crd-section" aria-labelledby="crd-status-title">
      <div class="crd-bar">
        <h2 id="crd-status-title">Status</h2>
      </div>
      <ul class="crd-tree" role="tree" aria-label="Status fields">
        <CrdField
          v-for="node in data.status"
          :key="node.path"
          :node="node"
          :open="open"
          @toggle="toggle"
        />
      </ul>
    </section>

    <details v-if="data.printerColumns.length" class="crd-fold">
      <summary>Printer columns</summary>
      <table>
        <thead>
          <tr>
            <th>Column</th>
            <th>Type</th>
            <th>JSON path</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="column in data.printerColumns" :key="column.name">
            <td>{{ column.name }}</td>
            <td>{{ column.type }}</td>
            <td><code>{{ column.jsonPath }}</code></td>
          </tr>
        </tbody>
      </table>
    </details>

    <details v-if="data.validations.length" class="crd-fold">
      <summary>Validation</summary>
      <ul>
        <li v-for="rule in data.validations" :key="rule">{{ rule }}</li>
      </ul>
    </details>
  </article>
</template>

<style scoped>
.crd {
  max-width: 920px;
}

.crd-head h1 {
  margin: 0 0 8px;
  font-size: 32px;
  letter-spacing: -0.02em;
}

.crd-id {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.crd-id code {
  color: var(--vp-c-text-1);
}

.crd-source {
  margin: 8px 0 0;
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.crd-example {
  margin: 20px 0 8px;
  padding: 14px 16px;
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-code-block-bg);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.55;
}

.crd-example code {
  font-family: inherit;
}

.crd-section {
  margin-top: 28px;
}

.crd-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  margin-bottom: 8px;
}

.crd-bar h2 {
  margin: 0;
  font-size: 20px;
  letter-spacing: -0.015em;
}

.crd-actions {
  display: flex;
  gap: 8px;
}

.crd-actions button,
.crd-fold summary {
  border: 0;
  background: transparent;
  color: var(--vp-c-brand-1);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.crd-actions button:focus-visible,
.crd-fold summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.crd-tree {
  margin: 0;
  padding: 0;
  list-style: none;
}

.crd-fold {
  margin-top: 22px;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 12px;
}

.crd-fold summary {
  width: fit-content;
}

.crd-fold table {
  width: 100%;
  margin-top: 10px;
  border-collapse: collapse;
  font-size: 13px;
}

.crd-fold th,
.crd-fold td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
}

.crd-fold ul {
  margin: 10px 0 0;
  padding-left: 18px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
</style>
