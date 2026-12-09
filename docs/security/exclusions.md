---
title: Exclusions and cost
description: How a narrow exclusion costs less than a global one, and what Kyverno can refuse.
---

# Exclusions and cost

An exclusion's score is the CRS base for that id or tag, times how wide it is. Narrow it before you accept the cost.

An unscoped removal of rule 941110 (paranoia-level 1, critical) costs the full base, 8. On a default Protection the score moves from 47 to 39, and the finding is `exclusion <namespace>/drop-xss-941110 removes 941110 (PL1 critical): 8 = 8`. The same id, limited to one argument, one exact path, and a method list, is `8 × 0.4 × 0.5 × 0.8 = 1` after half-up rounding. The finding prints the formula.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: Exclusion
metadata:
  name: search-query
  namespace: shop
spec:
  reason: The search box sends characters CRS treats as XSS
  rules:
    ids: [941110]
  match:
    paths:
      - exact: /api/search
    methods: [GET]
  targets:
    - ARGS:q
```

Prefer a target update over deleting the rule. Prefer one id over a tag. `OWASP_CRS` costs 12 before the scope factors. `attack-sqli` costs 8. Expired exclusions cost nothing.

The compiler refuses `949110`, `959100`, `980000-980999`, and `901000-901999` unless you change `exclusion.protectedRules`. `949110` is the inbound blocking evaluation. `980100` is the block log.

Admission still stores an Exclusion of `949110`. There is no webhook for that kind. Status becomes `Ready=False` / `Invalid` and `Expired=False` / `Invalid`. A Protection that selects it goes `Programmed=False` / `ParseError` and keeps the previous EnvoyExtensionPolicy, so existing traffic stays filtered. The score still charges the removal. On a default Protection the finding is `exclusion default/block-eval removes 949110: 3 = 3` and the value moves from 47 to 44. The id is not in the CRS table, so it is priced as an unknown rule.

## Company rules

kubeWAF does not ship an admission policy for exclusions. Kyverno can require a path on a whole-rule removal, forbid ids, require `security.kubewaf.io/approved=true` for low paranoia rules, reject a path of `/` or `.*`, require `expiresAt`, and cap the count per namespace. Those rules are examples. The operator does not read the `security.kubewaf.io/approved` label. A sample shape is in the operator file `docs/exclusions.md`. Adjust the time functions to the Kyverno version you run. The expiry expression in that file is the shape, not a guarantee for every Kyverno release.

The chart does not install any of this.
