---
title: RuleSets
description: Order CRS, exclusions, and custom rules, and share them across namespaces.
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

`kind` is `CRS`, `Exclusion`, `CrowdSecCollection`, `SecRule`, `SecAction`, `Include`, or `RuleSet`. `SecRule` and `SecAction` use group `seclang.kubewaf.io`. The others use `waf.kubewaf.io`. Set `name` or `selector`, not both. A selector stays in the RuleSet's namespace. A name in another namespace is allowed when that object's `spec.allowedNamespaces` permits the namespace making the reference.

A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline`, adds 15 to the WAFPolicy score once.

CRS setup comes from a `CRS` object on a RuleSet. A RuleSet in the WAFPolicy's namespace wins over one in another namespace. Two CRS objects at the same rank are a conflict and the WAFPolicy is not programmed.

Custom rules on the WAFPolicy (`spec.customRules`) are appended after RuleSets. See [Custom rules](/docs/configure/custom-rules).

## Sharing

`spec.allowedNamespaces` is on RuleSet, CRS, Include, Exclusion, and CrowdSecCollection. `from` is `Same` (the default), `All`, or `Selector`. `Same` allows only the object's own namespace. `All` allows every namespace. `Selector` matches labels on the referring namespace. `selector` is required when `from` is `Selector`. Omit `selector` when `from` is `Same` or `All`. The object's own namespace is always allowed. Omitting the field is the same as `Same`.

Each hop uses the target's own `allowedNamespaces`. A RuleSet that names an object in a third namespace needs that object's field to permit the RuleSet's namespace. Put a SecRule or SecAction in the RuleSet's namespace and share the RuleSet. A cross-namespace name of those kinds leaves the WAFPolicy in the cluster and sets `RulesResolved` to False with reason `RefNotPermitted`.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
  namespace: waf-system
spec:
  allowedNamespaces:
    from: Selector
    selector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: In
          values: [default]
  ruleRefs:
    - group: waf.kubewaf.io
      kind: CRS
      name: baseline-crs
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

On a multi-tenant cluster (for example Capsule), select a namespace label tenants cannot set themselves. `kubernetes.io/metadata.name` is set by the API server.

To allow namespaces `team-a` and `team-b`:

```yaml
spec:
  allowedNamespaces:
    from: Selector
    selector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: In
          values: [team-a, team-b]
```

`kubectl apply` stores the WAFPolicy, including when you apply it before the RuleSet or the namespace label exists. `RulesResolved` is then False with reason `RefNotPermitted`. The EnvoyExtensionPolicy is removed. The route is unprotected, including rules that did not come from that object. `status.score` can still show a number. Check `RulesResolved` before you trust it.

Fields are in the [RuleSet reference](/docs/reference/generated/ruleset).
