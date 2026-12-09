---
title: Reference
description: CRD fields generated from the schemas, plus the score API, Helm values, and conditions.
---

# Reference

The CRD pages are generated from the OpenAPI schemas vendored in `schema/crds/`. Those files are the chart CRDs from kubeWAF commit `131bdff44593`. Regenerate after you replace them:

```bash
make reference
```

`make check` fails if the pages drift. Do not edit `docs/reference/generated/` by hand.

| Page | What it covers |
| --- | --- |
| [Protection](/docs/reference/generated/protection) | Attachment, score, findings |
| [RuleSet](/docs/reference/generated/ruleset) | `ruleRefs` |
| [CRS](/docs/reference/generated/crs) | CRS 4.25 setup fields |
| [Exclusion](/docs/reference/generated/exclusion) | Removals and retargets |
| [SecRule](/docs/reference/generated/secrule) | One rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | Unconditional action |
| [Include](/docs/reference/generated/include) | Virtual path or ConfigMap |
| [SecPolicy](/docs/reference/generated/secpolicy) | Lower-level attachment |
| [Score API](/docs/reference/score-api) | `POST /v1/score` |
| [Helm values](/docs/reference/helm) | Chart values |
| [Kyverno policies](/docs/reference/kyverno) | Samples the operator ships |
| [Labels](/docs/reference/labels) | Labels the operator reads or writes |
| [Metrics](/docs/reference/metrics) | What port 8080 exports |
| [Conditions](/docs/reference/conditions) | Status conditions and reasons |

Printer columns, enums, defaults, patterns, and CEL validation messages are on the generated pages. Narrative for the same objects is under [Concepts](/docs/concepts/protection).
