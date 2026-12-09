---
title: Architecture
description: Where a request is inspected, and how a WAFPolicy reaches Envoy.
---

# Architecture

The data plane is Envoy, programmed by Envoy Gateway. Coraza runs inside that Envoy as a dynamic module named in the platform EnvoyProxy. kubeWAF does not install Envoy, Composer, or the Gateway.

A request hits Envoy, then Coraza, then the application. In `Blocking` mode a denied request stops in Envoy and the client gets 403. In `DetectionOnly` the same rules run and the request continues.

`inspection: RequestOnly` is phases 1 and 2. `Full` also runs phases 3, 4, and 5. Response body rules also need `responseBodyAccess: true`.

When a WAFPolicy changes, the operator compiles SecLang and writes one EnvoyExtensionPolicy (`kubewaf-p-<name>`). Envoy Gateway delivers that policy to Envoy. The bundle is CRS setup, `Include @owasp_crs/*.conf`, a built-in exclusion of the HTTP/2 pseudo-headers, then your RuleSets. A RuleSet in the WAFPolicy's namespace wins over one in another namespace. There is no inline CRS field on WAFPolicy.

A SecLangPolicy attaches through `targetRefs` the same way, without the built-in CRS include. Use it for raw SecLang.

Cilium and Istio are not a data plane here. The WAFPolicy stays `EngineReady=False` / `ModuleMissing` until the Gateway's `parametersRef` points at an EnvoyProxy that loads Composer. See [Install](/docs/platform/install).
