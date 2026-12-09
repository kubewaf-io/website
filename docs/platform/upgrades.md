---
title: Upgrades
description: How to upgrade the chart, and the hard break from 0.1.x.
---

# Upgrades

Helm does not upgrade CRDs on `helm upgrade`. Apply them first, from the same commit you are about to run:

```bash
kubectl apply --server-side --force-conflicts -f charts/kubewaf/crds/
helm upgrade kubewaf charts/kubewaf -n kubewaf-system \
  --set image.repository=ghcr.io/kubewaf-io/kubewaf \
  --set image.tag=sha-131bdff44593 \
  --set image.pullPolicy=IfNotPresent
```

That CRD apply was run against a cluster that already had the previous preview CRDs. When chart `0.0.0-131bdff44593` is published, the same step is:

```bash
helm show crds oci://ghcr.io/kubewaf-io/charts/kubewaf --version 0.0.0-131bdff44593 \
  | kubectl apply --server-side --force-conflicts -f -
```

That tag was not in the registry on 9 December 2026. `0.2.0-alpha.1` was not either.

Apply the new CRDs before the new operator starts. There is no conversion webhook.

## Inline `spec.crs` disappeared

Commit `c67eb42`, which is in this head, removed `Protection.spec.crs` and `Protection.spec.postDirectives`. CRS setup is a `CRS` object named by a RuleSet. Precedence is a RuleSet in the Protection's namespace, then a RuleSet in another namespace. There is no inline level.

A server-side apply of the new CRD drops `spec.crs` from objects that already had it. Kubernetes does not warn. A Protection that was paranoia 3 through that field comes back as paranoia 1, which is the default when no `CRS` object is selected. A later apply that still sends `spec.crs` fails with `unknown field "spec.crs"`.

Before you upgrade, copy any `spec.crs` into a `CRS` object and name it from a RuleSet in the same namespace. `postDirectives` move to a `SecPolicy`. The webhook still reports a CRS tie at field path `spec.crs`, which is not a field anymore. The message lists the tied objects.

## From 0.1.x

`v1alpha1` does not serve `v1beta1`. This is a re-author, not a rolling upgrade.

`secrules.seclang.kubewaf.io` and `secactions.seclang.kubewaf.io` cannot serve v1beta1 and v1alpha1 together.

1. Save `kubectl get secrules,secactions -A -o yaml`. On v1beta1 the rendered text is `status.secRuleString`.
2. `helm uninstall` the 0.1.x release.
3. Delete CRDs `secrules`, `secactions`, `phraselists`, `iplists`, `secruleidpools` (`seclang.kubewaf.io`) and `rulesets`, `wafs` (`waf.kubewaf.io`).
4. Delete objects of those kinds. They are not converted.
5. Install this chart and write the objects again as v1alpha1.

These kinds are gone: `PhraseList`, `IPList`, `SecRuleIDPool`, `WAF`, `ClusterProtectionPolicy`, `ClusterRuleSet`. The Wasm filter, ECDS, and the extension-server ports 18001, 18002, and 5005 are gone. The current kinds are `SecRule`, `SecAction`, `Include`, `RuleSet`, `CRS`, `Exclusion`, `SecPolicy`, and `Protection`.

Shared rules that used to be a cluster object are a namespaced RuleSet plus a ReferenceGrant. A tenant floor is a Kyverno ClusterPolicy.
