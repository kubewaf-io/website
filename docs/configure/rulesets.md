---
title: RuleSets
description: Order CRS, exclusions, and custom rules, and share them with ReferenceGrant.
---

# RuleSets

A RuleSet is an ordered list of references. The operator expands it after the built-in CRS include. Selector matches are ordered by name.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
  namespace: waf-system
  labels:
    kubewaf.io/tier: baseline
spec:
  ruleRefs:
    - group: waf.kubewaf.io
      kind: CRS
      name: baseline-crs
    - group: waf.kubewaf.io
      kind: Exclusion
      name: scanner-ua
```

`kind` is `CRS`, `Exclusion`, `SecRule`, `SecAction`, `Include`, or `RuleSet`. `SecRule` and `SecAction` use group `seclang.kubewaf.io`. The others use `waf.kubewaf.io`. Set `name` or `selector`, not both. A selector stays in the RuleSet's namespace. A name may point at another namespace when a ReferenceGrant allows the WAFPolicy that uses the RuleSet.

A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline`, adds 15 to the WAFPolicy score once.

CRS setup comes from a `CRS` object on a RuleSet. A RuleSet in the WAFPolicy's namespace wins over one in another namespace. Two CRS objects at the same rank are a conflict and the WAFPolicy is not programmed.

Custom rules on the WAFPolicy (`spec.customRules`) are appended after RuleSets. See [Custom rules](/docs/configure/custom-rules).

## Sharing

Put the CRS object and the RuleSet in one namespace. A WAFPolicy in another namespace selects that RuleSet through `ruleSetRefs`. The RuleSet's namespace needs a ReferenceGrant whose `from.kind` is `WAFPolicy`.

```yaml
apiVersion: gateway.networking.k8s.io/v1beta1
kind: ReferenceGrant
metadata:
  name: default-baseline
  namespace: waf-system
spec:
  from:
    - group: waf.kubewaf.io
      kind: WAFPolicy
      namespace: default
  to:
    - group: waf.kubewaf.io
      kind: RuleSet
      name: baseline
```

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: app
  namespace: default
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: backend
  ruleSetRefs:
    - group: waf.kubewaf.io
      kind: RuleSet
      name: baseline
      namespace: waf-system
```

A RuleSet in the WAFPolicy's own namespace overrides the shared one. A larger layout is [Immich](/docs/configure/immich).

A RuleSet shared to another namespace is limited to the same safe directives as `customRules`.

Deleting the ReferenceGrant removes the EnvoyExtensionPolicy. The route is then unprotected, including for CRS rules that did not come from that RuleSet. `status.score` can still show a number. Check `RulesResolved` before you trust it.

Fields are in the [RuleSet reference](/docs/reference/generated/ruleset).
