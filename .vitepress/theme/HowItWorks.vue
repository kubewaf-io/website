<template>
  <div class="how" aria-label="How a WAFPolicy inspects traffic and reports a quality score">
    <svg class="sprite" aria-hidden="true">
      <defs>
        <marker id="how-arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" class="mk-ink" />
        </marker>
        <marker id="how-arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" class="mk-green" />
        </marker>
        <marker id="how-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" class="mk-red" />
        </marker>
      </defs>
    </svg>

    <div class="how-grid">
      <article class="card traffic">
        <p class="kicker">Traffic</p>
        <h3>Requests</h3>
        <p class="mono">GET /api?id=1</p>
      </article>

      <svg class="connector in-arrow only-desk" viewBox="0 0 48 24" aria-hidden="true">
        <line x1="2" y1="12" x2="40" y2="12" class="stroke-ink" stroke-width="2" marker-end="url(#how-arrow-ink)" />
        <circle r="4" class="dot dot-clean">
          <animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" path="M2 12 H40" keyPoints="0;1;1" keyTimes="0;0.18;1" />
          <animate attributeName="opacity" dur="4.8s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.17;0.2;1" />
        </circle>
        <circle r="4" class="dot dot-attack">
          <animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" path="M2 12 H40" keyPoints="0;0;1;1" keyTimes="0;0.5;0.68;1" />
          <animate attributeName="opacity" dur="4.8s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.5;0.52;0.67;0.7;1" />
        </circle>
      </svg>
      <div class="mob-arrow" aria-hidden="true"></div>

      <article class="card gateway">
        <p class="kicker">Gateway API</p>
        <h3>Gateway / HTTPRoute</h3>
        <div class="inspect">
          <svg class="shield" viewBox="0 0 32 38" aria-hidden="true">
            <path d="M16 2.5 L28 8 v10.5 c0 8.2 -5.4 13.4 -12 16.5 c-6.6 -3.1 -12 -8.3 -12 -16.5 V8 z" />
          </svg>
          <p>
            <strong>kubeWAF inspects</strong>
            <span>every request, before the app</span>
          </p>
        </div>
      </article>

      <div class="mob-arrow" aria-hidden="true"></div>

      <svg class="connector fork only-desk" viewBox="0 0 96 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path class="to-clean" d="M2 68 C 42 68, 54 36, 88 36" marker-end="url(#how-arrow-green)" />
        <path class="to-attack" d="M2 112 C 42 112, 54 144, 88 144" marker-end="url(#how-arrow-red)" />
        <circle r="4" class="dot dot-clean">
          <animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" path="M2 68 C 42 68, 54 36, 88 36" keyPoints="0;0;1;1" keyTimes="0;0.18;0.42;1" />
          <animate attributeName="opacity" dur="4.8s" repeatCount="indefinite" values="0;0;1;1;0;0" keyTimes="0;0.18;0.21;0.4;0.43;1" />
        </circle>
        <circle r="4" class="dot dot-attack">
          <animateMotion dur="4.8s" repeatCount="indefinite" calcMode="linear" path="M2 112 C 42 112, 54 144, 88 144" keyPoints="0;0;1;1" keyTimes="0;0.68;0.92;1" />
          <animate attributeName="opacity" dur="4.8s" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.68;0.71;0.9;1" />
        </circle>
      </svg>

      <div class="outcomes">
        <article class="card clean">
          <h3>Clean → your app</h3>
          <p class="mono">200 OK</p>
        </article>
        <article class="card attack">
          <h3>Attack → blocked</h3>
          <p class="mono">403 · SQLi / XSS / scanner</p>
        </article>
      </div>

      <svg class="connector up-arrow only-desk" viewBox="0 0 160 52" overflow="visible" aria-hidden="true">
        <line x1="80" y1="46" x2="80" y2="10" class="stroke-ink dashed" stroke-width="2" marker-end="url(#how-arrow-ink)" />
        <text class="edge-label ink" x="90" y="32">targetRefs</text>
      </svg>
      <p class="mob-label">targetRefs</p>

      <article class="card policy">
        <p class="kicker">You write</p>
        <h3>WAFPolicy</h3>
        <ul class="fields">
          <li><span>mode</span><span>Blocking | DetectionOnly</span></li>
          <li><span>inspection</span><span>Full | RequestOnly</span></li>
          <li><span>ruleSetRefs</span><span>RuleSet, then CRS</span></li>
          <li><span>customRules</span><span>your own rules</span></li>
        </ul>
      </article>

      <svg class="connector score-arrow only-desk" viewBox="0 0 110 40" aria-hidden="true">
        <text class="edge-label" x="55" y="14" text-anchor="middle">status.score</text>
        <line x1="4" y1="28" x2="98" y2="28" class="stroke-ink" stroke-width="2" marker-end="url(#how-arrow-ink)" />
      </svg>
      <p class="mob-label solid">status.score</p>

      <article class="card score">
        <p class="kicker">You get</p>
        <h3>Quality score</h3>
        <div class="score-main">
          <span class="score-value">82</span>
          <span class="score-denom">/ 100</span>
          <span class="grade">B</span>
        </div>
        <p class="score-note">Weakened rules lower it. Kyverno enforces a minimum.</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.how {
  --how-ink: #1f3b5c;
  --how-muted: #6b7686;
  --how-line: #c9cfd8;
  --how-card: #fff;
  --how-navy: #1f3b5c;
  --how-green: #2f7a4f;
  --how-red: #b4412f;
  --how-badge: #e6efe9;
  --how-soft: #c8d3e0;
  --how-shadow: rgba(31, 59, 92, 0.08);
  position: relative;
  margin-top: 8px;
}

.dark .how {
  --how-ink: #d7e3f0;
  --how-muted: #a9b4c2;
  --how-line: #3c4858;
  --how-card: #22211e;
  --how-navy: #1a3352;
  --how-green: #7dcea0;
  --how-red: #f0a090;
  --how-badge: #1c3328;
  --how-soft: #c5d2e0;
  --how-shadow: rgba(0, 0, 0, 0.28);
}

.sprite {
  position: absolute;
  width: 0;
  height: 0;
}

.mk-ink { fill: var(--how-ink); }
.mk-green { fill: var(--how-green); }
.mk-red { fill: var(--how-red); }

.how-grid {
  display: grid;
  grid-template-columns: minmax(132px, 0.7fr) 44px minmax(250px, 1.22fr) minmax(96px, 112px) minmax(210px, 1.12fr);
  grid-template-areas:
    "traffic in gateway fork outcomes"
    ". . refs . ."
    ". . policy scorearrow score";
  align-items: center;
}

.traffic { grid-area: traffic; }
.in-arrow { grid-area: in; }
.gateway { grid-area: gateway; }
.fork { grid-area: fork; align-self: stretch; width: 100%; height: 100%; }
.outcomes { grid-area: outcomes; }
.up-arrow { grid-area: refs; height: 56px; width: 100%; overflow: visible; }
.policy { grid-area: policy; }
.score-arrow { grid-area: scorearrow; width: 100%; overflow: visible; }
.score { grid-area: score; }

.card {
  margin: 0;
  padding: 16px 18px 15px;
  background: var(--how-card);
  border: 1px solid var(--how-line);
  border-radius: 10px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.card:hover {
  box-shadow: 0 8px 20px var(--how-shadow);
}

.traffic:hover,
.gateway:hover,
.policy:hover,
.score:hover {
  border-color: var(--how-ink);
}

.kicker {
  margin: 0 0 4px;
  color: var(--how-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h3 {
  margin: 0;
  color: var(--how-ink);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.25;
}

.mono {
  margin: 8px 0 0;
  color: var(--how-muted);
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
}

.gateway {
  border: 2px solid var(--how-navy);
  border-radius: 14px;
  padding: 16px 18px 16px;
}

.dark .gateway {
  border-color: #8eafd0;
}

.gateway h3 {
  font-size: 19px;
}

.inspect {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--how-navy);
  color: #fff;
}

.shield {
  flex: none;
  width: 26px;
  height: 30px;
  margin-top: 1px;
}

.shield path {
  fill: none;
  stroke: #fff;
  stroke-width: 2;
}

.inspect p {
  margin: 0;
}

.inspect strong {
  display: block;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.inspect span {
  display: block;
  margin-top: 3px;
  color: var(--how-soft);
  font-size: 13px;
  line-height: 1.35;
}

.outcomes {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-self: center;
}

.clean {
  border-color: var(--how-green);
}

.clean:hover {
  border-color: var(--how-green);
}

.clean h3 {
  color: var(--how-green);
}

.attack {
  border-color: var(--how-red);
}

.attack:hover {
  border-color: var(--how-red);
}

.attack h3 {
  color: var(--how-red);
}

.policy,
.score {
  border-radius: 14px;
  padding: 18px 20px 16px;
  align-self: stretch;
}

.fields {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.35;
}

.fields li {
  display: grid;
  grid-template-columns: 7.4em 1fr;
  gap: 10px;
  margin: 0;
}

.fields li span:first-child {
  color: var(--how-muted);
}

.fields li span:last-child {
  color: var(--how-ink);
}

.score-main {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  margin-top: 18px;
}

.score-value {
  color: var(--how-ink);
  font-size: 56px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 0.85;
}

.score-denom {
  margin-bottom: 6px;
  color: var(--how-muted);
  font-size: 18px;
}

.grade {
  margin: 0 0 4px auto;
  width: 52px;
  height: 46px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: var(--how-badge);
  color: var(--how-green);
  font-size: 26px;
  font-weight: 700;
}

.score-note {
  margin: 16px 0 0;
  color: var(--how-muted);
  font-size: 12.5px;
  line-height: 1.4;
}

.stroke-ink { stroke: var(--how-ink); }
.to-clean,
.to-attack {
  fill: none;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.to-clean { stroke: var(--how-green); }
.to-attack { stroke: var(--how-red); }
.dashed { stroke-dasharray: 5 5; }

.dot-clean { fill: var(--how-green); }
.dot-attack { fill: var(--how-red); }

.edge-label {
  fill: var(--how-muted);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
}

.edge-label.ink { fill: var(--how-ink); }

.mob-arrow,
.mob-label { display: none; }

.how:has(.clean:hover) .to-clean,
.how:has(.attack:hover) .to-attack,
.how:has(.policy:hover) .dashed,
.how:has(.score:hover) .score-arrow .stroke-ink,
.how:has(.traffic:hover) .in-arrow .stroke-ink,
.how:has(.gateway:hover) .in-arrow .stroke-ink {
  stroke-width: 3;
}

@media (prefers-reduced-motion: reduce) {
  .dot { display: none; }
}

@media (max-width: 860px) {
  .how-grid {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .only-desk { display: none; }

  .card { width: 100%; }

  .mob-arrow {
    display: block;
    width: 2px;
    height: 22px;
    margin: 0 auto;
    background: var(--how-ink);
    position: relative;
  }

  .mob-arrow::after {
    content: "";
    position: absolute;
    left: -4px;
    bottom: -1px;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 6px solid var(--how-ink);
  }

  .mob-label {
    display: block;
    margin: 0;
    text-align: center;
    color: var(--how-ink);
    font-family: var(--vp-font-family-mono);
    font-size: 12px;
  }

  .mob-label::before {
    content: "";
    display: block;
    width: 0;
    height: 22px;
    margin: 0 auto 6px;
    border-left: 2px dashed var(--how-ink);
  }

  .mob-label.solid {
    color: var(--how-muted);
  }

  .mob-label.solid::before {
    border-left-style: solid;
  }

  .score-value { font-size: 48px; }
}

@media (max-width: 340px) {
  .fields li { grid-template-columns: 1fr; gap: 2px; }
}
</style>
