<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  node: { type: Object, required: true },
  open: { type: Object, required: true },
  depth: { type: Number, default: 1 },
})

const emit = defineEmits(['toggle'])

const enumsOpen = ref(false)
const hasChildren = computed(() => (props.node.children || []).length > 0)
const isOpen = computed(() => props.open.has(props.node.path))
const shownEnums = computed(() => (enumsOpen.value ? props.node.enum : props.node.enum.slice(0, 6)))
const hiddenEnumCount = computed(() => Math.max(0, props.node.enum.length - 6))

function formatDefault(value) {
  if (typeof value === 'string') return value
  return JSON.stringify(value)
}

function onKey(event) {
  if (!hasChildren.value) return
  if (event.key === 'ArrowRight' && !isOpen.value) {
    event.preventDefault()
    emit('toggle', props.node.path)
  } else if (event.key === 'ArrowLeft' && isOpen.value) {
    event.preventDefault()
    emit('toggle', props.node.path)
  }
}
</script>

<template>
  <li :id="node.path" class="crd-node" role="treeitem" :aria-level="depth" :aria-expanded="hasChildren ? isOpen : undefined">
    <div class="crd-row">
      <button
        v-if="hasChildren"
        type="button"
        class="crd-twist"
        :aria-expanded="isOpen"
        :aria-controls="`${node.path}.children`"
        @click="emit('toggle', node.path)"
        @keydown="onKey"
      >
        <span class="crd-chev" :class="{ 'is-open': isOpen }" aria-hidden="true" />
        <span class="sr-only">{{ isOpen ? 'Collapse' : 'Expand' }} {{ node.path }}</span>
      </button>
      <span v-else class="crd-twist crd-leaf" aria-hidden="true" />
      <a class="crd-name" :href="`#${node.path}`">{{ node.name }}</a>
      <span class="crd-badge">{{ node.type }}</span>
      <span class="crd-badge" :class="node.required ? 'is-required' : ''">{{ node.required ? 'required' : 'optional' }}</span>
      <span v-if="node.default !== null && node.default !== undefined" class="crd-badge">default {{ formatDefault(node.default) }}</span>
      <span v-for="item in shownEnums" :key="item" class="crd-badge">{{ item }}</span>
      <button
        v-if="hiddenEnumCount && !enumsOpen"
        type="button"
        class="crd-more"
        @click="enumsOpen = true"
      >
        {{ hiddenEnumCount }} more
      </button>
      <span v-for="(item, index) in node.constraints" :key="index" class="crd-badge is-quiet">
        {{ item.label }}<template v-if="item.value"> {{ item.value }}</template>
      </span>
    </div>
    <p v-if="node.description" class="crd-desc">{{ node.description }}</p>
    <ul
      v-if="hasChildren && isOpen"
      :id="`${node.path}.children`"
      class="crd-children"
      role="group"
    >
      <CrdField
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :open="open"
        :depth="depth + 1"
        @toggle="emit('toggle', $event)"
      />
    </ul>
  </li>
</template>

<script>
export default { name: 'CrdField' }
</script>

<style scoped>
.crd-node {
  margin: 0;
  padding: 0;
  list-style: none;
  scroll-margin-top: 72px;
}

.crd-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 32px;
}

.crd-twist {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.crd-twist:focus-visible,
.crd-name:focus-visible,
.crd-more:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.crd-leaf {
  width: 22px;
}

.crd-chev {
  width: 0;
  height: 0;
  border-top: 4px solid transparent;
  border-bottom: 4px solid transparent;
  border-left: 5px solid currentColor;
  transition: transform 120ms linear;
}

.crd-chev.is-open {
  transform: rotate(90deg);
}

.crd-name {
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
}

.crd-name:hover {
  color: var(--vp-c-brand-1);
}

.crd-badge,
.crd-more {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: 1px 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.crd-badge.is-required {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.crd-badge.is-quiet {
  font-family: var(--vp-font-family-base);
}

.crd-more {
  cursor: pointer;
}

.crd-desc {
  margin: 2px 0 8px 28px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.45;
}

.crd-children {
  margin: 0 0 8px 10px;
  padding: 0 0 0 12px;
  border-left: 1px solid var(--vp-c-divider);
  list-style: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
