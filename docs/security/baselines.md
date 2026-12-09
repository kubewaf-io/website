---
title: Shared baselines
description: One RuleSet in a platform namespace, used by many WAFPolicies.
---

# Shared baselines

Put the CRS object and the RuleSet in a platform namespace. A WAFPolicy in another namespace selects that RuleSet through `ruleSetRefs`. That namespace needs a ReferenceGrant whose `from.kind` is `WAFPolicy` or `SecLangPolicy`.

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
    - group: seclang.kubewaf.io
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
    - name: baseline
      namespace: waf-system
```

Label the RuleSet `kubewaf.io/tier: baseline`, or name it `baseline`, for the +15 score. A RuleSet in the WAFPolicy's own namespace overrides this one. The runnable file is `examples/security/baseline.yaml`. A larger layout is [Immich](/docs/apps/immich).

Deleting the ReferenceGrant removes the EnvoyExtensionPolicy. The route is then unprotected, including for CRS rules that did not come from that RuleSet. `status.score` can still show a number. Check `RulesResolved` before you trust it.
