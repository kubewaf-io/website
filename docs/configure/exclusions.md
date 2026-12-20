---
title: Exclusions
description: Remove or retarget a CRS rule without turning the WAF off.
---

# Exclusions

An Exclusion removes CRS rules, or limits them to part of the request. A RuleSet or `WAFPolicy.spec.customRules` selects it. The operator rejects an Exclusion of `949110`, `959100`, `980000-980999`, or `901000-901999`. Those ranges are `exclusion.protectedRules`.

```yaml
apiVersion: waf.kubewaf.io/v1alpha1
kind: Exclusion
metadata:
  name: drop-xss-941110
  namespace: default
spec:
  reason: checkout encodes this parameter
  rules:
    ids: [941110]
  targets:
    - ARGS:q
```

`rules.ids` removes those rule ids. `rules.tags` removes rules with those tags. `OWASP_CRS` and `paranoia-level/*` cost more on the score than `attack-*`. A tag with no target, path, or method removes the rules everywhere that RuleSet applies.

`spec.targets` keeps the rule but not for those variables. `match.paths` and `match.methods` narrow it further. An exact path costs less than a regex. No match at all is the full removal.

To skip request body inspection on selected paths, use [`WAFPolicy.spec.requestBodyAccessExceptions`](/docs/configure/wafpolicy). That field reuses this match: at least one path or method, and each path sets exactly one of `exact`, `prefix`, or `regex`.

An unscoped exclusion of `941110` on the default WAFPolicy moves the score from 47 to 39. Read the finding on `status.findings` before you widen the match. See [Score](/docs/operate/score) and the [Exclusion reference](/docs/reference/generated/exclusion).
