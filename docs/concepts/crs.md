---
title: CRS
description: The CRS object, paranoia, and which setup wins when several are in scope.
---

# CRS

A `CRS` object is CRS 4.25 setup. Each field you set becomes a `setvar` on one phase-1 `SecAction` (id 900991), after `Include @crs-setup.conf` and before `Include @owasp_crs`. An unset field keeps the CRS default and is not emitted.

```yaml
apiVersion: seclang.kubewaf.io/v1alpha1
kind: CRS
metadata:
  name: baseline-crs
  namespace: waf-system
spec:
  paranoia: 2
```

`paranoia` is `tx.blocking_paranoia_level`, from 1 to 4, default 1. `detectionParanoia` is `tx.detection_paranoia_level`. When it is higher than `paranoia`, the extra rules run and do not add to the anomaly score. It must be greater than or equal to `paranoia`. There is no `executingParanoia` field. `tx.executing_paranoia_level` is not a CRS 4.25 variable.

A Protection does not inline this object. A RuleSet names it, and the Protection names the RuleSet. With no CRS object in scope, the compiler emits paranoia 1 and leaves the other variables at the CRS defaults.

## Which CRS wins

When several CRS objects are reached, one replaces the others entirely. Fields are not merged.

Precedence, highest first:

1. A CRS reached through a RuleSet in the Protection's namespace.
2. A CRS reached through a RuleSet in another namespace.

The RuleSet's namespace decides the level, not the namespace of the CRS object. Two CRS objects at the winning level are a conflict. Admission rejects the Protection. The error path is reported as `spec.crs`, which is not a field on the object. The message lists the tied `namespace/name` pairs.

An overridden CRS is a finding whose reason starts with `CRSOverridden`. The points are 0 unless the winner's paranoia is lower than the overridden object's paranoia. That case is −2 per overridden object. `RulesResolved` says which source won, for example `app/immich-crs overrode waf-system/baseline-crs`.

The full field list, the tx variable each one sets, and the CRS default are in the [CRS reference](/docs/reference/generated/crs) and in [Tune CRS](/docs/security/crs-tuning).
