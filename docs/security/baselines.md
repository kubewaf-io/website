---
title: Shared baselines
description: One RuleSet in a platform namespace, used by Protections through ReferenceGrant.
---

# Shared baselines

Keep the company rules in one namespace. Applications reference them. They do not copy SecLang.

`waf-system` holds the baseline SecRules, Exclusions, a CRS, and a RuleSet named `baseline`. The name, or the label `kubewaf.io/tier: baseline`, is what the score treats as a baseline. The points are added once even if several sets match.

Each consuming namespace needs its own ReferenceGrant in `waf-system`. `from.kind` is `Protection`. A SecPolicy needs a separate grant.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: ReferenceGrant
metadata:
  name: shop-baseline
  namespace: waf-system
spec:
  from:
    - group: waf.kubewaf.io
      kind: Protection
      namespace: shop
  to:
    - group: seclang.kubewaf.io
      kind: RuleSet
      name: baseline
```

The application Protection lists that RuleSet and, if it has local setup, a RuleSet in its own namespace:

```yaml
spec:
  ruleSetRefs:
    - group: seclang.kubewaf.io
      kind: RuleSet
      name: baseline
      namespace: waf-system
    - group: seclang.kubewaf.io
      kind: RuleSet
      name: shop
```

The local RuleSet does not need a grant. If it names a CRS, that CRS wins over the baseline CRS. See [CRS](/docs/concepts/crs).

A working minimal set, aimed at the quickstart route, is in [Use a shared baseline](/docs/apps/baseline). The longer Immich layout is in [Example: Immich](/docs/apps/immich).

## Grants for every tenant

Kyverno can generate one ReferenceGrant per namespace. One grant per namespace keeps `from.namespace` exact, and `synchronize: true` deletes it when the namespace goes away. `generateExisting` covers namespaces that already exist. The rule belongs on a ClusterPolicy you install. It is not in the kubeWAF chart.

Match the namespaces you actually use. The sample in the operator repository matches `projectcapsule.dev/tenant`. Copy that selector only if those labels exist. A generated grant that names a RuleSet which is not there yet is still valid. The Protection fails later with `NotFound` until the RuleSet exists.
