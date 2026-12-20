---
title: Score
description: The 0 to 100 quality score, and how to read a false positive.
---

# Score

`status.score` is the static quality score, from 0 to 100. It is not a count of blocked requests.

| Grade | Value |
| --- | --- |
| A | 90–100 |
| B | 75–89 |
| C | 60–74 |
| D | 40–59 |
| F | below 40 |

| Quality | Points |
| --- | --- |
| Paranoia 1 / 2 / 3 / 4 | +20 / +30 / +38 / +45 |
| Blocking / DetectionOnly | +15 / +3 |
| Full inspection / RequestOnly | +10 / +4 |
| Request body / response body | +8 / +7 |
| A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline` | +15 once |

An empty WAFPolicy is paranoia 1, Blocking, RequestOnly, and request body access: 47, grade D.

Findings subtract points for weakenings: a removed rule, a looser threshold, a paranoia drop against the CRS you overrode. The same rule id counts once. A critical rule at paranoia 1 costs 8 before scope. Targets, a path, or a method list reduce that. A [`requestBodyAccessExceptions`](/docs/configure/wafpolicy) entry deducts from the request-body weight of 8 with the same path and method factors as an exclusion. An exact path and a method deduct 3. The entries together deduct at most 8. When `requestBodyAccess` is false, the list is not scored. The gauge `kubewaf_wafpolicy_score` follows `status.score`. [POST /v1/score](/docs/reference/score-api) returns the same number and does not write status.

## Status

```bash
kubectl describe wafp checkout -n shop
```

`Ready` is False until `RulesResolved`, `Accepted`, `EngineReady`, and `Programmed` are True. The reason on the False condition is the thing to fix. The list is in [Conditions](/docs/reference/conditions).

`status.findings` sits beside `status.score`. It lists what lowered the score. An exclusion finding names the rule id and the points. A request body access exception finding names the list index and the points. Narrow the exclusion if the cost is the whole tag. See [Exclusions](/docs/configure/exclusions).

A blocked request is in the Envoy log, not on the WAFPolicy. Rule `942100` is a SQL injection match. Rule `949110` is the anomaly score reaching the threshold. How to read that line is in [Observability](/docs/operate/observability).

Switch to `DetectionOnly` while you confirm the match, then return to `Blocking`. See [Rollout](/docs/operate/rollout).
