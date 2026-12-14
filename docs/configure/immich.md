---
title: "Example: Immich"
description: A shared baseline and Immich exclusions in the app namespace.
---

# Example: Immich

Immich clients send thumbnail cache keys, Range headers, and an OAuth callback. The shared baseline stays strict. The app namespace adds only the exclusions for those requests.

| Namespace | Objects |
| --- | --- |
| `waf-system` | Scanner rules, a Session-A exclusion, `immich-shared-crs` at paranoia 2, RuleSet `immich-shared` with `allowedNamespaces` selecting `immich` |
| `immich` | `immich-crs` at paranoia 4, the app exclusions, RuleSet `immich`, WAFPolicy `immich` |

The WAFPolicy selects both RuleSets. `immich-crs` wins because its RuleSet is in the WAFPolicy's namespace. The parent Gateway of HTTPRoute `immich` must be in the `immich` namespace too. This file does not create that route.

<<< @/examples/immich/immich.yaml

```bash
kubectl apply -f immich.yaml
kubectl get wafp immich -n immich
```

Rules resolve without the route. `Ready` stays False until HTTPRoute `immich` and a Composer-backed Gateway exist. With those rules and no route, the score is 79, grade B: quality score 100 minus 21 for the exclusions.
