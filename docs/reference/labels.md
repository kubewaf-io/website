---
title: Labels
description: Labels and annotations kubeWAF reads or writes.
---

# Labels

## Read by the operator

| Label | Where | Effect |
| --- | --- | --- |
| `kubewaf.io/tier: baseline` | RuleSet | +15 on the WAFPolicy score, once, together with a RuleSet literally named `baseline` |

No other label changes compilation. Selectors in `ruleRefs` and `customRules` are ordinary Kubernetes label selectors. `app.kubernetes.io/name: immich` in the Immich example is only a selector the RuleSet uses. The operator does not special-case it.

`security.kubewaf.io/approved` is not read by the operator. A Kyverno policy can use it. kubeWAF will not.

## Written by the operator

EnvoyExtensionPolicy objects:

| Key | Value |
| --- | --- |
| `app.kubernetes.io/managed-by` | `kubewaf` |
| `seclang.kubewaf.io/policy` | Bundle name: `p-<name>` for a WAFPolicy, or the SecLangPolicy name |

ConfigMap `kubewaf-seclang` in the proxy namespace, only when a policy has data files:

| Key | Value |
| --- | --- |
| `app.kubernetes.io/managed-by` | `kubewaf` |
| annotation `seclang.kubewaf.io/key-owners` | Which policy owns which key |

## Written by the chart

Operator pods and Services use the standard Helm labels:

| Key | Value |
| --- | --- |
| `app.kubernetes.io/name` | `kubewaf`, or `nameOverride` |
| `app.kubernetes.io/instance` | Release name |
| `app.kubernetes.io/managed-by` | `Helm` |
| `helm.sh/chart` | `kubewaf-<chart version>` |

The pod's `managed-by` value is `Helm`. The extension policy's is `kubewaf`. Do not mix the selectors.

Finalizers, not labels: `waf.kubewaf.io/wafpolicy` on WAFPolicy, `seclang.kubewaf.io/policy` on SecLangPolicy. Delete the objects before you delete the CRDs. See [Upgrades](/docs/install/upgrades).
