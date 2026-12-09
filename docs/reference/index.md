---
title: Reference
description: CRD fields generated from the schemas, plus the score API, Helm values, and conditions.
---

# Reference

Each CRD page is a collapsible field tree generated from the OpenAPI schemas in `schema/crds/`, taken from kubeWAF commit `131bdff44593`. Regenerate after you replace them:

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

A field path is an anchor, for example [`#spec.ruleSetRefs`](/docs/reference/generated/protection#spec.ruleSetRefs). The page opens the parents of that field. Narrative for the same objects is under [Concepts](/docs/concepts/protection).
