---
title: "Example: Immich"
description: A platform baseline in waf-system and Immich exclusions in buttah-cloud-prod.
outline: [2, 3]
---

# Example: Immich

[Immich](https://github.com/immich-app/immich) is a photo application. Its clients send thumbnail cache keys, Range headers for video, and an OAuth callback. Those are normal for the app and noisy for CRS. The platform baseline stays strict. The app namespace adds only the exclusions it can justify.

The layout:

| Namespace | Objects |
| --- | --- |
| `waf-system` | Scanner and PHP-probe SecRules, a Session-A exclusion, `baseline-crs` at paranoia 2, RuleSet `baseline`, ReferenceGrant for `buttah-cloud-prod` |
| `buttah-cloud-prod` | `immich-crs` at paranoia 4, exclusions for the thumbnail key, Range, PL4 character rules, and the OAuth callback, RuleSet `immich`, Protection `immich` |

The Protection names both RuleSets. `immich-crs` wins because its RuleSet is in the Protection's namespace. `baseline-crs` is overridden. The finding is `CRSOverridden waf-system/baseline-crs by buttah-cloud-prod/immich-crs` with 0 points, because paranoia went up, not down. `RulesResolved` says the same thing.

The Protection targets HTTPRoute `immich` in `buttah-cloud-prod`. That route's parent Gateway has to be in `buttah-cloud-prod` as well. This file does not create the Gateway or the route. Apply it where those already exist, or apply it to review the score. Rules resolve without the route. `Ready` stays False until the route and a Composer-backed Gateway exist. The condition is `HTTPRoute immich not found`.

<<< @/examples/immich/immich.yaml

```bash
kubectl apply -f immich.yaml
kubectl get protection immich -n buttah-cloud-prod
```

`kubectl apply --dry-run=server -f immich.yaml` fails on a clean cluster with `namespaces "buttah-cloud-prod" not found`. The namespaces are in the same file, and dry-run does not create them first. Apply the file, or create the two namespaces and dry-run again.

Rule 941120 and rule 920274 are not excluded. The pseudo-header exclusion already keeps `:path` out of CRS. The Session-A exclusion is on the baseline, so every consumer gets it. The Immich exclusions are labeled `app.kubernetes.io/name: immich` and selected by the local RuleSet.

Applied on the test cluster, this manifest scores **79, grade B**. `RulesResolved` is `rules are ready; buttah-cloud-prod/immich-crs overrode waf-system/baseline-crs`. Posture is 100 (paranoia 4, Blocking, Full, both bodies, baseline). The exclusions subtract 21:

| Points | Finding |
| --- | --- |
| −3 | `waf-system/session-a-cookie` tag `attack-sqli`, target only |
| −5 | `args-c` tag `OWASP_CRS`, target only |
| −2 | `oidc-callback-url` tag `OWASP_CRS`, target and exact path |
| −2 | `oidc-code` tag `attack-sqli`, target and exact path |
| −2 | `oidc-iss` tag `attack-rfi`, target and exact path |
| −4 | `range-921230` id 921230, PL3 critical, unscoped |
| −1 | `sqli-chars-942432` id 942432, PL4 warning, unscoped |
| −2 | `strict-chars-920273` id 920273, PL4 critical, unscoped |

`Accepted` stays False until HTTPRoute `immich` exists: `HTTPRoute immich not found`. The score is still written.
