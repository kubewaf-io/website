---
title: Score
description: The 0 to 100 posture score, grades, and what a finding means.
---

# Score

`status.score.value` is a static posture from 0 to 100. It is not a block rate. Runtime matches are not included.

```bash
kubectl get protection shop -n shop \
  -o jsonpath='{.status.score.value}{" "}{.status.score.grade}{"\n"}'
```

| Grade | Value |
| --- | --- |
| A | 90–100 |
| B | 75–89 |
| C | 60–74 |
| D | 40–59 |
| F | below 40 |

The best options sum to 100: paranoia 4, Blocking, Full inspection, both body accesses, and a baseline RuleSet.

| Posture | Points |
| --- | --- |
| Paranoia 1 / 2 / 3 / 4 | +20 / +30 / +38 / +45 |
| Blocking | +15 |
| DetectionOnly | +3 |
| Full inspection | +10 |
| RequestOnly | +4 |
| Request body access | +8 |
| Response body access | +7 |
| A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline` | +15 once |

An empty Protection is paranoia 1, Blocking, RequestOnly, and request body access: 47, grade D. Response body access is off by default, so it adds nothing until you set it.

`status.findings[].points` is added into the value. Positive points are posture. Negative points are weakenings: a removed rule, a looser threshold, a paranoia decrease against an overridden CRS. The published value is clamped to 0–100. The findings keep the unclamped points.

A finding reason is a sentence, not an enum. `ruleId` is set when the finding is about one CRS rule. Reasons you will see:

- `paranoia N`, `Blocking`, `DetectionOnly`, `Full inspection`, `RequestOnly inspection`
- `request body access`, `response body access`, `baseline RuleSet applied`
- `CRSOverridden <namespace/name> by <winner>` with 0 points
- `CRS paranoia decreased versus <namespace/name>` with −2
- `exclusion <namespace/name> removes <id> (PL<n> <severity>): <formula>`
- CRS tuning lines such as `inbound anomaly threshold 20` or `allowed method TRACE`

Removing a rule costs more at a lower paranoia level. The base is the CRS severity of that id. `OWASP_CRS` and `paranoia-level/*` cost 12. Any other tag, including `attack-*`, costs 8. An id that is not in CRS 4.25 costs 3. The same id is counted once.

| Paranoia | CRITICAL | ERROR | WARNING | NOTICE |
| --- | --- | --- | --- | --- |
| 1 | 8 | 7 | 5 | 4 |
| 2 | 6 | 5 | 4 | 3 |
| 3 | 4 | 3 | 3 | 2 |
| 4 | 2 | 2 | 1 | 1 |

The charge is `base × scope factors`, rounded half-up, minimum 1. Targets ×0.4. An exact path ×0.5, a prefix ×0.6, a regex ×0.75. Methods ×0.8. Several paths use the loosest one. No targets, path, or methods is ×1.

Looser CRS setup also costs points. Stricter setup does not. The table is in [Tune CRS](/docs/security/crs-tuning).

The operator exports `kubewaf_protection_score{namespace,protection}` from the reconciler. `POST /v1/score` returns the same computation and does not touch the gauge. See [Score API](/docs/reference/score-api).
