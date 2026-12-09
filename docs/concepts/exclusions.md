---
title: Exclusions
description: Remove or retarget a CRS rule without writing SecLang.
---

# Exclusions

An Exclusion removes CRS rules or drops one variable from them. Teams that should not write `SecRule` objects can still be granted `exclusions`.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: Exclusion
metadata:
  name: session-a
  namespace: shop
spec:
  reason: Envoy Gateway Session-A cookie matches CRS 942340
  rules:
    ids:
      - 942340
  targets:
    - REQUEST_COOKIES:Session-A
```

`reason` is required. `rules` is `ids` or `tags`, not both. `targets` are `collection:key` values such as `ARGS:q`. An empty target list removes the whole rule. A bare collection such as `ARGS` is rejected.

`match` limits the exclusion to paths and methods. Each path sets one of `exact`, `prefix`, or `regex`. A prefix matches that path and its children: `/api` matches `/api` and `/api/v2`, and does not match `/apiv2`. A prefix that already ends in `/` matches only under that directory. `/` matches every path. Empty `match` means every request.

Without `match`, the compiler emits `SecRuleUpdateTargetById`, `SecRuleUpdateTargetByTag`, `SecRuleRemoveById`, or `SecRuleRemoveByTag` after the CRS include. With `match`, it emits one phase-1 `SecRule` before the include, using the matching `ctl:` action, so the exclusion also covers phase-1 CRS rules. The generated id is `989000` plus a hash of namespace and name, in a span of 10000. `status.ruleID` reports it.

`expiresAt` drops the exclusion from the bundle after that time. Condition `Expired` becomes True. Expired exclusions are not scored.

These ids cannot be removed, unless you change the operator flag: `949110`, `959100`, `980000-980999`, and `901000-901999`. The chart value is `exclusion.protectedRules`.

A RuleSet can name an Exclusion. A Protection can also select one in its own namespace with `customRules`. Sharing the RuleSet needs a ReferenceGrant. The Exclusion object itself is not what the grant names.

The score cost depends on the rule and on how narrow the match is. See [Exclusions and cost](/docs/security/exclusions).
