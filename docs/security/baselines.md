---
title: Shared baselines
description: One RuleSet in a platform namespace, used by many Protections.
---

# Shared baselines

Put the CRS object and the RuleSet in a platform namespace. Protections in other namespaces name that RuleSet. Each of those namespaces needs a ReferenceGrant. `from.kind` is `Protection` or `SecPolicy`.

```yaml
apiVersion: gateway.networking.k8s.io/v1beta1
kind: ReferenceGrant
metadata:
  name: default-baseline
  namespace: waf-system
spec:
  from:
    - group: waf.kubewaf.io
      kind: Protection
      namespace: default
  to:
    - group: seclang.kubewaf.io
      kind: RuleSet
      name: baseline
```

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: Protection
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

Label the RuleSet `kubewaf.io/tier: baseline`, or name it `baseline`, for the +15 score. A RuleSet in the Protection's own namespace overrides this one. The runnable file is `examples/security/baseline.yaml`. A larger layout is [Immich](/docs/apps/immich).

Deleting the ReferenceGrant removes the EnvoyExtensionPolicy. The route is then unprotected, including for CRS rules that did not come from that RuleSet. `status.score` can still show a number. Check `RulesResolved` before you trust it.
