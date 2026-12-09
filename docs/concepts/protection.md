---
title: Protection
description: Attach CRS to one Gateway or one HTTPRoute.
---

# Protection

A Protection names a Gateway or an HTTPRoute in its own namespace. One HTTPRoute parent, in that namespace. A route Protection replaces a Gateway Protection for that route.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: Protection
metadata:
  name: checkout
  namespace: shop
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: checkout
  mode: Blocking
  ruleSetRefs:
    - name: baseline
```

`mode` is `Blocking` (default) or `DetectionOnly`. `inspection` is `RequestOnly` (default) or `Full`. `moduleName` defaults to `composer` and must match the EnvoyProxy.

`ruleSetRefs` selects RuleSets by name or label, up to 16. A name in another namespace needs a ReferenceGrant. Deleting that grant removes the EnvoyExtensionPolicy. The route then has no WAF at all, including rules that did not come from that RuleSet.

```bash
kubectl get protection checkout -n shop
kubectl describe protection checkout -n shop
```

`Ready` is True only when rules resolved, the target is accepted, the engine is ready, and the policy is programmed. Reasons are in [Conditions](/docs/reference/conditions). Fields are in the [reference](/docs/reference/generated/protection).
