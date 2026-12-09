---
title: Custom rules
description: Add a SecRule to a Protection without leaving CRS.
---

# Custom rules

`customRules` selects objects in the Protection's namespace. CRS stays. The custom rule is appended after the CRS include.

<<< @/examples/apps/custom-rule.yaml

```bash
kubectl apply -f custom-rule.yaml
kubectl wait --for=condition=Ready protection/app -n default --timeout 180s
```

`User-Agent: sqlmap/1.0` is 403 from this rule, id 100001, including paths CRS would have allowed. A normal GET is still 200, and CRS still blocks the SQL injection query string from the getting started page.

`kind` in the selector is `SecRule`, `SecAction`, `Include`, or `Exclusion`. Use a name or a label selector, not both. Ids you choose must not collide with another rule in the same bundle. A duplicate id sets `RulesResolved` to `DuplicateID`.

For a rule you want every application to run, put it in the platform RuleSet instead. See [Shared baselines](/docs/security/baselines).

`SecPolicy` is the escape hatch when you need `postDirectives` or a data file. Protection cannot express those. Most routes should stay on Protection so the CRS include cannot be forgotten.
