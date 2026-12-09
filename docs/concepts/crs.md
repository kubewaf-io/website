---
title: CRS
description: Paranoia, thresholds, and the CRS setup object.
---

# CRS

A `CRS` object is the OWASP CRS 4.25 setup. It does not attach to a route by itself. A RuleSet names it, and a Protection names that RuleSet.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: CRS
metadata:
  name: baseline-crs
  namespace: waf-system
spec:
  paranoiaLevel: 1
  inboundAnomalyScoreThreshold: 5
```

With no CRS object, paranoia is 1 and the inbound threshold stays 5. Blocking denies when the inbound anomaly score reaches that threshold (rule `949110`).

Raise paranoia when you want more rules. Raise the threshold when a low paranoia level still blocks traffic you want. Stricter setup does not lower the posture score. A higher threshold, extra allowed methods, or a lower paranoia than the CRS you overrode does. The points are on [Score](/docs/concepts/score).

Every field is in the [CRS reference](/docs/reference/generated/crs).
