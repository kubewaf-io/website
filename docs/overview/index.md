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

`inspection: RequestOnly` is phases 1 and 2. `Full` also runs phases 3, 4, and 5. Request body access is on by default. [`requestBodyAccessExceptions`](/docs/configure/wafpolicy) turns it off for matching paths and methods. Response body rules also need `responseBodyAccess: true`.

When a WAFPolicy changes, the operator compiles SecLang and writes one EnvoyExtensionPolicy (`kubewaf-p-<name>`). Envoy Gateway delivers that policy to Envoy. Every policy includes the embedded OWASP CRS. Paranoia and the other setup values come from a CRS object named by a RuleSet: `ruleSetRefs` selects the RuleSet, and the RuleSet names the CRS. A RuleSet in the WAFPolicy's namespace wins over one in another namespace. Two CRS objects at the same rank are a conflict.

Cilium and Istio are not a data plane here. The WAFPolicy stays `EngineReady=False` / `ModuleMissing` until the Gateway's `parametersRef` points at an EnvoyProxy that loads Composer. See [Envoy Gateway](/docs/install/envoy-gateway).

## Objects

| Kind | Group | Use it to |
| --- | --- | --- |
| [WAFPolicy](/docs/configure/wafpolicy) | `waf.kubewaf.io` | Attach CRS to a Gateway or HTTPRoute |
| [RuleSet](/docs/configure/rulesets) | `waf.kubewaf.io` | Group CRS setup, exclusions, and custom rules |
| [CrowdSecCollection](/docs/configure/crowdsec) | `waf.kubewaf.io` | Compile a CrowdSec hub collection |
| [CRS](/docs/configure/crs) | `waf.kubewaf.io` | Set paranoia and CRS thresholds |
| [Exclusion](/docs/configure/exclusions) | `waf.kubewaf.io` | Remove or retarget a CRS rule |
| [SecRule](/docs/reference/generated/secrule) | `seclang.kubewaf.io` | Add one rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | `seclang.kubewaf.io` | Add one unconditional action |
| [Include](/docs/reference/generated/include) | `waf.kubewaf.io` | Include a file or a ConfigMap |

Start with [Getting started](/docs/overview/getting-started) for a blocked request on kind. [Envoy Gateway](/docs/install/envoy-gateway) is the operator on a cluster you already have. The smallest attachment is a [WAFPolicy](/docs/configure/wafpolicy). Field lists are in the [CRDs](/docs/reference/).
