---
title: Headlamp
description: Install the kubeWAF Headlamp plugin and read policies, scores, and logs.
---

# Headlamp

kubeWAF in [Headlamp](https://headlamp.dev) is a plugin, not its own application. Release [0.3.0-beta.1](https://github.com/kubewaf-io/headlamp-plugin/releases/tag/v0.3.0-beta.1) matches the operator chart. It needs Headlamp v0.46. It reads `waf.kubewaf.io/v1alpha1` and `seclang.kubewaf.io/v1alpha1`, including CrowdSecCollection. The license is Apache-2.0. Source is [kubewaf-io/headlamp-plugin](https://github.com/kubewaf-io/headlamp-plugin/tree/v0.3.0-beta.1).

## Install

Restart Headlamp after the files are in place. It loads `main.js` from a `kubewaf` plugin directory.

### Release archive

Download `kubewaf-0.3.0-beta.1.tar.gz`. The archive contains `kubewaf/package.json` and `kubewaf/main.js`.

```bash
mkdir -p ~/.config/Headlamp/plugins
curl -fsSL -o kubewaf-0.3.0-beta.1.tar.gz \
  https://github.com/kubewaf-io/headlamp-plugin/releases/download/v0.3.0-beta.1/kubewaf-0.3.0-beta.1.tar.gz
tar -xzf kubewaf-0.3.0-beta.1.tar.gz -C ~/.config/Headlamp/plugins
```

### In-cluster

The image `ghcr.io/kubewaf-io/headlamp-plugin/kubewaf:0.3.0-beta.1` has the same files at `/plugins/kubewaf`. An init container copies them into Headlamp's plugin directory. `pluginsDir` is the Headlamp chart setting for that path. Mount the volume on the main container too.

```yaml
initContainers:
  - name: kubewaf-headlamp-plugin
    image: ghcr.io/kubewaf-io/headlamp-plugin/kubewaf:0.3.0-beta.1
    command: ["/bin/sh", "-c", "cp -r /plugins/* /build/plugins/"]
    volumeMounts:
      - name: headlamp-plugins
        mountPath: /build/plugins
volumes:
  - name: headlamp-plugins
    emptyDir: {}
volumeMounts:
  - name: headlamp-plugins
    mountPath: /build/plugins
config:
  pluginsDir: /build/plugins
```

### Plugin catalog

[Artifact Hub](https://artifacthub.io/packages/headlamp/kubewaf-headlamp/kubewaf) repository `kubewaf-headlamp` is the catalog entry. Headlamp hides plugins that are not marked official until you turn off **Only official plugins**.

### From source

From a checkout of the plugin at `v0.3.0-beta.1`, with Node.js 22 or newer:

```bash
npm ci
npm run build
mkdir -p ~/.config/Headlamp/plugins/kubewaf
cp package.json ~/.config/Headlamp/plugins/kubewaf/package.json
cp dist/main.js ~/.config/Headlamp/plugins/kubewaf/main.js
```

## Pages

The sidebar section **kubeWAF** lists WAFPolicy, RuleSet, CRS, Include, Exclusion, CrowdSecCollection, SecRule, and SecAction.

<figure class="kw-figure">
  <img src="/assets/headlamp/31-overview-grades.png" alt="Headlamp overview with counts of kubeWAF objects and a chart of quality-score grades" width="1440" height="900" />
  <figcaption>Overview counts, and quality-score grades from <code>status.score</code>. A policy with no score has not been computed yet.</figcaption>
</figure>

<figure class="kw-figure">
  <img src="/assets/headlamp/28-score-gauge.png" alt="Quality score gauge at 55 out of 100, grade D, with scoring rules against their maximum" width="1440" height="900" />
  <figcaption>The quality score is 0–100, graded A to F. Each scoring rule is shown against its maximum, with the findings that explain the points. See <a href="/docs/operate/score">Score</a>.</figcaption>
</figure>

A WAFPolicy page also shows `RulesResolved` and the objects that policy resolved.

<figure class="kw-figure">
  <img src="/assets/headlamp/10-wafpolicy-diagram.png" alt="Diagram from a Gateway through a WAFPolicy and RuleSet to CRS, an Include, an Exclusion, rules, and a CrowdSec collection, with score points on each node" width="1400" height="1600" />
  <figcaption><strong>How this policy is built</strong> draws the Gateway or HTTPRoute, the WAFPolicy, its RuleSets, then CRS, Includes, Exclusions, CrowdSec collections, and rules. Green numbers were added to the quality score. Red numbers were subtracted. Zero does not change it.</figcaption>
</figure>

<figure class="kw-figure">
  <img src="/assets/headlamp/13-wizard-review.png" alt="Exclusion wizard reviewing a data-plane log line before creating an Exclusion" width="1400" height="900" />
  <figcaption>The page tails data-plane logs. Block and detect lines are <code>kubewaf.block</code> and <code>kubewaf.detect</code>. The wizard creates an Exclusion from a parsed line, in the CRD shape. It does not call <a href="/docs/reference/score-api"><code>POST /v1/score</code></a>, and it does not estimate a new score in the browser. You can also add that Exclusion to the policy's <code>customRules</code>.</figcaption>
</figure>

Detail pages show Kubernetes Events. **Who may use this object** is `allowedNamespaces`: `Same`, `All`, or `Selector`. The object's own namespace is always allowed. A missing reference, or one that namespace may not use, is marked on the page that names it.

<figure class="kw-figure">
  <img src="/assets/headlamp/19-ruleset-checkout.png" alt="RuleSet detail with Who may use this object set to Selector, and the namespaces that may reference it" width="1400" height="900" />
  <figcaption>A RuleSet. <code>Selector</code> names the namespaces that may reference it. The same page lists the CRS, Include, Exclusion, rules, and CrowdSec collections it uses.</figcaption>
</figure>

<figure class="kw-figure">
  <img src="/assets/headlamp/20-crs-baseline.png" alt="CRS detail with Who may use this object set to Same" width="1400" height="900" />
  <figcaption>A CRS object. <code>Same</code> means only its own namespace may reference it. That is the default.</figcaption>
</figure>

<figure class="kw-figure">
  <img src="/assets/headlamp/34-ruleset-crowdsec.png" alt="RuleSet listing CrowdSec collections, including one that is not permitted and one that was not found" width="1400" height="900" />
  <figcaption>CrowdSec collections named by a RuleSet. Ready, a reference <code>allowedNamespaces</code> does not permit, and a missing object are each marked here. A CrowdSecCollection page adds hub metadata and <code>status.secLang</code>. See <a href="/docs/configure/crowdsec">CrowdSec</a>.</figcaption>
</figure>

If the CRDs are not installed, the overview says so and the lists stay empty.

## Access

The plugin uses the kubeconfig Headlamp is already using.

It needs `get`, `list`, and `watch` on `waf.kubewaf.io` and `seclang.kubewaf.io`, and on namespaces and events. The log tail also needs those verbs on pods, and `get` on `pods/log`. The wizard needs `create` on exclusions. Attaching the new exclusion updates that WAFPolicy.

## Limits

This plugin is beta. It needs Headlamp v0.46. Releases are not signed.
