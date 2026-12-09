---
title: Kyverno policies
description: The score policies shipped as samples, and what they do not cover.
---

# Kyverno policies

kubeWAF does not install Kyverno and does not ship a cluster policy CRD. The samples live in the operator repository at `config/samples/kyverno/` and are copied here so the documentation applies the same bytes.

| File | Effect |
| --- | --- |
| [kyverno-enforce.yaml](/docs/security/minimum-score) | Deny a Protection whose admission score is below 60, or whose score call returned `error` |
| [kyverno-audit.yaml](/docs/security/minimum-score) | Report a stored Protection whose `status.score.value` is below 60 |

Enforce uses `POST /v1/score`. Audit reads status. Both are printed on [Minimum score](/docs/security/minimum-score).

Other policies you may write, which the operator does not ship as chart templates:

- `mode: Blocking` for tenant namespaces. An omitted mode is already Blocking, so the check is `spec.mode || 'Blocking'`.
- A paranoia floor on `CRS` objects in tenant namespaces. Paranoia is not a field on Protection.
- Exclusion rules: a path on whole-rule removals, forbidden ids, an approval label, an expiry. The operator does not interpret `security.kubewaf.io/approved`. That label is only meaningful to your policy.
- A generate rule that creates a ReferenceGrant per tenant namespace. See [Shared baselines](/docs/security/baselines).

Match `waf.kubewaf.io/v1alpha1/Protection`, `seclang.kubewaf.io/v1alpha1/CRS`, and `seclang.kubewaf.io/v1alpha1/Exclusion`. There is no `ClusterProtectionPolicy` to match.
