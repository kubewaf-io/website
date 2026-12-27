---
title: Custom rules
description: Add a SecRule next to CRS.
---

# Custom rules

`customRules` selects objects in the WAFPolicy's namespace. CRS stays. The extra rule is appended after the CRS include. Use a name or a label selector, not both.

<<< @/examples/apps/custom-rule.yaml

```bash
kubectl apply -f custom-rule.yaml
kubectl wait --for=condition=Ready wafp/app -n default --timeout 180s
```

`User-Agent: sqlmap/1.0` is 403 from rule 100001. A normal GET is 200, and CRS still blocks a SQL injection query string. A duplicate rule id sets `RulesResolved` to `DuplicateID`.

A rule every application should run belongs on a shared [RuleSet](/docs/configure/rulesets). Name the SecRule or SecAction from that RuleSet in the same namespace. A rule for one route goes in that WAFPolicy's `customRules`. `customRules` can also select a [CrowdSecCollection](/docs/configure/crowdsec) in this namespace. Rules in `customRules`, and rules in a RuleSet shared to another namespace, are limited to safe directives. A SecRule or SecAction cannot set `ctl:requestBodyAccess=Off` or `ctl:requestBodyLimit`. To skip body inspection on selected paths, use [`requestBodyAccessExceptions`](/docs/configure/wafpolicy) on the WAFPolicy. A SecRule, SecAction, Include, or Exclusion cannot set `SecAudit*`. Turn audit on with [`logging.audit`](/docs/configure/wafpolicy) on the WAFPolicy. An Include that points at a ConfigMap is checked before it is used.
