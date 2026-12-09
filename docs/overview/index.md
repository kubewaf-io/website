---
title: What is kubeWAF
description: What kubeWAF does, and where a request is inspected.
---

# What is kubeWAF

kubeWAF attaches the OWASP Core Rule Set to Envoy Gateway. A WAFPolicy attaches to a Gateway or HTTPRoute through `targetRefs`. The operator compiles the rules into an EnvoyExtensionPolicy. Coraza, on the proxy, evaluates the request.

The API is `v1alpha1`.

## Request path

The data plane is Envoy, programmed by Envoy Gateway. Coraza runs inside that Envoy as a dynamic module named on the Gateway's EnvoyProxy. kubeWAF does not install Envoy or the Gateway.

A request hits Envoy, then Coraza, then the application. In `Blocking` mode a denied request stops in Envoy and the client gets 403. In `DetectionOnly` the same rules run and the request continues.

`inspection: RequestOnly` is phases 1 and 2. `Full` also runs phases 3, 4, and 5. Response body rules also need `responseBodyAccess: true`.

When a WAFPolicy changes, the operator compiles SecLang and writes one EnvoyExtensionPolicy (`kubewaf-p-<name>`). Envoy Gateway delivers that policy to Envoy. The bundle is CRS setup, `Include @owasp_crs/*.conf`, a built-in exclusion of the HTTP/2 pseudo-headers, then your RuleSets. A RuleSet in the WAFPolicy's namespace wins over one in another namespace. There is no inline CRS field on WAFPolicy.

A SecLangPolicy attaches through `targetRefs` the same way, without the built-in CRS include. Use it for raw SecLang.

Cilium and Istio are not a data plane here. The WAFPolicy stays `EngineReady=False` / `ModuleMissing` until the Gateway's `parametersRef` points at an EnvoyProxy that loads Composer. See [Envoy Gateway](/docs/install/envoy-gateway).

## Objects

| Kind | Group | Use it to |
| --- | --- | --- |
| [WAFPolicy](/docs/configure/wafpolicy) | `waf.kubewaf.io` | Attach CRS to a Gateway or HTTPRoute |
| [RuleSet](/docs/configure/rulesets) | `seclang.kubewaf.io` | Group CRS setup, exclusions, and custom rules |
| [CRS](/docs/configure/crs) | `seclang.kubewaf.io` | Set paranoia and CRS thresholds |
| [Exclusion](/docs/configure/exclusions) | `seclang.kubewaf.io` | Remove or retarget a CRS rule |
| [SecRule](/docs/reference/generated/secrule) | `seclang.kubewaf.io` | Add one rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | `seclang.kubewaf.io` | Add one unconditional action |
| [Include](/docs/reference/generated/include) | `seclang.kubewaf.io` | Include a file or a ConfigMap |
| [SecLangPolicy](/docs/reference/generated/seclangpolicy) | `seclang.kubewaf.io` | Attach raw SecLang, without the built-in CRS include |

Start with [Getting started](/docs/overview/getting-started) for a blocked request on kind. [Envoy Gateway](/docs/install/envoy-gateway) is the operator on a cluster you already have. The smallest attachment is a [WAFPolicy](/docs/configure/wafpolicy). Field lists are in the [CRDs](/docs/reference/).
