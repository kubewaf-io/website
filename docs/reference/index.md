---
title: CRDs
description: Field trees for the kubeWAF APIs.
---

# CRDs

Each page is the field tree for one kind. A field path is an anchor, for example [`#spec.ruleSetRefs`](/docs/reference/generated/wafpolicy#spec.ruleSetRefs).

| Page | What it covers |
| --- | --- |
| [WAFPolicy](/docs/reference/generated/wafpolicy) | Attachment, body access, logging, metrics, and status |
| [RuleSet](/docs/reference/generated/ruleset) | `ruleRefs` |
| [CrowdSecCollection](/docs/reference/generated/crowdseccollection) | Hub collection compiled to SecLang |
| [CRS](/docs/reference/generated/crs) | CRS 4.25 setup |
| [Exclusion](/docs/reference/generated/exclusion) | Removals and retargets |
| [SecRule](/docs/reference/generated/secrule) | One rule or a chain |
| [SecAction](/docs/reference/generated/secaction) | Unconditional action |
| [Include](/docs/reference/generated/include) | Virtual path or ConfigMap |

How to attach a WAFPolicy is on [WAFPolicy](/docs/configure/wafpolicy). Conditions, labels, metrics, and the score API are the other reference pages.
