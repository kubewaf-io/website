---
title: Overview
description: What kubeWAF does, and which page to open next.
---

# Overview

kubeWAF attaches the OWASP Core Rule Set to Envoy Gateway. A WAFPolicy attaches to a Gateway or HTTPRoute through `targetRefs`. The operator compiles the rules into an EnvoyExtensionPolicy. Coraza, on the proxy, evaluates the request.

The API is `v1alpha1`.

| Kind | Group | Use it to |
| --- | --- | --- |
| [WAFPolicy](/docs/concepts/wafpolicy) | `waf.kubewaf.io` | Attach CRS to a Gateway or HTTPRoute |
| [RuleSet](/docs/concepts/rulesets) | `seclang.kubewaf.io` | Group CRS setup, exclusions, and custom rules |
| [CRS](/docs/concepts/crs) | `seclang.kubewaf.io` | Set paranoia and CRS thresholds |
| [Exclusion](/docs/security/exclusions) | `seclang.kubewaf.io` | Remove or retarget a CRS rule |
| [SecRule](/docs/reference/generated/secrule) | `seclang.kubewaf.io` | Add one rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | `seclang.kubewaf.io` | Add one unconditional action |
| [Include](/docs/reference/generated/include) | `seclang.kubewaf.io` | Include a file or a ConfigMap |
| [SecLangPolicy](/docs/reference/generated/seclangpolicy) | `seclang.kubewaf.io` | Attach raw SecLang, without the built-in CRS include |

Start with [Getting started](/docs/getting-started) if you want a blocked request on kind. [Install](/docs/platform/install) is the same operator on a cluster you already have. [Protect a route](/docs/apps/protect) is the smallest object. Field lists are in the [reference](/docs/reference/).
