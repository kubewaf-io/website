---
title: Rules and RuleSets
description: How RuleSet references compose, and how ReferenceGrant allows another namespace to use them.
---

# Rules and RuleSets

A RuleSet is an ordered list of references in one namespace. It does not contain rule text.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
  namespace: waf-system
spec:
  ruleRefs:
    - group: seclang.kubewaf.io
      kind: SecRule
      selector:
        matchLabels:
          kubewaf.io/tier: baseline
    - group: seclang.kubewaf.io
      kind: CRS
      name: baseline-crs
```

Each entry sets `name` or `selector`, not both. A selector is evaluated only in the RuleSet's namespace and cannot set `namespace`. Selector matches are ordered by name. A name may set `namespace`. Empty means the referrer's namespace.

`kind` is `RuleSet`, `SecRule`, `SecAction`, `Include`, `CRS`, or `Exclusion`. A RuleSet may name another RuleSet. That hop is resolved on its own, so a frontend set can include a language set that includes a base set. Cycles, duplicate objects, and duplicate SecLang ids are errors.

## Another namespace

A cross-namespace name needs a `gateway.networking.k8s.io/v1` `ReferenceGrant` in the target namespace. The chart does not install that CRD. Envoy Gateway's chart does.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: ReferenceGrant
metadata:
  name: shop-baseline
  namespace: waf-system
spec:
  from:
    - group: waf.kubewaf.io
      kind: Protection
      namespace: shop
  to:
    - group: seclang.kubewaf.io
      kind: RuleSet
      name: baseline
```

`from.kind` is the kind that refers, `Protection` or `SecPolicy`. One grant does not cover both. The grant's `to` list is the RuleSet, not the SecRules inside it. The Protection does not need a grant for objects the RuleSet names in the RuleSet's own namespace.

Without a matching grant, admission of a Protection that already names the RuleSet fails with `RefNotPermitted`, and a stored Protection loses its EnvoyExtensionPolicy.

Deleting the grant does the same thing to a Protection that is already running. The operator removes `kubewaf-p-<name>`. The route then has no WAF at all, including rules that did not come from that RuleSet. A SQL injection that returned 403 starts returning 200. `status.score` is recomputed without the missing set and still shows a number. `POST /v1/score` returns `error` and no value. See [Troubleshooting](/docs/platform/troubleshooting).

`ReferenceGrant` is watched only when the cluster serves that API. If it does not, the reason is `ReferenceGrantUnavailable`.

## Order on a Protection

`ruleSetRefs` expand after the CRS include and after the built-in pseudo-header exclusion. Put shared exclusions in a RuleSet when they must run at that point. At most 16 `ruleSetRefs`.

A label `kubewaf.io/tier: baseline`, or the name `baseline`, marks the set for the score. The points are added once. See [Score](/docs/concepts/score).
