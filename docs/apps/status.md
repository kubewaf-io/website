---
title: Status and false positives
description: Read Ready, the score, and a blocked request.
---

# Status and false positives

```bash
kubectl describe protection checkout -n shop
```

`Ready` is False until `RulesResolved`, `Accepted`, `EngineReady`, and `Programmed` are True. The reason on the False condition is the thing to fix. The list is in [Conditions](/docs/reference/conditions).

`status.score` is the posture, not the block you just saw. `status.findings` lists what lowered it. An exclusion finding names the rule id and the points. Narrow the exclusion if the cost is the whole tag. See [Exclusions](/docs/security/exclusions).

A blocked request is in the Envoy log, not on the Protection. Rule `942100` is a SQL injection match. Rule `949110` is the anomaly score reaching the threshold. How to read that line is in [Observability](/docs/platform/observability).

Switch to `DetectionOnly` while you confirm the match, then return to `Blocking`. See [Roll out blocking](/docs/security/rollout).
