---
title: Overview
description: What kubeWAF is, which API it implements, and which guide to read.
outline: [2, 3]
---

# Overview

kubeWAF is a Kubernetes operator. It compiles [SecLang](https://github.com/corazawaf/coraza) and attaches the OWASP Core Rule Set to [Envoy Gateway](https://gateway.envoyproxy.io/) with a Coraza dynamic module. You do not install a sidecar, and the operator does not replace the gateway.

The current API is `v1alpha1`. There are eight kinds:

| Kind | Group | Role |
| --- | --- | --- |
| [Protection](/docs/concepts/protection) | `waf.kubewaf.io` | Attach CRS to a Gateway or HTTPRoute |
| [RuleSet](/docs/concepts/rulesets) | `seclang.kubewaf.io` | Ordered list of references |
| [CRS](/docs/concepts/crs) | `seclang.kubewaf.io` | CRS 4.25 setup |
| [Exclusion](/docs/concepts/exclusions) | `seclang.kubewaf.io` | Remove or retarget CRS rules |
| [SecRule](/docs/reference/generated/secrule) | `seclang.kubewaf.io` | One SecRule, or a chain |
| [SecAction](/docs/reference/generated/secaction) | `seclang.kubewaf.io` | One unconditional SecAction |
| [Include](/docs/reference/generated/include) | `seclang.kubewaf.io` | One Include directive |
| [SecPolicy](/docs/reference/generated/secpolicy) | `seclang.kubewaf.io` | Lower-level attachment, without the built-in CRS include |

`ClusterProtectionPolicy` and `ClusterRuleSet` are not part of this API. A floor that applies to many namespaces is a Kyverno `ClusterPolicy`. See [Minimum score](/docs/security/minimum-score).

## Pick a path

**Platform.** [Getting started](/docs/getting-started) stands up a kind cluster and blocks a request. [Install on Envoy Gateway](/docs/platform/install) is the same stack without the sample application. [Upgrades](/docs/platform/upgrades) covers CRDs. [Other gateways](/docs/platform/other-gateways) states the data-plane limit.

**Security.** [CRS](/docs/concepts/crs) is the setup object. [Shared baselines](/docs/security/baselines) is how another namespace uses it. [Score](/docs/concepts/score) explains the 0–100 number. [Roll out blocking](/docs/security/rollout) is the DetectionOnly to Blocking sequence.

**Applications.** [Protect a route](/docs/apps/protect) is the small object. [Status and false positives](/docs/apps/status) is how you read a block. [Immich](/docs/apps/immich) is a full baseline plus app exclusions.

The [reference](/docs/reference/) is generated from the CRD schemas, plus the score API, Helm values, and conditions. The commit those schemas come from is on [Versions](/docs/versions).
