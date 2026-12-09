---
title: Reference
description: CRD fields, Helm values, and the score API.
---

# Reference

Field pages are generated from the CRD schemas. Regenerate them with `make reference` after you replace `schema/crds/`. Do not edit `docs/reference/generated/` by hand.

| Page | What it covers |
| --- | --- |
| [WAFPolicy](/docs/reference/generated/wafpolicy) | Attachment and status |
| [RuleSet](/docs/reference/generated/ruleset) | `ruleRefs` |
| [CRS](/docs/reference/generated/crs) | CRS 4.25 setup |
| [Exclusion](/docs/reference/generated/exclusion) | Removals and retargets |
| [SecRule](/docs/reference/generated/secrule) | One rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | Unconditional action |
| [Include](/docs/reference/generated/include) | Virtual path or ConfigMap |
| [SecLangPolicy](/docs/reference/generated/seclangpolicy) | Raw SecLang attachment |
| [Score API](/docs/reference/score-api) | `POST /v1/score` |
| [Helm values](/docs/reference/helm) | Chart values |
| [Labels](/docs/reference/labels) | Labels the operator reads or writes |
| [Metrics](/docs/reference/metrics) | Port 8080 |
| [Conditions](/docs/reference/conditions) | Status conditions |

A field path is an anchor, for example [`#spec.ruleSetRefs`](/docs/reference/generated/wafpolicy#spec.ruleSetRefs). How to use the objects is under [Concepts](/docs/concepts/wafpolicy).
