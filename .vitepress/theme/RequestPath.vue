<script setup>
import { computed, defineComponent, h, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { BaseEdge, getSmoothStepPath, Handle, Position, VueFlow } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'

const PacketEdge = defineComponent({
  name: 'PacketEdge',
  props: {
    id: { type: String, required: true },
    sourceX: { type: Number, required: true },
    sourceY: { type: Number, required: true },
    targetX: { type: Number, required: true },
    targetY: { type: Number, required: true },
    sourcePosition: { type: String, required: true },
    targetPosition: { type: String, required: true },
    data: { type: Object, default: () => ({}) },
    style: { type: Object, default: () => ({}) },
  },
  setup(props) {
    const path = computed(() => getSmoothStepPath({
      sourceX: props.sourceX,
      sourceY: props.sourceY,
      targetX: props.targetX,
      targetY: props.targetY,
      sourcePosition: props.sourcePosition,
      targetPosition: props.targetPosition,
      borderRadius: 10,
    })[0])
    return () => h('g', [
      h(BaseEdge, { id: props.id, path: path.value, style: props.style }),
      props.data.animate
        ? h('circle', { r: 3.5, fill: props.data.color }, [
          h('animateMotion', { dur: '2.8s', repeatCount: 'indefinite', path: path.value }),
        ])
        : null,
    ])
  },
})

const scenarios = {
  normal: {
    label: 'Normal request',
    request: 'GET /',
    status: '200',
    summary: 'No CRS rule matched. Envoy forwards the request.',
    stopAt: null,
  },
  sqli: {
    label: 'SQL injection',
    request: "GET /?id=1' OR '1'='1",
    status: '403',
    rule: '942100',
    ruleName: 'SQL Injection Attack Detected via libinjection',
    score: 5,
    blocker: '949110',
    summary: 'Rule 942100 adds 5 to the inbound anomaly score. Rule 949110 denies when the score reaches the threshold of 5.',
    stopAt: 'waf',
  },
  xss: {
    label: 'XSS',
    request: 'GET /?q=<script>',
    status: '403',
    rule: '941110',
    ruleName: 'XSS Filter - Category 1: Script Tag Vector',
    score: 5,
    blocker: '949110',
    summary: 'Rule 941110 adds 5. Rule 949110 denies at the threshold of 5.',
    stopAt: 'waf',
  },
  scanner: {
    label: 'Scanner',
    request: 'User-Agent: sqlmap/1.0',
    status: '403',
    rule: '913100',
    ruleName: 'Found User-Agent associated with security scanner',
    score: 5,
    blocker: '949110',
    summary: 'Rule 913100 adds 5 for a scanner User-Agent. Rule 949110 denies at the threshold of 5.',
    stopAt: 'waf',
  },
}

const requestNodes = [
  { id: 'client', kicker: 'Caller', title: 'Client' },
  { id: 'gateway', kicker: 'Gateway API', title: 'Envoy Gateway' },
  { id: 'waf', kicker: 'In the proxy', title: 'WAF' },
  { id: 'route', kicker: 'Gateway API', title: 'HTTPRoute' },
  { id: 'app', kicker: 'Upstream', title: 'App' },
]

const controlNodes = [
  { id: 'protection', kicker: 'waf.kubewaf.io', title: 'WAFPolicy' },
  { id: 'ruleset', kicker: 'seclang.kubewaf.io', title: 'RuleSet' },
  { id: 'operator', kicker: 'Controller', title: 'Operator' },
  { id: 'policy', kicker: 'gateway.envoyproxy.io', title: 'EnvoyExtensionPolicy' },
  { id: 'envoy', kicker: 'Data plane', title: 'Envoy' },
]

const sheets = {
  client: {
    title: 'Client',
    text: 'The request from the getting started quickstart. Host is www.example.com.',
    yaml: "GET / HTTP/1.1\nHost: www.example.com",
  },
  gateway: {
    title: 'Gateway',
    text: 'The Gateway already runs. parametersRef selects the EnvoyProxy that loads Composer.',
    yaml: "apiVersion: gateway.networking.k8s.io/v1\nkind: Gateway\nmetadata:\n  name: eg\nspec:\n  infrastructure:\n    parametersRef:\n      group: gateway.envoyproxy.io\n      kind: EnvoyProxy\n      name: platform",
  },
  waf: {
    title: 'WAFPolicy',
    text: 'Attaches to a Gateway or HTTPRoute in the same namespace. mode is Blocking or DetectionOnly. inspection is Full or RequestOnly.',
    yaml: "apiVersion: waf.kubewaf.io/v1alpha1\nkind: WAFPolicy\nmetadata:\n  name: crs\nspec:\n  targetRefs:\n    - group: gateway.networking.k8s.io\n      kind: HTTPRoute\n      name: backend\n  mode: Blocking\n  inspection: RequestOnly\n  ruleSetRefs:\n    - name: baseline\n  customRules:\n    - name: block-sqlmap\nstatus:\n  score:\n    value: 47\n    grade: D",
  },
  route: {
    title: 'HTTPRoute',
    text: 'The WAFPolicy attaches to this route through targetRefs. The parent Gateway is in the same namespace.',
    yaml: "apiVersion: gateway.networking.k8s.io/v1\nkind: HTTPRoute\nmetadata:\n  name: backend\nspec:\n  parentRefs:\n    - name: eg\n  hostnames:\n    - www.example.com",
  },
  app: {
    title: 'App Service',
    text: 'The upstream. A blocked request never reaches it.',
    yaml: "kind: Service\nmetadata:\n  name: backend",
  },
  protection: {
    title: 'WAFPolicy',
    text: 'Names the route and the RuleSets. The operator writes one EnvoyExtensionPolicy from it.',
    yaml: "apiVersion: waf.kubewaf.io/v1alpha1\nkind: WAFPolicy\nmetadata:\n  name: crs\nspec:\n  targetRefs:\n    - group: gateway.networking.k8s.io\n      kind: HTTPRoute\n      name: backend\n  mode: Blocking",
  },
  ruleset: {
    title: 'RuleSet',
    text: 'Ordered CRS setup, exclusions, and custom rules. A set named baseline adds 15 to the score.',
    yaml: "apiVersion: seclang.kubewaf.io/v1alpha1\nkind: RuleSet\nmetadata:\n  name: baseline\n  labels:\n    kubewaf.io/tier: baseline\nspec:\n  ruleRefs:\n    - kind: CRS\n      name: baseline-crs",
  },
  operator: {
    title: 'Operator',
    text: 'Compiles SecLang and applies the EnvoyExtensionPolicy. It does not install Envoy.',
    yaml: "helm upgrade --install kubewaf \\\n  oci://ghcr.io/kubewaf-io/charts/kubewaf \\\n  --version \"$VERSION\"",
  },
  policy: {
    title: 'EnvoyExtensionPolicy',
    text: 'One policy per WAFPolicy, named kubewaf-p-<name>, with the compiled SecLang inline.',
    yaml: "apiVersion: gateway.envoyproxy.io/v1alpha1\nkind: EnvoyExtensionPolicy\nmetadata:\n  name: kubewaf-p-crs\nspec:\n  targetRefs:\n    - kind: HTTPRoute\n      name: backend",
  },
  envoy: {
    title: 'Envoy',
    text: 'Envoy Gateway delivers the policy. Composer runs Coraza on the request.',
    yaml: "image: docker.io/envoyproxy/envoy:distroless-v1.40.2\nenv:\n  - name: GODEBUG\n    value: cgocheck=0",
  },
}

const view = ref('request')
const scenarioId = ref('normal')
const selected = ref('waf')
const vertical = ref(false)
const reduce = ref(false)
const flow = ref(null)

const scenario = computed(() => scenarios[scenarioId.value])
const catalog = computed(() => (view.value === 'request' ? requestNodes : controlNodes))

function stateFor(id) {
  if (view.value !== 'request') return 'pass'
  const order = requestNodes.map((node) => node.id)
  const stop = scenario.value.stopAt
  if (!stop) return 'pass'
  const at = order.indexOf(id)
  const end = order.indexOf(stop)
  if (at < end) return 'pass'
  if (at === end) return 'block'
  return 'dim'
}

const nodes = computed(() => catalog.value.map((node, index) => {
  const state = stateFor(node.id)
  const blocked = state === 'block'
  return {
    id: node.id,
    type: 'step',
    position: vertical.value ? { x: 64, y: index * 168 } : { x: index * 214, y: 28 },
    data: {
      ...node,
      state,
      vertical: vertical.value,
      badge: blocked ? '403' : state === 'pass' && node.id === 'app' && view.value === 'request' && !scenario.value.stopAt ? '200' : '',
      detail: blocked ? `${scenario.value.rule} · score ${scenario.value.score}` : '',
      selected: selected.value === node.id,
    },
  }
}))

const edges = computed(() => {
  const ids = catalog.value.map((node) => node.id)
  const stop = view.value === 'request' ? scenario.value.stopAt : null
  const end = stop ? ids.indexOf(stop) : ids.length
  return ids.slice(0, -1).map((id, index) => {
    const mode = index + 1 < end ? 'live' : index + 1 === end ? 'block' : 'dim'
    const color = mode === 'block' ? 'var(--path-block)' : 'var(--path-accent)'
    return {
      id: `${id}-${ids[index + 1]}`,
      source: id,
      target: ids[index + 1],
      type: 'packet',
      sourceHandle: 'out',
      targetHandle: 'in',
      data: {
        animate: mode !== 'dim' && !reduce.value,
        color,
      },
      style: {
        stroke: mode === 'dim' ? 'var(--path-line)' : color,
        strokeWidth: 1.5,
      },
    }
  })
})

const sheet = computed(() => sheets[selected.value] || sheets.waf)

function chooseScenario(id) {
  scenarioId.value = id
  selected.value = scenarios[id].stopAt || 'app'
}

function chooseView(next) {
  view.value = next
  selected.value = next === 'request' ? (scenario.value.stopAt || 'waf') : 'protection'
}

function onNode({ node }) {
  selected.value = node.id
}

function onInit(instance) {
  flow.value = instance
  instance.fitView({ padding: 0.16 })
}

async function refit() {
  await nextTick()
  flow.value?.fitView({ padding: 0.16 })
}

watch([vertical, view, scenarioId], refit)

let onResize = () => {}
onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const narrow = window.matchMedia('(max-width: 860px)')
  reduce.value = motion.matches
  vertical.value = narrow.matches
  onResize = () => {
    vertical.value = narrow.matches
  }
  narrow.addEventListener('change', onResize)
  motion.addEventListener('change', () => {
    reduce.value = motion.matches
  })
})
onUnmounted(() => {
  window.matchMedia('(max-width: 860px)').removeEventListener('change', onResize)
})
</script>

<template>
  <div class="path">
    <div class="path-bar">
      <div class="path-switch" role="radiogroup" aria-label="Diagram">
        <button type="button" role="radio" :aria-checked="view === 'request'" :class="{ 'is-on': view === 'request' }" @click="chooseView('request')">Request</button>
        <button type="button" role="radio" :aria-checked="view === 'control'" :class="{ 'is-on': view === 'control' }" @click="chooseView('control')">Control plane</button>
      </div>
      <div v-if="view === 'request'" class="path-switch" role="radiogroup" aria-label="Request">
        <button
          v-for="(item, key) in scenarios"
          :key="key"
          type="button"
          role="radio"
          :aria-checked="scenarioId === key"
          :class="{ 'is-on': scenarioId === key }"
          @click="chooseScenario(key)"
        >{{ item.label }}</button>
      </div>
    </div>

    <p class="path-status" :class="{ 'is-block': scenario.stopAt && view === 'request' }" aria-live="polite">
      <template v-if="view === 'request'">
        <span class="path-req">{{ scenario.request }}</span>
        <span class="path-code">{{ scenario.status }}</span>
        <span v-if="scenario.rule">{{ scenario.rule }} · anomaly {{ scenario.score }} · denied by {{ scenario.blocker }}</span>
        <span v-else>forwarded</span>
      </template>
      <template v-else>A WAFPolicy and a RuleSet compile into the policy Envoy runs.</template>
    </p>

    <div class="path-canvas" :class="{ 'is-stack': vertical }">
      <VueFlow
        :nodes="nodes"
        :edges="edges"
        :nodes-draggable="false"
        :nodes-connectable="false"
        :elements-selectable="true"
        :zoom-on-scroll="false"
        :zoom-on-pinch="false"
        :zoom-on-double-click="false"
        :pan-on-drag="false"
        :pan-on-scroll="false"
        :prevent-scrolling="false"
        :min-zoom="0.35"
        :max-zoom="1.4"
        @init="onInit"
        @node-click="onNode"
      >
        <template #node-step="{ data }">
          <Handle id="in" class="path-handle" type="target" :position="data.vertical ? Position.Top : Position.Left" />
          <button
            type="button"
            class="path-node"
            :class="['is-' + data.state, { 'is-selected': data.selected }]"
            :aria-pressed="data.selected"
            @click="selected = data.id"
          >
            <span class="path-kicker">{{ data.kicker }}</span>
            <span class="path-title">{{ data.title }}</span>
            <span v-if="data.detail" class="path-detail">{{ data.detail }}</span>
            <span v-if="data.badge" class="path-badge" :class="{ 'is-block': data.badge === '403' }">{{ data.badge }}</span>
          </button>
          <Handle id="out" class="path-handle" type="source" :position="data.vertical ? Position.Bottom : Position.Right" />
        </template>
        <template #edge-packet="edgeProps">
          <PacketEdge v-bind="edgeProps" />
        </template>
      </VueFlow>
    </div>

    <aside class="path-sheet" :aria-label="sheet.title">
      <h3>{{ sheet.title }}</h3>
      <p>{{ sheet.text }}</p>
      <pre><code>{{ sheet.yaml }}</code></pre>
      <p v-if="view === 'request' && scenario.rule" class="path-rule">{{ scenario.summary }}</p>
    </aside>
  </div>
</template>

<style>
.path {
  --path-accent: var(--kw-accent, #1f4b7a);
  --path-block: #9b3a2f;
  --path-line: var(--kw-line, #e4dfd4);
  --path-card: #fffcf7;
  margin-top: 22px;
}

.dark .path {
  --path-block: #e7a394;
  --path-card: #1c1b19;
}

.path-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
}

.path-switch {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--path-line);
  border-radius: 8px;
  background: var(--vp-c-bg-soft, #f1efe9);
}

.path-switch button {
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--kw-muted, #57534e);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 10px;
  cursor: pointer;
}

.path-switch button.is-on {
  background: var(--path-card);
  color: var(--kw-ink, #1c1917);
  box-shadow: 0 1px 2px rgba(28, 25, 23, 0.08);
}

.path-switch button:focus-visible,
.path-node:focus-visible {
  outline: 2px solid var(--path-accent);
  outline-offset: 2px;
}

.path-status {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: baseline;
  margin: 14px 0 0;
  color: var(--kw-muted, #57534e);
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 12.5px;
}

.path-req {
  color: var(--kw-ink, #1c1917);
}

.path-code {
  font-weight: 650;
  color: var(--path-accent);
}

.path-status.is-block .path-code {
  color: var(--path-block);
}

.path-canvas {
  height: 250px;
  margin-top: 12px;
  border: 1px solid var(--path-line);
  border-radius: 12px;
  background:
    linear-gradient(to right, transparent 0, transparent 100%);
  overflow: hidden;
}

.path-canvas.is-stack {
  height: 860px;
}

.path-canvas .vue-flow {
  background: transparent;
}

.path-canvas .vue-flow__attribution,
.path-canvas .vue-flow__background {
  display: none;
}

.path-canvas .vue-flow__node {
  background: transparent;
  border: 0;
  padding: 0;
  border-radius: 12px;
}

.path-handle {
  width: 7px;
  height: 7px;
  background: var(--path-accent);
  border: 0;
}

.path-node {
  width: 176px;
  min-height: 78px;
  padding: 10px 12px;
  border: 1px solid var(--path-line);
  border-radius: 12px;
  background: var(--path-card);
  box-shadow: 0 1px 1px rgba(28, 25, 23, 0.04), 0 10px 24px rgba(28, 25, 23, 0.05);
  color: var(--kw-ink, #1c1917);
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.path-node.is-pass,
.path-node.is-selected.is-pass {
  border-color: var(--path-accent);
}

.path-node.is-block {
  border-color: var(--path-block);
}

.path-node.is-dim {
  opacity: 0.45;
}

.path-kicker {
  display: block;
  color: var(--kw-muted, #57534e);
  font-size: 11px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.path-title {
  display: block;
  margin-top: 3px;
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 560;
}

.path-detail {
  display: block;
  margin-top: 4px;
  color: var(--kw-muted, #57534e);
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 11px;
}

.path-badge {
  display: inline-block;
  margin-top: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft, rgba(31, 75, 122, 0.1));
  color: var(--path-accent);
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 650;
}

.path-badge.is-block {
  background: rgba(155, 58, 47, 0.12);
  color: var(--path-block);
}

.path-sheet {
  margin-top: 12px;
  padding: 14px 16px;
  border: 1px solid var(--path-line);
  border-radius: 12px;
  background: var(--path-card);
}

.path-sheet h3 {
  margin: 0;
  font-size: 15px;
}

.path-sheet p {
  margin: 6px 0 0;
  color: var(--kw-muted, #57534e);
  font-size: 14px;
  line-height: 1.45;
}

.path-sheet pre {
  margin: 10px 0 0;
  padding: 10px 12px;
  overflow: auto;
  border-radius: 8px;
  background: var(--vp-c-bg-soft, #f1efe9);
  font-size: 12px;
  line-height: 1.5;
}

.path-rule {
  font-family: var(--vp-font-family-mono, ui-monospace, monospace);
  font-size: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .path-canvas .vue-flow__edge-path {
    animation: none;
  }
}
</style>
