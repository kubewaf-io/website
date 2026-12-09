---
title: CRS
description: Paranoia, thresholds, and the CRS setup object.
---

# CRS

Every WAFPolicy includes the embedded OWASP CRS 4.25. With no CRS object, paranoia is 1 and the inbound threshold stays 5. To change that, `ruleSetRefs` names a RuleSet, and the RuleSet names a CRS object.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: CRS
metadata:
  name: baseline-crs
  namespace: shop
spec:
  paranoia: 2
  inboundAnomalyThreshold: 5
---
apiVersion: waf.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
  namespace: shop
spec:
  ruleRefs:
    - group: waf.kubewaf.io
      kind: CRS
      name: baseline-crs
---
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: checkout
  namespace: shop
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: checkout
  ruleSetRefs:
    - group: waf.kubewaf.io
      kind: RuleSet
      name: baseline
```

Blocking denies when the inbound anomaly score reaches the threshold (rule `949110`). A RuleSet in the WAFPolicy's namespace wins over one in another namespace. Two CRS objects at the same rank are a conflict. `CRSOverridden` is a finding on `status.findings`, beside `status.score`.

Raise paranoia when you want more rules. Raise the threshold when a low paranoia level still blocks traffic you want. Stricter setup does not lower the posture score. A higher threshold, extra allowed methods, or a lower paranoia than the CRS you overrode does. The points are on [Score](/docs/operate/score).

Every field is in the [CRS reference](/docs/reference/generated/crs).
