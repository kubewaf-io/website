---
title: Status and false positives
description: Read score and findings, then exclude the variable that matched.
---

# Status and false positives

```bash
kubectl get protection crs -n default -o yaml
```

Use three parts of the status.

`conditions` tells you whether the policy is on the proxy. `Ready` is the summary. The other four are in [Conditions](/docs/reference/conditions).

`score` and `findings` tell you what the spec is worth. A finding with negative points names the exclusion or the CRS setting that caused it, and the formula. `ruleId` is set for a single CRS id.

`envoyExtensionPolicyName` and `secLangHash` tell you what was compiled. `status.crsVersion` and `status.engineImage` are on the CRD and are not set by this controller. The running rule set shows up in the Envoy log as `OWASP_CRS/4.25.0`.

## A rule that should not match

Find the id in the Envoy log if Debug is on, or from a known false positive. Exclude one variable, not the rule, when the rest of the rule is still useful.

<<< @/examples/apps/false-positive.yaml

```bash
kubectl apply -f false-positive.yaml
```

The finding for 942340 uses the target factor 0.4, so the cost is lower than deleting the rule. `status.score.value` drops by that amount on the next reconcile. You do not restart Envoy. The hash on the policy changes and Envoy Gateway updates the filter.

If the exclusion is only valid for a week, set `expiresAt`. After that time the controller drops it from the bundle and sets `Expired` on the Exclusion.

Ids you cannot remove, and the difference between a tag and an id, are in [Exclusions](/docs/concepts/exclusions).
