---
title: Rules and RuleSets
description: How a RuleSet orders CRS, exclusions, and custom rules.
---

# Rules and RuleSets

A RuleSet is an ordered list of references. The operator expands it after the built-in CRS include. Selector matches are ordered by name.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
  namespace: waf-system
  labels:
    kubewaf.io/tier: baseline
spec:
  ruleRefs:
    - kind: CRS
      name: baseline-crs
    - kind: Exclusion
      name: scanner-ua
```

`kind` is `CRS`, `Exclusion`, `SecRule`, `SecAction`, `Include`, or `RuleSet`. Set `name` or `selector`, not both. A selector stays in the RuleSet's namespace. A name may point at another namespace when a ReferenceGrant allows the Protection that uses the RuleSet.

A RuleSet named `baseline`, or labeled `kubewaf.io/tier=baseline`, adds 15 to the Protection score once.

CRS setup comes from a `CRS` object on a RuleSet. Same-namespace RuleSet wins, then a RuleSet in another namespace. Two CRS objects at the same rank are a conflict and the Protection is not programmed.

Custom rules on the Protection (`spec.customRules`) are appended after RuleSets. See [Custom rules](/docs/apps/custom-rules) and the [RuleSet reference](/docs/reference/generated/ruleset).
