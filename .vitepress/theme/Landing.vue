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
kind: Protection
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
        <figure class="kw-diagram">
          <svg class="kw-diagram-wide" viewBox="0 0 980 268" role="img" aria-labelledby="kw-path-title kw-path-desc">
            <desc id="kw-path-desc">
              A GET / request passes through Envoy Gateway, where Coraza and the CRS inspect it, then through the HTTPRoute to the app Service and returns 200. A SQL injection query is denied in the WAF with 403. A Protection and a RuleSet are compiled by the operator into an EnvoyExtensionPolicy.
            </desc>
            <rect class="kw-box" x="8" y="72" width="112" height="88" rx="4" />
            <rect class="kw-box kw-box-accent" x="168" y="20" width="336" height="176" rx="4" />
            <rect class="kw-box" x="184" y="60" width="304" height="120" rx="3" />
            <rect class="kw-box" x="552" y="72" width="148" height="88" rx="4" />
            <rect class="kw-box" x="748" y="72" width="160" height="88" rx="4" />
            <path class="kw-flow-allow" d="M120 116 H908" />
            <path class="kw-flow-deny" d="M120 152 H364" />
            <path class="kw-flow-deny kw-stop" d="M364 142 V162" />
            <text class="kw-label" x="64" y="100" text-anchor="middle">Client</text>
            <text class="kw-label" x="336" y="44" text-anchor="middle">Envoy Gateway</text>
            <text class="kw-label kw-label-muted" x="336" y="82" text-anchor="middle">Coraza + CRS</text>
            <text class="kw-label" x="626" y="100" text-anchor="middle">HTTPRoute</text>
            <text class="kw-label" x="828" y="100" text-anchor="middle">app Service</text>
            <text class="kw-label kw-label-allow" x="196" y="108">GET /</text>
            <text class="kw-label kw-label-code" x="196" y="144">id=1' OR '1'='1</text>
            <text class="kw-label kw-label-deny" x="376" y="156">403</text>
            <text class="kw-label kw-label-allow" x="892" y="136" text-anchor="end">200</text>
            <circle class="kw-dot kw-dot-allow" r="3.5">
              <animateMotion dur="5.5s" repeatCount="indefinite" path="M120 116 H908" />
            </circle>
            <circle class="kw-dot kw-dot-deny" r="3.5">
              <animateMotion dur="5.5s" repeatCount="indefinite" path="M120 152 H364" keyPoints="0;1;1" keyTimes="0;0.62;1" calcMode="linear" />
            </circle>
            <path class="kw-flow-muted" d="M336 196 V208" />
            <rect class="kw-box" x="168" y="214" width="112" height="32" rx="3" />
            <rect class="kw-box" x="292" y="214" width="96" height="32" rx="3" />
            <path class="kw-flow-muted" d="M388 230 H412" />
            <path class="kw-chev" d="M406 226 L412 230 L406 234" />
            <rect class="kw-box" x="412" y="214" width="104" height="32" rx="3" />
            <path class="kw-flow-muted" d="M516 230 H540" />
            <path class="kw-chev" d="M534 226 L540 230 L534 234" />
            <rect class="kw-box" x="540" y="214" width="196" height="32" rx="3" />
            <text class="kw-label kw-label-small" x="224" y="235" text-anchor="middle">Protection</text>
            <text class="kw-label kw-label-small" x="340" y="235" text-anchor="middle">RuleSet</text>
            <text class="kw-label kw-label-small" x="464" y="235" text-anchor="middle">operator</text>
            <text class="kw-label kw-label-small" x="638" y="235" text-anchor="middle">EnvoyExtensionPolicy</text>
          </svg>
          <svg class="kw-diagram-stack" viewBox="0 0 360 640" role="img" aria-labelledby="kw-path-title kw-path-desc-s">
            <desc id="kw-path-desc-s">
              A GET / request passes through Envoy Gateway, where Coraza and the CRS inspect it, then through the HTTPRoute to the app Service and returns 200. A SQL injection query is denied in the WAF with 403. A Protection and a RuleSet are compiled by the operator into an EnvoyExtensionPolicy.
            </desc>
            <rect class="kw-box" x="80" y="8" width="200" height="56" rx="4" />
            <rect class="kw-box kw-box-accent" x="28" y="96" width="304" height="188" rx="4" />
            <rect class="kw-box" x="44" y="140" width="272" height="128" rx="3" />
            <rect class="kw-box" x="80" y="316" width="200" height="56" rx="4" />
            <rect class="kw-box" x="80" y="404" width="200" height="56" rx="4" />
            <path class="kw-flow-allow" d="M110 64 V460" />
            <path class="kw-flow-deny" d="M250 64 V196" />
            <path class="kw-flow-deny kw-stop" d="M240 196 H260" />
            <text class="kw-label" x="180" y="42" text-anchor="middle">Client</text>
            <text class="kw-label" x="180" y="122" text-anchor="middle">Envoy Gateway</text>
            <text class="kw-label kw-label-muted" x="180" y="164" text-anchor="middle">Coraza + CRS</text>
            <text class="kw-label kw-label-allow" x="56" y="190">GET /</text>
            <text class="kw-label kw-label-code" x="56" y="228">id=1' OR '1'='1</text>
            <text class="kw-label kw-label-deny" x="268" y="200">403</text>
            <text class="kw-label" x="180" y="350" text-anchor="middle">HTTPRoute</text>
            <text class="kw-label" x="180" y="430" text-anchor="middle">app Service</text>
            <text class="kw-label kw-label-allow" x="292" y="442">200</text>
            <circle class="kw-dot kw-dot-allow" r="3.5">
              <animateMotion dur="5.5s" repeatCount="indefinite" path="M110 64 V460" />
            </circle>
            <circle class="kw-dot kw-dot-deny" r="3.5">
              <animateMotion dur="5.5s" repeatCount="indefinite" path="M250 64 V196" keyPoints="0;1;1" keyTimes="0;0.62;1" calcMode="linear" />
            </circle>
            <rect class="kw-box" x="40" y="488" width="130" height="36" rx="3" />
            <rect class="kw-box" x="190" y="488" width="130" height="36" rx="3" />
            <path class="kw-flow-muted" d="M180 524 V544" />
            <path class="kw-chev" d="M176 538 L180 544 L184 538" />
            <rect class="kw-box" x="100" y="544" width="160" height="36" rx="3" />
            <path class="kw-flow-muted" d="M180 580 V600" />
            <path class="kw-chev" d="M176 594 L180 600 L184 594" />
            <rect class="kw-box" x="50" y="600" width="260" height="36" rx="3" />
            <text class="kw-label kw-label-small" x="105" y="512" text-anchor="middle">Protection</text>
            <text class="kw-label kw-label-small" x="255" y="512" text-anchor="middle">RuleSet</text>
            <text class="kw-label kw-label-small" x="180" y="568" text-anchor="middle">operator</text>
            <text class="kw-label kw-label-small" x="180" y="624" text-anchor="middle">EnvoyExtensionPolicy</text>
          </svg>
        </figure>
      </section>

      <section class="kw-wrap kw-section">
        <h2>What the operator does</h2>
        <p class="kw-prose">
          A Protection names a Gateway or an HTTPRoute. The operator resolves any RuleSets you attach, chooses one CRS setup, and writes the SecLang into an EnvoyExtensionPolicy.
          Envoy Gateway delivers that policy to Envoy. Coraza, loaded as a dynamic module the platform installed, evaluates the request.
        </p>
        <ol class="kw-steps">
          <li><strong>1. Attach</strong><span>Point a Protection at a Gateway or one HTTPRoute. A route policy replaces the gateway policy for that route.</span></li>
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
            <p>Set a CRS baseline, share it with ReferenceGrant, and reject weak Protections with Kyverno.</p>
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
