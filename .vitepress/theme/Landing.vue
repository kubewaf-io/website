<script setup>
import HowItWorks from './HowItWorks.vue'
</script>

<template>
  <div class="kw-page">
    <header class="kw-wrap kw-top">
      <a class="kw-brand" href="/">
        <img src="/assets/logo-icon.svg" alt="" width="28" height="28" />
        kubeWAF
      </a>
      <nav class="kw-nav" aria-label="Primary">
        <a href="/docs/overview/">Overview</a>
        <a href="/docs/install/envoy-gateway">Install</a>
        <a href="/docs/configure/wafpolicy">Configure</a>
        <a href="/docs/operate/score">Operate</a>
        <a href="/docs/reference/">Reference</a>
        <a href="/blog/">Blog</a>
        <a href="mailto:hello@kubewaf.io">Contact</a>
        <a href="https://github.com/kubewaf-io/kubewaf">GitHub</a>
      </nav>
    </header>

    <main>
      <section class="kw-hero">
        <div class="kw-wrap">
          <div class="kw-hero-copy">
            <p class="kw-kicker">Kubernetes WAF operator</p>
            <h1>Web application firewall for the Kubernetes Gateway API</h1>
            <p class="kw-lead">
              kubeWAF compiles ModSecurity rules and the OWASP Core Rule Set into SecLang and attaches them to Envoy Gateway.
              Policies, shared baselines, and exclusions are Kubernetes objects.
            </p>
            <div class="kw-actions">
              <a class="kw-btn kw-btn-primary" href="/docs/overview/getting-started">Get started</a>
              <a class="kw-btn kw-btn-secondary" href="/docs/overview/">Read the docs</a>
            </div>
          </div>
        </div>
        <figure class="kw-shot">
          <picture>
            <source srcset="/assets/headlamp/hero-policy-diagram-dark.webp" type="image/webp" />
            <img
              src="/assets/headlamp/hero-policy-diagram-dark.png"
              alt="Dark diagram of how a WAFPolicy is built, from a Gateway through a RuleSet to CRS, an Include, Exclusions, a rule, and a CrowdSec collection, with quality-score points on each object"
              width="1392"
              height="1194"
            />
          </picture>
          <figcaption>
            How this policy is built. Green and red numbers are quality-score points each object adds or subtracts.
            <a href="/docs/install/headlamp">Headlamp plugin</a>
          </figcaption>
        </figure>
      </section>

      <section class="kw-wrap kw-section" aria-labelledby="kw-how-title">
        <h2 id="kw-how-title">How it works</h2>
        <p class="kw-prose">A WAFPolicy on the route inspects every request and reports a quality score.</p>
        <HowItWorks />
      </section>

      <section class="kw-wrap kw-section">
        <h2>What the operator does</h2>
        <p class="kw-prose">
          A WAFPolicy attaches to a Gateway or HTTPRoute through targetRefs. The operator compiles that into an EnvoyExtensionPolicy. Coraza evaluates the request.
        </p>
        <ol class="kw-steps">
          <li><strong>1. Attach</strong><span>Set targetRefs to a Gateway or one HTTPRoute. A route policy replaces the gateway policy for that route.</span></li>
          <li><strong>2. Compile</strong><span>Every policy includes the OWASP CRS. A RuleSet names the CRS object. One in the same namespace wins.</span></li>
          <li><strong>3. Enforce</strong><span>Blocking denies at the gateway. DetectionOnly logs the same rules and lets the request through.</span></li>
        </ol>
      </section>

      <section class="kw-wrap kw-section">
        <h2>Where to start</h2>
        <div class="kw-roles">
          <div>
            <h3>Install</h3>
            <p>Envoy Gateway, the operator chart, and CRD upgrades.</p>
            <a href="/docs/install/envoy-gateway">Envoy Gateway</a>
          </div>
          <div>
            <h3>Configure</h3>
            <p>Attach a WAFPolicy, share a RuleSet, and add exclusions.</p>
            <a href="/docs/configure/wafpolicy">WAFPolicy</a>
          </div>
          <div>
            <h3>Operate</h3>
            <p>Read the score, roll out blocking, and check the proxy log.</p>
            <a href="/docs/operate/score">Score</a>
          </div>
        </div>
      </section>

      <section class="kw-wrap kw-close" aria-labelledby="kw-contact-title">
        <div class="kw-close-panel">
          <div>
            <h2 id="kw-contact-title">Talk to us</h2>
            <p>Questions about kubeWAF, a pilot, or rolling it out on your gateways? Write to us.</p>
          </div>
          <div class="kw-close-actions">
            <a class="kw-btn kw-btn-on-navy" href="mailto:hello@kubewaf.io">Email hello@kubewaf.io</a>
            <a class="kw-btn kw-btn-ghost" href="/docs/overview/getting-started">Get started</a>
          </div>
        </div>
      </section>
    </main>

    <footer class="kw-wrap kw-foot">
      <span>buzz-IT GmbH, Belp. Apache License 2.0.</span>
      <span class="kw-foot-links">
        <a href="/blog/">Blog</a>
        <a href="mailto:hello@kubewaf.io">hello@kubewaf.io</a>
        <a href="https://github.com/kubewaf-io/kubewaf">github.com/kubewaf-io/kubewaf</a>
      </span>
    </footer>
  </div>
</template>
