---
title: "Example: Immich"
description: A platform baseline and Immich exclusions in the app namespace.
---

# Example: Immich

Immich clients send thumbnail cache keys, Range headers, and an OAuth callback. The platform baseline stays strict. The app namespace adds only the exclusions for those requests.

| Namespace | Objects |
| --- | --- |
| `waf-system` | Scanner rules, a Session-A exclusion, `baseline-crs` at paranoia 2, RuleSet `baseline`, a ReferenceGrant |
| `buttah-cloud-prod` | `immich-crs` at paranoia 4, the app exclusions, RuleSet `immich`, Protection `immich` |

The Protection names both RuleSets. `immich-crs` wins because its RuleSet is in the Protection's namespace. The parent Gateway of HTTPRoute `immich` must be in `buttah-cloud-prod` too. This file does not create that route.

<<< @/examples/immich/immich.yaml

```bash
kubectl apply -f immich.yaml
kubectl get protection immich -n buttah-cloud-prod
```

Rules resolve without the route. `Ready` stays False until HTTPRoute `immich` and a Composer-backed Gateway exist. With those rules and no route, the score is 79, grade B: posture 100 minus 21 for the exclusions.
