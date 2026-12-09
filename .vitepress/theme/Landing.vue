<script setup>
import { defineAsyncComponent, onMounted, ref } from 'vue'
import RequestPathFallback from './RequestPathFallback.vue'

const ready = ref(false)
const RequestPath = defineAsyncComponent(() => import('./RequestPath.vue'))

onMounted(() => {
  ready.value = true
})
</script>

<template>
  <div class="kw-page">
    <header class="kw-wrap kw-top">
      <a class="kw-brand" href="/">
        <img src="/assets/logo-icon.svg" alt="" width="28" height="28" />
        kubeWAF
      </a>
      <nav class="kw-nav" aria-label="Primary">
        <a href="/docs/">Documentation</a>
        <a href="/docs/getting-started">Get started</a>
        <a href="/docs/reference/">Reference</a>
        <a href="https://github.com/kubewaf-io/kubewaf">GitHub</a>
      </nav>
    </header>

    <main>
      <section class="kw-wrap kw-hero">
        <div>
          <p class="kw-kicker">Kubernetes WAF operator</p>
          <h1>Web application firewall for the Kubernetes Gateway API</h1>
          <p class="kw-lead">
            kubeWAF compiles ModSecurity rules and the OWASP Core Rule Set into SecLang and attaches them to Envoy Gateway.
            Policies, shared baselines, and exclusions are Kubernetes objects.
          </p>
          <div class="kw-actions">
            <a class="kw-btn kw-btn-primary" href="/docs/getting-started">Get started</a>
            <a class="kw-btn kw-btn-secondary" href="/docs/">Read the docs</a>
          </div>
        </div>
        <pre class="kw-code"><span class="kw-code-label">A route protection</span>
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: crs
  namespace: default
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: backend
  mode: Blocking
  inspection: RequestOnly</pre>
      </section>

      <section class="kw-wrap kw-section" aria-labelledby="kw-path-title">
        <h2 id="kw-path-title">Request path</h2>
        <p class="kw-prose">
          Envoy Gateway inspects the request with Coraza and the CRS. A match stops there. Anything else is forwarded to the route's Service.
        </p>
        <figure class="kw-path">
          <RequestPath v-if="ready" />
          <RequestPathFallback v-else />
        </figure>
      </section>

      <section class="kw-wrap kw-section">
        <h2>What the operator does</h2>
        <p class="kw-prose">
          A WAFPolicy attaches to a Gateway or HTTPRoute through targetRefs. The operator compiles that into an EnvoyExtensionPolicy. Coraza evaluates the request.
        </p>
        <ol class="kw-steps">
          <li><strong>1. Attach</strong><span>Set targetRefs to a Gateway or one HTTPRoute. A route policy replaces the gateway policy for that route.</span></li>
          <li><strong>2. Compile</strong><span>CRS comes with the operator. Your RuleSets add setup, exclusions, and custom rules. One CRS object wins.</span></li>
          <li><strong>3. Enforce</strong><span>Blocking denies at the gateway. DetectionOnly logs the same rules and lets the request through.</span></li>
        </ol>
      </section>

      <section class="kw-wrap kw-section">
        <h2>Where to start</h2>
        <div class="kw-roles">
          <div>
            <h3>Platform</h3>
            <p>Install the operator next to Envoy Gateway, upgrade CRDs, and read logs and metrics.</p>
            <a href="/docs/platform/install">Install on Envoy Gateway</a>
          </div>
          <div>
            <h3>Security</h3>
            <p>Set a CRS baseline, share it with ReferenceGrant, and reject weak WAFPolicies with Kyverno.</p>
            <a href="/docs/security/baselines">Shared baselines</a>
          </div>
          <div>
            <h3>Applications</h3>
            <p>Protect one route, add an exclusion when a rule misfires, and read the score on the object.</p>
            <a href="/docs/apps/protect">Protect a route</a>
          </div>
        </div>
      </section>
    </main>

    <footer class="kw-wrap kw-foot">
      <span>buzz-IT GmbH, Belp. Apache License 2.0.</span>
      <span><a href="https://github.com/kubewaf-io/kubewaf">github.com/kubewaf-io/kubewaf</a></span>
    </footer>
  </div>
</template>
