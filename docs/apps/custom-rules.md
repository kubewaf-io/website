---
title: Custom rules
description: Add a SecRule next to CRS.
---

# Custom rules

`customRules` selects objects in the Protection's namespace. CRS stays. The extra rule is appended after the CRS include. Use a name or a label selector, not both.

<<< @/examples/apps/custom-rule.yaml

```bash
kubectl apply -f custom-rule.yaml
kubectl wait --for=condition=Ready protection/app -n default --timeout 180s
```

`User-Agent: sqlmap/1.0` is 403 from rule 100001. A normal GET is 200, and CRS still blocks a SQL injection query string. A duplicate rule id sets `RulesResolved` to `DuplicateID`.

A rule every application should run belongs on the platform [RuleSet](/docs/security/baselines). Use a SecPolicy only when you need raw SecLang without the CRS include.
