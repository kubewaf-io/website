---
title: Architecture
description: How a request is inspected, and how a spec change reaches Envoy.
outline: [2, 3]
---

# Architecture

kubeWAF is a controller and an admission webhook. The data plane is Envoy, which you already run through Envoy Gateway, plus the Coraza dynamic module the platform loaded. The operator does not push xDS itself.

## Request path

<ol class="kw-flow">
  <li>Client</li>
  <li>Envoy</li>
  <li>Coraza</li>
  <li>Application</li>
</ol>

Envoy Gateway programs the listener. The Coraza filter runs inside Envoy, before the request is forwarded. In `Blocking` mode a denied request stops there and the client receives the status from the rule, usually 403. In `DetectionOnly` the same rules run and the request continues.

`inspection: RequestOnly` evaluates phases 1 and 2 (headers and request body). `Full` also evaluates phases 3, 4, and 5. Response body rules still need `responseBodyAccess: true`. The default is `false`.

## From a spec change to the proxy

<ol class="kw-flow">
  <li>Protection</li>
  <li>Compile</li>
  <li>EnvoyExtensionPolicy</li>
  <li>xDS</li>
  <li>Envoy</li>
</ol>

The operator watches `Protection`, `SecPolicy`, `RuleSet`, `CRS`, `Exclusion`, `SecRule`, `SecAction`, `Include`, and `ReferenceGrant` when the cluster serves `gateway.networking.k8s.io/v1`.

For a Protection the bundle is:

1. CRS setup, including the winning paranoia level.
2. `Include @owasp_crs/*.conf`. The files are embedded in the module.
3. A built-in exclusion that removes the HTTP/2 pseudo-headers `:path`, `:authority`, `:method`, and `:scheme` from CRS targets.
4. `ruleSetRefs`, in order. Selector matches inside a set are sorted by name.
5. Unscoped `Exclusion` directives.
6. A phase-5 rule, id `980100`, that logs one JSON line when the inbound anomaly score reaches the threshold.

`customRules` are compiled with the other rules that run after CRS setup and before the pseudo-header exclusion. Presets that must run after that exclusion belong in a RuleSet, which is step 4.

The result is written as the `directives` list on one `EnvoyExtensionPolicy`. The name is `kubewaf-p-<protection>` or `kubewaf-<secpolicy>`. Envoy Gateway sends it to Envoy. A `SecMarker` in the directives is the hash of the bundle, so Envoy reloads when the text changes.

The operator does not create an `EnvoyProxy` and does not patch `Gateway.spec.infrastructure.parametersRef`. If the Gateway has no EnvoyProxy, or that EnvoyProxy does not register a dynamic module named `spec.moduleName` (default `composer`), condition `EngineReady` stays False and no policy is applied.

`@pmFromFile` and `@ipMatchFromFile` bodies are the exception to inline directives. They are keys in ConfigMap `kubewaf-seclang` in the proxy namespace (`envoy-gateway-system` unless you set `proxyNamespace`). Inline SecLang does not need that ConfigMap, and the chart does not grant write access there unless `proxyRBAC.enabled` is true.

An HTTPRoute Protection replaces a Gateway Protection for that route. The two do not stack. Two Protections on the same target are rejected with reason `DualAttachment`.

## Score service

`status.score` is computed in the reconciler from the resolved spec. It is not a count of blocked requests.

`POST /v1/score` on port 8090 runs the same function for an object that has not been stored yet. Kyverno calls it at admission. The handler does not write status and does not update the `kubewaf_protection_score` gauge. Every replica serves it. Leader election does not apply to that port.

## What is not in the process

The operator does not install Envoy, Composer, Gateway API, or Kyverno. It does not implement a Cilium, Istio, or Contour provider. The only provider in the registry is Envoy Gateway. See [Other gateways](/docs/platform/other-gateways).
