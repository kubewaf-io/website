---
title: Score
description: The 0 to 100 posture score and the grades.
---

# Score

`status.score` is the static posture of the object, from 0 to 100. It is not a count of blocked requests.

| Grade | Value |
| --- | --- |
| A | 90–100 |
| B | 75–89 |
| C | 60–74 |
| D | 40–59 |
| F | below 40 |

| Posture | Points |
| --- | --- |
| Paranoia 1 / 2 / 3 / 4 | +20 / +30 / +38 / +45 |
| Blocking / DetectionOnly | +15 / +3 |
| Full inspection / RequestOnly | +10 / +4 |
| Request body / response body | +8 / +7 |
| A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline` | +15 once |

An empty Protection is paranoia 1, Blocking, RequestOnly, and request body access: 47, grade D.

Findings subtract points for weakenings: a removed rule, a looser threshold, a paranoia drop against the CRS you overrode. The same rule id counts once. A critical rule at paranoia 1 costs 8 before scope. Targets, a path, or a method list reduce that. The gauge `kubewaf_protection_score` follows `status.score`. [POST /v1/score](/docs/reference/score-api) returns the same number and does not write status.
